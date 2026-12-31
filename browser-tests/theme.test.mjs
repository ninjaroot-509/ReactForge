import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { access, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:net';
import { waitForChrome } from './chrome-startup.mjs';

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
async function until(fn, message) {
  for (let i = 0; i < 100; i++) { try { const value = await fn(); if (value) return value; } catch {} await delay(100); }
  throw new Error(message);
}
async function chromePath() {
  for (const path of [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean)) {
    try { await access(path); return path; } catch {}
  }
  throw new Error('Chrome or Chromium is required; set CHROME_PATH to an installed browser');
}
async function freePort() {
  const server = createServer(); await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port; await new Promise(resolve => server.close(resolve)); return port;
}

test('dialog and sidebar retain theme contrast and visible focus', { timeout: 45000 }, async () => {
  const path = await chromePath(); const profile = await mkdtemp(join(tmpdir(), 'reactforge-chrome-')); const port = await freePort();
  const vite = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], { stdio: 'ignore' });
  let chrome; let ws;
  try {
    await until(async () => (await fetch(`http://127.0.0.1:${port}/browser-tests/theme.html`)).ok, 'Vite did not start');
    chrome = spawn(path, ['--headless=new', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${profile}`, `http://127.0.0.1:${port}/browser-tests/theme.html`], { stdio: ['ignore', 'ignore', 'pipe'] });
    const debugPort = await waitForChrome(chrome, profile);
    const page = await until(async () => (await (await fetch(`http://127.0.0.1:${debugPort}/json`)).json()).find(entry => entry.type === 'page'), 'Page not available');
    ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
    let id = 0; const pending = new Map();
    ws.onmessage = event => { const result = JSON.parse(event.data); if (!result.id) return; const pair = pending.get(result.id); if (!pair) return; pending.delete(result.id); result.error ? pair.reject(new Error(result.error.message)) : pair.resolve(result.result); };
    const call = (method, params = {}) => new Promise((resolve, reject) => { const current = ++id; pending.set(current, { resolve, reject }); ws.send(JSON.stringify({ id: current, method, params })); });
    const evaluate = async expression => { const result = await call('Runtime.evaluate', { expression, returnByValue: true }); if (result.exceptionDetails) throw new Error(result.exceptionDetails.text); return result.result.value; };
    await until(() => evaluate('!!document.querySelector("#open")'), 'React did not render');
    const contrast = `(a,b)=>{const lum=c=>{const x=c.match(/\\d+/g).slice(0,3).map(n=>{n=Number(n)/255;return n<=0.04045?n/12.92:((n+0.055)/1.055)**2.4});return .2126*x[0]+.7152*x[1]+.0722*x[2]};let x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}`;
    await call('Emulation.setDeviceMetricsOverride', { width: 1024, height: 800, deviceScaleFactor: 1, mobile: false });
    const tab = async () => { await call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 }); await call('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 }); };
    for (const dark of [false, true, false]) {
      await evaluate(`document.querySelector('#theme').${dark ? "setAttribute('data-rf-theme','dark')" : "removeAttribute('data-rf-theme')"}`);
      const sidebarContrast = await evaluate(`(${contrast})(getComputedStyle(document.querySelector('.rf-sidebar-links a')).color,getComputedStyle(document.querySelector('#theme')).backgroundColor)`);
      assert.ok(sidebarContrast >= 4.5, `sidebar text contrast: ${sidebarContrast}`);
      await evaluate("document.body.tabIndex=-1; document.body.focus()"); await tab();
      const desktopFocus = await evaluate(`(()=>{const a=document.activeElement, c=${contrast}; return { correct:a.matches('.rf-sidebar-links a'), style:getComputedStyle(a).outlineStyle, ring:c(getComputedStyle(a).outlineColor,getComputedStyle(document.querySelector('#theme')).backgroundColor)};})()`);
      assert.ok(desktopFocus.correct && desktopFocus.style !== 'none' && desktopFocus.ring >= 3, JSON.stringify(desktopFocus));
    }
    await evaluate("document.querySelector('.rf-sidebar-desktop a[aria-current=page]').focus()");
    await call('Emulation.setDeviceMetricsOverride', { width: 320, height: 800, deviceScaleFactor: 1, mobile: false });
    await until(() => evaluate("document.activeElement.matches('.rf-sidebar-toggle')"), 'Focus lost when desktop navigation disappears');
    await evaluate("window.testFrames=[]; window.savedRaf=window.requestAnimationFrame; window.requestAnimationFrame=cb=>(window.testFrames.push(cb), 1)");
    await call('Emulation.setDeviceMetricsOverride', { width: 1024, height: 800, deviceScaleFactor: 1, mobile: false });
    await until(() => evaluate("window.testFrames.length > 0"), 'Focus transfer was not scheduled');
    await evaluate("document.querySelector('#open').focus(); window.requestAnimationFrame=window.savedRaf; window.testFrames.splice(0).forEach(cb=>cb(performance.now()))");
    assert.equal(await evaluate("document.activeElement.id"), 'open', 'A delayed focus transfer must not steal newly moved focus');
    await evaluate("document.querySelector('.rf-sidebar-desktop a[aria-current=page]').focus(); window.testFrames=[]; window.savedRaf=window.requestAnimationFrame; window.requestAnimationFrame=cb=>(window.testFrames.push(cb), 1)");
    await call('Emulation.setDeviceMetricsOverride', { width: 320, height: 800, deviceScaleFactor: 1, mobile: false });
    await until(() => evaluate("window.testFrames.length > 0"), 'Mobile focus transfer was not scheduled');
    await evaluate("document.querySelector('#open').focus(); window.requestAnimationFrame=window.savedRaf; window.testFrames.splice(0).forEach(cb=>cb(performance.now()))");
    assert.equal(await evaluate("document.activeElement.id"), 'open', 'A delayed mobile transfer must not steal newly moved focus');
    await call('Emulation.setDeviceMetricsOverride', { width: 320, height: 800, deviceScaleFactor: 1, mobile: false });
    await call('Emulation.setDeviceMetricsOverride', { width: 1024, height: 800, deviceScaleFactor: 1, mobile: false });
    await evaluate("document.querySelector('#open').focus()");
    await call('Emulation.setDeviceMetricsOverride', { width: 320, height: 800, deviceScaleFactor: 1, mobile: false });
    await delay(100);
    assert.equal(await evaluate("document.activeElement.id"), 'open', 'Resize must not steal unrelated focus');
    for (const id of ['narrow-text', 'narrow-date', 'narrow-select', 'narrow-select-options']) {
      assert.equal(await evaluate(`(()=>{const el=document.getElementById('${id}');return el.scrollWidth>el.clientWidth})()`), false, `${id} must fit its container`);
    }
    await evaluate("document.querySelector('.rf-sidebar-toggle').focus()");
    await call('Emulation.setDeviceMetricsOverride', { width: 1024, height: 800, deviceScaleFactor: 1, mobile: false });
    await until(() => evaluate("document.activeElement.matches('.rf-sidebar-desktop a[aria-current=page]')"), 'Focus lost when the closed mobile navigation toggle disappears');
    await call('Emulation.setDeviceMetricsOverride', { width: 320, height: 800, deviceScaleFactor: 1, mobile: false });
    await evaluate("document.querySelector('#open-form-modal').focus()");
    await call('Emulation.setDeviceMetricsOverride', { width: 1024, height: 800, deviceScaleFactor: 1, mobile: false });
    await delay(100);
    assert.equal(await evaluate("document.activeElement.id"), 'open-form-modal', 'Resize must not steal unrelated focus');
    await call('Emulation.setDeviceMetricsOverride', { width: 320, height: 800, deviceScaleFactor: 1, mobile: false });
    const kpiOverflow = await evaluate("document.querySelector('#kpi-container').scrollWidth > document.querySelector('#kpi-container').clientWidth");
    assert.equal(kpiOverflow, false, 'KPI card must fit narrow containers with long labels and values');
    const chartOverflow = await evaluate("document.querySelector('#chart-container').scrollWidth > document.querySelector('#chart-container').clientWidth");
    assert.equal(chartOverflow, false, 'chart must fit a narrow container with long labels');
    for (const dark of [false, true]) {
      await evaluate(`document.querySelector('#theme').${dark ? "setAttribute('data-rf-theme','dark')" : "removeAttribute('data-rf-theme')"}`);
      await evaluate("document.body.tabIndex=-1; document.body.focus()"); await tab();
      const mobileFocus = await evaluate(`(()=>{const a=document.activeElement, c=${contrast};return {correct:a.matches('.rf-sidebar-toggle'), style:getComputedStyle(a).outlineStyle, ring:c(getComputedStyle(a).outlineColor,getComputedStyle(document.querySelector('#theme')).backgroundColor)}})()`);
      assert.ok(mobileFocus.correct && mobileFocus.style !== 'none' && mobileFocus.ring >= 3, JSON.stringify(mobileFocus));
    }
    await evaluate("document.querySelector('#open').focus(); document.querySelector('#open').click()");
    await until(() => evaluate("document.querySelector('#close').closest('dialog').open"), 'Dialog did not open');
    for (const dark of [false, true, false]) {
      await evaluate(`document.querySelector('#theme').${dark ? "setAttribute('data-rf-theme','dark')" : "removeAttribute('data-rf-theme')"}`);
      const result = await evaluate(`(()=>{const b=document.querySelector('#modal-focus'), d=b.closest('dialog'), a=d.querySelector('a'), c=${contrast};return {open:d.open, focus:document.activeElement===b, outline:getComputedStyle(b).outlineStyle, text:c(getComputedStyle(d).color,getComputedStyle(d).backgroundColor), link:c(getComputedStyle(a).color,getComputedStyle(d).backgroundColor), ring:c(getComputedStyle(b).outlineColor,getComputedStyle(d).backgroundColor)}})()`);
      assert.ok(result.open && result.focus && result.outline !== 'none', JSON.stringify(result));
      assert.ok(result.text >= 4.5 && result.link >= 4.5 && result.ring >= 3, JSON.stringify(result));
    }
    const key = async (name, code, keyCode, modifiers = 0) => {
      await call('Input.dispatchKeyEvent', { type: 'keyDown', key: name, code, windowsVirtualKeyCode: keyCode, modifiers, ...(name === 'Enter' ? { text: '\r' } : {}) });
      await call('Input.dispatchKeyEvent', { type: 'keyUp', key: name, code, windowsVirtualKeyCode: keyCode, modifiers });
    };
    // The modal is already open with the explicit initial target focused.
    await key('Tab', 'Tab', 9, 8);
    assert.equal(await evaluate('document.activeElement.id'), 'close');
    await key('Tab', 'Tab', 9);
    assert.equal(await evaluate('document.activeElement.id'), 'modal-focus');
    await key('Tab', 'Tab', 9);
    assert.equal(await evaluate("document.activeElement.getAttribute('href')"), '#details');
    await key('Tab', 'Tab', 9);
    assert.equal(await evaluate("['open','open-drawer'].includes(document.activeElement.id)"), false);
    await key('Escape', 'Escape', 27);
    await until(() => evaluate("!document.querySelector('#close').closest('dialog').open"), 'Modal did not close');
    assert.equal(await evaluate('document.activeElement.id'), 'open');
    await evaluate("document.querySelector('#open-drawer').focus(); document.querySelector('#open-drawer').click()");
    await until(() => evaluate("document.querySelector('#drawer-focus').closest('dialog').open"), 'Drawer did not open');
    assert.equal(await evaluate('document.activeElement.id'), 'drawer-focus');
    await call('Emulation.setDeviceMetricsOverride', { width: 1024, height: 800, deviceScaleFactor: 1, mobile: false });
    assert.equal(await evaluate("document.querySelector('#drawer-focus').closest('dialog').open && document.activeElement.id === 'drawer-focus'"), true);
    await call('Emulation.setDeviceMetricsOverride', { width: 320, height: 800, deviceScaleFactor: 1, mobile: false });
    await key('Tab', 'Tab', 9, 8);
    assert.equal(await evaluate('document.activeElement.id'), 'drawer-close');
    await key('Tab', 'Tab', 9);
    assert.equal(await evaluate('document.activeElement.id'), 'drawer-focus');
    await key('Tab', 'Tab', 9);
    assert.equal(await evaluate("['open','open-drawer'].includes(document.activeElement.id)"), false);
    await key('Escape', 'Escape', 27);
    await until(() => evaluate("!document.querySelector('#drawer-focus').closest('dialog').open"), 'Drawer did not close');
    assert.equal(await evaluate('document.activeElement.id'), 'open-drawer');
    await evaluate("document.querySelector('.rf-sidebar-toggle').focus(); document.querySelector('.rf-sidebar-toggle').click()");
    await until(() => evaluate("document.querySelector('.rf-sidebar-toggle').nextElementSibling.open"), 'Mobile navigation did not open');
    const sidebarOverflow = await evaluate("(()=>{const dialog=document.querySelector('.rf-sidebar-toggle').nextElementSibling; return dialog.scrollWidth > dialog.clientWidth;})()");
    assert.equal(sidebarOverflow, false, 'mobile navigation must fit long unbroken labels');
    await call('Emulation.setDeviceMetricsOverride', { width: 1024, height: 800, deviceScaleFactor: 1, mobile: false });
    await until(() => evaluate("!document.querySelector('.rf-sidebar-toggle').nextElementSibling.open && document.activeElement.matches('.rf-sidebar-desktop a[aria-current=page]')"), 'Focus did not transfer on resize');
    await evaluate("document.querySelector('#open-form-modal').click()");
    await until(() => evaluate("document.querySelector('#native-close').closest('dialog').open"), 'Form dialog did not open');
    await evaluate("document.querySelector('#native-close').click()");
    await until(() => evaluate("!document.querySelector('#native-close').closest('dialog').open"), 'Native form did not close dialog');
    await until(() => evaluate("document.querySelector('#theme').dataset.formOpen === 'false'"), 'Native close did not notify the parent');
    await evaluate("document.querySelector('#open-form-modal').click()");
    await until(() => evaluate("document.querySelector('#native-close').closest('dialog').open"), 'Dialog could not reopen after native close');
    await evaluate("document.querySelector('#native-close').click()");
    await until(() => evaluate("document.querySelector('#theme').dataset.formOpen === 'false'"), 'Form dialog did not close');
    await evaluate("document.querySelector('#toggle-option').click()");
    await until(() => evaluate("document.querySelector('#missing-selection-form select').getAttribute('aria-invalid') === 'true'"), 'Missing selection was not reported');
    const missing = await evaluate("(()=>{const f=document.querySelector('#missing-selection-form');return {value:f.elements.location.value,valid:f.checkValidity(),submitted:new FormData(f).get('location')}})()");
    assert.deepEqual(missing, {value: 'ht', valid: false, submitted: 'ht'});
    await evaluate("document.querySelector('#toggle-option').click()");
    await until(() => evaluate("document.querySelector('#missing-selection-form').checkValidity()"), 'Restored selection remained invalid');
    await evaluate("document.querySelector('#toggle-option-disabled').click()");
    await until(() => evaluate("document.querySelector('#missing-selection-form select').getAttribute('aria-invalid') === 'true'"), 'Disabled selection was not reported');
    const disabledSelection = await evaluate("(()=>{const f=document.querySelector('#missing-selection-form');return {value:f.elements.location.value,valid:f.checkValidity(),submitted:new FormData(f).get('location')}})()");
    assert.deepEqual(disabledSelection, {value: 'ht', valid: false, submitted: 'ht'});
    await evaluate("document.querySelector('#toggle-option-disabled').click()");
    await until(() => evaluate("document.querySelector('#missing-selection-form').checkValidity()"), 'Re-enabled selection remained invalid');
    await call('Emulation.setDeviceMetricsOverride', { width: 320, height: 800, deviceScaleFactor: 1, mobile: false });
    assert.equal(await evaluate("document.querySelector('#tabs-container').scrollWidth > document.querySelector('#tabs-container').clientWidth"), false, 'Tabs must fit a narrow container');
    await evaluate("document.querySelector('#tabs-container [role=tab]').focus()");
    await key('ArrowRight', 'ArrowRight', 39);
    const tabState = await evaluate("(()=>{const t=document.activeElement,p=document.getElementById(t.getAttribute('aria-controls'));return {label:t.textContent,selected:t.getAttribute('aria-selected'),panel:p?.textContent,hidden:p?.hidden}})()");
    assert.deepEqual(tabState, {label: 'This month', selected: 'true', panel: 'Monthly report', hidden: false});
    await key('ArrowRight', 'ArrowRight', 39);
    assert.equal(await evaluate("document.activeElement.textContent"), 'This week');
    for (const dark of [false, true]) {
      await evaluate(`document.querySelector('#theme').${dark ? "setAttribute('data-rf-theme','dark')" : "removeAttribute('data-rf-theme')"}`);
      const tabContrast = await evaluate(`(()=>{const t=document.querySelector('#tabs-container [aria-selected=true]'), c=${contrast};return {text:c(getComputedStyle(t).color,getComputedStyle(t).backgroundColor), focus:getComputedStyle(t).outlineStyle, ring:c(getComputedStyle(t).outlineColor,getComputedStyle(t).backgroundColor)}})()`);
      assert.ok(tabContrast.text >= 4.5 && tabContrast.focus !== 'none' && tabContrast.ring >= 3, JSON.stringify(tabContrast));
    }
    assert.equal(await evaluate("document.querySelector('#accordion-container').scrollWidth > document.querySelector('#accordion-container').clientWidth"), false, 'Accordion must fit a narrow container');
    await evaluate("document.querySelectorAll('#accordion-container summary')[1].focus()");
    await key('Enter', 'Enter', 13);
    await until(() => evaluate("document.querySelectorAll('#accordion-container details')[1].open"), 'Keyboard did not open disclosure');
    assert.equal(await evaluate("document.querySelectorAll('#accordion-container details')[0].open"), true);
    await key(' ', 'Space', 32);
    await until(() => evaluate("!document.querySelectorAll('#accordion-container details')[1].open"), 'Keyboard did not close disclosure');
    for (const dark of [false, true]) {
      await evaluate(`document.querySelector('#theme').${dark ? "setAttribute('data-rf-theme','dark')" : "removeAttribute('data-rf-theme')"}`);
      const disclosureContrast = await evaluate(`(()=>{const s=document.activeElement,d=s.closest('details'),c=${contrast};return {text:c(getComputedStyle(s).color,getComputedStyle(d).backgroundColor), focus:getComputedStyle(s).outlineStyle, ring:c(getComputedStyle(s).outlineColor,getComputedStyle(d).backgroundColor)}})()`);
      assert.ok(disclosureContrast.text >= 4.5 && disclosureContrast.focus !== 'none' && disclosureContrast.ring >= 3, JSON.stringify(disclosureContrast));
    }

  } finally {
    ws?.close(); chrome?.kill(); vite.kill();
    await delay(300); await rm(profile, { recursive: true, force: true });
  }
});
