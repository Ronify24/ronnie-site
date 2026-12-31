const { chromium } = require('playwright');
const fs = require('node:fs');

// Use the finished live scene with its lens lighting, without the workspace UI.
async function titleScene(page) {
  await page.locator('#atSeek').evaluate(seek => {
    seek.value = '63';
    seek.dispatchEvent(new Event('input'));
  });
  await page.waitForSelector('#atMesh:visible');
  await page.evaluate(async () => {
    await document.querySelector('#atNight').decode();
    document.body.append(document.querySelector('#atCanvas'));
  });
  await page.addStyleTag({ content: `
    html,body { background: transparent !important; }
    body > :not(#atCanvas), #atCanvas > :not(#atScene) { display:none !important; }
    #atCanvas {
      position:fixed; inset:0 auto auto 210px; width:1920px; height:1080px;
      margin:0; border-radius:0; box-shadow:none;
      mask-image:linear-gradient(90deg,transparent 4%,#0001 13%,#0003 21%,#0008 30%,#000e 39%,black 50%);
    }
  ` });
  await page.screenshot({ path: 'moonlight.png', omitBackground: true });
}

async function capture(start, stop) {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    page.on('pageerror', error => console.error(error.message));
    await page.goto('http://127.0.0.1:4173/portfolio/', { waitUntil: 'domcontentloaded' });
    await page.click('#expand');
    await page.mouse.move(0, 0);
    await page.waitForTimeout(1900);
    if (start === 'title') {
      await titleScene(page);
      return;
    }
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
if (process.argv[2] === 'title') capture('title');
else capture(...process.argv.slice(2).map(Number));
