const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const width of [1440, 390]) {
      const phone = width === 390;
      const page = await browser.newPage({ viewport: { width, height: 900 }, isMobile: phone, hasTouch: phone });
      page.setDefaultTimeout(9000);
      const errors = [];
      page.on('pageerror', err => errors.push(err.message));
      await page.goto('http://127.0.0.1:4173/index.html#reel', { waitUntil: 'domcontentloaded' });
      const video = page.locator('#reel-slot video');
      const lead = async () => {
        await page.waitForFunction(() => document.querySelector('#reel-slot video')?.duration === 166);
        assert.equal(await video.getAttribute('aria-label'), 'Inside Lumify');
        assert.equal(await page.locator('#reelCount').textContent(), '01 / 07');
        assert(await video.evaluate(v => v.paused && !v.loop && !v.muted));
      };
      await lead();
      await page.screenshot({ path: 'reel-' + width + '.jpg' });
      await page.click('#reel-scrubber [aria-label="Play"]');
      await page.waitForFunction(() => document.querySelector('#reel-slot video').currentTime > 0.3);
      if (phone) {
        await page.locator('[aria-label="Seek video"]').tap();
        await page.waitForFunction(() => document.querySelector('#reel-slot video').currentTime > 60);
        for (const [w, h] of [[844, 390], [320, 568], [667, 262], [390, 844]]) {
          const time = await video.evaluate(v => v.currentTime);
          await page.setViewportSize({ width: w, height: h });
          await page.waitForFunction(({ time, portrait }) => {
            const video = document.querySelector('#reel-slot video');
            const timeline = document.querySelector('#reel-scrubber .reel-timeline');
            return !!timeline === portrait && !video.paused && video.currentTime > time + 0.15;
          }, { time, portrait: w < h });
          const clipped = await page.locator('#dots button, #reel-scrubber button:visible, #reel-slot').evaluateAll(nodes =>
            nodes.filter(node => {
              const r = node.getBoundingClientRect();
              return r.top < 0 || r.left < 0 || r.bottom > innerHeight || r.right > innerWidth;
            }).map(node => node.getAttribute('aria-label') || node.id)
          );
          assert.deepEqual(clipped, [], 'Controls outside ' + w + 'x' + h + ' ' + clipped);
        }
      }
      await page.click('#reel-scrubber [aria-label="Pause"]');
      const range = page.locator('[aria-label="Seek video"]');
      for (const t of [13, 24.5, 31, 39, 68, 102, 135, 160, 165.5]) {
        await range.evaluate((r, t) => { r.value = t; r.dispatchEvent(new Event('input')); }, t);
        await page.waitForFunction(t => {
          const v = document.querySelector('#reel-slot video');
          return !v.seeking && v.paused && Math.abs(v.currentTime - t) < 0.11;
        }, t);
      }
      await video.click();
      await page.waitForFunction(() => document.querySelector('#reel-slot video').ended);
      const dots = page.locator('#dots button');
      assert.equal(await dots.count(), 7);
      for (let i = 1; i < 7; i++) {
        await dots.nth(i).click();
        assert.equal(await page.locator('#reel-slot .reel-placard').count(), 0);
        if (i === 1) assert.match(await video.getAttribute('src'), /GenAI_Animation/);
        else assert.equal(await page.locator('#reel-slot img').count(), 1);
      }
      await page.locator('#tab-overview').evaluate(el => el.click());
      await page.locator('#tab-reel').evaluate(el => el.click());
      await lead();
      assert.deepEqual(errors, []);
      console.log(width, 'passed');
      await page.close();
    }
  } finally {
    await browser.close();
  }
})();
