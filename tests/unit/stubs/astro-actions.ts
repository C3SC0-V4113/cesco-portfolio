/**
 * Vitest stand-in for the `astro:actions` virtual module, which only exists in
 * Astro's own Vite pipeline. Just enough for action modules to load.
 */
export class ActionError extends Error {
  readonly code: string;

  constructor({ code, message }: { code: string; message?: string }) {
    super(message);
    this.name = 'ActionError';
    this.code = code;
  }
}

export function defineAction<T>(definition: T): T {
  return definition;
}
