const { app, BrowserWindow, ipcMain, safeStorage, dialog, Tray, Menu, shell, net } = require('electron');
const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { spawn, execFileSync } = require('child_process');
const os = require('os');
const { autoUpdater } = require('electron-updater');


// // =========================================
// // SABBOLE PAGE-WORLD STEALTH (Original Selenium style)
// // =========================================
// const SABBOLE_STEALTH_SCRIPT = `
//     (function () {
//         if (window.__SABBOLE_STEALTH_INJECTED__) return;
//         window.__SABBOLE_STEALTH_INJECTED__ = true;
//         // 1. Original Selenium-style stealth
//         try {
//             Object.defineProperty(navigator, 'webdriver', {
//                 get: () => false,
//                 configurable: true
//             });
//         } catch (e) {}
//         try {
//             Object.defineProperty(navigator, 'plugins', {
//                 get: () => [{ name: 'Chrome PDF Viewer' }],
//                 configurable: true
//             });
//         } catch (e) {}
//         try {
//             Object.defineProperty(navigator, 'languages', {
//                 get: () => ['en-US', 'en'],
//                 configurable: true
//             });
//         } catch (e) {}
//         // CDC leftovers (original)
//         try { delete window.cdc_adoQpoasnfa76pfcZLmcfl_Array; } catch (e) {}
//         try { delete window.cdc_adoQpoasnfa76pfcZLmcfl_Promise; } catch (e) {}
//         try { delete window.cdc_adoQpoasnfa76pfcZLmcfl_Symbol; } catch (e) {}
//         // Extra common automation flags
//         ['__webdriver', 'webdriver', '__webdriver_evaluate', '__webdriver_script',
//         '__webdriver_unwrapped', 'callPhantom', '_phantom', '__nightmare',
//         '_selenium', 'domAutomation', 'domAutomationController'].forEach(function (f) {
//             try { delete navigator[f]; } catch (e) {}
//             try { delete window[f]; } catch (e) {}
//         });
//         // 2. Original Mutation Listener (exact behaviour)
//         window.__webdriver_attribute = function (json) {
//             // Debug ke liye (production mein hata sakte ho)
//             // console.log('[SABBOLE Mutation]', JSON.parse(json));
//         };
//         try {
//             const observer = new MutationObserver(function (mutations) {
//                 for (const mutation of mutations) {
//                     if (mutation.type === 'attributes') {
//                         if (mutation.attributeName === 'data-__webdriver_id') {
//                             break;
//                         }
//                         const curr = mutation.target.getAttribute(mutation.attributeName);
//                         let id = mutation.target.dataset.__webdriver_id;
//                         if (!id) {
//                             id = Math.random().toString(36).substring(2) + Date.now().toString(36);
//                             mutation.target.dataset.__webdriver_id = id;
//                         }
//                         const json = JSON.stringify({
//                             target: id,
//                             name: mutation.attributeName,
//                             value: curr,
//                             oldValue: mutation.oldValue
//                         });
//                         if (window.__webdriver_attribute) {
//                             window.__webdriver_attribute(json);
//                         }
//                     }
//                 }
//             });
//             observer.observe(document, {
//                 attributes: true,
//                 attributeOldValue: true,
//                 characterData: true,
//                 characterDataOldValue: true,
//                 childList: true,
//                 subtree: true
//             });
//             console.log('%c[SABBOLE] Original Stealth + Mutation Listener injected (page world)', 'color: lime; font-weight: bold');
//         } catch (e) {
//             console.error('[SABBOLE] Mutation Listener error:', e);
//         }
//     })();
// `;

function findElementByText(tagName, searchText) {
    const target = String(searchText || '').trim().toLowerCase();

    if (!target) return null;

    return Array.from(document.querySelectorAll(tagName)).find(element => {
        const text = (element.innerText || element.textContent || '')
            .replace(/\s+/g, ' ')
            .trim()
            .toLowerCase();

        return text.includes(target);
    }) || null;
}
function randomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function randomDelay(min, max) {
  return new Promise(res => setTimeout(res, randomNumber(min, max)));
}
function waitForNext(targetTime) {
  return new Promise((resolve) => { // Format: HH:MM:SS:MS
      let [h, m, s, ms] = targetTime.split(":").map(Number);
      if (!ms) ms = 0;
      const now = new Date();
      const target = new Date();
      target.setHours(h);
      target.setMinutes(m);
      target.setSeconds(s);
      target.setMilliseconds(ms);
      let diff = target.getTime() - now.getTime();
      // ??? ??? ???? ???? ?? ?? ????? return
      if (diff <= 0) return resolve(true);
      // exact delay ?? wait
      setTimeout(() => resolve(true), diff);
  });
}
function waitUntil(checkFn) {
  return new Promise(resolve => {
    function loop() {
      try {
        if (checkFn()) return resolve(true);
      } catch (e) {
        console.error('Ignore error & keep retrying', e);
      }
      requestAnimationFrame(loop);
    }
    loop();
  });
}
function waitForScrollEnd() {
  return new Promise(resolve => {
    let lastPos = window.scrollY;
    let stableCount = 0;
    function check() {
      const currentPos = window.scrollY;
      if (Math.abs(currentPos - lastPos) <= 1) {
        stableCount++;
        if (stableCount >= 5) return resolve();
      } else {
        stableCount = 0;
      }
      lastPos = currentPos;
      requestAnimationFrame(check);
    }
    requestAnimationFrame(check);
  });
}
async function humanLikeTyping(element, text) {
  if (!element) return;
  text = String(text ?? "");
  const prototype = element instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const valueSetter = Object.getOwnPropertyDescriptor(prototype, "value")?.set;
  // -------------------------
  // 1) Scroll into view
  // -------------------------
  const rect = element.getBoundingClientRect();
  const isVisible = rect.bottom > 0 && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth;
  if (!isVisible) {
      element.scrollIntoView({behavior: "smooth", block: "center", inline: "center"});
      await waitForScrollEnd();
  }
  // -------------------------
  // 2) Blur old element & focus new
  // -------------------------
  const old = document.activeElement;
  if (old && old !== element && typeof old.blur === "function") {
    old.blur();
  }
  if (typeof element.focus === "function") {
    element.focus({preventScroll: true});

    await randomDelay(75, 150);
  }
  // -------------------------
  // 3) Clear existing text
  // -------------------------
  if (typeof element.value === "string" && element.value.length > 0) {
    if (valueSetter) { valueSetter.call(element, ""); } else { element.value = ""; }
    element.dispatchEvent(new InputEvent("input", { bubbles: true }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
  }
  await randomDelay(75, 150);
  // -------------------------
  // 4) Type text naturally
  // -------------------------
  for (let char of text) {
    let finalChar = char;
    // Correct key
    element.dispatchEvent(new KeyboardEvent("keydown", { key: finalChar, bubbles: true }));
    if (valueSetter) { valueSetter.call(element, element.value + finalChar); } else { element.value += finalChar; }
    element.dispatchEvent(new InputEvent("input", { bubbles: true }));
    element.dispatchEvent(new KeyboardEvent("keyup", { key: finalChar, bubbles: true }));
    await randomDelay(100, 200);
    if (Math.random() < 0.2) {
      await randomDelay(150, 300);
    }
  }
  element.dispatchEvent(new Event("change", { bubbles: true }));

}
async function simulateClick(element) {
  if (!element) return false;
  if (element.tagName.toLowerCase() === "li") {
    const span = element.querySelector("span");
    if (span) element = span;
  }
  const rect = element.getBoundingClientRect();
  const isVisible = rect.bottom > 0 && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth;
  if (!isVisible) {
      element.scrollIntoView({behavior: "smooth", block: "center", inline: "center"});
      await waitForScrollEnd();
  }
  const r = element.getBoundingClientRect();
  const padding = 10;
  const targetX = r.left + padding + Math.random() * (r.width - padding * 2);
  const targetY = r.top + padding + Math.random() * (r.height - padding * 2);
  const overshootX = targetX + (Math.random() > 0.5 ? 12 : -12);
  const overshootY = targetY + (Math.random() > 0.5 ? 12 : -12);
  function fire(type, x, y) {
    element.dispatchEvent(new MouseEvent(type, {
      bubbles: true,
      cancelable: true,
      view: window,
      clientX: x,
      clientY: y,
      screenX: window.screenX + x,
      screenY: window.screenY + y,
      pageX: window.scrollX + x,
      pageY: window.scrollY + y,
      pointerType: "mouse",
      isPrimary: true,
      button: 0,
      detail: 1
    }));
  }
  async function curvedMove(fromX, fromY, toX, toY, steps = 22 + Math.random() * 12) {
    for (let i = 0; i < steps; i++) {
      const t = i / steps;
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const curveOffset = (Math.random() - 0.5) * 25;
      const x = (fromX + (toX - fromX) * ease) + Math.random() * 0.8 * (Math.random() > 0.5 ? 1 : -1);
      const y = (fromY + (toY - fromY) * ease) + curveOffset * 0.05;
      fire("pointermove", x, y);
      fire("mousemove", x, y);
      await randomDelay(5, 10);
    }
  }
  const old = document.activeElement;
  if(old && old !== element && typeof old.blur === "function") {
    old.blur();
  }
  await curvedMove(0, 0, overshootX, overshootY);
  fire("mouseenter", overshootX, overshootY);
  fire("mouseover", overshootX, overshootY);
  await curvedMove(overshootX, overshootY, targetX, targetY);
  fire("mousemove", targetX, targetY);
  element.focus?.();
  fire("pointerdown", targetX, targetY);
  fire("mousedown", targetX, targetY);
  await randomDelay(5, 10);
  fire("pointerup", targetX, targetY);
  fire("mouseup", targetX, targetY);
  fire("click", targetX, targetY);
  const tag = element.tagName.toLowerCase();
  const type = (element.type || "").toLowerCase();
  return true;
}

// =======================================
// SABBOLE STARTUP UPDATE LOGGER
// =======================================
function startupUpdateLog(message) {
    try {
        const logFile = path.join(
            app.getPath('userData'),
            'startup-update.log'
        );

        fs.appendFileSync(
            logFile,
            `[${new Date().toISOString()}] ${message}\r\n`,
            'utf8'
        );
    } catch (error) {
        console.error('[SABBOLE STARTUP LOG]', error);
    }
}
let mainWindow;
let splashWindow = null;
let dashboardReadyPromise = Promise.resolve();
let customerAuthenticated = false;
let startupFlowComplete = false;
let tray = null;
let isQuitting = false;
let idWindow;
let ticketWindow;
let ticketListWindow;
let ticketBookingWindow = null;
const ticketBookingWindows = new Map();
let pairWindowCounter = 0;
let irctcBookingWindow = null;
const irctcBookingWindows = new Map();
const irctcWindowSlots = new Map();
function acquireIrctcWindowSlot(pairWindowId) {
    if (irctcWindowSlots.has(pairWindowId)) return irctcWindowSlots.get(pairWindowId);
    const occupiedSlots = new Set(irctcWindowSlots.values());
    const slotIndex = Array.from({ length: 6 }, (_, index) => index).find(index => !occupiedSlots.has(index));
    if (slotIndex === undefined) throw new Error('Maximum 6 booking windows already open.');
    irctcWindowSlots.set(pairWindowId, slotIndex);
    return slotIndex;
}
const chromeBookingProcesses = new Map();
const chromeLaunchLocks = new Set();
const chromeAutomationSessions = new Map();
const chromeLaunchQueues = new Map();
const irctcLaunchQueues = new Map();
function releaseChromeLaunchQueue(
    ticketId,
    pairWindowId,
    cancelled = false
) {
    const queue = chromeLaunchQueues.get(ticketId);
    const entry = queue?.entries.get(pairWindowId);

    if (entry) {
        if (cancelled) {
            entry.cancelled = true;
        }

        entry.resolve();
        queue.entries.delete(pairWindowId);
    }

    // Queue ko tabhi delete karo jab uska poora launch chain complete ho
    if (queue && queue.entries.size === 0) {
        queue.tail.then(() => {
            if (
                chromeLaunchQueues.get(ticketId) === queue &&
                queue.entries.size === 0
            ) {
                chromeLaunchQueues.delete(ticketId);
            }
        });
    }
}
function releaseIrctcLaunchQueue(
    ticketId,
    pairWindowId,
    cancelled = false
) {
    const queue = irctcLaunchQueues.get(ticketId);
    const entry = queue?.entries.get(pairWindowId);

    if (entry) {
        if (cancelled) {
            entry.cancelled = true;
        }

        entry.resolve();
        queue.entries.delete(pairWindowId);
    }

    // Queue ko tabhi delete karo jab poora launch chain complete ho
    if (queue && queue.entries.size === 0) {
        queue.tail.then(() => {
            if (
                irctcLaunchQueues.get(ticketId) === queue &&
                queue.entries.size === 0
            ) {
                irctcLaunchQueues.delete(ticketId);
            }
        });
    }
}
// ===============================
// SABBOLE NATIVE FOCUS LOCK
// ===============================

let focusLockProcess = null;
let focusLockOwnerWindowId = null;

function stopSabboleNativeFocusLock(ownerWindowId = null) {
    if (!focusLockProcess) return;

    if (
        ownerWindowId !== null &&
        focusLockOwnerWindowId !== ownerWindowId
    ) {
        return;
    }

    const child = focusLockProcess;

    focusLockProcess = null;
    focusLockOwnerWindowId = null;

    try {
        if (!child.killed) {
            child.kill();
        }
    } catch (error) {
        console.error('[SABBOLE FOCUS LOCK] Stop error:', error);
    }
}

ipcMain.on('sabbole:focus-lock:start', (event) => {
    try {
        if (process.platform !== 'win32') return;

        const targetWindow = BrowserWindow.fromWebContents(event.sender);

        if (!targetWindow || targetWindow.isDestroyed()) {
            return;
        }

        // Same window ka helper already running hai.
        if (
            focusLockProcess &&
            focusLockOwnerWindowId === targetWindow.id
        ) {
            return;
        }

        // Purana helper stop karo.
        stopSabboleNativeFocusLock();

        const helperPath = app.isPackaged
            ? path.join(process.resourcesPath, 'focus-lock.ps1')
            : path.join(__dirname, 'focus-lock.ps1');

        if (!fs.existsSync(helperPath)) {
            console.error(
                '[SABBOLE FOCUS LOCK] Helper file missing:',
                helperPath
            );
            return;
        }

        const handleBuffer = targetWindow.getNativeWindowHandle();

        const windowHandle = handleBuffer.length >= 8
            ? handleBuffer.readBigUInt64LE(0)
            : BigInt(handleBuffer.readUInt32LE(0));

        const child = spawn(
            'powershell.exe',
            [
                '-NoLogo',
                '-NoProfile',
                '-NonInteractive',
                '-ExecutionPolicy',
                'Bypass',
                '-File',
                helperPath,
                '-WindowHandle',
                windowHandle.toString(),
                '-ParentPid',
                String(process.pid)
            ],
            {
                windowsHide: true,
                stdio: ['ignore', 'ignore', 'pipe']
            }
        );

        focusLockProcess = child;
        focusLockOwnerWindowId = targetWindow.id;

        console.log(
            '[SABBOLE FOCUS LOCK] Starting native helper.',
            targetWindow.id
        );

        child.stderr.on('data', (data) => {
            console.error(
                '[SABBOLE FOCUS LOCK ERROR]',
                data.toString()
            );
        });

        child.on('error', (error) => {
            console.error(
                '[SABBOLE FOCUS LOCK] Process error:',
                error
            );

            if (focusLockProcess === child) {
                focusLockProcess = null;
                focusLockOwnerWindowId = null;
            }
        });

        child.on('exit', (code, signal) => {
            console.log(
                '[SABBOLE FOCUS LOCK] Helper exited:',
                { code, signal }
            );

            if (focusLockProcess === child) {
                focusLockProcess = null;
                focusLockOwnerWindowId = null;
            }
        });

        targetWindow.once('closed', () => {
            stopSabboleNativeFocusLock(targetWindow.id);
        });

    } catch (error) {
        console.error(
            '[SABBOLE FOCUS LOCK] Startup failed:',
            error
        );
    }
});

app.on('before-quit', () => {
    stopSabboleNativeFocusLock();
});

// ===============================
// CHROME DEBUGGING PORT
// ===============================

async function waitForChromeDebugPort(profilePath, timeout = 15000) {
    const filePath = path.join(profilePath, 'DevToolsActivePort');
    const startTime = Date.now();

    while (Date.now() - startTime < timeout) {
        try {
            const content = await fs.promises.readFile(filePath, 'utf8');
            const port = Number(content.split(/\r?\n/)[0].trim());

            if (Number.isInteger(port) && port > 0) {
                return port;
            }
        } catch (error) {
            // Chrome ?? Debugging file ???? ?? ??????
        }

        await randomDelay(100, 150);
    }

    throw new Error('Chrome Debugging Port not found.');
}
// ===============================
// SABBOLE CHROME LOGIN AUTOMATION
// ===============================
// Chrome Passenger Submit Observer
async function startChromePassengerSubmitObserver(page, bookingData, sendStatus) {
    if (!page.__sabboleChromeStatusExposed) {
        await page.exposeFunction('__sabboleChromePassengerStatus', message => {
            if (message === 'NO SEAT AVAILABLE') sendStatus?.('PLEASE WAIT...');
            sendStatus?.(message);
        });
        page.__sabboleChromeStatusExposed = true;
    }

    await page.evaluate(racAllowed => {
        if (window.__sabboleChromePassengerObserver) return;

        let busy = false;
        let stopped = false;
        let popupHandled = false;
        let observer = null;
        let routeWatcher = null;
        let monitorTimer = null;
        let monitoringStarted = false;
        let continueClickListener = null;
        let lastPassengerToast = null;
        let lastPassengerToastSignature = '';

        const isPassengerPage = () => location.pathname === '/nget/booking/psgninput';

        const isReviewPage = () => location.pathname === '/nget/booking/reviewBooking';

        const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

        const randomDelay = (min, max) => delay(Math.floor(Math.random() * (max - min + 1)) + min);

        const stopObserver = () => {
            if (stopped) return;

            stopped = true;

            observer?.disconnect();
            if (continueClickListener) {
                document.removeEventListener("click", continueClickListener, true);
                continueClickListener = null;
            }

            if (routeWatcher) clearInterval(routeWatcher);
            if (monitorTimer) clearInterval(monitorTimer);

            routeWatcher = null;
            monitorTimer = null;

            window.__sabboleChromePassengerObserver = null;

            console.log('[SABBOLE CHROME] Passenger observer stopped.');
        };

        const findText = (tag, searchText) => {
            const target = String(searchText || '').trim().toLowerCase();

            if (!target) return null;

            return [...document.querySelectorAll(tag)].find(el =>
                (el.innerText || '').trim().toLowerCase().includes(target)
            ) || null;
        };

        const isVisible = el => {
            if (!el || !el.isConnected) return false;

            const style = getComputedStyle(el);
            const rect = el.getBoundingClientRect();
            return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
        };
        const getToast = () => [...document.querySelectorAll('div.ui-toast-detail')].find(isVisible) || null;
        const getContinueButton = () => [...document.querySelectorAll('button.train_Search.btnDefault, button.mob-bot-btn.search_btn')].find(el => (el.innerText || '').trim().toLowerCase() === 'continue' && !el.disabled && isVisible(el)) || null;
        let highLoadRetryBusy = false;
        window.__sabboleChromePassengerHighLoadRetry = async () => {
            if (highLoadRetryBusy || stopped || !isPassengerPage()) return;
            highLoadRetryBusy = true;
            let acquiredBusy = false;
            try {
                while (busy && !stopped && isPassengerPage()) await randomDelay(100, 150);
                if (stopped || !isPassengerPage()) return;
                busy = true;
                acquiredBusy = true;
                await window.__sabboleChromePassengerStatus('HIGH LOAD...');
                await randomDelay(1500, 3000);
                if (stopped || !isPassengerPage()) return;
                let button = null;
                const deadline = Date.now() + 10000;
                while (!button && !stopped && isPassengerPage() && Date.now() < deadline) {
                    button = getContinueButton();
                    if (!button) await randomDelay(125, 175);
                }
                if (!button || stopped || !isPassengerPage()) return;
                const clicked = await window.__sabboleChromeMouseClick('button.train_Search.btnDefault, button.mob-bot-btn.search_btn', 'Continue', 'exact');
                if (clicked) console.log('[SABBOLE CHROME PASSENGER] HIGH LOAD 510 retry click dispatched.');
                else console.warn('[SABBOLE CHROME PASSENGER] HIGH LOAD retry button click failed.');
            } catch (error) {
                console.error('[SABBOLE CHROME PASSENGER] HIGH LOAD retry error:', error);
            } finally {
                if (acquiredBusy) busy = false;
                highLoadRetryBusy = false;
            }
        };
        const startObserving = () => {
            if (!stopped && observer && document.body) {
                observer.observe(document.body, {
                    childList: true,
                    subtree: true,
                    attributes: true
                });
            }
        };
        async function handleChanges() {
            if (busy || stopped || !isPassengerPage()) return;

            busy = true;

            try {
                if (findText('span', 'Confirmation') && !popupHandled) {
                    popupHandled = true;

                    const racPresent = !!findText('span', 'RAC');
                    const splitCoaches = !!findText('span', 'different/split Coaches');

                    const unavailable =
                        !!findText('span', 'NOT AVAILABLE') ||
                        !!findText('span', 'TQWL') ||
                        !!findText('span', 'GNWL') ||
                        !!findText('span', 'WL');

                    if (unavailable && !(racAllowed && racPresent) && !splitCoaches) {
                        const unavailableCloseClicked = await window.__sabboleChromeMouseClick('button[type="button"][icon="fa fa-close"]');
                        if (!unavailableCloseClicked) console.warn('[SABBOLE CHROME] Unavailable popup close click could not be dispatched.');
                        await window.__sabboleChromePassengerStatus('NO SEAT AVAILABLE');
                        stopObserver();
                        console.log('[SABBOLE CHROME] Booking stopped: availability unavailable.');
                        return;
                    }
                    if (racAllowed && racPresent) {
                        const racConfirmClicked = await window.__sabboleChromeMouseClick('button[type="button"][icon="fa fa-check"]');
                        if (!racConfirmClicked) {
                            console.error('[SABBOLE CHROME] RAC confirmation click failed. Observer stopped safely.');
                            stopObserver();
                            return;
                        }
                    } else if (splitCoaches) {
                        const splitCloseClicked = await window.__sabboleChromeMouseClick('button[type="button"][icon="fa fa-close"]');
                        if (!splitCloseClicked) {
                            console.error('[SABBOLE CHROME] Split Coaches popup close click failed. Observer stopped safely.');
                            stopObserver();
                            return;
                        }
                    }
                    await randomDelay(150, 300);
                    popupHandled = false;
                    return;
                }

                const toast = getToast();
                if (!toast) {
                    lastPassengerToast = null;
                    lastPassengerToastSignature = '';
                    return;
                }
                const toastSignature = (toast.innerText || '').trim();
                if (toast === lastPassengerToast && toastSignature === lastPassengerToastSignature) return;
                lastPassengerToast = toast;
                lastPassengerToastSignature = toastSignature;
                console.log('[SABBOLE PASSENGER] Error Toast detected. Retry scheduled.');
                await window.__sabboleChromePassengerStatus('HIGH LOAD...');
                await randomDelay(1500, 3000);
                if (stopped || !isPassengerPage() || isReviewPage()) {
                    if (isReviewPage()) stopObserver();
                    return;
                }
                let continueButton = getContinueButton();
                const continueDeadline = Date.now() + 10000;
                while (!continueButton && !stopped && isPassengerPage() && !isReviewPage() && Date.now() < continueDeadline) {
                    await randomDelay(175, 250);
                    continueButton = getContinueButton();
                }
                if (stopped || !isPassengerPage() || isReviewPage()) {
                    if (isReviewPage()) stopObserver();
                    return;
                }
                if (!continueButton) {
                    console.warn('[SABBOLE PASSENGER] Continue button not available after waiting.');
                    return;
                }
                const continueClicked = await window.__sabboleChromeMouseClick('button.train_Search.btnDefault, button.mob-bot-btn.search_btn', 'Continue', 'exact');
                if (continueClicked) console.log('[SABBOLE PASSENGER] Error retry Continue click dispatched.');
                else console.warn('[SABBOLE PASSENGER] Error retry Continue click failed.');
            } catch (error) {
                console.error(
                    '[SABBOLE CHROME PASSENGER OBSERVER]',
                    error
                );
            } finally {
                busy = false;
            }
        }

        observer = new MutationObserver(() => {
            handleChanges();
        });

        window.__sabboleChromePassengerObserver = observer;

        const startMonitoring = () => {
            if (monitoringStarted || stopped || !isPassengerPage()) return;
            monitoringStarted = true;
            routeWatcher = setInterval(() => {
                if (isReviewPage()) {
                    console.log('[SABBOLE CHROME] Review Booking reached. Stopping Passenger monitoring.');
                    stopObserver();
                } else if (!isPassengerPage()) stopObserver();
            }, 200);
            monitorTimer = setInterval(() => handleChanges(), 150);
            startObserving();
            console.log('[SABBOLE CHROME] Continuous Toast monitoring active after first Continue click.');
        };
        continueClickListener = event => {
            const target = event.target instanceof Element ? event.target.closest('button.train_Search.btnDefault, button.mob-bot-btn.search_btn') : null;
            if (target && (target.innerText || '').trim().toLowerCase() === 'continue') startMonitoring();
        };
        document.addEventListener('click', continueClickListener, true);
        console.log('[SABBOLE CHROME] Waiting for first Continue click before monitoring.');

    }, !!bookingData?.ticket?.racallowed);
}

// Shared Chrome-only real mouse click helper
function createChromeMouseClick(page) {
    return async function chromeMouseClick(selector, text, matchMode = 'exact', options = {}) {
        const bounds = await page.evaluate(async ({ selector, text, matchMode, index, clickLabel, radioTarget, findValue }) => {
            const elements = Array.from(document.querySelectorAll(selector));

            const matchingElements = elements.filter(el => {
                if (findValue !== undefined && el.value !== findValue) return false;
                const label = clickLabel && el instanceof HTMLInputElement ? (el.id ? document.querySelector(`label[for="${CSS.escape(el.id)}"]`) : el.closest("label")) : null;
                const customRadio = radioTarget ? el.closest("p-radiobutton")?.querySelector('div[role="radio"]') : null;
                const target = customRadio || label || el;
                const content = (target.innerText || target.textContent || '').replace(/\s+/g, ' ').trim();
                const style = getComputedStyle(target);
                const rect = target.getBoundingClientRect();

                const visible = style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) > 0 && rect.width > 0 && rect.height > 0;

                const textMatches = !text || (matchMode === 'includes' ? content.toUpperCase().includes(String(text).toUpperCase()) : content.toUpperCase() === String(text).toUpperCase());

                return visible && textMatches && !el.disabled;
            });

            const element = Number.isInteger(index) ? matchingElements.find(el => el === elements[index]) : matchingElements[0];

            if (!element) return null;

            const clickElement = radioTarget ? element.closest("p-radiobutton")?.querySelector('div[role="radio"]') || element : clickLabel && element instanceof HTMLInputElement ? (element.id ? document.querySelector(`label[for="${CSS.escape(element.id)}"]`) : element.closest("label")) || element : element;
            clickElement.scrollIntoView({behavior: 'instant', block: 'center', inline: 'center'});

            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

            const clickStyle = getComputedStyle(clickElement);
            const rect = clickElement.getBoundingClientRect();
            if (clickStyle.display === 'none' || clickStyle.visibility === 'hidden' || Number(clickStyle.opacity) <= 0 || rect.width <= 0 || rect.height <= 0) return null;

            return {
                x: rect.left + rect.width * (0.15 + Math.random() * 0.70),
                y: rect.top + rect.height * (0.15 + Math.random() * 0.70),
                diagnostics: {
                    viewport: { width: window.innerWidth, height: window.innerHeight },
                    rect: { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right },
                    windowScrollY: window.scrollY, scrollableParents: (() => {
                        const result = [];
                        let parent = element.parentElement;
                        while (parent && result.length < 8) {
                            const style = getComputedStyle(parent);
                            if (parent.scrollHeight > parent.clientHeight + 2 || parent.scrollWidth > parent.clientWidth + 2) result.push({ tag: parent.tagName, className: String(parent.className || "").slice(0, 120), overflowY: style.overflowY, scrollTop: parent.scrollTop, clientHeight: parent.clientHeight, scrollHeight: parent.scrollHeight });
                            parent = parent.parentElement;
                        }
                        return result;
                    })()
                }
            };
        }, { selector, text, matchMode, index: Number.isInteger(options.index) ? options.index : null, clickLabel: options.clickLabel === true, radioTarget: options.radioTarget === true, findValue: options.findValue });

        if (!bounds) return false;

        await page.mouse.move(bounds.x, bounds.y);
        // ===== HEAT DIKHAO =====
        await page.evaluate((x, y) => {if (typeof window.drawHeat === 'function') window.drawHeat(x, y);}, bounds.x, bounds.y);
        await page.mouse.click(bounds.x, bounds.y, { clickCount: 1 });

        return true;
    };
}
// Chrome-only real keyboard typing helper
async function chromeTypeInto(page, selector, value, index = 0) {
    const bounds = await page.evaluate(async ({ selector, index }) => {
        const elements = Array.from(document.querySelectorAll(selector));
        const element = elements[index];

        if (!element || element.disabled || element.readOnly) {
            return null;
        }

        element.scrollIntoView({
            behavior: 'instant',
            block: 'center',
            inline: 'center'
        });

        await new Promise(resolve =>
            requestAnimationFrame(() =>
                requestAnimationFrame(resolve)
            )
        );

        const rect = element.getBoundingClientRect();

        if (!rect.width || !rect.height) return null;

        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, diagnostics: { viewport: { width: window.innerWidth, height: window.innerHeight }, rect: { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right }, windowScrollY: window.scrollY, scrollableParents: (() => { const result = []; let parent = element.parentElement; while (parent && result.length < 8) { const style = getComputedStyle(parent); if (parent.scrollHeight > parent.clientHeight + 2 || parent.scrollWidth > parent.clientWidth + 2) result.push({ tag: parent.tagName, className: String(parent.className || "").slice(0, 120), overflowY: style.overflowY, scrollTop: parent.scrollTop, clientHeight: parent.clientHeight, scrollHeight: parent.scrollHeight }); parent = parent.parentElement; } return result; })() } };
    }, { selector, index });

    if (!bounds) return false;
    console.log('[SABBOLE CHROME] Post-scroll diagnostics:', bounds.diagnostics);
    await createChromeMouseClick(page)(selector, undefined, 'exact', { index });

    const focusFallback = await page.evaluate(({ selector, index }) => {
        const target = Array.from(document.querySelectorAll(selector))[index];

        if (!target || target.disabled || target.readOnly) {
            return false;
        }

        target.focus({ preventScroll: true });

        return document.activeElement === target;
    }, { selector, index });

    console.log('[SABBOLE CHROME] Input focus fallback:', focusFallback);

    const focusInfo = await page.evaluate(({ selector, index }) => {
        const elements = Array.from(
            document.querySelectorAll(selector)
        );
        const target = elements[index];
        const active = document.activeElement;

        if (!target) {
            return {
                focused: false,
                totalMatches: elements.length,
                targetExists: false
            };
        }

        const rect = target.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;

        const hit = document.elementFromPoint(x, y);

        const ancestors = [];
        let current = target;

        while (current && ancestors.length < 7) {
            const style = getComputedStyle(current);
            const r = current.getBoundingClientRect();

            ancestors.push({
                tag: current.tagName,
                id: current.id,
                className: String(current.className || '').slice(0, 150),
                pointerEvents: style.pointerEvents,
                display: style.display,
                visibility: style.visibility,
                position: style.position,
                zIndex: style.zIndex,
                rect: {
                    x: r.x,
                    y: r.y,
                    width: r.width,
                    height: r.height
                }
            });

            current = current.parentElement;
        }

        return {
            focused: active === target,
            totalMatches: elements.length,
            targetExists: true,
            targetConnected: target.isConnected,
            disabled: target.disabled,
            readOnly: target.readOnly,
            targetRect: {
                x: rect.x,
                y: rect.y,
                width: rect.width,
                height: rect.height
            },
            hitTest: hit?.outerHTML?.slice(0, 500),
            hitIsTarget: hit === target,
            hitIsInsideTarget: !!hit && target.contains(hit),
            hitStack: document.elementsFromPoint(x, y)
                .slice(0, 6)
                .map(el => el.outerHTML.slice(0, 250)),
            ancestors,
            activeTag: active?.tagName,
            activeHTML: active?.outerHTML?.slice(0, 500)
        };
    }, { selector, index });

    const focused = focusInfo.focused;

    console.log('[SABBOLE CHROME] Input focus diagnostic:', {selector, index, ...focusInfo});

    if (!focused) {
        console.error('[SABBOLE CHROME] Input not focused. Typing stopped.');
        return false;
    }

    const currentInputValue = await page.evaluate(({ selector, index }) => Array.from(document.querySelectorAll(selector))[index]?.value ?? '', { selector, index });
    if (String(currentInputValue).length > 0) {
        await page.keyboard.down('Control');
        await page.keyboard.press('A');
        await page.keyboard.up('Control');
        await page.keyboard.press('Backspace');
        console.log('[SABBOLE CHROME] After Ctrl+A/Backspace:', await page.evaluate(({ selector, index }) => {
            const elements = Array.from(document.querySelectorAll(selector));
            const target = elements[index];
            const active = document.activeElement;
            return { value: target?.value ?? '', targetExists: !!target, targetConnected: !!target?.isConnected, activeIsTarget: active === target, activeTag: active?.tagName, activeType: active?.getAttribute('type'), activeId: active?.id, activeName: active?.getAttribute('name'), activeOuterHTML: active?.outerHTML?.slice(0, 500) };
        }, { selector, index }));
    }
    const expectedValue = String(value ?? '').trim();

    console.log('[SABBOLE CHROME] Before keyboard.type:', await page.evaluate(({ selector, index }) => {
        const elements = Array.from(document.querySelectorAll(selector));
        const target = elements[index];
        return { targetExists: !!target, targetConnected: !!target?.isConnected, activeIsTarget: document.activeElement === target, activeTag: document.activeElement?.tagName, activeType: document.activeElement?.getAttribute('type'), valueBefore: target?.value ?? '' };
    }, { selector, index }));
    await page.keyboard.type(expectedValue, { delay: 80 });
    await randomDelay(150, 300);
    console.log('[SABBOLE CHROME] After keyboard.type:', await page.evaluate(({ selector, index }) => {
        const elements = Array.from(document.querySelectorAll(selector));
        const target = elements[index];
        return { targetExists: !!target, targetConnected: !!target?.isConnected, activeIsTarget: document.activeElement === target, activeTag: document.activeElement?.tagName, activeType: document.activeElement?.getAttribute('type'), valueAfter: target?.value ?? '' };
    }, { selector, index }));

    const actualValue = await page.$$eval(selector, (elements, index) => elements[index]?.value ?? '', index);

    const verified = actualValue.trim() === expectedValue;

    console.log('[SABBOLE CHROME] Typing verification:', {
        selector,
        index,
        expectedValue,
        actualValue,
        verified
    });

    return verified;
}
// Chrome-only locator-style helper using Puppeteer's real input APIs.
function createChromeLocator(page, selector, index = 0) {
    async function boundsFor(targetSelector = selector, targetIndex = index) {
        return page.evaluate(async ({ selector, index }) => {
            const el = Array.from(document.querySelectorAll(selector))[index];
            if (!el || el.disabled) return null;
            el.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'center' });
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
            const style = getComputedStyle(el);
            const rect = el.getBoundingClientRect();
            if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) <= 0 || rect.width <= 0 || rect.height <= 0) return null;
            return {
                x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, diagnostics: {
                    viewport: { width: window.innerWidth, height: window.innerHeight },
                    rect: { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right },
                    windowScrollY: window.scrollY, scrollableParents: (() => {
                        const result = [];
                        let parent = el.parentElement; while (parent && result.length < 8) {
                            const style = getComputedStyle(parent);
                            if (parent.scrollHeight > parent.clientHeight + 2 || parent.scrollWidth > parent.clientWidth + 2) result.push({ tag: parent.tagName, className: String(parent.className || "").slice(0, 120), overflowY: style.overflowY, scrollTop: parent.scrollTop, clientHeight: parent.clientHeight, scrollHeight: parent.scrollHeight });
                            parent = parent.parentElement;
                        }
                        return result;
                    })()
                }
            };
        }, { selector: targetSelector, index: targetIndex });
    }

    async function clickTarget(targetSelector = selector, targetIndex = index) {
        return createChromeMouseClick(page)(targetSelector, undefined, 'exact', { index: targetIndex });
    }

    return {
        click: () => clickTarget(),

        fill: value => chromeTypeInto(page, selector, value, index),

        selectIfAvailable: async value => {
            const elements = await page.$$(selector);
            const el = elements[index];
            if (!el) return true;
            const desired = String(value);
            const state = await el.evaluate((node, target) => {
                if (!(node instanceof HTMLSelectElement) || node.disabled) return { skip: true };
                const options = Array.from(node.options);
                const targetIndex = options.findIndex(item => item.value === target && !item.disabled);
                if (targetIndex < 0 || node.value === target) return { skip: true };
                return { skip: false, arrowDown: options.slice(0, targetIndex).filter(item => !item.disabled).length };
            }, desired);
            if (state.skip) return true;
            if (!await clickTarget()) return false;
            await page.keyboard.press("Home");
            for (let i = 0; i < state.arrowDown; i++) await page.keyboard.press("ArrowDown");
            await page.keyboard.press("Enter");
            return await el.evaluate((node, target) => node.value === target, desired);
        },

        select: async value => {
            const elements = await page.$$(selector);
            const el = elements[index];
            if (!el) return false;
            const desired = String(value);
            const state = await el.evaluate((node, target) => {
                if (!(node instanceof HTMLSelectElement) || node.disabled) return { invalid: true };
                if (node.value === target) return { already: true };
                const options = Array.from(node.options);
                const targetIndex = options.findIndex(item => item.value === target && !item.disabled);
                if (targetIndex < 0) return { unavailable: true };
                return { arrowDown: options.slice(0, targetIndex).filter(item => !item.disabled).length };
            }, desired);
            if (state.invalid) throw new Error(`select() requires an enabled native <select>: ${selector}`);
            if (state.already) return true;
            if (state.unavailable) return false;
            if (!await clickTarget()) return false;
            await page.keyboard.press("Home");
            for (let i = 0; i < state.arrowDown; i++) await page.keyboard.press("ArrowDown");
            await page.keyboard.press("Enter");
            return await el.evaluate((node, target) => node.value === target, desired);
        },

        setChecked: async desired => {
            if (typeof desired !== 'boolean') {
                throw new TypeError('setChecked() expects true or false.');
            }
            const state = await page.evaluate(({ selector, index, desired }) => {
                const el = Array.from(document.querySelectorAll(selector))[index];
                if (!el || !(el instanceof HTMLInputElement) || !['checkbox', 'radio'].includes(el.type) || el.disabled) return { valid: false };
                return { valid: true, already: el.checked === desired };
            }, { selector, index, desired });
            if (!state.valid) return false;
            if (state.already) return true;
            const clicked = await createChromeMouseClick(page)(selector, undefined, 'exact', { index, clickLabel: true });
            if (!clicked) return false;
            return page.evaluate(({ selector, index, desired }) => {
                const el = Array.from(document.querySelectorAll(selector))[index];
                return !!el && el.checked === desired;
            }, { selector, index, desired });
        }
    };
}
async function setChromeRadio(page, inputSelector, desiredValue) {
    const state = await page.evaluate(({ inputSelector, desiredValue }) => {
        const input = Array.from(document.querySelectorAll(inputSelector)).find(el => el.value === desiredValue);
        const radio = input?.closest('p-radiobutton')?.querySelector('div[role="radio"]');
        if (!input || !radio || input.disabled) return { valid: false };
        return { valid: true, selected: input.checked || radio.classList.contains('ui-state-active') };
    }, { inputSelector, desiredValue });
    if (!state.valid) return false;
    if (state.selected) return true;
    const clicked = await createChromeMouseClick(page)(inputSelector, undefined, 'exact', { radioTarget: true, findValue: desiredValue });
    if (!clicked) return false;
    return page.evaluate(({ inputSelector, desiredValue }) => {
        const input = Array.from(document.querySelectorAll(inputSelector)).find(el => el.value === desiredValue);
        const radio = input?.closest('p-radiobutton')?.querySelector('div[role="radio"]');
        return !!input && !!radio && (input.checked || radio.classList.contains('ui-state-active'));
    }, { inputSelector, desiredValue });
}

async function fillChromePassengerDetails(page, bookingData, sendStatus) {
    const ticket=bookingData?.ticket||{};
    const chromeMouseClick = createChromeMouseClick(page);
    const passengers=ticket.passengers||[];
    const mobileNumber=ticket.mobileNumber||'';
    if (!page.__sabboleChromeMouseClickExposed) {
        await page.exposeFunction('__sabboleChromeMouseClick', (selector, text, matchMode) => chromeMouseClick(selector, text, matchMode));
        page.__sabboleChromeMouseClickExposed = true;
    }
    if(!passengers.length&&!mobileNumber)return;
    sendStatus?.('FILLING PASSENGER DETAILS');
    await page.waitForSelector('p-autocomplete[formcontrolname="passengerName"] input',{visible:true,timeout:30000});
    // Fill and verify each passenger before adding the next row
    const passengerTypingResults = [];

    for (let i = 0; i < passengers.length; i++) {

        // Add the next passenger only after the previous one was verified
        if (i > 0) {
            const addClicked = await chromeMouseClick(
                'a',
                '+ Add Passenger',
                'includes'
            );

            if (!addClicked) {
                throw new Error(
                    `Add Passenger click failed before passenger ${i + 1}.`
                );
            }

            await page.waitForFunction(index => {
                return document.querySelectorAll(
                    'p-autocomplete[formcontrolname="passengerName"] input'
                ).length > index;
            }, { timeout: 10000 }, i);
        }

        const passenger = passengers[i];

        const nameOK = await chromeTypeInto(
            page,
            'p-autocomplete[formcontrolname="passengerName"] input',
            passenger.name,
            i
        );

        if (!nameOK) throw new Error(`Passenger  name entry failed. Age entry stopped.`);

        const ageOK = await chromeTypeInto(
            page,
            'input[formcontrolname="passengerAge"]',
            passenger.age,
            i
        );

        if (!ageOK) throw new Error(`Passenger  age entry failed. Gender selection stopped.`);

        const genderValues = {
            Male: 'M',
            Female: 'F',
            Transgender: 'T'
        };

        const berthValues = {
            'No Preference': '',
            Lower: 'LB',
            Middle: 'MB',
            Upper: 'UB',
            'Side Lower': 'SL',
            'Side Upper': 'SU',
            'Window Side': 'WS',
            Cabin: '',
            Coupe: ''
        };

        const genderValue = genderValues[passenger.gender] ?? passenger.gender;

        const berthValue =
            berthValues[passenger.berthPreference] ??
            passenger.berthPreference ??
            '';

        const genderLocator = createChromeLocator(
            page,
            "select[formcontrolname='passengerGender']",
            i
        );

        const berthLocator = createChromeLocator(
            page,
            "select[formcontrolname='passengerBerthChoice']",
            i
        );

        const genderOK = await genderLocator.select(String(genderValue));
        if (!genderOK) throw new Error(`Passenger  gender selection failed. Berth selection stopped.`);

        const berthOK = await berthLocator.selectIfAvailable(String(berthValue));
        // Berth is optional; selection failure must not stop passenger filling.

        const passengerResult = {
            passenger: i + 1,
            nameOK,
            ageOK,
            genderOK,
            berthOK
        };

        passengerTypingResults.push(passengerResult);

        console.log(
            '[SABBOLE CHROME] Passenger verified:',
            passengerResult
        );

        if (!nameOK || !ageOK || !genderOK) {
            throw new Error(
                `Passenger ${i + 1} details incomplete. Next passenger was not added.`
            );
        }
    }

    const mobileFilled = mobileNumber ? await chromeTypeInto(page, 'input[formcontrolname="mobileNumber"], input#mobileNumber', mobileNumber) : true;
    const setChromeChecked = async (selector, value) => {
        if (typeof value !== 'boolean') return null;
        const element = await page.$(selector);
        if (!element) return null;
        return createChromeLocator(page, selector).setChecked(value);
    };

    const noFood = await setChromeChecked('input#noFood,input[formcontrolname="noFood"][type="checkbox"]', ticket.noFood);
    const autoUpgradation = await setChromeChecked('input#autoUpgradation,input[formcontrolname="autoUpgradationSelected"]', ticket.autoUpgradation);
    const confirmBerth = await setChromeChecked('input#confirmberths,input[formcontrolname="bookOnlyIfCnf"]', ticket.confirmberths ?? ticket.racallowed);
    const insuranceValue = String(ticket.travelInsurance || '').toLowerCase() === 'yes' ? 'true' : 'false';
    const insurance = ticket.travelInsurance === undefined || ticket.travelInsurance === null || ticket.travelInsurance === '' ? null : await setChromeRadio(page, 'p-radiobutton[formcontrolname="travelInsuranceOpted"] input', insuranceValue);
    const pv = String(ticket.paymentPreference || '').toUpperCase().includes('QR') ? '2' : '3';
    const paymentCategory = ticket.paymentPreference === undefined || ticket.paymentPreference === null || String(ticket.paymentPreference).trim() === '' ? null : await setChromeRadio(page, 'p-radiobutton[formcontrolname="paymentType"] input[name="paymentType"]', pv);
    const result=await page.evaluate(async ({passengers,ticket,passengerTypingResults,mobileFilled,noFood,autoUpgradation,confirmBerth,insurance,paymentCategory,pv})=>{
    const randomDelay=(min,max)=>new Promise(r=>setTimeout(r,Math.floor(Math.random()*(max-min+1))+min));
    const ensureVisible = async (el) => {
        if (!el) return false;
        return await window.__sabboleEnsureVisible(el);
    };
    
    const passengerResults=passengerTypingResults;
    const filled=passengerResults.filter(r=>r.nameOK&&r.ageOK&&r.genderOK).length;

    await randomDelay(1000, 1500);
    const cb=[...document.querySelectorAll('button.train_Search.btnDefault,button.mob-bot-btn.search_btn')].find(x=>{
        const st=getComputedStyle(x),r=x.getBoundingClientRect(); return x.innerText.trim().toLowerCase()==='continue'&&!x.disabled&&st.display!=='none'&&st.visibility!=='hidden'&&Number(st.opacity)>0&&r.width>0&&r.height>0;});
        return {
            filled,total:passengers.length,passengerResults,mobileFilled,noFood,autoUpgradation,confirmBerth,insurance,paymentCategory,paymentTypeValue:pv,continueReady:!!cb,continueDisabled:cb?cb.disabled:null
        };
    },
    {
        passengers,
        ticket,
        passengerTypingResults,
        mobileFilled,
        noFood,
        autoUpgradation,
        confirmBerth,
        insurance,
        paymentCategory,
        pv
    });
    console.log('[SABBOLE CHROME] Passenger and settings result:',result);
    const continueClicked = result.continueReady ? await chromeMouseClick('button.train_Search.btnDefault, button.mob-bot-btn.search_btn', 'Continue', 'exact') : false;
    sendStatus?.(continueClicked ? 'PASSENGER CONTINUE CLICKED' : 'PASSENGER CONTINUE NOT READY');
    await startChromePassengerSubmitObserver(page, bookingData, sendStatus);
    return result;
}
async function startChromeIrctcLoginFlow(page, bookingData, sendStatus, onJourneyReady, sendLiveData) {
    const chromeMouseClick = createChromeMouseClick(page);
    console.log('[SABBOLE CHROME] Login flow started.');
    
    // HEADLESS CHROME PAGE DIAGNOSTIC

    const headlessInfo = await page.evaluate(() => {

        return {
            title: document.title,
            url: location.href,
            readyState: document.readyState,
            bodyExists: !!document.body,
            bodyText: document.body?.innerText?.slice(0, 500) || '',
            viewport: {
                width: window.innerWidth,
                height: window.innerHeight
            }
        };

    });

    console.log(
        '[SABBOLE CHROME] Headless Page Diagnostic:',
        headlessInfo
    );
    try {
        
        // STEP 1: IRCTC English Alert ??? ????

        console.log('[SABBOLE CHROME] Checking English Alert...');
        console.log('[SABBOLE CHROME] Before waiting for English Alert...');
        const testEvaluation = await page.evaluate(() => {
            return {
                title: document.title,
                dialogCount: document.querySelectorAll('.ui-dialog').length,
                bodyExists: !!document.body
            };
        });

        console.log(
            '[SABBOLE CHROME] Page Evaluation Test:',
            testEvaluation
        );
        const englishAlertFound = await page.waitForFunction(() => {

            return Array.from(
                document.querySelectorAll('.ui-dialog')
            ).some(dialog => {

                const visible =
                    dialog.getClientRects().length > 0 &&
                    getComputedStyle(dialog).display !== 'none' &&
                    getComputedStyle(dialog).visibility !== 'hidden';

                if (!visible) return false;

                return Array.from(
                    dialog.querySelectorAll('button.btn.btn-primary')
                ).some(button =>
                    (button.textContent || '').trim() === 'English'
                );
            });

        }, {
            timeout: 10000,
            polling: 250
        }).then(() => true).catch(() => false);
        console.log(
            '[SABBOLE CHROME] English Alert wait completed:',
            englishAlertFound
        );
        if (englishAlertFound) {

            console.log('[SABBOLE CHROME] English Alert detected.');
            
            const alertClicked = await chromeMouseClick(
                '.ui-dialog button.btn.btn-primary',
                'English'
            );

            sendStatus('ALERT BOX CLOSED');
            const alertResult = alertClicked ? 'ENGLISH_BUTTON_CLICKED' : 'ENGLISH_BUTTON_NOT_READY';

            console.log(
                '[SABBOLE CHROME] English Alert Result:',
                alertResult
            );

            await page.waitForFunction(() => {

                return !Array.from(
                    document.querySelectorAll('.ui-dialog')
                ).some(dialog =>
                    dialog.getClientRects().length > 0 &&
                    Array.from(
                        dialog.querySelectorAll('button.btn.btn-primary')
                    ).some(button =>
                        (button.textContent || '').trim() === 'English'
                    )
                );

            }, {
                timeout: 15000,
                polling: 250
            });

            console.log(
                '[SABBOLE CHROME] English Alert successfully closed.'
            );

        } else {

            console.log(
                '[SABBOLE CHROME] English Alert not present. Continuing to Login.'
            );

        }


        
        // STEP 2: ????? ?????? ?? Login Button ??? ?? visible button ?? click
        let loginClicked = 'NOT_FOUND';

        // 1. LARGE SCREEN
        const largeLogin = await chromeMouseClick(
            'a.search_btn.loginText.ng-star-inserted'
        );

        if (largeLogin) {
            loginClicked = 'LARGE_SCREEN';
        } else {

            // 2. SMALL SCREEN
            const smallLogin = await chromeMouseClick(
                'i.fa-user'
            );

            if (smallLogin) {
                loginClicked = 'SMALL_SCREEN';
            } else {

                // 3. MIDDLE SCREEN - HAMBURGER MENU
                const menuOpened = await chromeMouseClick(
                    'i.fa-align-justify'
                );

                if (menuOpened) {
                    await randomDelay(150, 300);

                    const menuLogin = await chromeMouseClick(
                        'button.search_btn',
                        'LOGIN / REGISTER',
                        'includes'
                    );

                    if (menuLogin) {
                        loginClicked = 'MIDDLE_SCREEN';
                    }
                }
            }
        }

        console.log(
            '[SABBOLE CHROME] Login Button Result:',
            loginClicked
        );

        if (loginClicked === 'NOT_FOUND') {
            throw new Error('Visible IRCTC Login Button not found.');
        }
       // STEP 3: Login Form ?? ??????
        sendStatus('LOGIN PROCESSING...');
        await page.waitForSelector(
            "#divMain > app-login input[type='text'][formcontrolname='userid']",
            { visible: true, timeout: 20000 }
        );

        await page.waitForSelector(
            "#divMain > app-login input[type='password'][formcontrolname='password']",
            { visible: true, timeout: 20000 }
        );

        // STEP 4: Credentials ??????? ????
        const username = bookingData?.irctcProfile?.username || '';
        const password = bookingData?.irctcProfile?.password || '';

        if (!username || !password) {
            throw new Error('IRCTC credentials missing.');
        }

        // STEP 5: Fill credentials using real keyboard input

        const userSelector =
            "#divMain > app-login input[type='text'][formcontrolname='userid']";

        const passSelector =
            "#divMain > app-login input[type='password'][formcontrolname='password']";

        // Username
        await page.waitForSelector(userSelector, {
            visible: true,
            timeout: 15000
        });

        const userClicked = await chromeMouseClick(userSelector);

        if (!userClicked) {
            throw new Error('Login ID input is not ready.');
        }

        await page.keyboard.down('Control');
        await page.keyboard.press('A');
        await page.keyboard.up('Control');
        await page.keyboard.press('Backspace');
        await page.keyboard.type(String(username), {
            delay: 80
        });

        // Password
        await page.waitForSelector(passSelector, {
            visible: true,
            timeout: 15000
        });

        const passClicked = await chromeMouseClick(passSelector);

        if (!passClicked) {
            throw new Error('Password input is not ready.');
        }

        await page.keyboard.down('Control');
        await page.keyboard.press('A');
        await page.keyboard.up('Control');
        await page.keyboard.press('Backspace');
        await page.keyboard.type(String(password), {
            delay: 80
        });

        // STEP 6: SIGN IN Button ?? ????????
        await page.waitForSelector(
            '#divMain app-login button[type="submit"]',
            { visible: true, timeout: 15000 }
        );

        const signInEnabled = await page.$eval(
            '#divMain app-login button[type="submit"]',
            button => !button.disabled
        );

        if (!signInEnabled) {
            throw new Error('SIGN IN button is disabled.');
        }
        console.log('[SABBOLE CHROME] Credentials filled.');

                // STEP 6: SIGN IN using Puppeteer mouse
        const signInClicked = await chromeMouseClick(
            '#divMain app-login button[type="submit"]'
        );

        if (!signInClicked) {
            throw new Error('SIGN IN button could not be clicked.');
        }
        // STEP 7: Login Popup ??? ???? ?? Journey Form ready ???? ?? ??????
        console.log('[SABBOLE CHROME] Waiting for login completion...');

        await page.waitForFunction(() => {

            const loginPanel = document.querySelector(
                '#divMain app-login'
            );

            const loginVisible = !!(
                loginPanel &&
                loginPanel.getClientRects().length > 0 &&
                getComputedStyle(loginPanel).display !== 'none' &&
                getComputedStyle(loginPanel).visibility !== 'hidden'
            );

            const form = document.querySelector(
                'app-jp-input form'
            );

            const fromInput = form?.querySelector(
                'input#origin'
            );

            const toInput = form?.querySelector(
                'input#destination'
            );

            const journeyVisible = !!(
                form &&
                form.getClientRects().length > 0 &&
                fromInput &&
                toInput &&
                fromInput.getClientRects().length > 0 &&
                toInput.getClientRects().length > 0
            );

            return !loginVisible && journeyVisible;

        }, {
            timeout: 600000,
            polling: 500
        });

        console.log(
            '[SABBOLE CHROME] Login completed. Journey form ready.'
        );

        sendStatus('LOGIN SUCCESS - JOURNEY FORM READY');

        if (typeof onJourneyReady === 'function') {
            await onJourneyReady();
        }
        // STEP 8: From ?? To Station ???

        const fromStation = bookingData?.ticket?.fromStation || '';
        const toStation = bookingData?.ticket?.toStation || '';

        function getStationCode(station) {
            return String(station || '').split(' - ').pop().trim();
        }

        async function selectChromeStation(selector, station) {
            const stationCode = getStationCode(station);

            if (!stationCode) {
                throw new Error(`Station code missing: ${station}`);
            }

            const escapedCode = stationCode.replace(
                /[.*+?^${}()|[\]\\]/g,
                '\\$&'
            );

            const selectedPattern = new RegExp(
                `^.+\\s-\\s${escapedCode}(?=\\s*(?:\\(|$))`,
                'i'
            );

            let attempt = 0;

            while (true) {
                if (page.isClosed()) {
                    throw new Error('Chrome page closed during station selection.');
                }

                attempt++;

                console.log(
                    `[SABBOLE CHROME] ${selector} retry ${attempt}: ${stationCode}`
                );

                try {
                    await page.waitForSelector(selector, {
                        visible: true,
                        timeout: 5000
                    });

                    const inputClicked = await chromeMouseClick(selector);

                    if (!inputClicked) {
                        throw new Error('Station input click failed.');
                    }

                    await page.keyboard.down('Control');
                    await page.keyboard.press('A');
                    await page.keyboard.up('Control');
                    await page.keyboard.press('Backspace');

                    await page.type(selector, stationCode, {
                        delay: 80
                    });

                    const optionFound = await page.waitForFunction(
                        ({ selector, stationCode }) => {
                            const input = document.querySelector(selector);
                            if (!input) return false;

                            const listId = input.getAttribute('aria-controls');

                            const list = listId
                                ? document.getElementById(listId)
                                : input.closest('p-autocomplete')
                                    ?.querySelector("ul[role='listbox']");

                            if (!list) return false;

                            const pattern = new RegExp(
                                '-\\s*' +
                                stationCode.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') +
                                '(?:\\s|\\(|$)',
                                'i'
                            );

                            return Array.from(
                                list.querySelectorAll('li[role="option"]')
                            ).some(option => {
                                const text = (
                                    option.innerText ||
                                    option.textContent ||
                                    ''
                                ).replace(/\s+/g, ' ').trim();

                                return (
                                    option.getClientRects().length > 0 &&
                                    !option.querySelector('.disable-selection') &&
                                    pattern.test(text)
                                );
                            });
                        },
                        { timeout: 5000 },
                        { selector, stationCode }
                    );

                    if (!optionFound) {
                        throw new Error('Correct station suggestion not found.');
                    }

                    await randomDelay(150, 300);

                    const clicked = await chromeMouseClick(
                        'li[role="option"]',
                        stationCode,
                        'includes'
                    );

                    if (!clicked) {
                        throw new Error('Station suggestion click failed.');
                    }

                    await randomDelay(250, 500);

                    const selectedValue = await page.$eval(
                        selector,
                        input => input.value.trim()
                    );

                    const verified = selectedPattern.test(selectedValue);

                    console.log(
                        '[SABBOLE CHROME] Station verification:',
                        {
                            stationCode,
                            selectedValue,
                            verified
                        }
                    );

                    if (verified) {
                        console.log(
                            '[SABBOLE CHROME] Station Selected:',
                            selectedValue
                        );

                        return true;
                    }

                    throw new Error(
                        `Incorrect station value: ${selectedValue}`
                    );

                } catch (error) {
                    if (page.isClosed()) throw error;

                    console.warn(
                        `[SABBOLE CHROME] ${selector} retry ${attempt} failed:`,
                        error.message
                    );

                    await randomDelay(750, 1000);
                }
            }
        }


        // FROM STATION
        await selectChromeStation(
            'input#origin',
            fromStation
        );

        // TO STATION
        await selectChromeStation(
            'input#destination',
            toStation
        );

        console.log(
            '[SABBOLE CHROME] From and To Stations Filled.'
        );

        // STEP 8.2: Journey Date ????

        console.log('[SABBOLE CHROME] Filling journey date...');

        const ticketDate = bookingData?.ticket?.journeyDate;

        if (!ticketDate) {
            throw new Error('Journey date missing.');
        }

        const parts = String(ticketDate).split('-');

        if (
            parts.length !== 3 ||
            !/^\d{4}$/.test(parts[0]) ||
            !/^\d{2}$/.test(parts[1]) ||
            !/^\d{2}$/.test(parts[2])
        ) {
            throw new Error(`Invalid date format: ${ticketDate}`);
        }

        const [year, month, day] = parts;

        const date = new Date(
            Number(year),
            Number(month) - 1,
            Number(day)
        );

        if (
            date.getFullYear() !== Number(year) ||
            date.getMonth() !== Number(month) - 1 ||
            date.getDate() !== Number(day)
        ) {
            throw new Error(`Invalid calendar date: ${ticketDate}`);
        }


        const formattedDate = `${day}/${month}/${year}`;

        await page.waitForSelector('#jDate', {
            visible: true,
            timeout: 15000
        });

 
        let dateFilled = false;
        let dateAttempt = 0;

        while (!dateFilled) {
            if (page.isClosed()) {
                throw new Error('Chrome page closed during date filling.');
            }

            dateAttempt++;

            console.log(
                `[SABBOLE CHROME] Journey date retry ${dateAttempt}: ${formattedDate}`
            );

            try {
                await page.waitForSelector('#jDate', {
                    visible: true,
                    timeout: 5000
                });

                const dateInputClicked = await chromeMouseClick('#jDate');

                if (!dateInputClicked) {
                    throw new Error('Date input click failed.');
                }

                await page.keyboard.down('Control');
                await page.keyboard.press('A');
                await page.keyboard.up('Control');
                await page.keyboard.press('Backspace');

                await page.type('#jDate', formattedDate, {
                    delay: 80
                });

                await randomDelay(150, 300);

                const dateResult = await page.$eval(
                    '#jDate',
                    input => input.value.trim()
                );

                console.log(
                    '[SABBOLE CHROME] Journey date verification:',
                    {
                        expected: formattedDate,
                        actual: dateResult
                    }
                );

                if (dateResult === formattedDate) {
                    dateFilled = true;
                    console.log(
                        '[SABBOLE CHROME] Journey date successfully filled:',
                        formattedDate
                    );
                } else {
                    throw new Error(`Incorrect date value: ${dateResult}`);
                }

            } catch (error) {
                if (page.isClosed()) throw error;

                console.warn(
                    `[SABBOLE CHROME] Date retry ${dateAttempt} failed:`,
                    error.message
                );

                await randomDelay(750, 1000);
            }
        }

        // Move focus away from date input to close the calendar
        await page.keyboard.press('Tab');
        await randomDelay(150, 300);

        console.log('[SABBOLE CHROME] Date input blurred.');

        await page.keyboard.press('Escape');
        await randomDelay(150, 300);

        const datePickerDebug = await page.evaluate(() => {
            return {
                activeElement: {
                    tag: document.activeElement?.tagName,
                    id: document.activeElement?.id
                },

                visibleDatePickers: Array.from(
                    document.querySelectorAll(
                        '.ui-datepicker, .p-datepicker, .ui-calendar'
                    )
                )
                .filter(el => el.getClientRects().length > 0)
                .map(el => ({
                    className: String(el.className),
                    text: (el.innerText || '').slice(0, 500),
                    rect: (() => {
                        const r = el.getBoundingClientRect();
                        return {
                            x: r.x,
                            y: r.y,
                            width: r.width,
                            height: r.height
                        };
                    })()
                }))
            };
        });

        console.log('[SABBOLE CHROME] Date Picker State:', datePickerDebug);

        // STEP 8.1: Travel Class ?? Quota Select ????

        const travelClass = String(
            bookingData?.ticket?.travelClass || ''
        ).trim();

        const quota = String(
            bookingData?.ticket?.quota || ''
        ).trim();

        if (!travelClass || !quota) {
            throw new Error('Travel Class or Quota missing in ticket data.');
        }

                // STEP 8.1: Select Class and Quota using real mouse

        async function selectChromeDropdown(dropdownId, selectedValue) {

            const triggerClicked = await chromeMouseClick(
                `#${dropdownId} .ui-dropdown-trigger, #${dropdownId} .p-dropdown-trigger`
            );

            if (!triggerClicked) {
                throw new Error(`${dropdownId} trigger not ready.`);
            }
            const dropdownDebug = await page.evaluate((dropdownId) => {
                const dropdown = document.querySelector(`#${dropdownId}`);
                const trigger = dropdown?.querySelector('.ui-dropdown-trigger');
                const rect = trigger?.getBoundingClientRect();

                const hit = rect
                    ? document.elementFromPoint(
                        rect.left + rect.width / 2,
                        rect.top + rect.height / 2
                    )
                    : null;

                return {
                    viewport: {
                        width: innerWidth,
                        height: innerHeight
                    },

                    triggerRect: rect ? {
                        x: rect.x,
                        y: rect.y,
                        width: rect.width,
                        height: rect.height
                    } : null,

                    hitElement: hit ? {
                        tag: hit.tagName,
                        id: hit.id,
                        className: String(hit.className),
                        html: hit.outerHTML.slice(0, 1500)
                    } : null,

                    dropdownHTML: dropdown?.outerHTML.slice(0, 5000) || null,

                    visiblePanels: Array.from(
                        document.querySelectorAll('[class*="dropdown-panel"]')
                    )
                    .filter(el => el.getClientRects().length > 0)
                    .map(el => ({
                        className: String(el.className),
                        text: (el.innerText || '').trim()
                    }))
                };
            }, dropdownId);

            console.log('[SABBOLE CHROME] Dropdown DOM:', dropdownId, dropdownDebug);
            const target = String(selectedValue)
                .trim()
                .toUpperCase()
                .replace(/\s+/g, ' ');

            await page.waitForFunction((target) => {
                return Array.from(
                    document.querySelectorAll('li[role="option"]')
                ).some(option => {
                    if (!option.getClientRects().length) return false;

                    const text = (option.innerText || '')
                        .trim()
                        .toUpperCase()
                        .replace(/\s+/g, ' ');

                    return text === target ||
                        text.includes(`(${target})`);
                });
            }, { timeout: 10000 }, target);

            const optionClicked = await chromeMouseClick(
                'li[role="option"]',
                target,
                'includes'
            );

            if (!optionClicked) {
                throw new Error(`${dropdownId} option not selected: ${target}`);
            }

            await randomDelay(250, 500);

            return selectedValue;
        }

        const classSelected = await selectChromeDropdown(
            'journeyClass',
            travelClass
        );

        const quotaSelected = await selectChromeDropdown(
            'journeyQuota',
            quota
        );

        const classQuotaResult = {
            success: true,
            travelClass: classSelected,
            quota: quotaSelected
        };

        console.log(
            '[SABBOLE CHROME] Class and Quota Result:',
            classQuotaResult
        );

        if (!classQuotaResult.success) {
            throw new Error(classQuotaResult.message);
        }
        console.log(
            '[SABBOLE CHROME] All Journey Details Filled Successfully.'
        );
        sendStatus('JOURNEY DETAIL FILLED...');

        // STEP 9: Search Trains Button ?? Focus ????
        await page.waitForSelector(
            'button[type="submit"].search_btn.train_Search',
            {
                visible: true,
                timeout: 15000
            }
        );

                // STEP 9: Search Trains using real Puppeteer mouse

        const searchClicked = await chromeMouseClick(
            'button[type="submit"].search_btn.train_Search'
        );

        if (!searchClicked) {
            throw new Error('Search Trains button could not be clicked.');
        }

        console.log(
            '[SABBOLE CHROME] Search Trains Button Clicked. Waiting for Train List...'
        );

        sendStatus('TRAIN SEARCHING...');

        await page.waitForFunction(() => {

            return (
                location.href.includes('/nget/booking/train-list') &&
                document.querySelector('#divMain > div > app-train-list')
            );

        }, {
            timeout: 60000,
            polling: 250
        });

        await page.waitForFunction(() => {

            const trainList = document.querySelector(
                '#divMain > div > app-train-list'
            );

            return trainList &&
                trainList.querySelectorAll(
                    '.tbis-div app-train-avl-enq'
                ).length > 0;

        }, {
            timeout: 60000,
            polling: 250
        });

        console.log(
            '[SABBOLE CHROME] Train List Page Loaded Successfully.'
        );
                // STEP 10: Saved Train Number Check

        const savedTrainNumber = String(
            bookingData?.ticket?.trainNumber || ''
        ).trim();

        if (!/^\d{5}$/.test(savedTrainNumber)) {
            throw new Error(
                `Invalid or missing Train Number: ${savedTrainNumber}`
            );
        }

        const trainCheck = await page.evaluate((trainNumber) => {

            // const trainItems = Array.from(
            //     document.querySelectorAll(
            //         '#divMain > div > app-train-list .tbis-div app-train-avl-enq'
            //     )
            // );
            const trainItems = Array.from(
                document.querySelectorAll('app-train-avl-enq')
            );
            const matchedTrain = trainItems.find(item => {

                const heading = item.querySelector('div.train-heading');

                if (!heading) return false;

                const match = heading.innerText.match(/\b\d{5}\b/);

                return match && match[0] === trainNumber;
            });

            return {
                found: !!matchedTrain,
                trainNumber,
                totalTrains: trainItems.length
            };

        }, savedTrainNumber);

        console.log(
            '[SABBOLE CHROME] Train Number Check:',
            trainCheck
        );

        if (!trainCheck.found) {

            sendStatus(
                `TRAIN ${savedTrainNumber} NOT FOUND`
            );

            throw new Error(
                `Train Number ${savedTrainNumber} not found.`
            );
        }

        console.log(
            '[SABBOLE CHROME] Saved Train Number Found:',
            savedTrainNumber
        );
        // STEP 11: Saved Class Availability Check

        const savedClass = String(
            bookingData?.ticket?.travelClass || ''
        ).trim();

        const classMatch = savedClass.match(/\(([^)]+)\)\s*$/);

        const savedClassCode = (
            classMatch ? classMatch[1] : savedClass
        ).trim().toUpperCase();

        if (!savedClassCode) {
            throw new Error('Saved Travel Class missing.');
        }

        const classCheck = await page.evaluate(({trainNumber, classCode}) => {
            const trainItems = Array.from(document.querySelectorAll('#divMain > div > app-train-list .tbis-div app-train-avl-enq'));
            const selectedTrain = trainItems.find(item => {
                const heading = item.querySelector('div.train-heading');
                if (!heading) return false;
                const match = heading.innerText.match(/\b\d{5}\b/);
                return match && match[0] === trainNumber;
            });
            if (!selectedTrain) {
                return {
                    found: false,
                    message: 'Saved train not found.'
                };
            }

            const classCells = Array.from(
                selectedTrain.querySelectorAll('table tr td div.pre-avl')
            );

            const matchedCell = classCells.find(cell => {

                const label = cell.querySelector('div strong');

                return (
                    label?.innerText.trim().toUpperCase().includes(classCode)
                );
            });

            return {
                found: !!matchedCell,
                trainNumber,
                classCode,
                availableClasses: classCells.map(cell => cell.querySelector('div strong')?.innerText.trim() || ''),
                classTabs: Array.from(selectedTrain.querySelectorAll('strong')).map(el => ({ text: el.innerText.trim(), parentTag: el.parentElement?.tagName, parentClass: String(el.parentElement?.className || ''), grandparentTag: el.parentElement?.parentElement?.tagName, grandparentClass: String(el.parentElement?.parentElement?.className || ''), html: el.parentElement?.parentElement?.outerHTML.slice(0, 1800) || '' }))
            };

        }, {
            trainNumber: savedTrainNumber,
            classCode: savedClassCode
        });

        console.log(
            '[SABBOLE CHROME] Class Availability Check:',
            classCheck
        );

        if (!classCheck.found) {
            console.log(
                `[SABBOLE CHROME] Class ${savedClassCode} not found in initial check. Retry flow will handle selection.`
            );
        }

        console.log(
            '[SABBOLE CHROME] Saved Class Found:',
            savedClassCode
        );

        // sendStatus(`TRAIN ${savedTrainNumber} AND CLASS ${savedClassCode} FOUND`);
        // Chrome Booking Time Gate - after saved train and class are found
        const chromeTicket = bookingData?.ticket;
        if (!chromeTicket) throw new Error('[SABBOLE CHROME TIME] Ticket data missing.');
        const chromeQuota = String(chromeTicket.quota || '').trim().toUpperCase();
        const chromeTravelClass = String(chromeTicket.travelClass || '').trim().toUpperCase();
        const chromeClassCode = (chromeTravelClass.match(/\(([^)]+)\)/)?.[1] || chromeTravelClass).trim().toUpperCase();
        const chromeAcClasses = ['CC', 'VC', '3E', '3A', '2A', 'EC', 'EV', '1A', 'EA'];
        let chromeTargetHour = 8;
        if (chromeQuota === 'TATKAL' || chromeQuota === 'PREMIUM TATKAL') chromeTargetHour = chromeAcClasses.includes(chromeClassCode) ? 10 : 11;
        const chromeBookingTime = new Date();
        chromeBookingTime.setHours(chromeTargetHour, 0, 0, 0);
        const chromeFormattedBookingTime = chromeBookingTime.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true });
        // Booking-time wait will run after saved-class availability is displayed.
        // STEP 12-15: Class, DateCell and Book Now Retry Flow

        const savedDate = String(bookingData?.ticket?.journeyDate || '').trim();

        const dateParts = savedDate.match(
            /^(\d{4})-(\d{2})-(\d{2})$/
        );

        if (!dateParts) {
            throw new Error(`Invalid journey date: ${savedDate}`);
        }

        const [, availabilityYear, availabilityMonth, availabilityDay] = dateParts;

        const dateObject = new Date(
            Number(availabilityYear),
            Number(availabilityMonth) - 1,
            Number(availabilityDay)
        );

        if (
            dateObject.getFullYear() !== Number(availabilityYear) ||
            dateObject.getMonth() !== Number(availabilityMonth) - 1 ||
            dateObject.getDate() !== Number(availabilityDay)
        ) {
            throw new Error(`Invalid calendar date: ${savedDate}`);
        }

        const availabilityFormattedDate = dateObject.toLocaleDateString('en-US', {weekday: 'short'}) + ', ' + Number(availabilityDay) + ' ' + dateObject.toLocaleDateString('en-US', {month: 'short'});

        let lastTrainListLiveKey = '';
        let retryAttempt = 0;
        let bookingFlowFinished = false;
        let availabilityRetryStopped = false;
        let initialBookingTimeWaitDone = false;
        let randomClassBeforeNextRetry = false;
        let keepCurrentClassForAvailabilityRetry = false;



        const waitForLoaderHidden = () => page.waitForFunction(() => {
            const loader = document.querySelector("#loaderP");
            if (!loader) return true;
            const style = window.getComputedStyle(loader);
            return style.display === "none" || style.visibility === "hidden" || Number(style.opacity) <= 0;
        }, { timeout: 0, polling: 50 });

        const selectRandomOtherClass = async () => {
            await waitForLoaderHidden();
            const bounds = await page.evaluate(async ({ trainNumber, classCode }) => {
                const train = Array.from(document.querySelectorAll('app-train-avl-enq')).find(item => item.querySelector('.train-heading')?.innerText.match(/\b\d{5}\b/)?.[0] === trainNumber);
                if (!train) return null;
                const savedClassPattern = new RegExp('(?:^|[^A-Z0-9])' + classCode + '(?:$|[^A-Z0-9])');
                let candidates = Array.from(train.querySelectorAll('table tr td div.pre-avl')).filter(tab => {
                    const value = tab.querySelector('div strong')?.innerText.trim().toUpperCase() || '';
                    const rect = tab.getBoundingClientRect();
                    const style = getComputedStyle(tab);
                    return value.length > 0 && !savedClassPattern.test(value) && style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
                });
                if (!candidates.length) {
                    candidates = Array.from(train.querySelectorAll('li[role="tab"]')).filter(tab => {
                        const value = tab.innerText.trim().toUpperCase();
                        const rect = tab.getBoundingClientRect();
                        const style = getComputedStyle(tab);
                        return value.length > 0 && !savedClassPattern.test(value) && style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
                    });
                }
                if (!candidates.length) return null;
                const target = candidates[Math.floor(Math.random() * candidates.length)];
                target.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'center' });
                await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
                const rect = target.getBoundingClientRect();
                if (!rect.width || !rect.height) return null;
                const targetSelector = target.matches('li[role="tab"]') ? 'app-train-avl-enq li[role="tab"]' : 'app-train-avl-enq table tr td div.pre-avl';
                return { selector: targetSelector, index: Array.from(document.querySelectorAll(targetSelector)).indexOf(target) };
            }, { trainNumber: savedTrainNumber, classCode: savedClassCode });
            if (!bounds) {
                console.log('[SABBOLE CHROME RETRY] No other available class found. Continuing existing retry.');
                return false;
            }
            const randomClassClicked = await createChromeMouseClick(page)(bounds.selector, undefined, 'exact', { index: bounds.index });
            if (!randomClassClicked) return false;
            await waitForLoaderHidden();
            await randomDelay(100, 150);
            console.log('[SABBOLE CHROME RETRY] Random other class selected before saved-class retry.');
            return true;
        };
        while (!bookingFlowFinished) {

            if (page.isClosed()) {
                throw new Error('Chrome booking page was closed.');
            }

            if (!page.url().includes('/nget/booking/train-list')) {
                console.log(
                    '[SABBOLE CHROME RETRY] Train List page left. Stopping retry loop.'
                );

                bookingFlowFinished = true;
                break;
            }

            retryAttempt++;

            console.log(
                `[SABBOLE CHROME RETRY] Attempt ${retryAttempt}`
            );

            if (!keepCurrentClassForAvailabilityRetry && randomClassBeforeNextRetry) {
                randomClassBeforeNextRetry = false;
                await selectRandomOtherClass();
            }
            // STEP 12: Find train and saved class

            await waitForLoaderHidden();

            const classResult = await page.evaluate(async ({trainNumber, classCode}) => {

                const train = Array.from(
                    document.querySelectorAll('app-train-avl-enq')
                ).find(item =>
                    item.querySelector('.train-heading')
                        ?.innerText.match(/\b\d{5}\b/)?.[0] === trainNumber
                );

                if (!train) {
                    return { error: 'TRAIN_NOT_FOUND' };
                }

                const tabs = Array.from(
                    train.querySelectorAll('li[role="tab"]')
                );

                const matchingTab = tabs.find(tab => {
                    const text = tab.innerText.trim().toUpperCase();

                    return (
                        text.includes(`(${classCode})`) ||
                        new RegExp(`(^|\\s)${classCode}(\\s|$)`).test(text)
                    );
                });

                const classCell = Array.from(
                    train.querySelectorAll('table tr td div.pre-avl')
                ).find(cell =>
                    cell.querySelector('div strong')
                        ?.innerText.trim().toUpperCase().includes(classCode)
                );

                const active = !!matchingTab && (matchingTab.getAttribute('aria-selected') === 'true' || matchingTab.classList.contains('ui-state-active'));

                const target = matchingTab || classCell;

                if (!target) {
                    return { error: 'CLASS_NOT_FOUND' };
                }

                target.scrollIntoView({
                    behavior: 'instant',
                    block: 'center',
                    inline: 'center'
                });

                await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

                const rect = target.getBoundingClientRect();

                if (!rect.width || !rect.height) {
                    return { error: 'CLASS_NOT_VISIBLE' };
                }

                const targetSelector = matchingTab ? 'app-train-avl-enq li[role="tab"]' : 'app-train-avl-enq table tr td div.pre-avl';
                return {
                    selector: targetSelector,
                    index: Array.from(document.querySelectorAll(targetSelector)).indexOf(target)
                };

            }, {
                trainNumber: savedTrainNumber,
                classCode: savedClassCode
            });

            if (classResult.error) {
                console.log(
                    `[SABBOLE CHROME RETRY] ${classResult.error}. Retrying Class selection.`
                );

                await randomDelay(100, 150);
                continue;
            }

            // Always click saved Class on every retry.

            if (!keepCurrentClassForAvailabilityRetry) {
                const classClicked = await createChromeMouseClick(page)(classResult.selector, undefined, 'exact', { index: classResult.index });
                if (!classClicked) {
                    await randomDelay(100, 150);
                    continue;
                }
                await waitForLoaderHidden();
            }

            // sendStatus(`CLASS ${savedClassCode} SELECTED`);

            await randomDelay(150, 300);

            // STEP 13: Read availability and fare immediately

            const dateResult = await page.evaluate(({trainNumber, availabilityFormattedDate}) => {

                const train = Array.from(
                    document.querySelectorAll('app-train-avl-enq')
                ).find(item =>
                    item.querySelector('.train-heading')
                        ?.innerText.match(/\b\d{5}\b/)?.[0] === trainNumber
                );

                if (!train) {
                    return { error: 'TRAIN_NOT_FOUND' };
                }

                const normalizeDate = value => {

                    const firstLine = String(value || '')
                        .trim()
                        .split('\n')[0]
                        .replace(/\s+/g, ' ')
                        .trim();

                    const match = firstLine.match(
                        /^([A-Za-z]{3}),\s*(\d{1,2})\s+([A-Za-z]{3})$/
                    );

                    if (!match) return '';

                    return [
                        match[1].toUpperCase(),
                        Number(match[2]),
                        match[3].toUpperCase()
                    ].join('|');
                };

                const dateCell = Array.from(
                    train.querySelectorAll('div div table td div.pre-avl')
                ).find(cell =>
                    normalizeDate(
                        cell.querySelector('div')?.innerText ||
                        cell.innerText
                    ) === normalizeDate(availabilityFormattedDate)
                );

                const fareButton = Array.from(train.querySelectorAll("button")).find(button => /^book\s*now$/i.test(button.innerText.trim()));

                const fareStrong = fareButton?.parentElement?.parentElement?.querySelector("strong");

                const totalFare = fareStrong?.innerText.trim() || "";

                let seatStatus = '';

                if (dateCell) {
                    seatStatus =
                        dateCell.children[1]?.querySelector('strong')
                            ?.innerText.trim() || '';
                }

                const bookNowElement = Array.from(train.querySelectorAll('*')).filter(el => /^book\s*now\b/i.test((el.innerText || '').trim())).sort((a, b) => (a.innerText || '').length - (b.innerText || '').length)[0];
                const bookNowHTML = bookNowElement?.outerHTML.slice(0, 2000) || '';
                const bookNowParentHTML = bookNowElement?.parentElement?.outerHTML.slice(0, 4000) || '';
                const bookNowGrandparentHTML = bookNowElement?.parentElement?.parentElement?.outerHTML.slice(0, 6000) || '';

                return {
                    bookNowHTML,
                    bookNowParentHTML,
                    bookNowGrandparentHTML,
                    dateFound: !!dateCell,
                    dateActive: !!dateCell?.classList.contains('selected-class'),

                    dateCellText: dateCell?.innerText.trim() || '',

                    dateCellHTML: dateCell?.outerHTML.slice(0, 2500) || '',

                    dateCellChildren: dateCell
                        ? Array.from(dateCell.children).map((el, index) => ({
                            index,
                            tag: el.tagName,
                            className: el.className,
                            text: el.innerText.trim(),
                            html: el.outerHTML.slice(0, 1000)
                        }))
                        : [],

                    strongTexts: Array.from(
                        train.querySelectorAll('strong')
                    ).map(el => el.innerText.trim()).filter(Boolean),

                    trainText: train.innerText.slice(0, 2500),

                    seatStatus,
                    totalFare
                };

            }, {
                trainNumber: savedTrainNumber,
                availabilityFormattedDate
            });

            if (dateResult.error) {
                console.log(
                    `[SABBOLE CHROME RETRY] ${dateResult.error}. Retrying DateCell selection.`
                );
                await randomDelay(100, 150);
                continue;
            }

            // Send availability and fare when either changes.

            if (dateResult.seatStatus || dateResult.totalFare) {

                const liveKey = dateResult.seatStatus + '|' + dateResult.totalFare;

                if (liveKey !== lastTrainListLiveKey) {

                    lastTrainListLiveKey = liveKey;

                    sendLiveData?.({
                        source: 'train-list',
                        seatStatus: dateResult.seatStatus,
                        totalFare: dateResult.totalFare
                    });

                    console.log(
                        '[SABBOLE CHROME LIVE DATA]',
                        dateResult
                    );
                }
            }

            if (!dateResult.dateFound) {
                if (Date.now() >= chromeBookingTime.getTime()) randomClassBeforeNextRetry = true;
                await randomDelay(100, 150);
                continue;
            }

            const seatStatus = String(dateResult.seatStatus || '').trim().toUpperCase();
            const confirmOnly = Boolean(bookingData?.ticket?.confirmberths);
            const racAllowed = Boolean(bookingData?.ticket?.racallowed);
            const isAvailable = /^(?:AVAILABLE|CURR_AVBL)\b/i.test(seatStatus);
            const isRac = /\bRAC\s*\d*/i.test(seatStatus);
            const isBlockedStatus = /\b(?:REGRET|NOT\s+AVAILABLE)\b/i.test(seatStatus);
            const statusEligible = confirmOnly ? isAvailable : racAllowed ? isAvailable || isRac : true;

            if (isBlockedStatus || !statusEligible) {
                keepCurrentClassForAvailabilityRetry = true;
                bookingFlowFinished = true;
                availabilityRetryStopped = true;
                sendStatus?.(dateResult.seatStatus || 'UNKNOWN');
                console.log('[SABBOLE CHROME RETRY] DateCell status not eligible. Booking retry stopped:', seatStatus || 'UNKNOWN');
                break;
            }

            keepCurrentClassForAvailabilityRetry = false;

            // Before booking time, optionally select another class only for waiting.
            if (!initialBookingTimeWaitDone && Date.now() < chromeBookingTime.getTime()) {
                initialBookingTimeWaitDone = true;
                await waitForLoaderHidden();
                const otherClassBounds = await page.evaluate(async ({ trainNumber, classCode }) => {
                    const train = Array.from(document.querySelectorAll('app-train-avl-enq')).find(item => item.querySelector('.train-heading')?.innerText.match(/\b\d{5}\b/)?.[0] === trainNumber);
                    if (!train) return null;
                    const savedClassPattern = new RegExp('(?:^|[^A-Z0-9])' + classCode + '(?:$|[^A-Z0-9])');
                    const tabs = Array.from(train.querySelectorAll('li[role="tab"]'));
                    const otherTab = tabs.find(tab => {
                        const text = tab.innerText.trim().toUpperCase();
                        return text.length > 0 && !savedClassPattern.test(text);
                    }) || Array.from(train.querySelectorAll('table tr td div.pre-avl')).find(tab => {
                        const value = tab.querySelector('div strong')?.innerText.trim().toUpperCase() || '';
                        const rect = tab.getBoundingClientRect();
                        const style = getComputedStyle(tab);
                        const visible = style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
                        return visible && value.length > 0 && !savedClassPattern.test(value);
                    });
                    if (!otherTab) return null;
                    otherTab.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'center' });
                    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
                    const rect = otherTab.getBoundingClientRect();
                    if (!rect.width || !rect.height) return null;
                    const targetSelector = otherTab.matches('li[role="tab"]') ? 'app-train-avl-enq li[role="tab"]' : 'app-train-avl-enq table tr td div.pre-avl';
                    return { selector: targetSelector, index: Array.from(document.querySelectorAll(targetSelector)).indexOf(otherTab) };
                }, { trainNumber: savedTrainNumber, classCode: savedClassCode });
                if (otherClassBounds) {
                    await createChromeMouseClick(page)(otherClassBounds.selector, undefined, 'exact', { index: otherClassBounds.index });
                    await waitForLoaderHidden();
                    console.log('[SABBOLE CHROME TIME] Another class selected only for waiting.');
                } else {
                    console.log('[SABBOLE CHROME TIME] No other class found. Staying on saved class.');
                }
                console.log('[SABBOLE CHROME TIME] Waiting until:', chromeFormattedBookingTime);
                sendStatus('BOOKING WILL START AT ' + chromeFormattedBookingTime);
                while (Date.now() < chromeBookingTime.getTime()) await randomDelay(80, 120);
                console.log('[SABBOLE CHROME TIME] Booking time reached. Restarting with saved class.');
                sendStatus('BOOKING TIME REACHED...');
                continue;
            }
            sendStatus('BOOKING PROCESSING START...');
            // STEP 14: Select saved DateCell

            await waitForLoaderHidden();

            const dateBounds = await page.evaluate(async ({trainNumber, availabilityFormattedDate}) => {

                const train = Array.from(
                    document.querySelectorAll('app-train-avl-enq')
                ).find(item =>
                    item.querySelector('.train-heading')
                        ?.innerText.match(/\b\d{5}\b/)?.[0] === trainNumber
                );

                if (!train) return null;

                const normalizeDate = value => {
                    const match = String(value || '').trim().split('\n')[0].replace(/\s+/g, ' ').match(/^([A-Za-z]{3}),\s*(\d{1,2})\s+([A-Za-z]{3})$/);
                    return match ? `${match[1].toUpperCase()}|${Number(match[2])}|${match[3].toUpperCase()}` : '';
                };

                const cell = Array.from(
                    train.querySelectorAll('div div table td div.pre-avl')
                ).find(element =>
                    normalizeDate(
                        element.querySelector('div')?.innerText ||
                        element.innerText
                    ) === normalizeDate(availabilityFormattedDate)
                );

                if (!cell) return null;

                cell.scrollIntoView({
                    behavior: 'instant',
                    block: 'center',
                    inline: 'center'
                });

                await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

                const rect = cell.getBoundingClientRect();

                if (!rect.width || !rect.height) return null;

                const targetSelector = 'app-train-avl-enq div div table td div.pre-avl';
                return {
                    selector: targetSelector,
                    index: Array.from(document.querySelectorAll(targetSelector)).indexOf(cell)
                };

            }, {
                trainNumber: savedTrainNumber,
                availabilityFormattedDate
            });

            if (!dateBounds) {
                randomClassBeforeNextRetry = true;
                await randomDelay(100, 150);
                continue;
            }

            const dateClicked = await createChromeMouseClick(page)(dateBounds.selector, undefined, 'exact', { index: dateBounds.index });
            if (!dateClicked) {
                randomClassBeforeNextRetry = true;
                await randomDelay(150, 300);
                continue;
            }

            await randomDelay(150, 300);

            // Verify selected-class state.

            const dateActivated = await page.evaluate(({trainNumber, availabilityFormattedDate}) => {

                const train = Array.from(
                    document.querySelectorAll('app-train-avl-enq')
                ).find(item =>
                    item.querySelector('.train-heading')
                        ?.innerText.match(/\b\d{5}\b/)?.[0] === trainNumber
                );

                if (!train) return false;

                const normalizeDate = value => {
                    const match = String(value || '')
                        .trim()
                        .split('\n')[0]
                        .replace(/\s+/g, ' ')
                        .match(/^([A-Za-z]{3}),\s*(\d{1,2})\s+([A-Za-z]{3})$/);

                    return match
                        ? `${match[1].toUpperCase()}|${Number(match[2])}|${match[3].toUpperCase()}`
                        : '';
                };

                const cell = Array.from(
                    train.querySelectorAll('div div table td div.pre-avl')
                ).find(element =>
                    normalizeDate(
                        element.querySelector('div')?.innerText ||
                        element.innerText
                    ) === normalizeDate(availabilityFormattedDate)
                );

                return !!cell?.classList.contains('selected-class');

            }, {
                trainNumber: savedTrainNumber,
                availabilityFormattedDate
            });

            if (!dateActivated) {
                console.log('[SABBOLE CHROME RETRY] Date not marked active. Checking Book Now readiness anyway.');
            }

            // sendStatus('JOURNEY DATE SELECTED');

            // STEP 15: Check Book Now readiness

            await waitForLoaderHidden();

            let bookNowBounds = null;
            const bookNowWaitStarted = Date.now();
            while (!bookNowBounds && Date.now() - bookNowWaitStarted < 500) {
                await waitForLoaderHidden();
                bookNowBounds = await page.evaluate(async trainNumber => {

                const train = Array.from(
                    document.querySelectorAll('app-train-avl-enq')
                ).find(item =>
                    item.querySelector('.train-heading')
                        ?.innerText.match(/\b\d{5}\b/)?.[0] === trainNumber
                );

                if (!train) return { error: 'TRAIN_NOT_FOUND' };

                const button =
                    train.querySelector('button.train_Search') ||
                    Array.from(train.querySelectorAll('button')).find(item =>
                        item.innerText.trim().includes('Book Now')
                    );

                if (
                    !button ||
                    button.disabled ||
                    button.classList.contains('disable-book')
                ) {
                    return null;
                }

                button.scrollIntoView({
                    behavior: 'instant',
                    block: 'center',
                    inline: 'center'
                });

                await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

                const rect = button.getBoundingClientRect();

                if (!rect.width || !rect.height) return null;

                const targetSelector = button.matches('button.train_Search') ? 'app-train-avl-enq button.train_Search' : 'app-train-avl-enq button';
                return {
                    selector: targetSelector,
                    index: Array.from(document.querySelectorAll(targetSelector)).indexOf(button)
                };

                }, savedTrainNumber);
                if (!bookNowBounds) await randomDelay(75, 125);
            }

            if (bookNowBounds?.error) {
                randomClassBeforeNextRetry = true;
                console.log(`[SABBOLE CHROME RETRY] ${bookNowBounds.error}. Retrying Book Now readiness.`);
                await randomDelay(150, 300);
                continue;
            }

            if (!bookNowBounds) {
                randomClassBeforeNextRetry = true;
                await randomDelay(150, 300);
                continue;
            }

            // Book Now is ready. Click once.

            const urlBeforeClick = page.url();

            const bookNowClicked = await createChromeMouseClick(page)(bookNowBounds.selector, undefined, 'exact', { index: bookNowBounds.index });
            if (!bookNowClicked) {
                randomClassBeforeNextRetry = true;
                await randomDelay(150, 300);
                continue;
            }

            // sendStatus('CHROME: BOOK NOW CLICKED');
            // Immediately detect error toast after Book Now click.

            let detectedToast = false;
            let toastVisible = false;

            const checkToastVisible = async () => {
                return await page.evaluate(() => {
                    return Array.from(
                        document.querySelectorAll('div.ui-toast-detail')
                    ).some(el => {
                        const style = getComputedStyle(el);
                        const rect = el.getBoundingClientRect();
                        return (style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) > 0 && rect.width > 0 && rect.height > 0);
                    });

                });
            };

            // First check immediately.
            toastVisible = await checkToastVisible();

            // Allow a very short time for toast rendering.
            const toastCheckStarted = Date.now();

            while (!toastVisible && Date.now() - toastCheckStarted < 250) {

                if (page.isClosed()) {
                    bookingFlowFinished = true;
                    break;
                }

                if (page.url() !== urlBeforeClick) {
                    bookingFlowFinished = true;
                    break;
                }

                await randomDelay(40, 65);

                toastVisible = await checkToastVisible();
            }

            if (bookingFlowFinished) {
                break;
            }

            detectedToast = toastVisible;

            // No toast: do not click Book Now again.
            if (!detectedToast) {
                bookingFlowFinished = true;
                break;
            }

            console.log(
                '[SABBOLE CHROME RETRY] Error toast detected immediately.'
            );

            // Wait briefly for the toast close button.
            let closeAvailable = false;
            const closeWaitStarted = Date.now();

            while (Date.now() - closeWaitStarted < 500) {

                if (page.isClosed()) {
                    bookingFlowFinished = true;
                    break;
                }

                closeAvailable = await page.evaluate(() => {
                    return !!document.querySelector(
                        'a.ui-toast-close-icon'
                    );
                });

                if (closeAvailable) break;

                await randomDelay(40, 65);
            }

            if (bookingFlowFinished) {
                break;
            }

            if (!closeAvailable) {
                throw new Error(
                    'Error toast found but close button was unavailable.'
                );
            }

            // Close the error toast.
            await chromeMouseClick('a.ui-toast-close-icon');

            // Wait until the toast disappears.
            let toastRemoved = false;
            const toastCloseStarted = Date.now();

            while (Date.now() - toastCloseStarted < 2000) {

                if (page.isClosed()) {
                    bookingFlowFinished = true;
                    break;
                }

                toastRemoved = !(await checkToastVisible());

                if (toastRemoved) break;

                await randomDelay(40, 65);
            }

            if (bookingFlowFinished) {
                break;
            }

            if (!toastRemoved) {
                throw new Error(
                    'Error toast did not close. Retry stopped safely.'
                );
            }
            console.log(
                '[SABBOLE CHROME RETRY] Error toast closed. Restarting class/date sequence.'
            );

            randomClassBeforeNextRetry = true;

            // Restart from Class -> DateCell -> Book Now.
        }

        if (!availabilityRetryStopped && !page.isClosed() && page.url().includes('/nget/booking/train-list')) {
            sendStatus('TRAIN LIST PAGE LOADED');
        }
    } catch (error) {

        console.error(
            '[SABBOLE CHROME] ERROR:',
            error.message
        );

        sendStatus(`ERROR: ${error.message}`);
    }
}
async function createChromeLocalProxy(proxyProfileId) {
    if (!proxyProfileId) {
        return {
            proxyUrl: '',
            close: async () => {}
        };
    }

    const proxy = readProxies().find(p => p.id === proxyProfileId);

    if (!proxy) {
        throw new Error('Selected proxy profile not found.');
    }

    const protocol = proxy.protocol === 'SOCKS5'
        ? 'socks5'
        : proxy.protocol === 'HTTPS'
            ? 'https'
            : 'http';

    const username = proxy.usernameEncrypted
        ? decryptSecret(proxy.usernameEncrypted)
        : '';

    const password = proxy.passwordEncrypted
        ? decryptSecret(proxy.passwordEncrypted)
        : '';

    const auth = username
        ? `${encodeURIComponent(username)}:${encodeURIComponent(password)}@`
        : '';

    const upstreamProxyUrl =
        `${protocol}://${auth}${proxy.host}:${proxy.port}`;

    const { anonymizeProxy, closeAnonymizedProxy } =
        await import('proxy-chain');

    const proxyUrl = await anonymizeProxy(upstreamProxyUrl);

    return {
        proxyUrl,
        close: async () => {
            await closeAnonymizedProxy(proxyUrl, true);
        }
    };
}
let proxyWindow;
let paymentWindow;
let settingsWindow;
let historyWindow;
let updateWindow = null;
let updatePromptDismissedVersion = null;

const dataPath = (name) => path.join(app.getPath('userData'), name);
console.log('[SABBOLE DATA FOLDER]', app.getPath('userData'));
const idsFile = () => dataPath('irctc-ids.json');
const ticketsFile = () => dataPath('saved-tickets.json');
const proxiesFile = () => dataPath('proxy-profiles.json');
const paymentMethodsFile = () => dataPath('payment-methods.json');
const bookingHistoryFile = () => dataPath('booking-history.json');
function readJson(file, fallback = []) {
    try {
        if (!fs.existsSync(file)) return fallback;
        const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
        return parsed;
    } catch (error) {
        console.error('Could not read data file:', error);
        return fallback;
    }
}

function writeJson(file, value) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tempFile = file + '.tmp';
    fs.writeFileSync(tempFile, JSON.stringify(value, null, 2), 'utf8');
    fs.renameSync(tempFile, file);
}

function readProfiles() {
    const data = readJson(idsFile(), []);
    return Array.isArray(data) ? data : [];
}

function encryptSecret(value) {
    if (!safeStorage.isEncryptionAvailable()) {
        throw new Error('Windows secure storage is not available. Password was not saved.');
    }
    return safeStorage.encryptString(String(value)).toString('base64');
}

function decryptSecret(value) {
    if (!value) return '';
    if (!safeStorage.isEncryptionAvailable()) {
        throw new Error('Windows secure storage is not available.');
    }
    return safeStorage.decryptString(Buffer.from(value, 'base64'));
}
// =====================================
// SABBOLE BOOKING HISTORY
// =====================================

function readBookingHistory() {
    const data = readJson(bookingHistoryFile(), []);
    return Array.isArray(data) ? data : [];
}

function saveBookingHistory(items) {
    writeJson(bookingHistoryFile(), items);
}

function createBookingHistory(pairWindowId, ticketId, pairEntry) {
    if (!pairWindowId || !ticketId || !pairEntry) {
        return null;
    }

    const history = readBookingHistory();

    // Same Pair ki duplicate entry mat banao
    const existing = history.find(
        item => item.pairWindowId === pairWindowId
    );

    if (existing) {
        existing.bookingDate = new Date().toISOString();
        saveBookingHistory(history);

        console.log(
            '[SABBOLE HISTORY] Payment page time updated:',
            existing.id
        );

        return existing;
    }

    const ticket = readTickets().find(
        item => item.id === ticketId
    );

    if (!ticket) {
        console.error('[SABBOLE HISTORY] Ticket not found:', ticketId);
        return null;
    }

    const profile = readProfiles().find(
        item => item.id === pairEntry.selectedIrctcId
    );

    if (!profile) {
        console.error('[SABBOLE HISTORY] IRCTC profile not found.');
        return null;
    }

    const stationCode = station =>
        String(station || '').split(' - ').pop().trim();

    const now = new Date();

    const record = {
        id: crypto.randomUUID(),
        pairWindowId,
        ticketId,
        pairNumber: pairEntry.pairNumber,
        irctcUserId: decryptSecret(profile.usernameEncrypted),
        fromStation: stationCode(ticket.fromStation),
        toStation: stationCode(ticket.toStation),
        bookingDate: now.toISOString(),
        trainNumber: ticket.trainNumber || '',
        journeyDate: ticket.journeyDate || '',
        travelClass: ticket.travelClass || '',
        quota: pairEntry.selectedQuota || ticket.quota || 'GENERAL',
        pnr: '',
        status: 'PENDING'
    };

    history.unshift(record);
    saveBookingHistory(history);

    console.log(
        '[SABBOLE HISTORY] Booking entry created:',
        record.id
    );

    return record;
}

function updateBookingHistory(pairWindowId, status, pnr = '') {
    if (
        !pairWindowId ||
        !['SUCCESS', 'FAILED'].includes(status)
    ) {
        return false;
    }

    // SUCCESS ke liye valid 10-digit PNR zaroori hai
    if (
        status === 'SUCCESS' &&
        !/^\d{10}$/.test(String(pnr))
    ) {
        console.log('[SABBOLE HISTORY] Invalid PNR received.');
        return false;
    }

    const history = readBookingHistory();

    const record = history.find(
        item => item.pairWindowId === pairWindowId
    );

    if (!record) {
        console.log('[SABBOLE HISTORY] Entry not found:', pairWindowId);
        return false;
    }

    // Successful booking ko FAILED mein downgrade mat karo
    if (record.status === 'SUCCESS') {
        return false;
    }

    record.status = status;

    if (status === 'SUCCESS') {
        record.pnr = String(pnr);
        record.bookingDate = new Date().toISOString();
        record.paymentState = 'PAID';
        record.qrActive = false;
        record.paymentUpdatedAt = new Date().toISOString();
    }

    record.updatedAt = new Date().toISOString();

    saveBookingHistory(history);

    console.log('[SABBOLE HISTORY] Updated:', status, record.id);

    return true;
}
 // =======================================
 function updateBookingHistoryPayment(pairWindowId, paymentState, qrActive) {
    if (!pairWindowId || !['QR ACTIVE', 'PAYMENT VERIFYING'].includes(paymentState)) return false;
    const history = readBookingHistory();
    const record = history.find(item => item.pairWindowId === pairWindowId);
    if (!record || record.status === 'SUCCESS') return false;
    record.paymentState = paymentState;
    record.qrActive = Boolean(qrActive);
    record.paymentUpdatedAt = new Date().toISOString();
    record.updatedAt = record.paymentUpdatedAt;
    saveBookingHistory(history);
    console.log('[SABBOLE HISTORY] Payment state updated:', paymentState, record.id);
    return true;
}

// SABBOLE OFFLINE LICENSE STORAGE
 // =======================================

const licenseDataFile = () =>
    dataPath('sabbole-license.dat');

function getSabboleDeviceId() {
    let machineIdentity = '';

    if (process.platform === 'win32') {
        try {
            const output = execFileSync(
                'reg',
                [
                    'query',
                    'HKLM\\SOFTWARE\\Microsoft\\Cryptography',
                    '/v',
                    'MachineGuid'
                ],
                {
                    encoding: 'utf8',
                    windowsHide: true,
                    timeout: 5000
                }
            );

            const match = output.match(
                /MachineGuid\s+REG_SZ\s+(.+)/i
            );

            machineIdentity = match?.[1]?.trim() || '';

        } catch (error) {
            console.error(
                '[SABBOLE LICENSE] MachineGuid unavailable:',
                error.message
            );
        }
    }

    if (!machineIdentity) {
        machineIdentity = [
            os.hostname(),
            os.platform(),
            os.arch()
        ].join('|');
    }

    return crypto
        .createHash('sha256')
        .update(
            'SABBOLE_DEVICE_V1|' +
            machineIdentity.toLowerCase()
        )
        .digest('hex')
        .toUpperCase();
}

function readLicenseVault() {
    const file = licenseDataFile();

    if (!fs.existsSync(file)) {
        return {
            version: 1,
            deviceId: getSabboleDeviceId(),
            license: null,
            rememberedUsername: null,
            lastSeen: Date.now()
        };
    }

    const encrypted = fs.readFileSync(file, 'utf8').trim();

    const vault = JSON.parse(
        decryptSecret(encrypted)
    );

    if (
        !vault ||
        vault.version !== 1 ||
        vault.deviceId !== getSabboleDeviceId()
    ) {
        throw new Error(
            'License is registered to another device or is invalid.'
        );
    }

    return vault;
}

function writeLicenseVault(vault) {
    const file = licenseDataFile();

    vault.version = 1;
    vault.deviceId = getSabboleDeviceId();
    vault.lastSeen = Date.now();

    const encrypted = encryptSecret(
        JSON.stringify(vault)
    );

    const tempFile = file + '.tmp';

    fs.mkdirSync(path.dirname(file), {
        recursive: true
    });

    fs.writeFileSync(tempFile, encrypted, 'utf8');

    fs.renameSync(tempFile, file);
}

function createCustomerPasswordRecord(password) {
    const salt = crypto.randomBytes(16).toString('hex');

    const hash = crypto.scryptSync(
        String(password),
        salt,
        64
    ).toString('hex');

    return { salt, hash };
}

function verifyCustomerPassword(password, record) {
    if (!record?.salt || !record?.hash) {
        return false;
    }

    const calculated = crypto.scryptSync(
        String(password),
        record.salt,
        64
    );

    const stored = Buffer.from(record.hash, 'hex');

    return (
        stored.length === calculated.length &&
        crypto.timingSafeEqual(calculated, stored)
    );
}

function getLicenseStatus(vault) {
    if (!vault?.license) {
        return {
            ok: false,
            reason: 'NOT_ACTIVATED'
        };
    }

    if (vault.deviceId !== getSabboleDeviceId()) {
        return {
            ok: false,
            reason: 'DEVICE_MISMATCH'
        };
    }

    const now = Date.now();

    if (
        vault.lastSeen &&
        now < vault.lastSeen - 120000
    ) {
        return {
            ok: false,
            reason: 'CLOCK_ROLLBACK'
        };
    }

    const expiresAt = Number(vault.license.expiresAt);

    if (!Number.isFinite(expiresAt) || now >= expiresAt) {
        return {
            ok: false,
            reason: 'EXPIRED',
            expiresAt
        };
    }

    return {
        ok: true,
        reason: 'VALID',
        expiresAt
    };
}

function publicProfile(profile) {
    return {
        id: profile.id,
        username: decryptSecret(profile.usernameEncrypted),
        password: decryptSecret(profile.passwordEncrypted),
        createdAt: profile.createdAt,
        updatedAt: profile.updatedAt || null
    };
}


function createWindow(options, file) {
    const win = new BrowserWindow({
        ...options,
        autoHideMenuBar: true,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: true
        }
    });

    // ??? ????? ?? position ?? ???? ??, ?????? center ??? ?????
    if (options.x === undefined && options.y === undefined) {
        win.center();
    }

    win.loadFile(path.join(__dirname, file));
    return win;
}


// =======================================
// SABBOLE LOGIN & OFFLINE LICENSE HANDLERS
// =======================================

let loginWindow = null;
let loginWindowOpening = false;
let adminSessionWindowId = null;

async function openLoginWindow() {
    // Update download/install ke dauran Login block.
    if (installAfterDownload) {
        console.log(
            '[SABBOLE LOGIN] Blocked: Update download/install in progress.'
        );
        return;
    }
    if (loginWindow && !loginWindow.isDestroyed()) {
        loginWindow.show();
        loginWindow.focus();
        return;
    }

    if (loginWindowOpening) return;

    loginWindowOpening = true;

    try {
        // Dashboard HTML ready hone ka wait.
        await dashboardReadyPromise;

        const win = new BrowserWindow({
            width: 475,
            height: 560,
            minWidth: 480,
            minHeight: 480,
            resizable: false,
            maximizable: false,
            minimizable: false,
            center: true,
            show: false,
            title: 'SABBOLE Login',
            autoHideMenuBar: true,
            webPreferences: {
                preload: path.join(__dirname, 'preload.js'),
                nodeIntegration: false,
                contextIsolation: true,
                sandbox: true
            }
        });

        loginWindow = win;

        win.once('ready-to-show', () => {

            if (splashWindow && !splashWindow.isDestroyed()) {
                splashWindow.close();
                splashWindow = null;
            }

            if (!win.isDestroyed()) {
                win.show();
                win.focus();
            }
        });

        win.on('closed', () => {
            if (loginWindow === win) {
                loginWindow = null;
            }

            if (adminSessionWindowId === win.id) {
                adminSessionWindowId = null;
            }

            loginWindowOpening = false;
        });

        await win.loadFile(
            path.join(__dirname, 'login.html')
        );

    } catch (error) {
        loginWindowOpening = false;

        console.error(
            '[SABBOLE LOGIN] Window creation failed:',
            error
        );
    }
}

function getLoginSenderWindow(event) {
    const win = BrowserWindow.fromWebContents(event.sender);

    if (!win || win.isDestroyed() || win !== loginWindow) {
        return null;
    }

    return win;
}
function finishCustomerLogin() {

    customerAuthenticated = true;

    if (splashWindow && !splashWindow.isDestroyed()) {
        splashWindow.close();
        splashWindow = null;
    }

    if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.show();
        mainWindow.focus();
    }

    if (loginWindow && !loginWindow.isDestroyed()) {
        const win = loginWindow;
        loginWindow = null;
        win.close();
    }

    console.log('[SABBOLE AUTH] Dashboard unlocked.');
}

// ---------------------------------------
// GET LOGIN STATE
// ---------------------------------------

ipcMain.handle('sabbole:auth:get-state', (event) => {
    if (!getLoginSenderWindow(event)) {
        throw new Error('Unauthorized login window.');
    }

    try {
        const vault = readLicenseVault();

        return {
            deviceId: getSabboleDeviceId(),
            remembered: Boolean(
                vault.rememberedUsername &&
                vault.license?.username === vault.rememberedUsername
            ),
            username: vault.rememberedUsername || '',
            licenseStatus: getLicenseStatus(vault).reason
        };

    } catch (error) {
        console.error('[SABBOLE AUTH] State error:', error);

        return {
            deviceId: getSabboleDeviceId(),
            remembered: false,
            username: '',
            licenseStatus: 'INVALID'
        };
    }
});
// ---------------------------------------
// DASHBOARD LICENSE STATUS
// ---------------------------------------

ipcMain.handle('sabbole:dashboard:get-license', (event) => {
    const senderWindow = BrowserWindow.fromWebContents(event.sender);
    console.log('[SABBOLE DASHBOARD AUTH CHECK]', {
        senderExists: !!senderWindow,
        senderIsMainWindow: senderWindow === mainWindow,
        mainWindowExists: !!mainWindow,
        senderDestroyed: senderWindow ? senderWindow.isDestroyed() : null,
        mainWindowDestroyed: mainWindow ? mainWindow.isDestroyed() : null,
        customerAuthenticated: customerAuthenticated,
        senderURL: event.sender.getURL()
    });
    if (!senderWindow || senderWindow !== mainWindow) {
        throw new Error('Unauthorized dashboard license request.');
    }
    if (!customerAuthenticated) {
        return { ok: false, reason: 'WAITING_FOR_LOGIN' };
    }

    try {
        const vault = readLicenseVault();
        const license = vault.license;
        const status = getLicenseStatus(vault);

        if (!license) {
            return {
                ok: false,
                reason: 'NOT_ACTIVATED'
            };
        }

        return {
            ok: status.ok,
            reason: status.reason,
            username: license.username,
            activatedAt: license.activatedAt,
            expiresAt: license.expiresAt,
            validityDays: license.validityDays
        };

    } catch (error) {
        console.error('[SABBOLE DASHBOARD] License status error:', error);

        return {
            ok: false,
            reason: 'INVALID'
        };
    }
});
// ---------------------------------------
// CUSTOMER / ADMIN LOGIN
// ---------------------------------------

ipcMain.handle('sabbole:auth:login', (event, credentials = {}) => {
    const senderWindow = getLoginSenderWindow(event);

    if (!senderWindow) {
        return { ok: false, message: 'Unauthorized login window.' };
    }

    try {
        const username = String(credentials.username || '').trim();
        const password = String(credentials.password || '');

        // ADMIN LOGIN - UNLIMITED
        if (
            !credentials.remembered &&
            username === 'SABBOLE' &&
            password === 'Skumar@777'
        ) {
            adminSessionWindowId = senderWindow.id;

            console.log('[SABBOLE AUTH] Admin login successful.');

            return {
                ok: true,
                role: 'admin'
            };
        }

        const vault = readLicenseVault();
        const license = vault.license;

        if (!license) {
            return {
                ok: false,
                message: 'No customer license activated. Contact SABBOLE Admin.'
            };
        }

        // DEVICE + EXPIRY VALIDATION
        const status = getLicenseStatus(vault);

        if (!status.ok) {
            const messages = {
                EXPIRED: 'LICENSE EXPIRED. Contact SABBOLE Admin for renewal.',
                DEVICE_MISMATCH: 'This license belongs to another computer.',
                CLOCK_ROLLBACK: 'System date/time was changed. Please correct it.',
                NOT_ACTIVATED: 'No active license found.'
            };

            return {
                ok: false,
                message: messages[status.reason] || 'License verification failed.'
            };
        }

        let authenticated = false;

        // REMEMBERED LOGIN - BUTTON ONLY
        if (credentials.remembered === true) {
            authenticated = Boolean(
                vault.rememberedUsername &&
                vault.rememberedUsername === license.username
            );

        } else {
            // NORMAL CUSTOMER LOGIN
            authenticated = Boolean(
                username === license.username &&
                verifyCustomerPassword(
                    password,
                    license.passwordRecord
                )
            );
        }

        if (!authenticated) {
            return {
                ok: false,
                message: 'Incorrect username or password.'
            };
        }

        writeLicenseVault(vault);

        console.log(
            '[SABBOLE AUTH] Customer login successful:',
            license.username
        );

        finishCustomerLogin();

        return {
            ok: true,
            role: 'customer',
            expiresAt: license.expiresAt
        };

    } catch (error) {
        console.error('[SABBOLE AUTH] Login error:', error);

        return {
            ok: false,
            message: error.message || 'Login verification failed.'
        };
    }
});

// ---------------------------------------
// ADMIN CUSTOMER ACTIVATION / RENEWAL
// ---------------------------------------

ipcMain.handle('sabbole:auth:activate', (event, data = {}) => {
    const senderWindow = getLoginSenderWindow(event);

    if (
        !senderWindow ||
        adminSessionWindowId !== senderWindow.id
    ) {
        return {
            ok: false,
            message: 'Admin authentication required.'
        };
    }

    try {
        const username = String(data.username || '').trim();
        const activationPassword = String(
            data.activationPassword || ''
        );

        if (!/^[A-Za-z0-9]{1,10}$/.test(username)) {
            return {
                ok: false,
                message: 'Username must contain letters or numbers only.'
            };
        }

        if (username.toUpperCase() === 'SABBOLE') {
            return {
                ok: false,
                message: 'SABBOLE is reserved for Admin.'
            };
        }

        // Customer license
        const match = activationPassword.match(
            /^Skumar@([1-9][0-9]?)$/
        );

        if (!match) {
            return {
                ok: false,
                message: 'Please enter activation password.'
            };
        }

        const days = Number(match[1]);

        if (days < 1 || days > 30) {
            return {
                ok: false,
                message: 'Activation password not allowed.'
            };
        }

        const vault = readLicenseVault();

        const activatedAt = Date.now();
        const expiresAt = activatedAt + days * 24 * 60 * 60 * 1000;

        // New password hash on every activation / renewal.
        const passwordRecord =
            createCustomerPasswordRecord(activationPassword);

        vault.license = {
            username,
            passwordRecord,
            activatedAt,
            expiresAt,
            validityDays: days
        };

        vault.rememberedUsername =
            data.rememberMe === true ? username : null;

        writeLicenseVault(vault);

        console.log('[SABBOLE AUTH] Customer license activated:', {
            username,
            days,
            expiresAt
        });

        return {
            ok: true,
            username,
            days,
            expiryText: new Date(expiresAt).toLocaleString('en-IN')
        };

    } catch (error) {
        console.error('[SABBOLE AUTH] Activation error:', error);

        return {
            ok: false,
            message: error.message || 'License activation failed.'
        };
    }
});

// ---------------------------------------
// ADMIN SIGN OUT
// ---------------------------------------

ipcMain.handle('sabbole:auth:admin-signout', (event) => {
    const senderWindow = getLoginSenderWindow(event);

    if (
        senderWindow &&
        adminSessionWindowId === senderWindow.id
    ) {
        adminSessionWindowId = null;

        console.log('[SABBOLE AUTH] Admin signed out.');

        return true;
    }

    return false;
});

function createMainWindow() {
    const { screen } = require('electron');

    const display = screen.getPrimaryDisplay();
    const workArea = display.workArea;

    // LOADING / SPLASH WINDOW
    splashWindow = createWindow({
        width: 300,
        height: 300,
        resizable: false,
        minimizable: false,
        maximizable: false,
        frame: false,
        center: true,
        show: false,
        roundedCorners: true,
        transparent: true,
        backgroundColor: '#00000000'
    }, 'splash.html');

    let mainReady = false;

    splashWindow.once('ready-to-show', () => {
        if (!splashWindow.isDestroyed() && !customerAuthenticated) {
            splashWindow.show();
        }
    });

    // MAIN DASHBOARD
    const windowWidth = 800;
    const windowHeight = 60;

    mainWindow = createWindow({
        width: windowWidth,
        height: windowHeight,

        minWidth: windowWidth,
        maxWidth: windowWidth,

        minHeight: windowHeight,
        maxHeight: windowHeight,

        resizable: false,
        maximizable: false,
        minimizable: true,
        roundedCorners: true,
        transparent: true,
        backgroundColor: '#00000000',
        x: workArea.x + workArea.width - windowWidth,
        y: workArea.y + workArea.height - windowHeight,

        frame: false,
        show: false
    }, 'dashboard.html');
    // Dashboard ko hamesha sabhi normal windows ke upar rakho
    mainWindow.setAlwaysOnTop(true, 'screen-saver');
    // DASHBOARD READY - CLOSE LOADING WINDOW
    let resolveDashboardReady;

    dashboardReadyPromise = new Promise(resolve => {
        resolveDashboardReady = resolve;
    });

    mainWindow.once('ready-to-show', () => {

        console.log(
            '[SABBOLE STARTUP] Dashboard loaded. Waiting for authentication.'
        );

        resolveDashboardReady();
    });

    mainWindow.on('close', (event) => {
        if (!isQuitting) {
            event.preventDefault();
            mainWindow.hide();
        }
    });

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

// ===============================
// SABBOLE SYSTEM TRAY
// ===============================

function createTray() {
    if (tray) return;

    const iconPath = path.join(__dirname, 'icons', 'sabbole.ico');

    tray = new Tray(iconPath);
    tray.setToolTip('SABBOLE Tatkal');

    const openCorrectWindow = () => {
        if (!mainWindow || mainWindow.isDestroyed()) {
            createMainWindow();
        }

        if (customerAuthenticated) {
            dashboardReadyPromise.then(() => {
                if (mainWindow && !mainWindow.isDestroyed()) {
                    mainWindow.show();
                    mainWindow.focus();
                }
            });
        } else {
            openLoginWindow();
        }
    };

    const trayMenu = Menu.buildFromTemplate([
        {
            label: 'Open SABBOLE',
            click: openCorrectWindow
        },
        { type: 'separator' },
        {
            label: 'Exit',
            click: () => {
                isQuitting = true;
                app.quit();
            }
        }
    ]);

    tray.setContextMenu(trayMenu);
    tray.on('double-click', openCorrectWindow);
}
function openSingleton(current, setter, options, file) {
    if (current && !current.isDestroyed()) {
        current.focus();
        return current;
    }
    const win = createWindow({ ...options, parent: mainWindow || undefined }, file);
    win.on('closed', () => setter(null));
    setter(win);
    return win;
}
function closeManagerWindows(options = {}) {

    const keepTicketList = options.keepTicketList === true;

    const windowsToClose = [
        ticketWindow,
        keepTicketList ? null : ticketListWindow,
        idWindow,
        proxyWindow,
        paymentWindow,
        settingsWindow,
        historyWindow
    ];

    for (const win of windowsToClose) {

        if (win && !win.isDestroyed()) {
            win.close();
        }
    }
}
function openIdWindow() {
    idWindow = openSingleton(idWindow, value => { idWindow = value; }, {
        width: 820, height: 650, minWidth: 250, minHeight: 500,
        title: 'SABBOLE Tatkal - ID Manager'
    }, 'id-manager.html');
}

function openNewTicketWindow(ticketId = null) {
    const win = createWindow({
        width: 900, height: 780, minWidth: 680, minHeight: 600,
        parent: mainWindow || undefined,
        title: ticketId ? 'SABBOLE Tatkal - Edit Ticket' : 'SABBOLE Tatkal - New Ticket'
    }, 'new-ticket.html');
    ticketWindow = win;
    win.webContents.once('did-finish-load', () => {
        if (ticketId) win.webContents.send('sabbole:ticket:load-for-edit', ticketId);
    });
    win.on('closed', () => { if (ticketWindow === win) ticketWindow = null; });
}

function openTicketListWindow() {
    ticketListWindow = openSingleton(ticketListWindow, value => { ticketListWindow = value; }, {
        width: 750, height: 650, minWidth: 740, minHeight: 500,
        title: 'SABBOLE Tatkal - Saved Tickets'
    }, 'ticket-list.html');
}
function notifyTicketsChanged() {
    if (ticketListWindow && !ticketListWindow.isDestroyed()) {
        ticketListWindow.webContents.send('sabbole:tickets:changed');
    }
}

function findFreePairWindowPosition(workArea, windowWidth, windowHeight, anchorBounds = null) { const gap = 5; const stepX = windowWidth + gap; const stepY = windowHeight + gap; const columns = Math.max(1, Math.floor((workArea.width + gap) / stepX)); const rows = Math.max(1, Math.floor((workArea.height + gap) / stepY)); const slots = []; for (let column = 0; column < columns; column++) { for (let row = 0; row < rows; row++) { const x = workArea.x + column * stepX; const y = workArea.y + row * stepY; if (x + windowWidth <= workArea.x + workArea.width && y + windowHeight <= workArea.y + workArea.height) slots.push({ x, y }); } } let orderedSlots = slots; if (anchorBounds) { const right = slots.filter(slot => Math.abs(slot.y - anchorBounds.y) < 1 && slot.x >= anchorBounds.x + windowWidth + gap).sort((a, b) => a.x - b.x); const below = slots.filter(slot => slot.y >= anchorBounds.y + windowHeight + gap).sort((a, b) => a.y - b.y || Math.abs(a.x - anchorBounds.x) - Math.abs(b.x - anchorBounds.x)); const above = slots.filter(slot => slot.y + windowHeight + gap <= anchorBounds.y).sort((a, b) => b.y - a.y || Math.abs(a.x - anchorBounds.x) - Math.abs(b.x - anchorBounds.x)); const used = new Set([...right, ...below, ...above].map(slot => slot.x + "," + slot.y)); const remaining = slots.filter(slot => !used.has(slot.x + "," + slot.y)); orderedSlots = [...right, ...below, ...above, ...remaining]; } const occupiedBounds = [...ticketBookingWindows.values()].filter(entry => entry.window && !entry.window.isDestroyed()).map(entry => entry.window.getBounds()); return orderedSlots.find(slot => !occupiedBounds.some(bounds => slot.x < bounds.x + bounds.width + gap && slot.x + windowWidth + gap > bounds.x && slot.y < bounds.y + bounds.height + gap && slot.y + windowHeight + gap > bounds.y)) || null; } function openTicketBookingWindow(ticketId, senderWebContents = null) { const { screen, BrowserWindow } = require("electron"); const workArea = screen.getPrimaryDisplay().workArea; const windowWidth = 275; const windowHeight = 218; const ticketPairs = [...ticketBookingWindows.entries()].filter(([_id, entry]) => entry.ticketId === ticketId && entry.window && !entry.window.isDestroyed()); if (!senderWebContents) { const existingPair1 = ticketPairs.find(([_id, entry]) => entry.pairNumber === 1); if (existingPair1) { const win = existingPair1[1].window; if (!win.isDestroyed()) { if (win.isMinimized()) win.restore(); win.focus(); return win; } } const activePairCount = [...ticketBookingWindows.values()].filter(entry => entry.window && !entry.window.isDestroyed()).length; if (activePairCount >= 6) return null; const position = findFreePairWindowPosition(workArea, windowWidth, windowHeight); if (!position) return null; return createNewPairWindow(ticketId, 1, position.x, position.y, windowWidth, windowHeight); } const parentWindow = BrowserWindow.fromWebContents(senderWebContents); const parentEntry = [...ticketBookingWindows.values()].find(entry => entry.window === parentWindow); if (!parentEntry || parentEntry.ticketId !== ticketId || parentEntry.pairNumber !== 1) return null; const activePairCount = [...ticketBookingWindows.values()].filter(entry => entry.window && !entry.window.isDestroyed()).length; if (activePairCount >= 6) return null; const nextPairNumber = Math.max(1, ...ticketPairs.map(([_id, entry]) => entry.pairNumber)) + 1; const pair1Entry = ticketPairs.find(([_id, entry]) => entry.pairNumber === 1); if (!pair1Entry) throw new Error("PAIR 1 window not found."); const position = findFreePairWindowPosition(workArea, windowWidth, windowHeight, pair1Entry[1].window.getBounds()); if (!position) return null; return createNewPairWindow(ticketId, nextPairNumber, position.x, position.y, windowWidth, windowHeight); }
function createNewPairWindow(
    ticketId,
    pairNumber,
    pairX,
    pairY,
    windowWidth,
    windowHeight
) {
    const pairWindowId = crypto.randomUUID();

    const newWindow = createWindow({
        width: windowWidth,
        height: windowHeight,
        minWidth: windowWidth,
        maxWidth: windowWidth,
        minHeight: windowHeight,
        maxHeight: windowHeight,
        alwaysOnTop: true,
        roundedCorners: true,
        transparent: true,
        backgroundColor: '#00000000',
        title: 'SABBOLE Pair ' + pairNumber,
        frame: false,
        resizable: false,
        autoHideMenuBar: true,
        x: pairX,
        y: pairY
    }, 'ticket-booking.html');
    newWindow.setAlwaysOnTop(true, 'screen-saver');
    newWindow.show();
    newWindow.focus();

// ??? ?????? ?? ???? Pair ??? ???????? ?? ??? IDs
const usedIrctcIds = new Set(
    [...ticketBookingWindows.values()]
        .filter(entry =>
            entry.window &&
            !entry.window.isDestroyed()
        )
        .map(entry => entry.selectedIrctcId)
        .filter(Boolean)
);

// ?????? ???? ID ????-?? ?????
const availableProfile = readProfiles().find(profile =>
    profile.id && !usedIrctcIds.has(profile.id)
);

const selectedIrctcId = availableProfile
    ? availableProfile.id
    : '';

ticketBookingWindows.set(pairWindowId, {
    window: newWindow,
    ticketId: ticketId,
    pairNumber: pairNumber,
    selectedIrctcId: selectedIrctcId,
    selectedQuota: readTickets().find(ticket => ticket.id === ticketId)?.quota || 'GENERAL'
});

    newWindow.on('close', (event) => {

        const currentPairEntry =
            ticketBookingWindows.get(pairWindowId);

        // Booking Success ke baad close allow
        if (currentPairEntry?.allowCloseAfterBookingSuccess) {
            return;
        }

        // Pair 1 close restriction
        if (Number(pairNumber) === 1) {

            const otherPairsOpen = [...ticketBookingWindows.entries()]
                .some(([id, entry]) =>
                    id !== pairWindowId &&
                    entry.ticketId === ticketId &&
                    entry.window &&
                    !entry.window.isDestroyed()
                );

            if (otherPairsOpen) {
                event.preventDefault();
                return;
            }
        }
    });

    newWindow.on('closed', () => {
        // Close Chrome booking process
        chromeAutomationSessions.get(pairWindowId)?.stopObservers?.();
        const chromeProcessInfo =
            chromeBookingProcesses.get(pairWindowId);

        if (
            chromeProcessInfo?.process &&
            !chromeProcessInfo.process.killed
        ) {
            try {
                chromeProcessInfo.process.kill();
            } catch (error) {
                console.error(
                    '[SABBOLE CHROME] Close process error:',
                    error
                );
            }
        }
        // ??? Pair ?? IRCTC Browser ??????? ????
        const irctcWindow = irctcBookingWindows.get(pairWindowId);

        // ???? ??? Pair ?? Browser ??? ????
        if (irctcWindow && !irctcWindow.isDestroyed()) {
            irctcWindow.close();
        }

        // ???? ??? Pair ?? Browser mapping ?????
        if (irctcBookingWindows.get(pairWindowId) === irctcWindow) {
            irctcBookingWindows.delete(pairWindowId);
        }

        releaseChromeLaunchQueue(ticketId, pairWindowId, true);

        if (ticketBookingWindows.get(pairWindowId)?.window === newWindow) {
            ticketBookingWindows.delete(pairWindowId);
        }
    });


    newWindow.webContents.once('did-finish-load', () => {
        if (!newWindow.isDestroyed()) {
            newWindow.webContents.send(
                'sabbole:ticket-booking:load',
                {
                    ticketId: ticketId,
                    pairNumber: pairNumber,
                    selectedIrctcId: selectedIrctcId,
    selectedQuota: readTickets().find(ticket => ticket.id === ticketId)?.quota || 'GENERAL'
                }
            );
        }
    });

    return newWindow;
}

async function openIrctcBookingWindow(ticketId, proxyProfileId, pairWindowId, irctcId, paymentId) {

    const pairEntry = ticketBookingWindows.get(pairWindowId);

    if (!pairEntry || !pairEntry.window || pairEntry.window.isDestroyed()) {
        throw new Error('Pair Window not found.');
    }
    if (pairEntry.ticketId !== ticketId) {
        throw new Error('Ticket does not belong to this Pair.');
    }

    // ?? Pair ??? ?? ?? Booking Browser
    if (irctcBookingWindows.has(pairWindowId)) {
        const existingWindow = irctcBookingWindows.get(pairWindowId);

        if (!existingWindow.isDestroyed()) {
            existingWindow.focus();
            return;
        }

        irctcBookingWindows.delete(pairWindowId);
        irctcWindowSlots.delete(pairWindowId);
    }

    if (chromeBookingProcesses.has(pairWindowId)) {
        throw new Error('?? Pair ?? Chrome ???? ?? ???? ???');
    }

    const ticket = readTickets().find(t => t.id === ticketId);
    if (!ticket) {
        throw new Error('Ticket not found.');
    }
    const selectedIrctcProfile = readProfiles().find(
        profile => profile.id === irctcId
    );

    if (!selectedIrctcProfile) {
        throw new Error('Selected IRCTC profile not found.');
    }

    const selectedPayment = readPaymentMethods().find(
        payment => payment.id === paymentId
    );

    if (!selectedPayment) {
        throw new Error('Selected Payment Method not found.');
    }
    if (pairEntry.selectedIrctcId !== irctcId) {
        throw new Error('Selected IRCTC ID does not match this Pair.');
    }

    // Dropdown ??? ???? ??? Proxy ?? ???????? ????
    const selectedProxyId = proxyProfileId || '';
    let proxy = null;

    if (selectedProxyId) {
        proxy = readProxies().find(p => p.id === selectedProxyId);

        if (!proxy) {
            throw new Error('Selected proxy profile not found.');
        }
    }

    const proxyUsername = proxy?.usernameEncrypted
        ? decryptSecret(proxy.usernameEncrypted)
        : '';

    const proxyPassword = proxy?.passwordEncrypted
        ? decryptSecret(proxy.passwordEncrypted)
        : '';

    let proxyRules = '';

    if (proxy) {
        const host = proxy.host;
        const port = proxy.port;

        if (proxy.protocol === 'SOCKS5') {
            proxyRules = `socks5://${host}:${port}`;
        } else if (proxy.protocol === 'HTTPS') {
            proxyRules = `https://${host}:${port}`;
        } else {
            proxyRules = `http=${host}:${port};https=${host}:${port}`;
        }
    }

    // =========================================
    // SABBOLE BROWSER - INDEPENDENT PAIR LAUNCH
    // =========================================

    const currentPairOwner = ticketBookingWindows.get(pairWindowId);

    if (
        !currentPairOwner?.window ||
        currentPairOwner.window.isDestroyed()
    ) {
        throw new Error('Pair window is not available.');
    }

    console.log(
        `[SABBOLE BROWSER] Pair ${pairEntry.pairNumber} launching immediately.`
    );


    const bookingData = {
        ticket: { ...structuredClone(ticket), quota: pairEntry.selectedQuota || ticket.quota || 'GENERAL', premiumTatkalMaxFare: ticket.premiumTatkalMaxFare !== '' && ticket.premiumTatkalMaxFare != null ? formatFare(ticket.premiumTatkalMaxFare) : '' },
        irctcProfile: publicProfile(selectedIrctcProfile),
        paymentMethod: structuredClone(selectedPayment),
        pairNumber: pairEntry.pairNumber
    };
    const { session } = require('electron');

    const safeTicketId = ticketId.replace(/[^a-zA-Z0-9_-]/g, '_');

    // ?? Pair ?? ?????? Login Session
    const partition =
        `persist:sabbole-irctc-${safeTicketId}-pair-${pairEntry.pairNumber}`;

    const irctcSession = session.fromPartition(partition);
    irctcSession.webRequest.onCompleted(
        {
            urls: [
                '*://www.irctc.co.in/eticketing/protected/mapps1/allLapAvlFareEnq/Y*'
            ]
        },
        details => {
            console.log('[SABBOLE ELECTRON API]', {
                method: details.method,
                statusCode: details.statusCode,
                resourceType: details.resourceType
            });
        }
    );
    // =========================================
    // SABBOLE CSP ENABLE / DISABLE
    // =========================================

    irctcSession.webRequest.onHeadersReceived((details, callback) => {
        try {
            const cspDisabled = readAppSettings().disableCSP === true;

            if (
                !cspDisabled ||
                !['mainFrame', 'subFrame'].includes(details.resourceType)
            ) {
                return callback({});
            }

            const responseHeaders = { ...(details.responseHeaders || {}) };

            const cspHeaders = [
                'content-security-policy',
                'x-content-security-policy',
                'x-webkit-csp'
            ];

            for (const headerName of Object.keys(responseHeaders)) {
                if (cspHeaders.includes(headerName.toLowerCase())) {
                    delete responseHeaders[headerName];
                }
            }

            callback({ responseHeaders });
        } catch (error) {
            console.error('[SABBOLE CSP] Error:', error);
            callback({});
        }
    });

    if (proxyRules) {
        await irctcSession.setProxy({
            proxyRules
        });
    } else {
        await irctcSession.setProxy({
            mode: 'direct'
        });
    }

    await irctcSession.closeAllConnections();

    // =========================================
    // SABBOLE PAIR WARM-UP HELPERS
    // =========================================

    const warmupStarted = new Set();

    async function discoverWarmupFiles(baseUrl, fallbackFiles) {
        try {
            const response = await irctcSession.fetch(baseUrl, {
                method: 'GET',
                cache: 'no-cache'
            });

            if (!response.ok) {
                return fallbackFiles.map(file => new URL(file, baseUrl).href);
            }

            const html = await response.text();
            const files = new Set();

            const matches = html.matchAll(
                /(?:src|href)\s*=\s*["']([^"']+)["']/gi
            );

            for (const match of matches) {
                try {
                    const fileUrl = new URL(
                        match[1].replace(/&amp;/g, '&'),
                        baseUrl
                    );

                    if (
                        ['http:', 'https:'].includes(fileUrl.protocol) &&
                        fileUrl.origin === new URL(baseUrl).origin &&
                        /\.(js|css)(?:[?#].*)?$/i.test(fileUrl.href)
                    ) {
                        files.add(fileUrl.href);
                    }
                } catch (_) {}
            }

            return files.size
                ? [...files]
                : fallbackFiles.map(file => new URL(file, baseUrl).href);

        } catch (error) {
            return fallbackFiles.map(file => new URL(file, baseUrl).href);
        }
    }

    async function warmupStaticFiles(urls) {
        const uniqueUrls = [...new Set(urls)];
        let nextIndex = 0;

        async function worker() {
            while (nextIndex < uniqueUrls.length) {
                const index = nextIndex++;
                const url = uniqueUrls[index];

                try {
                    await irctcSession.fetch(url, {
                        method: 'GET',
                        mode: 'no-cors',
                        cache: 'default'
                    });
                } catch (_) {}
            }
        }

        const workerCount = Math.min(6, uniqueUrls.length);

        await Promise.all(
            Array.from({ length: workerCount }, () => worker())
        );
    }

    async function warmUpPaytm() {
        if (warmupStarted.has('paytm')) return;

        warmupStarted.add('paytm');

        try {
            const urls = await discoverWarmupFiles(
                'https://secure.paytmpayments.com/theia/',
                [
                    'assets/js/runtime.js',
                    'assets/js/vendors.js',
                    'assets/js/app.js',
                    'assets/css/style.css'
                ]
            );

            await warmupStaticFiles(urls);
        } catch (error) {
            warmupStarted.delete('paytm');
        }
    }

    async function warmUpIRCTC() {
        if (warmupStarted.has('irctc')) return;

        warmupStarted.add('irctc');

        try {
            const urls = await discoverWarmupFiles(
                'https://www.irctc.co.in/nget/',
                [
                    'main.js',
                    'polyfills.js',
                    'runtime.js',
                    'styles.css'
                ]
            );

            await warmupStaticFiles(urls);
        } catch (error) {
            warmupStarted.delete('irctc');
        }
    }

    async function warmUpAll() {
        await Promise.allSettled([
            warmUpPaytm(),
            warmUpIRCTC()
        ]);
    }

    function startAutomaticWarmup(url) {
        if (url.includes('secure.paytmpayments.com')) {
            void warmUpPaytm();
        }

        if (url.includes('irctc.co.in/nget')) {
            void warmUpIRCTC();
        }
    }
    // =====================================
    // IRCTC BROWSER - 3 x 3 GRID POSITION
    // =====================================

    const { screen } = require('electron');
    const workArea = screen.getPrimaryDisplay().workArea;

    const slotIndex = acquireIrctcWindowSlot(pairWindowId);

    const irctcWindowWidth = Math.floor(workArea.width / 3);
    const irctcWindowHeight = Math.floor(workArea.height / 2);
    const irctcWindowX = workArea.x + ((slotIndex % 3) * irctcWindowWidth);
    const irctcWindowY = workArea.y + (Math.floor(slotIndex / 3) * irctcWindowHeight);
    const newWindow = new BrowserWindow({
        width: irctcWindowWidth,
        height: irctcWindowHeight,
        x: irctcWindowX,
        y: irctcWindowY,
        show: false, // Show & Hide Mode
        title: 'SABBOLE - IRCTC Booking',
        autoHideMenuBar: true,
        webPreferences: {
            session: irctcSession,
            preload: path.join(__dirname, 'irctc-preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: true,
            backgroundThrottling: false
        }
    });
    irctcBookingWindows.set(pairWindowId, newWindow);
    irctcWindowSlots.set(pairWindowId, slotIndex);




    // // =========================================
    // // STEALTH INJECT (page world)
    // // =========================================
    // async function injectSabboleStealth(win) {
    // if (!win || win.isDestroyed()) return;
    //     try {
    //         await win.webContents.executeJavaScript(SABBOLE_STEALTH_SCRIPT, true);
    //     } catch (error) {
    //         console.error('[SABBOLE STEALTH] Inject error:', error.message);
    //     }
    // }
    // // Pehli load + SPA navigation pe inject
    // newWindow.webContents.on('did-finish-load', () => {
    //     injectSabboleStealth(newWindow);
    // });

    // newWindow.webContents.on('did-navigate-in-page', (_event, url, isMainFrame) => {
    //     if (isMainFrame) {
    //         injectSabboleStealth(newWindow);
    //     }
    // });
    // // Turant bhi ek baar try (agar page already ready ho)
    // injectSabboleStealth(newWindow);




    // =====================================
    // AUTOMATIC COMBINED PAIR WARM-UP
    // =====================================
    void warmUpAll().catch(error => {
        console.error('[SABBOLE WARMUP] Combined Warm-Up:', error);
    });
    console.log('[SABBOLE] Booking Browser created:', pairWindowId);
    // ===============================
    // PAIR LIVE IRCTC STATUS
    // ===============================
    function sendPairIrctcStatus(message) {
        const owner = ticketBookingWindows.get(pairWindowId);

        if (!owner?.window || owner.window.isDestroyed()) {
            return;
        }

        // Countdown ?? ????? ????? status messages ?????
        const isPassengerCountdown =
            /^\d+s - SUBMITTING\.\.\.$/.test(message);

        if (
            owner.passengerCountdownActive &&
            !isPassengerCountdown &&
            message !== 'PLEASE WAIT...'
        ) {
            return;
        }

        // Countdown ????
        if (message.startsWith('45s - SUBMITTING')) {
            owner.passengerCountdownActive = true;
        }

        // Countdown ????
        if (message === 'PLEASE WAIT...') {
            owner.passengerCountdownActive = false;
        }

        owner.window.webContents.send(
            'sabbole:pair:irctc-status',
            message
        );
    }
    let bookingDataSent = false;
    let irctcUiReady = false;
    function sendBookingDataIfReady(currentUrl) {

        if (!currentUrl.includes('/nget/train-search')) {
            return;
        }
        if (!irctcUiReady) {
            console.log('[SABBOLE] Waiting for IRCTC UI readiness.');
            return;
        }
        if (bookingDataSent || newWindow.isDestroyed()) {
            return;
        }

        bookingDataSent = true;

        newWindow.webContents.send(
            'sabbole:irctc:booking-data',
            bookingData
        );

        console.log('[SABBOLE] Booking data sent on final page.');
        // Journey Page ?? Task Preload ?? ?????
        newWindow.webContents.send(
            'sabbole:irctc:task',
            {
                type: 'verifyUser'
            }
        );

        console.log(
            '[SABBOLE] Task sent to Preload: verifyUser'
        );
    }

    newWindow.webContents.on('ipc-message', (_event, channel, details) => {
        // ===============================
        // IRCTC STATUS ? SAME PAIR WINDOW
        // ===============================

        if (channel === 'sabbole:irctc:status') {
            sendPairIrctcStatus(details);
            return;
        }
        // ===============================
        // IRCTC LIVE BOOKING DATA - SAME PAIR
        // ===============================

        
        if (channel === 'sabbole:irctc:premium-fare-limit') {
            const owner = ticketBookingWindows.get(pairWindowId);
            const currentFare = Number(details?.currentFare);
            const setFare = Number(details?.setFare);
            if (!owner?.window || owner.window.isDestroyed() || owner.ticketId !== ticketId || !Number.isFinite(currentFare) || !Number.isFinite(setFare) || currentFare <= setFare || owner.premiumFareApprovalPending === true) return;
            owner.premiumFareApprovalPending = true;
            owner.window.webContents.send('sabbole:pair:premium-fare-limit', { currentFare: details.currentFareText || ('? ' + currentFare.toFixed(2)), setFare: details.setFareText || ('? ' + setFare.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }))});
            console.log('[SABBOLE] Premium fare approval requested:', pairWindowId);
            return;
        }

        if (channel === 'sabbole:irctc:live-data') {
            const owner = ticketBookingWindows.get(pairWindowId);

            if (
                !owner?.window ||
                owner.window.isDestroyed() ||
                owner.ticketId !== ticketId
            ) {
                return;
            }

            if (!details || typeof details !== 'object') {
                return;
            }

            // Payment page ka Fare History mein save karo
            if (
                details.source === 'payment' &&
                typeof details.totalFare === 'string' &&
                details.totalFare.trim()
            ) {
                const history = readBookingHistory();

                const record = history.find(
                    item => item.pairWindowId === pairWindowId
                );

                if (record && record.status !== 'SUCCESS') {
                    record.fare = details.totalFare.trim();
                    record.updatedAt = new Date().toISOString();

                    saveBookingHistory(history);

                    console.log(
                        '[SABBOLE HISTORY] Fare saved:',
                        record.fare
                    );
                }
            }

            owner.window.webContents.send(
                'sabbole:pair:live-data',
                details
            );

            return;
        }

        // ===============================
        // BOOKING HISTORY - PAYMENT PAGE
        // ===============================

        if (channel === 'sabbole:irctc:history-started') {
            const owner = ticketBookingWindows.get(pairWindowId);

            if (
                !owner ||
                owner.ticketId !== ticketId
            ) {
                console.log(
                    '[SABBOLE HISTORY] Invalid Pair for history entry.'
                );
                return;
            }

            createBookingHistory(
                pairWindowId,
                ticketId,
                owner
            );

            return;
        }

        
        // =====================================
        // PAYMENT FAILED - BOOKING HISTORY
        // =====================================

        if (channel === 'sabbole:irctc:payment-failed') {
            const owner = ticketBookingWindows.get(pairWindowId);

            if (
                !owner ||
                owner.ticketId !== ticketId ||
                owner.bookingSuccessReceived
            ) {
                console.log(
                    '[SABBOLE HISTORY] Payment failure ignored: invalid Pair or booking already successful.'
                );
                return;
            }

            const updated = updateBookingHistory(
                pairWindowId,
                'FAILED'
            );
            sendPairIrctcStatus('PAYMENT FAILED...');
            console.log(
                '[SABBOLE HISTORY] Payment failed:',
                updated ? 'FAILED saved' : 'History entry not found',
                pairWindowId
            );

            return;
        }

        // =======================================
        // LOGIN COMPLETE ? LOAD JOURNEY DETAILS
        // =======================================

        if (channel === 'sabbole:irctc:login-complete') {

            console.log(
                '[SABBOLE] Login completed. Sending loadJourneyDetails task.'
            );

            if (!newWindow.isDestroyed()) {
                newWindow.webContents.send(
                    'sabbole:irctc:task',
                    {
                        type: 'loadJourneyDetails'
                    }
                );
            }

            return;
        }
        // =======================================
        // JOURNEY SEARCH COMPLETE ? SELECT JOURNEY
        // =======================================

        if (channel === 'sabbole:irctc:journey-search-complete') {

            console.log(
                '[SABBOLE] Journey search completed. Sending selectJourney task.'
            );

            if (!newWindow.isDestroyed()) {
                newWindow.webContents.send(
                    'sabbole:irctc:task',
                    {
                        type: 'selectJourney'
                    }
                );
            }

            return;
        }

        // =======================================
        // PASSENGER PAGE READY ? FILL PASSENGER DETAILS
        // =======================================

        if (channel === 'sabbole:irctc:passenger-page-ready') {

            console.log(
                '[SABBOLE] Passenger page ready. Sending fillPassengerDetails task.'
            );

            if (!newWindow.isDestroyed()) {
                newWindow.webContents.send(
                    'sabbole:irctc:task',
                    {
                        type: 'fillPassengerDetails'
                    }
                );
            }

            return;
        }

        // =======================================
        // PASSENGER DETAILS FILLED ? AUTO CONTINUE
        // =======================================

        if (channel === 'sabbole:irctc:passenger-details-filled') {

            console.log(
                '[SABBOLE] Passenger details filled. Sending continuePassengerDetails task.'
            );

            if (!newWindow.isDestroyed()) {
                newWindow.webContents.send(
                    'sabbole:irctc:task',
                    {
                        type: 'continuePassengerDetails'
                    }
                );
            }

            return;
        }

        // ===============================
        // SABBOLE QR CODE HIDE
        // ===============================

        if (channel === 'sabbole:irctc:qr-code-hidden') {

            const owner = ticketBookingWindows.get(pairWindowId);

            if (!owner?.window || owner.window.isDestroyed()) {
                console.log('[SABBOLE QR] Pair Window not available.');
                return;
            }

            owner.window.webContents.send(
                'sabbole:pair:qr-code-hidden',
                {
                    ticketId: ticketId,
                    pairNumber: pairEntry.pairNumber
                }
            );

            console.log(
                '[SABBOLE QR] QR hide signal forwarded to Pair:',
                pairEntry.pairNumber
            );

            return;
        }
                // ===============================
        // IRCTC QR CODE ? SAME PAIR WINDOW
        // ===============================
        if (channel === 'sabbole:irctc:qr-code') {

            const qrDataUrl =
                typeof details === 'string'
                    ? details
                    : details?.dataUrl;

            if (
                typeof qrDataUrl !== 'string' ||
                !/^data:image\/(png|jpeg|webp);base64,/i.test(qrDataUrl) ||
                qrDataUrl.length > 4 * 1024 * 1024
            ) {
                console.log('[SABBOLE QR] Invalid QR image received.');
                return;
            }

            const owner = ticketBookingWindows.get(pairWindowId);

            if (!owner?.window || owner.window.isDestroyed()) {
                console.log('[SABBOLE QR] Pair Window not available.');
                return;
            }

            owner.window.webContents.send(
                'sabbole:pair:qr-code',
                {
                    ticketId: ticketId,
                    pairNumber: pairEntry.pairNumber,
                    dataUrl: qrDataUrl
                }
            );

            console.log(
                '[SABBOLE QR] QR forwarded to Pair:',
                pairEntry.pairNumber
            );

            return;
        }
        // ===============================
        // IRCTC BOOKING RESULT ? SAME PAIR
        // ===============================

        if (channel === 'sabbole:irctc:booking-result') {

            if (
                !details ||
                details.bookingSuccess !== true ||
                !/^\d{10}$/.test(String(details.pnr || '')) ||
                typeof details.totalAmount !== 'string' ||
                !details.totalAmount.trim()
            ) {
                console.log('[SABBOLE BOOKING] Invalid booking result received.');
                return;
            }
            
            const owner = ticketBookingWindows.get(pairWindowId);

            if (
                !owner?.window ||
                owner.window.isDestroyed() ||
                owner.ticketId !== ticketId
            ) {
                console.log('[SABBOLE BOOKING] Matching Pair Window not available.');
                return;
            }

            if (owner.bookingSuccessReceived) {
                console.log('[SABBOLE BOOKING] Duplicate booking result ignored.');
                return;
            }

            owner.bookingSuccessReceived = true;
            updateBookingHistory(
                pairWindowId,
                'SUCCESS',
                details.pnr
            );

            owner.window.webContents.send(
                'sabbole:pair:booking-result',
                {
                    ticketId: ticketId,
                    pairNumber: pairEntry.pairNumber,
                    bookingSuccess: true,
                    pnr: details.pnr,
                    trainName: details.trainName || '',
                    transactionId: details.transactionId || '',
                    ticketFare: details.ticketFare || '',
                    totalAmount: details.totalAmount
                }
            );
            console.log(
                '[SABBOLE BOOKING] Other Pairs closed for ticket:',
                ticketId
            );
            console.log(
                '[SABBOLE BOOKING] PNR and Fare forwarded to Pair:',
                pairEntry.pairNumber,
                details.pnr,
                details.totalAmount
            );

            return;
        }
        // =====================================
        // NO SEAT AVAILABLE ? SAME PAIR WINDOW
        // =====================================

        if (channel === 'sabbole:irctc:no-seat-available') {

            const owner = ticketBookingWindows.get(pairWindowId);

            if (
                !owner?.window ||
                owner.window.isDestroyed() ||
                owner.ticketId !== ticketId
            ) {
                console.log('[SABBOLE] Matching Pair Window not available.');
                return;
            }
            updateBookingHistory(
                pairWindowId,
                'FAILED'
            );
            owner.window.webContents.send(
                'sabbole:pair:no-seat-available',
                {
                    ticketId: ticketId,
                    pairNumber: pairEntry.pairNumber
                }
            );

            console.log(
                '[SABBOLE] No Seat Available forwarded to Pair:',
                pairEntry.pairNumber
            );

            return;
        }
        if (channel === 'sabbole:irctc:preload-ready') {

            irctcUiReady = true;

            const currentUrl = newWindow.webContents.getURL();

            console.log('[SABBOLE] IRCTC UI fully ready:', currentUrl);

            sendBookingDataIfReady(currentUrl);

            return;
        }

        if (channel === 'sabbole:irctc:data-received') {
            console.log('[SABBOLE] Booking data confirmation:', details);
        }
    });


    // =====================================
    // IRCTC LIVE PAGE STATUS
    // =====================================

    // ??? Page Loading ????
    // newWindow.webContents.on('did-start-loading', () => {
    //     if (newWindow.isDestroyed()) return;

    //     sendPairIrctcStatus('PAGE LOADING...');
    // });

    // Main page successfully loaded
    newWindow.webContents.on('did-finish-load', () => {
        if (newWindow.isDestroyed()) return;

        const url = newWindow.webContents.getURL();

        startAutomaticWarmup(url);
        sendBookingDataIfReady(url);
    });

    // URL ????? ??
    newWindow.webContents.on('did-navigate', (_event, url) => {
        if (newWindow.isDestroyed()) return;

        console.log('[SABBOLE] Page navigation:', url);
        startAutomaticWarmup(url);
        sendBookingDataIfReady(url);
    });

    // IRCTC SPA ?? ???? URL ????? ??
    newWindow.webContents.on(
        'did-navigate-in-page',
        (_event, url, isMainFrame) => {
            if (!isMainFrame || newWindow.isDestroyed()) return;

            console.log('[SABBOLE] In-page navigation:', url);

            startAutomaticWarmup(url);
            sendBookingDataIfReady(url);
        }
    );

    // Page load error
    newWindow.webContents.on('did-fail-load', (_event, errorCode, errorDescription, validatedURL, isMainFrame) => {
        if (!isMainFrame || errorCode === -3) return;

        sendPairIrctcStatus(`IRCTC ERROR: ${errorDescription}`);
    });
    newWindow.webContents.on(
        'login',
        (event, authenticationResponseDetails, authInfo, callback) => {
            if (authInfo.isProxy && proxy) {
                event.preventDefault();
                callback(proxyUsername, proxyPassword);
            }
        }
    );


    newWindow.on('closed', () => {
        releaseIrctcLaunchQueue(ticketId, pairWindowId);
        irctcWindowSlots.delete(pairWindowId);
        if (irctcBookingWindows.get(pairWindowId) === newWindow) {
            irctcBookingWindows.delete(pairWindowId);
        }

        const owner = ticketBookingWindows.get(pairWindowId);

        if (owner?.window && !owner.window.isDestroyed()) {
            owner.window.webContents.send(
                'sabbole:booking-window:closed'
            );
        }
    });

    try {
        // newWindow.webContents.openDevTools({ mode: 'detach' });
        await newWindow.loadURL('https://www.irctc.co.in/');//https://api64.ipify.org
    } catch (error) {
        if (!newWindow.isDestroyed()) {
            newWindow.destroy();
        }

        throw error;
    }
}
function openProxyWindow() {
    proxyWindow = openSingleton(proxyWindow, value => { proxyWindow = value; }, {
        width: 850, height: 680, minWidth: 650, minHeight: 540,
        title: 'SABBOLE Tatkal - Proxy Manager'
    }, 'proxy-manager.html');
}

function openPaymentWindow() {
    paymentWindow = openSingleton(paymentWindow, value => { paymentWindow = value; }, {
        width: 1000, height: 700, minWidth: 600, minHeight: 500,
        title: 'SABBOLE Tatkal - Payment Preferences'
    }, 'payment-manager.html');
}
function openSettingsWindow() {
    settingsWindow = openSingleton(settingsWindow, value => {
        settingsWindow = value;
    }, {
        width: 820,
        height: 760,
        minWidth: 600,
        minHeight: 600,
        title: 'SABBOLE Tatkal - Settings'
    }, 'settings-manager.html');
}
function openHistoryWindow() {
    historyWindow = openSingleton(historyWindow, value => {
        historyWindow = value;
    }, {
        width: 1100,
        height: 720,
        minWidth: 700,
        minHeight: 500,
        title: 'SABBOLE Tatkal - Booking History'
    }, 'history-manager.html');
}
ipcMain.handle('sabbole:open-id-manager', () => {

    closeManagerWindows();

    openIdWindow();

    return true;
});
ipcMain.handle('sabbole:open-new-ticket', (_event, ticketId, source) => {

    if (source === 'ticket-list') {
        // Ticket List ko khula rehne do
        closeManagerWindows({
            keepTicketList: true
        });
    } else {
        // Dashboard se khulne par sabhi manager windows close
        closeManagerWindows();
    }

    openNewTicketWindow(
        typeof ticketId === 'string' ? ticketId : null
    );

    return true;
});
ipcMain.handle('sabbole:open-ticket-list', () => {

    // Ticket List ko khula rehne do, baaki manager windows close karo
    closeManagerWindows({
        keepTicketList: true
    });

    openTicketListWindow();

    return true;
});
ipcMain.handle(
    'sabbole:open-irctc-booking',
    async (event, ticketId, proxyProfileId, irctcId, paymentId) => {

        if (typeof ticketId !== 'string' || !ticketId.trim()) {
            throw new Error('Invalid Ticket ID');
        }

        const pairEntry = [...ticketBookingWindows.entries()].find(
            ([id, entry]) =>
                entry.window &&
                !entry.window.isDestroyed() &&
                entry.window.webContents === event.sender
        );

        if (!pairEntry) {
            throw new Error('Pair Window not found.');
        }

        const [pairWindowId] = pairEntry;

        
        try {
            await openIrctcBookingWindow(
                ticketId,
                proxyProfileId,
                pairWindowId,
                irctcId,
                paymentId
            );

            return true;

        } catch (error) {
            console.error(
                '[SABBOLE BROWSER QUEUE] Launch failed:',
                error
            );

            releaseIrctcLaunchQueue(
                ticketId,
                pairWindowId,
                true
            );

            throw error;
        }

    }
);

ipcMain.handle('sabbole:open-ticket-booking', (event, ticketId) => {
    if (typeof ticketId !== 'string' || !ticketId.trim()) {
        throw new Error('Invalid Ticket ID');
    }

    const senderIsPairWindow = [...ticketBookingWindows.values()]
        .some(entry =>
            entry.window &&
            !entry.window.isDestroyed() &&
            entry.window.webContents === event.sender
        );

    const result = openTicketBookingWindow(
        ticketId,
        senderIsPairWindow ? event.sender : null
    );

    return Boolean(result);
});

ipcMain.handle('sabbole:close-ticket-booking', (event) => {

    const currentEntry = [...ticketBookingWindows.entries()]
        .find(([_id, entry]) =>
            entry.window &&
            !entry.window.isDestroyed() &&
            entry.window.webContents === event.sender
        );

    if (!currentEntry) {
        return false;
    }

    const [currentId, currentData] = currentEntry;
    const currentWindow = currentData.window;

    // PAIR 1 ?? ????? ???? Pair ??????? ??? ?? ??? ?????
    if (Number(currentData.pairNumber) === 1) {

        const otherPairsOpen = [...ticketBookingWindows.entries()]
            .some(([id, entry]) =>
                id !== currentId &&
                entry.ticketId === currentData.ticketId &&
                entry.window &&
                !entry.window.isDestroyed()
            );

        if (otherPairsOpen) {
            return false;
        }
    }

    currentWindow.close();
    return true;
});
ipcMain.handle('sabbole:cancel-booking', (event) => {

    const currentEntry = [...ticketBookingWindows.entries()]
        .find(([_id, entry]) =>
            entry.window &&
            !entry.window.isDestroyed() &&
            entry.window.webContents === event.sender
        );

    if (!currentEntry) {
        return false;
    }

    const [pairWindowId] = currentEntry;

    const session = chromeAutomationSessions.get(pairWindowId);
    if (session) session.cancelled = true;
    session?.stopObservers?.();
    session?.stopPassengerCountdown?.();

    currentEntry[1].passengerCountdownActive = false;
    currentEntry[1].window.webContents.send('sabbole:pair:irctc-status', 'BOOKING CANCELLED');

    // Close only this Pair's Chrome
    const chromeInfo = chromeBookingProcesses.get(pairWindowId);

    if (chromeInfo?.process && !chromeInfo.process.killed) {
        chromeInfo.process.kill();
    }

    // Close only this Pair's SABBOLE Browser
    const irctcWindow = irctcBookingWindows.get(pairWindowId);

    if (irctcWindow && !irctcWindow.isDestroyed()) {
        irctcWindow.close();
    }

    return true;
});
ipcMain.handle('sabbole:open-proxy-manager', () => {

    closeManagerWindows();

    openProxyWindow();

    return true;
});
ipcMain.handle('sabbole:open-payment-manager', () => {

    closeManagerWindows();

    openPaymentWindow();

    return true;
});
ipcMain.handle('sabbole:open-settings', () => {

    closeManagerWindows();

    openSettingsWindow();

    return true;
});
ipcMain.handle('sabbole:open-history', () => {

    closeManagerWindows();

    openHistoryWindow();

    return true;
});
ipcMain.handle('sabbole:ids:list', () => readProfiles().map(publicProfile));
ipcMain.handle('sabbole:history:list', () => {
    return readBookingHistory();
});
// ===============================
// PAIR IRCTC ID SELECTION
// ===============================

ipcMain.handle('sabbole:pair:set-id-selection', (event, selectedId) => {

    // ??? ???? ?? ?????? ??? Pair Window ?? ??? ??
    const currentEntry = [...ticketBookingWindows.values()].find(entry =>
        entry.window &&
        !entry.window.isDestroyed() &&
        entry.window.webContents === event.sender
    );

    if (!currentEntry) {
        return false;
    }

    // ???? ID ????? ?? ??????
    if (selectedId === '') {
        currentEntry.selectedIrctcId = '';
        return true;
    }

    // ?????? ?? ???? ??? ID ?????? ??? ????? ??
    const profileExists = readProfiles().some(profile =>
        profile.id === selectedId
    );

    if (!profileExists) {
        return false;
    }

    // ??? ???? ?? ????? Pair ??? ?? ID ???????? ?? ???? ?? ???
    const alreadyUsed = [...ticketBookingWindows.values()].some(entry =>
        entry !== currentEntry &&
        entry.window &&
        !entry.window.isDestroyed() &&
        entry.selectedIrctcId === selectedId
    );

    if (alreadyUsed) {
        return false;
    }

    // ID ???????? ??? ?? ?? Pair ?? ?? ???
    currentEntry.selectedIrctcId = selectedId;

    return true;
});
ipcMain.handle('sabbole:pair:set-quota-selection', async (event, quota) => {
    const allowedQuotas = ['GENERAL', 'TATKAL', 'PREMIUM TATKAL', 'LOWER BERTH/SR.CITIZEN', 'PERSON WITH DISABILITY', 'DUTY PASS'];
    if (!allowedQuotas.includes(quota)) return false;
    const pairEntry = [...ticketBookingWindows.entries()].find(([, entry]) => entry.window && !entry.window.isDestroyed() && entry.window.webContents === event.sender);
    if (!pairEntry) return false;
    const [pairWindowId, currentEntry] = pairEntry;
    currentEntry.selectedQuota = quota;
    const chromeSession = chromeAutomationSessions.get(pairWindowId);
    if (chromeSession?.bookingData?.ticket) {
        chromeSession.bookingData.ticket.quota = quota;
    }
    const irctcWindow = irctcBookingWindows.get(pairWindowId);
    if (irctcWindow && !irctcWindow.isDestroyed()) {
        irctcWindow.webContents.send('sabbole:irctc:update-quota', quota);
    }
    if (chromeSession?.page && !chromeSession.page.isClosed()) {
                try {
            const chromePage = chromeSession.page;
            const chromeMouseClick = createChromeMouseClick(chromePage);

            let result = await chromePage.evaluate(selectedQuota => {
                if (window.__SABBOLE_BOOKING_DATA__?.ticket) {
                    window.__SABBOLE_BOOKING_DATA__.ticket.quota = selectedQuota;
                }

                if (!location.href.includes('/nget/train-search')) {
                    return 'DATA_UPDATED';
                }

                if (!document.getElementById('journeyQuota')) {
                    return 'DATA_UPDATED';
                }

                return 'READY';
            }, quota);

            if (result === 'READY') {
                const triggerClicked = await chromeMouseClick(
                    '#journeyQuota .ui-dropdown-trigger, #journeyQuota .p-dropdown-trigger'
                );

                if (!triggerClicked) {
                    throw new Error('journeyQuota trigger mouse click failed.');
                }

                const target = String(quota)
                    .trim()
                    .toUpperCase()
                    .replace(/\s+/g, ' ');

                await chromePage.waitForFunction(target => {
                    return Array.from(
                        document.querySelectorAll('li[role="option"]')
                    ).some(option => {
                        if (!option.getClientRects().length) return false;

                        const value = (option.innerText || '')
                            .trim()
                            .toUpperCase()
                            .replace(/\s+/g, ' ');

                        return value.includes(target);
                    });
                }, { timeout: 5000 }, target);

                const optionClicked = await chromeMouseClick(
                    'li[role="option"]',
                    target,
                    'includes'
                );

                if (!optionClicked) {
                    throw new Error('journeyQuota option mouse click failed: ' + target);
                }

                result = 'DROPDOWN_UPDATED';
            }

            console.log('[SABBOLE PAIR] Chrome quota update:', pairWindowId, result);
        } catch (error) {
            console.error('[SABBOLE PAIR] Chrome quota update error:', error);
        }
    }
    return true;
});
ipcMain.handle('sabbole:pair:review-availability:continue', (event) => {
    const pairEntry = [...ticketBookingWindows.entries()].find(([, entry]) => entry.window && !entry.window.isDestroyed() && entry.window.webContents === event.sender);
    if (!pairEntry) throw new Error('Pair Window not found.');
    const [pairWindowId] = pairEntry;
    const session = chromeAutomationSessions.get(pairWindowId);
    if (session?.reviewAvailabilityApprovalPending !== true || typeof session.reviewAvailabilityApprovalResolver !== 'function') throw new Error('No pending Review availability approval.');
    const resolveApproval = session.reviewAvailabilityApprovalResolver;
    session.reviewAvailabilityApprovalResolver = null;
    session.reviewAvailabilityApprovalPending = false;
    resolveApproval(true);
    console.log('[SABBOLE] Review availability approval continued:', pairWindowId);
    return true;
});

ipcMain.handle('sabbole:pair:premium-fare-limit:continue', (event) => {
    const pairEntry = [...ticketBookingWindows.entries()].find(([, entry]) => entry.window && !entry.window.isDestroyed() && entry.window.webContents === event.sender);
    if (!pairEntry) throw new Error('Pair Window not found.');
    const [pairWindowId, owner] = pairEntry;
    if (owner.premiumFareApprovalPending !== true) throw new Error('No pending Premium Tatkal fare approval.');
    const chromeSession = chromeAutomationSessions.get(pairWindowId);
    if (chromeSession?.premiumFareApprovalPending === true && typeof chromeSession.premiumFareApprovalResolver === 'function') {
        const resolveApproval = chromeSession.premiumFareApprovalResolver;
        chromeSession.premiumFareApprovalResolver = null;
        chromeSession.premiumFareApprovalPending = false;
        owner.premiumFareApprovalPending = false;
        resolveApproval(true);
        console.log('[SABBOLE] Brave Premium fare approval continued:', pairWindowId);
        return true;
    }
    const irctcWindow = irctcBookingWindows.get(pairWindowId);
    if (!irctcWindow || irctcWindow.isDestroyed()) throw new Error('IRCTC booking window is not available.');
    irctcWindow.webContents.send('sabbole:irctc:premium-fare-limit-continue');
    owner.premiumFareApprovalPending = false;
    console.log('[SABBOLE] Premium fare approval continued:', pairWindowId);
    return true;
});

ipcMain.handle('sabbole:ids:add', (_event, input) => {
    if (!input || typeof input.username !== 'string' || !input.username.trim()) throw new Error('IRCTC User ID is required.');
    if (typeof input.password !== 'string' || !input.password) throw new Error('Password is required.');
    const profiles = readProfiles();
    const profile = {
        id: crypto.randomUUID(),
        label: String(input.label || '').trim().slice(0, 60),
        usernameEncrypted: encryptSecret(input.username.trim()),
        passwordEncrypted: encryptSecret(input.password),
        createdAt: new Date().toISOString()
    };
    profiles.push(profile);
    writeJson(idsFile(), profiles);
    return publicProfile(profile);
});

ipcMain.handle('sabbole:ids:update', (_event, input) => {
    if (!input || typeof input.id !== 'string') throw new Error('Invalid profile.');
    if (typeof input.username !== 'string' || !input.username.trim()) throw new Error('IRCTC User ID is required.');
    const profiles = readProfiles();
    const index = profiles.findIndex(item => item.id === input.id);
    if (index < 0) throw new Error('ID profile not found.');
    profiles[index].label = String(input.label || '').trim().slice(0, 60);
    profiles[index].usernameEncrypted = encryptSecret(input.username.trim());
    if (typeof input.password === 'string' && input.password.length > 0) {
        profiles[index].passwordEncrypted = encryptSecret(input.password);
    }
    profiles[index].updatedAt = new Date().toISOString();
    writeJson(idsFile(), profiles);
    return publicProfile(profiles[index]);
});

ipcMain.handle('sabbole:ids:delete', (_event, id) => {
    if (typeof id !== 'string') throw new Error('Invalid profile ID.');
    const profiles = readProfiles();
    const updated = profiles.filter(item => item.id !== id);
    if (updated.length === profiles.length) throw new Error('ID profile not found.');
    writeJson(idsFile(), updated);
    return true;
});

function readTickets() {
    const data = readJson(ticketsFile(), []);
    return Array.isArray(data) ? data : [];
}
function formatFare(value) {
    const amount = Number(String(value).replace(/[^\d.]/g, ''));
    return '? ' + amount.toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}
function cleanTicket(input) {
    if (!input || typeof input !== 'object') {
        throw new Error('Invalid ticket data.');
    }

    const required = [
        'trainNumber',
        'fromStation',
        'toStation',
        'journeyDate',
        'passengerName'
    ];

    for (const field of required) {
        if (typeof input[field] !== 'string' || !input[field].trim()) {
            throw new Error('Please fill all required fields.');
        }
    }

    const cleanText = (value, max = 100) =>
        String(value ?? '').trim().slice(0, max);

    const passengers = Array.isArray(input.passengers)
    ? input.passengers.slice(0, 6)
        .filter(p => p && String(p.name || '').trim())
        .map(p => ({
            name: cleanText(p.name, 100),
            age: cleanText(p.age, 3),
            gender: cleanText(p.gender, 20),
            berthPreference: cleanText(p.berthPreference, 30),
            foodChoice: cleanText(p.foodChoice, 30),
            halfTicket: Boolean(p.halfTicket)
        }))
    : [];

const infants = Array.isArray(input.infants)
    ? input.infants.slice(0, 2)
        .filter(p => p && String(p.name || '').trim())
        .map(p => ({
            name: cleanText(p.name, 100),
            age: cleanText(p.age, 10),
            gender: cleanText(p.gender, 20)
        }))
    : [];

    return {
        trainNumber: cleanText(input.trainNumber, 12),
        trainName: cleanText(input.trainName, 100),
        fromStation: cleanText(input.fromStation, 80),
        toStation: cleanText(input.toStation, 80),
        boardingStation: cleanText(input.boardingStation, 80),
        journeyDate: cleanText(input.journeyDate, 10),

        travelClass: cleanText(input.travelClass, 30),
        quota: cleanText(input.quota, 30),
        premiumTatkalMaxFare: String(input.premiumTatkalMaxFare ?? '').trim() !== '' && Number.isFinite(Number(input.premiumTatkalMaxFare)) && Number(input.premiumTatkalMaxFare) > 0 ? Number(input.premiumTatkalMaxFare) : '',

        generalBookingTime: cleanText(input.generalBookingTime, 20),
        acBookingTime: cleanText(input.acBookingTime, 20),
        sleeperBookingTime: cleanText(input.sleeperBookingTime, 20),

        passengerName: cleanText(input.passengerName, 100),
        passengerAge: cleanText(input.passengerAge, 3),
        passengerGender: cleanText(input.passengerGender, 20),
        noFood: Boolean(input.noFood),
        autoUpgradation: Boolean(input.autoUpgradation),
        racallowed: Boolean(input.racallowed),
        confirmberths: Boolean(input.confirmberths),

        passengers,
        infants,

        proxyProfileId: cleanText(input.proxyProfileId, 80),

        paymentPreference: cleanText(input.paymentPreference, 50),
        backupPaymentPreference: cleanText(input.backupPaymentPreference, 50),

        mobileNumber: cleanText(input.mobileNumber, 20),
        travelInsurance: cleanText(input.travelInsurance, 20),
        reservationChoice: cleanText(input.reservationChoice, 50),
        preferredCoach: cleanText(input.preferredCoach, 20)
    };
}

function requestErail(url, method = 'GET', body = null, timeoutMs = 15000, headers = {}) {
    return new Promise((resolve, reject) => {
        let finished = false;
        let timer;
        const finish = (error, result) => {
            if (finished) return;
            finished = true;
            clearTimeout(timer);
            if (error) reject(error); else resolve(result);
        };
        let request;
        try {
            request = net.request({ url, method });
            for (const [name, value] of Object.entries(headers)) request.setHeader(name, value);
            request.on('response', response => {
                let responseBody = '';
                response.on('data', chunk => { responseBody += chunk.toString(); });
                response.on('end', () => finish(null, { statusCode: response.statusCode, body: responseBody }));
                response.on('error', error => finish(error));
            });
            request.on('error', error => finish(error));
            timer = setTimeout(() => { request.abort(); finish(new Error('eRail request timed out.')); }, timeoutMs);
            if (body !== null) request.write(body);
            request.end();
        } catch (error) { finish(error); }
    });
}
ipcMain.handle('sabbole:train-search', async (event, data = {}) => {
    if (!ticketWindow || ticketWindow.isDestroyed() || event.sender !== ticketWindow.webContents) throw new Error('Unauthorized train search request.');
    const stationList = JSON.parse(fs.readFileSync(path.join(__dirname, "stations.json"), "utf8"));
    if (!Array.isArray(stationList)) throw new Error("Invalid station list.");
    const parseStation = value => {
        const code = String(value || "").trim().toUpperCase();
        if (!/^[A-Z0-9]{2,6}$/.test(code)) throw new Error("Enter a valid station code, e.g. PNBE.");
        const station = stationList.find(item => String(item.code || "").toUpperCase() === code);
        if (!station) throw new Error("Station code not found: " + code);
        return {
            name: String(station.name).trim(),
            code
        };
    };
    const source = parseStation(data.fromStation);
    const destination = parseStation(data.toStation);
    const journeyDate = String(data.journeyDate || '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(journeyDate)) throw new Error('Valid journey date is required.');
    const url = 'https://erail.in/rail/getTrains.aspx?Station_From=' + encodeURIComponent(source.code) + '&Station_To=' + encodeURIComponent(destination.code) + '&DataSource=0&Language=0&Cache=true';
    const response = await requestErail(url, 'GET', null, 15000, { 'User-Agent': 'Mozilla/5.0', 'Accept': 'text/plain,*/*' });
    if (response.statusCode < 200 || response.statusCode >= 300) throw new Error('Train search failed. HTTP ' + response.statusCode);
    return { success: true, data: response.body };
});
ipcMain.handle('sabbole:train-availability-cache', async (event, data = {}) => {
    if (!ticketWindow || ticketWindow.isDestroyed() || event.sender !== ticketWindow.webContents) throw new Error('Unauthorized availability request.');
    const train = String(data.trainNumber || '').trim();
    const from = String(data.fromStation || '').trim().toUpperCase();
    const to = String(data.toStation || '').trim().toUpperCase();
    const cls = String(data.classCode || '').trim().toUpperCase();
    const quota = String(data.quotaCode || '').trim().toUpperCase();
    const date = String(data.journeyDate || '').trim();
    if (!/^\d{1,5}$/.test(train)) throw new Error('Invalid train number.');
    if (!/^[A-Z0-9]{2,6}$/.test(from) || !/^[A-Z0-9]{2,6}$/.test(to) || from === to) throw new Error('Invalid station codes.');
    if (!['1A','2A','3A','CC','FC','SL','2S','3E','EA','EC','EV','VC','VS'].includes(cls)) throw new Error('Invalid class code.');
    if (!['GN','TQ','PT','LD','HP','DP'].includes(quota)) throw new Error('Invalid quota code.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Invalid journey date.');
    const [year, month, day] = date.split('-').map(Number);
    const checkDate = new Date(Date.UTC(year, month - 1, day));
    if (checkDate.getUTCFullYear() !== year || checkDate.getUTCMonth() !== month - 1 || checkDate.getUTCDate() !== day) throw new Error('Invalid journey date.');
    const dateKey = String(day).padStart(2, '0') + '-' + String(month).padStart(2, '0');
    const availabilityKey = [train, from, to, cls, quota, dateKey].join('_');
    const fareKey = availabilityKey + '_f';
    try {
        const response = await requestErail('https://s.erail.in/getvalue', 'POST', JSON.stringify({ Action: 'AVL_Data', Data: availabilityKey + '~' + fareKey + '~' }), 12000, { 'Accept': 'application/json', 'Content-Type': 'application/json' });
        if (response.statusCode < 200 || response.statusCode >= 300) throw new Error('eRail cache request failed. HTTP ' + response.statusCode);
        const payload = JSON.parse(response.body);
        if (!payload || typeof payload.data !== 'string') throw new Error('Invalid eRail cache response.');
        const records = Object.create(null);
        const rows = payload.data.split('~');
        for (let i = 1; i < rows.length; i++) { const parts = rows[i].split('^'); if (parts.length >= 2) records[parts[0]] = parts[1]; }
        const availability = records[availabilityKey] || '';
        const fareRaw = records[fareKey] || '';
        const fareParts = fareRaw.split('_');
        const fareAmount = fareParts.length > 8 ? Number(fareParts[8]) : NaN;
        return { success: true, source: 'eRail cache', freshness: 'unknown', availability: availability || 'NOT IN CACHE', fare: Number.isFinite(fareAmount) && fareAmount > 0 ? fareAmount : null };
    } catch (error) {
        throw new Error(error.message || 'eRail cache request failed.');
    }
});
ipcMain.handle('sabbole:tickets:list', () => {
    return readTickets().sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)));
});

ipcMain.handle('sabbole:tickets:get', (_event, id) => {
    const ticket = readTickets().find(item => item.id === id);
    if (!ticket) throw new Error('Ticket not found.');
    return ticket;
});

ipcMain.handle('sabbole:tickets:get-for-booking', (_event, id) => {
    const ticket = readTickets().find(item => item.id === id);
    if (!ticket) throw new Error('Ticket not found.');
    return { ...ticket, premiumTatkalMaxFare: ticket.premiumTatkalMaxFare !== '' && ticket.premiumTatkalMaxFare != null ? formatFare(ticket.premiumTatkalMaxFare) : '' };
});

ipcMain.handle('sabbole:open-chrome-booking', async (event, ticketId, proxyProfileId, irctcId, paymentId, browserType = 'chrome') => {
    if (typeof ticketId !== 'string' || !ticketId.trim()) {
        throw new Error('Invalid Ticket ID');
    }

    if (!['chrome', 'brave', 'edge'].includes(browserType)) {
        throw new Error('Invalid browser type.');
    }

    const ticket = readTickets().find(item => item.id === ticketId);

    if (!ticket) {
        throw new Error('Ticket not found.');
    }

    // ??? ???? ?? ????????? ??? Pair Window ?? ?? ??
    const pairEntry = [...ticketBookingWindows.entries()].find(
        ([id, entry]) =>
            entry.window &&
            !entry.window.isDestroyed() &&
            entry.window.webContents === event.sender
    );

    if (!pairEntry) {
        throw new Error('Pair Window not found.');
    }

    const [pairWindowId, pairData] = pairEntry;
    const pairNumber = pairData.pairNumber;
    // Pair ?? Ticket ?? Selected IRCTC Profile Verify ???
    if (pairData.ticketId !== ticketId) {
        throw new Error('Ticket does not belong to this Pair.');
    }

    const selectedIrctcProfile = readProfiles().find(
        profile => profile.id === irctcId
    );

    if (!selectedIrctcProfile) {
        throw new Error('Selected IRCTC profile not found.');
    }

    const selectedPayment = readPaymentMethods().find(
        payment => payment.id === paymentId
    );

    if (!selectedPayment) {
        throw new Error('Selected Payment Method not found.');
    }

    if (pairData.selectedIrctcId !== irctcId) {
        throw new Error('Selected IRCTC ID does not match this Pair.');
    }

    // Chrome ?? ??? ??? Booking Data Structure
    const bookingData = {
        ticket: { ...structuredClone(ticket), quota: pairData.selectedQuota || ticket.quota || 'GENERAL', premiumTatkalMaxFare: ticket.premiumTatkalMaxFare !== '' && ticket.premiumTatkalMaxFare != null ? formatFare(ticket.premiumTatkalMaxFare) : '' },
        irctcProfile: publicProfile(selectedIrctcProfile),
        paymentMethod: structuredClone(selectedPayment),
        pairNumber: pairData.pairNumber
    };

    console.log('[SABBOLE CHROME] Booking data prepared:', {
        ticketId,
        pairNumber,
        irctcProfile: !!bookingData.irctcProfile,
        paymentMethod: !!bookingData.paymentMethod
    });

    // ??? SABBOLE Browser ???? ?? ?? Chrome ???? ??????
    if (irctcBookingWindows.has(pairWindowId)) {
        throw new Error('?? Pair ?? SABBOLE Browser ???? ?? ???? ???');
    }

    if (chromeBookingProcesses.has(pairWindowId)) {
        throw new Error('?? Pair ?? Chrome ???? ?? ???? ???');
    }

    
    
    // =========================================
    // CHROME - INDEPENDENT PAIR LAUNCH
    // =========================================

    const currentPairOwner = ticketBookingWindows.get(pairWindowId);

    if (
        !currentPairOwner?.window ||
        currentPairOwner.window.isDestroyed()
    ) {
        throw new Error('Pair window is not available.');
    }

    if (chromeLaunchLocks.has(pairWindowId)) {
        throw new Error('Chrome launch is already in progress for this Pair.');
    }

    chromeLaunchLocks.add(pairWindowId);
    let ownsChromeLaunchLock = true;
    const releaseOwnedChromeLaunchLock = () => {
        if (!ownsChromeLaunchLock) return;
        chromeLaunchLocks.delete(pairWindowId);
        ownsChromeLaunchLock = false;
    };

    console.log(
        `[SABBOLE CHROME] Pair ${pairNumber} launching immediately.`
    );

    // ?? Ticket ?? Pair ?? ???? ?????? Chrome Profile
    const safeTicketId = ticketId.replace(/[^a-zA-Z0-9_-]/g, '_');

    const profileSessionId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const profilePath = path.join(
        app.getPath('userData'),
        `${browserType}-profiles`,
        `${safeTicketId}-pair-${pairNumber}-${profileSessionId}`,
    );
    // ticket + pair ke liye fixed folder
    // const profilePath = path.join(
    //     app.getPath('userData'),
    //     `${browserType}-profiles`,
    //     `ticket-${safeTicketId}-pair-${pairNumber}`
    // );
    try {
        fs.mkdirSync(profilePath, { recursive: true });
    } catch (error) {
        releaseOwnedChromeLaunchLock();
        releaseChromeLaunchQueue(ticketId, pairWindowId);
        throw error;
    }
    const debugPortFile = path.join(
        profilePath,
        'DevToolsActivePort'
    );

    try {
        fs.unlinkSync(debugPortFile);
        console.log('[SABBOLE CHROME] Old Debugging Port file removed.');
    } catch (error) {
        if (error.code !== 'ENOENT') {
            releaseOwnedChromeLaunchLock();
            releaseChromeLaunchQueue(ticketId, pairWindowId);
            throw error;
        }
    }
    const chromePath = ({ chrome: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', brave: 'C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe', edge: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe' })[browserType];
    if (!fs.existsSync(chromePath)) {
        releaseOwnedChromeLaunchLock();
        releaseChromeLaunchQueue(ticketId, pairWindowId);
        throw new Error(browserType.toUpperCase() + ' browser not found at: ' + chromePath);
    }

    let localProxy;

    try {
        localProxy = await createChromeLocalProxy(proxyProfileId);
    } catch (error) {
        releaseOwnedChromeLaunchLock();
        releaseChromeLaunchQueue(ticketId, pairWindowId);
        throw error;
    }
    let args;
    try {
    const { screen } = require('electron');
    const workArea = screen.getPrimaryDisplay().workArea;

    const slotIndex = acquireIrctcWindowSlot(pairWindowId);
    const chromeWindowWidth = Math.floor(workArea.width / 3);
    const chromeWindowHeight = Math.floor(workArea.height / 2);
    const chromeWindowX = workArea.x + ((slotIndex % 3) * chromeWindowWidth);
    const chromeWindowY = workArea.y + (Math.floor(slotIndex / 3) * chromeWindowHeight);
    // args = [
    //     `--user-data-dir=${profilePath}`,
    //     `--window-position=${chromeWindowX},${chromeWindowY}`,
    //     `--window-size=${chromeWindowWidth},${chromeWindowHeight}`,
    //     '--no-first-run',
    //     '--no-default-browser-check',
    //     '--remote-debugging-port=0',
    //     '--new-window',
    //     // '--headless=new',
    //     // '--headless=old',
    //     // ===== SABBOLE STEALTH FLAGS =====
    //     '--disable-blink-features=AutomationControlle
    //     '--disable-infobars',
    //     '--disable-features=IsolateOrigins,site-per-process,TranslateUI',
    //     '--ignore-certificate-errors',
    //     '--disable-popup-blocking',
    //     '--mute-audio'
    // ];
    args = [
        `--user-data-dir=${profilePath}`,
        `--window-position=${chromeWindowX},${chromeWindowY}`,
        `--window-size=${chromeWindowWidth},${chromeWindowHeight}`,
        '--no-first-run',
        '--no-default-browser-check',
        '--remote-debugging-port=0',
        '--new-window',
        '--headless=new',
        // '--headless=old',

        // ===== STEALTH =====
        '--disable-blink-features=AutomationControlled',
        '--disable-infobars',
        '--disable-features=IsolateOrigins,site-per-process,TranslateUI',

        // ===== CERTIFICATE / SSL =====
        '--ignore-certificate-errors',
        '--ignore-certificate-errors-spki-list',
        '--allow-insecure-localhost',

        // ===== STABILITY / PERFORMANCE =====
        '--disable-popup-blocking',
        '--disable-translate',
        '--disable-background-networking',
        '--disable-sync',
        '--disable-default-apps',
        '--mute-audio',
        '--no-service-autorun',
        '--password-store=basic',

        // Optional (kabhi-kabhi help karta hai)
        // '--disable-web-security',          // risky, sirf test ke liye
        // '--disable-features=VizDisplayCompositor',
        // '--disable-gpu',                  // agar GPU related issue ho
    ];
    if (localProxy.proxyUrl) {
        args.unshift(`--proxy-server=${localProxy.proxyUrl}`);
    } else {
        args.unshift('--no-proxy-server');
    }

    } catch (error) {
        console.error('[SABBOLE CHROME] Pre-spawn setup failed:', error);
        irctcWindowSlots.delete(pairWindowId);
        releaseOwnedChromeLaunchLock();
        releaseChromeLaunchQueue(ticketId, pairWindowId);
        try {
            await localProxy.close();
        } catch (proxyError) {
            console.error('Proxy close error:', proxyError);
        }
        throw error;
    }

    let child;

    try {
        console.log('[SABBOLE CHROME] Launch Arguments:', args);
        child = spawn(chromePath, args, {
            windowsHide: false,
            stdio: 'ignore'
        });

        const processInfo = {
            process: child,
            closeProxy: localProxy.close
        };

        chromeBookingProcesses.set(pairWindowId, processInfo);
        releaseOwnedChromeLaunchLock();

        child.on('exit', async () => {
        chromeBookingProcesses.delete(pairWindowId);
        irctcWindowSlots.delete(pairWindowId);
        releaseOwnedChromeLaunchLock();
        releaseChromeLaunchQueue(ticketId, pairWindowId);
        // Puppeteer Session ??? ???
        const session = chromeAutomationSessions.get(pairWindowId);

        if (session) {
            try {
                session.browser.disconnect();
            } catch (error) {
                console.error('[SABBOLE CHROME] Disconnect error:', error);
            }

            chromeAutomationSessions.delete(pairWindowId);
        }

        try {
            await localProxy.close();
        } catch (error) {
            console.error('Proxy close error:', error);
        }

        const owner = ticketBookingWindows.get(pairWindowId);

        if (owner?.window && !owner.window.isDestroyed()) {
            owner.window.webContents.send('sabbole:booking-window:closed');
            owner.window.webContents.send(
                'sabbole:pair:irctc-status',
                'BOOKING BROWSER CLOSED!'
            );
        }
    });
        child.on('error', async error => {
            console.error('Chrome launch error:', error);

            chromeBookingProcesses.delete(pairWindowId);
        irctcWindowSlots.delete(pairWindowId);
            releaseOwnedChromeLaunchLock();
            releaseChromeLaunchQueue(ticketId, pairWindowId);
            try {
                await localProxy.close();
            } catch (proxyError) {
                console.error('Proxy close error:', proxyError);
            }

            const owner = ticketBookingWindows.get(pairWindowId);

            if (owner?.window && !owner.window.isDestroyed()) {
                owner.window.webContents.send(
                    'sabbole:booking-window:closed'
                );
            }
        });

        await new Promise((resolve, reject) => {
            child.once('spawn', resolve);
            child.once('error', reject);
        });

        // Chrome ke upar Pair Window ko hamesha visible rakho
        const pairOwner = ticketBookingWindows.get(pairWindowId);

        if (
            pairOwner?.window &&
            !pairOwner.window.isDestroyed()
        ) {
            pairOwner.window.setAlwaysOnTop(true, 'screen-saver');
            pairOwner.window.showInactive();
        }
        // Chrome Debugging Port ??????? ???
        const debugPort = await waitForChromeDebugPort(profilePath);

        console.log('[SABBOLE CHROME] Debugging Port:', debugPort);
        const debugFile = path.join(profilePath, 'DevToolsActivePort');

        try {
            const debugContent = await fs.promises.readFile(
                debugFile,
                'utf8'
            );

            console.log('[SABBOLE CHROME] DevToolsActivePort:', debugContent);
        } catch (error) {
            console.error('[SABBOLE CHROME] Debug file error:', error);
        }
        // Puppeteer ?? ??? Pair ?? Chrome ?? Connect ???
        const browser = await puppeteer.connect({
            browserURL: `http://127.0.0.1:${debugPort}`, 
            defaultViewport: null
        });
        const pageUserAgent = await browser.userAgent();

        const normalUserAgent = pageUserAgent.replace(
            'HeadlessChrome/',
            'Chrome/'
        );
        
        console.log('[SABBOLE CHROME] Original User-Agent:', pageUserAgent);
        console.log('[SABBOLE CHROME] Normal User-Agent:', normalUserAgent);
        // Chrome ?? IRCTC Tab ??????? ???
        let pages = await browser.pages();

        let page = pages.find(p =>
            p.url().includes('irctc.co.in')
        );

        if (!page) {
            page = pages.find(p => p.url() === 'about:blank') || pages[0];
        }

        if (!page) {
            page = await browser.newPage();
        }
        // await page.setUserAgent(normalUserAgent);   // HeadlessChrome hatao
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36');
        // await page.setViewport({ // realistic size
        //     width: 1366,
        //     height: 768,
        //     deviceScaleFactor: 1
        // });
        if (pairOwner?.window && !pairOwner.window.isDestroyed()) {
            pairOwner.window.webContents.send('sabbole:pair:irctc-status', 'BOOKING BROWSER READY');
        }

        console.log(
            '[SABBOLE PAGE USER-AGENT]',
            await page.evaluate(() => navigator.userAgent)
        );
        let chromeBookingInitPaymentStarted = false;
        let chromeBookingInitPaymentResponseStatus = null;
        let chromeBookingInitPaymentResponseResolver = null;
        let chromeBookingInitPaymentActiveRequest = null;

        page.on('response', response => {
            if (
                response.url().includes('/eticketing/protected/mapps1/bookingInitPayment/') &&
                response.request() === chromeBookingInitPaymentActiveRequest
            ) {
                chromeBookingInitPaymentResponseStatus = response.status();
                console.log('[SABBOLE CHROME PAYMENT] bookingInitPayment response:', response.status());

                if (chromeBookingInitPaymentResponseResolver) {
                    chromeBookingInitPaymentResponseResolver(response.status());
                    chromeBookingInitPaymentResponseResolver = null;
                }

                chromeBookingInitPaymentActiveRequest = null;
            }
        });

        page.on('request', request => {
            if (request.url().includes('/eticketing/protected/mapps1/bookingInitPayment/')) {
                chromeBookingInitPaymentStarted = true;

                if (chromeBookingInitPaymentResponseResolver && !chromeBookingInitPaymentActiveRequest) {
                    chromeBookingInitPaymentActiveRequest = request;
                }

                console.log('[SABBOLE CHROME PAYMENT] bookingInitPayment request started.');
            }
        });

        console.log('[SABBOLE NETWORK] Listeners Attached.');
        page.on('requestfailed', request => {
            console.log('[SABBOLE NETWORK FAILED]', {
                url: request.url(),
                method: request.method(),
                resourceType: request.resourceType(),
                error: request.failure()?.errorText
            });

            if (
                request.url().includes('/eticketing/protected/mapps1/bookingInitPayment/') &&
                request === chromeBookingInitPaymentActiveRequest &&
                chromeBookingInitPaymentResponseResolver
            ) {
                chromeBookingInitPaymentResponseStatus = -1;
                console.error('[SABBOLE CHROME PAYMENT] bookingInitPayment request failed:', request.failure()?.errorText);
                chromeBookingInitPaymentResponseResolver(-1);
                chromeBookingInitPaymentResponseResolver = null;
                chromeBookingInitPaymentActiveRequest = null;
            }
        });

        page.on('response', response => {
            if (
                response.url().includes('irctc.co.in') &&
                response.status() >= 400
            ) {
                const request = response.request();

                console.log('[SABBOLE NETWORK ERROR]', {
                    url: response.url(),
                    method: request.method(),
                    resourceType: request.resourceType(),
                    status: response.status(),
                    contentType: response.headers()['content-type'] || '',
                    location: response.headers()['location'] || ''
                });
                if (/*response.url().includes('/eticketing/protected/mapps1/allLapAvlFareEnq/Y') && */response.status() === 510 && page.url().includes('/nget/booking/psgninput')) {
                    sendChromePairStatus('HIGH LOAD...');
                    page.evaluate(() => {
                        if (typeof window.__sabboleChromePassengerHighLoadRetry === 'function') {
                            return window.__sabboleChromePassengerHighLoadRetry();
                        }
                        return false;
                    }).catch(error => console.error('[SABBOLE CHROME] HIGH LOAD retry dispatch failed:', error));
                }
                if (response.url().includes('/eticketing/protected/mapps1/allLapAvlFareEnq/Y') && response.status() === 403) {
                    sendChromePairStatus('BOOKING FAILED!');
                    response.text().then(body => {
                        const safeText = body
                            .replace(/<script[\s\S]*?<\/script>/gi, ' ')
                            .replace(/<style[\s\S]*?<\/style>/gi, ' ')
                            .replace(/<[^>]*>/g, ' ')
                            .replace(/\s+/g, ' ')
                            .trim()
                            .slice(0, 500);

                        console.error(
                            '[SABBOLE IRCTC RESPONSE MESSAGE]',
                            safeText || 'No readable error message'
                        );
                    }).catch(error => {
                        console.error(
                            '[SABBOLE IRCTC 403 READ ERROR]',
                            error.message
                        );
                    });
                }
                if (response.url().includes('/eticketing/protected/mapps1/bookingInitPayment/') && response.status() === 510) {
                    sendChromePairStatus('HIGH LOAD...');
                    response.text().then(body => {
                        const safeText = body
                            .replace(/<script[\s\S]*?<\/script>/gi, ' ')
                            .replace(/<style[\s\S]*?<\/style>/gi, ' ')
                            .replace(/<[^>]*>/g, ' ')
                            .replace(/\s+/g, ' ')
                            .trim()
                            .slice(0, 500);

                        console.error(
                            '[SABBOLE IRCTC RESPONSE MESSAGE]',
                            safeText || 'No readable error message'
                        );
                    }).catch(error => {
                        console.error(
                            '[SABBOLE IRCTC 403 READ ERROR]',
                            error.message
                        );
                    });
                }
            }
        });
        // ??? ???? page ???? ?? ?? IRCTC ????
        if (!page.url().includes('irctc.co.in')) {

            console.log(
                '[SABBOLE CHROME] Opening IRCTC on selected page...'
            );
            // Native Chrome User-Agent: no override
            await page.setExtraHTTPHeaders({
                'Accept-Language': 'en-US,en;q=0.9'
            });
            await page.goto('https://www.irctc.co.in/nget/train-search', {
                waitUntil: 'domcontentloaded',
                timeout: 120000
            });
        }

        console.log(
            '[SABBOLE CHROME] Selected Chrome Page:',
            page.url()
        );
        const installChromeVisibilityHelper = () => {
            window.__sabboleEnsureVisible = async (element) => {
                if (!element || !element.isConnected) return false;

                const isVisibleAndAccessible = () => {
                    let node = element;

                    while (node && node.nodeType === 1) {
                        const style = getComputedStyle(node);

                        if (
                            style.display === 'none' ||
                            style.visibility === 'hidden' ||
                            Number(style.opacity) <= 0
                        ) return false;

                        node = node.parentElement;
                    }

                    const rect = element.getBoundingClientRect();

                    if (
                        rect.width <= 0 ||
                        rect.height <= 0 ||
                        rect.bottom <= 0 ||
                        rect.right <= 0 ||
                        rect.top >= window.innerHeight ||
                        rect.left >= window.innerWidth
                    ) return false;

                    return true;
                };

                if (!isVisibleAndAccessible()) {
                    element.scrollIntoView({
                        behavior: 'instant',
                        block: 'center',
                        inline: 'center'
                    });

                }

                await new Promise(resolve =>
                    requestAnimationFrame(() =>
                        requestAnimationFrame(resolve)
                    )
                );

                return isVisibleAndAccessible();
            };
        };







        // =========================================
        // SABBOLE STEALTH INJECTION
        // =========================================
        // await page.evaluateOnNewDocument(() => {
        //     // 1. webdriver flag hide
        //     Object.defineProperty(navigator, 'webdriver', {
        //         get: () => false,
        //     });

        //     // 2. plugins
        //     Object.defineProperty(navigator, 'plugins', {
        //         get: () => [{ name: 'Chrome PDF Viewer' }],
        //     });

        //     // 3. languages
        //     Object.defineProperty(navigator, 'languages', {
        //         get: () => ['en-US', 'en'],
        //     });

        //     // 4. CDC leftovers remove (common detection)
        //     delete window.cdc_adoQpoasnfa76pfcZLmcfl_Array;
        //     delete window.cdc_adoQpoasnfa76pfcZLmcfl_Promise;
        //     delete window.cdc_adoQpoasnfa76pfcZLmcfl_Symbol;
        // });

        // // Mutation Listener (tumhare original Java code jaisa)
        // await page.evaluateOnNewDocument(() => {
        //     (function () {
        //         const observer = new MutationObserver((mutations) => {
        //             for (const mutation of mutations) {
        //                 if (mutation.type === 'attributes') {
        //                     if (mutation.attributeName === 'data-__webdriver_id') continue;
        //                     let id = mutation.target.dataset.__webdriver_id;
        //                     if (!id) {
        //                         id = Math.random().toString(36).substring(2) + Date.now().toString(36);
        //                         mutation.target.dataset.__webdriver_id = id;
        //                     }
        //                     const json = JSON.stringify({
        //                         target: id,
        //                         name: mutation.attributeName,
        //                         value: mutation.target.getAttribute(mutation.attributeName),
        //                         oldValue: mutation.oldValue,
        //                     });
        //                     if (window.__webdriver_attribute) {
        //                         window.__webdriver_attribute(json);
        //                     } else {
        //                         // console.log('Attribute change:', json); // debug ke liye
        //                     }
        //                 }
        //             }
        //         });
        //         observer.observe(document, {
        //             attributes: true,
        //             attributeOldValue: true,
        //             characterData: true,
        //             characterDataOldValue: true,
        //             childList: true,
        //             subtree: true,
        //         });
        //         console.log('%c[SABBOLE] Mutation Listener + Stealth Active', 'color: lime; font-size: 13px');
        //     })();
        // });

        // // Current page pe bhi turant apply karo (kyunki evaluateOnNewDocument sirf future documents pe lagta hai)
        // await page.evaluate(() => {
        //     Object.defineProperty(navigator, 'webdriver', {
        //         get: () => false,
        //     });
        //     Object.defineProperty(navigator, 'plugins', {
        //         get: () => [{ name: 'Chrome PDF Viewer' }],
        //     });
        //     Object.defineProperty(navigator, 'languages', {
        //         get: () => ['en-US', 'en'],
        //     });
        //     delete window.cdc_adoQpoasnfa76pfcZLmcfl_Array;
        //     delete window.cdc_adoQpoasnfa76pfcZLmcfl_Promise;
        //     delete window.cdc_adoQpoasnfa76pfcZLmcfl_Symbol;
        // });

            // HARD SCRIPT
        await page.evaluateOnNewDocument(() => {
            // ======================
            // 1. Webdriver & Automation Flags
            // ======================
            Object.defineProperty(navigator, 'webdriver', {
                get: () => undefined,          // false se better undefined
            });

            // Chrome automation indicators
            delete window.cdc_adoQpoasnfa76pfcZLmcfl_Array;
            delete window.cdc_adoQpoasnfa76pfcZLmcfl_Promise;
            delete window.cdc_adoQpoasnfa76pfcZLmcfl_Symbol;
            delete window.cdc_adoQpoasnfa76pfcZLmcfl_Object;
            delete window.cdc_adoQpoasnfa76pfcZLmcfl_Proxy;

            // ======================
            // 2. Plugins (realistic)
            // ======================
            Object.defineProperty(navigator, 'plugins', {
                get: () => {
                    const plugins = [
                        { name: 'Chrome PDF Viewer', filename: 'internal-pdf-viewer', description: 'Portable Document Format' },
                        { name: 'Chromium PDF Viewer', filename: 'internal-pdf-viewer', description: 'Portable Document Format' },
                        { name: 'Microsoft Edge PDF Viewer', filename: 'internal-pdf-viewer', description: 'Portable Document Format' },
                        { name: 'WebKit built-in PDF', filename: 'internal-pdf-viewer', description: 'Portable Document Format' },
                    ];
                    plugins.item = (index) => plugins[index] || null;
                    plugins.namedItem = (name) => plugins.find(p => p.name === name) || null;
                    plugins.refresh = () => {};
                    return plugins;
                },
            });

            // ======================
            // 3. Languages & Platform
            // ======================
            Object.defineProperty(navigator, 'languages', {
                get: () => ['en-US', 'en'],
            });
            Object.defineProperty(navigator, 'language', {
                get: () => 'en-US',
            });

            // ======================
            // 4. Hardware & Device Info
            // ======================
            Object.defineProperty(navigator, 'hardwareConcurrency', {
                get: () => 8,                   // common value
            });
            Object.defineProperty(navigator, 'deviceMemory', {
                get: () => 8,
            });
            Object.defineProperty(navigator, 'platform', {
                get: () => 'Win32',
            });

            // ======================
            // 5. Chrome Runtime (important)
            // ======================
            window.chrome = {
                runtime: {},
                // kuch sites isko check karti hain
            };

            // ======================
            // 6. Permissions API
            // ======================
            const originalQuery = window.navigator.permissions.query;
            window.navigator.permissions.query = (parameters) => (
                parameters.name === 'notifications'
                    ? Promise.resolve({ state: Notification.permission })
                    : originalQuery(parameters)
            );

            // ======================
            // 7. WebGL Vendor Spoof
            // ======================
            const getParameter = WebGLRenderingContext.prototype.getParameter;
            WebGLRenderingContext.prototype.getParameter = function (parameter) {
                // UNMASKED_VENDOR_WEBGL
                if (parameter === 37445) {
                    return 'Intel Inc.';
                }
                // UNMASKED_RENDERER_WEBGL
                if (parameter === 37446) {
                    return 'Intel Iris OpenGL Engine';
                }
                return getParameter.call(this, parameter);
            };

            // ======================
            // 8. Canvas Fingerprint Noise (light)
            // ======================
            const toDataURL = HTMLCanvasElement.prototype.toDataURL;
            HTMLCanvasElement.prototype.toDataURL = function () {
                const context = this.getContext('2d');
                if (context) {
                    const imageData = context.getImageData(0, 0, this.width, this.height);
                    for (let i = 0; i < imageData.data.length; i += 100) {  // light noise
                        imageData.data[i] = imageData.data[i] ^ 1;
                    }
                    context.putImageData(imageData, 0, 0);
                }
                return toDataURL.apply(this, arguments);
            };

            // ======================
            // 9. Mutation Observer (improved)
            // ======================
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

                console.log('%c[SABBOLE] Strong Stealth + Mutation Listener Active', 'color: lime; font-size: 13px');
            })();
        });

        // Current page pe bhi apply karo
        await page.evaluate(() => {
            Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
            delete window.cdc_adoQpoasnfa76pfcZLmcfl_Array;
            delete window.cdc_adoQpoasnfa76pfcZLmcfl_Promise;
            delete window.cdc_adoQpoasnfa76pfcZLmcfl_Symbol;
        });


        // =========================================
        // SABBOLE STEALTH INJECTION
        // =========================================
        // await page.evaluateOnNewDocument(() => {
        //     // 1. webdriver
        //     Object.defineProperty(navigator, 'webdriver', {
        //         get: () => undefined,
        //         configurable: true
        //     });

        //     // 2. automation leftovers
        //     const automationKeys = [
        //         '__webdriver', 'webdriver', '__webdriver_evaluate', '__webdriver_script',
        //         '__webdriver_unwrapped', 'callPhantom', '_phantom', '__nightmare',
        //         '_selenium', 'domAutomation', 'domAutomationController',
        //         'cdc_adoQpoasnfa76pfcZLmcfl_Array',
        //         'cdc_adoQpoasnfa76pfcZLmcfl_Promise',
        //         'cdc_adoQpoasnfa76pfcZLmcfl_Symbol'
        //     ];
        //     automationKeys.forEach(key => {
        //         try { delete window[key]; } catch (e) {}
        //         try { delete navigator[key]; } catch (e) {}
        //     });

        //     // 3. plugins
        //     Object.defineProperty(navigator, 'plugins', {
        //         get: () => {
        //             const plugins = [
        //                 { name: 'Chrome PDF Plugin', filename: 'internal-pdf-viewer', description: 'Portable Document Format' },
        //                 { name: 'Chrome PDF Viewer', filename: 'mhjfbmdgcfjbbpaeojofohoefgiehjai', description: '' },
        //                 { name: 'Native Client', filename: 'internal-nacl-plugin', description: '' }
        //             ];
        //             plugins.item = (i) => plugins[i] || null;
        //             plugins.namedItem = (name) => plugins.find(p => p.name === name) || null;
        //             plugins.refresh = () => {};
        //             return plugins;
        //         },
        //         configurable: true
        //     });

        //     // 4. languages
        //     Object.defineProperty(navigator, 'languages', {
        //         get: () => ['en-US', 'en'],
        //         configurable: true
        //     });

        //     // 5. deviceMemory
        //     Object.defineProperty(navigator, 'deviceMemory', {
        //         get: () => 8,
        //         configurable: true
        //     });

        //     // 6. WebGL spoof
        //     try {
        //         const getParameter = WebGLRenderingContext.prototype.getParameter;
        //         WebGLRenderingContext.prototype.getParameter = function (parameter) {
        //             if (parameter === 37445) return 'Google Inc. (Intel)';
        //             if (parameter === 37446) return 'ANGLE (Intel, Intel(R) HD Graphics 5500 (0x00001616) Direct3D11 vs_5_0 ps_5_0, D3D11)';
        //             return getParameter.call(this, parameter);
        //         };
        //     } catch (e) {}
        // });
        // // // Current page pe bhi turant applytry {
        // try {
        //     await page.evaluateOnNewDocument(() => {
        //         Object.defineProperty(navigator, 'webdriver', {
        //             get: () => undefined,
        //             configurable: true
        //         });
        //     });
        // } catch (err) {
        //     console.error('[SABBOLE STEALTH] Injection failed:', err.message);
        // }


        // =========================================
        // SABBOLE CLICK HEAT VISUALIZER
        // =========================================
        const installChromeHeatVisualizer = () => {
            const PANEL_Z = 2147483646;   // bahut high z-index

            window.drawHeat = function(x, y) {
                if (!x || !y) return;

                // Red heat dot
                const dot = document.createElement("div");
                dot.style.position = "fixed";
                dot.style.left = (x - 6) + "px";
                dot.style.top = (y - 6) + "px";
                dot.style.width = "12px";
                dot.style.height = "12px";
                dot.style.borderRadius = "50%";
                dot.style.pointerEvents = "none";
                dot.style.zIndex = PANEL_Z - 2;
                dot.style.background = "rgb(255, 0, 0)";
                dot.style.boxShadow = "0 0 14px rgba(255, 0, 0, 0.5)";
                document.body.appendChild(dot);

                dot.animate([{ opacity: 1 }, { opacity: 0 }], {
                    duration: 100,
                    easing: "ease-out"
                });
                setTimeout(() => dot.remove(), 100);

                // Fake mouse cursor
                const cursor = document.createElement("div");
                cursor.style.position = "fixed";
                cursor.style.left = x + "px";
                cursor.style.top = y + "px";
                cursor.style.width = "24px";
                cursor.style.height = "32px";
                cursor.style.pointerEvents = "none";
                cursor.style.zIndex = PANEL_Z - 1;
                cursor.style.clipPath = "polygon(0 0, 0 27px, 7px 20px, 12px 31px, 17px 29px, 12px 18px, 23px 18px)";
                cursor.style.background = "#f2f2f2";
                cursor.style.filter = "drop-shadow(0 0 1px #000) drop-shadow(0 0 3px rgba(255,0,0,0.95)) drop-shadow(0 0 7px rgba(255,0,0,0.55))";
                cursor.style.transformOrigin = "0 0";
                cursor.style.transform = "scale(1)";
                document.body.appendChild(cursor);

                cursor.animate([
                    { opacity: 1, transform: "scale(1)" },
                    { opacity: 1, transform: "scale(0.75)" },
                    { opacity: 0, transform: "scale(1)" }
                ], { duration: 100, easing: "ease-out" });

                setTimeout(() => cursor.remove(), 100);
            };
        };
        await page.evaluateOnNewDocument(installChromeHeatVisualizer);
        await page.evaluate(installChromeHeatVisualizer);

        await page.evaluateOnNewDocument(installChromeVisibilityHelper);
        await page.evaluate(installChromeVisibilityHelper);
            // Chrome Page ??? Booking Data ?????? ????
            await page.evaluateOnNewDocument(data => {
                window.__SABBOLE_BOOKING_DATA__ = data;
            }, bookingData);

            await page.evaluate(data => {
                window.__SABBOLE_BOOKING_DATA__ = data;
            }, bookingData);

            console.log('[SABBOLE CHROME] Booking data injected.');
        // Pair Window ??? Live Status ????? ?? Function
        const sendChromePairStatus = message => {
            if (chromeAutomationSessions.get(pairWindowId)?.cancelled && message !== 'BOOKING CANCELLED') return;
            const owner = ticketBookingWindows.get(pairWindowId);
            if (!owner?.window || owner.window.isDestroyed()) return;

            const isPassengerCountdown = /^\d+s - SUBMITTING\.\.\.$/.test(message);

            if (
                owner.passengerCountdownActive &&
                !isPassengerCountdown &&
                message !== 'PLEASE WAIT...' &&
                message !== 'NO SEAT AVAILABLE' &&
                message !== 'HIGH LOAD...'
            ) return;

            if (message.startsWith('45s - SUBMITTING')) {
                owner.passengerCountdownActive = true;
            }

            if (message === 'PLEASE WAIT...') {
                owner.passengerCountdownActive = false;
            }

            owner.window.webContents.send(
                'sabbole:pair:irctc-status',
                message
            );
        };

        // Chrome Live Booking Data Helper
        let chromeHistoryStarted = false;
        let chromePaymentVerificationStarted = false;

        const sendChromeLiveData = details => {
            const owner = ticketBookingWindows.get(pairWindowId);

            if (
                !owner?.window ||
                owner.window.isDestroyed() ||
                owner.ticketId !== ticketId ||
                !details ||
                typeof details !== 'object'
            ) {
                return;
            }

            if (
                details.source === 'payment' &&
                typeof details.totalFare === 'string' &&
                details.totalFare.trim()
            ) {
                const history = readBookingHistory();
                const record = history.find(
                    item => item.pairWindowId === pairWindowId
                );

                if (record && record.status !== 'SUCCESS') {
                    record.fare = details.totalFare.trim();
                    record.updatedAt = new Date().toISOString();
                    saveBookingHistory(history);
                }
            }

            owner.window.webContents.send(
                'sabbole:pair:live-data',
                details
            );
        };
        // Chrome QR Code Detection and Pair Sync
        let chromeQrVisible = false;
        let lastChromeQrDataUrl = '';
        let chromeQrWatcherBusy = false;

        const hideChromeQr = () => {
            if (!chromeQrVisible) return;

            chromeQrVisible = false;
            lastChromeQrDataUrl = '';

            const owner = ticketBookingWindows.get(pairWindowId);

            if (owner?.window && !owner.window.isDestroyed() && owner.ticketId === ticketId) {
                owner.window.webContents.send(
                    'sabbole:pair:qr-code-hidden',
                    { ticketId, pairNumber: owner.pairNumber }
                );
            }

            updateBookingHistoryPayment(
                pairWindowId,
                'PAYMENT VERIFYING',
                false
            );

            sendChromePairStatus('PAYMENT VERIFYING...');
        };

        const chromeQrWatcherTimer = setInterval(async () => {
            if (chromeQrWatcherBusy) return;

            if (page.isClosed()) {
                hideChromeQr();
                clearInterval(chromeQrWatcherTimer);
                return;
            }

            chromeQrWatcherBusy = true;

            try {
                const currentUrl = page.url();
                const isIrctcPayment = currentUrl.includes('/nget/payment/bkgPaymentOptions');
                const isPaytmGateway = currentUrl.includes('secure.paytmpayments.com/oltp-web/processTransaction');

                if (!isIrctcPayment && !isPaytmGateway) {
                    hideChromeQr();
                    return;
                }

                const qrDataUrl = await page.evaluate(() => {
                    const irctcQr = document.querySelector('#ptm-qr img[data-key="qr-code"]');
                    if (irctcQr && irctcQr.getAttribute('src') && irctcQr.complete && irctcQr.naturalWidth > 0) {
                        return irctcQr.getAttribute('src');
                    }

                    const paytmQrImages = Array.from(document.images).filter(img => {
                        const src = img.getAttribute('src') || '';
                        return /^data:image\/(png|jpeg|webp);base64,/i.test(src) && img.complete && img.naturalWidth >= 150 && img.naturalHeight >= 150 && Math.abs(img.naturalWidth - img.naturalHeight) <= 20;
                    }).sort((a, b) => (b.naturalWidth * b.naturalHeight) - (a.naturalWidth * a.naturalHeight));

                    return paytmQrImages[0]?.getAttribute('src') || '';
                });

                if (!qrDataUrl) {
                    hideChromeQr();
                    return;
                }

                if (
                    !/^data:image\/(png|jpeg|webp);base64,/i.test(qrDataUrl) ||
                    qrDataUrl.length > 4 * 1024 * 1024
                ) return;

                if (qrDataUrl === lastChromeQrDataUrl) return;

                const owner = ticketBookingWindows.get(pairWindowId);

                if (
                    !owner?.window ||
                    owner.window.isDestroyed() ||
                    owner.ticketId !== ticketId
                ) return;

                lastChromeQrDataUrl = qrDataUrl;
                chromeQrVisible = true;

                owner.window.webContents.send(
                    'sabbole:pair:qr-code',
                    {
                        ticketId,
                        pairNumber: owner.pairNumber,
                        dataUrl: qrDataUrl
                    }
                );

                updateBookingHistoryPayment(
                    pairWindowId,
                    'QR ACTIVE',
                    true
                );

                sendChromePairStatus('QR CODE SCAN & PAY');

                console.log('[SABBOLE CHROME QR] QR detected and sent to Pair.');

            } catch (error) {
                if (!/Execution context was destroyed|detached Frame|Target closed|Session closed/i.test(error.message)) { console.log('[SABBOLE CHROME QR] Watcher error:', error.message); }
            } finally {
                chromeQrWatcherBusy = false;
            }
        }, 500);

        // Chrome confirmation observer: genuine confirmation + PNR + payment total only.
        let chromeBookingSuccessObserver = null;
        let chromeBookingSuccessBusy = false;
        let chromeBookingSuccessStopped = false;
        const stopChromeBookingSuccessObserver = () => {
            chromeBookingSuccessStopped = true;
            if (chromeBookingSuccessObserver) {
                clearInterval(chromeBookingSuccessObserver);
                chromeBookingSuccessObserver = null;
            }
        };
        const checkChromeBookingSuccess = async () => {
            if (chromeBookingSuccessStopped || chromeBookingSuccessBusy || page.isClosed()) return;
            chromeBookingSuccessBusy = true;
            try {
                const retryBookingFound = await page.evaluate(() => {
                    const target = 'retry booking confirmation';
                    return Array.from(document.querySelectorAll('span')).some(element => {
                        const text = (element.innerText || element.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
                        return text.includes(target);
                    });
                });
                if (retryBookingFound) {
                    const owner = ticketBookingWindows.get(pairWindowId);
                    if (!owner?.window || owner.window.isDestroyed() || owner.ticketId !== ticketId) {
                        console.log('[SABBOLE CHROME BOOKING] Matching Pair Window not available for Retry Confirmation.');
                        stopChromeBookingSuccessObserver();
                        return;
                    }
                    if (owner.bookingSuccessReceived) {
                        stopChromeBookingSuccessObserver();
                        return;
                    }
                    const retryClicked = await createChromeMouseClick(page)('button.loginButton.col-md-5.col-sm-5.col-xs-5.pull-left');
                    if (!retryClicked) {
                        console.warn('[SABBOLE CHROME BOOKING] Retry button not found; detection will retry.');
                        return;
                    }
                    updateBookingHistory(pairWindowId, 'FAILED');
                    owner.window.webContents.send('sabbole:pair:no-seat-available', { ticketId, pairNumber: owner.pairNumber || pairNumber });
                    console.log('[SABBOLE CHROME BOOKING] Retry Booking Confirmation clicked; FAILED forwarded to Pair.');
                    stopChromeBookingSuccessObserver();
                    return;
                }
                const result = await page.evaluate(() => {
                    const body = document.body?.innerText || '';
                    if (!/Congratulations!\s*,?\s*You have successfully booked a ticket/i.test(body)) return null;
                    const pnr = body.match(/PNR\s*:\s*(\d{10})/i)?.[1] || '';
                    if (!pnr) return null;
                    const payment = Array.from(document.querySelectorAll('.border-all.form-group'))
                        .find(el => /Payment Details/i.test(el.innerText) && /Total Amount/i.test(el.innerText));
                    if (!payment) return null;
                    const rows = Array.from(payment.querySelectorAll('.line-def'));
                    const amount = label => {
                        const row = rows.find(el => el.querySelector('.pull-left')?.innerText.trim().toLowerCase() === label.toLowerCase());
                        return row?.querySelector('.pull-right')?.innerText.trim() || '';
                    };
                    const totalAmount = amount('Total Amount');
                    if (!totalAmount) return null;
                    return {
                        pnr,
                        trainName: document.querySelector('.train-Header')?.innerText?.split('\n')[0]?.trim() || '',
                        transactionId: amount('Transaction ID'),
                        ticketFare: amount('Ticket Fare'),
                        totalAmount
                    };
                });
                if (!result) return;
                const owner = ticketBookingWindows.get(pairWindowId);
                if (!owner?.window || owner.window.isDestroyed() || owner.ticketId !== ticketId) {
                    console.log('[SABBOLE CHROME BOOKING] Matching Pair Window not available.');
                    stopChromeBookingSuccessObserver();
                    return;
                }
                if (owner.bookingSuccessReceived) {
                    console.log('[SABBOLE CHROME BOOKING] Duplicate success ignored.');
                    stopChromeBookingSuccessObserver();
                    return;
                }
                if (!chromeHistoryStarted) {
                    const record = createBookingHistory(pairWindowId, ticketId, owner);
                    if (!record) {
                        console.log('[SABBOLE CHROME BOOKING] History entry could not be created.');
                        return;
                    }
                    chromeHistoryStarted = true;
                }
                if (!updateBookingHistory(pairWindowId, 'SUCCESS', result.pnr)) {
                    console.log('[SABBOLE CHROME BOOKING] History SUCCESS update failed; Pair not marked successful.');
                    return;
                }
                owner.bookingSuccessReceived = true;
                owner.window.webContents.send('sabbole:pair:booking-result', {
                    ticketId,
                    pairNumber: owner.pairNumber || pairNumber,
                    bookingSuccess: true,
                    pnr: result.pnr,
                    trainName: result.trainName,
                    transactionId: result.transactionId,
                    ticketFare: result.ticketFare,
                    totalAmount: result.totalAmount
                });
                console.log('[SABBOLE CHROME BOOKING] PNR and Fare forwarded to Pair:', result.pnr, result.totalAmount);
                stopChromeBookingSuccessObserver();
            } catch (error) {
                if (!page.isClosed() && !/Execution context was destroyed|detached Frame|Target closed|Session closed/i.test(error.message)) console.log('[SABBOLE CHROME BOOKING] Observer error:', error.message);
            } finally {
                chromeBookingSuccessBusy = false;
            }
        };
        chromeBookingSuccessObserver = setInterval(checkChromeBookingSuccess, 1000);
        checkChromeBookingSuccess();

        const stopChromeObservers = () => {
            hideChromeQr();
            clearInterval(chromeQrWatcherTimer);
            stopChromeBookingSuccessObserver();
        };

        // Chrome Review and Payment Live Data Capture
        page.on('domcontentloaded', async () => {
            try {
                const url = page.url();
                const isReview = url.includes('/nget/booking/reviewBooking');
                const isPayment = url.includes('/nget/payment/bkgPaymentOptions');

                if (!isReview && !isPayment) return;

                if (isPayment && !chromeHistoryStarted) {
                    const owner = ticketBookingWindows.get(pairWindowId);
                    if (owner && owner.ticketId === ticketId) {
                        const record = createBookingHistory(pairWindowId, ticketId, owner);
                        if (record) chromeHistoryStarted = true;
                    }
                }

                await page.waitForFunction(() => {
                    const label = Array.from(
                        document.querySelectorAll('span.pull-left')
                    ).find(el => el.innerText?.trim() === 'Total Fare');
                    return !!label?.parentElement?.querySelector('strong');
                }, { timeout: 8000 });

                const liveData = await page.evaluate(source => {
                    const label = Array.from(
                        document.querySelectorAll('span.pull-left')
                    ).find(el => el.innerText?.trim() === 'Total Fare');
                    const totalFare = label?.parentElement?.querySelector('strong')?.innerText?.trim() || '';
                    if (source === 'review') {
                        const seatElement = document.querySelector('div.col-xs-12.col-sm-3.text-center.ng-star-inserted span.hidden-xs span');
                        return { source, seatStatus: seatElement?.innerText?.trim() || '', totalFare };
                    }
                    return { source, totalFare };
                }, isReview ? 'review' : 'payment');


                if (liveData.totalFare) {
                    sendChromeLiveData(liveData);
                    console.log('[SABBOLE CHROME] Live data captured:', liveData);
                }
            } catch (error) {
                console.log('[SABBOLE CHROME] Live data capture:', error.message);
            }
        });



        let chromeReviewWatcherStarted = false;
        const startChromeReviewWatcher = () => {
            if (chromeReviewWatcherStarted) return;
            chromeReviewWatcherStarted = true;
            let checking = false;
            const reviewTimer = setInterval(async () => {
                if (checking) return;
                checking = true;
                try {
                    if (!page.url().includes("/nget/booking/reviewBooking")) {
                        clearInterval(reviewTimer);
                        chromeReviewWatcherStarted = false;
                        return;
                    }
                    const liveData = await page.evaluate(() => {
                        const seat = document.querySelector("div.col-xs-12.col-sm-3.text-center.ng-star-inserted span.hidden-xs span")?.innerText?.trim() || "";
                        const fareLabel = Array.from(document.querySelectorAll("span.pull-left")).find(el => el.innerText?.trim() === "Total Fare");
                        const totalFare = fareLabel?.parentElement?.querySelector("strong")?.innerText?.trim() || "";
                        const button = Array.from(document.querySelectorAll("button.train_Search.btnDefault, button.mob-bot-btn.search_btn")).find(el => {
                            const r = el.getBoundingClientRect();
                            const s = getComputedStyle(el);
                            return el.innerText?.trim().toLowerCase() === "continue" && r.width > 0 && r.height > 0 && s.display !== "none" && s.visibility !== "hidden" && Number(s.opacity) > 0 && !el.disabled;
                        });
                        return {
                            seat, totalFare, continueReady: Boolean(button)
                        };
                    });
                    console.log('[SABBOLE CHROME REVIEW DIAGNOSTIC]', {
                        url: page.url(), seat: liveData.seat, totalFare: liveData.totalFare, continueReady: liveData.continueReady
                    });
                    if (liveData.seat || liveData.totalFare) sendChromeLiveData({source: "review", seatStatus: liveData.seat, totalFare: liveData.totalFare });
                    if (!liveData.seat || !liveData.continueReady) return;
                    const confirmOnly = Boolean(bookingData?.ticket?.confirmberths);
                    const racAllowed = Boolean(bookingData?.ticket?.racallowed);
                    const isAvailable = /^(?:AVAILABLE|CURR_AVBL)\b/i.test(liveData.seat);
                    const isRac = /\bRAC\s*\d*/i.test(liveData.seat);
                    const eligible = confirmOnly ? isAvailable : racAllowed ? isAvailable || isRac : true;
                    if (!eligible) {
                        const session = chromeAutomationSessions.get(pairWindowId);
                        const owner = ticketBookingWindows.get(pairWindowId);
                        if (!session || !owner?.window || owner.window.isDestroyed() || owner.ticketId !== ticketId) {
                            clearInterval(reviewTimer);
                            chromeReviewWatcherStarted = false;
                            return;
                        }
                        if (session.reviewAvailabilityApprovalPending) return;
                        session.reviewAvailabilityApprovalPending = true;
                        const approvalPromise = new Promise(resolve => {
                            session.reviewAvailabilityApprovalResolver = resolve;
                        });
                        owner.window.webContents.send("sabbole:pair:review-availability", { currentAvailability: liveData.seat });
                        sendChromePairStatus("WAITING FOR CURRENT AVAILABILITY APPROVAL");
                        const approval = await Promise.race([
                            approvalPromise,
                            new Promise(resolve => setTimeout(() => resolve(false), 300000))
                        ]);
                        session.reviewAvailabilityApprovalResolver = null;
                        session.reviewAvailabilityApprovalPending = false;
                        if (!approval) {
                            clearInterval(reviewTimer);
                            chromeReviewWatcherStarted = false;
                            return;
                        }
                        console.log("[SABBOLE CHROME REVIEW] Pair availability approval received.");
                    }
                    const buttonBox = await page.evaluate(async () => {
                        const el = Array.from(document.querySelectorAll("button.train_Search.btnDefault, button.mob-bot-btn.search_btn")).find(el => {
                            const r = el.getBoundingClientRect();
                            const s = getComputedStyle(el);
                            return el.innerText?.trim().toLowerCase() === "continue" && r.width > 0 && r.height > 0 && s.display !== "none" && s.visibility !== "hidden" && Number(s.opacity) > 0 && !el.disabled;
                        });
                        if (!el) return null;

                        const ready = await window.__sabboleEnsureVisible(el);

                        if (!ready) return null;

                        const r = el.getBoundingClientRect();

                        return {
                            x: r.x,
                            y: r.y,
                            width: r.width,
                            height: r.height
                        };
                    });
                    if (!buttonBox || !page.url().includes("/nget/booking/reviewBooking")) return;
                    if (page.isClosed() || !page.url().includes("/nget/booking/reviewBooking")) return;
                    const freshButtonBox = await page.evaluate(async () => {
                        const el = Array.from(
                            document.querySelectorAll("button.train_Search.btnDefault, button.mob-bot-btn.search_btn")
                        ).find(el => {
                            const r = el.getBoundingClientRect();
                            const s = getComputedStyle(el);

                            return (
                                el.innerText?.trim().toLowerCase() === "continue" &&
                                r.width > 0 &&
                                r.height > 0 &&
                                s.display !== "none" &&
                                s.visibility !== "hidden" &&
                                Number(s.opacity) > 0 &&
                                !el.disabled
                            );
                        });

                        if (!el) return null;

                        const ready = await window.__sabboleEnsureVisible(el);

                        if (!ready) return null;

                        const r = el.getBoundingClientRect();

                        return {
                            x: r.x,
                            y: r.y,
                            width: r.width,
                            height: r.height
                        };
                    });

                    if (!freshButtonBox) return;

                    const reviewContinueClicked = await createChromeMouseClick(page)("button.train_Search.btnDefault, button.mob-bot-btn.search_btn", "Continue", "exact");
                    if (!reviewContinueClicked) {
                        console.warn("[SABBOLE CHROME REVIEW] Continue mouse click failed. Watcher will retry.");
                        return;
                    }
                    clearInterval(reviewTimer);
                    sendChromePairStatus("REVIEW CONTINUE CLICKED");
                } catch (error) { console.error("[SABBOLE CHROME] Review watcher error:", error); }
                finally { checking = false; }
            }, 500);
        };


        // ==========================================
        // SABBOLE CHROME PAYMENT GATEWAY AUTOMATION
        // ==========================================

        function getChromePaymentGatewayDetails(paymentCode) {
            const code = String(paymentCode || '').trim().toUpperCase();

            const gatewayMap = {
                PAYTMVPAQR: {
                    category: 'Multiple Payment Service',
                    provider: 'Paytm'
                },
                PAYTMQR: {
                    category: 'BHIM/ UPI/ USSD',
                    provider: 'Paytm UPI'
                },
                PHONEPEQR: {
                    category: 'Multiple Payment Service',
                    provider: 'PhonePe'
                },
                PAYUQR: {
                    category: 'Multiple Payment Service',
                    provider: 'PayU'
                },
                IRCQR: {
                    category: 'IRCTC iPay (Credit Card/Debit Card/UPI)',
                    provider: 'IRCTC iPay New'
                },
                IRCTC_DC: {
                    category: 'IRCTC iPay (Credit Card/Debit Card/UPI)',
                    provider: 'Credit cards/Debit cards/Netbanking/UPI (Powered By IRCTC)'
                },
                IRCWA: {
                    category: 'E-Wallet (Instant Payment)',
                    provider: 'Note: An amount of ? 10 + Applicable GST will be deducted as IRCTC eWallet service charge.'
                },
                HDFCDB: {
                    category: 'Payment Gateway / Credit Card / Debit Card',
                    provider: 'Visa/Master Card(Powered By HDFC BANK)'
                },
                AMZPAYWAL: {
                    category: 'Multiple Payment Service',
                    provider: 'Amazonpay'
                },
                AMZPAYBAL: {
                    category: 'Wallets / Cash Card',
                    provider: 'Amazonpay Wallet'
                }
            };

            return gatewayMap[code] || null;
        }

        async function getChromePaymentTarget(type, targetText) {
            return await page.evaluate(async ({ type, targetText }) => {
                const normalize = value =>
                    String(value || '').trim().toLowerCase().replace(/\s+/g, ' ');

                const visible = element => {
                    if (!element || !element.isConnected) return false;

                    const rect = element.getBoundingClientRect();
                    const style = getComputedStyle(element);

                    return (
                        rect.width > 0 &&
                        rect.height > 0 &&
                        style.display !== 'none' &&
                        style.visibility !== 'hidden' &&
                        Number(style.opacity) > 0
                    );
                };

                let element = null;

                if (type === 'category') {
                    element = Array.from(document.querySelectorAll('.bank-type'))
                        .find(el =>
                            visible(el) &&
                            normalize(el.innerText) === normalize(targetText)
                        );
                } else if (type === 'provider') {
                    element = Array.from(document.querySelectorAll('.border-all.no-pad'))
                        .find(el => {
                            if (!visible(el)) return false;

                            const firstLine = String(el.innerText || '')
                                .split('\n')[0];

                            // return normalize(firstLine).startsWith(normalize(targetText));
                            return normalize(firstLine) === normalize(targetText);
                        });
                } else if (type === 'continue') {
                    element = Array.from(document.querySelectorAll('button.mob-bot-btn.search_btn'))
                        .find(el =>
                            visible(el) &&
                            !el.disabled &&
                            normalize(el.innerText) === 'continue'
                        );
                } else if (type === 'back') {
                    element = document.querySelector(
                        '.bank-top-header .fa.fa-long-arrow-left'
                    );

                    if (element && !visible(element)) element = null;
                }

                if (!element) return null;

                const ready = await window.__sabboleEnsureVisible(element);

                if (!ready) return null;

                const rect = element.getBoundingClientRect();

                const selector = type === 'category' ? '.bank-type' : type === 'provider' ? '.border-all.no-pad' : type === 'continue' ? 'button.mob-bot-btn.search_btn' : '.bank-top-header .fa.fa-long-arrow-left';
                return {
                    selector,
                    index: Array.from(document.querySelectorAll(selector)).indexOf(element),
                    selected: element.classList.contains('dull-back')
                };
            }, { type, targetText });
        }

        async function clickChromePaymentTarget(type, targetText) {
            if (!page || page.isClosed()) return false;
            const box = await getChromePaymentTarget(type, targetText);
            if (!box) return false;
            await randomDelay(250, 500);
            await createChromeMouseClick(page)(box.selector, undefined, 'exact', { index: box.index });
            return true;
        }

        async function waitForChromePaymentTarget(type, targetText, timeout = 5000) {
            const start = Date.now();

            while (Date.now() - start < timeout) {
                if (
                    page.isClosed() ||
                    !page.url().includes('/nget/payment/bkgPaymentOptions')
                ) {
                    return null;
                }

                const target = await getChromePaymentTarget(type, targetText);

                if (target) return target;

                await randomDelay(150, 300);
            }

            return null;
        }

        async function tryChromeSelectPaymentGateway(categoryName, providerName, navigationState) {
            try {
                let provider = await getChromePaymentTarget('provider', providerName);

                // SABBOLE navigation logic
                if (!provider) {
                    if (navigationState.screen === 'provider' && navigationState.category !== categoryName) {
                        const back = await getChromePaymentTarget('back', '');
                        if (!back) return false;
                        await clickChromePaymentTarget('back', '');
                        await randomDelay(150, 300);
                        navigationState.screen = 'category';
                        navigationState.category = null;
                    }
                    if (navigationState.screen === 'provider' && navigationState.category === categoryName) return false;
                }

                // Select payment category
                if (navigationState.screen !== 'provider') {
                    const category = await waitForChromePaymentTarget(
                        'category',
                        categoryName,
                        5000
                    );

                    if (!category) return false;

                    await clickChromePaymentTarget('category', categoryName);

                    navigationState.screen = 'category';
                    navigationState.category = categoryName;

                    await randomDelay(250, 500);

                    // Mobile layout may require Continue
                    const continueButton = await getChromePaymentTarget('continue', '');

                    if (continueButton) {
                        await clickChromePaymentTarget('continue', '');
                        await randomDelay(150, 300);
                    }

                    navigationState.screen = 'provider';
                }

                provider = await waitForChromePaymentTarget(
                    'provider',
                    providerName,
                    5000
                );

                if (!provider) return false;

                if (provider.selected) return true;

                await clickChromePaymentTarget('provider', providerName);

                const selected = await waitForChromePaymentTarget(
                    'provider',
                    providerName,
                    3000
                );

                return selected?.selected === true;

            } catch (error) {
                console.error(
                    '[SABBOLE CHROME PAYMENT] Gateway selection error:',
                    error
                );

                return false;
            }
        }

        async function selectChromePreferredPaymentGateway() {
            const primaryCode = String(
                bookingData?.ticket?.paymentPreference || ''
            ).trim().toUpperCase();

            const backupCode = String(
                bookingData?.ticket?.backupPaymentPreference || ''
            ).trim().toUpperCase();

            console.log('[SABBOLE CHROME PAYMENT] Starting selection:', {
                primaryCode,
                backupCode
            });

            const attemptedCodes = new Set();

            const navigationState = {
                screen: 'category',
                category: null
            };

            async function tryCode(code) {
                if (!code || attemptedCodes.has(code)) return false;

                attemptedCodes.add(code);

                const gateway = getChromePaymentGatewayDetails(code);

                if (!gateway) {
                    console.log(
                        '[SABBOLE CHROME PAYMENT] Unknown payment code:',
                        code
                    );

                    return false;
                }

                console.log(
                    '[SABBOLE CHROME PAYMENT] Checking:',
                    code,
                    gateway
                );

                return await tryChromeSelectPaymentGateway(gateway.category, gateway.provider, navigationState);
            }

            if (await tryCode(primaryCode)) {
                console.log(
                    '[SABBOLE CHROME PAYMENT] Primary gateway selected:',
                    primaryCode
                );

                return true;
            }

            if (backupCode && await tryCode(backupCode)) {
                console.log(
                    '[SABBOLE CHROME PAYMENT] Backup gateway selected:',
                    backupCode
                );

                return true;
            }

            console.log(
                '[SABBOLE CHROME PAYMENT] No configured available gateway found.'
            );

            return false;
        }

        // ==========================================
        // SABBOLE CHROME PREMIUM FARE VERIFICATION
        // ==========================================

        async function verifyChromePremiumTatkalFareLimit() {
            if (
                String(bookingData?.ticket?.quota || '')
                    .trim()
                    .toUpperCase() !== 'PREMIUM TATKAL'
            ) {
                return true;
            }

            const rawLimit = String(
                bookingData?.ticket?.premiumTatkalMaxFare ?? ''
            ).trim();

            if (!rawLimit) return true;

            const setFare = Number(
                rawLimit.replace(/,/g, '').replace(/[^0-9.]/g, '')
            );

            if (!Number.isFinite(setFare) || setFare <= 0) {
                console.error('[SABBOLE CHROME PREMIUM FARE] Invalid fare limit.');
                return false;
            }

            if (
                page.isClosed() ||
                !page.url().includes('/nget/payment/bkgPaymentOptions')
            ) {
                return false;
            }

            const fareText = await page.evaluate(() => {
                const label = Array.from(
                    document.querySelectorAll('span.pull-left')
                ).find(el => el.innerText?.trim() === 'Total Fare');

                return label?.parentElement
                    ?.querySelector('strong')
                    ?.innerText
                    ?.trim() || '';
            });

            const currentFare = Number(
                String(fareText || '')
                    .replace(/,/g, '')
                    .replace(/[^0-9.]/g, '')
            );

            if (
                !fareText ||
                !Number.isFinite(currentFare) ||
                currentFare <= 0
            ) {
                console.error(
                    '[SABBOLE CHROME PREMIUM FARE] Actual fare unavailable. Booking stopped.'
                );
                return false;
            }

            console.log('[SABBOLE CHROME PREMIUM FARE] Comparison:', {
                currentFare,
                setFare,
                fareText
            });

            if (currentFare <= setFare) return true;

            const session = chromeAutomationSessions.get(pairWindowId);
            const owner = ticketBookingWindows.get(pairWindowId);

            if (
                !session ||
                !owner?.window ||
                owner.window.isDestroyed() ||
                owner.ticketId !== ticketId
            ) {
                return false;
            }

            if (session.premiumFareApprovalPending) return false;

            session.premiumFareApprovalPending = true;
            owner.premiumFareApprovalPending = true;

            const approvalPromise = new Promise(resolve => {
                session.premiumFareApprovalResolver = resolve;
            });

            const setFareText = '? ' + setFare.toLocaleString('en-IN', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });

            owner.window.webContents.send(
                'sabbole:pair:premium-fare-limit',
                {
                    currentFare: fareText,
                    setFare: setFareText
                }
            );

            sendChromePairStatus(
                'PREMIUM TATKAL FARE LIMIT EXCEEDED - WAITING FOR APPROVAL'
            );

            console.warn(
                '[SABBOLE CHROME PREMIUM FARE] Waiting for Pair approval.'
            );

            const approval = await Promise.race([
                approvalPromise,
                new Promise(resolve =>
                    setTimeout(() => resolve(false), 300000)
                )
            ]);

            session.premiumFareApprovalResolver = null;
            session.premiumFareApprovalPending = false;
            owner.premiumFareApprovalPending = false;

            if (!approval) {
                console.warn(
                    '[SABBOLE CHROME PREMIUM FARE] Approval timed out or rejected.'
                );
                return false;
            }

            console.log(
                '[SABBOLE CHROME PREMIUM FARE] Pair approval received.'
            );

            return true;
        }

        // ==========================================
        // CHROME BOOK & PAY READINESS
        // ==========================================

        async function checkChromeBookPayButtonReadiness(timeout = 30000) {
            console.log(
                '[SABBOLE CHROME BOOK & PAY] Searching for Book & Pay button...'
            );

            const startTime = Date.now();

            while (Date.now() - startTime < timeout) {
                if (
                    page.isClosed() ||
                    !page.url().includes('/nget/payment/bkgPaymentOptions')
                ) {
                    return false;
                }

                const buttonBox = await page.evaluate(async () => {
                    const button = Array.from(
                        document.querySelectorAll('button')
                    ).find(element => {
                        const text = String(element.innerText || '')
                            .replace(/\s+/g, ' ')
                            .trim()
                            .toLowerCase();

                        const rect = element.getBoundingClientRect();
                        const style = getComputedStyle(element);

                        const visible =
                            style.display !== 'none' &&
                            style.visibility !== 'hidden' &&
                            Number(style.opacity) > 0 &&
                            rect.width > 0 &&
                            rect.height > 0;

                        const isPayBook =
                            /pay\s*&\s*book|pay\s+and\s+book|book\s*&\s*pay|book\s+and\s+pay/
                                .test(text);

                        return visible && !element.disabled && isPayBook;
                    });

                    if (!button) return null;
                    const ready = await window.__sabboleEnsureVisible(button);
                    if (!ready) return null;
                    const rect = button.getBoundingClientRect();

                    return {
                        x: rect.x,
                        y: rect.y,
                        width: rect.width,
                        height: rect.height,
                        text: button.innerText.trim()
                    };
                });

                if (buttonBox) {
                    console.log(
                        '[SABBOLE CHROME BOOK & PAY] Button detected:',
                        buttonBox.text
                    );

                    const fareApproved =
                        await verifyChromePremiumTatkalFareLimit();

                    if (!fareApproved) {
                        sendChromePairStatus(
                            'FARE LIMIT APPROVAL REQUIRED - BOOKING PAUSED'
                        );
                        return false;
                    }

                    if (
                        page.isClosed() ||
                        !page.url().includes('/nget/payment/bkgPaymentOptions')
                    ) {
                        return false;
                    }
                    const freshButtonBox = await page.evaluate(async () => {
                        const button = Array.from(
                            document.querySelectorAll('button')
                        ).find(element => {
                            const text = String(element.innerText || '')
                                .replace(/\s+/g, ' ')
                                .trim()
                                .toLowerCase();

                            const rect = element.getBoundingClientRect();
                            const style = getComputedStyle(element);

                            const visible =
                                style.display !== 'none' &&
                                style.visibility !== 'hidden' &&
                                Number(style.opacity) > 0 &&
                                rect.width > 0 &&
                                rect.height > 0;

                            const isPayBook =
                                /pay\s*&\s*book|pay\s+and\s+book|book\s*&\s*pay|book\s+and\s+pay/
                                    .test(text);

                            return visible && !element.disabled && isPayBook;
                        });

                        if (!button) return null;
                        const ready = await window.__sabboleEnsureVisible(button);
                        if (!ready) return null;
                        const rect = button.getBoundingClientRect();

                        return {
                            x: rect.x,
                            y: rect.y,
                            width: rect.width,
                            height: rect.height
                        };
                    });

                    if (!freshButtonBox) {
                        console.log(
                            '[SABBOLE CHROME BOOK & PAY] Button unavailable after fare approval.'
                        );
                        return false;
                    }
                    sendChromePairStatus('PLEASE WAIT...');

                    console.log(
                        '[SABBOLE CHROME BOOK & PAY] Waiting 1s before click...'
                    );

                    await randomDelay(900, 1100);

                    if (
                        page.isClosed() ||
                        !page.url().includes('/nget/payment/bkgPaymentOptions')
                    ) {
                        return false;
                    }

                    const clickButtonBox = await page.evaluate(async () => {
                        const button = Array.from(document.querySelectorAll('button'))
                            .find(element => {
                                const text = String(element.innerText || '')
                                    .replace(/\s+/g, ' ')
                                    .trim()
                                    .toLowerCase();

                                const rect = element.getBoundingClientRect();
                                const style = getComputedStyle(element);

                                return (
                                    style.display !== 'none' &&
                                    style.visibility !== 'hidden' &&
                                    Number(style.opacity) > 0 &&
                                    rect.width > 0 &&
                                    rect.height > 0 &&
                                    !element.disabled &&
                                    /pay\s*&\s*book|pay\s+and\s+book|book\s*&\s*pay|book\s+and\s+pay/.test(text)
                                );
                            });

                        if (!button) return null;

                        const ready = await window.__sabboleEnsureVisible(button);

                        if (!ready) return null;

                        return { selector: 'button', index: Array.from(document.querySelectorAll('button')).indexOf(button) };
                    });

                    if (!clickButtonBox) {
                        console.log('[SABBOLE CHROME BOOK & PAY] Click skipped: button is not visible.');
                        return false;
                    }

                    let responseStatus = null;
                    let attempt = 0;
                    const maxRetries = Infinity;
                    let currentButtonBox = clickButtonBox;

                    while (attempt <= maxRetries) {
                        if (
                            page.isClosed() ||
                            !page.url().includes('/nget/payment/bkgPaymentOptions')
                        ) {
                            console.log('[SABBOLE CHROME BOOK & PAY] Payment page left. Stopping retries.');
                            break;
                        }

                        if (attempt > 0) {
                            const waitMs = 3000 + Math.floor(Math.random() * 2001);
                            console.log(
                                `[SABBOLE CHROME BOOK & PAY] Retry ${attempt}/${maxRetries} waiting ${waitMs}ms.`
                            );

                            await new Promise(resolve => setTimeout(resolve, waitMs));

                            if (
                                page.isClosed() ||
                                !page.url().includes('/nget/payment/bkgPaymentOptions')
                            ) {
                                console.log('[SABBOLE CHROME BOOK & PAY] Payment page left during wait. Stopping.');
                                break;
                            }

                            const retryFareApproved = await verifyChromePremiumTatkalFareLimit();

                            if (!retryFareApproved) {
                                console.log('[SABBOLE CHROME BOOK & PAY] Retry stopped: fare approval failed.');
                                break;
                            }

                            currentButtonBox = await page.evaluate(async () => {
                                const button = Array.from(document.querySelectorAll('button')).find(element => {
                                    const text = String(element.innerText || '').replace(/\s+/g, ' ').trim().toLowerCase();
                                    const rect = element.getBoundingClientRect();
                                    const style = getComputedStyle(element);
                                    const visible = style.display !== 'none' &&
                                        style.visibility !== 'hidden' &&
                                        Number(style.opacity) > 0 &&
                                        rect.width > 0 &&
                                        rect.height > 0;

                                    return visible &&
                                        !element.disabled &&
                                        /pay\s*&\s*book|pay\s+and\s+book|book\s*&\s*pay|book\s+and\s+pay/.test(text);
                                });

                                if (!button) return null;

                                const ready = await window.__sabboleEnsureVisible(button);
                                if (!ready) return null;

                                return { selector: 'button', index: Array.from(document.querySelectorAll('button')).indexOf(button) };
                            });

                            if (!currentButtonBox) {
                                console.log('[SABBOLE CHROME BOOK & PAY] Retry stopped: button unavailable.');
                                break;
                            }
                        }

                        chromeBookingInitPaymentResponseStatus = null;
                        chromeBookingInitPaymentActiveRequest = null;

                        const bookingInitPaymentResponsePromise = new Promise(resolve => {
                            chromeBookingInitPaymentResponseResolver = resolve;
                        });

                        await createChromeMouseClick(page)(currentButtonBox.selector, undefined, 'exact', { index: currentButtonBox.index });

                        console.log(
                            `[SABBOLE CHROME BOOK & PAY] Click attempt ${attempt + 1} sent. Waiting for response...`
                        );

                        responseStatus = await Promise.race([bookingInitPaymentResponsePromise, new Promise(resolve => setTimeout(() => resolve(null), 8000))]);

                        chromeBookingInitPaymentResponseResolver = null;
                        chromeBookingInitPaymentActiveRequest = null;

                        if (responseStatus === null) {
                            console.log('[SABBOLE CHROME BOOK & PAY] No matching response. Stopping retries.');
                            break;
                        }

                        if (responseStatus === -1) {
                            console.error('[SABBOLE CHROME BOOK & PAY] Payment request failed at network level.');
                            return false;
                        }

                        if (responseStatus >= 200 && responseStatus < 300) {
                            console.log('[SABBOLE CHROME BOOK & PAY] Successful 2xx HTTP response. Stopping retries.');
                            break;
                        }

                        if (page.isClosed() || !page.url().includes('/nget/payment/bkgPaymentOptions')) {
                            console.log('[SABBOLE CHROME BOOK & PAY] Payment page left after error response. Stopping.');
                            break;
                        }

                        console.log(
                            '[SABBOLE CHROME BOOK & PAY] HTTP error detected:',
                            responseStatus
                        );

                        if (attempt >= maxRetries) {
                            console.log('[SABBOLE CHROME BOOK & PAY] Maximum retries reached.');
                            break;
                        }

                        attempt++;
                    }

                    const paymentInitSucceeded = Number.isInteger(responseStatus) && responseStatus >= 200 && responseStatus < 300;
                    if (!paymentInitSucceeded) {
                        console.error('[SABBOLE CHROME BOOK & PAY] Payment initiation was not verified.');
                        return false;
                    }

                    return true;
                }

                await randomDelay(900, 1100);
            }

            console.log(
                '[SABBOLE CHROME BOOK & PAY] Button readiness timeout.'
            );

            return false;
        }

        // ==========================================
        // CHROME PAYMENT GATEWAY WATCHER
        // ==========================================

        let chromePaymentWatcherStarted = false;
        let chromePaymentAutomationCompleted = false;

        async function startChromePaymentWatcher() {
            if (chromePaymentWatcherStarted  || chromePaymentAutomationCompleted) return;

            chromePaymentWatcherStarted = true;

            try {
                console.log(
                    '[SABBOLE CHROME PAYMENT] Waiting for Payment Options page...'
                );

                const startTime = Date.now();

                while (Date.now() - startTime < 30000) {
                    if (page.isClosed() || !page.url().includes('/nget/payment/bkgPaymentOptions')) {
                        await randomDelay(150, 300);
                        continue;
                    }
                    if (!bookingData?.ticket) {
                        await randomDelay(150, 300);
                        continue;
                    }
                    break;
                }
                if (page.isClosed() || !page.url().includes('/nget/payment/bkgPaymentOptions') || !bookingData?.ticket) {
                    return;
                }
                if (!chromeHistoryStarted) {
                    const owner = ticketBookingWindows.get(pairWindowId);
                    if (owner && owner.ticketId === ticketId) {
                        const record = createBookingHistory(pairWindowId, ticketId, owner);
                        if (record) {
                            chromeHistoryStarted = true;
                            console.log('[SABBOLE CHROME BOOKING] PENDING history created:', record.id);
                        }
                    }
                }

                sendChromePairStatus('PAYMENT PROCESSING...');

                await randomDelay(750, 1000);

                const paymentTotalFare = await page.evaluate(() => {
                    const label = Array.from(
                        document.querySelectorAll('span.pull-left')
                    ).find(el => el.innerText?.trim() === 'Total Fare');

                    return label?.parentElement
                        ?.querySelector('strong')
                        ?.innerText
                        ?.trim() || '';
                });

                if (paymentTotalFare) {
                    sendChromeLiveData({
                        source: 'payment',
                        totalFare: paymentTotalFare
                    });

                    console.log(
                        '[SABBOLE CHROME PAYMENT] Live fare:',
                        paymentTotalFare
                    );
                }

                const selected = await selectChromePreferredPaymentGateway();

                if (!selected) {
                    console.log(
                        '[SABBOLE CHROME PAYMENT] Gateway selection failed. Manual selection required.'
                    );

                    sendChromePairStatus(
                        'PAYMENT GATEWAY NOT VERIFIED'
                    );

                    return;
                }

                console.log(
                    '[SABBOLE CHROME PAYMENT] Gateway selected and verified.'
                );

                const bookPayClicked =
                    await checkChromeBookPayButtonReadiness();

                if (bookPayClicked) {
                    chromePaymentAutomationCompleted = true;
                }

            } catch (error) {
                console.error(
                    '[SABBOLE CHROME PAYMENT] Watcher error:',
                    error
                );

                sendChromePairStatus(
                    'PAYMENT AUTOMATION FAILED'
                );

            } finally {
                chromePaymentWatcherStarted = false;
                console.log(
                    '[SABBOLE CHROME PAYMENT] Watcher finished.'
                );
            }
        }

        // Chrome Passenger Page Countdown
        let chromePassengerCountdownTimer = null;
        const startChromePassengerCountdown = () => {
            if (chromePassengerCountdownTimer) return;
            let remainingSeconds = 45;
            sendChromePairStatus('45s - SUBMITTING...');
            console.log('[SABBOLE CHROME COUNTDOWN] Started: 45 seconds');
            chromePassengerCountdownTimer = setInterval(() => {
                remainingSeconds--;
                if (remainingSeconds > 0) {
                    sendChromePairStatus(remainingSeconds + 's - SUBMITTING...');
                } else {
                    clearInterval(chromePassengerCountdownTimer);
                    chromePassengerCountdownTimer = null;
                    sendChromePairStatus('PLEASE WAIT...');
                    console.log('[SABBOLE CHROME COUNTDOWN] Finished.');
                }
            }, 1000);
        };
        const stopChromePassengerCountdown = () => {
            if (chromePassengerCountdownTimer) {
                clearInterval(chromePassengerCountdownTimer);
                chromePassengerCountdownTimer = null;
            }
            sendChromePairStatus('PLEASE WAIT...');
        };
        page.on('close', () => {
            stopChromeObservers();
            stopChromePassengerCountdown();
        });

        // Chrome URL Navigation Status
        let chromePassengerFillStarted = false;
        page.on('framenavigated', frame => {
            if (frame !== page.mainFrame()) return;
            const url = frame.url();

            console.log('[SABBOLE CHROME] Main-frame navigation:', url);

            const isChromePaymentPage = url.includes('/nget/payment/bkgPaymentOptions');
            const isChromeBookingResultPage =
                url.startsWith('https://www.irctc.co.in/') &&
                (
                    url.includes('booking/train-ticket') ||
                    url.includes('eticket') ||
                    url.includes('booking-confirm')
                );

            if (isChromeBookingResultPage) {
                chromePaymentVerificationStarted = true;
                console.log('[SABBOLE CHROME BOOKING] Booking verification page detected.');
            } else if (isChromePaymentPage && chromePaymentVerificationStarted) {
                chromePaymentVerificationStarted = false;
                const updated = updateBookingHistory(pairWindowId, 'FAILED');
                console.log(
                    '[SABBOLE CHROME BOOKING] Payment returned after verification:',
                    updated ? 'FAILED saved' : 'History not updated',
                    pairWindowId
                );
            }
            if (url.includes('/nget/train-search')) {
                sendChromePairStatus('CONNECTING TO IRCTC...');
            } else if (url.includes('/nget/booking/train-list')) {
                sendChromePairStatus('TRAIN LIST');
            } else if (url.includes('/nget/booking/psgninput')) {
                sendChromePairStatus('PASSENGER PAGE');
                startChromePassengerCountdown();
                if (!chromePassengerFillStarted) {
                    chromePassengerFillStarted = true;
                    fillChromePassengerDetails(page, bookingData, message => {
                        if (message === 'NO SEAT AVAILABLE') {
                            stopChromePassengerCountdown();
                        }
                        sendChromePairStatus(message);
                    }).catch(error => {
                        console.error('[SABBOLE CHROME] Passenger filling failed:', error);
                        sendChromePairStatus('PASSENGER DETAILS FILLING FAILED');
                    });
                }
            } else if (url.includes('/nget/booking/reviewBooking')) {
                stopChromePassengerCountdown();
                sendChromePairStatus('REVIEW PAGE...');
                startChromeReviewWatcher();
            } else if (url.includes('/nget/payment/bkgPaymentOptions')) {
                sendChromePairStatus('PAYMENT PAGE');
                startChromePaymentWatcher();
            } else {
                // Unknown page URLs are not shown in Pair status.
            }
        });


        // Pair ?? ??? Chrome Automation Session ???????? ???
        chromeAutomationSessions.set(pairWindowId, {
            browser,
            page,
            stopObservers: stopChromeObservers,
            stopPassengerCountdown: stopChromePassengerCountdown,
            debugPort,
            profilePath,
            bookingData,
            premiumFareApprovalPending: false,
            premiumFareApprovalResolver: null,
            reviewAvailabilityApprovalPending: false,
            reviewAvailabilityApprovalResolver: null
        });

        // sendChromePairStatus('CHROME: PUPPETEER CONNECTED');
        // IRCTC Page ???? ??? Load ???? ?? ??????
        // IRCTC Journey Search Page ??? ?? ??????
        console.log('[SABBOLE CHROME] Waiting for IRCTC Journey Page...');
        // Current Chrome Page Diagnostic
        try {
            const pageInfo = await page.evaluate(() => ({
                url: location.href,
                title: document.title,
                readyState: document.readyState,
                bodyText: document.body?.innerText?.slice(0, 800) || '',
                viewport: `${window.innerWidth}x${window.innerHeight}`
            }));

            console.log(
                '[SABBOLE CHROME] Current Page Info:',
                pageInfo
            );

        } catch (error) {
            console.error(
                '[SABBOLE CHROME] Page Diagnostic Error:',
                error.message
            );
        }
        await page.waitForFunction(
            () => {

                const correctPage = location.href.includes(
                    '/nget/train-search'
                );

                const journeyForm = document.querySelector(
                    'app-jp-input form'
                );

                const fromInput = journeyForm?.querySelector(
                    'input#origin'
                );

                const toInput = journeyForm?.querySelector(
                    'input#destination'
                );

                return correctPage &&
                    !!journeyForm &&
                    !!fromInput &&
                    !!toInput;

            },
            { timeout: 120000 }
        );

        console.log('[SABBOLE CHROME] Journey Page and Login Button ready.');

        // Login Automation ????
        await startChromeIrctcLoginFlow(
            page,
            bookingData,
            sendChromePairStatus,
            async () => {
                console.log(
                    `[SABBOLE CHROME QUEUE] Pair ${pairNumber} Journey Form ready.`
                );

                releaseOwnedChromeLaunchLock();

                releaseChromeLaunchQueue(ticketId, pairWindowId);
            },
            sendChromeLiveData
        );
        console.log('[SABBOLE CHROME] Puppeteer connected:', pairWindowId);

        return true;
    } catch (error) {
        const processInfo = chromeBookingProcesses.get(pairWindowId);

        // Chrome process close
        if (processInfo?.process && !processInfo.process.killed) {
            try {
                processInfo.process.kill();
            } catch (killError) {
                console.error(
                    '[SABBOLE CHROME] Process kill error:',
                    killError
                );
            }
        }

        chromeBookingProcesses.delete(pairWindowId);
        irctcWindowSlots.delete(pairWindowId);

        // Queue release
        releaseOwnedChromeLaunchLock();
        releaseChromeLaunchQueue(ticketId, pairWindowId);

        // Puppeteer session disconnect
        const session = chromeAutomationSessions.get(pairWindowId);

        if (session) {
            try {
                session.browser.disconnect();
            } catch (disconnectError) {
                console.error(
                    '[SABBOLE CHROME] Disconnect error:',
                    disconnectError
                );
            }

            chromeAutomationSessions.delete(pairWindowId);
        }

        // Proxy close
        try {
            await localProxy.close();
        } catch (proxyError) {
            console.error('Proxy close error:', proxyError);
        }

        throw new Error('Chrome launch failed: ' + error.message);
    }
});

ipcMain.handle('sabbole:tickets:save', (_event, input) => {
    const ticketData = cleanTicket(input);
    const tickets = readTickets();
    const now = new Date().toISOString();
    const ticket = { id: crypto.randomUUID(), ...ticketData, createdAt: now, updatedAt: now };
    tickets.push(ticket);
    writeJson(ticketsFile(), tickets);
    notifyTicketsChanged();
    return ticket;
});

ipcMain.handle('sabbole:tickets:update', (_event, input) => {
    if (!input || typeof input.id !== 'string') throw new Error('Invalid ticket.');
    const tickets = readTickets();
    const index = tickets.findIndex(item => item.id === input.id);
    if (index < 0) throw new Error('Ticket not found.');
    tickets[index] = {
        ...tickets[index],
        ...cleanTicket(input),
        updatedAt: new Date().toISOString()
    };
    writeJson(ticketsFile(), tickets);
    notifyTicketsChanged();
    return tickets[index];
});

ipcMain.handle('sabbole:tickets:delete', (_event, id) => {
    const tickets = readTickets();
    const updated = tickets.filter(item => item.id !== id);
    if (updated.length === tickets.length) throw new Error('Ticket not found.');
    writeJson(ticketsFile(), updated);
    return true;
});


function readProxies() {
    const data = readJson(proxiesFile(), []);
    return Array.isArray(data) ? data : [];
}


function publicProxy(profile) {
    return {
        id: profile.id,
        name: profile.name,
        protocol: profile.protocol,
        host: profile.host,
        port: profile.port,
        username: profile.usernameEncrypted
            ? decryptSecret(profile.usernameEncrypted)
            : '',
        createdAt: profile.createdAt,
        updatedAt: profile.updatedAt || null,

        lastStatus: profile.lastStatus || 'Not Tested',
        lastIP: profile.lastIP || '',
        lastMessage: profile.lastMessage || '',
        lastChecked: profile.lastChecked || null
    };
}


function cleanProxy(input) {
    if (!input || typeof input !== 'object') throw new Error('Invalid proxy profile.');
    const name = String(input.name || '').trim();
    const host = String(input.host || '').trim();
    const port = String(input.port || '').trim();
    const protocol = String(input.protocol || 'HTTP').toUpperCase();
    if (!name || !host || !port) throw new Error('Name, Host and Port are required.');
    if (!/^[a-zA-Z0-9.-]+$/.test(host)) throw new Error('Enter a valid hostname or IP address.');
    if (!/^\d{1,5}$/.test(port) || Number(port) < 1 || Number(port) > 65535) throw new Error('Port must be between 1 and 65535.');
    if (!['HTTP', 'HTTPS', 'SOCKS5'].includes(protocol)) throw new Error('Unsupported proxy type.');
    return { name: name.slice(0, 60), host: host.slice(0, 255), port, protocol };
}

let proxyTestSession = null;

async function testProxyConnection(proxy) {
    const { session, net } = require('electron');

    const host = String(proxy.host || '').trim();
    const port = String(proxy.port || '').trim();
    const username = String(proxy.username || '');
    const password = String(proxy.password || '');

    if (!host || !port) {
        return { ok: false, message: 'Proxy host and port are required.' };
    }

    try {
        if (!proxyTestSession) {
            proxyTestSession = session.fromPartition(
                'sabbole-proxy-test',
                { cache: false }
            );
        }

        await proxyTestSession.closeAllConnections();

        await proxyTestSession.setProxy({
            proxyRules: `http=${host}:${port};https=${host}:${port}`
        });

        return await new Promise((resolve) => {
            let finished = false;
            let timer;

            const finish = (result) => {
                if (finished) return;
                finished = true;
                clearTimeout(timer);
                resolve(result);
            };

            const request = net.request({
                url: 'https://api.ipify.org?format=json',
                session: proxyTestSession
            });

            request.on('login', (authInfo, callback) => {
                if (authInfo.isProxy) {
                    callback(username, password);
                } else {
                    callback();
                }
            });

            request.on('response', (response) => {
                let body = '';

                response.on('data', chunk => {
                    body += chunk.toString();
                });

                response.on('end', () => {
                    if (response.statusCode !== 200) {
                        return finish({
                            ok: false,
                            message: `Proxy returned HTTP ${response.statusCode}.`
                        });
                    }

                    try {
                        const data = JSON.parse(body);

                        if (!data.ip) {
                            return finish({
                                ok: false,
                                message: 'External IP was not returned.'
                            });
                        }

                        finish({
                            ok: true,
                            message: 'Proxy is working.',
                            ip: data.ip
                        });
                    } catch {
                        finish({
                            ok: false,
                            message: 'Invalid response from IP service.'
                        });
                    }
                });
            });

            request.on('error', error => {
                finish({
                    ok: false,
                    message: error.message || 'Proxy connection failed.'
                });
            });

            timer = setTimeout(() => {
                request.abort();

                finish({
                    ok: false,
                    message: 'Proxy connection timed out.'
                });
            }, 18000);

            request.end();
        });

    } catch (error) {
        return {
            ok: false,
            message: error.message || 'Proxy test failed.'
        };
    }
}

ipcMain.handle('sabbole:proxies:list', () => readProxies().map(publicProxy));


ipcMain.handle('sabbole:proxies:add', async (_event, input) => {
    const clean = cleanProxy(input);

    const profiles = readProxies();

    // ???? ?? ??? IP ??? ???
    const duplicate = profiles.some(profile =>
        String(profile.host).trim().toLowerCase() ===
        clean.host.trim().toLowerCase()
    );

    if (duplicate) {
        throw new Error('This IP is already saved!');
    }

    // Save ?? ???? Proxy ?????
    const test = await testProxyConnection({
        ...clean,
        username: String(input.username || ''),
        password: String(input.password || '')
    });

    if (!test.ok) {
        throw new Error('Proxy not saved: ' + test.message);
    }

    const profile = {
        id: crypto.randomUUID(),
        ...clean,
        usernameEncrypted: input.username
            ? encryptSecret(String(input.username))
            : '',
        passwordEncrypted: input.password
            ? encryptSecret(String(input.password))
            : '',
        createdAt: new Date().toISOString(),
        lastStatus: 'Working',
        lastIP: test.ip || '',
        lastMessage: test.message,
        lastChecked: new Date().toISOString()
    };

    profiles.push(profile);
    writeJson(proxiesFile(), profiles);

    return {
        ...publicProxy(profile),
        status: 'Working',
        ip: test.ip || ''
    };
});



ipcMain.handle('sabbole:proxies:update', async (_event, input) => {
    if (!input || typeof input.id !== 'string') {
        throw new Error('Invalid proxy profile.');
    }

    const clean = cleanProxy(input);
    const profiles = readProxies();

    const index = profiles.findIndex(item => item.id === input.id);

    if (index < 0) {
        throw new Error('Proxy profile not found.');
    }

    const oldProfile = profiles[index];

    // ??? Username/Password ? ???? ?? ?? ?????? ???????? ????
    const username = typeof input.username === 'string'
        ? input.username
        : oldProfile.usernameEncrypted
            ? decryptSecret(oldProfile.usernameEncrypted)
            : '';

    const password = typeof input.password === 'string' && input.password.length > 0
        ? input.password
        : oldProfile.passwordEncrypted
            ? decryptSecret(oldProfile.passwordEncrypted)
            : '';

    // Update ?? ???? Proxy ?????
    const test = await testProxyConnection({
        ...clean,
        username,
        password
    });

    if (!test.ok) {
        throw new Error('Proxy update cancelled: ' + test.message);
    }

    profiles[index] = {
        ...oldProfile,
        ...clean,
        usernameEncrypted: username
            ? encryptSecret(username)
            : '',
        passwordEncrypted: password
            ? encryptSecret(password)
            : '',
        updatedAt: new Date().toISOString(),
        lastStatus: 'Working',
        lastIP: test.ip || '',
        lastMessage: test.message,
        lastChecked: new Date().toISOString()
    };

    writeJson(proxiesFile(), profiles);

    return {
        ...publicProxy(profiles[index]),
        status: 'Working',
        ip: test.ip || ''
    };
});


ipcMain.handle('sabbole:proxies:delete', (_event, id) => {
    if (typeof id !== 'string') throw new Error('Invalid proxy profile ID.');
    const profiles = readProxies();
    const updated = profiles.filter(item => item.id !== id);
    if (updated.length === profiles.length) throw new Error('Proxy profile not found.');
    writeJson(proxiesFile(), updated);
    return true;
});

ipcMain.handle('sabbole:proxies:test', async (_event, input) => {
    const clean = cleanProxy(input);

    return await testProxyConnection({
        ...clean,
        username: String(input.username || ''),
        password: String(input.password || '')
    });
});

ipcMain.handle('sabbole:proxies:recheck', async (_event, id) => {
    if (typeof id !== 'string') {
        throw new Error('Invalid proxy profile ID.');
    }

    const profiles = readProxies();
    const profile = profiles.find(item => item.id === id);

    if (!profile) {
        throw new Error('Proxy profile not found.');
    }

    const result = await testProxyConnection({
        host: profile.host,
        port: profile.port,
        username: profile.usernameEncrypted
            ? decryptSecret(profile.usernameEncrypted)
            : '',
        password: profile.passwordEncrypted
            ? decryptSecret(profile.passwordEncrypted)
            : ''
    });

    profile.lastStatus = result.ok ? 'Working' : 'Not Working';
    profile.lastIP = result.ip || '';
    profile.lastMessage = result.message;
    profile.lastChecked = new Date().toISOString();

    writeJson(proxiesFile(), profiles);

    return {
        ...result,
        status: profile.lastStatus,
        checkedAt: profile.lastChecked
    };
});


// Payment preferences only: no card numbers, CVV, passwords, UPI PINs or bank credentials.
function readPaymentMethods() {
    const data = readJson(paymentMethodsFile(), []);
    return Array.isArray(data) ? data : [];
}

function cleanPaymentMethod(input) {
    if (!input || typeof input !== 'object') throw new Error('Invalid payment preference.');
    const method = String(input.method || '').toUpperCase();
    const provider = String(input.provider || '').trim();
    const allowedMethods = [
        'PAYTMVPAQR',
        'PAYTMQR',
        'PHONEPEQR',
        'PAYUQR',
        'IRCQR',
        'IRCWA',
        'IRCTC_DC',
        'HDFCDB',
        'AMZPAYWAL',
        'AMZPAYBAL'
    ];
    if (!allowedMethods.includes(method)) {
        throw new Error('Select a valid payment method.');
    }
    return {method, provider: provider.slice(0, 80)};
}

function normalizeDefault(items, selectedId) {
    return items.map(item => ({ ...item, isDefault: item.id === selectedId }));
}

ipcMain.handle('sabbole:payments:list', () => readPaymentMethods());
ipcMain.handle('sabbole:payments:add', (_event, input) => {
    const clean = cleanPaymentMethod(input);
    let items = readPaymentMethods();
    const item = { id: crypto.randomUUID(), ...clean, isDefault: Boolean(input.isDefault) || items.length === 0, createdAt: new Date().toISOString() };
    items = item.isDefault ? normalizeDefault([...items, item], item.id) : [...items, item];
    writeJson(paymentMethodsFile(), items);
    return item;
});
ipcMain.handle('sabbole:payments:update', (_event, input) => {
    if (!input || typeof input.id !== 'string') throw new Error('Invalid payment preference.');
    const clean = cleanPaymentMethod(input);
    let items = readPaymentMethods();
    const index = items.findIndex(item => item.id === input.id);
    if (index < 0) throw new Error('Payment preference not found.');
    const updated = { ...items[index], ...clean, updatedAt: new Date().toISOString() };
    items[index] = updated;
    if (Boolean(input.isDefault)) items = normalizeDefault(items, updated.id);
    writeJson(paymentMethodsFile(), items);
    return items.find(item => item.id === updated.id);
});
ipcMain.handle('sabbole:payments:set-default', (_event, id) => {
    if (typeof id !== 'string') throw new Error('Invalid payment preference ID.');
    const items = readPaymentMethods();
    if (!items.some(item => item.id === id)) throw new Error('Payment preference not found.');
    writeJson(paymentMethodsFile(), normalizeDefault(items, id));
    return true;
});
ipcMain.handle('sabbole:payments:delete', (_event, id) => {
    const items = readPaymentMethods();
    const updated = items.filter(item => item.id !== id);
    if (updated.length === items.length) throw new Error('Payment preference not found.');
    if (!updated.some(item => item.isDefault) && updated.length) updated[0].isDefault = true;
    writeJson(paymentMethodsFile(), updated);
    return true;
});

// SABBOLE App Settings

const settingsFile = () => dataPath('app-settings.json');

function readAppSettings() {
    const value = readJson(settingsFile(), {});

    return {
        theme: value.theme === 'light' ? 'light' : 'dark',
        disableCSP: value.disableCSP === true,
        version: app.getVersion()
    };
}

function saveAppSettings(input) {
    const current = readJson(settingsFile(), {});

    const theme = input && Object.prototype.hasOwnProperty.call(input, 'theme')
        ? (input.theme === 'light' ? 'light' : 'dark')
        : (current.theme === 'light' ? 'light' : 'dark');

    const disableCSP = input && typeof input.disableCSP === 'boolean'
        ? input.disableCSP
        : current.disableCSP === true;

    const next = {
        ...current,
        theme,
        disableCSP,
        updatedAt: new Date().toISOString()
    };

    writeJson(settingsFile(), next);

    return readAppSettings();
}

// Get Settings
ipcMain.handle('sabbole:settings:get', () => {
    return readAppSettings();
});

// Save Settings and Apply Theme Everywhere
ipcMain.handle('sabbole:settings:save', (_event, input) => {
    const settings = saveAppSettings(input);

    BrowserWindow.getAllWindows().forEach(win => {
        win.webContents.send('sabbole:theme-changed', settings.theme);
    });

    return settings;
});

// Reset Settings and Apply Default Theme Everywhere
ipcMain.handle('sabbole:settings:reset', () => {
    writeJson(settingsFile(), {
        theme: 'dark',
        disableCSP: false,
        updatedAt: new Date().toISOString()
    });

    const settings = readAppSettings();

    BrowserWindow.getAllWindows().forEach(win => {
        win.webContents.send('sabbole:theme-changed', settings.theme);
    });

    return settings;
});

// Create Backup
ipcMain.handle('sabbole:settings:backup', async () => {
    const result = await dialog.showSaveDialog(mainWindow, {
        title: 'Save SABBOLE Tatkal Backup',
        defaultPath: 'SABBOLE-Tatkal-Backup.json',
        filters: [
            { name: 'JSON Backup', extensions: ['json'] }
        ]
    });

    if (result.canceled || !result.filePath) {
        return { cancelled: true };
    }

    const backup = {
        format: 'sabbole-tatkal-backup',
        version: 1,
        createdAt: new Date().toISOString(),
        data: {
            ids: readJson(idsFile(), []),
            tickets: readJson(ticketsFile(), []),
            proxies: readJson(proxiesFile(), []),
            payments: readJson(paymentMethodsFile(), []),
            settings: readJson(settingsFile(), { theme: 'dark' })
        }
    };

    writeJson(result.filePath, backup);

    return {
        cancelled: false,
        filePath: result.filePath
    };
});

// Restore Backup
ipcMain.handle('sabbole:settings:restore', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
        title: 'Select SABBOLE Tatkal Backup',
        properties: ['openFile'],
        filters: [
            { name: 'JSON Backup', extensions: ['json'] }
        ]
    });

    if (result.canceled || !result.filePaths.length) {
        return { cancelled: true };
    }

    const backup = JSON.parse(
        fs.readFileSync(result.filePaths[0], 'utf8')
    );

    if (
        !backup ||
        backup.format !== 'sabbole-tatkal-backup' ||
        !backup.data ||
        !Array.isArray(backup.data.ids) ||
        !Array.isArray(backup.data.tickets) ||
        !Array.isArray(backup.data.proxies) ||
        !Array.isArray(backup.data.payments)
    ) {
        throw new Error('Invalid SABBOLE Tatkal backup file.');
    }

    const targets = [
        [idsFile(), backup.data.ids],
        [ticketsFile(), backup.data.tickets],
        [proxiesFile(), backup.data.proxies],
        [paymentMethodsFile(), backup.data.payments],
        [
            settingsFile(),
            backup.data.settings &&
            typeof backup.data.settings === 'object'
                ? backup.data.settings
                : { theme: 'dark' }
        ]
    ];

    for (const [file, value] of targets) {
        writeJson(file, value);
    }

    return {
        cancelled: false,
        message: 'Backup restored. Close and reopen the app to refresh its data.'
    };
});
// ===============================
// SABBOLE WINDOWS AUTO START
// ===============================

function getAutoStartOptions() {
    return {
        path: process.execPath,
        args: app.isPackaged ? [] : [app.getAppPath()]
    };
}

// Get Auto Start Status
ipcMain.handle('sabbole:autostart:get', () => {
    if (process.platform !== 'win32') {
        return false;
    }

    const options = getAutoStartOptions();

    return app.getLoginItemSettings(options).openAtLogin;
});

// Enable / Disable Auto Start
ipcMain.handle('sabbole:autostart:set', (_event, enabled) => {
    if (process.platform !== 'win32') {
        throw new Error('Auto Start is supported only on Windows.');
    }

    if (typeof enabled !== 'boolean') {
        throw new Error('Invalid Auto Start value.');
    }

    const options = getAutoStartOptions();

    app.setLoginItemSettings({
        ...options,
        openAtLogin: enabled,
        enabled: true
    });

    return app.getLoginItemSettings(options).openAtLogin;
});

// ===============================
// SABBOLE AUTO UPDATE SYSTEM
// ===============================

autoUpdater.autoDownload = false;
autoUpdater.autoInstallOnAppQuit = true;

let showPromptOnAvailable = false;
let startupUpdateTimer = null;
let startupUpdateGateActive = false;
let startupLoginStarted = false;

function clearStartupUpdateTimer() {
    if (startupUpdateTimer) {
        clearTimeout(startupUpdateTimer);
        startupUpdateTimer = null;
    }
}

function continueStartupToLogin() {
    if (!startupUpdateGateActive || startupLoginStarted) return;

    // Update download/install ke dauran Login nahi khulega.
    if (installAfterDownload) {
        console.log(
            '[SABBOLE STARTUP] Login blocked: Update download/install in progress.'
        );
        return;
    }

    startupLoginStarted = true;
    clearStartupUpdateTimer();

    console.log('[SABBOLE STARTUP] Opening login window.');
    openLoginWindow();
}
let installAfterDownload = false;
let installationPopupProcess = null;

function startInstallationPopup() {
    if (installationPopupProcess) {
        return;
    }

    const helperPath = app.isPackaged
        ? path.join(process.resourcesPath, 'installation-popup.ps1')
        : path.join(__dirname, 'build', 'installation-popup.ps1');

    if (!fs.existsSync(helperPath)) {
        console.error('[SABBOLE UPDATE] Installation popup missing:', helperPath);
        return;
    }

    installationPopupProcess = spawn(
        'powershell.exe',
        [
            '-NoLogo',
            '-NoProfile',
            '-NonInteractive',
            '-ExecutionPolicy',
            'Bypass',
            '-STA',
            '-File',
            helperPath,
            '-ParentPid',
            String(process.pid)
        ],
        {
            windowsHide: false,
            stdio: 'ignore'
        }
    );

    installationPopupProcess.on('error', (error) => {
        console.error('[SABBOLE UPDATE] Installation popup error:', error);
        installationPopupProcess = null;
    });

    installationPopupProcess.on('exit', () => {
        installationPopupProcess = null;
    });

    console.log('[SABBOLE UPDATE] Installation popup started.');
}
// ??? ???? Windows ?? Update ?? ??????? ?????
function sendUpdateStatus(status, data = {}) {
    BrowserWindow.getAllWindows().forEach(win => {
        if (!win.isDestroyed()) {
            win.webContents.send('sabbole:update:status', {
                status,
                ...data
            });
        }
    });
}

// ??? Update Popup

function openUpdatePrompt(info) {
    if (updateWindow && !updateWindow.isDestroyed()) {
        updateWindow.focus();
        return;
    }

    if (updatePromptDismissedVersion === info.version) {
        continueStartupToLogin();
        return;
    }

    const { screen } = require('electron');
    const workArea = screen.getPrimaryDisplay().workArea;

    const popupWidth = 390;
    const popupHeight = 390;

    updateWindow = new BrowserWindow({
        width: popupWidth,
        height: popupHeight,

        x: workArea.x + Math.round((workArea.width - popupWidth) / 2),
        y: workArea.y + Math.round((workArea.height - popupHeight) / 2),

        resizable: false,
        minimizable: false,
        maximizable: false,
        frame: false,
        roundedCorners: true,
        transparent: true,
        backgroundColor: '#00000000',
        show: false,

        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: true
        }
    });

    const currentUpdateWindow = updateWindow;
    // Update prompt open hote hi Splash band karo.
    if (splashWindow && !splashWindow.isDestroyed()) {
        splashWindow.close();
        splashWindow = null;
    }
    currentUpdateWindow.loadFile(
        path.join(__dirname, 'update-dialog.html')
    );

    currentUpdateWindow.once('ready-to-show', () => {
        if (!currentUpdateWindow.isDestroyed()) {
            currentUpdateWindow.show();
        }
    });

    currentUpdateWindow.on('closed', () => {
        updatePromptDismissedVersion = info.version;

        if (updateWindow === currentUpdateWindow) {
            updateWindow = null;
        }

        continueStartupToLogin();
    });

    currentUpdateWindow.webContents.once('did-finish-load', () => {
        currentUpdateWindow.webContents.send(
            'sabbole:update:prompt-info',
            {
                version: info.version,
                currentVersion: app.getVersion()
            }
        );
    });
}


// Update ?????? ??
autoUpdater.on('update-available', (info) => {
    startupUpdateLog(
        `UPDATE AVAILABLE | version=${info.version} | startupPrompt=${showPromptOnAvailable}`
    );
    sendUpdateStatus('available', {
        version: info.version
    });

    if (showPromptOnAvailable) {
        clearStartupUpdateTimer();
        startupUpdateLog('Opening startup update prompt.');
        openUpdatePrompt(info);
    }

    showPromptOnAvailable = false;
});

// ??? ??? Update ???? ??
autoUpdater.on('update-not-available', (info) => {
    startupUpdateLog(
        `UPDATE NOT AVAILABLE | currentVersion=${info.version}`
    );
    showPromptOnAvailable = false;
    clearStartupUpdateTimer();

    sendUpdateStatus('not-available', {
        version: info.version
    });

    continueStartupToLogin();
});

// Download Progress
autoUpdater.on('download-progress', (progress) => {
    sendUpdateStatus('progress', {
        percent: Math.round(progress.percent)
    });
});

// Update Download + Silent Install + Automatic Relaunch
autoUpdater.on('update-downloaded', (info) => {
    sendUpdateStatus('downloaded', {
        version: info.version
    });

    if (installAfterDownload) {
        console.log('[SABBOLE UPDATE] Download complete. Starting installer popup...');

        startInstallationPopup();

        setTimeout(() => {
            autoUpdater.quitAndInstall(true, true);
        }, 1000);
    }
});

// Update Error
autoUpdater.on('error', (error) => {
    showPromptOnAvailable = false;
    installAfterDownload = false;
    clearStartupUpdateTimer();

    sendUpdateStatus('error', {
        message: error.message
    });
    startupUpdateLog(`UPDATE CHECK ERROR | ${error.message}`);
    console.error('[SABBOLE STARTUP] Update check failed:', error);
    continueStartupToLogin();
});
async function beginStartupFlow() {
    startupUpdateGateActive = true;

    try {
        // Dashboard ???? ??? load ???? ?? ???????
        await dashboardReadyPromise;

        // Development mode ??? Update Check skip
        if (!app.isPackaged) {
            console.log('[SABBOLE STARTUP] Development mode. Skipping update check.');
            continueStartupToLogin();
            return;
        }

        console.log('[SABBOLE STARTUP] Checking for updates...');
        startupUpdateLog(
            `STARTUP UPDATE CHECK STARTED | appVersion=${app.getVersion()}`
        );

        showPromptOnAvailable = true;

        // 30 ????? ??? ???? ???? ??? ?? Login ??? ??
        startupUpdateTimer = setTimeout(() => {
            startupUpdateLog('STARTUP UPDATE TIMEOUT after 30 seconds.');
            console.log('[SABBOLE STARTUP] Update check timed out.');
            showPromptOnAvailable = false;
            continueStartupToLogin();
        }, 30000);

        await autoUpdater.checkForUpdates();

    } catch (error) {
        showPromptOnAvailable = false;
        clearStartupUpdateTimer();
        startupUpdateLog(`UPDATE CHECK ERROR | ${error.message}`);
        console.error('[SABBOLE STARTUP] Update check failed:', error);
        continueStartupToLogin();
    }
}
// Update Check
ipcMain.handle('sabbole:update:check', async () => {
    if (!app.isPackaged) {
        throw new Error(
            'Auto Update ???? installed application ??? ??? ??????'
        );
    }

    showPromptOnAvailable = false;

    return await autoUpdater.checkForUpdates();
});

// ?????? Download API
ipcMain.handle('sabbole:update:download', async () => {
    if (!app.isPackaged) {
        throw new Error('???? SABBOLE ?? installed version ??????');
    }

    return await autoUpdater.downloadUpdate();
});

// ??? Download + Automatic Install API
ipcMain.handle('sabbole:update:download-and-install', async () => {
    if (!app.isPackaged) {
        throw new Error('Installed application required.');
    }

    installAfterDownload = true;

    try {
        return await autoUpdater.downloadUpdate();
    } catch (error) {
        installAfterDownload = false;
        throw error;
    }
});

// ?????? Install API
ipcMain.handle('sabbole:update:install', () => {
    if (!app.isPackaged) {
        throw new Error('Installed application required.');
    }

    autoUpdater.quitAndInstall();
    return true;
});

ipcMain.handle('sabbole:get-version', () => {
    return app.getVersion();
});
app.whenReady().then(async () => {
    console.log('[SABBOLE VERSION] Electron:', process.versions.electron);
    console.log('[SABBOLE VERSION] Chromium:', process.versions.chrome);
    createTray();
    createMainWindow();

    // Dashboard UI ready ???? ?? ??? Startup Flow ???? ????
    beginStartupFlow();

    app.on('activate', () => {
        if (!mainWindow || mainWindow.isDestroyed()) {
            createMainWindow();
        }

        if (customerAuthenticated) {
            dashboardReadyPromise.then(() => {
                if (mainWindow && !mainWindow.isDestroyed()) {
                    mainWindow.show();
                    mainWindow.focus();
                }
            });
        } else {
            openLoginWindow();
        }
    });
});


app.on('window-all-closed', () => {
    // if (process.platform !== 'darwin') app.quit();
});


















































