const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 2600, height: 2400 } });
  await p.goto('file://' + path.join(__dirname, 'brand.html'));
  await p.evaluate(() => document.fonts.ready);
  const out = path.join(__dirname, '..');
  await (await p.$('#avatar')).screenshot({ path: path.join(out, 'avatar_800x800.png') });
  await (await p.$('#banner')).screenshot({ path: path.join(out, 'banner_2560x1440.png') });
  await b.close();
})();
