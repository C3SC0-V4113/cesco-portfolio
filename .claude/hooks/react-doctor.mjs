import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = process.env.CLAUDE_PROJECT_DIR || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
process.chdir(projectRoot);

const localReactDoctor = path.join(
  projectRoot,
  'node_modules',
  '.bin',
  process.platform === 'win32' ? 'react-doctor.cmd' : 'react-doctor',
);
const command = existsSync(localReactDoctor)
  ? '"' + localReactDoctor + '" --verbose --diff --blocking warning --no-score'
  : 'npx --yes react-doctor@latest --verbose --diff --blocking warning --no-score';
const result = spawnSync(command, { shell: true, stdio: 'inherit', cwd: projectRoot });
process.exit(result.status ?? 1);
