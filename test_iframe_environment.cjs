const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log('[IFRAME CONSOLE ERROR]:', msg.text());
      errors.push(msg.text());
    }
  });
  page.on('pageerror', err => {
    console.log('[IFRAME PAGE ERROR]:', err.message);
    errors.push(err.message);
  });

  // Create an HTML page containing an iframe pointing to http://localhost:8080
  const containerHtml = `
    <!DOCTYPE html>
    <html>
      <head><title>Parent Container</title></head>
      <body>
        <iframe id="app-frame" src="http://localhost:8080/" style="width: 800px; height: 600px; border: 1px solid black;"></iframe>
      </body>
    </html>
  `;

  await page.setContent(containerHtml);
  
  // Wait for the iframe to load
  await new Promise(r => setTimeout(r, 3000));

  const frame = page.frames().find(f => f.url().includes('localhost:8080'));
  if (frame) {
    console.log("Iframe found and loaded! URL:", frame.url());
    const text = await frame.evaluate(() => document.body.innerText);
    console.log("Iframe text preview:", text.substring(0, 300));
  } else {
    console.log("❌ Iframe not found!");
  }

  await page.screenshot({ path: "iframe_test.png" });
  await browser.close();
  console.log("Total errors in iframe:", errors.length);
})();
