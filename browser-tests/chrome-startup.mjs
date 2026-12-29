import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

// Keep only recognized diagnostic categories; Chrome stderr can contain paths or URLs.
export function summarizeChromeStderr(stderr) {
  const categories = [
    [/no usable sandbox/i, 'No usable sandbox'],
    [/failed to move to new namespace|operation not permitted/i, 'Namespace or permission failure'],
    [/singletonlock|profile.*in use|user data directory is already in use/i, 'Browser profile in use'],
    [/address already in use/i, 'Address already in use'],
    [/failed to connect to (?:the )?bus|dbus/i, 'D-Bus connection error'],
    [/devtools listening/i, 'DevTools reported listening'],
  ].filter(([pattern]) => pattern.test(stderr)).map(([, label]) => label);
  return categories.length ? categories.join('; ') : 'No recognized Chrome diagnostics';
}

export async function waitForChrome(chrome, profile, { timeoutMs = 20000, pollMs = 100 } = {}) {
  let stderr = '';
  const startedAt = Date.now();
  let announcedAt = null;
  chrome.stderr?.on('data', chunk => {
    stderr = (stderr + chunk.toString()).slice(-8192);
    if (announcedAt === null && /DevTools listening on ws:\/\/127\.0\.0\.1:\d+\//.test(stderr)) announcedAt = Date.now();
  });
  let exited = null;
  let spawnFailed = false;
  const onError = () => { spawnFailed = true; };
  chrome.once('error', onError);
  const onExit = (code, signal) => { exited = { code, signal }; };
  chrome.once('exit', onExit);
  const deadline = Date.now() + timeoutMs;
  try {
    while (Date.now() < deadline) {
      if (spawnFailed) throw new Error(`Chrome could not be launched; ${summarizeChromeStderr(stderr)}`);
      if (exited || chrome.exitCode !== null || chrome.signalCode !== null) {
        const result = exited ?? { code: chrome.exitCode, signal: chrome.signalCode };
        throw new Error(`Chrome exited before DevTools was ready (code ${result.code}, signal ${result.signal}); ${summarizeChromeStderr(stderr)}`);
      }
      try {
        const port = (await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0];
        if (/^\d+$/.test(port) && Number(port) > 0 && Number(port) <= 65535) {
          const fileAt = Date.now();
          await new Promise(resolve => setTimeout(resolve, 200));
          const announced = stderr.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)\//);
          return { port, stderrPortPresent: !!announced, portsMatch: announced ? announced[1] === port : null, fileDelayMs: fileAt - startedAt, stderrDelayMs: announcedAt === null ? null : announcedAt - startedAt };
        }
      } catch (error) { if (error.code !== 'ENOENT') throw error; }
      await new Promise(resolve => setTimeout(resolve, pollMs));
    }
    throw new Error(`Timed out waiting for Chrome DevTools file after ${timeoutMs}ms; stderr announcement delay: ${announcedAt === null ? 'unavailable' : `${announcedAt - startedAt}ms`}; ${summarizeChromeStderr(stderr)}`);
  } finally { chrome.removeListener('exit', onExit); chrome.removeListener('error', onError); }
}
