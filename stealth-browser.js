// stealth-browser.js
const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');

puppeteer.use(StealthPlugin());

async function launchStealthBrowser() {
  const browser = await puppeteer.launch({
    headless: false,
    args: [
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--disable-blink-features=AutomationControlled',
      '--disable-infobars',
      '--start-maximized',
      '--window-size=1920,1080',
    ],
    ignoreDefaultArgs: ['--enable-automation'],
    defaultViewport: null,
  });

  const page = await browser.newPage();

  // Stealth patches
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
    Object.defineProperty(navigator, 'plugins', { get: () => [{ name: 'Chrome PDF Viewer' }] });
    Object.defineProperty(navigator, 'languages', { get: () => ['en-US', 'en'] });
    delete window.cdc_adoQpoasnfa76pfcZLmcfl_Array;
    delete window.cdc_adoQpoasnfa76pfcZLmcfl_Promise;
    delete window.cdc_adoQpoasnfa76pfcZLmcfl_Symbol;
  });

  // Mutation Listener
  await page.evaluateOnNewDocument(() => {
    (function () {
      const observer = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
          if (mutation.type === 'attributes') {
            if (mutation.attributeName === 'data-__webdriver_id') continue;

            let id = mutation.target.dataset.__webdriver_id;
            if (!id) {
              id = Math.random().toString(36).substring(2) + Date.now().toString(36);
              mutation.target.dataset.__webdriver_id = id;
            }

            const json = JSON.stringify({
              target: id,
              name: mutation.attributeName,
              value: mutation.target.getAttribute(mutation.attributeName),
              oldValue: mutation.oldValue,
            });

            if (window.__webdriver_attribute) {
              window.__webdriver_attribute(json);
            } else {
              console.log('Attribute change:', json);
            }
          }
        }
      });

      observer.observe(document, {
        attributes: true,
        attributeOldValue: true,
        characterData: true,
        characterDataOldValue: true,
        childList: true,
        subtree: true,
      });

      console.log('%cMutation Listener Injected (Stealth Active)', 'color: green; font-size: 14px');
    })();
  });

  await page.goto('https://www.irctc.co.in/nget/train-search', {
    waitUntil: 'networkidle2',
    timeout: 60000,
  });

  return { browser, page };
}

module.exports = { launchStealthBrowser };