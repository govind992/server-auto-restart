
const { chromium } = require('playwright');

(async () => {
  console.log('⚖️ Starting Balanced DevTools Loop (Low CPU + Non-Stop Server Cycle)...');
  
  const browser = await chromium.launch({ 
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--blink-settings=imagesEnabled=false' // Images load nagari CPU/RAM bachaune
    ] 
  });

  const page = await browser.newPage();
  const TARGET_URL = 'https://goldenparkcollege.edu.np/';

  page.setDefaultTimeout(3000);

  let consecutiveFailures = 0;

  while (true) {
    try {
      const portal = page.locator('nextjs-portal');
      
      // Portal detect garne
      await portal.waitFor({ state: 'attached', timeout: 2000 });

      // 1. Click N Logo
      await portal.locator('button, [data-nextjs-dev-tools-button]').first().click({ force: true, timeout: 800 });
      
      // 2. Click Preferences
      await portal.locator('text="Preferences"').first().click({ force: true, timeout: 800 });

      // 3. Click Restart
      const restartBtn = portal.locator('button:has-text("Restart")').first();
      await restartBtn.click({ force: true, timeout: 800 });

      console.log(`⚡ [${new Date().toLocaleTimeString()}] RESTART CLICKED (Low Load Mode)`);
      consecutiveFailures = 0;

      // Perfect timing window: 600ms (Laptop cool rahanchha, server setup huna paudaina)
      await page.waitForTimeout(600);

    } catch (error) {
      consecutiveFailures++;

      // Yadi 4-5 choti continuous fail bhayo bhane matra smooth refresh garne
      if (consecutiveFailures >= 4) {
        console.log('🔄 Re-syncing DevTools UI...');
        consecutiveFailures = 0;
        await page.goto(TARGET_URL, { waitUntil: 'commit', timeout: 4000 }).catch(() => {});
      } else {
        await page.waitForTimeout(400);
      }
    }
  }
})();
