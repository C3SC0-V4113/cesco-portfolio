/**
 * Sections of the How I work page still waiting for the owner. The dev server
 * shows a draft badge on them; a production build warns once instead, like
 * `reportDrafts` does for case studies. Remove a key when its copy is final.
 */
export const howDrafts: readonly string[] = ['expect'];

let draftsReported = false;

export function reportHowDrafts(): void {
  if (draftsReported || !import.meta.env.PROD || howDrafts.length === 0) return;
  draftsReported = true;

  console.warn(`[how] How I work sections still marked as draft: ${howDrafts.join(', ')}`);
}
