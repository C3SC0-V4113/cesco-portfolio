import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { START_DRAFT_KEY } from '@/features/start/shared/start-form';

const submit = vi.hoisted(() => vi.fn());

vi.mock('astro:actions', () => ({
  actions: { start: { submit } },
  isInputError: (error: unknown) =>
    typeof error === 'object' && error !== null && 'fields' in error,
}));

const { DRAFT_SAVE_DELAY_MS, useStartFormController } =
  await import('@/features/start/hooks/use-start-form-controller');

const validAnswers = {
  projectType: 'new',
  business: 'A bakery in the old town.',
  audience: '',
  currentSite: '',
  assets: ['brand'],
  notes: '',
  goal: 'More orders on weekdays.',
  name: 'Ana',
  email: 'ana@example.com',
  turnstileToken: 'XXXX.DUMMY.TOKEN.XXXX',
} as const;

function setup() {
  return renderHook(() => useStartFormController({ locale: 'es' }));
}

function fill(result: ReturnType<typeof setup>['result']) {
  act(() => {
    for (const [name, value] of Object.entries(validAnswers)) {
      result.current.form.setValue(name as keyof typeof validAnswers, value as never);
    }
  });
}

describe('useStartFormController', () => {
  beforeEach(() => {
    localStorage.clear();
    submit.mockReset();
  });

  it('starts empty on step 1 without a draft', () => {
    const { result } = setup();

    expect(result.current.wizard.step).toBe(1);
    expect(result.current.draftStatus).toBe('none');
    expect(result.current.form.getValues('locale')).toBe('es');
  });

  it('restores the step and the answers from a draft', () => {
    localStorage.setItem(
      START_DRAFT_KEY,
      JSON.stringify({
        version: 2,
        savedAt: Date.now(),
        step: 2,
        values: { projectType: 'improve', business: 'Shop' },
      })
    );

    const { result } = setup();

    expect(result.current.wizard.step).toBe(2);
    expect(result.current.draftStatus).toBe('restored');
    expect(result.current.form.getValues('projectType')).toBe('improve');
    expect(result.current.form.getValues('business')).toBe('Shop');
  });

  it('validates only the fields of the step', async () => {
    const { result } = setup();
    act(() => result.current.form.setValue('projectType', 'new'));

    await act(async () => {
      expect(await result.current.wizard.validateStep(1)).toBe(true);
    });
    expect(result.current.form.getFieldState('business').invalid).toBe(false);

    act(() => result.current.form.setValue('business', 'Short'));
    await act(async () => {
      expect(await result.current.wizard.validateStep(2)).toBe(false);
    });
    expect(result.current.form.getFieldState('business').error?.message).toBe('businessTooShort');
  });

  it('saves the draft after a pause in typing', () => {
    vi.useFakeTimers();
    try {
      const { result } = setup();
      act(() => result.current.form.setValue('business', 'A bakery'));
      expect(localStorage.getItem(START_DRAFT_KEY)).toBeNull();

      act(() => {
        vi.advanceTimersByTime(DRAFT_SAVE_DELAY_MS);
      });

      expect(localStorage.getItem(START_DRAFT_KEY)).toContain('A bakery');
      expect(result.current.draftStatus).toBe('saved');
    } finally {
      vi.useRealTimers();
    }
  });

  it('drops the draft when every answer is cleared', () => {
    vi.useFakeTimers();
    try {
      const { result } = setup();
      act(() => result.current.form.setValue('business', 'A bakery'));
      act(() => {
        vi.advanceTimersByTime(DRAFT_SAVE_DELAY_MS);
      });
      expect(localStorage.getItem(START_DRAFT_KEY)).not.toBeNull();

      act(() => result.current.form.setValue('business', ''));
      act(() => {
        vi.advanceTimersByTime(DRAFT_SAVE_DELAY_MS);
      });

      expect(localStorage.getItem(START_DRAFT_KEY)).toBeNull();
      expect(result.current.draftStatus).toBe('none');
    } finally {
      vi.useRealTimers();
    }
  });

  it('sends the answers, clears the draft and finishes', async () => {
    submit.mockResolvedValue({ data: { id: '1' }, error: undefined });
    const { result } = setup();
    fill(result);

    act(() => result.current.wizard.onComplete());

    await waitFor(() => expect(result.current.wizard.status).toBe('done'));
    expect(submit).toHaveBeenCalledWith(
      expect.objectContaining({ locale: 'es', name: 'Ana', assets: ['brand'] })
    );
    expect(localStorage.getItem(START_DRAFT_KEY)).toBeNull();
  });

  it('keeps the answers and asks for a new token after a server error', async () => {
    submit.mockResolvedValue({
      data: undefined,
      error: { code: 'INTERNAL_SERVER_ERROR', message: 'nope' },
    });
    const { result } = setup();
    fill(result);
    const key = result.current.verificationKey;

    act(() => result.current.wizard.onComplete());

    await waitFor(() => expect(result.current.submitFailure).toBe('server'));
    expect(result.current.wizard.status).toBe('editing');
    expect(result.current.verificationKey).toBe(key + 1);
    expect(result.current.form.getValues('turnstileToken')).toBe('');
    expect(result.current.form.getValues('name')).toBe('Ana');
  });

  it('recovers when the request cannot reach the server', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    submit.mockRejectedValue(new TypeError('Failed to fetch'));
    const { result } = setup();
    fill(result);
    const key = result.current.verificationKey;

    act(() => result.current.wizard.onComplete());

    await waitFor(() => expect(result.current.submitFailure).toBe('server'));
    expect(result.current.wizard.status).toBe('editing');
    expect(result.current.verificationKey).toBe(key + 1);
    expect(result.current.form.getValues('name')).toBe('Ana');
  });

  it('sends once when the visitor submits twice in a row', async () => {
    let resolve: (value: unknown) => void = () => {};
    submit.mockReturnValue(new Promise((done) => (resolve = done)));
    const { result } = setup();
    fill(result);

    act(() => result.current.wizard.onComplete());
    await waitFor(() => expect(result.current.wizard.status).toBe('submitting'));
    act(() => result.current.retry());
    await act(async () => {
      resolve({ data: { id: '1' }, error: undefined });
    });

    await waitFor(() => expect(result.current.wizard.status).toBe('done'));
    expect(submit).toHaveBeenCalledOnce();
  });

  it('tells the visitor to wait after too many attempts', async () => {
    submit.mockResolvedValue({
      data: undefined,
      error: { code: 'TOO_MANY_REQUESTS', message: 'slow down' },
    });
    const { result } = setup();
    fill(result);

    act(() => result.current.wizard.onComplete());

    await waitFor(() => expect(result.current.submitFailure).toBe('rateLimited'));
  });

  it('puts server input errors on their fields', async () => {
    submit.mockResolvedValue({
      data: undefined,
      error: { code: 'BAD_REQUEST', fields: { email: ['emailInvalid'] } },
    });
    const { result } = setup();
    fill(result);

    act(() => result.current.wizard.onComplete());

    await waitFor(() =>
      expect(result.current.form.getFieldState('email').error?.message).toBe('emailInvalid')
    );
    expect(result.current.submitFailure).toBeNull();
  });

  it('starts over from an empty step 1', async () => {
    submit.mockResolvedValue({ data: { id: '1' }, error: undefined });
    const { result } = setup();
    fill(result);
    act(() => result.current.wizard.onComplete());
    await waitFor(() => expect(result.current.wizard.status).toBe('done'));

    act(() => result.current.wizard.onReset());

    expect(result.current.wizard.status).toBe('editing');
    expect(result.current.wizard.step).toBe(1);
    expect(result.current.form.getValues('name')).toBe('');
  });
});
