/**
 * End-to-end walkthrough of the Delete Protection prototype in a real browser,
 * driven over the Chrome DevTools Protocol (no extra dependencies).
 *
 * Usage:
 *   npm run dev                 # in another terminal
 *   npm run verify:browser
 *
 * Screenshots and a JSON report are written to `.artifacts/browser-walkthrough`.
 * Set CHROME_PATH to override the browser binary, BASE_URL to point at another
 * origin, and CDP_PORT to avoid collisions (default 9333).
 */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PORT = Number(process.env.CDP_PORT ?? 9333);
const BASE = process.env.BASE_URL ?? 'http://localhost:3000';
const OUT = '.artifacts/browser-walkthrough';

const chromeCandidates = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
].filter(Boolean);

mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const consoleErrors = [];

const reachable = async (url) => {
  try {
    const res = await fetch(url);
    return res.ok;
  } catch {
    return false;
  }
};

if (!(await reachable(BASE))) {
  console.error(
    `Cannot reach ${BASE}. Start the dev server with "npm run dev".`
  );
  process.exit(2);
}

const { existsSync } = await import('node:fs');
const chromePath = chromeCandidates.find((candidate) => existsSync(candidate));
if (!chromePath) {
  console.error(
    'Chrome/Chromium not found. Set CHROME_PATH to the browser executable.'
  );
  process.exit(2);
}

const profileDir = join(tmpdir(), 'delete-protection-cdp-profile');
const chrome = spawn(
  chromePath,
  [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profileDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--hide-scrollbars',
    '--window-size=1440,900',
    'about:blank',
  ],
  { stdio: 'ignore' }
);

const stopChrome = () => {
  try {
    chrome.kill('SIGTERM');
  } catch {
    // already exited
  }
};

process.on('exit', stopChrome);

let endpointReady = false;
for (let attempt = 0; attempt < 50 && !endpointReady; attempt += 1) {
  endpointReady = await reachable(`http://127.0.0.1:${PORT}/json/version`);
  if (!endpointReady) await sleep(200);
}
if (!endpointReady) {
  console.error('Chrome DevTools endpoint did not start.');
  stopChrome();
  process.exit(2);
}

const targets = await (
  await fetch(`http://127.0.0.1:${PORT}/json/list`)
).json();
const page = targets.find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));

let nextId = 0;
const pending = new Map();
ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(JSON.stringify(message.error)));
    else resolve(message.result);
  }
  if (message.method === 'Runtime.exceptionThrown') {
    consoleErrors.push(
      message.params.exceptionDetails.exception?.description ??
        message.params.exceptionDetails.text
    );
  }
  if (
    message.method === 'Runtime.consoleAPICalled' &&
    message.params.type === 'error'
  ) {
    consoleErrors.push(
      message.params.args.map((a) => a.description ?? a.value).join(' ')
    );
  }
};

const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
    setTimeout(() => {
      if (pending.has(id)) {
        pending.delete(id);
        reject(new Error(`CDP timeout: ${method}`));
      }
    }, 15000);
  });

const evaluate = async (expression) => {
  const res = await send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (res.exceptionDetails) {
    throw new Error(
      `evaluate failed: ${
        res.exceptionDetails.exception?.description ?? res.exceptionDetails.text
      }`
    );
  }
  return res.result.value;
};

const waitFor = async (expression, label, timeout = 12000) => {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const value =
      typeof expression === 'function'
        ? await expression().catch(() => false)
        : await evaluate(expression).catch(() => false);
    if (value) return value;
    await sleep(120);
  }
  throw new Error(`Timed out waiting for: ${label}`);
};

const shot = async (name) => {
  const { data } = await send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: false,
  });
  writeFileSync(`${OUT}/${name}.png`, Buffer.from(data, 'base64'));
};

const click = async (selector, label = selector) => {
  const result = await evaluate(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return 'missing';
    el.scrollIntoView({ block: 'center' });
    el.click();
    return 'ok';
  })()`);
  if (result !== 'ok') throw new Error(`click ${label}: ${result}`);
  await sleep(300);
};

const clickMenuItem = async (text) => {
  const result = await evaluate(`(() => {
    const items = [...document.querySelectorAll('[role="menuitem"]')];
    const target = items.find((el) => el.textContent.trim() === ${JSON.stringify(
      text
    )});
    if (!target) return 'missing';
    target.click();
    return 'ok';
  })()`);
  if (result !== 'ok') throw new Error(`menu item ${text}: ${result}`);
  await sleep(300);
};

const measureDialog = (testId) =>
  evaluate(`(() => {
    const root = document.querySelector('[data-testid="${testId}"]');
    const paper = root && (root.querySelector('.MuiDialog-paper') || root);
    if (!paper) return null;
    const height = (selector) => {
      const el = paper.querySelector(selector);
      return el ? Math.round(el.getBoundingClientRect().height) : null;
    };
    const style = (selector, prop) => {
      const el = paper.querySelector(selector);
      return el ? getComputedStyle(el)[prop] : null;
    };
    return {
      dialog: Math.round(paper.getBoundingClientRect().height),
      width: Math.round(paper.getBoundingClientRect().width),
      header: height('header'),
      footer: height('footer'),
      banner: height('[data-testid$="-banner"]'),
      impact: height('[data-testid$="-impact-card"]'),
      contentPadding: style('.MuiDialogContent-root', 'padding'),
      headerPadding: style('header', 'padding'),
      footerPadding: style('footer', 'padding'),
      footerGap: style('footer', 'gap'),
    };
  })()`);

const expectDialogMetrics = async (testId, expected, label) => {
  const metrics = await measureDialog(testId);
  if (!metrics) throw new Error(`${label}: dialog not found`);
  for (const [key, value] of Object.entries(expected)) {
    const actual = metrics[key];
    if (key.endsWith('Padding') || key.endsWith('Gap')) {
      if (actual !== value)
        throw new Error(`${label}: ${key} = ${actual}, expected ${value}`);
    } else if (typeof value === 'number' && Math.abs(actual - value) > 1) {
      throw new Error(`${label}: ${key} = ${actual}, expected ${value}`);
    }
  }
  return metrics;
};

const step = async (name, fn) => {
  try {
    await fn();
    results.push({ step: name, ok: true });
    console.log(`PASS ${name}`);
  } catch (error) {
    results.push({ step: name, ok: false, error: String(error) });
    console.log(`FAIL ${name}: ${error}`);
    try {
      await shot(`failure-${name.replace(/[^a-z0-9]+/gi, '-')}`);
    } catch {}
  }
};

const setViewport = (width, height, mobile = false) =>
  send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: mobile ? 2 : 1,
    mobile,
  });

const openDemoControls = async () => {
  await evaluate(
    `document.querySelector('[data-testid="open-demo-controls"]').click()`
  );
  await waitFor(
    `document.body.innerText.includes('Prototype states')`,
    'demo panel'
  );
};

const chooseScenario = async (label) => {
  await evaluate(`(() => {
    const target = [...document.querySelectorAll('label')]
      .find((el) => el.textContent.includes(${JSON.stringify(label)}));
    target.querySelector('input').click();
    return true;
  })()`);
  await sleep(250);
};

const toggleDemoCheckbox = async (label) => {
  await evaluate(`(() => {
    const target = [...document.querySelectorAll('label')]
      .find((el) => el.textContent.includes(${JSON.stringify(label)}));
    target.querySelector('input').click();
    return true;
  })()`);
  await sleep(150);
};

const closeDemoControls = async () => {
  await evaluate(`(() => {
    const btn = [...document.querySelectorAll('button')]
      .find((el) => el.textContent.trim() === 'Close');
    btn?.click();
    return true;
  })()`);
  await sleep(200);
};

const NODE_ID = 'e7d1f0a5-6b3c-4d29-9a8e-5c1b7f4d4404';

await send('Page.enable');
await send('Runtime.enable');
await send('Log.enable');
await setViewport(1440, 900);

await step('node list loads from a clean mock database', async () => {
  await send('Page.navigate', { url: `${BASE}/clusters/prod-us/nodes` });
  await waitFor(`document.readyState === 'complete'`, 'document ready');
  await evaluate(`window.localStorage.clear(); true`);
  await send('Page.reload');
  await waitFor(
    `document.querySelectorAll('[data-testid^="node-row-"]').length === 4`,
    'four node rows'
  );
  const listMetrics = await evaluate(`(() => {
    const rect = (el) =>
      el
        ? {
            w: Math.round(el.getBoundingClientRect().width),
            h: Math.round(el.getBoundingClientRect().height),
          }
        : null;
    const cs = (el) => (el ? getComputedStyle(el) : null);
    const selectRects = [
      ...document.querySelectorAll(
        '[data-testid="workload-filter"], [data-testid="managed-by-filter"], [data-testid="status-filter"]'
      ),
    ].map((el) => rect(el.closest('.MuiInputBase-root') || el));
    const search = document
      .querySelector('[data-testid="nodes-search"]')
      ?.closest('div');
    const filter = document.querySelector('[data-testid="open-filters"]');
    const tablist = document.querySelector(
      '[role="tablist"][aria-label="Node views"]'
    );
    const tab = tablist ? tablist.querySelector('[role="tab"]') : null;
    const card = document.querySelector('[data-testid="nodes-table-card"]');
    const cardHeader = card ? card.firstElementChild : null;
    const row = document.querySelector('[data-testid^="node-row-"]');
    const action = document.querySelector('[data-testid^="node-actions-"]');
    const cardRect = card ? card.getBoundingClientRect() : null;
    const actionRect = action ? action.getBoundingClientRect() : null;
    return {
      search: rect(search),
      selects: selectRects,
      filter: rect(filter),
      tablistGap: tablist ? cs(tablist).columnGap : null,
      tabHeight: rect(tab)?.h,
      tabFont: tab ? cs(tab).fontSize + '/' + cs(tab).lineHeight : null,
      cardRadius: card ? cs(card).borderRadius : null,
      cardHeader: rect(cardHeader),
      rowHeight: rect(row)?.h,
      headerLabel: (() => {
        const th = document.querySelector('thead th:nth-child(2)');
        const el = th ? th.querySelector('button') || th : null;
        return el
          ? cs(el).fontSize + '/' + cs(el).lineHeight + ' ' + cs(el).fontWeight + ' ' + cs(el).color
          : null;
      })(),
      headerCheckbox: (() => {
        const root = document.querySelector('[data-testid="select-all-nodes"]')?.closest('.MuiCheckbox-root');
        const box = root ? root.querySelector('.DsCheckbox-box') : null;
        return box
          ? { border: cs(box).borderColor, radius: cs(box).borderRadius, w: Math.round(box.getBoundingClientRect().width) }
          : null;
      })(),
      globeMarker: Boolean(document.querySelector('[aria-label="Extended node"]')),
      headerIcons: document.querySelectorAll('thead svg').length,
      actionsInsideCard:
        !!cardRect && !!actionRect
          ? actionRect.right <= cardRect.right - 2
          : false,
    };
  })()`);

  if (
    listMetrics.search?.h !== 32 ||
    listMetrics.selects.some((select) => select.h !== 32 || select.w !== 144) ||
    listMetrics.filter?.h !== 32 ||
    listMetrics.filter?.w !== 87
  ) {
    throw new Error(`filter ratios wrong: ${JSON.stringify(listMetrics)}`);
  }
  if (
    listMetrics.tabHeight !== 30 ||
    listMetrics.tablistGap !== '32px' ||
    listMetrics.tabFont !== '14px/22px'
  ) {
    throw new Error(`tab ratios wrong: ${JSON.stringify(listMetrics)}`);
  }
  if (listMetrics.headerLabel !== '10px/12px 600 rgb(5, 25, 34)') {
    throw new Error(`header label wrong: ${listMetrics.headerLabel}`);
  }
  if (
    !listMetrics.headerCheckbox ||
    listMetrics.headerCheckbox.border !== 'rgb(186, 195, 200)' ||
    listMetrics.headerCheckbox.radius !== '4px' ||
    listMetrics.headerCheckbox.w !== 20
  ) {
    throw new Error(
      `header checkbox wrong: ${JSON.stringify(listMetrics.headerCheckbox)}`
    );
  }
  if (!listMetrics.globeMarker || listMetrics.headerIcons < 12) {
    throw new Error(
      `row/header icons missing: globe=${listMetrics.globeMarker} icons=${listMetrics.headerIcons}`
    );
  }
  if (
    listMetrics.cardRadius !== '10px' ||
    listMetrics.cardHeader?.h !== 52 ||
    listMetrics.rowHeight !== 40 ||
    !listMetrics.actionsInsideCard
  ) {
    throw new Error(`table card ratios wrong: ${JSON.stringify(listMetrics)}`);
  }

  await shot('01-nodes-list');
});

await step('protected node carries a lock marker', async () => {
  const locks = await evaluate(
    `document.querySelectorAll('[aria-label^="Delete protection is on"]').length`
  );
  if (locks !== 1) throw new Error(`expected exactly one lock, found ${locks}`);
});

await step('row menu offers only Drain and Delete', async () => {
  await click('[aria-label="Actions for extended-node"]');
  await waitFor(
    `document.querySelectorAll('[role="menuitem"]').length === 2`,
    'menu items'
  );
  const labels = await evaluate(
    `[...document.querySelectorAll('[role="menuitem"]')].map((el) => el.textContent.trim())`
  );
  const expected = ['Drain node', 'Delete node'];
  if (JSON.stringify(labels) !== JSON.stringify(expected)) {
    throw new Error(`unexpected menu: ${JSON.stringify(labels)}`);
  }
  await shot('02-row-menu-protected');
  await evaluate(`document.body.click()`);
  await sleep(200);
});

await step('node details shows the lock and multiline tooltip', async () => {
  await send('Page.navigate', {
    url: `${BASE}/clusters/prod-us/nodes/${NODE_ID}`,
  });
  await waitFor(
    `document.body.innerText.includes('Pricing details')`,
    'details page'
  );
  await waitFor(
    `Boolean(document.querySelector('[aria-label^="Delete protection is enabled"]'))`,
    'details lock'
  );
  await evaluate(
    `document.querySelector('[aria-label^="Delete protection is enabled"]').dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))`
  );
  await waitFor(
    `Boolean(document.querySelector('[data-testid="delete-protection-details-tooltip"]'))`,
    'multiline tooltip'
  );
  const tooltipText = await evaluate(
    `document.querySelector('[data-testid="delete-protection-details-tooltip"]').innerText`
  );
  if (
    !tooltipText.includes('Delete protection is enabled') ||
    !tooltipText.includes(
      'This node cannot be deleted while protection is enabled'
    )
  ) {
    throw new Error(`unexpected tooltip: ${tooltipText}`);
  }
  const cardMetrics = await evaluate(`(() => {
    const rect = (el) =>
      el
        ? {
            w: Math.round(el.getBoundingClientRect().width),
            h: Math.round(el.getBoundingClientRect().height),
          }
        : null;
    const css = (el) => (el ? getComputedStyle(el) : null);
    const byText = (root, text) =>
      root
        ? [...root.querySelectorAll('*')].find(
            (el) => el.children.length === 0 && el.textContent.trim() === text
          )
        : null;
    const resources = document.querySelector('[data-testid="node-resources"]');
    const pricing = document.querySelector('[data-testid="node-pricing"]');
    const cpu = document.querySelector('[data-testid="resource-cpu"]');
    const swatches = cpu
      ? [...cpu.querySelectorAll('div')]
          .filter((el) => {
            const style = getComputedStyle(el);
            return style.width === '8px' && style.height === '8px';
          })
          .map((el) => getComputedStyle(el).backgroundColor)
      : [];
    const hexicons = [...document.querySelectorAll('svg')]
      .filter((el) => el.getAttribute('viewBox') === '0 0 65 72')
      .map(rect);
    const label = byText(cpu, 'CPU');
    const value = byText(cpu, '45');
    const priceLabel = byText(pricing, 'INSTANCE LIST PRICE');
    const priceValue = byText(pricing, '$1.00');
    const verticals = pricing
      ? [...pricing.querySelectorAll('.MuiDivider-root')]
          .map(rect)
          .filter((r) => r && r.h === 40)
      : [];
    const fontOf = (el) =>
      el
        ? [
            css(el).fontSize,
            css(el).lineHeight,
            css(el).fontWeight,
            css(el).color,
          ].join(' ')
        : null;
    return {
      resourcesH: rect(resources)?.h,
      resourceCards: [...document.querySelectorAll('[data-testid^="resource-"]')]
        .map(rect)
        .filter((r) => r && r.w > 100),
      labelFont: fontOf(label),
      valueFont: fontOf(value),
      swatches,
      hexicons,
      pricingH: rect(pricing)?.h,
      priceLabelFont: fontOf(priceLabel),
      priceValueFont: fontOf(priceValue),
      verticalDividers: verticals.length,
    };
  })()`);

  const fail = (message) => {
    throw new Error(message);
  };
  if (cardMetrics.resourcesH !== 305) {
    fail(`resources card height ${cardMetrics.resourcesH}, expected 305`);
  }
  if (
    cardMetrics.resourceCards.length !== 4 ||
    cardMetrics.resourceCards.some((card) => card.h !== 210)
  ) {
    fail(`resource cards ${JSON.stringify(cardMetrics.resourceCards)}`);
  }
  if (cardMetrics.labelFont !== '12px 18px 600 rgb(5, 25, 34)') {
    fail(`resource label font ${cardMetrics.labelFont}`);
  }
  if (cardMetrics.valueFont !== '28px 36px 600 rgb(5, 25, 34)') {
    fail(`resource value font ${cardMetrics.valueFont}`);
  }
  const expectedSwatches = [
    'rgb(82, 148, 247)',
    'rgb(225, 231, 234)',
    'rgb(64, 84, 93)',
  ];
  if (
    JSON.stringify(cardMetrics.swatches) !== JSON.stringify(expectedSwatches)
  ) {
    fail(`legend swatches ${JSON.stringify(cardMetrics.swatches)}`);
  }
  if (
    cardMetrics.hexicons.length < 3 ||
    cardMetrics.hexicons.some((icon) => icon.w !== 40 || icon.h !== 40)
  ) {
    fail(`hex icons ${JSON.stringify(cardMetrics.hexicons)}`);
  }
  if (cardMetrics.pricingH !== 270) {
    fail(`pricing card height ${cardMetrics.pricingH}, expected 270`);
  }
  if (cardMetrics.priceLabelFont !== '10px 12px 600 rgb(93, 110, 117)') {
    fail(`pricing label font ${cardMetrics.priceLabelFont}`);
  }
  if (cardMetrics.priceValueFont !== '14px 22px 600 rgb(5, 25, 34)') {
    fail(`pricing value font ${cardMetrics.priceValueFont}`);
  }
  if (cardMetrics.verticalDividers !== 2) {
    fail(`pricing dividers ${cardMetrics.verticalDividers}, expected 2`);
  }

  await shot('03-node-details');
  await evaluate(
    `document.querySelector('[aria-label^="Delete protection is enabled"]').dispatchEvent(new MouseEvent('mouseout', { bubbles: true }))`
  );
  await sleep(300);
});

await step(
  'disable flow: confirm, lock disappears, snackbar shown',
  async () => {
    await click('[aria-label="Actions for extended-node"]');
    await clickMenuItem('Disable delete protection');
    await waitFor(
      `Boolean(document.querySelector('[data-testid="disable-delete-protection-dialog"]'))`,
      'disable dialog'
    );
    const banner = await evaluate(
      `document.querySelector('[data-testid="disable-delete-protection-banner"]')?.textContent ?? ''`
    );
    if (!banner.includes('The autoscaler may remove this node')) {
      throw new Error('disable dialog is missing the autoscaler warning');
    }
    await expectDialogMetrics(
      'disable-delete-protection-dialog',
      {
        dialog: 380,
        width: 560,
        header: 84,
        footer: 72,
        banner: 82,
        impact: 126,
      },
      'disable dialog'
    );
    await shot('04-disable-dialog');
    await click('[data-testid="confirm-disable-delete-protection"]');
    await waitFor(
      `document.body.innerText.includes('Delete protection disabled')`,
      'disabled snackbar'
    );
    await waitFor(
      `document.querySelectorAll('[aria-label^="Delete protection is enabled"]').length === 0`,
      'lock removed'
    );
    await shot('05-after-disable');
  }
);

await step('enable flow: confirm, lock returns, snackbar shown', async () => {
  await click('[aria-label="Actions for extended-node"]');
  await clickMenuItem('Enable delete protection');
  await waitFor(
    `Boolean(document.querySelector('[data-testid="enable-delete-protection-dialog"]'))`,
    'enable dialog'
  );
  const banner = await evaluate(
    `document.querySelector('[data-testid="enable-delete-protection-banner"]')?.textContent ?? ''`
  );
  if (!banner.includes('The autoscaler won’t remove this node')) {
    throw new Error('enable dialog is missing the autoscaler explanation');
  }
  await shot('06-enable-dialog');
  await click('[data-testid="confirm-enable-delete-protection"]');
  await waitFor(
    `document.body.innerText.includes('Delete protection enabled')`,
    'enabled snackbar'
  );
  await waitFor(
    `Boolean(document.querySelector('[aria-label^="Delete protection is enabled"]'))`,
    'lock restored'
  );
  await shot('07-after-enable');
});

await step(
  'failed protection update shows an inline error and keeps the dialog',
  async () => {
    await openDemoControls();
    await toggleDemoCheckbox('Fail delete protection updates');
    await closeDemoControls();

    await click('[aria-label="Actions for extended-node"]');
    await clickMenuItem('Disable delete protection');
    await waitFor(
      `Boolean(document.querySelector('[data-testid="disable-delete-protection-dialog"]'))`,
      'disable dialog for failure'
    );
    await click('[data-testid="confirm-disable-delete-protection"]');
    await waitFor(
      `document.body.innerText.includes('Couldn’t disable delete protection')`,
      'inline error banner'
    );
    const stillOpen = await evaluate(
      `Boolean(document.querySelector('[data-testid="disable-delete-protection-dialog"]'))`
    );
    if (!stillOpen) throw new Error('dialog closed after a failed request');
    await shot('08-error-state');
    await click('[data-testid="cancel-disable-delete-protection"]');

    await openDemoControls();
    await toggleDemoCheckbox('Fail delete protection updates');
    await closeDemoControls();
  }
);

await step('delete protected flow: acknowledgment gates deletion', async () => {
  await send('Page.navigate', { url: `${BASE}/clusters/prod-us/nodes` });
  await waitFor(
    `document.querySelectorAll('[data-testid^="node-row-"]').length === 4`,
    'list ready'
  );
  await click('[aria-label="Actions for extended-node"]');
  await clickMenuItem('Delete node');
  await waitFor(
    `Boolean(document.querySelector('[data-testid="delete-protected-node-dialog"]'))`,
    'delete dialog'
  );
  const disabled = await evaluate(
    `document.querySelector('[data-testid="confirm-delete-protected-node"]').disabled`
  );
  if (!disabled) throw new Error('Delete node enabled before acknowledgment');
  await shot('09-delete-dialog-disabled');
  await evaluate(
    `document.querySelector('[data-testid="acknowledge-delete-protection"]').click()`
  );
  await waitFor(
    `document.querySelector('[data-testid="confirm-delete-protected-node"]').disabled === false`,
    'confirm enabled'
  );
  await shot('10-delete-dialog-enabled');
});

await step(
  'deleting removes the row and shows the audit-log snackbar',
  async () => {
    await click('[data-testid="confirm-delete-protected-node"]');
    await waitFor(
      `document.querySelectorAll('[data-testid^="node-row-"]').length === 3`,
      'three rows after delete'
    );
    await waitFor(
      `document.body.innerText.includes('Node deleted')`,
      'delete snackbar'
    );
    await waitFor(
      `document.body.innerText.includes('View audit log')`,
      'audit log link'
    );
    await shot('11-after-delete');
  }
);

await step('audit log records the deletion', async () => {
  await evaluate(`(() => {
    const link = [...document.querySelectorAll('a')]
      .find((a) => a.textContent.trim() === 'View audit log');
    link.click();
    return true;
  })()`);
  await waitFor(`location.pathname.endsWith('/audit-log')`, 'audit log route');
  await waitFor(
    `document.body.innerText.includes('Node deleted')`,
    'audit event'
  );
  await shot('12-audit-log');
});

await step('empty cluster state', async () => {
  await send('Page.navigate', { url: `${BASE}/clusters/prod-us/nodes` });
  await waitFor(
    `document.querySelectorAll('[data-testid^="node-row-"]').length === 3`,
    'list ready again'
  );
  await openDemoControls();
  await chooseScenario('Empty cluster');
  await closeDemoControls();
  await waitFor(
    `Boolean(document.querySelector('[data-testid="nodes-empty-state"]'))`,
    'empty state'
  );
  await shot('13-empty-state');
  await openDemoControls();
  await chooseScenario('Normal');
  await closeDemoControls();
  await waitFor(
    `document.querySelectorAll('[data-testid^="node-row-"]').length === 3`,
    'list restored'
  );
});

await step('slow scenario shows loading skeletons', async () => {
  await openDemoControls();
  await chooseScenario('Slow network');
  await closeDemoControls();
  await waitFor(
    `document.querySelectorAll('.MuiSkeleton-root').length > 0`,
    'skeleton rows during slow load',
    2000
  );
  await shot('14-loading');
  await waitFor(
    `document.querySelectorAll('[data-testid^="node-row-"]').length === 3`,
    'slow list load',
    6000
  );
  await openDemoControls();
  await chooseScenario('Normal');
  await closeDemoControls();
  await waitFor(
    `document.querySelectorAll('[data-testid^="node-row-"]').length === 3`,
    'list restored after slow scenario'
  );
});

await step('narrow viewport has no page-wide horizontal scroll', async () => {
  await setViewport(390, 844, false);
  await sleep(600);
  await shot('15-narrow');
  const metrics = await evaluate(`(() => {
    const el = document.documentElement;
    const tableScroller = [...document.querySelectorAll('[data-testid="nodes-table-card"] div')]
      .find((node) => getComputedStyle(node).overflowX === 'auto');
    if (!tableScroller) throw new Error('table scroller missing');
    tableScroller.scrollLeft = 300;
    const tableScrollLeft = tableScroller.scrollLeft;
    tableScroller.scrollLeft = 0;
    return {
      clientWidth: el.clientWidth,
      innerWidth: window.innerWidth,
      pageScrollLeft: el.scrollLeft,
      bodyScrollLeft: document.body.scrollLeft,
      tableScrollLeft,
    };
  })()`);
  if (metrics.pageScrollLeft !== 0 || metrics.bodyScrollLeft !== 0) {
    throw new Error(`page shifts horizontally: ${JSON.stringify(metrics)}`);
  }
  if (!(metrics.tableScrollLeft > 0)) {
    throw new Error(
      `table does not scroll internally: ${JSON.stringify(metrics)}`
    );
  }
  console.log('narrow metrics', metrics);
  await setViewport(1440, 900);
});

console.log('\nConsole errors:', consoleErrors.length ? consoleErrors : 'none');
console.log(
  `\nSummary: ${results.filter((r) => r.ok).length} passed, ${
    results.filter((r) => !r.ok).length
  } failed`
);
writeFileSync(
  `${OUT}/results.json`,
  JSON.stringify({ results, consoleErrors }, null, 2)
);

ws.close();
stopChrome();
process.exit(results.some((r) => !r.ok) ? 1 : 0);
