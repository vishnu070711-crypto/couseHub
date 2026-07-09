import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';

const backend = spawn(npmCommand, ['--prefix', 'backend', 'run', 'start'], {
  cwd: __dirname,
  stdio: 'inherit',
  shell: true,
});

const frontend = spawn(npmCommand, ['--prefix', 'frontend', 'run', 'start'], {
  cwd: __dirname,
  stdio: 'inherit',
  shell: true,
});

const shutdown = (signal) => {
  backend.kill(signal);
  frontend.kill(signal);
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

const stopBoth = (source, code = 0) => {
  if (!backend.killed) {
    backend.kill('SIGTERM');
  }
  if (!frontend.killed) {
    frontend.kill('SIGTERM');
  }
  process.exit(code);
};

backend.on('exit', (code, signal) => {
  if (signal) {
    stopBoth('backend', 1);
    return;
  }

  if (code !== 0 && !frontend.killed) {
    frontend.kill('SIGTERM');
  }
});

frontend.on('exit', (code, signal) => {
  if (signal) {
    stopBoth('frontend', 1);
    return;
  }

  if (code !== 0 && !backend.killed) {
    backend.kill('SIGTERM');
  }
});
