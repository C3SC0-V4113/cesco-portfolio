import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { Wizard } from '@/features/start/components/wizard/wizard';
import { type WizardStatus } from '@/features/start/components/wizard/wizard-context';

interface HarnessProps {
  initialStep?: number;
  validateStep?: (step: number) => boolean | Promise<boolean>;
  onComplete?: () => void;
  status?: WizardStatus;
}

/** A three-step wizard with the same parts the Start page composes. */
function Harness({
  initialStep = 1,
  validateStep = () => true,
  onComplete = () => {},
  status = 'editing',
}: HarnessProps) {
  const [step, setStep] = useState(initialStep);
  const [currentStatus, setStatus] = useState<WizardStatus>(status);

  return (
    <Wizard.Root
      step={step}
      total={3}
      status={currentStatus}
      onStepChange={setStep}
      validateStep={validateStep}
      onComplete={() => {
        onComplete();
        setStatus('done');
      }}
      onReset={() => {
        setStep(1);
        setStatus('editing');
      }}
    >
      <Wizard.Progress template="Paso {step} de {total}" doneLabel="Listo">
        Borrador
      </Wizard.Progress>
      <Wizard.Form aria-label="Formulario">
        <Wizard.Viewport>
          {[1, 2, 3].map((n) => (
            <Wizard.Step key={n} step={n}>
              <Wizard.Heading>{`Título ${n}`}</Wizard.Heading>
              {n === 3 ? (
                <Wizard.Summary>
                  <Wizard.SummaryItem step={1} label="Uno" editText="Editar" editLabel="Editar Uno">
                    Respuesta uno
                  </Wizard.SummaryItem>
                </Wizard.Summary>
              ) : null}
            </Wizard.Step>
          ))}
          <Wizard.Done title="Recibido" body="Gracias." restartLabel="Empezar de nuevo" />
        </Wizard.Viewport>
        <Wizard.Nav
          backLabel="Atrás"
          nextLabel="Continuar"
          submitLabel="Enviar"
          submittingLabel="Enviando…"
        />
      </Wizard.Form>
    </Wizard.Root>
  );
}

/** Clicks a button and lets the async `next()` settle. */
async function press(name: string) {
  fireEvent.click(screen.getByRole('button', { name }));
  await act(() => Promise.resolve());
}

/** The element that has focus; Testing Library has no query for it. */
function focused() {
  return document.activeElement;
}

describe('Wizard', () => {
  it('renders only the current step and announces its progress', () => {
    render(<Harness />);

    expect(screen.getByRole('heading', { name: 'Título 1' })).toBeDefined();
    expect(screen.queryByRole('heading', { name: 'Título 2' })).toBeNull();
    expect(screen.getByText('Paso 1 de 3').getAttribute('aria-live')).toBe('polite');
    expect(screen.getByText('Borrador')).toBeDefined();
  });

  it('does not move focus on the first render', () => {
    render(<Harness />);

    expect(focused()).toBe(document.body);
  });

  it('moves forward and back, focusing the new heading', async () => {
    render(<Harness />);

    await press('Continuar');
    expect(screen.getByText('Paso 2 de 3')).toBeDefined();
    expect(focused()).toBe(screen.getByRole('heading', { name: 'Título 2' }));

    await press('Atrás');
    expect(screen.getByText('Paso 1 de 3')).toBeDefined();
    expect(focused()).toBe(screen.getByRole('heading', { name: 'Título 1' }));
  });

  it('hides Back on the first step and labels the last action Send', async () => {
    render(<Harness initialStep={3} />);

    expect(screen.getByRole('button', { name: 'Enviar' })).toBeDefined();
    await press('Atrás');
    await press('Atrás');
    expect(screen.getByText('Atrás', { selector: 'button' }).className).toContain('invisible');
  });

  it('stays on the step when it does not validate', async () => {
    const validateStep = vi.fn(() => false);
    render(<Harness validateStep={validateStep} />);

    await press('Continuar');

    expect(validateStep).toHaveBeenCalledWith(1);
    expect(screen.getByText('Paso 1 de 3')).toBeDefined();
  });

  it('advances when the form is submitted, as Enter in a field does', async () => {
    render(<Harness />);

    fireEvent.submit(screen.getByRole('form', { name: 'Formulario' }));
    await act(() => Promise.resolve());

    expect(screen.getByText('Paso 2 de 3')).toBeDefined();
  });

  it('jumps back to a step from the summary', async () => {
    render(<Harness initialStep={3} />);

    await press('Editar Uno');

    expect(screen.getByText('Paso 1 de 3')).toBeDefined();
    expect(focused()).toBe(screen.getByRole('heading', { name: 'Título 1' }));
  });

  it('completes on the last step, focuses the success panel and restarts', async () => {
    const onComplete = vi.fn();
    render(<Harness initialStep={3} onComplete={onComplete} />);

    await press('Enviar');

    expect(onComplete).toHaveBeenCalledOnce();
    const done = screen.getByRole('region', { name: 'Recibido' });
    expect(focused()).toBe(done);
    expect(screen.getByText('Listo')).toBeDefined();
    expect(screen.queryByRole('button', { name: 'Enviar' })).toBeNull();

    await press('Empezar de nuevo');
    expect(focused()).toBe(screen.getByRole('heading', { name: 'Título 1' }));
  });

  it('ignores navigation while submitting', async () => {
    const validateStep = vi.fn(() => true);
    render(<Harness initialStep={2} status="submitting" validateStep={validateStep} />);

    await press('Continuar');
    await press('Atrás');

    expect(validateStep).not.toHaveBeenCalled();
    expect(screen.getByText('Paso 2 de 3')).toBeDefined();
  });
});
