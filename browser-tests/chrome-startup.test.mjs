import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { PassThrough } from 'node:stream';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { summarizeChromeStderr, waitForChrome } from './chrome-startup.mjs';

function fakeChrome() { const child = new EventEmitter(); child.stderr = new PassThrough(); child.exitCode = null; child.signalCode = null; return child; }
test('reads a valid port from the isolated profile', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'rf-startup-test-'));
  try { await writeFile(join(dir, 'DevToolsActivePort'), '12345\n/path\n'); assert.equal(await waitForChrome(fakeChrome(), dir), '12345'); }
  finally { await rm(dir, { recursive: true, force: true }); }
});
test('reports early exit and redacts sensitive stderr', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'rf-startup-test-')); const child = fakeChrome();
  try {
    const waiting = waitForChrome(child, dir, { timeoutMs: 200, pollMs: 5 });
    child.stderr.write('No usable sandbox; secret /private/token https://example.test/key');
    child.emit('exit', 1, null);
    await assert.rejects(waiting, error => /exited before/.test(error.message) && /No usable sandbox/.test(error.message) && !/secret|private|example/.test(error.message));
  } finally { await rm(dir, { recursive: true, force: true }); }
});
test('distinguishes timeout and ignores unrecognized sensitive output', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'rf-startup-test-')); const child = fakeChrome();
  try {
    child.stderr.write('secret-token');
    await assert.rejects(waitForChrome(child, dir, { timeoutMs: 20, pollMs: 5 }), /Timed out waiting for Chrome DevTools/);
    assert.equal(summarizeChromeStderr('secret-token'), 'No recognized Chrome diagnostics');
  } finally { await rm(dir, { recursive: true, force: true }); }
});
