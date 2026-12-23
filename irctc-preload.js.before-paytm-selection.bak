const { ipcRenderer } = require('electron');
console.log('[SABBOLE TEST] IRCTC Preload Loaded');
function isTrustedEvent(event) {
  return event.isTrusted === true;
}
document.addEventListener('click', event => {
    console.log('[SABBOLE TRUST CHECK]', {
        trusted: event.isTrusted,
        target: event.target?.tagName,
        text: event.target?.innerText?.trim()?.slice(0, 80),
        url: location.href
    }, true);
}, true);

let bookingData = null;
let loginFlowStarted = false;
let verifyUserTaskStarted = false;
let journeyFlowStarted = false;
let loadJourneyDetailsTaskStarted = false;
let selectJourneyTaskStarted = false;
let fillPassengerDetailsTaskStarted = false;
let continuePassengerDetailsTaskStarted = false;
let finalBookingClicked = false;
let reviewBookingWatcherStarted = false;
let paymentGatewayWatcherStarted = false;
let paymentGatewaySelectionRunning = false;
let premiumFareApprovalPending = false;
let premiumFareApprovalResolver = null;
let premiumFareApprovalPromise = null;
let bookingErrorRetryRunning = false;
let bookingConfirmationObserver = null;
let bookingErrorObserver = null;
// =======================================
// PASSENGER PAGE OBSERVER VARIABLES
// =======================================
let popupTimer = false;
let clientIPIssue = false;
let passengerObserver = null;
let confirmationStop = false;
let passengerSubmitRetryRunning = false;
let passengerRouteWatcher = null;

// (function () {
//     'use strict';
//     if (window.GOD_STEALTH_FINAL) return;
//     window.GOD_STEALTH_FINAL = true;
//     // console.log('%c GOD STEALTH + ORIGINAL MUTATION LISTENER 2025 → TU AB INVINCIBLE HAI! ', 'background:#000;color:#0ff;font-size:20px;padding:10px;font-weight:bold');
//     // ==================================================================
//     // 1. TERA FULL STEALTH FUNCTION (bilkul waise hi)
//     // ==================================================================
//     function activateFullStealth() {
//         Object.defineProperty(navigator, 'webdriver', { get: () => undefined, configurable: true });
//         if (!window.chrome) {
//             window.chrome = {
//                 runtime: { connect: () => ({}), sendMessage: () => Promise.resolve({}), onConnect: { addListener: () => {} }, onMessage: { addListener: () => {} } },
//                 loadTimes: () => ({ firstPaintTime: Date.now() - Math.random() * 5000, requestTime: Date.now() - Math.random() * 10000 }),
//                 csi: () => ({ onloadT: Date.now() - Math.random() * 3000, pageT: Date.now() - Math.random() * 2000 }),
//                 app: {}
//             };
//         }
//         // Sab automation flags kill
//         ['__webdriver', 'webdriver', '__webdriver_function', '__webdriver_script', '__webdriver_evaluate', '__webdriver_unwrapped', 'callPhantom', '_phantom', '__nightmare', '_selenium', 'domAutomation', 'domAutomationController'].forEach(f => {
//             delete navigator[f]; delete window[f];
//         });
//         Object.defineProperty(navigator, 'plugins', { get: () => {
//             const p = []; for (let i = 0; i < 6; i++) p.push({ name: `Plugin ${i+1}`, filename: `plugin${i+1}.dll`, description: `Desc ${i+1}` });
//             return p;
//         }, configurable: true });
//         Object.defineProperty(navigator, 'languages', { get: () => ['en-US', 'en', 'hi-IN'], configurable: true });
//         Object.defineProperty(navigator, 'permissions', { get: () => ({ query: () => Promise.resolve({ state: 'granted', onchange: null }) }), configurable: true });
//         const origLog = console.log;
//         console.log = function (...args) {
//             if (args[0] && typeof args[0] === 'string' && /automation|bot|webdriver|stealth/i.test(args[0])) return;
//             origLog.apply(console, args);
//         };
//         const origNow = performance.now;
//         performance.now = () => origNow.call(performance) + (Math.random() * 10 - 5);
//     }
//     activateFullStealth();
//     // ==================================================================
//     // 2. ORIGINAL mutation-listener.js EXACT BEHAVIOUR (jo tune di thi)
//     // ==================================================================
//     window.__webdriver_attribute = function(json) {
//         // Ye function bahar se call hoga ya console mein dikhega
//         // Real undetected-chromedriver mein ye Python ko bhejta hai, yahan hum log kar denge
//         console.log('%c[Original Mutation Listener] Attribute Changed →', 'color:#0f0;font-weight:bold', JSON.parse(json));
//     };
//     (function () {
//         const observer = new MutationObserver((mutations) => {
//             for (const mutation of mutations) {
//                 if (mutation.type === 'attributes') {
//                     if (mutation.attributeName === "data-__webdriver_id") {
//                         break;
//                     }
//                     const curr = mutation.target.getAttribute(mutation.attributeName);
//                     let id = mutation.target.dataset.__webdriver_id;
//                     if (!id) {
//                         id = Math.random().toString(36).substring(2) + Date.now().toString(36);
//                         mutation.target.dataset.__webdriver_id = id;
//                     }
//                     const json = JSON.stringify({
//                         'target': id,
//                         'name': mutation.attributeName,
//                         'value': curr,
//                         'oldValue': mutation.oldValue
//                     });
//                     // Exact original behaviour
//                     __webdriver_attribute(json);
//                 }
//             }
//         });
//         observer.observe(document, {
//             attributes: true,
//             attributeOldValue: true,
//             characterData: true,
//             characterDataOldValue: true,
//             childList: true,
//             subtree: true
//         });
//         console.log('%c ORIGINAL mutation-listener.js SUCCESSFULLY INJECTED (Exact undetected-chromedriver style)', 'color:#ff0;background:#000;padding:5px;font-weight:bold');
//     })();
//     // ==================================================================
//     // 3. Extra GOD Level Protections (Canvas, WebGL, CDC)
//     // ==================================================================
//     const blockFP = () => {
//         const orig = HTMLCanvasElement.prototype.getContext;
//         HTMLCanvasElement.prototype.getContext = function () {
//             if (arguments[0] === 'webgl' || arguments[0] === 'webgl2') return null;
//             const ctx = orig.apply(this, arguments);
//             if (ctx && ctx.getImageData) {
//                 const old = ctx.getImageData;
//                 ctx.getImageData = function () {
//                     const data = old.apply(this, arguments);
//                     for (let i = 0; i < data.data.length; i += 4) data.data[i] += Math.floor(Math.random() * 9) - 4;
//                     return data;
//                 };
//             }
//             return ctx;
//         };
//     };
//     blockFP();
//     delete window.cdc_adoQpoasnfa76pfcZLmcfl_Array;
//     delete window.cdc_adoQpoasnfa76pfcZLmcfl_Promise;
//     delete window.cdc_adoQpoasnfa76pfcZLmcfl_Symbol;
//     // ==================================================================
//     // FINAL MESSAGE
//     // ==================================================================
//     setTimeout(() => {
//         console.log('%c GOD STEALTH 2025 + ORIGINAL MUTATION LISTENER → FULLY ACTIVE! TICKET 100% PAKKA ', 'background:#0f0;color:#000;font-size:24px;padding:15px;font-weight:bold');
//     }, 3000);
// })();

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
      // अगर समय गुजर चुका है तो तुरंत return
      if (diff <= 0) return resolve(true);
      // exact delay तक wait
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
//   ipcRenderer.send('sabbole:focus-lock:start');
    // -------------------------
  // STICKY INPUT FOCUS LOCK
  // -------------------------
//   window.__sabboleHumanTypingFocusLock = element;
//   if (!window.__sabboleHumanTypingFocusHandler) {
//     window.__sabboleHumanTypingFocusHandler = function(event) {
//       const lockedInput = window.__sabboleHumanTypingFocusLock;
//       if (!lockedInput || !lockedInput.isConnected) return;
//       // Input ke bahar mouse click hone par focus lock rakho.
//       if (
//         event.target !== lockedInput &&
//         !lockedInput.contains(event.target)
//       ) {
//         event.preventDefault();
//         lockedInput.focus({ preventScroll: true });
//       }
//     };
//     document.addEventListener(
//       "mousedown",
//       window.__sabboleHumanTypingFocusHandler,
//       true
//     );
//   }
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
function generateSimilarChar(correct) {
  const closeKeys = {
    "a": "qwsz",
    "b": "vghn",
    "c": "xdfv",
    "d": "serfcx",
    "e": "wsdfr",
    "f": "drtgcv",
    "g": "ftyhbv",
    "h": "gyujnb",
    "i": "uokjl",
    "j": "uikmnh",
    "k": "ijolm",
    "l": "kop",
    "m": "njk",
    "n": "bhjm",
    "o": "ipkl",
    "p": "ol",
    "q": "wa",
    "r": "etdf",
    "s": "wedxz",
    "t": "ryfgh",
    "u": "yihj",
    "v": "cfgb",
    "w": "qase",
    "x": "zsdc",
    "y": "tugh",
    "z": "asx",
    // Number row neighbors
    "1": "024",
    "2": "0135",
    "3": "246",
    "4": "1357",
    "5": "2468",
    "6": "3579",
    "7": "468",
    "8": "579",
    "9": "068",
    "0": "129"
  };
  correct = correct.toLowerCase();
  if (!closeKeys[correct]) return correct;
  const options = closeKeys[correct];
  return options[Math.floor(Math.random() * options.length)];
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
async function simulateFastClick(element) {
  if (!element) return false;
  if (!element.isConnected) return false;

  // =========================================================
  // LI -> SPAN
  // =========================================================
  if (element.tagName.toLowerCase() === "li") {
    const span = element.querySelector("span");
    if (span) element = span;
  }

  if (!element || !element.isConnected) {
    return false;
  }

  // =========================================================
  // BASIC ELEMENT STATE
  // =========================================================
  const tag = element.tagName.toLowerCase();
  const type = (element.type || "").toLowerCase();

  if (
    element.disabled ||
    element.getAttribute("aria-disabled") === "true"
  ) {
    return false;
  }

  // =========================================================
  // CHECK VISIBILITY
  // =========================================================
  let rect = element.getBoundingClientRect();

  const isVisible =
    rect.width > 0 &&
    rect.height > 0 &&
    rect.bottom > 0 &&
    rect.top < window.innerHeight &&
    rect.right > 0 &&
    rect.left < window.innerWidth;

  // =========================================================
  // SCROLL INTO VIEW
  // =========================================================
  if (!isVisible) {
    element.scrollIntoView({
      behavior: "smooth",
      block: "center",
      inline: "center"
    });

    await waitForScrollEnd();

    if (!element.isConnected) {
      return false;
    }
  }

  // =========================================================
  // GET FINAL RECT
  // =========================================================
  rect = element.getBoundingClientRect();

  if (
    rect.width <= 0 ||
    rect.height <= 0
  ) {
    return false;
  }

  const padding = Math.min(
    10,
    rect.width / 4,
    rect.height / 4
  );

  const targetX =
    rect.left +
    padding +
    Math.random() *
      Math.max(0, rect.width - padding * 2);

  const targetY =
    rect.top +
    padding +
    Math.random() *
      Math.max(0, rect.height - padding * 2);

  const overshootX =
    targetX +
    (Math.random() > 0.5 ? 12 : -12);

  const overshootY =
    targetY +
    (Math.random() > 0.5 ? 12 : -12);

  // =========================================================
  // SAVE ORIGINAL STATE
  // =========================================================
  const checkboxWasChecked =
    type === "checkbox"
      ? element.checked
      : null;

  const radioWasChecked =
    type === "radio"
      ? element.checked
      : null;

  // =========================================================
  // EVENT HELPER
  // =========================================================
  function fire(eventType, x, y) {
    if (!element.isConnected) return;

    element.dispatchEvent(
      new MouseEvent(eventType, {
        bubbles: true,
        cancelable: true,
        view: window,

        clientX: x,
        clientY: y,

        screenX: window.screenX + x,
        screenY: window.screenY + y,

        pageX: window.scrollX + x,
        pageY: window.scrollY + y,

        button: 0,
        buttons: 1,
        detail: 1
      })
    );
  }

  // =========================================================
  // POINTER EVENT HELPER
  // =========================================================
  function firePointer(eventType, x, y) {
    if (!element.isConnected) return;

    try {
      element.dispatchEvent(
        new PointerEvent(eventType, {
          bubbles: true,
          cancelable: true,
          view: window,

          clientX: x,
          clientY: y,

          screenX: window.screenX + x,
          screenY: window.screenY + y,

          pointerId: 1,
          pointerType: "mouse",
          isPrimary: true,

          button: eventType === "pointerdown" ? 0 : 0,
          buttons: eventType === "pointerup" ? 0 : 1
        })
      );
    } catch {
      // Fallback for environments where PointerEvent
      // is unavailable.
      fire(
        eventType.replace("pointer", "mouse"),
        x,
        y
      );
    }
  }

  // =========================================================
  // CURVED POINTER MOVEMENT
  // =========================================================
  async function curvedMove(
    fromX,
    fromY,
    toX,
    toY,
    steps = 5 + Math.random() * 4
  ) {
    steps = Math.max(1, Math.floor(steps));

    for (let i = 0; i < steps; i++) {
      if (!element.isConnected) return;

      const t = (i + 1) / steps;

      const ease =
        t < 0.5
          ? 4 * t * t * t
          : 1 - Math.pow(-2 * t + 2, 3) / 2;

      const curveOffset =
        (Math.random() - 0.5) * 25;

      const x =
        fromX +
        (toX - fromX) * ease +
        Math.random() *
          0.8 *
          (Math.random() > 0.5 ? 1 : -1);

      const y =
        fromY +
        (toY - fromY) * ease +
        curveOffset * 0.05;

      firePointer("pointermove", x, y);
      fire("mousemove", x, y);

      // Browser ko event processing ka chance
      await new Promise(resolve =>
        requestAnimationFrame(resolve)
      );
    }
  }

  // =========================================================
  // REMOVE OLD FOCUS
  // =========================================================
  const old = document.activeElement;

  if (
    old &&
    old !== element &&
    typeof old.blur === "function"
  ) {
    try {
      old.blur();
    } catch (err) {
      console.warn("Old element blur error:", err);
    }
  }

  // =========================================================
  // MOVE TO ELEMENT
  // =========================================================
  await curvedMove(
    0,
    0,
    overshootX,
    overshootY
  );

  if (!element.isConnected) return false;

  // =========================================================
  // MOUSE ENTER / OVER
  // =========================================================
  fire("mouseenter", overshootX, overshootY);
  fire("mouseover", overshootX, overshootY);

  // =========================================================
  // MOVE TO FINAL POSITION
  // =========================================================
  await curvedMove(
    overshootX,
    overshootY,
    targetX,
    targetY
  );

  if (!element.isConnected) return false;

  fire("mousemove", targetX, targetY);

  // =========================================================
  // FOCUS
  // =========================================================
  try {
    element.focus?.();
  } catch (err) {
    console.warn("Element focus error:", err);
  }

  // =========================================================
  // CLICK EVENT SEQUENCE
  // =========================================================
  firePointer(
    "pointerdown",
    targetX,
    targetY
  );

  fire(
    "mousedown",
    targetX,
    targetY
  );

  firePointer(
    "pointerup",
    targetX,
    targetY
  );

  fire(
    "mouseup",
    targetX,
    targetY
  );

  fire(
    "click",
    targetX,
    targetY
  );

  // =========================================================
  // CHECKBOX HANDLING
  // =========================================================
  if (
    type === "checkbox" &&
    element.isConnected
  ) {
    const desiredState =
      !checkboxWasChecked;

    // Agar event handler ne already toggle kar diya
    // hai to dobara toggle nahi karenge.
    if (
      element.checked !== desiredState
    ) {
      const descriptor =
        Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          "checked"
        );

      if (descriptor?.set) {
        descriptor.set.call(
          element,
          desiredState
        );
      } else {
        element.checked = desiredState;
      }

      element.dispatchEvent(
        new Event("input", {
          bubbles: true
        })
      );

      element.dispatchEvent(
        new Event("change", {
          bubbles: true
        })
      );
    }
  }

  // =========================================================
  // RADIO HANDLING
  // =========================================================
  if (
    type === "radio" &&
    element.isConnected &&
    !element.checked
  ) {
    const descriptor =
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "checked"
      );

    if (descriptor?.set) {
      descriptor.set.call(
        element,
        true
      );
    } else {
      element.checked = true;
    }

    element.dispatchEvent(
      new Event("input", {
        bubbles: true
      })
    );

    element.dispatchEvent(
      new Event("change", {
        bubbles: true
      })
    );
  }

  // =========================================================
  // BUTTON FORM HANDLING
  // =========================================================
  if (
    tag === "button" &&
    type !== "submit" &&
    element.isConnected
  ) {
    const form = element.closest("form");

    if (form) {
      form.dispatchEvent(
        new Event("submit", {
          bubbles: true,
          cancelable: true
        })
      );
    }
  }

  // =========================================================
  // ANCHOR HANDLING
  // =========================================================
  // Existing behavior preserve kiya gaya hai.
  if (
    tag === "a" &&
    element.href &&
    element.isConnected
  ) {
    window.location.href = element.href;
  }

  // =========================================================
  // FINAL FOCUS
  // =========================================================
  if (element.isConnected) {
    try {
      element.focus?.();
    } catch (err) {
      console.warn(
        "Final element focus error:",
        err
      );
    }
  }
  return true;
}

// Zoom In
function zoomIn() {
    const currentZoom = parseFloat(document.documentElement.dataset.sabboleZoom || "1");
    const newZoom = Math.min(currentZoom + 0.1, 2);
    document.documentElement.dataset.sabboleZoom = newZoom;
    document.body.style.zoom = newZoom;
}
// Zoom Out
function zoomOut() {
    const currentZoom = parseFloat(document.documentElement.dataset.sabboleZoom || "1");
    const newZoom = Math.max(currentZoom - 0.25, 0.5);
    document.documentElement.dataset.sabboleZoom = newZoom;
    document.body.style.zoom = newZoom;
}
// Reset
function zoomReset() {
    document.documentElement.dataset.sabboleZoom = "1";
    document.body.style.zoom = "1";
}

// Screen size ke hisaab se visible Continue button dhoondhna
function getVisibleContinueButton() {

    // à¤•à¥‡à¤µà¤² Passenger page à¤ªà¤° Continue à¤–à¥‹à¤œà¥‡à¤‚
    if (
        window.location.pathname !==
        '/nget/booking/psgninput'
    ) {
        return null;
    }

    const buttons = Array.from(
        document.querySelectorAll(
            'button.train_Search.btnDefault, button.mob-bot-btn.search_btn'
        )
    );

    return buttons.find(button => {

        const style = getComputedStyle(button);
        const rect = button.getBoundingClientRect();

        return (
            button.innerText.trim().toLowerCase() === 'continue' &&
            style.display !== 'none' &&
            style.visibility !== 'hidden' &&
            Number(style.opacity) > 0 &&
            rect.width > 0 &&
            rect.height > 0 &&
            !button.disabled
        );

    }) || null;
}
// à¤•à¥‡à¤µà¤² Review Booking page à¤•à¤¾ visible Continue button à¤¢à¥‚à¤à¤¢à¤¨à¤¾
function getVisibleReviewContinueButton() {

    if (
        window.location.pathname !==
        '/nget/booking/reviewBooking'
    ) {
        return null;
    }

    const buttons = Array.from(
        document.querySelectorAll(
            'button.train_Search.btnDefault, button.mob-bot-btn.search_btn'
        )
    );

    return buttons.find(button => {

        const style = getComputedStyle(button);
        const rect = button.getBoundingClientRect();

        return (
            button.innerText.trim().toLowerCase() === 'continue' &&
            style.display !== 'none' &&
            style.visibility !== 'hidden' &&
            Number(style.opacity) > 0 &&
            rect.width > 0 &&
            rect.height > 0 &&
            !button.disabled
        );

    }) || null;
}
// Payment Page à¤ªà¤° à¤¦à¤¿à¤–à¤¾à¤ˆ à¤¦à¥‡à¤¨à¥‡ à¤µà¤¾à¤²à¥‡ elements à¤ªà¤¹à¤šà¤¾à¤¨à¤¨à¤¾
function isPaymentElementVisible(element) {
    if (!element || !element.isConnected) return false;

    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();

    return (
        style.display !== 'none' &&
        style.visibility !== 'hidden' &&
        Number(style.opacity) > 0 &&
        rect.width > 0 &&
        rect.height > 0
    );
}

// Payment Category à¤¢à¥‚à¤‚à¤¢à¤¨à¤¾
function findPaymentCategory(categoryName) {
    return Array.from(
        document.querySelectorAll('.bank-type')
    ).find(element =>
        isPaymentElementVisible(element) &&
        element.innerText.trim() === categoryName
    ) || null;
}

function findPaymentProvider(providerName) {
    const normalize = value => String(value || '')
        .trim()
        .toLowerCase()
        .replace(/\s+/g, ' ');

    return Array.from(
        document.querySelectorAll('.border-all.no-pad')
    ).filter(isPaymentElementVisible).find(element => {
        const firstLine = element.innerText
            .trim()
            .split('\n')[0]
            .trim();

        return normalize(firstLine) === normalize(providerName);
    }) || null;
}

// à¤à¤• Payment Gateway à¤•à¥‹ à¤¸à¥à¤°à¤•à¥à¤·à¤¿à¤¤ à¤¤à¤°à¥€à¤•à¥‡ à¤¸à¥‡ Select à¤”à¤° Verify à¤•à¤°à¤¨à¤¾


async function trySelectPaymentGateway(categoryName, providerName, navigationState) {
    console.log('[SABBOLE PAYMENT] Trying gateway:', {
        category: categoryName,
        provider: providerName,
        screen: navigationState.screen,
        currentCategory: navigationState.category
    });

    const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

    const getContinueButton = () => Array.from(
        document.querySelectorAll('button.mob-bot-btn.search_btn')
    ).find(button =>
        button.textContent.trim().toLowerCase() === 'continue' &&
        !button.disabled &&
        isPaymentElementVisible(button)
    ) || null;

    const getBackArrow = () => document.querySelector('.bank-top-header .fa.fa-long-arrow-left');

    const waitFor = async (callback, timeout = 1000) => {
        const start = Date.now();

        while (Date.now() - start < timeout) {
            const result = callback();
            if (result) return result;
            await sleep(200);
        }

        return null;
    };

    // Provider pehle check karo.
    let provider = findPaymentProvider(providerName);

    if (!provider) {

        // Provider screen par hain aur doosri category chahiye.
        if (navigationState.screen === 'provider' &&
            navigationState.category !== categoryName) {

            const backArrow = getBackArrow();

            if (!isPaymentElementVisible(backArrow)) {
                console.log('[SABBOLE PAYMENT] Back Arrow unavailable.');
                return false;
            }

            console.log('[SABBOLE PAYMENT] Returning to Payment Type screen.');

            await simulateClick(backArrow);

            // Sirf ek Back click. Dobara Back nahi dabana.
            await sleep(500);

            navigationState.screen = 'category';
            navigationState.category = null;

            console.log('[SABBOLE PAYMENT] Payment Type screen assumed.');
        }

        // Same category hai to dobara category click nahi karna.
        if (navigationState.screen === 'provider' &&
            navigationState.category === categoryName) {

            console.log('[SABBOLE PAYMENT] Same category; checking provider directly.');

            return false;
        }

        // Payment Type screen par required category select karo.
        const category = findPaymentCategory(categoryName);

        if (!category) {
            console.log('[SABBOLE PAYMENT] Category unavailable:', categoryName);
            return false;
        }

        await simulateClick(category);

        console.log('[SABBOLE PAYMENT] Payment Type clicked:', categoryName);

        navigationState.category = categoryName;

        // Mobile: Continue button; Desktop: provider direct visible.
        const nextStep = await waitFor(() => {
            // Mobile screen par Continue ko pehle check karo.
            const continueButton = getContinueButton();

            if (continueButton) {
                return { type: 'continue', element: continueButton };
            }

            // Desktop par provider direct visible ho sakta hai.
            const visibleProvider = findPaymentProvider(providerName);

            if (visibleProvider) {
                return { type: 'provider', element: visibleProvider };
            }

            return null;
        }, 500);
        if (!nextStep) {
            console.log('[SABBOLE PAYMENT] Provider screen did not open.');
            return false;
        }

        if (nextStep.type === 'continue') {
            await simulateClick(nextStep.element);

            console.log('[SABBOLE PAYMENT] Small screen Continue clicked.');

            navigationState.screen = 'provider';
        } else {
            navigationState.screen = 'provider';
            provider = nextStep.element;
        }

        // Required provider ka wait.
        provider = await waitFor(
            () => findPaymentProvider(providerName),
            500
        );
    }

    if (!provider) {
        console.log('[SABBOLE PAYMENT] Provider unavailable:', providerName);
        return false;
    }

    if (provider.classList.contains('dull-back')) {
        console.log('[SABBOLE PAYMENT] Gateway already selected:', providerName);
        return true;
    }

    await simulateClick(provider);

    console.log('[SABBOLE PAYMENT] Provider clicked:', providerName);

    const verified = await waitFor(() => {
        const updatedProvider = findPaymentProvider(providerName);

        return updatedProvider &&
            updatedProvider.classList.contains('dull-back')
            ? updatedProvider
            : null;
    }, 500);

    if (verified) {
        console.log('[SABBOLE PAYMENT] Gateway selection verified:', providerName);
        return true;
    }

    console.log('[SABBOLE PAYMENT] Gateway selection not verified:', providerName);
    return false;
}

function getPaymentGatewayDetails(paymentCode) {
    const code = String(paymentCode || '')
        .trim()
        .toUpperCase();

    const gatewayMap = {
        // Paytm VPA
        PAYTMVPAQR: {
            category: 'Multiple Payment Service',
            provider: 'Paytm'
        },
        PAYTMQR: {
            category: 'BHIM/ UPI/ USSD',
            provider: 'Paytm UPI'
        },
        // PhonePe
        PHONEPEQR: {
            category: 'Multiple Payment Service',
            provider: 'PhonePe'
        },
        // PayU
        PAYUQR: {
            category: 'Multiple Payment Service',
            provider: 'PayU'
        },
        // IRCTC iPay UPI
        IRCQR: {
            category: 'IRCTC iPay (Credit Card/Debit Card/UPI)',
            provider: 'IRCTC iPay New'
        },
        // IRCTC iPay Cards
        IRCTC_DC: {
            category: 'IRCTC iPay (Credit Card/Debit Card/UPI)',
            provider: 'Credit cards/Debit cards/Netbanking/UPI (Powered By IRCTC)'
        },

        // IRCTC eWallet
        IRCWA: {
            category: 'E-Wallet (Instant Payment)',
            provider: 'Note: An amount of â‚¹ 10 + Applicable GST will be deducted as IRCTC eWallet service charge.'
        },

        // HDFC
        HDFCDB: {
            category: 'Payment Gateway / Credit Card / Debit Card',
            provider: 'Visa/Master Card(Powered By HDFC BANK)'
        },

        // Amazon Pay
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
const paymentTestCodes = [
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

for (const code of paymentTestCodes) {
    console.log(
        '[SABBOLE PAYMENT TEST]',
        code,
        getPaymentGatewayDetails(code)
    );
}
// Primary à¤”à¤° Backup Payment à¤•à¥‡ à¤…à¤¨à¥à¤¸à¤¾à¤° Gateway Fallback
async function selectPreferredPaymentGateway() {
    if (paymentGatewaySelectionRunning) {
        console.log('[SABBOLE PAYMENT] Selection already running.');
        return false;
    }

    paymentGatewaySelectionRunning = true;

    try {
        const ticket = bookingData?.ticket || {};

        const primaryCode = String(
            ticket.paymentPreference || ''
        ).trim().toUpperCase();

        const backupCode = String(
            ticket.backupPaymentPreference || ''
        ).trim().toUpperCase();

        console.log('[SABBOLE PAYMENT] Starting selection:', {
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

            const gateway = getPaymentGatewayDetails(code);

            if (!gateway) {
                console.log('[SABBOLE PAYMENT] Unknown payment code:', code);
                return false;
            }

            console.log('[SABBOLE PAYMENT] Checking:', code, gateway);

            return await trySelectPaymentGateway(
                gateway.category,
                gateway.provider,
                navigationState
            );
        }
        
        // Primary Paytm à¤¹à¥‹à¤¨à¥‡ à¤ªà¤° à¤µà¤¿à¤¶à¥‡à¤· fallback à¤•à¥à¤°à¤®
        const paytmCodes = [
            'PAYTMQR',
            'PAYTMVPAQR'
        ];

        const isPaytmPrimary = paytmCodes.includes(primaryCode);

        if (isPaytmPrimary) {
            const paytmFallbackCodes = [
                'PAYTMQR',
                'PAYTMVPAQR',
                // PhonePe
                'PHONEPEQR',
                // PayU
                'PAYUQR'
            ];

            for (const code of paytmFallbackCodes) {
                if (await tryCode(code)) {
                    console.log(
                        '[SABBOLE PAYMENT] Gateway selected:',
                        code
                    );
                    return true;
                }
            }

        } else {
            // Non-Paytm Primary: à¤ªà¤¹à¤²à¥‡ Primary Payment à¤†à¤œà¤®à¤¾à¤à¤
            if (await tryCode(primaryCode)) {
                console.log(
                    '[SABBOLE PAYMENT] Primary gateway selected.'
                );
                return true;
            }
        }

        // à¤¸à¤­à¥€ à¤®à¤¾à¤®à¤²à¥‹à¤‚ à¤®à¥‡à¤‚ à¤†à¤–à¤¿à¤°à¥€ à¤µà¤¿à¤•à¤²à¥à¤ª Saved Backup Payment
        if (backupCode && await tryCode(backupCode)) {
            console.log('[SABBOLE PAYMENT] Backup gateway selected:', backupCode);
            return true;
        }

        console.log(
            '[SABBOLE PAYMENT] No configured available gateway found.'
        );

        return false;

    } catch (error) {
        console.error('[SABBOLE PAYMENT] Selection error:', error);
        return false;

    } finally {
        paymentGatewaySelectionRunning = false;
    }
}

// Review Booking page par Continue button click karna
async function clickReviewBookingContinueButton() {
    console.log('[SABBOLE REVIEW] Checking Review Booking page...');

    if (window.location.pathname !== '/nget/booking/reviewBooking') {
        console.log('[SABBOLE REVIEW] Review Booking page not detected.');
        return false;
    }

    const button = getVisibleReviewContinueButton();

    if (!button) {
        console.log('[SABBOLE REVIEW] Continue button not found.');
        return false;
    }

    console.log('[SABBOLE REVIEW] Continue button found.');

    await simulateClick(button);

    console.log('[SABBOLE REVIEW] Continue button clicked. Waiting for next page...');

    const nextPageLoaded = await new Promise(resolve => {
        const startTime = Date.now();

        const checkPage = setInterval(() => {
            if (
                window.location.pathname !==
                '/nget/booking/reviewBooking'
            ) {
                clearInterval(checkPage);
                resolve(true);
                return;
            }

            if (Date.now() - startTime >= 15000) {
                clearInterval(checkPage);
                resolve(false);
            }
        }, 250);
    });

    if (!nextPageLoaded) {
        console.log('[SABBOLE REVIEW] Next page loading timeout.');
        return false;
    }

    console.log('[SABBOLE REVIEW] Next page detected successfully.');

    return true;
}
// Review Booking page ko bina reload detect karna
function startReviewBookingWatcher() {
    if (reviewBookingWatcherStarted) return;

    reviewBookingWatcherStarted = true;

    let reviewStatusSent = false;
    let seatStatusSent = false;
    let fareDebugSent = false;
    console.log('[SABBOLE REVIEW] Waiting for Review Booking page...');

    const reviewWatcher = setInterval(async () => {

        if (
            window.location.pathname !==
            '/nget/booking/reviewBooking'
        ) {
            return;
        }

        if (!reviewStatusSent) {
            reviewStatusSent = true;

            ipcRenderer.send(
                'sabbole:irctc:status',
                'REVIEW PAGE SUBMITTING...'
            );
        }

        const button = getVisibleReviewContinueButton();
        // IRCTC à¤•à¥€ à¤®à¥Œà¤œà¥‚à¤¦à¤¾ Seat Status à¤ªà¤¢à¤¼à¤¨à¤¾
        const seatStatusElement = document.querySelector(
            'div[class="col-xs-12 col-sm-3 text-center ng-star-inserted"] span.hidden-xs span'
        );

        const seatStatus = seatStatusElement?.innerText?.trim();
        // =======================================
        // SEND REVIEW SEAT STATUS & TOTAL FARE
        // =======================================

        const totalFareLabel = Array.from(
            document.querySelectorAll('span.pull-left')
        ).find(el => el.innerText?.trim() === 'Total Fare');

        const totalFare = totalFareLabel
            ?.parentElement
            ?.querySelector('strong')
            ?.innerText
            ?.trim();

        if (seatStatus && totalFare) {
            ipcRenderer.send(
                'sabbole:irctc:live-data',
                {
                    source: 'review',
                    seatStatus,
                    totalFare
                }
            );

            console.log('[SABBOLE REVIEW] Live data sent:', {
                seatStatus,
                totalFare
            });
        }
        if (!fareDebugSent && seatStatus) {
            const fareElements = Array.from(
                document.querySelectorAll('body *')
            )
                .filter(el =>
                    el.children.length === 0 &&
                    /₹|Rs\.?|Fare|Amount|Total/i.test(el.innerText || '')
                )
                .map(el => ({
                    tag: el.tagName,
                    className: String(el.className),
                    text: el.innerText.trim()
                }));

            console.log(
                '[SABBOLE REVIEW FARE DEBUG]',
                JSON.stringify(fareElements, null, 2)
            );

            fareDebugSent = true;
        }
        // SABBOLE REVIEW DEBUG - Seat Eligibility Snapshot
        if (!seatStatusSent && seatStatus) {
            console.log('[SABBOLE REVIEW DEBUG] Seat Eligibility Snapshot:', {
                seatStatus: seatStatus,
                racAllowed: Boolean(bookingData?.ticket?.racallowed),
                confirmOnly: Boolean(bookingData?.ticket?.confirmberths),

                matchingSeatElements: Array.from(
                    document.querySelectorAll(
                        '.AVAILABLE, .RAC, .WL, .GNWL'
                    )
                ).map(element => ({
                    className: element.className,
                    text: element.innerText?.trim()
                })),

                seatStatusHTML: seatStatusElement.outerHTML
            });
        }
        if (!seatStatusElement || !seatStatus) {
            console.log(
                '[SABBOLE REVIEW] Waiting for seat status to load...'
            );
            return;
        }
        if (!seatStatusSent && seatStatus) {
            seatStatusSent = true;
            ipcRenderer.send(
                'sabbole:irctc:status',
                'CURRENT AVAILBLITY: ' + seatStatus
            );
        }
        if (!button) {
            console.log('[SABBOLE REVIEW] Waiting for Continue button...');
            return;
        }
        // =======================================
        // SEAT AVAILABILITY CHECK
        // =======================================

        const racAllowed = Boolean(
            bookingData?.ticket?.racallowed
        );

        const confirmOnly = Boolean(
            bookingData?.ticket?.confirmberths
        );
        // =======================================
        // SEAT AVAILABILITY CHECK
        // =======================================
        const isAvailable = /^(?:AVAILABLE|CURR_AVBL)\b/i.test(seatStatus);
        const isRac = /\bRAC\s*\d*/i.test(seatStatus);

        let eligibleSeat = true;

        // Confirm Berths Only ko sabse pehle priority
        if (confirmOnly) {
            eligibleSeat = isAvailable;
        }
        // RAC Allowed tabhi apply hoga jab Confirm Only OFF ho
        else if (racAllowed) {
            eligibleSeat = isAvailable || isRac;
        }

        if (!eligibleSeat) {
            console.log(
                '[SABBOLE REVIEW] No eligible berth available.'
            );

            ipcRenderer.send(
                'sabbole:irctc:status',
                'CURRENT AVAILBLITY: ' + seatStatus
            );

            clearInterval(reviewWatcher);
            reviewBookingWatcherStarted = false;

            return;
        }

        clearInterval(reviewWatcher);
        reviewBookingWatcherStarted = false;

        await clickReviewBookingContinueButton();
    }, 500);
}
// Passenger Details page ka visible Continue button click karna
async function clickPassengerContinueButton() {
    console.log('[SABBOLE CONTINUE] Searching for visible Continue button...');

    const button = getVisibleContinueButton();

    if (!button) {
        console.log('[SABBOLE CONTINUE] Visible Continue button not found.');
        return false;
    }

    console.log('[SABBOLE CONTINUE] Button found:', button.innerText.trim());

    await simulateClick(button);

    console.log('[SABBOLE CONTINUE] Continue button clicked.');

    return true;
}
// =======================================
// PASSENGER PAGE SUBMIT OBSERVER
// =======================================

function startPassengerSubmitObserver() {
    if (passengerObserver) {
        passengerObserver.disconnect();
        passengerObserver = null;
    }

    popupTimer = false;
    clientIPIssue = false;
    confirmationStop = false;
    passengerSubmitRetryRunning = false;

    console.log('[SABBOLE PASSENGER] Starting Passenger Submit Observer...');

    passengerObserver = new MutationObserver(
        async (mutations, observer) => {

            // =======================================
            // REVIEW PAGE DETECTION
            // =======================================

            if (
                    window.location.pathname ===
                    '/nget/booking/reviewBooking'
                ) {

                    console.log(
                        '[SABBOLE PASSENGER] Review page detected. Disconnecting observer.'
                    );

                    observer.disconnect();
                    passengerObserver = null;

                    // URL checker à¤­à¥€ à¤¬à¤‚à¤¦ à¤•à¤°à¥‡à¤‚
                    if (passengerRouteWatcher) {
                        clearInterval(passengerRouteWatcher);
                        passengerRouteWatcher = null;
                    }

                    // Retry lock à¤¬à¤‚à¤¦ à¤•à¤°à¥‡à¤‚
                    passengerSubmitRetryRunning = false;
                    // =======================================
                    // START REVIEW BOOKING WATCHER
                    // =======================================
                    startReviewBookingWatcher();
                    console.log('[SABBOLE PASSENGER] Review Booking watcher triggered.');
                    return;
                }

            // =======================================
            // CONFIRMATION POPUP CHECK
            // =======================================

            if (
                findElementByText('span', 'Confirmation') &&
                !popupTimer
            ) {
                popupTimer = true;

                const racAllowed =
                    !!bookingData?.ticket?.racallowed &&
                    !!findElementByText('span', 'RAC');

                const splitCoaches =
                    !!findElementByText('span', 'different/split Coaches');

                const unavailable =
                    !!findElementByText('span', 'NOT AVAILABLE') ||
                    !!findElementByText('span', 'TQWL') ||
                    !!findElementByText('span', 'GNWL') ||
                    !!findElementByText('span', 'WL');

                // =======================================
                // CONFIRMED BERTH UNAVAILABLE
                // =======================================

                if (unavailable && !racAllowed && !splitCoaches) {

                    confirmationStop = true;

                    const countdown = document.querySelector(
                        '#passenger-submit-countdown-element'
                    );

                    if (countdown) {
                        clearInterval(passengerTimer);
                        countdown.remove();
                    }

                    showCustomAlert(
                        'Confirm berths NOT AVAILABLE,<br>Ticket booking processing canceled by SABBOLE.'
                    );

                    const closeButton = document.querySelector(
                        'button[type="button"][icon="fa fa-close"]'
                    );

                    if (closeButton) {
                        await simulateClick(closeButton);
                    }

                    popupTimer = false;
                    clientIPIssue = true;

                    observer.disconnect();
                    passengerObserver = null;

                    // Passenger URL checker à¤­à¥€ à¤¬à¤‚à¤¦ à¤•à¤°à¥‡à¤‚
                    if (passengerRouteWatcher) {
                        clearInterval(passengerRouteWatcher);
                        passengerRouteWatcher = null;
                    }

                    passengerSubmitRetryRunning = false;

                    console.log(
                        '[SABBOLE PASSENGER] Unavailable confirmation. Automation stopped.'
                    );

                    return;
                }

                // =======================================
                // RAC ALLOWED
                // =======================================

                if (racAllowed) {

                    const checkButton = document.querySelector(
                        'button[type="button"][icon="fa fa-check"]'
                    );

                    if (checkButton) {
                        console.log(
                            '[SABBOLE PASSENGER] RAC allowed. Clicking Check...'
                        );

                        await simulateClick(checkButton);
                    }

                } else {

                    // =======================================
                    // SPLIT COACHES
                    // =======================================

                    const closeButton = document.querySelector(
                        'button[type="button"][icon="fa fa-close"]'
                    );

                    if (closeButton) {
                        console.log(
                            '[SABBOLE PASSENGER] Split Coaches confirmation. Clicking Close...'
                        );

                        await simulateClick(closeButton);
                    }
                }

                popupTimer = false;
            }

            // =======================================
            // UNAVAILABLE CONFIRMATION STOP
            // =======================================

            if (confirmationStop) {
                return;
            }

            // =======================================
            // CLIENT IP / ERROR TOAST CHECK
            // =======================================

            if (
                !clientIPIssue &&
                (
                    document.querySelector('div.ui-toast-detail') ||
                    findElementByText('div', 'Error!')
                )
            ) {

                if (passengerSubmitRetryRunning) {
                    return;
                }

                clientIPIssue = true;
                passengerSubmitRetryRunning = true;

                console.log(
                    '[SABBOLE PASSENGER] Error detected. Preparing retry...'
                );

                const closeErr = document.querySelector(
                    'a.ui-toast-close-icon'
                );

                if (closeErr) {

                    observer.disconnect();
                    passengerObserver = null;

                    await simulateClick(closeErr);

                    await randomDelay(250, 500);

                    // =======================================
                    // REVIEW PAGE CHECK BEFORE RETRY
                    // =======================================

                    if (
                        window.location.pathname ===
                        '/nget/booking/reviewBooking'
                    ) {
                        console.log(
                            '[SABBOLE PASSENGER] Review page reached. Retry cancelled.'
                        );

                        passengerSubmitRetryRunning = false;
                        return;
                    }
                    // à¤•à¥‡à¤µà¤² Passenger page à¤ªà¤° à¤¹à¥€ Retry à¤•à¤°à¥‡à¤‚
                    if (
                        window.location.pathname !==
                        '/nget/booking/psgninput'
                    ) {
                        console.log(
                            '[SABBOLE PASSENGER] Passenger page not active. Retry cancelled.'
                        );

                        passengerSubmitRetryRunning = false;
                        return;
                    }
                    if (confirmationStop) {
                        passengerSubmitRetryRunning = false;
                        return;
                    }

                    clientIPIssue = false;
                    passengerSubmitRetryRunning = false;

                    console.log(
                        '[SABBOLE PASSENGER] Retrying Passenger Continue...'
                    );

                    let retryClicked = false;

                    // Continue button à¤®à¤¿à¤²à¤¨à¥‡ à¤¤à¤• à¤¦à¥‹à¤¬à¤¾à¤°à¤¾ à¤•à¥‹à¤¶à¤¿à¤¶ à¤•à¤°à¥‡à¤‚
                    while (
                            !retryClicked &&
                            !confirmationStop &&
                            window.location.pathname === '/nget/booking/psgninput'
                        ) {

                        retryClicked = await clickPassengerContinueButton();
                        ipcRenderer.send(
                            'sabbole:irctc:status',
                            'HIGH LOAD...'
                        );
                        if (!retryClicked) {
                            await randomDelay(100, 300);
                        }
                    }

                    if (retryClicked) {

                        console.log(
                            '[SABBOLE PASSENGER] Retry Continue clicked successfully.'
                        );
                        await startPassengerSubmitObserver();

                    } else {

                        console.log(
                            '[SABBOLE PASSENGER] Retry stopped. Review page reached or automation stopped.'
                        );

                        passengerSubmitRetryRunning = false;
                    }

                    return;

                } else {

                    console.log(
                        '[SABBOLE PASSENGER] Error toast found but close button not found yet.'
                    );

                    clientIPIssue = false;
                    passengerSubmitRetryRunning = false;
                }
            }
        }
    );

    passengerObserver.observe(document.body, {
        childList: true,
        subtree: true
    });
    // Review Booking page à¤†à¤¨à¥‡ à¤ªà¤° Passenger Observer à¤¬à¤‚à¤¦ à¤•à¤°à¥‡à¤‚
    if (passengerRouteWatcher) {
        clearInterval(passengerRouteWatcher);
        passengerRouteWatcher = null;
    }

    // Review Booking page à¤†à¤¨à¥‡ à¤ªà¤° Passenger Observer à¤¬à¤‚à¤¦ à¤•à¤°à¥‡à¤‚
    passengerRouteWatcher = setInterval(() => {

        if (
            window.location.pathname ===
            '/nget/booking/reviewBooking'
        ) {

            clearInterval(passengerRouteWatcher);
            passengerRouteWatcher = null;

            if (passengerObserver) {
                passengerObserver.disconnect();
                passengerObserver = null;
            }

            console.log(
                '[SABBOLE PASSENGER] Review page detected. Observer disconnected.'
            );
        }

    }, 300);
    console.log(
        '[SABBOLE PASSENGER] Passenger Submit Observer started.'
    );
}
// à¤•à¤¿à¤¸à¥€ element à¤•à¥‡ à¤†à¤¨à¥‡ à¤¤à¤• à¤‡à¤‚à¤¤à¤œà¤¾à¤°
async function waitForElement(selector, timeout = 30000, text = '') {
    console.log('[SABBOLE WAIT] Searching:', selector, text);

    const startTime = Date.now();

    while (Date.now() - startTime < timeout) {
        const element = Array.from(
            document.querySelectorAll(selector)
        ).find(el =>
            (!text || el.innerText.trim() === text) &&
            (el.offsetWidth || el.offsetHeight || el.getClientRects().length)
        );

        if (element) {
            console.log('[SABBOLE WAIT] Element found:', text || selector);
            return element;
        }

        await new Promise(resolve => setTimeout(resolve, 250));
    }

    console.log('[SABBOLE WAIT] Timeout:', text || selector);
    return null;
}
// SABBOLE à¤®à¥‡à¤‚ Book Now à¤¬à¤Ÿà¤¨ à¤•à¤¾ à¤‡à¤‚à¤¤à¤œà¤¾à¤° à¤”à¤° à¤¸à¥à¤°à¤•à¥à¤·à¤¿à¤¤ à¤•à¥à¤²à¤¿à¤•
async function waitAndClickBookNow(selectedTrain) {

    console.log('[SABBOLE BOOKING] Waiting for Book Now button...');
    const waitStart = Date.now();

    while (Date.now() - waitStart < 500) {

        if (finalBookingClicked) {
            console.log('[SABBOLE BOOKING] Already clicked. Stopping.');
            return true;
        }

        // DOM à¤¸à¥‡ Saved Train à¤•à¥‹ à¤¦à¥‹à¤¬à¤¾à¤°à¤¾ à¤–à¥‹à¤œà¤¨à¤¾
        const targetTrainNumber = String(
            bookingData?.ticket?.trainNumber || ''
        ).trim();
        if (!targetTrainNumber) {
            console.log('[SABBOLE JOURNEY] Saved Train Number is missing.');

            ipcRenderer.send(
                'sabbole:irctc:status',
                'ERROR: TRAIN NUMBER MISSING'
            );

            return false;
        }
        const currentTrain = Array.from(
            document.querySelectorAll('app-train-avl-enq')
        ).find(train => {
            const heading = train.querySelector('.train-heading')
                ?.innerText?.trim() || '';

            return heading.includes(`(${targetTrainNumber})`);
        });

        if (!currentTrain) {
            console.log('[SABBOLE BOOKING] Saved train not found. Waiting...');
            await new Promise(resolve => setTimeout(resolve, 150));
            continue;
        }

        selectedTrain = currentTrain;

        const loader = document.querySelector('#loaderP');

        const loaderVisible = !!(
            loader &&
            getComputedStyle(loader).display !== 'none' &&
            getComputedStyle(loader).visibility !== 'hidden' &&
            getComputedStyle(loader).opacity !== '0'
        );

        const bookButton = Array.from(
            selectedTrain.querySelectorAll('button')
        ).find(button =>
            button.innerText.trim().includes('Book Now')
        );

        if (
            !loaderVisible &&
            bookButton &&
            !bookButton.disabled &&
            !bookButton.classList.contains('disable-book')
        ) {

            console.log('[SABBOLE BOOKING] Book Now button is enabled.');
            console.log('[SABBOLE BOOKING] Clicking Book Now...');

            await simulateClick(bookButton);

            finalBookingClicked = true;

            console.log('[SABBOLE BOOKING] Book Now clicked successfully.');

            return true;
        }

        await new Promise(resolve => setTimeout(resolve, 150));
    }

    console.log(
        '[SABBOLE BOOKING] Book Now à¤…à¤­à¥€ enabled à¤¨à¤¹à¥€à¤‚ à¤¹à¥à¤†à¥¤ Retry à¤¶à¥à¤°à¥‚ à¤¹à¥‹à¤—à¤¾à¥¤'
    );

    return false;
}


function startBookingConfirmationWatcher() {

    if (bookingConfirmationObserver) {
        bookingConfirmationObserver.disconnect();
        bookingConfirmationObserver = null;
    }

    const checkConfirmation = () => {

        const confirmationDialog = Array.from(
            document.querySelectorAll('.ui-dialog')
        ).find(dialog => {
            const message = dialog.querySelector(
                '.ui-confirmdialog-message'
            );

            return message?.innerText.includes(
                'Do you want to continue with the same?'
            );
        });

        if (!confirmationDialog) return;

        console.log(
            '[SABBOLE BOOKING] Confirmation popup detected. Waiting for user action.'
        );

        ipcRenderer.send(
            'sabbole:irctc:status',
            'BOOKING CONFIRMATION REQUIRED: Please review the IRCTC popup and choose Yes or No manually.'
        );

        if (bookingConfirmationObserver) {
            bookingConfirmationObserver.disconnect();
            bookingConfirmationObserver = null;
        }
    };

    bookingConfirmationObserver = new MutationObserver(checkConfirmation);

    bookingConfirmationObserver.observe(document.body, {
        childList: true,
        subtree: true
    });
    checkConfirmation();

    console.log('[SABBOLE BOOKING] Confirmation watcher started.');
}
let waitPassengerPage = false;
async function waitForPassengerDetailsPage(timeout = 30000) {
    if(waitPassengerPage) return;
    console.log('[SABBOLE PASSENGER] Waiting for Passenger Details page...');

    const startTime = Date.now();

    while (Date.now() - startTime < timeout) {

        const nameInputs = document.querySelectorAll(
            'p-autocomplete[formcontrolname="passengerName"] input'
        );

        const ageInputs = document.querySelectorAll(
            'input[formcontrolname="passengerAge"]'
        );

        if (nameInputs.length > 0 && ageInputs.length > 0) {
            console.log('[SABBOLE PASSENGER] Passenger Details page detected.');

            startPassengerCountdown();

            return true;
        }

        await new Promise(resolve => setTimeout(resolve, 250));
    }

    console.log('[SABBOLE PASSENGER] Passenger Details page timeout.');

    return false;
}
// =======================================
// SABBOLE PASSENGER PAGE COUNTDOWN
// =======================================

let passengerCountdownStarted = false;

function startPassengerCountdown() {
    if (passengerCountdownStarted) return;

    passengerCountdownStarted = true;

    let remainingSeconds = 45;

    console.log('[SABBOLE COUNTDOWN] Started: 45 seconds');

    // à¤¤à¥à¤°à¤‚à¤¤ à¤ªà¤¹à¤²à¥€ value Pair à¤®à¥‡à¤‚ à¤­à¥‡à¤œà¥‹
    ipcRenderer.send(
        'sabbole:irctc:status',
        remainingSeconds + 's - PASSENGER SUBMITTING...'
    );

    const countdownTimer = setInterval(() => {
        remainingSeconds--;

        if (remainingSeconds > 0) {
            ipcRenderer.send(
                'sabbole:irctc:status',
                remainingSeconds + 's - PASSENGER SUBMITTING...'
            );

            console.log(
                '[SABBOLE COUNTDOWN]',
                remainingSeconds + 's'
            );
        } else {
            clearInterval(countdownTimer);

            ipcRenderer.send(
                'sabbole:irctc:status',
                'PLEASE WAIT...'
            );

            console.log('[SABBOLE COUNTDOWN] Finished: PLEASE WAIT...');
        }
    }, 1000);
}
async function preparePassengerRows() {
    const nameSelector =
        'p-autocomplete[formcontrolname="passengerName"] input';

    console.log('[SABBOLE PASSENGER] Checking first passenger row...');

    const startTime = Date.now();

    while (Date.now() - startTime < 10000) {
        const currentRows = document.querySelectorAll(nameSelector).length;

        if (currentRows >= 1) {
            console.log(
                '[SABBOLE PASSENGER] First passenger row is ready.'
            );

            return true;
        }

        await new Promise(resolve => setTimeout(resolve, 250));
    }

    console.log(
        '[SABBOLE PASSENGER] First passenger row not found.'
    );

    return false;
}

function setPassengerInputValue(input, value) {
    if (!input) return false;

    const setter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value'
    ).set;

    setter.call(input, String(value ?? ''));

    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));

    return true;
}

function setPassengerSelectValue(select, value) {
    if (!select) return false;

    const setter = Object.getOwnPropertyDescriptor(
        window.HTMLSelectElement.prototype,
        'value'
    ).set;

    setter.call(select, String(value ?? ''));

    select.dispatchEvent(new Event('change', { bubbles: true }));
    select.dispatchEvent(new Event('input', { bubbles: true }));

    return true;
}

let passengerTimer = '', dataFilling = false;
async function fillPassengerDetails() {
  if(dataFilling) return;
  dataFilling = true;
//   if (user_data?.journey_details?.boarding && user_data.journey_details.boarding.length > 0) {
//     const boardingStation = user_data.journey_details.boarding.split("-")[0].trim().toUpperCase().replace(/\s+JN?$/i, "");
//     const normalizeStation = text => (text || "").replace(/\s+/g, " ").trim().toUpperCase();
//     const dropdownLabel = Array.from(document.querySelectorAll(".ui-dropdown-label-container")).find(el => el.innerText.includes("Boarding Station"));
//     const dropdown = dropdownLabel?.closest(".ui-dropdown");
//     if (dropdown) {
//       const trigger = dropdown.querySelector(".ui-dropdown-trigger");
//       if (trigger) {
//         if (trigger.getAttribute("aria-expanded") !== "true") {
//           await simulateFastClick(trigger);
//         }
//         let options = [];
//         for (let i = 0; i < 40; i++) {
//           await randomDelay(100, 150);
//           options = Array.from(document.querySelectorAll(".ui-dropdown-items-wrapper li.ui-dropdown-item[role='option']"));
//           if (options.length) break;
//         }
//         const target = options.find(option => {
//           const station = option.querySelector(".ui-menuitem-text strong");
//           return station && normalizeStation(station.innerText.replace(/\s+JN\.?$/i, "").trim()) === boardingStation;
//         });
//         if (target) {
//           await simulateFastClick(target);
//         }
//       }
//     }
//   }
  const e = document.querySelector("app-passenger-input");
    if (!e) return;
    const totalPassengers = bookingData?.ticket?.passengers?.length || [];
    for (let n = 0; n < totalPassengers; n++) {
        const passenger = bookingData?.ticket?.passengers?.[n];
        const k = [...e.querySelectorAll("app-passenger")];
        if (!k[n]) continue;
        const genderMap = {
            Male: 'M',
            Female: 'F',
            Transgender: 'T'
        };

        const berthMap = {
            'No Preference': '',
            Lower: 'LB',
            Middle: 'MB',
            Upper: 'UB',
            'Side Lower': 'SL',
            'Side Upper': 'SU',
            'Window Side': 'WS',
            'Cabin': '',
            'Coupe': ''
        };

        const foodValueMap = {
            'veg': 'V',
            'non veg': 'N',
            'non-veg': 'N',
            'jain': 'J',
            'jain meal': 'J',
            'veg (diabetic)': 'F',
            'non veg (diabetic)': 'G'
        };

        const r = k[n];
        const p_name = r.querySelector("p-autocomplete input");
        if (p_name) {
        await humanLikeTyping(p_name, passenger?.name);
        await waitUntil(() => p_name.value === passenger?.name);
        }
        const p_age = r.querySelector("input[formcontrolname='passengerAge']");
        if (p_age) {
        await humanLikeTyping(p_age, passenger?.age);
        await waitUntil(() => p_age.value === passenger?.age);
        }
        const p_gender = r.querySelector("select[formcontrolname='passengerGender']");
        if (p_gender) {
        const old = document.activeElement;
        if (old && old !== p_gender && typeof old.blur === "function") {
            old.blur();
            await randomDelay(25, 50);
        }
        const optionToSelect = [...p_gender.options].find(opt => opt.value === genderMap[passenger.gender] ?? '');
        if (optionToSelect && !p_gender.disabled) {
            p_gender.focus();
            await randomDelay(50, 100);
            p_gender.dispatchEvent(new KeyboardEvent("keydown", {key: "ArrowDown", code: "ArrowDown", keyCode: 40, which: 40, bubbles: true, cancelable: true}));
            await randomDelay(75, 100);
            const proto = Object.getPrototypeOf(p_gender);
            const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set || Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")?.set;
            if (setter) {
            setter.call(p_gender, optionToSelect.value);
            } else {
            p_gender.value = optionToSelect.value;
            }
            p_gender.dispatchEvent(new Event("input", { bubbles: true }));
            p_gender.dispatchEvent(new Event("change", { bubbles: true }));
            await randomDelay(50, 100);
            p_gender.dispatchEvent(new KeyboardEvent("keyup", {key: "Enter", code: "Enter", keyCode: 13, which: 13, bubbles: true, cancelable: true}));
            await randomDelay(50, 100);
        }
        }
        const p_b_choice = r.querySelector("select[formcontrolname='passengerBerthChoice']");
        if (p_b_choice && berthMap[passenger.berthPreference]?.length > 0) {
            const old = document.activeElement;
            if (old && old !== p_b_choice && typeof old.blur === "function") {
                old.blur();
                await randomDelay(25, 50);
            }
            const optionToSelect = [...p_b_choice.options].find(opt => opt.value === berthMap[passenger.berthPreference] ?? '');
            if (optionToSelect && !p_b_choice.disabled) {
                p_b_choice.focus();
                await randomDelay(50, 100);
                p_b_choice.dispatchEvent(new KeyboardEvent("keydown", {key: "ArrowDown", code: "ArrowDown", keyCode: 40, which: 40, bubbles: true, cancelable: true}));
                await randomDelay(75, 100);
                const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,"value")?.set;
                if (setter) {
                setter.call(p_b_choice, optionToSelect.value);
                } else {
                p_b_choice.value = optionToSelect.value;
                }
                p_b_choice.dispatchEvent(new Event("input", { bubbles: true }));
                p_b_choice.dispatchEvent(new Event("change", { bubbles: true }));
                await randomDelay(50, 100);
                p_b_choice.dispatchEvent(new KeyboardEvent("keyup", { key: "Enter", code: "Enter", keyCode: 13, which: 13, bubbles: true, cancelable: true}));
                await randomDelay(50, 100);
            }
        }
        const p_f_choice = r.querySelector(
            "select[formcontrolname='passengerFoodChoice']"
        );

        if (p_f_choice && passenger?.foodChoice?.length > 0) {
            const old = document.activeElement;

            if (
                old &&
                old !== p_f_choice &&
                typeof old.blur === "function"
            ) {
                old.blur();
                await randomDelay(25, 50);
            }

            const optionToSelect = [
                ...p_f_choice.options
            ].find(opt => opt.value === foodValueMap[String(passenger?.foodChoice || '')]);

            if (optionToSelect && !p_f_choice.disabled) {

                // Focus
                p_f_choice.focus();

                await randomDelay(50, 100);

                // ArrowDown Keydown
                p_f_choice.dispatchEvent(
                    new KeyboardEvent("keydown", {
                        key: "ArrowDown",
                        code: "ArrowDown",
                        keyCode: 40,
                        which: 40,
                        bubbles: true,
                        cancelable: true
                    })
                );

                await randomDelay(75, 100);

                // Native value setter
                const setter =
                Object.getOwnPropertyDescriptor(
                    HTMLSelectElement.prototype,
                    "value"
                )?.set;

                if (setter) {
                    setter.call(p_f_choice, optionToSelect.value);
                } else {
                    p_f_choice.value = optionToSelect.value;
                }

                // Angular-compatible events
                p_f_choice.dispatchEvent(
                    new Event("input", { bubbles: true })
                );

                p_f_choice.dispatchEvent(
                    new Event("change", { bubbles: true })
                );

                await randomDelay(50, 100);

                // Enter Keyup
                p_f_choice.dispatchEvent(
                new KeyboardEvent("keyup", {
                    key: "Enter",
                    code: "Enter",
                    keyCode: 13,
                    which: 13,
                    bubbles: true,
                    cancelable: true
                })
            );

            await randomDelay(50, 100);
        }
    }
    const infantChk = r.querySelector("input[formcontrolname='childBerthFlag']");
    if (infantChk && typeof passenger?.passengerchildberth === "boolean") {
      const old = document.activeElement;
      if (old && old !== infantChk && typeof old.blur === "function") {
        old.blur();
        await randomDelay(25, 50);
      }
      infantChk.focus();
      await randomDelay(60, 100);
      const shouldBeChecked = passenger.passengerchildberth;
      if (infantChk.checked === shouldBeChecked) {
        infantChk.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
        await randomDelay(25, 50);
        infantChk.click();
        infantChk.dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
        await randomDelay(75, 100);
        infantChk.dispatchEvent(new Event("input", { bubbles: true }));
        infantChk.dispatchEvent(new Event("change", { bubbles: true }));
        infantChk.blur();
        await randomDelay(50, 100);
        if(findElementByText('p-header','Info') && findElementByText('div','No berth will be allotted for child and half of the adult fare will be charged.') && findElementByText('span','OK')){
          await simulateClick(findElementByText('span','OK'));
        }
      }
      if (shouldBeChecked) {
        const confirmBtn1 = r.querySelector("p-dialog app-passenger-confirm-dialog button.btn.btn-primary");
        const confirmBtn2 = r.querySelector("p-dialog p-footer button");
        const confirmBtn = confirmBtn1?.offsetParent !== null ? confirmBtn1 : confirmBtn2;
        if (confirmBtn) {
          await randomDelay(75, 150);
          confirmBtn.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
          await randomDelay(25, 50);
          confirmBtn.dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
          confirmBtn.click();
          await randomDelay(25, 50);
          confirmBtn.dispatchEvent(new Event("change", { bubbles: true }));
        }
      }
    }
    if (n < totalPassengers - 1) {
      const nextBtn = document.getElementsByClassName("prenext")[0];
      if (nextBtn) {
        await simulateClick(nextBtn);
        await randomDelay(75, 150);
      }
    }
  }
  // await statusUpdate("✅ All passenger & infant details filled successfully!");
  const mobileNumber = bookingData?.ticket?.mobileNumber?.trim();
  if (mobileNumber) {
    const mobile = e.querySelector("input#mobileNumber") || e.querySelector("input[formcontrolname='mobileNumber'][name='mobileNumber']");
    if (mobile) {
      await humanLikeTyping(mobile, mobileNumber);
    }
  }
  const noFood = e.querySelector("input#noFood") || e.querySelector("input[formcontrolname='noFood'][type='checkbox']");
  if (noFood && typeof user_data?.other_preferences?.noFood === "boolean") {
    const targetValue = user_data?.other_preferences?.noFood;
    if (noFood.checked !== targetValue) {
      noFood.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
      noFood.focus();
      noFood.dispatchEvent(new Event("focus", {bubbles: true}));
      noFood.dispatchEvent(new PointerEvent("pointerdown", {bubbles: true, cancelable: true, pointerType: "mouse", isPrimary: true, view: window}));
      noFood.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true, view: window}));
      noFood.dispatchEvent(new PointerEvent("pointerup", {bubbles: true, cancelable: true, pointerType: "mouse", isPrimary: true, view: window}));
      noFood.dispatchEvent(new MouseEvent("mouseup", { bubbles: true, cancelable: true, view: window}));
      noFood.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window}));
      noFood.dispatchEvent(new Event("input", { bubbles: true }));
      noFood.dispatchEvent(new Event("change", { bubbles: true }));
    }
    const waitForConfirm = async () => {
      for (let i = 0; i < 20; i++) {
        const dialog = document.querySelector(".ui-confirmdialog");
        if (dialog && dialog.offsetParent !== null) {
          const okBtn = Array.from(dialog.querySelectorAll("button")).find(b => b.innerText.trim() === "OK");
          if (okBtn) {
            okBtn.scrollIntoView({behavior: "smooth", block: "center", inline: "center"});
            okBtn.focus?.();
            okBtn.dispatchEvent(new Event("focus", {bubbles: true}));
            okBtn.dispatchEvent(new PointerEvent("pointerdown", {bubbles: true, cancelable: true, pointerType: "mouse", isPrimary: true, view: window}));
            okBtn.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true, view: window}));
            okBtn.dispatchEvent(new PointerEvent("pointerup", {bubbles: true, cancelable: true, pointerType: "mouse", isPrimary: true, view: window}));
            okBtn.dispatchEvent(new MouseEvent("mouseup", { bubbles: true, cancelable: true, view: window}));
            okBtn.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window}));
          }
          break;
        }
        await new Promise(r => setTimeout(r, 100));
      }
    };
    await waitForConfirm();
  }
  const autoUpgradeInput = e.querySelector("input#autoUpgradation") || e.querySelector("input[formcontrolname='autoUpgradationSelected']");
  const targetValue = bookingData?.ticket?.autoUpgradation;
  if (autoUpgradeInput && typeof targetValue === "boolean") {
    if (autoUpgradeInput.checked !== targetValue) {
      const label = e.querySelector("label[for='autoUpgradation']") || autoUpgradeInput.closest("div")?.querySelector("label");
      if (label) {
        await simulateClick(label);
      }
    }
  }
  const confirmBerthInput = e.querySelector("input#confirmberths") || e.querySelector("input[formcontrolname='bookOnlyIfCnf']");
  const targetConfirm = bookingData?.ticket?.confirmberths ?? bookingData?.ticket?.racallowed;
  if (confirmBerthInput && typeof targetConfirm === "boolean") {
    if (confirmBerthInput.checked !== targetConfirm) {
      const label = e.querySelector("label[for='confirmberths']") || confirmBerthInput.closest("div")?.querySelector("label");
      if (label) {
        await simulateClick(label);
      }
    }
  }
  const ins = bookingData?.ticket?.travelInsurance?.toLowerCase() === "yes" ? "true" : "false";
  const insurance = [...e.querySelectorAll("p-radiobutton[formcontrolname='travelInsuranceOpted'] input")].find(input => input.value === ins);
  if (insurance) {
    const radioBox = insurance.closest("p-radiobutton")?.querySelector("div[role='radio']");
    const isSelected = insurance.checked || radioBox?.classList.contains("ui-state-active");
    if (radioBox && !isSelected) {
      await simulateClick(radioBox);
    }
  }
    const paymentTypeValue = String(bookingData?.ticket?.paymentPreference || '').trim().toUpperCase().includes('QR') ? '2' : '3';
  const paymentRadioInput = [...e.querySelectorAll("p-radiobutton[formcontrolname='paymentType'] input[name='paymentType']")].find(input => input.value === paymentTypeValue);
  if (paymentRadioInput) {
    const radioBox = paymentRadioInput.closest("p-radiobutton")?.querySelector("div[role='radio']");
    const isSelected = radioBox?.classList.contains("ui-state-active");
    if (radioBox && !paymentRadioInput.checked && !isSelected) {
      await simulateClick(radioBox);
    }
  }
    return true;
}

async function fillPassengerDetails1() {
    const passengers = bookingData?.ticket?.passengers || [];

    let nameInputs = document.querySelectorAll(
        'p-autocomplete[formcontrolname="passengerName"] input'
    );

    let ageInputs = document.querySelectorAll(
        'input[formcontrolname="passengerAge"]'
    );

    let genderSelects = document.querySelectorAll(
        'select[formcontrolname="passengerGender"]'
    );

    let berthSelects = document.querySelectorAll(
        'select[formcontrolname="passengerBerthChoice"]'
    );
    const foodSelects = Array.from(
        document.querySelectorAll('select')
    ).filter(select =>
        Array.from(select.options).some(option =>
            /Catering Service Option/i.test(option.textContent)
        )
    );

    let nationalitySelects = document.querySelectorAll(
        'select[formcontrolname="passengerNationality"]'
    );

    if (
        passengers.length === 0 ||
        nameInputs.length < 1 ||
        ageInputs.length < 1 ||
        genderSelects.length < 1 ||
        nationalitySelects.length < 1 ||
        berthSelects.length < 1
    ) {
        console.log('[SABBOLE PASSENGER] First passenger fields are incomplete.', {
            passengers: passengers.length,
            names: nameInputs.length,
            ages: ageInputs.length,
            genders: genderSelects.length,
            nationalities: nationalitySelects.length,
            berths: berthSelects.length
        });

        return false;
    }

    console.log('[SABBOLE PASSENGER] Food fields detected:', foodSelects.length);

    const genderMap = {
        Male: 'M',
        Female: 'F',
        Transgender: 'T'
    };

    const berthMap = {
        'No Preference': '',
        Lower: 'LB',
        Middle: 'MB',
        Upper: 'UB',
        'Side Lower': 'SL',
        'Side Upper': 'SU'
    };

    
    for (let i = 0; i < passengers.length; i++) {
        const passenger = passengers[i];

        // Current passenger row à¤‰à¤ªà¤²à¤¬à¥à¤§ à¤¹à¥ˆ à¤¯à¤¾ à¤¨à¤¹à¥€à¤‚
        if (
            !nameInputs[i] ||
            !ageInputs[i] ||
            !genderSelects[i] ||
            !berthSelects[i]
        ) {
            console.log(
                `[SABBOLE PASSENGER] Passenger ${i + 1} fields not found.`
            );
            return false;
        }

        setPassengerInputValue(nameInputs[i], passenger.name);
        setPassengerInputValue(ageInputs[i], passenger.age);

        setPassengerSelectValue(
            genderSelects[i],
            genderMap[passenger.gender] ?? ''
        );

        setPassengerSelectValue(
            berthSelects[i],
            berthMap[passenger.berthPreference] ?? ''
        );

        console.log(
            `[SABBOLE PASSENGER] Passenger ${i + 1} details filled.`
        );

        // Passenger Food Preference Select
        const passengerRow = nameInputs[i].closest('.row');

        const foodSelect = passengerRow
            ? Array.from(passengerRow.querySelectorAll('select')).find(select =>
                Array.from(select.options).some(option =>
                    /Catering Service Option/i.test(option.textContent)
                )
            )
            : null;

        const foodValueMap = {
            'veg': 'V',
            'non veg': 'N',
            'non-veg': 'N',
            'jain': 'J',
            'jain meal': 'J',
            'veg (diabetic)': 'F',
            'non veg (diabetic)': 'G'
        };

        const savedFood = String(passenger.foodChoice || '')
            .trim()
            .toLowerCase();

        const foodValue = foodValueMap[savedFood];

        if (foodSelect && foodValue) {
            const selected = setPassengerSelectValue(
                foodSelect,
                foodValue
            );

            console.log(
                `[SABBOLE PASSENGER] Passenger ${i + 1} Food:`,
                {
                    savedFood,
                    expectedValue: foodValue,
                    actualValue: foodSelect.value,
                    selected
                }
            );
        } else if (!foodSelect) {
            console.log(
                `[SABBOLE PASSENGER] Passenger ${i + 1}: Food option unavailable. Skipping.`
            );
        } else {
            console.log(
                `[SABBOLE PASSENGER] Unknown food preference:`,
                {
                    passenger: i + 1,
                    savedFood
                }
            );
        }

        await new Promise(resolve => setTimeout(resolve, 200));

        // à¤…à¤—à¤²à¥‡ Passenger à¤•à¥‡ à¤²à¤¿à¤ à¤…à¤¬ à¤à¤• à¤¨à¤ˆ row à¤œà¥‹à¤¡à¤¼à¥‡à¤‚
        if (i < passengers.length - 1) {
            const expectedRows = i + 2;

            const addPassengerLink = Array.from(
                document.querySelectorAll('a')
            ).find(link =>
                link.innerText.includes('+ Add Passenger') &&
                link.getClientRects().length > 0
            );

            if (!addPassengerLink) {
                console.log(
                    `[SABBOLE PASSENGER] Add Passenger link not found for Passenger ${expectedRows}.`
                );
                return false;
            }

            await simulateClick(addPassengerLink);

            console.log(
                `[SABBOLE PASSENGER] Add Passenger clicked for Passenger ${expectedRows}.`
            );

            let rowAdded = false;
            const rowStart = Date.now();

            while (Date.now() - rowStart < 10000) {
                const currentCount = document.querySelectorAll(
                    'p-autocomplete[formcontrolname="passengerName"] input'
                ).length;

                if (currentCount >= expectedRows) {
                    rowAdded = true;
                    break;
                }

                await new Promise(resolve => setTimeout(resolve, 200));
            }

            if (!rowAdded) {
                console.log(
                    `[SABBOLE PASSENGER] Passenger ${expectedRows} row creation timeout.`
                );
                return false;
            }

            // à¤¨à¤ˆ row à¤†à¤¨à¥‡ à¤•à¥‡ à¤¬à¤¾à¤¦ à¤¸à¤­à¥€ field lists refresh à¤•à¤°à¥‡à¤‚
            nameInputs = document.querySelectorAll(
                'p-autocomplete[formcontrolname="passengerName"] input'
            );

            ageInputs = document.querySelectorAll(
                'input[formcontrolname="passengerAge"]'
            );

            genderSelects = document.querySelectorAll(
                'select[formcontrolname="passengerGender"]'
            );

            berthSelects = document.querySelectorAll(
                'select[formcontrolname="passengerBerthChoice"]'
            );

            nationalitySelects = document.querySelectorAll(
                'select[formcontrolname="passengerNationality"]'
            );

            if (
                nameInputs.length < expectedRows ||
                ageInputs.length < expectedRows ||
                genderSelects.length < expectedRows ||
                berthSelects.length < expectedRows ||
                nationalitySelects.length < expectedRows
            ) {
                console.log(
                    `[SABBOLE PASSENGER] Passenger ${expectedRows} row fields are incomplete.`
                );
                return false;
            }

            console.log(
                `[SABBOLE PASSENGER] Passenger ${expectedRows} row is ready.`
            );
        }
    }

    // Mobile Number à¤­à¤°à¤¨à¤¾
    const mobileInput = document.querySelector(
        'input[formcontrolname="mobileNumber"]'
    );

    if (mobileInput && bookingData.ticket.mobileNumber) {
        setPassengerInputValue(
            mobileInput,
            bookingData.ticket.mobileNumber
        );

        console.log('[SABBOLE PASSENGER] Mobile number filled.');
    } else {
        console.log('[SABBOLE PASSENGER] Mobile number not found.');
    }
    // Auto Upgradation à¤¸à¥‡à¤Ÿ à¤•à¤°à¤¨à¤¾
    const autoUpgradationInput = document.querySelector(
        'input[formcontrolname="autoUpgradationSelected"]'
    );

    if (autoUpgradationInput) {
        autoUpgradationInput.checked = Boolean(
            bookingData.ticket.autoUpgradation
        );

        autoUpgradationInput.dispatchEvent(
            new Event('change', { bubbles: true })
        );
    }

    // Book Only If Confirmed à¤¸à¥‡à¤Ÿ à¤•à¤°à¤¨à¤¾
    const confirmOnlyInput = document.querySelector(
        'input[formcontrolname="bookOnlyIfCnf"]'
    );

    if (confirmOnlyInput) {
        confirmOnlyInput.checked = Boolean(bookingData.ticket.confirmberths && !bookingData?.ticket?.racallowed);

        confirmOnlyInput.dispatchEvent(
            new Event('change', { bubbles: true })
        );
    }

    console.log('[SABBOLE PASSENGER] Booking preferences set.');
    // Travel Insurance à¤¸à¥‡à¤Ÿ à¤•à¤°à¤¨à¤¾
    const insuranceValue =
        String(bookingData.ticket.travelInsurance || '').toLowerCase() === 'yes'
            ? 'true'
            : 'false';

    const insuranceRadio = document.querySelector(
        `input[name="travelInsuranceOpted-0"][value="${insuranceValue}"]`
    );

    if (insuranceRadio) {
        await simulateClick(insuranceRadio);

        console.log(
            '[SABBOLE PASSENGER] Travel Insurance:',
            insuranceValue
        );
    } else {
        console.log('[SABBOLE PASSENGER] Travel Insurance option not found.');
    }
    // Loyalty Points à¤®à¥‡à¤‚ Skip à¤šà¥à¤¨à¤¨à¤¾
    const loyaltyRadio = document.querySelector(
        'input[name="loyalityOperationType"][value="3"]'
    );

    if (loyaltyRadio) {
        await simulateClick(loyaltyRadio);
        // Payment Mode à¤•à¥‹ saved paymentPreference à¤•à¥‡ à¤…à¤¨à¥à¤¸à¤¾à¤° à¤šà¥à¤¨à¤¨à¤¾
        const paymentMethodCode = String(bookingData?.ticket?.paymentPreference || '').trim().toUpperCase();
        const isUpiMethod = paymentMethodCode.includes('QR');
        const paymentTypeValue = isUpiMethod ? '2' : '3';

        const paymentRadio = document.querySelector(
            `input[name="paymentType"][value="${paymentTypeValue}"]`
        );

        if (paymentRadio) {
            if (!paymentRadio.checked) {
                await simulateClick(paymentRadio);
            }

            console.log(
                '[SABBOLE PASSENGER] Payment Mode Selected:',
                isUpiMethod ? 'BHIM/UPI' : 'Credit/Debit Cards and Others'
            );
        } else {
            console.log(
                '[SABBOLE PASSENGER] Payment radio not found:',
                paymentTypeValue
            );
        }
        console.log('[SABBOLE PASSENGER] Loyalty Points: Skip selected.');
    } else {
        console.log('[SABBOLE PASSENGER] Loyalty Skip option not found.');
    }
    console.log('[SABBOLE PASSENGER] All passenger details filled.');

    return true;
}
// IRCTC Train Date à¤•à¥‹ à¤¸à¤¹à¥€ à¤¤à¤°à¥€à¤•à¥‡ à¤¸à¥‡ à¤ªà¤¹à¤šà¤¾à¤¨à¤¨à¤¾
function isMatchingTrainDateCell(element, formattedDate) {
    if (!element || !formattedDate) return false;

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

        const [, weekday, day, month] = match;

        return [
            weekday.toUpperCase(),
            Number(day),
            month.toUpperCase()
        ].join('|');
    };

    const actualDate = normalizeDate(
        element.querySelector('div')?.innerText ||
        element.innerText
    );

    const expectedDate = normalizeDate(formattedDate);

    return Boolean(
        actualDate &&
        expectedDate &&
        actualDate === expectedDate
    );
}
// SABBOLE à¤®à¥‡à¤‚ Class, Journey Date à¤”à¤° Book Now à¤•à¥‹ Retry à¤•à¤°à¤¨à¤¾
async function retryDateAndBookNow(
    selectedTrain,
    classContainer,
    formattedDate,
    maxAttempts = Infinity
) {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {

        if (finalBookingClicked) return true;
        // Passenger Details Page à¤–à¥à¤² à¤šà¥à¤•à¤¾ à¤¹à¥ˆ à¤¤à¥‹ Retry à¤°à¥‹à¤•à¥‡à¤‚
        if (
            document.querySelector(
                'p-autocomplete[formcontrolname="passengerName"] input'
            )
        ) {
            console.log(
                '[SABBOLE BOOKING] Passenger page detected. Retry stopped.'
            );

            return true;
        }
        // à¤¹à¤° Retry à¤®à¥‡à¤‚ à¤Ÿà¥à¤°à¥‡à¤¨ à¤•à¥‹ DOM à¤¸à¥‡ à¤¦à¥‹à¤¬à¤¾à¤°à¤¾ à¤–à¥‹à¤œà¤¨à¤¾
        const targetTrainNumber = String(
            bookingData?.ticket?.trainNumber || ''
        ).trim();

        const currentTrain = Array.from(
            document.querySelectorAll('app-train-avl-enq')
        ).find(train => {
            const heading = train.querySelector('.train-heading')
                ?.innerText?.trim() || '';

            return heading.includes(`(${targetTrainNumber})`);
        });

        if (!currentTrain) {
            console.log('[SABBOLE BOOKING] Selected train not found. Retrying...');
            await new Promise(resolve => setTimeout(resolve, 500));
            continue;
        }

        selectedTrain = currentTrain;
        console.log(
            `[SABBOLE BOOKING] Attempt ${attempt}/${maxAttempts}`
        );

        
        // à¤¹à¤° Retry à¤®à¥‡à¤‚ Saved Travel Class à¤•à¥‹ à¤¦à¥‹à¤¬à¤¾à¤°à¤¾ à¤–à¥‹à¤œà¤¨à¤¾
        const expectedClass = String(
            bookingData?.ticket?.travelClass || ''
        ).trim().toUpperCase();

        // Sleeper (SL) à¤¸à¥‡ SL à¤¨à¤¿à¤•à¤¾à¤²à¤¨à¤¾
        const classCode = expectedClass.match(/\(([^)]+)\)/)?.[1]
            ?.trim()
            .toUpperCase() || expectedClass;

        console.log('[SABBOLE BOOKING] Expected Class:', expectedClass);
        console.log('[SABBOLE BOOKING] Expected Class Code:', classCode);

        // à¤ªà¤¹à¤²à¥€ à¤¬à¤¾à¤° à¤µà¤¾à¤²à¥€ à¤ªà¥‚à¤°à¥€ Class à¤–à¥‹à¤œà¥‡à¤‚
        const fullClassCell = Array.from(
            selectedTrain.querySelectorAll(
                'table tr td div.pre-avl'
            )
        ).find(element =>
            element.querySelector('div strong')
                ?.innerText.trim().toUpperCase() === expectedClass
        );

        // à¤•à¥à¤²à¤¿à¤• à¤•à¥‡ à¤¬à¤¾à¤¦ à¤µà¤¾à¤²à¥€ à¤›à¥‹à¤Ÿà¥€ Class à¤–à¥‹à¤œà¥‡à¤‚ (SL, 3A, 2A à¤†à¤¦à¤¿)
        const shortClassCell = Array.from(
            selectedTrain.querySelectorAll('strong span')
        ).find(span => {
            const style = window.getComputedStyle(span);

            const isVisible =
                style.display !== 'none' &&
                style.visibility !== 'hidden' &&
                style.opacity !== '0' &&
                span.offsetParent !== null;

            const visibleText = span.innerText.trim().toUpperCase();

            return isVisible && (
                visibleText === expectedClass ||
                visibleText === classCode
            );
        });

        // à¤œà¥‹ à¤­à¥€ Class à¤®à¤¿à¤²à¥‡, à¤‰à¤¸à¥€ à¤•à¥‹ à¤•à¥à¤²à¤¿à¤• à¤•à¤°à¤¨à¤¾ à¤¹à¥ˆ
        const classClickTarget = fullClassCell || shortClassCell;

        if (!classClickTarget) {
            console.log(
                '[SABBOLE BOOKING] Saved Travel Class not found:',
                expectedClass,
                classCode
            );

            await new Promise(resolve => setTimeout(resolve, 300));
            continue;
        }

        console.log(
            '[SABBOLE BOOKING] Class found:',
            classClickTarget.innerText.trim()
        );

        // Class à¤•à¥à¤²à¤¿à¤• à¤•à¤°à¤¨à¥‡ à¤¸à¥‡ à¤ªà¤¹à¤²à¥‡ Passenger Page à¤šà¥‡à¤• à¤•à¤°à¥‡à¤‚
        if (
            document.querySelector(
                'p-autocomplete[formcontrolname="passengerName"] input'
            )
        ) {
            console.log(
                '[SABBOLE BOOKING] Passenger page detected before class click. Retry stopped.'
            );

            return true;
        }
        await simulateClick(classClickTarget);
        console.log('[SABBOLE BOOKING] Class click completed. Waiting for availability update...');
        await new Promise(resolve => setTimeout(resolve, 300));
        console.log(
            '[SABBOLE BOOKING] Saved Travel Class clicked again:',
            expectedClass
        );

        // STEP 2: Loader à¤ªà¥‚à¤°à¥€ à¤¤à¤°à¤¹ à¤¹à¤Ÿà¤¨à¥‡ à¤•à¤¾ à¤‡à¤‚à¤¤à¤œà¤¾à¤°
        let loaderStart = Date.now();
        let loaderRemoved = false;

        while (Date.now() - loaderStart < 30000) {
            const loader = document.querySelector('#loaderP');

            const loaderVisible = !!(
                loader &&
                getComputedStyle(loader).display !== 'none' &&
                getComputedStyle(loader).visibility !== 'hidden' &&
                getComputedStyle(loader).opacity !== '0'
            );

            if (!loaderVisible) {
                loaderRemoved = true;
                break;
            }

            await new Promise(resolve => setTimeout(resolve, 150));
        }

        if (!loaderRemoved) {
            console.log('[SABBOLE BOOKING] Loader timeout. Retrying next attempt.');
            continue;
        }
        // Class selection à¤•à¥‡ à¤¬à¤¾à¤¦ Train à¤•à¥‹ DOM à¤¸à¥‡ à¤¦à¥‹à¤¬à¤¾à¤°à¤¾ à¤–à¥‹à¤œà¤¨à¤¾
        const refreshedTrain = Array.from(
            document.querySelectorAll('app-train-avl-enq')
        ).find(train => {
            const heading = train.querySelector('.train-heading')
                ?.innerText?.trim() || '';

            return heading.includes(`(${targetTrainNumber})`);
        });

        if (!refreshedTrain) {
            console.log('[SABBOLE BOOKING] Train not found after class selection.');
            continue;
        }

        selectedTrain = refreshedTrain;
        // STEP 3: à¤‰à¤¸à¥€ Journey Date à¤•à¥‹ à¤¢à¥‚à¤‚à¤¢à¤¨à¤¾
        // à¤¹à¤° Retry à¤®à¥‡à¤‚ Saved Journey Date à¤•à¥‹ à¤¦à¥‹à¤¬à¤¾à¤°à¤¾ à¤–à¥‹à¤œà¤¨à¤¾
        // STEP 3: Saved Journey Date à¤•à¥‹ à¤¦à¥‹à¤¬à¤¾à¤°à¤¾ à¤–à¥‹à¤œà¥‡à¤‚
        const dateCell = Array.from(
            selectedTrain.querySelectorAll(
                'div div table td div.pre-avl'
            )
        ).find(element =>
            isMatchingTrainDateCell(element, formattedDate)
        );

        if (!dateCell) {
            console.log(
                '[SABBOLE BOOKING] Saved journey date not found. Retrying...'
            );

            await new Promise(resolve => setTimeout(resolve, 300));
            continue;
        }
        // Date à¤•à¥à¤²à¤¿à¤• à¤•à¤°à¤¨à¥‡ à¤¸à¥‡ à¤ªà¤¹à¤²à¥‡ Passenger Page à¤šà¥‡à¤• à¤•à¤°à¥‡à¤‚
        if (
            document.querySelector(
                'p-autocomplete[formcontrolname="passengerName"] input'
            )
        ) {
            console.log(
                '[SABBOLE BOOKING] Passenger page detected before date click. Retry stopped.'
            );

            return true;
        }
        // STEP 4: Journey Date à¤ªà¤° à¤•à¥à¤²à¤¿à¤• à¤•à¤°à¥‡à¤‚
        await simulateClick(dateCell);

        console.log(
            '[SABBOLE BOOKING] Saved journey date clicked:',
            formattedDate
        );
        await new Promise(resolve => setTimeout(resolve, 300));

        // STEP 5: Date à¤•à¥à¤²à¤¿à¤• à¤•à¥‡ à¤¬à¤¾à¤¦ Loader à¤¹à¤Ÿà¤¨à¥‡ à¤•à¤¾ à¤‡à¤‚à¤¤à¤œà¤¾à¤°
        let dateLoaderStart = Date.now();
        let dateLoaderRemoved = false;

        while (Date.now() - dateLoaderStart < 30000) {
            const loader = document.querySelector('#loaderP');

            const loaderVisible = !!(
                loader &&
                getComputedStyle(loader).display !== 'none' &&
                getComputedStyle(loader).visibility !== 'hidden' &&
                getComputedStyle(loader).opacity !== '0'
            );

            if (!loaderVisible) {
                dateLoaderRemoved = true;
                break;
            }

            await new Promise(resolve => setTimeout(resolve, 150));
        }

        if (!dateLoaderRemoved) {
            console.log('[SABBOLE BOOKING] Date loader timeout. Retrying next attempt.');
            continue;
        }

        // STEP 6: Date selection à¤•à¥‡ à¤¬à¤¾à¤¦ Train à¤•à¥‹ à¤¦à¥‹à¤¬à¤¾à¤°à¤¾ à¤–à¥‹à¤œà¤¨à¤¾
        const latestTrain = Array.from(
            document.querySelectorAll('app-train-avl-enq')
        ).find(train => {
            const heading = train.querySelector('.train-heading')
                ?.innerText?.trim() || '';

            return heading.includes(`(${targetTrainNumber})`);
        });

        if (!latestTrain) {
            console.log('[SABBOLE BOOKING] Train not found after date selection.');
            continue;
        }

        selectedTrain = latestTrain;
        // Book Now à¤•à¥à¤²à¤¿à¤• à¤•à¤°à¤¨à¥‡ à¤¸à¥‡ à¤ªà¤¹à¤²à¥‡ Passenger Page à¤šà¥‡à¤• à¤•à¤°à¥‡à¤‚
        if (
            document.querySelector(
                'p-autocomplete[formcontrolname="passengerName"] input'
            )
        ) {
            console.log(
                '[SABBOLE BOOKING] Passenger page detected before Book Now. Retry stopped.'
            );

            return true;
        }
        // STEP 7: Book Now à¤¤à¥ˆà¤¯à¤¾à¤° à¤¹à¥‹à¤¨à¥‡ à¤•à¤¾ à¤‡à¤‚à¤¤à¤œà¤¾à¤°
        const clicked = await waitAndClickBookNow(selectedTrain);

        if (
            clicked ||
            finalBookingClicked ||
            document.querySelector(
                'p-autocomplete[formcontrolname="passengerName"] input'
            )
        ) {
            console.log(
                '[SABBOLE BOOKING] Booking completed or Passenger page detected. Retry stopped.'
            );

            return true;
        }
    }

    console.log('[SABBOLE BOOKING] All retry attempts completed.');
    return false;
}

function startBookingErrorWatcher(
    selectedTrain,
    classContainer,
    formattedDate
) {
    // à¤ªà¤¹à¤²à¥‡ à¤¸à¥‡ à¤šà¤² à¤°à¤¹à¤¾ Error watcher à¤¬à¤‚à¤¦ à¤•à¤°à¥‡à¤‚
    if (bookingErrorObserver) {
        bookingErrorObserver.disconnect();
        bookingErrorObserver = null;
    }

    // Passenger page à¤ªà¤¹à¤²à¥‡ à¤¸à¥‡ à¤–à¥à¤²à¤¾ à¤¹à¥ˆ à¤¤à¥‹ watcher à¤¶à¥à¤°à¥‚ à¤¨ à¤•à¤°à¥‡à¤‚
    if (
        document.querySelectorAll(
            'p-autocomplete[formcontrolname="passengerName"] input'
        ).length > 0
    ) {
        console.log(
            '[SABBOLE BOOKING] Passenger page already detected.'
        );
        return;
    }

    // Error à¤œà¤¾à¤à¤šà¤¨à¥‡ à¤µà¤¾à¤²à¤¾ à¤®à¥à¤–à¥à¤¯ Function
    const checkBookingError = async () => {

        // Passenger page à¤–à¥à¤²à¤¨à¥‡ à¤ªà¤° à¤¦à¥‹à¤¨à¥‹à¤‚ watcher à¤¬à¤‚à¤¦ à¤•à¤°à¥‡à¤‚
        if (
            document.querySelectorAll(
                'p-autocomplete[formcontrolname="passengerName"] input'
            ).length > 0
        ) {
            bookingErrorObserver?.disconnect();
            bookingErrorObserver = null;

            bookingConfirmationObserver?.disconnect();
            bookingConfirmationObserver = null;

            return;
        }

        if (bookingErrorRetryRunning) return;

        // Passenger page à¤–à¥à¤² à¤šà¥à¤•à¤¾ à¤¹à¥ˆ à¤¤à¥‹ Booking Retry à¤¨ à¤•à¤°à¥‡à¤‚
        if (
            document.querySelector(
                'p-autocomplete[formcontrolname="passengerName"] input'
            )
        ) {
            bookingErrorObserver?.disconnect();
            bookingErrorObserver = null;

            bookingConfirmationObserver?.disconnect();
            bookingConfirmationObserver = null;

            return;
        }

        const errorFound = document.querySelector('div.ui-toast-detail');

        if (!errorFound) return;

        bookingErrorRetryRunning = true;

        bookingErrorObserver?.disconnect();
        bookingErrorObserver = null;

        console.log(
            '[SABBOLE BOOKING] Booking error detected. Closing error and retrying...'
        );

        const closeErr = document.querySelector(
            'a.ui-toast-close-icon'
        );

        if (closeErr) {
            await simulateClick(closeErr);
            console.log('[SABBOLE BOOKING] Error toast closed.');
        } else {
            console.log('[SABBOLE BOOKING] Error toast close button not found.');
        }

        finalBookingClicked = false;

        await new Promise(resolve =>
            setTimeout(resolve, 300)
        );

        let retryResult = false;

        try {
            retryResult = await retryDateAndBookNow(
                selectedTrain,
                classContainer,
                formattedDate,
                Infinity
            );
        } catch (error) {
            console.error(
                '[SABBOLE BOOKING] Error retry failed:',
                error
            );
        } finally {
            bookingErrorRetryRunning = false;
        }


        if (retryResult && finalBookingClicked) {
            console.log(
                '[SABBOLE BOOKING] Error retry completed. Watching for next error...'
            );

            startBookingErrorWatcher(
                selectedTrain,
                classContainer,
                formattedDate
            );
        }
    };

    // MutationObserver à¤¶à¥à¤°à¥‚ à¤•à¤°à¥‡à¤‚
    bookingErrorObserver = new MutationObserver(() => {
        checkBookingError();
    });

    bookingErrorObserver.observe(document.body, {
        childList: true,
        subtree: true
    });

    console.log(
        '[SABBOLE BOOKING] Error watcher started.'
    );

    // à¤ªà¤¹à¤²à¥‡ à¤¸à¥‡ à¤®à¥Œà¤œà¥‚à¤¦ Error à¤¤à¥à¤°à¤‚à¤¤ à¤šà¥‡à¤• à¤•à¤°à¥‡à¤‚
    checkBookingError();
}

// Station Name à¤¸à¥‡ à¤•à¥‡à¤µà¤² Station Code à¤¨à¤¿à¤•à¤¾à¤²à¤¨à¤¾
function getStationCode(station) {
    const value = String(station || '').trim().toUpperCase();
    return /^[A-Z0-9]+$/.test(value) ? value : '';
    // const value = String(station || '').trim();
    // const match = value.match(/-\s*([A-Z0-9]+)(?:\s*\([^)]*\))?\s*$/);
    // return match ? match[1].trim().toUpperCase() : '';
}

// IRCTC Login à¤•à¥‡ à¤¬à¤¾à¤¦ Journey Form à¤†à¤¨à¥‡ à¤•à¤¾ à¤‡à¤‚à¤¤à¤œà¤¾à¤°
async function waitForJourneyForm(timeout = 600000) {
    console.log('[SABBOLE JOURNEY] Waiting for login completion...');

    const startTime = Date.now();

    while (Date.now() - startTime < timeout) {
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

        const fromInput = form?.querySelector('input#origin');
        const toInput = form?.querySelector('input#destination');

        const journeyVisible = !!(
            form &&
            form.getClientRects().length > 0 &&
            fromInput &&
            toInput
        );

        
        if (!loginVisible && journeyVisible) {
            console.log(
                '[SABBOLE JOURNEY] Login completed. Journey form ready.'
            );

            return form;
        }


        await new Promise(resolve => setTimeout(resolve, 500));
    }

    
    console.log('[SABBOLE JOURNEY] Journey form timeout.');

    return null;

}
// Booking Time à¤†à¤¨à¥‡ à¤¤à¤• à¤‡à¤‚à¤¤à¤œà¤¾à¤° à¤•à¤°à¤¨à¤¾

async function waitForBookingOpening() {

    const ticket = bookingData?.ticket;

    if (!ticket) {
        console.log('[SABBOLE TIME] Ticket data missing.');
        return false;
    }

    const quota = String(ticket.quota || '').trim().toUpperCase();
    const travelClass = String(ticket.travelClass || '').trim().toUpperCase();

    const classCode = (
        travelClass.match(/\(([^)]+)\)/)?.[1] || travelClass
    ).trim().toUpperCase();

    const acClasses = ['CC', 'VC', '3E', '3A', '2A', 'EC', 'EV', '1A', 'EA'];

    let targetHour;
    let targetMinute = 0;

    if (
        quota === 'TATKAL' ||
        quota === 'PREMIUM TATKAL'
    ) {
        targetHour = acClasses.includes(classCode) ? 10 : 11;
    } else {
        targetHour = 8;
    }

    const now = new Date();

    const bookingTime = new Date(now);
    bookingTime.setHours(targetHour, targetMinute, 0, 0);

    const formattedBookingTime = bookingTime.toLocaleTimeString(
        'en-IN',
        {
            hour: 'numeric',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
        }
    );

    if (now >= bookingTime) {
        console.log('[SABBOLE TIME] Booking time already started.');

        ipcRenderer.send(
            'sabbole:irctc:status',
            'BOOKING TIME STARTED...'
        );

        return true;
    }

    console.log(
        '[SABBOLE TIME] Waiting for booking time:',
        formattedBookingTime
    );

    ipcRenderer.send(
        'sabbole:irctc:status',
        `BOOKING WILL START AT ${formattedBookingTime}`
    );

    while (Date.now() < bookingTime.getTime()) {
        await new Promise(resolve => setTimeout(resolve, 250));
    }

    console.log('[SABBOLE TIME] Booking time reached.');

    ipcRenderer.send(
        'sabbole:irctc:status',
        'BOOKING TIME REACHED...'
    );

    return true;
}

// IRCTC Journey à¤®à¥‡à¤‚ From à¤”à¤° To Station à¤­à¤°à¤¨à¤¾
async function fillJourneyStations(form) {
    ipcRenderer.send(
        'sabbole:irctc:status',
        'SUCCESSFULLY LOGIN...'
    );
    let lastTxnPopupbtn = document.querySelectorAll('button.btn.btn-primary[type="button"]');
    if (lastTxnPopupbtn.length > 0 && lastTxnPopupbtn[1]) {
      await simulateFastClick(lastTxnPopupbtn[1], 'Last Transaction Popup Closed!');
    }
    if (!form) {
        console.log('[SABBOLE JOURNEY] Journey form not found.');
        return false;
    }
    
    ipcRenderer.send(
        'sabbole:irctc:status',
        'JOURNEY DETAILS FILLING...'
    );
    const fromInput = form.querySelector('input#origin');
    const fromStation = getStationCode(bookingData?.ticket?.fromStation || '');
    if (!fromInput) {
        console.log('[SABBOLE JOURNEY] From/To station input not found.');
        return false;
    }
    if (!fromStation) {
        console.log('[SABBOLE JOURNEY] Station data missing.');
        return false;
    }
    if (fromInput && fromStation) {
        const fromTrying = async () => {
            // 1. Station code type karo
            await humanLikeTyping(fromInput, fromStation);
            // 2. Autocomplete options render hone ka wait karo
            let fromOption = null;
            for (let i = 0; i < 30; i++) {
                await randomDelay(100, 150);
                const listId = fromInput.getAttribute("aria-controls");
                const list = listId? document.getElementById(listId) : document.querySelector("p-autocomplete[formcontrolname='origin'] ul[role='listbox']");
                const options = list?.querySelectorAll("li[role='option']");
                // Pehla actual station option select karo
                fromOption = options? Array.from(options).find(li => li.querySelector("span:not(.disable-selection)") && !li.querySelector(".disable-selection")) : null;
                if (fromOption) break;
            }
            // 3. Pehle station option par click karo
            if (fromOption) {
                await randomDelay(150, 300);
                await simulateClick(fromOption);
            } else {
                console.warn("[SABBOLE] From station suggestion not found:", fromStation);
            }
            // await waitUntil(() => fromInput.value >= fromStation);
            if(fromInput.value.length === (fromStation?.length ?? 0)){
                await fromTrying();
            }else{
                ipcRenderer.send(
                    'sabbole:irctc:status',
                    'SOURCE STATION FILLED...'
                );
            }
        }
        await fromTrying();
    }

    

    const toInput = form.querySelector('input#destination');
    if (!toInput) {
        console.log('[SABBOLE JOURNEY] From/To station input not found.');
        return false;
    }
    const toStation = getStationCode(bookingData?.ticket?.toStation || '');

    if (!toStation) {
        console.log('[SABBOLE JOURNEY] Station data missing.');
        return false;
    }
    if (toInput && toStation) {
        const toTrying = async () => {
            // 1. Destination station code type karo
            await humanLikeTyping(toInput, toStation);
            // 2. Autocomplete suggestion ka wait karo
            let toOption = null;
            for (let i = 0; i < 30; i++) {
                await randomDelay(100, 150);
                const listId = toInput.getAttribute("aria-controls");
                const list = listId? document.getElementById(listId) : document.querySelector("p-autocomplete[formcontrolname='destination'] ul[role='listbox']");
                const options = list?.querySelectorAll("li[role='option']");
                // Pehla actual station option select karo
                toOption = options? Array.from(options).find(li => li.querySelector("span:not(.disable-selection)") && !li.querySelector(".disable-selection")) : null;
                if (toOption) break;
            }
            // 3. Pehle station option par click karo
            if (toOption) {
                await randomDelay(150, 300);
                await simulateClick(toOption);
            }
            if(toInput.value.length === (toStation?.length ?? 0)){
                await toTrying();
            }else{
                ipcRenderer.send(
                    'sabbole:irctc:status',
                    'DESTINATION STATION FILLED...'
                );
            }
        }
        await toTrying();
    }
    console.log('[SABBOLE JOURNEY] Both stations selected successfully.');
    const dateInput = form.querySelector("input#jDate");
    const ticketDate = bookingData?.ticket?.journeyDate;
    if (dateInput && ticketDate) {
        const dateTrying = async () => {
            const formattedDate = ticketDate?.split("-").reverse().join("/");
            await humanLikeTyping(dateInput, formattedDate);
            if(dateInput.value.length !== (formattedDate?.length ?? 0)){
                await dateTrying();
            }else{
                ipcRenderer.send(
                    'sabbole:irctc:status',
                    'DATE FILLED...'
                );
            }
        }
        await dateTrying();
    }
    const classContainer = form.querySelector("#journeyClass");
    const travelClass = bookingData?.ticket?.travelClass;
    if (classContainer && travelClass) {
      const classBtn = classContainer.querySelector("div[role='button']");
      await randomDelay(150, 300);
      if (classBtn) await simulateClick(classBtn);
      if (travelClass) {
        const classOption = [...classContainer.querySelectorAll("ul li")].find((el) => el.innerText.trim().toLowerCase() === travelClass.trim().toLowerCase());
        await randomDelay(150, 300);
        if (classOption) await simulateClick(classOption);
      }
    }
    ipcRenderer.send(
        'sabbole:irctc:status',
        'CLASS SELECTED...'
    );
    const quotaContainer = form.querySelector("#journeyQuota");
    const quota = bookingData?.ticket?.quota;
    if (quotaContainer) {
      await randomDelay(150, 300);
      const quotaBtn = quotaContainer.querySelector("div[role='button']");
      if (quotaBtn) await simulateClick(quotaBtn);
      if (quota) {
        const quotaOption = [...quotaContainer.querySelectorAll("ul li")].find((el) => el.innerText.trim().toLowerCase() === quota.trim().toLowerCase());
        await randomDelay(150, 300);
        if (quotaOption) await simulateClick(quotaOption);
      }
    }
    ipcRenderer.send(
        'sabbole:irctc:status',
        'QUOTA SELECTED...'
    );
    const visibleButtons = Array.from(
        document.querySelectorAll('button')
    ).filter(button =>
        button.getClientRects().length > 0
    );

    console.log(
        '[SABBOLE JOURNEY] Visible Buttons:',
        JSON.stringify(
            visibleButtons.map(button => ({
                text: button.innerText.trim(),
                className: button.className,
                disabled: button.disabled,
                id: button.id
            })),
            null,
            2
        )
    );
    ipcRenderer.send(
        'sabbole:irctc:status',
        'ALL JOURNEY DETAILS FILLED...'
    );
    const searchButton = form.querySelector('button[type="submit"][class="search_btn train_Search"]');
    if (searchButton && !searchButton.disabled) {
        console.log('[SABBOLE JOURNEY] Search Trains button found and enabled.');
        console.log('[SABBOLE JOURNEY] Clicking Search Trains button...');
        ipcRenderer.send(
            'sabbole:irctc:status',
            'JOURNEY DETAILS SUBMITTING...'
        );
        await simulateClick(searchButton);

        console.log('[SABBOLE JOURNEY] Search Trains button clicked.');

        console.log(
            '[SABBOLE JOURNEY] Train list loaded:',
            document.querySelectorAll('app-train-avl-enq').length
        );
        // =======================================
        // JOURNEY SEARCH COMPLETE â†’ MAIN PROCESS
        // =======================================

        console.log(
            '[SABBOLE JOURNEY TASK] Search completed. Sending signal to Main.'
        );

        ipcRenderer.send(
            'sabbole:irctc:journey-search-complete'
        );

        return true;
        const trainList = Array.from(
            document.querySelectorAll('app-train-avl-enq')
        );

        console.log(
            '[SABBOLE JOURNEY] Available Trains:',
            JSON.stringify(
                trainList.map((train, index) => ({
                    index,
                    trainName: train.querySelector('.train-heading')?.innerText?.trim() || '',
                    text: train.innerText.trim().substring(0, 300)
                })),
                null,
                2
            )
        );
        const ticketTrainFields = Object.fromEntries(
            Object.entries(bookingData?.ticket || {})
                .filter(([key]) => /train/i.test(key))
        );

        console.log(
            '[SABBOLE TICKET] Train Fields:',
            JSON.stringify(ticketTrainFields, null, 2)
        );
        const targetTrainNumber = String(
            bookingData?.ticket?.trainNumber || ''
        ).trim();
        console.log(
            '[SABBOLE TICKET] All Ticket Data:',
            JSON.stringify(bookingData?.ticket, null, 2)
        );
        const matchedTrain = trainList.find(train => {
            const heading = train.querySelector('.train-heading')
                ?.innerText?.trim() || '';

            return heading.includes(`(${targetTrainNumber})`);
        });

        if (matchedTrain) {
            console.log(
                '[SABBOLE JOURNEY] Matching Train Found:',
                matchedTrain.querySelector('.train-heading')?.innerText?.trim()
            );

            console.log(
                '[SABBOLE JOURNEY] Matching Train Details:',
                matchedTrain.innerText.trim()
            );
            // STEP 4: Saved Travel Class à¤•à¥‡ à¤…à¤¨à¥à¤¸à¤¾à¤° Matching Train à¤®à¥‡à¤‚ Class à¤¢à¥‚à¤‚à¤¢à¤¨à¤¾
            const selectedTravelClass = String(
                bookingData?.ticket?.travelClass || ''
            ).trim();
            if (!selectedTravelClass) {
                console.log('[SABBOLE JOURNEY] Saved Travel Class is missing.');

                ipcRenderer.send(
                    'sabbole:irctc:status',
                    'ERROR: TRAVEL CLASS MISSING'
                );

                return false;
            }
            console.log(
                '[SABBOLE JOURNEY] Travel Class To Select:',
                selectedTravelClass
            );

            const classSection = Array.from(
                matchedTrain.querySelectorAll('*')
            ).find(element =>
                element.children.length === 0 &&
                element.innerText.trim().toUpperCase() ===
                    selectedTravelClass.toUpperCase()
            );

            console.log(
                '[SABBOLE JOURNEY] Selected Class Element:',
                classSection
            );

            console.log(
                '[SABBOLE JOURNEY] Selected Class Parent Details:',
                classSection?.parentElement?.parentElement?.innerText || 'Not Found'
            );

            const classContainer =
                classSection?.parentElement?.parentElement;
                if (!classContainer) {
                    ipcRenderer.send(
                        'sabbole:irctc:status',
                        `ERROR: TRAVEL CLASS NOT MATCHED - ${selectedTravelClass || 'MISSING'}`
                    );
                    console.log(
                        '[SABBOLE JOURNEY] Required Travel Class not found:',
                        selectedTravelClass
                    );

                    console.log(
                        '[SABBOLE JOURNEY] Available Classes:',
                        Array.from(
                            matchedTrain.querySelectorAll('*')
                        )
                        .filter(element =>
                            element.children.length === 0 &&
                            element.innerText.trim()
                        )
                        .map(element => element.innerText.trim())
                        .filter(text => /\([A-Z0-9]+\)/.test(text))
                    );

                    return false;
                }
                // Booking Time à¤•à¤¾ à¤‡à¤‚à¤¤à¤œà¤¾à¤° â€” Train à¤”à¤° Class à¤®à¤¿à¤²à¤¨à¥‡ à¤•à¥‡ à¤¬à¤¾à¤¦
                const bookingTimeReady = await waitForBookingOpening();

                if (!bookingTimeReady) {
                    return false;
                }
                ipcRenderer.send(
                    'sabbole:irctc:status',
                    'BOOKING START...'
                );
            // STEP 5: Saved Travel Class à¤ªà¤° à¤•à¥à¤²à¤¿à¤• à¤•à¤°à¤¨à¤¾
            if (classContainer) {
                console.log(
                    '[SABBOLE JOURNEY] Clicking Selected Class:',
                    selectedTravelClass
                );

                classContainer.click();

                await new Promise(resolve => setTimeout(resolve, 2000));

                console.log(
                    '[SABBOLE JOURNEY] Train HTML After Sleeper Click:',
                    matchedTrain.innerText.trim()
                );

                console.log(
                    '[SABBOLE JOURNEY] Buttons After Sleeper Click:',
                    Array.from(matchedTrain.querySelectorAll('button, a'))
                        .map(element => ({
                            tag: element.tagName,
                            text: element.innerText.trim(),
                            className: element.className,
                            html: element.outerHTML
                        }))
                );
                
                const savedDate = String(
                    bookingData?.ticket?.journeyDate || ''
                ).trim();

                const dateParts = savedDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);

                if (!dateParts) {
                    console.log('[SABBOLE JOURNEY] Invalid saved journey date:', savedDate);
                    return false;
                } else {
                    const [, year, month, day] = dateParts;
                    const dateObject = new Date(Number(year), Number(month) - 1, Number(day));
                    if (
                        dateObject.getFullYear() !== Number(year) ||
                        dateObject.getMonth() !== Number(month) - 1 ||
                        dateObject.getDate() !== Number(day)
                    ) {
                        console.log('[SABBOLE JOURNEY] Invalid calendar date:', savedDate);
                        return false;
                    }
                    const formattedDate =
                        dateObject.toLocaleDateString('en-US', { weekday: 'short' }) +
                        ', ' + Number(day) +
                        ' ' +
                        dateObject.toLocaleDateString('en-US', { month: 'short' });

                    console.log('[SABBOLE JOURNEY] Saved Date To Select:', formattedDate);

                    const dateCell = Array.from(
                        matchedTrain.querySelectorAll('div div table td div.pre-avl')
                    ).find(element =>
                        isMatchingTrainDateCell(element, formattedDate)
                    );

                    if (dateCell) {
                        console.log('[SABBOLE JOURNEY] Matching Date Cell Found:', dateCell.outerHTML);
                        console.log('[SABBOLE JOURNEY] Clicking Saved Journey Date...');

                        dateCell.click();

                        console.log(
                            '[SABBOLE JOURNEY] After Saved Date Click:',
                            matchedTrain.innerText.trim()
                        );

                        const bookButton = Array.from(
                            matchedTrain.querySelectorAll('button')
                        ).find(button => button.innerText.trim().includes('Book Now'));

                        console.log('[SABBOLE BOOK NOW AFTER DATE CLICK]', {
                            found: !!bookButton,
                            disabled: bookButton?.disabled,
                            className: bookButton?.className,
                            trainText: matchedTrain.innerText.trim()
                        });
                        // STEP 1: à¤ªà¤¹à¤²à¥‡ Book Now à¤¤à¥ˆà¤¯à¤¾à¤° à¤¹à¥‹à¤¨à¥‡ à¤•à¤¾ à¤‡à¤‚à¤¤à¤œà¤¾à¤°
                        let bookClicked = await waitAndClickBookNow(
                            matchedTrain
                        );

                        // STEP 2: à¤¤à¥ˆà¤¯à¤¾à¤° à¤¨à¤¹à¥€à¤‚ à¤¹à¥à¤† à¤¤à¥‹ Class à¤ªà¤° à¤•à¥à¤²à¤¿à¤•, à¤«à¤¿à¤° Date à¤ªà¤°
                        if (!bookClicked) {
                            console.log(
                                '[SABBOLE BOOKING] Book Now not ready. Retrying Class and Date...'
                            );

                            bookClicked = await retryDateAndBookNow(
                                matchedTrain,
                                classContainer,
                                formattedDate,
                                Infinity
                            );
                        }

                        console.log('[SABBOLE BOOKING] Final Result:', bookClicked);
                        if (bookClicked) {
                            // Booking Error à¤†à¤¨à¥‡ à¤ªà¤° Retry Watcher à¤šà¤¾à¤²à¥‚ à¤•à¤°à¤¨à¤¾
                            startBookingErrorWatcher(
                                matchedTrain,
                                classContainer,
                                formattedDate
                            );
                            // Confirmation popup à¤•à¥‹ à¤¬à¤¿à¤¨à¤¾ à¤°à¥à¤•à¥‡ detect à¤•à¤°à¤¨à¤¾
                            startBookingConfirmationWatcher();

                            const passengerPageReady = await waitForPassengerDetailsPage(Infinity);

                            
                            if (passengerPageReady) {

                                // Passenger page à¤–à¥à¤²à¤¨à¥‡ à¤ªà¤° à¤¦à¥‹à¤¨à¥‹à¤‚ Watcher à¤¬à¤‚à¤¦ à¤•à¤°à¥‡à¤‚
                                if (bookingConfirmationObserver) {
                                    bookingConfirmationObserver.disconnect();
                                    bookingConfirmationObserver = null;
                                }

                                if (bookingErrorObserver) {
                                    bookingErrorObserver.disconnect();
                                    bookingErrorObserver = null;
                                }

                                console.log(
                                    '[SABBOLE BOOKING] Passenger page detected. All booking watchers stopped.'
                                );

                                console.log('[SABBOLE PASSENGER] Ready to fill passenger details.');

                                const rowsReady = await preparePassengerRows();

                                if (rowsReady) {
                                    console.log('[SABBOLE PASSENGER] Passenger rows prepared.');

                                    const passengersFilled = await fillPassengerDetails();

                                    if (passengersFilled) {
                                        console.log('[SABBOLE PASSENGER] All passenger details entered.');

                                        await new Promise(resolve => setTimeout(resolve, 1000));
                                        startReviewBookingWatcher();

                                        const continueClicked = await clickPassengerContinueButton();

                                        if (continueClicked) {

                                            console.log(
                                                '[SABBOLE CONTINUE] Passenger Continue step completed.'
                                            );

                                            // Continue à¤•à¥à¤²à¤¿à¤• à¤¹à¥‹à¤¨à¥‡ à¤•à¥‡ à¤¬à¤¾à¤¦ Passenger Observer à¤¶à¥à¤°à¥‚ à¤•à¤°à¥‡à¤‚
                                            startPassengerSubmitObserver();

                                        } else {

                                            console.log(
                                                '[SABBOLE CONTINUE] Continue button click skipped.'
                                            );

                                            return false;
                                        }

                                    } else {
                                        console.log('[SABBOLE PASSENGER] Passenger details could not be filled.');
                                        return false;
                                    }

                                } else {
                                    console.log('[SABBOLE PASSENGER] Passenger rows preparation failed.');
                                    return false;
                                }

                            } else {
                                console.log('[SABBOLE PASSENGER] Could not detect passenger page.');
                                return false;
                            }
                        } else {
                            console.log(
                                '[SABBOLE BOOKING] Book Now was not clicked. Booking flow stopped.'
                            );

                            return false;
                        }
                    } else {
                        console.log(
                            '[SABBOLE JOURNEY] Saved Date Cell Not Found:',
                            formattedDate
                        );

                        console.log(
                            '[SABBOLE JOURNEY] Available Date Cells:',
                            Array.from(
                                matchedTrain.querySelectorAll('div div table td div.pre-avl')
                            ).map(element => ({
                                text: element.innerText.trim(),
                                html: element.outerHTML
                            }))
                        );

                        return false;
                    }
                }

            }
            console.log(
                '[SABBOLE JOURNEY] Selected Class Container HTML:',
                classContainer?.outerHTML || 'Not Found'
            );
        } else {
            console.log(
                '[SABBOLE JOURNEY] Train not found:',
                targetTrainNumber
            );

            ipcRenderer.send(
                'sabbole:irctc:status',
                `ERROR: TRAIN NUMBER NOT MATCHED - ${targetTrainNumber || 'MISSING'}`
            );

            return false;
        }
    } else {
        console.log('[SABBOLE JOURNEY] Search Trains button not found or disabled.');
        return false;
    }

    console.log('[SABBOLE JOURNEY] All journey details filled successfully.');

    return true;
    
}
// =======================================
// TASK: SELECT JOURNEY
// =======================================

let finalClicked = false, journeyObserver = false, toastInterval = ''; // Track if final booking click happened
async function selectJourney1() {
    await randomDelay(1000, 1500);
  if (finalClicked) return;
  if (journeyObserver && typeof journeyObserver.disconnect === "function") {
    try {
      journeyObserver.disconnect();
      console.log("Observer disconnect!");
    } catch (err) {
      console.warn("Observer disconnect error:", err);
    }
  }
  clearInterval(toastInterval);
  // await statusUpdate('🔄 बुकिंग शुरू हो गई।');
  // ✅ Helper to wait for specific milliseconds
  // const wait = (ms) => new Promise(res => setTimeout(res, ms));
  // ✅ Step 1: Handle toast link (asynchronously — can appear later)
  toastInterval = setInterval(async () => {
    const toastLink = document.querySelector("#divMain > div > app-train-list > p-toast > div > p-toastitem > div > div > a") || document.querySelector("body > app-root > app-home > div.header-fix > app-header > p-toast > div > p-toastitem > div > div > a");
    const loader = document.querySelector("#loaderP");
    const loaderVisible = loader && loader.style.display !== "none";
    if (toastLink && !loaderVisible) {
      clearInterval(toastInterval);
      await simulateClick(toastLink, '⚠️ Error Closed !');
      await selectJourney();
      // document.querySelector('div.ui-toast-detail') || findElementByText('div','Aadhaar authentication of IRCTC user profile is mandatory to book Tatkal and Premium Tatkal tickets.');
    }
  }, 350);

  const trainNo = String(bookingData?.ticket?.trainNumber || '').trim();
  if (!trainNo) return;
  // ✅ Step 2: Get train list container
  const trainListParent = document.querySelector("#divMain > div > app-train-list");
  if (!trainListParent) return;// console.error("❌ Train list container not found.");
  // ✅ Step 3: Extract relevant user details
  const trainItems    = Array.from(trainListParent.querySelectorAll(".tbis-div app-train-avl-enq"));
  const className     = bookingData?.ticket?.travelClass || '';
  const journeyDate   = new Date(bookingData?.ticket?.journeyDate || '');
  const formattedDate = journeyDate.toDateString().split(" ")[0] + ", " + journeyDate.toDateString().split(" ")[2] + " " + journeyDate.toDateString().split(" ")[1];
  // ✅ Step 4: Find train block by number
  const selectedTrain = trainItems.find(e => e.querySelector("div.train-heading")?.innerText.trim().includes(trainNo));
  if (!selectedTrain) {
    ipcRenderer.send(
        'sabbole:irctc:status',
        'TRAIN NO. '+trainNo+' NOT FOUND!'
    );
    return;
    }
  // ✅ Helper to check if an element is visible
  const isLoaderVisible = (el) => {
    if (!el) return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden" && style.opacity !== '0';
  };
  // ✅ Step 5: Find class element
  const classCell = Array.from(selectedTrain.querySelectorAll("table tr td div.pre-avl")).find(td => td.querySelector("div strong")?.innerText.trim() === className) || Array.from(selectedTrain.querySelectorAll("strong span")).find(span => {
    const style = window.getComputedStyle(span);
    const isVisible = style.display !== "none" && style.visibility !== "hidden" && style.opacity !== "0" && span.offsetParent !== null;
    if (!isVisible) return false;
    const visibleText = span.innerText.trim();
    return (visibleText === className || (className.includes("(") && visibleText === className.match(/\(([^)]+)\)/)?.[1]));
  });
  if (!classCell){
    ipcRenderer.send(
        'sabbole:irctc:status',
        className+' CLASS NOT FOUND!'
    );
    return false;
  }
    // ✅ Step 6: Wait for loader to disappear before next action
    const loader = document.querySelector("#loaderP");
    if (isLoaderVisible(loader)) return;
    const heading = document.querySelector('div.hidden-xs[tabindex="0"][aria-label\*="Result for and displayed"]');
    if (heading) {
        const style = window.getComputedStyle(heading);
        const isVisible = style.display !== "none" && style.visibility !== "hidden" && style.opacity !== "0" && heading.getClientRects().length > 0;
        if (isVisible) {
            if (document.activeElement === heading) heading.blur();
            heading.removeAttribute("tabindex");
        }
    }
    const rect = classCell.getBoundingClientRect();
    const isVisible = rect.bottom > 0 && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth;
    if (!isVisible) {
        classCell.scrollIntoView({behavior: "smooth", block: "center", inline: "center"});
        await waitForScrollEnd();
    }
//   const ranges = [
//     {start: "07:59:00", end: "08:01:00", at: "07:59:59:500"},
//     {start: "09:59:00", end: "10:01:00", at: "09:59:59:500"},
//     {start: "10:59:00", end: "11:01:00", at: "10:59:59:500"}
//   ];
//   const now = getLocalTimeDate();
//   let clickStartNow = null;
//   for (const r of ranges) {
//     if (now >= parseTime(r.start) && now <= parseTime(r.end)) {
//       clickStartNow = r.at;
//       break;
//     }
//   }
//   if (clickStartNow) await waitForNext(clickStartNow);
    const bookingTimeReady = await waitForBookingOpening();
    if (!bookingTimeReady) {
        console.log(
            '[SABBOLE SELECT JOURNEY] Booking time not ready.'
        );
        return false;
    }
    ipcRenderer.send(
        'sabbole:irctc:status',
        'BOOKING START...'
    );
  await simulateClick(classCell);
  await randomDelay(100, 200);
  // await new Promise(r => {
  //   ["mousemove","mouseover","mousedown","mouseup","click"].forEach(e=>classCell.dispatchEvent(new MouseEvent(e,{bubbles:true,cancelable:true,view:window})));
  //   r();
  // });
  // ["mousemove","mouseover","mousedown","mouseup","click"].forEach(e=>classCell.dispatchEvent(new MouseEvent(e,{bubbles:true,cancelable:true,view:window})));
  // ✅ Step 8: Observe the train block for date list loading
  let dateCheckStarted = false;
  journeyObserver = new MutationObserver(async (mutations, observer) => {
    if (finalClicked || dateCheckStarted) return;
    dateCheckStarted = true;
    // ✅ Step 9: Find date cell dynamically
    const availblityChecking = async () => {
      const loaderP = document.querySelector("#loaderP");
      if (isLoaderVisible(loaderP)) return setTimeout(async () => 150);
      const dateCell = Array.from(selectedTrain.querySelectorAll("div div table td div.pre-avl")).find(td => td.querySelector('div')?.innerText.trim() == formattedDate);
      if (!dateCell){
        return await new Promise(async resolve => {
          if (finalClicked) return resolve();
          await randomDelay(250, 300);
          await selectJourney();
          resolve();
        });
      }
      clearInterval(toastInterval);
      // ✅ Step 10: Find date cell and click
      await simulateClick(dateCell);
      const tryBooking = async () => {
        if (isLoaderVisible(loader)) return setTimeout(async () => await tryBooking(), 100);// console.warn("Loader still visible, retrying...");
        const bookBtn = selectedTrain.querySelector('button[type="button"][class="btnDefault train_Search ng-star-inserted"]');
        // ✅ Step 11: Wait for Book button to become active
        if (!bookBtn || bookBtn.disabled || bookBtn.classList.contains("disable-book")) {
          // console.warn("✅ Step 12: ⏳ Book button not ready, retrying...");
          return await new Promise(async resolve => {
            if (finalClicked) return resolve();
            await selectJourney();
            resolve();
          });
          // return await selectJourney();
        }else{
          if (finalClicked) return;
          finalClicked = true;
          observer.disconnect();
          await randomDelay(150, 300);
          await simulateClick(bookBtn);
          await randomDelay(100, 150);
          if (findElementByText('span', 'Confirmation') && findElementByText('span', 'Do you want to continue with the same?')) await simulateClick(findElementByText('span', 'Yes') || document.querySelector("button:contains('Yes')"));
          await randomDelay(150, 300);
          new MutationObserver(async (mutations, observer) => {
            let retryInterval = null;
            if(document.querySelector('div.ui-toast-detail') || findElementByText('div', 'Error!')){
              finalClicked = false;
              observer.disconnect();
              const closeErr = document.querySelector('a.ui-toast-close-icon');
              if (closeErr) {
                await simulateClick(closeErr);
              }
              await selectJourney();
            }
            if (window.location.href.includes("booking/psgninput")) {
              observer.disconnect();
              retryInterval = setInterval(async () => {
                if (!document.querySelectorAll("p-autocomplete > span > input").length) return;
                if (document.querySelectorAll("p-autocomplete > span > input")[0].value !== '') {
                  clearInterval(retryInterval);
                  retryInterval = null;
                  return;
                }
                clearInterval(retryInterval);
                retryInterval = null;
                keyCounter = new Date().getTime();
                // await fillPassengerDetails();
              }, 1000);
            }
          }).observe(document.body, {childList: true, subtree: true});
        }
      };
      await tryBooking();
    }
    await availblityChecking();
  });
  journeyObserver.observe(selectedTrain, {attributes: false, childList: true, subtree: true});
    const passengerPageReady = await waitForPassengerDetailsPage(Infinity);
    if (passengerPageReady && !waitPassengerPage) {
        console.log(
            '[SABBOLE SELECT JOURNEY] Passenger page detected. Notifying Main.'
        );
        ipcRenderer.send(
            'sabbole:irctc:passenger-page-ready'
        );
    }
    return true;
}

async function selectJourney() {
    console.log('[SABBOLE SELECT JOURNEY] Task started.');

    if (!bookingData?.ticket) {
        console.log('[SABBOLE SELECT JOURNEY] Booking data missing.');
        return false;
    }

    const targetTrainNumber = String(
        bookingData?.ticket?.trainNumber || ''
    ).trim();

    console.log(
        '[SABBOLE SELECT JOURNEY] Target Train Number:',
        targetTrainNumber
    );

    if (!targetTrainNumber) {
        console.log('[SABBOLE SELECT JOURNEY] Train number missing.');
        return false;
    }

    // =======================================
    // WAIT FOR TARGET TRAIN TO LOAD
    // =======================================

    let matchedTrain = null;
    let trainList = [];
    const trainWaitStarted = Date.now();
    const trainWaitLimit = 30000;

    while (Date.now() - trainWaitStarted < trainWaitLimit) {

        trainList = Array.from(
            document.querySelectorAll('app-train-avl-enq')
        );

        matchedTrain = trainList.find(train => {
            const heading = train.querySelector('.train-heading')
                ?.innerText?.trim() || '';

            return heading.includes(`(${targetTrainNumber})`);
        });

        if (matchedTrain) break;

        await new Promise(resolve => setTimeout(resolve, 1000));
    }

    if (!matchedTrain) {
        console.log(
            '[SABBOLE SELECT JOURNEY] Target train not found after waiting:',
            targetTrainNumber
        );

        ipcRenderer.send(
            'sabbole:irctc:status',
            `ERROR: TRAIN NUMBER NOT MATCHED - ${targetTrainNumber}`
        );

        return false;
    }

    console.log(
        '[SABBOLE SELECT JOURNEY] Matching Train Found:',
        matchedTrain.querySelector('.train-heading')?.innerText?.trim()
    );
    console.log(
        '[SABBOLE SELECT JOURNEY] Matching Train Details:',
        matchedTrain.innerText.trim()
    );
    const selectedTravelClass = String(
        bookingData?.ticket?.travelClass || ''
    ).trim();

    console.log(
        '[SABBOLE SELECT JOURNEY] Target Travel Class:',
        selectedTravelClass
    );

    // =======================================
    // WAIT FOR BOOKING TIME
    // =======================================

    const bookingTimeReady = await waitForBookingOpening();

    if (!bookingTimeReady) {
        console.log(
            '[SABBOLE SELECT JOURNEY] Booking time not ready.'
        );
        return false;
    }

    // =======================================
    // REFRESH TRAIN LIST AFTER WAITING
    // =======================================

    trainList = Array.from(
        document.querySelectorAll('app-train-avl-enq')
    );

    matchedTrain = trainList.find(train => {
        const heading = train.querySelector('.train-heading')
            ?.innerText?.trim() || '';

        return heading.includes(`(${targetTrainNumber})`);
    });

    if (!matchedTrain) {
        console.log(
            '[SABBOLE SELECT JOURNEY] Train missing after booking time wait.'
        );
        return false;
    }

    console.log(
        '[SABBOLE SELECT JOURNEY] Refreshed Train:',
        matchedTrain.querySelector('.train-heading')?.innerText?.trim()
    );

    // =======================================
    // FIND TRAVEL CLASS AGAIN
    // =======================================

    const classSection = Array.from(
        matchedTrain.querySelectorAll('*')
    ).find(element =>
        element.children.length === 0 &&
        element.innerText.trim().toUpperCase() ===
            selectedTravelClass.toUpperCase()
    );

    const classContainer =
        classSection?.parentElement?.parentElement;

    if (!classContainer) {
        console.log(
            '[SABBOLE SELECT JOURNEY] Travel Class Not Found After Wait:',
            selectedTravelClass
        );
        return false;
    }

    console.log(
        '[SABBOLE SELECT JOURNEY] Refreshed Class Container:',
        classContainer.innerText.trim()
    );
    ipcRenderer.send(
        'sabbole:irctc:status',
        'BOOKING START...'
    );

    console.log(
        '[SABBOLE SELECT JOURNEY] Clicking Travel Class:',
        selectedTravelClass
    );

    await simulateClick(classContainer);

    await new Promise(resolve => setTimeout(resolve, 500));
    const trainListParent = document.querySelector("#divMain > div > app-train-list");
    if (!trainListParent) return;
    const trainItems    = Array.from(trainListParent.querySelectorAll(".tbis-div app-train-avl-enq"));
    const journeyDate   = new Date(bookingData?.ticket?.journeyDate || '');
    const formattedDate = journeyDate.toDateString().split(" ")[0] + ", " + journeyDate.toDateString().split(" ")[2] + " " + journeyDate.toDateString().split(" ")[1];
    matchedTrain = trainItems.find(e => e.querySelector("div.train-heading")?.innerText.trim().includes(targetTrainNumber));
    if (!matchedTrain) return;
    const dateCell = Array.from(matchedTrain.querySelectorAll("div div table td div.pre-avl")).find(td => td.querySelector('div')?.innerText.trim() == formattedDate);

    if (!dateCell) {
        console.log(
            '[SABBOLE SELECT JOURNEY] Matching Date Cell Not Found:',
            formattedDate
        );
        return false;
    }

    console.log(
        '[SABBOLE SELECT JOURNEY] Matching Date Cell Found:',
        dateCell.outerHTML
    );

    console.log(
        '[SABBOLE SELECT JOURNEY] Clicking Saved Journey Date...'
    );
    await simulateClick(dateCell);

    console.log(
        '[SABBOLE SELECT JOURNEY] Saved Date Clicked. Waiting for DOM Update...'
    );

    await new Promise(resolve => setTimeout(resolve, 500));

    // Refresh Train List
    trainList = Array.from(document.querySelectorAll('app-train-avl-enq'));

    // Find Same Train Again
    matchedTrain = trainList.find(train => {
        const heading = train.querySelector('.train-heading')?.innerText?.trim() || '';
        return heading.includes(`(${targetTrainNumber})`);
    });

    if (!matchedTrain) {
        console.log('[SABBOLE SELECT JOURNEY] Train Not Found After Date Click.');
        return false;
    }
    console.log('[SABBOLE SELECT JOURNEY] Refreshed Train After Date Click:', matchedTrain.innerText.trim());

    const bookButton = Array.from(
        matchedTrain.querySelectorAll('button')
    ).find(button =>
        button.innerText.trim().includes('Book Now')
    );

    console.log('[SABBOLE SELECT JOURNEY] Book Now Button:', {
        found: !!bookButton,
        disabled: bookButton?.disabled,
        className: bookButton?.className
    });

    let bookClicked = await waitAndClickBookNow(matchedTrain);

    if (!bookClicked) {
        console.log(
            '[SABBOLE SELECT JOURNEY] Book Now not ready. Retrying Class and Date...'
        );

        bookClicked = await retryDateAndBookNow(
            matchedTrain,
            classContainer,
            formattedDate,
            Infinity
        );
    }

    console.log(
        '[SABBOLE SELECT JOURNEY] Final Book Now Result:',
        bookClicked
    );

    if (!bookClicked) {
        console.log(
            '[SABBOLE SELECT JOURNEY] Book Now could not be clicked.'
        );
        return false;
    }
    console.log(
        '[SABBOLE SELECT JOURNEY] Starting Booking Error Watcher.'
    );

    startBookingErrorWatcher(
        matchedTrain,
        classContainer,
        formattedDate
    );

    console.log(
        '[SABBOLE SELECT JOURNEY] Starting Booking Confirmation Watcher.'
    );
    await randomDelay(100, 150);
    if (findElementByText('span', 'Confirmation') && findElementByText('span', 'Do you want to continue with the same?')) await simulateClick(findElementByText('span', 'Yes') || document.querySelector("button:contains('Yes')"));
          
    // startBookingConfirmationWatcher();

    console.log(
        '[SABBOLE SELECT JOURNEY] Book Now completed successfully.'
    );

    console.log(
        '[SABBOLE SELECT JOURNEY] Waiting for Passenger Details page.'
    );

    const passengerPageReady = await waitForPassengerDetailsPage(Infinity);

    if (passengerPageReady) {
        console.log(
            '[SABBOLE SELECT JOURNEY] Passenger page detected. Notifying Main.'
        );

        ipcRenderer.send(
            'sabbole:irctc:passenger-page-ready'
        );
    }

    return true;
    console.log(
        '[SABBOLE SELECT JOURNEY] Train Details After Class Click:',
        matchedTrain.innerText.trim()
    );
    console.log(
        '[SABBOLE SELECT JOURNEY] Available Trains:',
        trainList.length
    );

    return false;
}
// IRCTC Dropdown à¤¸à¥‡ à¤¸à¤¹à¥€ Option Select à¤•à¤°à¤¨à¤¾
async function selectJourneyDropdown(dropdownId, selectedValue) {
    const dropdown = document.getElementById(dropdownId);

    if (!dropdown || !selectedValue) {
        console.log('[SABBOLE JOURNEY] Dropdown or value missing:', dropdownId);
        return false;
    }

    const normalize = value => String(value || '')
        .trim()
        .toUpperCase()
        .replace(/\s+/g, ' ');

    const target = normalize(selectedValue);

    // Dropdown à¤–à¥‹à¤²à¤¨à¤¾
    const trigger = dropdown.querySelector(
        '.ui-dropdown-trigger, .p-dropdown-trigger'
    ) || dropdown;

    trigger.click();

    // Options à¤†à¤¨à¥‡ à¤•à¤¾ à¤‡à¤‚à¤¤à¤œà¤¾à¤°
    const startTime = Date.now();

    while (Date.now() - startTime < 10000) {
        const options = Array.from(
            document.querySelectorAll('li[role="option"]')
        ).filter(option =>
            option.getClientRects().length > 0
        );

        const match = options.find(option => {
            const text = normalize(option.innerText);

            return text === target ||
                text.includes(`(${target})`);
        });

        if (match) {
            console.log(
                '[SABBOLE JOURNEY] Dropdown option found:',
                match.innerText.trim()
            );

            match.click();

            return true;
        }

        await new Promise(resolve => setTimeout(resolve, 200));
    }

    console.log(
        '[SABBOLE JOURNEY] Dropdown option not found:',
        dropdownId,
        selectedValue
    );

    return false;
}

// Ticket Data à¤¸à¥‡ Travel Class à¤”à¤° Quota Select à¤•à¤°à¤¨à¤¾
async function fillJourneyClassAndQuota() {
    console.log('[SABBOLE JOURNEY] Selecting class and quota...');

    const ticket = bookingData?.ticket;

    if (!ticket) {
        console.log('[SABBOLE JOURNEY] Ticket data missing.');
        return false;
    }

    const travelClass = String(ticket.travelClass || '').trim();
    const quota = String(ticket.quota || '').trim();

    if (!travelClass || !quota) {
        console.log('[SABBOLE JOURNEY] Class or quota missing.');
        return false;
    }

    // à¤ªà¤¹à¤²à¥‡ Travel Class Select à¤•à¤°à¤¨à¤¾
    const classSelected = await selectJourneyDropdown(
        'journeyClass',
        travelClass
    );

    if (!classSelected) {
        console.log('[SABBOLE JOURNEY] Travel class selection failed.');
        return false;
    }

    // à¤«à¤¿à¤° Quota Select à¤•à¤°à¤¨à¤¾
    const quotaSelected = await selectJourneyDropdown(
        'journeyQuota',
        quota
    );

    if (!quotaSelected) {
        console.log('[SABBOLE JOURNEY] Quota selection failed.');
        return false;
    }

    console.log('[SABBOLE JOURNEY] Class and quota selected successfully.');

    return true;
}

// IRCTC Login à¤ªà¥à¤°à¤•à¥à¤°à¤¿à¤¯à¤¾
async function startIrctcLoginFlow() {
    console.log('[SABBOLE FLOW] Function started');

    try {
        if (loginFlowStarted) {
            console.log('[SABBOLE FLOW] Already started');
            return;
        }
        // zoomOut();
        loginFlowStarted = true;
        console.log('[SABBOLE FLOW] Login process initialized');
        // STEP 1: English Alert à¤¬à¤‚à¤¦ à¤•à¤°à¤¨à¤¾
        const confirmBtn = Array.from(document.querySelectorAll('button.btn.btn-primary')).find(btn => btn.innerText.trim() === "English");
        if (confirmBtn && getComputedStyle(confirmBtn).display !== "none" && !confirmBtn.disabled) {
            await simulateClick(confirmBtn, '❌ अलर्ट बॉक्स को बंद कर दिया गया।');
            console.log('[SABBOLE] English click sequence dispatched.');
            ipcRenderer.send(
                'sabbole:irctc:status',
                'ALERT BOX CLOSED...'
            );
        } else {
            console.log('[SABBOLE] English button not found.');
        }
        await randomDelay(1000, 1500);
        // STEP 2: LOGIN / REGISTER à¤¬à¤Ÿà¤¨ à¤¢à¥‚à¤‚à¤¢à¤¨à¤¾
        ipcRenderer.send(
            'sabbole:irctc:status',
            'LOGIN PROCESSING...'
        );
        await loginButton(document.querySelector('app-main-page'));
        await randomDelay(1000, 1500);
        // STEP 3: Login form à¤†à¤¨à¥‡ à¤•à¤¾ à¤‡à¤‚à¤¤à¤œà¤¾à¤°
        // const userInput = await waitForElement("#divMain > app-login input[type='text'][formcontrolname='userid']", 5000);
        // const passInput = document.querySelector("#divMain > app-login input[type='password'][formcontrolname='password']");

        const loginContainer = document.querySelector("#divMain > app-login");
        if (!loginContainer) return;
        // const logInBtn = loginContainer.querySelector("button[type='submit'][class='search_btn train_Search train_Search_custom_hover']");
        // if (logInBtn) {
        //     await randomDelay(500, 1000);
        //     await simulateClick(logInBtn);
        // }
        // await randomDelay(1000, 1500);
        const userInput = loginContainer.querySelector("input[type='text'][formcontrolname='userid']");
        const passInput = loginContainer.querySelector("input[type='password'][formcontrolname='password']");

        if (!userInput || !passInput) {
            console.log('[SABBOLE] Login fields not found.');

            loginFlowStarted = false;

            ipcRenderer.send(
                'sabbole:irctc:journey-form-timeout'
            );

            return;
        }

        // STEP 4: à¤šà¥à¤¨à¥€ à¤¹à¥à¤ˆ IRCTC ID à¤¸à¥‡ credentials à¤­à¤°à¤¨à¤¾
        const username = bookingData?.irctcProfile?.username || '';
        const password = bookingData?.irctcProfile?.password || '';

        if (!username || !password) {
            console.log('[SABBOLE] IRCTC credentials missing.');

            loginFlowStarted = false;

            ipcRenderer.send(
                'sabbole:irctc:journey-form-timeout'
            );

            return;
        }

        await humanLikeTyping(userInput, username);
        await waitUntil(() => userInput.value === username);
        await randomDelay(1000, 1500);
        await humanLikeTyping(passInput, password);
        await waitUntil(() => passInput.value === password);

        console.log('[SABBOLE] Username and password filled.');
        // STEP 5: SIGN IN à¤¬à¤Ÿà¤¨ à¤•à¥€ à¤‰à¤ªà¤²à¤¬à¥à¤§à¤¤à¤¾ à¤œà¤¾à¤à¤šà¤¨à¤¾
        // const signInBtn = await waitForElement("#divMain app-login button[type='submit'][class='search_btn train_Search train_Search_custom_hover']",);
        const signInBtn = loginContainer.querySelector("button[type='submit'][class='search_btn train_Search train_Search_custom_hover']");
        if (signInBtn && !signInBtn.disabled) {
            console.log('[SABBOLE] SIGN IN button found and enabled.');
            console.log('[SABBOLE] Username and password filled successfully.');
            await randomDelay(500, 1000);
            await simulateClick(signInBtn);
            const isLoaderVisible = (el) => {
                if (!el) return false;
                const style = window.getComputedStyle(el);
                return style.display !== "none" && style.visibility !== "hidden" && style.opacity !== '0';
            };
            const logInChecking = async () => {
            const loaderP = document.querySelector("#loaderP");
            if (isLoaderVisible(loaderP)) return setTimeout(async () => await logInChecking(), 250);
                if(document.querySelector('div.ui-toast-detail') || findElementByText('div', 'Error!')){
                    const closeErr = document.querySelector('a.ui-toast-close-icon');
                    if (closeErr) {
                        await simulateFastClick(closeErr);
                    }
                    ipcRenderer.send(
                        'sabbole:irctc:status',
                        'CLIENT IP ISSUE...'
                    );
                    return false;
                }
                if(loginContainer.querySelector("div.loginError").innerText != ''){
                    ipcRenderer.send(
                        'sabbole:irctc:status',
                        'LOGIN ERROR...'
                    );
                    return false;
                }
                // SIGN IN à¤•à¥‡ à¤¬à¤¾à¤¦ Login Complete à¤¹à¥‹à¤¨à¥‡ à¤•à¤¾ à¤‡à¤‚à¤¤à¤œà¤¾à¤°
                if (!journeyFlowStarted) {
                    journeyFlowStarted = true;
                    (async () => {
                        try {
                            console.log(
                                '[SABBOLE LOGIN] Waiting for login completion...'
                            );

                            const form = await waitForJourneyForm();

                            
                            if (!form) {
                                console.log(
                                    '[SABBOLE LOGIN] Login wait timed out.'
                                );

                                ipcRenderer.send(
                                    'sabbole:irctc:journey-form-timeout'
                                );

                                journeyFlowStarted = false;
                                return;
                            }

                            ipcRenderer.send(
                                'sabbole:irctc:journey-form-ready'
                            );


                            console.log(
                                '[SABBOLE LOGIN] Login completed. Notifying Main process.'
                            );

                            ipcRenderer.send(
                                'sabbole:irctc:login-complete'
                            );

                        } catch (error) {
                            journeyFlowStarted = false;

                            console.error(
                                '[SABBOLE LOGIN] Error:',
                                error.message
                            );

                            ipcRenderer.send(
                                'sabbole:irctc:journey-form-timeout'
                            );
                        }

                    })();
                }
            }
            await logInChecking();
        } else {
            console.log('[SABBOLE] SIGN IN button not available.');
            loginFlowStarted = false;
            ipcRenderer.send(
                'sabbole:irctc:journey-form-timeout'
            );
        }
    } catch (error) {
        console.error('[SABBOLE] Login flow error:', error.message);
        loginFlowStarted = false;
        journeyFlowStarted = false;

        ipcRenderer.send(
            'sabbole:irctc:journey-form-timeout'
        );
    }
}

async function loginButton(root) {
  let searchRoots = [];
  if (root instanceof HTMLElement) {
    searchRoots.push(root);
  }
  searchRoots.push(document);
  for (const r of searchRoots) {
    // =========================================================
    // 1️⃣ LARGE SCREEN
    // LOGIN / REGISTER <a> visible hai
    // =========================================================
    const textLogin = Array.from(r.querySelectorAll('a.search_btn.loginText.ng-star-inserted')).find(a => a.offsetParent !== null);
    if (textLogin) {
      await simulateClick(textLogin, "🔒 लॉगिन बटन पर क्लिक किया गया।");
      return true;
    }
    // =========================================================
    // 2️⃣ SMALL SCREEN
    // USER ICON visible hai
    // =========================================================
    const iconLogin = Array.from(r.querySelectorAll('i.fa-user')).map(i => i.closest('a')).find(a => a && a.offsetParent !== null);
    if (iconLogin) {
      await simulateClick(iconLogin, "🔐 लॉगिन आइकन पर क्लिक किया गया।");
      return true;
    }
    // =========================================================
    // 3️⃣ MIDDLE SCREEN
    // HAMBURGER MENU visible hai
    // =========================================================
    const menuIcon = Array.from(r.querySelectorAll('i.fa-align-justify')).map(i => i.closest('a')).find(a => a && a.offsetParent !== null);
    if (menuIcon) {
      // पहले hamburger/menu पर click
      await simulateClick(menuIcon, "☰ मेनू बटन पर क्लिक किया गया।");
      // Menu खुलने के बाद थोड़ा wait
      await randomDelay(100, 150);
      // =======================================================
      // Menu के अंदर LOGIN / REGISTER button ढूंढना
      // =======================================================
      const menuLogin = Array.from(r.querySelectorAll('button.search_btn')).find(button => {
        if (button.offsetParent === null) {
          return false;
        }
        const text = (button.textContent || '').replace(/\s+/g, ' ').trim().toUpperCase();
        return text.includes('LOGIN / REGISTER');
      });
      if (menuLogin) {
        await simulateClick(menuLogin, "🔒 मेनू से LOGIN / REGISTER पर क्लिक किया गया।");
        return true;
      }
      // अगर root में नहीं मिला तो पूरे document में दोबारा खोजें
      const documentMenuLogin = Array.from(document.querySelectorAll('button.search_btn')).find(button => {
        if (button.offsetParent === null) {
          return false;
        }
        const text = (button.textContent || '').replace(/\s+/g, ' ').trim().toUpperCase();
        return text.includes('LOGIN / REGISTER');
      });
      if (documentMenuLogin) {
        await simulateClick(documentMenuLogin, "🔒 मेनू से LOGIN / REGISTER पर क्लिक किया गया।");
        return true;
      }
    }
  }
  return false;
}
// Book & Pay Button à¤•à¥€ Readiness Check à¤•à¤°à¤¨à¤¾
async function verifyPremiumTatkalFareLimit() {
    if (String(bookingData?.ticket?.quota || '').trim().toUpperCase() !== 'PREMIUM TATKAL') return true;
    const rawLimit = String(bookingData?.ticket?.premiumTatkalMaxFare ?? '').trim();
    if (!rawLimit) return true;
    const setFare = Number(rawLimit.replace(/,/g, '').replace(/[^0-9.]/g, ''));
    if (!Number.isFinite(setFare) || setFare <= 0) {
        console.error('[SABBOLE PREMIUM FARE] Invalid configured fare limit.');
        return false;
    }
    const label = Array.from(document.querySelectorAll('span.pull-left')).find(el => el.innerText?.trim() === 'Total Fare');
    const fareText = label?.parentElement?.querySelector('strong')?.innerText?.trim();
    const parsedText = String(fareText || '').replace(/,/g, '').replace(/[^0-9.]/g, '');
    const currentFare = Number(parsedText);
    if (!fareText || !Number.isFinite(currentFare) || currentFare <= 0) {
        console.error('[SABBOLE PREMIUM FARE] Actual fare unavailable or invalid. Automatic payment stopped.');
        return false;
    }
    console.log('[SABBOLE PREMIUM FARE] Comparison:', { currentFare, setFare, fareText });
    if (currentFare <= setFare) return true;
    if (premiumFareApprovalPending) return false;
    premiumFareApprovalPending = true;
    premiumFareApprovalPromise = new Promise(resolve => { premiumFareApprovalResolver = resolve; });
    ipcRenderer.send('sabbole:irctc:premium-fare-limit', { currentFare, setFare, currentFareText: fareText, setFareText: '₹ ' + setFare.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) });
    console.warn('[SABBOLE PREMIUM FARE] Fare exceeds limit. Waiting for Pair approval.');
    const approval = await Promise.race([premiumFareApprovalPromise, new Promise(resolve => setTimeout(() => resolve(false), 300000))]);
    if (!approval) {
        premiumFareApprovalResolver = null;
        premiumFareApprovalPending = false;
        premiumFareApprovalPromise = null;
        console.warn('[SABBOLE PREMIUM FARE] Approval timed out or was not received.');
        return false;
    }
    return true;
}

async function checkBookPayButtonReadiness(timeout = 30000) {
    console.log('[SABBOLE BOOK & PAY] Searching for Book & Pay button...');

    const startTime = Date.now();

    while (Date.now() - startTime < timeout) {
        const buttons = Array.from(
            document.querySelectorAll('button')
        );

        const button = buttons.find(element => {
            const text = element.innerText
                .replace(/\s+/g, ' ')
                .trim()
                .toLowerCase();

            const style = getComputedStyle(element);
            const rect = element.getBoundingClientRect();

            const visible =
                style.display !== 'none' &&
                style.visibility !== 'hidden' &&
                Number(style.opacity) > 0 &&
                rect.width > 0 &&
                rect.height > 0;

            const isPayBook =
                /pay\s*&\s*book|pay\s+and\s+book|book\s*&\s*pay|book\s+and\s+pay/.test(text);

            return isPayBook && visible;
        });

        if (button) {
            const style = getComputedStyle(button);
            const rect = button.getBoundingClientRect();

            const visible =
                style.display !== 'none' &&
                style.visibility !== 'hidden' &&
                Number(style.opacity) > 0 &&
                rect.width > 0 &&
                rect.height > 0;

            const enabled = !button.disabled;

            console.log('[SABBOLE BOOK & PAY] Button detected:', {
                text: button.innerText.trim(),
                className: button.className,
                visible,
                enabled
            });

            if (visible && enabled) {
                const fareApproved = await verifyPremiumTatkalFareLimit();
                if (!fareApproved) {
                    ipcRenderer.send('sabbole:irctc:status', 'FARE LIMIT APPROVAL REQUIRED - BOOKING PAUSED');
                    return false;
                }
                console.log(
                    '[SABBOLE BOOK & PAY] Button is READY. Clicking automatically...'
                );

                ipcRenderer.send(
                    'sabbole:irctc:status',
                    'PLEASE WAIT...'
                );

                await simulateClick(button);

                console.log(
                    '[SABBOLE BOOK & PAY] Pay & Book button clicked.'
                );

                return true;
            }

            console.log(
                '[SABBOLE BOOK & PAY] Button found but not ready.'
            );
        }

        await new Promise(resolve => setTimeout(resolve, 300));
    }

    console.log(
        '[SABBOLE BOOK & PAY] Button not ready. Timeout reached.'
    );

    return false;
}
function startPaymentGatewayWatcher() {
    if (paymentGatewayWatcherStarted) return;

    paymentGatewayWatcherStarted = true;

    console.log('[SABBOLE PAYMENT] Waiting for Payment Options page...');

    const paymentWatcher = setInterval(async () => {

        if (window.location.pathname !== '/nget/payment/bkgPaymentOptions') {
            return;
        }

        if (!bookingData?.ticket) {
            console.log('[SABBOLE PAYMENT] Waiting for booking data...');
            return;
        }

        clearInterval(paymentWatcher);
        paymentGatewayWatcherStarted = false;
        console.log('[SABBOLE PAYMENT] Payment Options page detected.');
        ipcRenderer.send('sabbole:irctc:history-started');
        ipcRenderer.send(
            'sabbole:irctc:status',
            'PAYMENT PROCESSING...'
        );
        await new Promise(resolve => setTimeout(resolve, 500));
        // =======================================
        // PAYMENT PAGE FARE DEBUG
        // =======================================

        const paymentFareElements = Array.from(
            document.querySelectorAll('body *')
        )
            .filter(el =>
                el.children.length === 0 &&
                /₹|Rs\.?|Fare|Amount|Total/i.test(el.innerText || '')
            )
            .map(el => ({
                tag: el.tagName,
                className: String(el.className),
                text: el.innerText.trim()
            }));

        console.log(
            '[SABBOLE PAYMENT FARE DEBUG]',
            JSON.stringify(paymentFareElements, null, 2)
        );
        // =======================================
        // SEND PAYMENT PAGE TOTAL FARE
        // =======================================

        const paymentTotalFareLabel = Array.from(
            document.querySelectorAll('span.pull-left')
        ).find(el => el.innerText?.trim() === 'Total Fare');

        const paymentTotalFare = paymentTotalFareLabel
            ?.parentElement
            ?.querySelector('strong')
            ?.innerText
            ?.trim();

        if (paymentTotalFare) {
            ipcRenderer.send(
                'sabbole:irctc:live-data',
                {
                    source: 'payment',
                    totalFare: paymentTotalFare
                }
            );

            console.log(
                '[SABBOLE PAYMENT] Live fare sent:',
                paymentTotalFare
            );
        }
        const selected = await selectPreferredPaymentGateway();

        if (selected) {
            console.log(
                '[SABBOLE PAYMENT] Preferred payment gateway selected and verified.'
            );
            // Book & Pay Button à¤•à¥€ Readiness Check
            await checkBookPayButtonReadiness();
        } else {
            console.log(
                '[SABBOLE PAYMENT] No configured gateway could be selected. Manual selection required.'
            );
        }

    }, 500);
}

// Main process à¤¸à¥‡ Booking Data à¤ªà¥à¤°à¤¾à¤ªà¥à¤¤ à¤•à¤°à¤¨à¤¾
ipcRenderer.on('sabbole:irctc:booking-data', (_event, data) => {
    console.error('[SABBOLE DEBUG 1] EVENT RECEIVED');

    if (!data || typeof data !== 'object') {
        console.error('[SABBOLE DEBUG 2] INVALID DATA');
        return;
    }

    bookingData = data;
    startPaymentGatewayWatcher();
    console.log('[SABBOLE PAYMENT DATA]', {
        primaryPayment: bookingData?.ticket?.paymentPreference,

        backupPayment: bookingData?.ticket?.backupPaymentPreference,

        paymentMethodId: bookingData?.paymentMethod?.id,

        paymentMethodKeys: Object.keys(
            bookingData?.paymentMethod || {}
        ),

        ticketPaymentKeys: Object.keys(
            bookingData?.ticket || {}
        ).filter(key => /pay|gateway/i.test(key))
    });
    console.error('[SABBOLE DEBUG 3] DATA SAVED');

    ipcRenderer.send('sabbole:irctc:data-received', {
        ticketLoaded: Boolean(bookingData.ticket),
        passengerCount: bookingData.ticket?.passengers?.length || 0,
        irctcProfileLoaded: Boolean(bookingData.irctcProfile?.id),
        paymentMethodLoaded: Boolean(bookingData.paymentMethod?.id),
        pairNumber: bookingData.pairNumber
    });

    console.error('[SABBOLE DEBUG] BOOKING DATA RECEIVED');

});
// =======================================
ipcRenderer.on('sabbole:irctc:update-quota', (_event, quota) => {
    if (!bookingData?.ticket || typeof quota !== 'string') return;
    bookingData.ticket.quota = quota.trim();
    console.log('[SABBOLE QUOTA] Booking quota updated:', bookingData.ticket.quota);
});

ipcRenderer.on('sabbole:irctc:premium-fare-limit-continue', () => {
    if (typeof premiumFareApprovalResolver !== 'function') return;
    const resolveApproval = premiumFareApprovalResolver;
    premiumFareApprovalResolver = null;
    premiumFareApprovalPending = false;
    premiumFareApprovalPromise = null;
    resolveApproval(true);
    console.log('[SABBOLE PREMIUM FARE] Pair approval received.');
});

// MAIN PROCESS TASK MESSAGE HANDLER
// =======================================

ipcRenderer.on('sabbole:irctc:task', async (_event, task) => {

    const type = task?.type;

    console.log(
        '[SABBOLE TASK RECEIVED]',
        type,
        window.location.href
    );

    if (type === 'verifyUser') {

        if (verifyUserTaskStarted) {
            console.log('[SABBOLE TASK] Already started.');
            return;
        }

        if (!bookingData) {
            console.log('[SABBOLE TASK] Booking data not received yet.');
            return;
        }

        verifyUserTaskStarted = true;

        console.log('[SABBOLE VERIFY USER STARTED]');

        try {
            await startIrctcLoginFlow();
        } catch (error) {
            verifyUserTaskStarted = false;

            console.error(
                '[SABBOLE TASK ERROR]',
                error
            );
        }

        return;
    }
    if (type === 'loadJourneyDetails') {

        if (loadJourneyDetailsTaskStarted) {
            console.log('[SABBOLE TASK] Journey task already started.');
            return;
        }

        if (!bookingData) {
            console.log('[SABBOLE TASK] Booking data not received.');
            return;
        }

        loadJourneyDetailsTaskStarted = true;
        journeyFlowStarted = true;

        console.log('[SABBOLE JOURNEY TASK STARTED]');

        try {
            const form = await waitForJourneyForm();

            if (!form) {
                console.log('[SABBOLE JOURNEY] Form not found.');
                loadJourneyDetailsTaskStarted = false;
                journeyFlowStarted = false;
                return;
            }

            const success = await fillJourneyStations(form);

            if (success) {
                console.log(
                    '[SABBOLE JOURNEY TASK] Journey details filled successfully.'
                );
            } else {
                loadJourneyDetailsTaskStarted = false;
                journeyFlowStarted = false;

                console.log(
                    '[SABBOLE JOURNEY TASK] Journey details filling failed.'
                );
            }

        } catch (error) {
            loadJourneyDetailsTaskStarted = false;
            journeyFlowStarted = false;

            console.error(
                '[SABBOLE JOURNEY TASK ERROR]',
                error
            );
        }

        return;
    }
    if (type === 'selectJourney') {

        if (selectJourneyTaskStarted) {
            console.log('[SABBOLE TASK] Select journey task already started.');
            return;
        }

        if (!bookingData) {
            console.log('[SABBOLE TASK] Booking data not received.');
            return;
        }

        selectJourneyTaskStarted = true;

        console.log('[SABBOLE SELECT JOURNEY TASK STARTED]');

        try {
            const success = await selectJourney();

            if (!success) {
                selectJourneyTaskStarted = false;

                console.log(
                    '[SABBOLE SELECT JOURNEY TASK] Failed.'
                );
            } else {
                console.log(
                    '[SABBOLE SELECT JOURNEY TASK] Completed.'
                );
            }

        } catch (error) {
            selectJourneyTaskStarted = false;

            console.error(
                '[SABBOLE SELECT JOURNEY TASK ERROR]',
                error
            );
        }

        return;
    }

    if (type === 'fillPassengerDetails') {

        if (fillPassengerDetailsTaskStarted) {
            console.log('[SABBOLE TASK] Passenger details task already started.');
            return;
        }

        if (!bookingData) {
            console.log('[SABBOLE TASK] Booking data not received.');
            return;
        }

        fillPassengerDetailsTaskStarted = true;

        console.log('[SABBOLE PASSENGER TASK STARTED]');

        try {
            const passengerPageReady = await waitForPassengerDetailsPage(Infinity);

            if (!passengerPageReady) {
                fillPassengerDetailsTaskStarted = false;
                console.log('[SABBOLE PASSENGER TASK] Passenger page not ready.');
                return;
            }

            const rowsReady = await preparePassengerRows();

            if (!rowsReady) {
                fillPassengerDetailsTaskStarted = false;
                console.log('[SABBOLE PASSENGER TASK] Passenger rows preparation failed.');
                return;
            }

            const success = await fillPassengerDetails();

            
            if (success) {
                console.log(
                    '[SABBOLE PASSENGER TASK] Passenger details filled successfully.'
                );

                // ipcRenderer.send(
                //     'sabbole:irctc:status',
                //     'PASSENGER DETAILS FILLED - CONTINUE CLICK STARTING'
                // );

                ipcRenderer.send(
                    'sabbole:irctc:passenger-details-filled'
                );

            } else {
                fillPassengerDetailsTaskStarted = false;

                console.log(
                    '[SABBOLE PASSENGER TASK] Passenger details filling failed.'
                );
            }


        } catch (error) {
            fillPassengerDetailsTaskStarted = false;
            console.error('[SABBOLE PASSENGER TASK ERROR]', error);
        }

        return;
    }
    // =======================================
    // PASSENGER DETAILS â†’ AUTO CONTINUE TASK
    // =======================================

    if (type === 'continuePassengerDetails') {

        if (continuePassengerDetailsTaskStarted) {
            console.log(
                '[SABBOLE CONTINUE TASK] Task already started.'
            );
            return;
        }

        if (
            window.location.pathname !==
            '/nget/booking/psgninput'
        ) {
            console.log(
                '[SABBOLE CONTINUE TASK] Not on Passenger Details page.'
            );
            return;
        }

        continuePassengerDetailsTaskStarted = true;

        console.log(
            '[SABBOLE CONTINUE TASK] Waiting for Continue button...'
        );

        try {
            let button = null;
            for (let attempt = 0; attempt < 30; attempt++) {

                if (
                    window.location.pathname !==
                    '/nget/booking/psgninput'
                ) {
                    break;
                }

                button = getVisibleContinueButton();

                if (button) {
                    break;
                }

                await new Promise(resolve =>
                    setTimeout(resolve, 500)
                );
            }

            if (!button) {
                continuePassengerDetailsTaskStarted = false;

                console.log(
                    '[SABBOLE CONTINUE TASK] Continue button not found.'
                );

                return;
            }

            // à¤•à¥à¤²à¤¿à¤• à¤¸à¥‡ à¤ªà¤¹à¤²à¥‡ à¤¦à¥‹à¤¬à¤¾à¤°à¤¾ à¤ªà¥‡à¤œ à¤”à¤° à¤¬à¤Ÿà¤¨ à¤œà¤¾à¤à¤šà¥‡à¤‚
            if (
                window.location.pathname !==
                '/nget/booking/psgninput' ||
                !button.isConnected ||
                button.disabled
            ) {
                continuePassengerDetailsTaskStarted = false;
                console.log(
                    '[SABBOLE CONTINUE TASK] Page or button changed. Click cancelled.'
                );
                return;
            }

            await simulateClick(button);
            console.log(
                '[SABBOLE CONTINUE TASK] Passenger Continue clicked successfully.'
            );
            // Review Booking page par seat availability check start karo
            await startReviewBookingWatcher();
            console.log(
                '[SABBOLE REVIEW] Review Booking watcher started.'
            );

            await startPassengerSubmitObserver();

        } catch (error) {
            continuePassengerDetailsTaskStarted = false;

            console.error(
                '[SABBOLE CONTINUE TASK ERROR]',
                error
            );
        }

        return;
    }
    console.log('[SABBOLE TASK] Unknown task:', type);

});
// ===============================
// SABBOLE IRCTC QR CODE DETECTION
// ===============================

let lastQrCodeDataUrl = '';
let qrHiddenSent = false;

function sendQrCodeToMain(dataUrl) {
    if (typeof dataUrl !== 'string' || !/^data:image\/(png|jpeg|webp);base64,/i.test(dataUrl)) {
        return;
    }

    if (dataUrl === lastQrCodeDataUrl) return;

    lastQrCodeDataUrl = dataUrl;
    qrHiddenSent = true;

    ipcRenderer.send('sabbole:irctc:qr-code', {
        dataUrl: dataUrl
    });

    ipcRenderer.send(
        'sabbole:irctc:status',
        'QR CODE SCAN & PAY...'
    );
    console.log('[SABBOLE QR] QR Code detected and sent.');
}

function sendQrCodeHidden() {
    if (!qrHiddenSent) return;

    lastQrCodeDataUrl = '';
    qrHiddenSent = false;

    ipcRenderer.send('sabbole:irctc:qr-code-hidden');

    ipcRenderer.send(
        'sabbole:irctc:status',
        'PAYMENT VERIFYING...'
    );
    console.log('[SABBOLE QR] QR Code hidden signal sent.');
}

// ===============================
// PAYTM QR CODE AUTO DETECTION
// ===============================

function detectPaytmQrCode() {
    const qrImage = document.querySelector('#ptm-qr img[data-key="qr-code"]');
    if (!qrImage) {
        sendQrCodeHidden();
        return;
    }

    const qrDataUrl = qrImage.getAttribute('src');
    if (!qrDataUrl) {
        sendQrCodeHidden();
        return;
    }

    if (!qrImage.complete || qrImage.naturalWidth === 0) {
        return;
    }

    sendQrCodeToMain(qrDataUrl);
}


function startPaytmQrCodeWatcher() {
    console.log('[SABBOLE QR] Starting Paytm QR watcher...');

    function startObserver() {
        const target = document.documentElement;

        if (!target) {
            console.log('[SABBOLE QR] Document element not ready. Retrying...');
            requestAnimationFrame(startObserver);
            return;
        }

        const observer = new MutationObserver(() => {
            detectPaytmQrCode();
        });

        observer.observe(target, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['src']
        });

        detectPaytmQrCode();

        console.log('[SABBOLE QR] Paytm QR observer started.');
    }

    startObserver();
}


startPaytmQrCodeWatcher();

// =======================================
// SABBOLE IRCTC BOOKING RESULT DETECTION
// =======================================

let lastBookingResultKey = '';
let paymentVerifyingStatusSent = false;
function detectIrctcBookingResult() {
    const currentUrl = location.href;

    const isIrctcBookingPage = currentUrl.startsWith('https://www.irctc.co.in/') && (currentUrl.includes('booking/train-ticket') || currentUrl.includes('eticket') || currentUrl.includes('booking-confirm'));

    if (isIrctcBookingPage) {
        if (!paymentVerifyingStatusSent) {
            paymentVerifyingStatusSent = true;
                ipcRenderer.send(
                'sabbole:irctc:status',
                'PNR HITTING...'
            );
        }
        const bodyText = document.body?.innerText || '';

        const bookingSuccess = /Congratulations!\s*,?\s*You have successfully booked a ticket/i.test(bodyText);
        if (!bookingSuccess) return;

        const pnrMatch = bodyText.match(/PNR\s*:\s*(\d{10})/i);

        if (!pnrMatch) return;

        const pnr = pnrMatch[1];

        // Train Details
        const trainHeader = document.querySelector('.train-Header');
        const trainName = trainHeader?.innerText?.split('\n')[0]?.trim() || '';

        // Payment Details Container
        const containers = Array.from(document.querySelectorAll('.border-all.form-group'));

        const paymentContainer = containers.find(container => /Payment Details/i.test(container.innerText) && /Total Amount/i.test(container.innerText));

        if (!paymentContainer) return;

        const fareRows = Array.from(
            paymentContainer.querySelectorAll('.line-def')
        );

        function getAmount(label) {
            const row = fareRows.find(item => item.querySelector('.pull-left')?.innerText.trim().toLowerCase() === label.toLowerCase());
            return row?.querySelector('.pull-right')?.innerText.trim() || '';
        }

        const totalAmount = getAmount('Total Amount');
        const ticketFare = getAmount('Ticket Fare');

        if (!totalAmount) return;

        // Transaction ID
        const transactionId = getAmount('Transaction ID');

        const resultKey = `${pnr}_${transactionId}`;

        // Duplicate result à¤°à¥‹à¤•à¤¨à¤¾
        if (resultKey === lastBookingResultKey) return;

        lastBookingResultKey = resultKey;

        const bookingResult = {
            bookingSuccess: true,
            pnr,
            trainName,
            transactionId,
            ticketFare,
            totalAmount,
            pageUrl: currentUrl
        };

        console.log(
            '[SABBOLE BOOKING] Booking result detected:',
            bookingResult
        );

        ipcRenderer.send(
            'sabbole:irctc:booking-result',
            bookingResult
        );
    }else{
        const paymentPage = currentUrl.startsWith('https://www.irctc.co.in/') && (currentUrl.includes('payment/bkgPaymentOptions'));
        if(paymentPage){
            if (paymentVerifyingStatusSent) {
                paymentVerifyingStatusSent = false;
                ipcRenderer.send(
                    'sabbole:irctc:payment-failed'
                );
            }
        }
    }
}

// Page à¤ªà¤° à¤¬à¤¦à¤²à¤¾à¤µ à¤¹à¥‹à¤¨à¥‡ à¤ªà¤° booking result check à¤•à¤°à¤¨à¤¾
function startIrctcBookingResultWatcher() {
    function startObserver() {
        if (!document.documentElement) {
            requestAnimationFrame(startObserver);
            return;
        }

        const observer = new MutationObserver(() => {
            detectIrctcBookingResult();
        });

        observer.observe(document.documentElement, {
            childList: true,
            subtree: true,
            characterData: true
        });

        detectIrctcBookingResult();

        console.log(
            '[SABBOLE BOOKING] Booking result watcher started.'
        );
    }

    startObserver();
}

startIrctcBookingResultWatcher();
// =====================================
// SABBOLE - NO SEAT AVAILABLE HANDLER
// =====================================

let noSeatHandled = false;

async function detectNoSeatAvailable() {

    if (noSeatHandled) return;

    const noButton = document.querySelector(
        'button[class="loginButton col-md-5 col-sm-5 col-xs-5 pull-left"]'
    );

    if (!noButton) return;

    const buttonText = noButton.innerText.trim().toLowerCase();

    const isVisible =
        noButton.getClientRects().length > 0 &&
        getComputedStyle(noButton).visibility !== 'hidden' &&
        getComputedStyle(noButton).display !== 'none';

    if (buttonText !== 'no' || !isVisible) return;

    noSeatHandled = true;

    console.log('[SABBOLE] No seat available popup detected.');

    await simulateClick(noButton);

    ipcRenderer.send(
        'sabbole:irctc:no-seat-available'
    );

    console.log('[SABBOLE] No button clicked.');
}

function startNoSeatWatcher() {

    function startObserver() {

        if (!document.documentElement) {
            requestAnimationFrame(startObserver);
            return;
        }

        const observer = new MutationObserver(() => {
            detectNoSeatAvailable();
        });

        observer.observe(document.documentElement, {
            childList: true,
            subtree: true,
            attributes: true,
            characterData: true
        });

        detectNoSeatAvailable();

        console.log('[SABBOLE] No Seat Watcher Started.');
    }

    startObserver();
}
startNoSeatWatcher();

// =======================================
// IRCTC APPLICATION READY CHECK
// =======================================

function isVisibleReadyElement(element) {
    return Boolean(
        element &&
        element.isConnected &&
        element.offsetParent !== null &&
        element.getClientRects().length > 0
    );
}

function isIrctcApplicationReady() {

    if (document.readyState !== 'complete') {
        return false;
    }

    const appMain = document.querySelector('app-main-page');

    if (!isVisibleReadyElement(appMain)) {
        return false;
    }

    const desktopLogin = Array.from(
        appMain.querySelectorAll('a.search_btn.loginText.ng-star-inserted')
    ).some(isVisibleReadyElement);

    const userLogin = Array.from(
        document.querySelectorAll('i.fa-user')
    ).some(icon => isVisibleReadyElement(icon.closest('a')));

    const menuLogin = Array.from(
        document.querySelectorAll('i.fa-align-justify')
    ).some(icon => isVisibleReadyElement(icon.closest('a')));

    return desktopLogin || userLogin || menuLogin;
}

async function waitForIrctcApplicationReady() {

    console.log('[SABBOLE READY] Waiting for complete IRCTC interface...');

    let lastLogTime = 0;

    while (true) {

        if (isIrctcApplicationReady()) {

            await new Promise(resolve => setTimeout(resolve, 300));

            if (isIrctcApplicationReady()) {

                console.log('[SABBOLE READY] IRCTC application is fully ready.');

                ipcRenderer.send('sabbole:irctc:preload-ready');

                return;
            }
        }

        if (Date.now() - lastLogTime >= 10000) {

            console.log('[SABBOLE READY] IRCTC interface is still loading.');

            lastLogTime = Date.now();
        }

        await new Promise(resolve => setTimeout(resolve, 250));
    }
}

waitForIrctcApplicationReady().catch(error => {
    console.error('[SABBOLE READY] Readiness check failed:', error);
});

// ========================================
// SABBOLE INSPECTOR v6
// ========================================

function startSabboleInspector() {

(() => {
  // ===========================================================
  // 0) HELPERS
  // ===========================================================
  const PANEL_Z = 999999999;
  const el = (tag, html = "", css = "") => {
    const e = document.createElement(tag);
    if (html) e.innerHTML = html;
    if (css) e.style = css;
    return e;
  };
  // ===========================================================
  // 1) STATE
  // ===========================================================
  const state = {
    events: [],
    paused: false,
    heatmap: true,
    countTrue: 0,
    countFalse: 0,
    nativeMap: new WeakSet()
  };
  // ===========================================================
  // 2) PANEL CREATION (FULL v6 LOOK)
  // ===========================================================
  const panel = el("div",
    `<div id="g_head" style="font-weight:800;font-size:15px;padding-bottom:6px;border-bottom:1px solid rgba(255,255,255,0.08);">SABBOLE Inspector v6</div><div id="g_body" style="margin-top:10px"></div>`,
    `display:none;position: fixed;bottom: 50px;right: 10px;width: 350px;font-family: system-ui,Arial,sans-serif;color:#dfe6ff;background: linear-gradient(180deg,#0a0f18,#0e1522);padding:12px;border-radius:10px;border:1px solid rgba(255,255,255,0.06);box-shadow:0 12px 35px rgba(0,0,0,0.45);z-index: ${PANEL_Z};`);
  document.body.appendChild(panel);
  const body = panel.querySelector("#g_body");
  body.innerHTML = `<div id="g_status" style="font-weight:700;margin-bottom:8px;font-size:14px;color:#9fd4ff">
      Idle
    </div>
    <div style="display:flex;gap:6px;">
      <button id="btn_heat" class="g_btn">Heatmap: ON</button>
      <button id="btn_clear" class="g_btn2">Clear</button>
    </div>
    <div style="display:flex;gap:6px;margin-top:8px;">
      <button id="btn_export" class="g_btn3">Export CSV</button>
      <button id="btn_pause" class="g_btn2">Pause</button>
    </div>
    <div id="g_info" style="font-size:12px;color:#7da8d8;margin-top:6px;">Events: 0 | True: 0 | False: 0</div>
    <div id="g_timeline" style="
        margin-top:10px;
        max-height:300px;
        overflow:auto;
        padding-right:6px;
        scrollbar-width:thin;
      ">
    </div>
    <div style="display:flex;gap:6px;margin-top:8px;">
      <button id="btn_toggle_timeline" class="g_btn2">Hide Timeline</button>
      <button id="btn_mark_native" class="g_btn4">Mark Native</button>
    </div>
  `;
  const timelineEl = body.querySelector("#g_timeline");
  const statusEl   = body.querySelector("#g_status");
  const infoEl     = body.querySelector("#g_info");
  const styleButtons = document.createElement("style");
  styleButtons.textContent = `
    .g_btn {
      flex:1;
      padding:7px 0;
      border:none;
      border-radius:6px;
      background:#0b72a6;
      color:white;
      cursor:pointer;
      font-size:13px;
      font-weight:600;
    }
    .g_btn2 {
      flex:1;
      padding:7px 0;
      border:none;
      border-radius:6px;
      background:#273343;
      color:#bdd7ff;
      cursor:pointer;
      font-size:13px;
    }
    .g_btn3 {
      flex:1;
      padding:7px 0;
      border:none;
      border-radius:6px;
      background:#238542;
      color:white;
      cursor:pointer;
      font-size:13px;
      font-weight:600;
    }
    .g_btn4 {
      flex:1;
      padding:7px 0;
      border:none;
      border-radius:6px;
      background:#b66a1a;
      color:white;
      cursor:pointer;
      font-size:13px;
      font-weight:600;
    }
  `;
  document.head.appendChild(styleButtons);
  // ===========================================================
  // 3) TIMELINE RENDER (EXACT v6)
  // ===========================================================
  function pushTimeline(rec) {
    const elRow = el("div", "", `
      padding:8px;
      border-radius:6px;
      margin-bottom:8px;
      background:rgba(255,255,255,0.03);
      border:1px solid rgba(255,255,255,0.06);
      font-size:13px;
      color:#dfefff;
      line-height:1.38;
    `);
    const t = new Date(rec.ts).toLocaleTimeString();
    const dt = rec.dt !== undefined ? `${rec.dt} ms` : "-";
    const status = rec.suspicious ? "SUSPICIOUS" : "OK";
    const statusColor = rec.suspicious ? "#ff6d6d" : "#9ccfff";
    elRow.innerHTML = `<div style="font-weight:700;font-size:14px;margin-bottom:3px;">${rec.type} (${rec.isTrusted ? "TRUSTED" : "SYNTHETIC"})</div>
                        <div style="font-size:12px;color:#b3c7e6;margin-bottom:3px;">${t}</div>
                        <div style="font-size:12px;color:${statusColor}">dt: ${dt} • pos: ${rec.clientX},${rec.clientY} • ${status}</div>`;
    if (rec.native) elRow.style.border = "1px solid rgba(255,140,0,0.25)";
    if (rec.suspicious) elRow.style.border = "1px solid rgba(255,60,60,0.28)";
    timelineEl.prepend(elRow);
    while (timelineEl.childElementCount > 250)
      timelineEl.removeChild(timelineEl.lastChild);
  }
  // ===========================================================
  // 4) DETECTOR LOGIC (unchanged)
  // ===========================================================
  const lastEventTS = {};
  function classify(rec) {
    let suspicious = false;
    const last = lastEventTS[rec.type];
    if (last) {
      const d = rec.ts - last;
      rec.dt = d;
      if (d <= 2) suspicious = true;
    } else {
      rec.dt = "-";
    }
    if (!rec.isTrusted) suspicious = true;
    lastEventTS[rec.type] = rec.ts;
    rec.suspicious = suspicious;
    if (rec.isTrusted) state.countTrue++;
    else state.countFalse++;
    return rec;
  }
  // ===========================================================
  // 5) EVENT CAPTURE (Heatmap integration)
  // ===========================================================
  const types = ["click", "pointerdown", "pointerup", "mousedown", "mouseup", "keydown", "keyup", "input"];
  types.forEach(type => {
    window.addEventListener(type, e => {
      if (state.paused) return;
      const rec = {
        type,
        ts: performance.now(),
        isTrusted: e.isTrusted,
        clientX: e.clientX || 0,
        clientY: e.clientY || 0
      };
      classify(rec);
      state.events.push(rec);
      pushTimeline(rec);
      statusEl.textContent = `Last: ${rec.type}`;
      infoEl.textContent = `Events: ${state.events.length} | True: ${state.countTrue} | False: ${state.countFalse}`;
      // ---- HEATMAP (ONLY FIXED PART) ----
      if (state.heatmap) drawHeat(e.clientX, e.clientY);
    }, true);
  });
  // ===========================================================
  // 7) HEATMAP FIX (WORKING NOW)
  // ===========================================================
  // function drawHeat(x, y) {
  //   if (!x || !y) return;
  //   const dot = document.createElement("div");
  //   dot.style.position = "fixed";
  //   dot.style.left = (x - 6) + "px";
  //   dot.style.top = (y - 6) + "px";
  //   dot.style.width = "12px";
  //   dot.style.height = "12px";
  //   dot.style.borderRadius = "50%";
  //   dot.style.pointerEvents = "none";
  //   dot.style.zIndex = PANEL_Z - 1;
  //   // v6 LOOK — soft cyan glow
  //   dot.style.background = "rgb(255, 0, 0)";
  //   dot.style.boxShadow = "0 0 14px rgba(255, 0, 0, 0.54)";
  //   document.body.appendChild(dot);
  //   // fade + remove
  //   dot.animate([
  //     { opacity: 1 },
  //     { opacity: 0 }
  //   ], {
  //     duration: 900,
  //     easing: "ease-out"
  //   });
  //   setTimeout(() => dot.remove(), 900);
  // }
  
function drawHeat(x, y) {
  if (!x || !y) return;
  const dot = document.createElement("div");
  dot.style.position = "fixed";
  dot.style.left = (x - 6) + "px";
  dot.style.top = (y - 6) + "px";
  dot.style.width = "12px";
  dot.style.height = "12px";
  dot.style.borderRadius = "50%";
  dot.style.pointerEvents = "none";
  dot.style.zIndex = PANEL_Z - 2;
  // v6 LOOK — soft cyan glow
  dot.style.background = "rgb(255, 0, 0)";
  dot.style.boxShadow = "0 0 14px rgba(255, 0, 0, 0.5)";
  document.body.appendChild(dot);
  // fade + remove
  dot.animate([
    { opacity: 1 },
    { opacity: 0 }
  ], {duration: 100, easing: "ease-out"});
  setTimeout(() => dot.remove(), 100);
  const cursor = document.createElement("div");
  cursor.style.position = "fixed";
  cursor.style.left = x + "px";
  cursor.style.top = y + "px";
  cursor.style.width = "24px";
  cursor.style.height = "32px";
  cursor.style.pointerEvents = "none";
  cursor.style.zIndex = PANEL_Z - 1;
  // Real mouse cursor shape
  cursor.style.clipPath = "polygon(0 0, 0 27px, 7px 20px, 12px 31px, 17px 29px, 12px 18px, 23px 18px)";
  // White cursor
  cursor.style.background = "#f2f2f2";
  // Red glow
  cursor.style.filter = "drop-shadow(0 0 1px #000) " + "drop-shadow(0 0 3px rgba(255,0,0,0.95)) " + "drop-shadow(0 0 7px rgba(255,0,0,0.55))";
  // Cursor ka tip exact click point par
  cursor.style.transformOrigin = "0 0";
  cursor.style.transform = "scale(1)";
  document.body.appendChild(cursor);
  // Click ke baad halka sa press effect + fade
  cursor.animate([
    {opacity: 1, transform: "scale(1)"},
    {opacity: 1, transform: "scale(0.75)"},
    {opacity: 0, transform: "scale(1)"}
  ], {duration: 100, easing: "ease-out"});
  setTimeout(() => cursor.remove(), 100);
}

  // ===========================================================
  // 8) BUTTON HANDLERS
  // ===========================================================
  body.querySelector("#btn_pause").onclick = () => {
    state.paused = !state.paused;
    body.querySelector("#btn_pause").textContent =
      state.paused ? "Resume" : "Pause";
  };
  body.querySelector("#btn_clear").onclick = () => {
    state.events = [];
    timelineEl.innerHTML = "";
    state.countTrue = 0;
    state.countFalse = 0;
    infoEl.textContent = "Events: 0 | True: 0 | False: 0";
  };
  body.querySelector("#btn_heat").onclick = () => {
    state.heatmap = !state.heatmap;
    body.querySelector("#btn_heat").textContent = state.heatmap ? "Heatmap: ON" : "Heatmap: OFF";
  };
  body.querySelector("#btn_toggle_timeline").onclick = () => {
    if (timelineEl.style.display === "none") {
      timelineEl.style.display = "block";
      body.querySelector("#btn_toggle_timeline").textContent = "Hide Timeline";
    } else {
      timelineEl.style.display = "none";
      body.querySelector("#btn_toggle_timeline").textContent = "Show Timeline";
    }
  };
  body.querySelector("#btn_mark_native").onclick = () => {
    window._trustedNative = document.activeElement;
    alert("Marked current focused element as native-trusted.");
  };
  body.querySelector("#btn_export").onclick = () => {
    let csv = "type,ts,isTrusted,dt,x,y,suspicious\n";
    for (const r of state.events) csv += `${r.type},${r.ts},${r.isTrusted},${r.dt},${r.clientX},${r.clientY},${r.suspicious}\n`;
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = el("a");
    a.href = url;
    a.download = "inspector_log.csv";
    a.click();
  };
})();
}

if (document.readyState === 'loading') {
    document.addEventListener(
        'DOMContentLoaded',
        startSabboleInspector,
        { once: true }
    );
} else {
    startSabboleInspector();
}