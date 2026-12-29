/**
 * Sections of the About page still waiting for the owner. The dev server
 * shows a draft badge on them; a production build warns once instead, like
 * `reportDrafts` does for case studies. Remove a key when its copy is final.
 */
export const aboutDrafts: readonly string[] = ['bio', 'timeline'];

let draftsReported = false;

export function reportAboutDrafts(): void {
  if (draftsReported || !import.meta.env.PROD || aboutDrafts.length === 0) return;
  draftsReported = true;

  console.warn(`[about] About sections still marked as draft: ${aboutDrafts.join(', ')}`);
}
