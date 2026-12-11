import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = process.env.CLAUDE_PROJECT_DIR || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
process.chdir(projectRoot);

const status = spawnSync('git status --porcelain', {
  shell: true,
  cwd: projectRoot,
  encoding: 'utf8',
});
if (status.status !== 0) {
  process.exit(status.status ?? 1);
}
if (!status.stdout.trim()) {
  process.exit(0);
}

for (const scriptName of ["lint","typecheck","format:check","test","doctor","check"]) {
  const result = spawnSync(`pnpm run ${scriptName}`, {
    shell: true,
    stdio: 'inherit',
    cwd: projectRoot,
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}
