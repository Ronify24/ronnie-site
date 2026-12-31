const { chromium } = require('playwright');
const fs = require('node:fs');

async function capture(start, stop) {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    page.on('pageerror', error => console.error(error.message));
    await page.goto('http://127.0.0.1:4173/portfolio/', { waitUntil: 'domcontentloaded' });
    await page.click('#expand');
    await page.mouse.move(0, 0);
    await page.waitForTimeout(1900);
    await page.addStyleTag({ content: '#tools,#large .close,#reelTitle{visibility:hidden!important}' });
    const client = await page.context().newCDPSession(page);
    const folder = 'cap' + start;
    fs.mkdirSync(folder, { recursive: true });
    const log = fs.createWriteStream(folder + '/log');
    let frame = 0;
    client.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
      client.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
      log.write(frame + ' ' + metadata.timestamp + '\n');
      fs.writeFileSync(folder + '/' + frame + '.jpg', Buffer.from(data, 'base64'));
      frame++;
    });
    await client.send('Page.startScreencast', { format: 'jpeg', quality: 94, maxWidth: 1920, maxHeight: 1080 });
    await page.evaluate(start => {
      window.stamps = [];
      const stamp = () => stamps.push([Date.now() / 1000, projects.indexOf(current)]);
      setTour(true);
      show(start);
      stamp();
      setInterval(stamp, 80);
    }, start);
    await page.waitForFunction(stop => stamps.at(-1)[1] === stop, stop, { timeout: 250000 });
    await client.send('Page.stopScreencast');
    log.end();
    fs.writeFileSync(folder + '/times', JSON.stringify(await page.evaluate(() => stamps)));
  } finally {
    await browser.close();
  }
}
capture(...process.argv.slice(2).map(Number));
