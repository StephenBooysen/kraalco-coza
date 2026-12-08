// Start-up configuration (npm start, npm run dev): a blank .env line is an unset value, and npm start runs the
// production checks while npm run dev runs with the development defaults.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { dropBlankEnv, ROOT } from '../src/config.js';

test('a blank .env value is unset, so the defaults (the payments dev signing secret) apply', () => {
  const env = { PAY_SIGNING_SECRET: '', SMTP_URL: '', PORT: '11002', NODE_ENV: 'development' };
  dropBlankEnv(env);
  assert.equal('PAY_SIGNING_SECRET' in env, false);
  assert.equal('SMTP_URL' in env, false);
  assert.equal(env.PORT, '11002');
  assert.equal(env.NODE_ENV, 'development');
});

test('npm start (--production) runs the production checks: it refuses to start without SESSION_SECRET', async () => {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'kraalco-start-'));
  const env = { PATH: process.env.PATH, HOME: process.env.HOME, DATA_DIR: dataDir, PORT: '0', PUBLIC_URL: 'https://cloud.example' };
  const child = spawn(process.execPath, [path.join(ROOT, 'app.js'), '--production'], { env, cwd: ROOT });
  let out = '';
  child.stdout.on('data', (d) => { out += d; });
  child.stderr.on('data', (d) => { out += d; });
  const code = await new Promise((resolve) => child.on('exit', resolve));
  await fs.rm(dataDir, { recursive: true, force: true });
  assert.equal(code, 1);
  assert.match(out, /could not start: .*SESSION_SECRET/);
});
