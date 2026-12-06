
const { ipcRenderer } = require('electron');
console.log('[SABBOLE TEST] IRCTC Preload Loaded');
let bookingData = null;
let loginFlowStarted = false;
let journeyFlowStarted = false;
let finalBookingClicked = false;
let reviewBookingWatcherStarted = false;
let paymentGatewayWatcherStarted = false;
let paymentGatewaySelectionRunning = false;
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
// Screen size ke hisaab se visible Continue button dhoondhna

function findElementByText(tagName, targetText) {
  const element = document.querySelectorAll(tagName);
  for (const elements of element) {
    if (elements.textContent && elements.textContent.includes(targetText)) {
      return elements;
    }
  }
  return null;
}
function randomNumber(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function randomDelay(min, max) {
  return new Promise(res => setTimeout(res, randomNumber(min, max)));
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
    element.dispatchEvent(new FocusEvent("focus", {bubbles: false}));
    await randomDelay(50, 100);
  }
  // -------------------------
  // 3) Clear existing text (backspace style)
  // -------------------------
  if (element.value && element.value.length > 0) {
    for (let i = element.value.length - 1; i >= 0; i--) {
      element.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace", bubbles: true }));
      element.value = element.value.slice(0, -1);
      element.dispatchEvent(new InputEvent("input", { bubbles: true }));
      element.dispatchEvent(new KeyboardEvent("keyup", { key: "Backspace", bubbles: true }));
      await randomDelay(25, 50);
    }
  }
  await randomDelay(50, 100);
  // -------------------------
  // 4) Type text naturally
  // -------------------------
  for (let char of text) {
    let finalChar = char;
    // 5% Mistake chance
    if (Math.random() < 0.05) {
      let wrong = generateSimilarChar(char);
      // Wrong key
      element.dispatchEvent(new KeyboardEvent("keydown", { key: wrong, bubbles: true }));
      element.value += wrong;
      element.dispatchEvent(new InputEvent("input", { bubbles: true }));
      element.dispatchEvent(new KeyboardEvent("keyup", { key: wrong, bubbles: true }));
      await randomDelay(100, 200);
      // Correction (Backspace)
      element.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace", bubbles: true }));
      element.value = element.value.slice(0, -1);
      element.dispatchEvent(new InputEvent("input", { bubbles: true }));
      element.dispatchEvent(new KeyboardEvent("keyup", { key: "Backspace", bubbles: true }));
      await randomDelay(75, 150);
    }
    // Correct key
    element.dispatchEvent(new KeyboardEvent("keydown", { key: finalChar, bubbles: true }));
    element.value += finalChar;
    element.dispatchEvent(new InputEvent("input", { bubbles: true }));
    element.dispatchEvent(new KeyboardEvent("keyup", { key: finalChar, bubbles: true }));
    await randomDelay(75, 150);
    if (Math.random() < 0.2) {
      await randomDelay(100, 300);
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
      // pointerType: "mouse",
      // isPrimary: true,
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
      await randomDelay(3, 6);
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
  element.dispatchEvent(new Event("focus", {bubbles: true}));
  fire("pointerdown", targetX, targetY);
  fire("mousedown", targetX, targetY);
  await randomDelay(3, 6);
  fire("pointerup", targetX, targetY);
  fire("mouseup", targetX, targetY);
  fire("click", targetX, targetY);
  const tag = element.tagName.toLowerCase();
  const type = (element.type || "").toLowerCase();
  if (type === "checkbox") {
    element.checked = !element.checked;
    element.dispatchEvent(new Event("input", {bubbles: true}));
    element.dispatchEvent(new Event("change", {bubbles: true}));
  }
  if (type === "radio") {
    element.checked = true;
    element.dispatchEvent(new Event("input", {bubbles: true}));
    element.dispatchEvent(new Event("change", {bubbles: true}));
  }
  if (type !== "submit" && tag === "button") {
    const form = element.closest("form");
    if (form) {
      form.dispatchEvent(new Event("submit", {bubbles: true, cancelable: true}));
    }
  }
  if (tag === "a" && element.href) {
    window.location.href = element.href;
  }
  element.focus?.();
  element.dispatchEvent(new Event("focus", {bubbles: true}));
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

async function loginButton() {
    const root = document.querySelector('app-main-page');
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

function getVisibleContinueButton() {

    // केवल Passenger page पर Continue खोजें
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
// केवल Review Booking page का visible Continue button ढूँढना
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
// Payment Page पर दिखाई देने वाले elements पहचानना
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

// Payment Category ढूंढना
function findPaymentCategory(categoryName) {
    return Array.from(
        document.querySelectorAll('.bank-type')
    ).find(element =>
        isPaymentElementVisible(element) &&
        element.innerText.trim() === categoryName
    ) || null;
}

// Category के अंदर Payment Provider ढूंढना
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

// एक Payment Gateway को सुरक्षित तरीके से Select और Verify करना

async function trySelectPaymentGateway(categoryName, providerName) {
    console.log('[SABBOLE PAYMENT] Trying gateway:', {
        category: categoryName,
        provider: providerName
    });

    let provider = findPaymentProvider(providerName);

    if (!provider) {
        const category = findPaymentCategory(categoryName);

        if (!category) {
            console.log('[SABBOLE PAYMENT] Category unavailable:', categoryName);
            return false;
        }

        await simulateFastClick(category);

        console.log('[SABBOLE PAYMENT] Category clicked:', categoryName);

        // Small screen: Continue button दिखाई देने पर click करें
        let continueButton = null;
        const continueStart = Date.now();

        while (Date.now() - continueStart < 5000) {
            continueButton = Array.from(
                document.querySelectorAll('button.mob-bot-btn.search_btn')
            ).find(button =>
                button.textContent.trim().toLowerCase() === 'continue' &&
                !button.disabled &&
                button.getBoundingClientRect().width > 0 &&
                button.getBoundingClientRect().height > 0
            );

            if (continueButton) break;

            // अगर provider सीधे visible हो गया तो Continue जरूरी नहीं
            provider = findPaymentProvider(providerName);
            if (provider) break;

            await new Promise(resolve => setTimeout(resolve, 200));
        }

        if (continueButton) {
            await simulateFastClick(continueButton);

            console.log('[SABBOLE PAYMENT] Small screen Continue clicked.');

            // Continue के बाद provider आने का इंतजार
            const providerStart = Date.now();

            while (Date.now() - providerStart < 10000) {
                provider = findPaymentProvider(providerName);

                if (provider) break;

                await new Promise(resolve => setTimeout(resolve, 200));
            }
        } else if (!provider) {
            console.log('[SABBOLE PAYMENT] Continue button not found.');
        }
    }

    if (!provider) {
        console.log('[SABBOLE PAYMENT] Provider unavailable:', providerName);
        return false;
    }

    if (provider.classList.contains('dull-back')) {
        console.log('[SABBOLE PAYMENT] Gateway already selected:', providerName);
        return true;
    }

    await simulateFastClick(provider);

    console.log('[SABBOLE PAYMENT] Provider clicked:', providerName);

    const verifyStart = Date.now();

    while (Date.now() - verifyStart < 5000) {
        const updatedProvider = findPaymentProvider(providerName);

        if (
            updatedProvider &&
            updatedProvider.classList.contains('dull-back')
        ) {
            console.log('[SABBOLE PAYMENT] Gateway selection verified:', providerName);
            return true;
        }

        await new Promise(resolve => setTimeout(resolve, 200));
    }

    console.log('[SABBOLE PAYMENT] Gateway selection not verified:', providerName);
    return false;
}


// Saved Payment Code को IRCTC Category और Provider से Map करना

function getPaymentGatewayDetails(paymentCode) {
    const code = String(paymentCode || '')
        .trim()
        .toUpperCase();

    const gatewayMap = {
        // Paytm VPA
        PAYTMVPAUPI: {
            category: 'Multiple Payment Service',
            provider: 'Paytm'
        },
        PAYTMVPAUPIQR: {
            category: 'Multiple Payment Service',
            provider: 'Paytm'
        },

        // Paytm UPI
        PAYTMUPI: {
            category: 'BHIM/ UPI/ USSD',
            provider: 'Paytm UPI'
        },
        PAYTMUPIQR: {
            category: 'BHIM/ UPI/ USSD',
            provider: 'Paytm UPI'
        },
        PAYTMUPIID: {
            category: 'BHIM/ UPI/ USSD',
            provider: 'Paytm UPI'
        },

        // PhonePe
        PHONEPEUPI: {
            category: 'Multiple Payment Service',
            provider: 'PhonePe'
        },
        PHONEPEUPIQR: {
            category: 'Multiple Payment Service',
            provider: 'PhonePe'
        },
        PHONEPEUPIID: {
            category: 'Multiple Payment Service',
            provider: 'PhonePe'
        },
        MOBUPI: {
            category: 'Multiple Payment Service',
            provider: 'PhonePe'
        },
        MOBUPIID: {
            category: 'Multiple Payment Service',
            provider: 'PhonePe'
        },

        // PayU
        PAYUUPI: {
            category: 'Multiple Payment Service',
            provider: 'PayU'
        },
        PAYUUPIQR: {
            category: 'Multiple Payment Service',
            provider: 'PayU'
        },

        // IRCTC iPay UPI
        IRCUPI: {
            category: 'IRCTC iPay (Credit Card/Debit Card/UPI)',
            provider: 'IRCTC iPay New'
        },
        IRCUPIQR: {
            category: 'IRCTC iPay (Credit Card/Debit Card/UPI)',
            provider: 'IRCTC iPay New'
        },
        IRCUPIID: {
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
            provider: 'Note: An amount of ₹ 10 + Applicable GST will be deducted as IRCTC eWallet service charge.'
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
    'PAYTMVPAUPIQR',
    'PAYTMUPIQR',
    'PAYTMUPIID',
    'PHONEPEUPIQR',
    'PAYUUPIQR',
    'IRCUPIQR',
    'IRCWA',
    'IRCUPIID',
    'IRCTC_DC',
    'HDFCDB',
    'AMZPAYWAL',
    'AMZPAYBAL',
    'PHONEPEUPIID',
    'MOBUPIID'
];

for (const code of paymentTestCodes) {
    console.log(
        '[SABBOLE PAYMENT TEST]',
        code,
        getPaymentGatewayDetails(code)
    );
}
// Primary और Backup Payment के अनुसार Gateway Fallback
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
                gateway.provider
            );
        }

        // Primary Paytm होने पर विशेष fallback क्रम
        const isPaytmPrimary = [
            'PAYTMVPAUPI',
            'PAYTMVPAUPIQR'
        ].includes(primaryCode);

        if (isPaytmPrimary) {
            const paytmFallbackCodes = [
                'PAYTMVPAUPI',
                'PAYTMVPAUPIQR',
                'PAYTMUPIQR',
                'PHONEPEUPI',
                'PAYUUPI'
            ];

            for (const code of paytmFallbackCodes) {
                if (await tryCode(code)) {
                    console.log('[SABBOLE PAYMENT] Gateway selected:', code);
                    return true;
                }
            }

        } else {
            // अन्य Primary Payment पहले आजमाएँ
            if (await tryCode(primaryCode)) {
                console.log('[SABBOLE PAYMENT] Primary gateway selected.');
                return true;
            }
        }

        // सभी मामलों में आखिरी विकल्प Saved Backup Payment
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

    await simulateFastClick(button);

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
        // IRCTC की मौजूदा Seat Status पढ़ना
        const seatStatusElement = document.querySelector(
            'div[class="col-xs-12 col-sm-3 text-center ng-star-inserted"] span.hidden-xs span'
        );

        const seatStatus = seatStatusElement?.innerText?.trim();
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
                '⚠️ AVAILABLITY: ' + seatStatus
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

        const available = document.querySelector('.AVAILABLE');
        const rac = document.querySelector('.RAC');

        // RAC Allowed: AVAILABLE या RAC में से कोई एक होना चाहिए
        // Confirm Berths Only: केवल AVAILABLE होना चाहिए
        if (
            (racAllowed && !available && !rac) ||
            (!racAllowed && confirmOnly && !available)
        ) {
            console.log(
                '[SABBOLE REVIEW] No eligible berth available.'
            );

            ipcRenderer.send(
                'sabbole:irctc:status',
                '🔴 NO SEAT AVAILABLE'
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

    await simulateFastClick(button);

    console.log('[SABBOLE CONTINUE] Continue button clicked.');

    return true;
}
// =======================================
// PASSENGER PAGE SUBMIT OBSERVER
// =======================================

function startPassengerSubmitObserver() {

    // पुराना Observer चल रहा हो तो पहले बंद करें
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

                    // URL checker भी बंद करें
                    if (passengerRouteWatcher) {
                        clearInterval(passengerRouteWatcher);
                        passengerRouteWatcher = null;
                    }

                    // Retry lock बंद करें
                    passengerSubmitRetryRunning = false;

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
                    !bookingData?.ticket?.racallowed &&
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
                        await simulateFastClick(closeButton);
                    }

                    popupTimer = false;
                    clientIPIssue = true;

                    observer.disconnect();
                    passengerObserver = null;

                    // Passenger URL checker भी बंद करें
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

                        await simulateFastClick(checkButton);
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

                        await simulateFastClick(closeButton);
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

                ipcRenderer.send(
                    'sabbole:irctc:status',
                    'HIGH LOAD...'
                );

                const closeErr = document.querySelector(
                    'a.ui-toast-close-icon'
                );

                if (closeErr) {

                    observer.disconnect();
                    passengerObserver = null;

                    await simulateFastClick(closeErr);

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
                    // केवल Passenger page पर ही Retry करें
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

                    // Continue button मिलने तक दोबारा कोशिश करें
                    while (
                            !retryClicked &&
                            !confirmationStop &&
                            window.location.pathname === '/nget/booking/psgninput'
                        ) {

                        retryClicked = await clickPassengerContinueButton();

                        if (!retryClicked) {
                            await randomDelay(250, 500);
                        }
                    }

                    if (retryClicked) {

                        console.log(
                            '[SABBOLE PASSENGER] Retry Continue clicked successfully.'
                        );

                        // नया Observer शुरू करें
                        startPassengerSubmitObserver();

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
    // Review Booking page आने पर Passenger Observer बंद करें
    // पुराने Route Watcher को पहले बंद करें
    if (passengerRouteWatcher) {
        clearInterval(passengerRouteWatcher);
        passengerRouteWatcher = null;
    }

    // Review Booking page आने पर Passenger Observer बंद करें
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
// किसी element के आने तक इंतजार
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
// SABBOLE में Book Now बटन का इंतजार और सुरक्षित क्लिक
async function waitAndClickBookNow(selectedTrain) {

    console.log('[SABBOLE BOOKING] Waiting for Book Now button...');
    const waitStart = Date.now();

    while (Date.now() - waitStart < 3000) {

        if (finalBookingClicked) {
            console.log('[SABBOLE BOOKING] Already clicked. Stopping.');
            return true;
        }

        // DOM से Saved Train को दोबारा खोजना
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

            await simulateFastClick(bookButton);

            finalBookingClicked = true;

            console.log('[SABBOLE BOOKING] Book Now clicked successfully.');

            return true;
        }

        // हर 150ms में दोबारा चेक करना
        await new Promise(resolve => setTimeout(resolve, 150));
    }

    console.log(
        '[SABBOLE BOOKING] Book Now अभी enabled नहीं हुआ। Retry शुरू होगा।'
    );

    return false;
}

function startBookingConfirmationWatcher() {

    // पहले से चल रहा watcher बंद करें
    if (bookingConfirmationObserver) {
        bookingConfirmationObserver.disconnect();
        bookingConfirmationObserver = null;
    }

    const checkConfirmation = async () => {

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

        const yesButton = Array.from(
            confirmationDialog.querySelectorAll(
                '.ui-dialog-footer button[pbutton]'
            )
        ).find(button =>
            button.innerText.trim() === 'Yes' &&
            button.getClientRects().length > 0
        );

        if (yesButton) {
            console.log(
                '[SABBOLE BOOKING] Confirmation popup found. Clicking Yes...'
            );

            bookingConfirmationObserver.disconnect();
            bookingConfirmationObserver = null;

            await simulateFastClick(yesButton);
        }
    };

    bookingConfirmationObserver = new MutationObserver(checkConfirmation);

    bookingConfirmationObserver.observe(document.body, {
        childList: true,
        subtree: true
    });

    // Popup पहले से मौजूद हो तो तुरंत जाँचें
    checkConfirmation();

    console.log('[SABBOLE BOOKING] Confirmation watcher started.');
}
// Passenger Details पेज खुलने का इंतजार
async function waitForPassengerDetailsPage(timeout = 30000) {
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

    // तुरंत पहली value Pair में भेजो
    ipcRenderer.send(
        'sabbole:irctc:status',
        remainingSeconds + 's - SUBMITTING...'
    );

    const countdownTimer = setInterval(() => {
        remainingSeconds--;

        if (remainingSeconds > 0) {
            ipcRenderer.send(
                'sabbole:irctc:status',
                remainingSeconds + 's - SUBMITTING...'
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

            console.log('[SABBOLE COUNTDOWN] Finished: please wait...');
        }
    }, 1000);
}
// यात्रियों की संख्या के अनुसार Passenger Rows जोड़ना
// पहले Passenger का बॉक्स तैयार होने की जाँच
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

// Passenger Select में value चुनने का helper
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
// Passenger Details में यात्रियों की जानकारी भरना
async function fillPassengerDetails() {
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

        // Current passenger row उपलब्ध है या नहीं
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

        await humanLikeTyping(nameInputs[i], passenger.name);
        await humanLikeTyping(ageInputs[i], passenger.age);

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

        // अगले Passenger के लिए अब एक नई row जोड़ें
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

            await simulateFastClick(addPassengerLink);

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

            // नई row आने के बाद सभी field lists refresh करें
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

    // Mobile Number भरना
    const mobileInput = document.querySelector(
        'input[formcontrolname="mobileNumber"]'
    );

    if (mobileInput && bookingData?.ticket?.mobileNumber) {
        await humanLikeTyping(mobileInput, bookingData?.ticket?.mobileNumber);

        console.log('[SABBOLE PASSENGER] Mobile number filled.');
    } else {
        console.log('[SABBOLE PASSENGER] Mobile number not found.');
    }
    // Auto Upgradation सेट करना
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

    // Book Only If Confirmed सेट करना
    const confirmOnlyInput = document.querySelector(
        'input[formcontrolname="bookOnlyIfCnf"]'
    );

    if (confirmOnlyInput) {
        confirmOnlyInput.checked = Boolean(
            bookingData.ticket.confirmberths &&
            bookingData?.ticket?.racallowed
        );

        confirmOnlyInput.dispatchEvent(
            new Event('change', { bubbles: true })
        );
    }

    console.log('[SABBOLE PASSENGER] Booking preferences set.');
    // Travel Insurance सेट करना
    const insuranceValue =
        String(bookingData.ticket.travelInsurance || '').toLowerCase() === 'yes'
            ? 'true'
            : 'false';

    const insuranceRadio = document.querySelector(
        `input[name="travelInsuranceOpted-0"][value="${insuranceValue}"]`
    );

    if (insuranceRadio) {
        await simulateFastClick(insuranceRadio);

        console.log(
            '[SABBOLE PASSENGER] Travel Insurance:',
            insuranceValue
        );
    } else {
        console.log('[SABBOLE PASSENGER] Travel Insurance option not found.');
    }
    // Loyalty Points में Skip चुनना
    const loyaltyRadio = document.querySelector(
        'input[name="loyalityOperationType"][value="3"]'
    );

    if (loyaltyRadio) {
        await simulateFastClick(loyaltyRadio);
        // Payment Mode को saved paymentPreference के अनुसार चुनना
        const paymentMethodCode = String(
            bookingData?.ticket?.paymentPreference || ''
        ).trim().toUpperCase();

        const isUpiMethod = paymentMethodCode.includes('UPI');

        // UPI = 2, अन्य सभी = 3
        const paymentTypeValue = isUpiMethod ? '2' : '3';

        const paymentRadio = document.querySelector(
            `input[name="paymentType"][value="${paymentTypeValue}"]`
        );

        if (paymentRadio) {
            if (!paymentRadio.checked) {
                await simulateFastClick(paymentRadio);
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
// IRCTC Train Date को सही तरीके से पहचानना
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
// SABBOLE में Class, Journey Date और Book Now को Retry करना
async function retryDateAndBookNow(
    selectedTrain,
    classContainer,
    formattedDate,
    maxAttempts = Infinity
) {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {

        if (finalBookingClicked) return true;
        // Passenger Details Page खुल चुका है तो Retry रोकें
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
        // हर Retry में ट्रेन को DOM से दोबारा खोजना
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

        
        // हर Retry में Saved Travel Class को दोबारा खोजना
        const expectedClass = String(
            bookingData?.ticket?.travelClass || ''
        ).trim().toUpperCase();

        // Sleeper (SL) से SL निकालना
        const classCode = expectedClass.match(/\(([^)]+)\)/)?.[1]
            ?.trim()
            .toUpperCase() || expectedClass;

        console.log('[SABBOLE BOOKING] Expected Class:', expectedClass);
        console.log('[SABBOLE BOOKING] Expected Class Code:', classCode);

        // पहली बार वाली पूरी Class खोजें
        const fullClassCell = Array.from(
            selectedTrain.querySelectorAll(
                'table tr td div.pre-avl'
            )
        ).find(element =>
            element.querySelector('div strong')
                ?.innerText.trim().toUpperCase() === expectedClass
        );

        // क्लिक के बाद वाली छोटी Class खोजें (SL, 3A, 2A आदि)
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

        // जो भी Class मिले, उसी को क्लिक करना है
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

        // Class क्लिक करने से पहले Passenger Page चेक करें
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
        await simulateFastClick(classClickTarget);
        console.log('[SABBOLE BOOKING] Class click completed. Waiting for availability update...');
        await new Promise(resolve => setTimeout(resolve, 300));
        console.log(
            '[SABBOLE BOOKING] Saved Travel Class clicked again:',
            expectedClass
        );

        // STEP 2: Loader पूरी तरह हटने का इंतजार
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
        // Class selection के बाद Train को DOM से दोबारा खोजना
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
        // STEP 3: उसी Journey Date को ढूंढना
        // हर Retry में Saved Journey Date को दोबारा खोजना
        // STEP 3: Saved Journey Date को दोबारा खोजें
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
        // Date क्लिक करने से पहले Passenger Page चेक करें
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
        // STEP 4: Journey Date पर क्लिक करें
        await simulateFastClick(dateCell);

        console.log(
            '[SABBOLE BOOKING] Saved journey date clicked:',
            formattedDate
        );
        await new Promise(resolve => setTimeout(resolve, 300));

        // STEP 5: Date क्लिक के बाद Loader हटने का इंतजार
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

        // STEP 6: Date selection के बाद Train को दोबारा खोजना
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
        // Book Now क्लिक करने से पहले Passenger Page चेक करें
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
        // STEP 7: Book Now तैयार होने का इंतजार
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
    // पहले से चल रहा Error watcher बंद करें
    if (bookingErrorObserver) {
        bookingErrorObserver.disconnect();
        bookingErrorObserver = null;
    }

    // Passenger page पहले से खुला है तो watcher शुरू न करें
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

    // Error जाँचने वाला मुख्य Function
    const checkBookingError = async () => {

        // Passenger page खुलने पर दोनों watcher बंद करें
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

        // Passenger page खुल चुका है तो Booking Retry न करें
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
            await simulateFastClick(closeErr);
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

    // MutationObserver शुरू करें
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

    // पहले से मौजूद Error तुरंत चेक करें
    checkBookingError();
}

// Angular form में input value भरना
function setInputValue(input, value) {
    if (!input) return;

    const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value'
    ).set;

    setter.call(input, value);

    input.dispatchEvent(new Event('input', {
        bubbles: true
    }));

    input.dispatchEvent(new Event('change', {
        bubbles: true
    }));
}
// IRCTC Input में एक-एक Character टाइप करना
async function typeTextSequentially(input, text) {
    if (!input || !text) return false;

    const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value'
    ).set;

    // Input पर Focus
    input.focus();

    await new Promise(resolve => setTimeout(resolve, 200));

    // पुराना Text Clear करना
    setter.call(input, '');

    input.dispatchEvent(new InputEvent('input', {
        bubbles: true,
        inputType: 'deleteContentBackward'
    }));

    await new Promise(resolve => setTimeout(resolve, 150));

    // एक-एक Character टाइप करना
    for (const char of String(text)) {

        input.dispatchEvent(new KeyboardEvent('keydown', {
            key: char,
            bubbles: true
        }));

        setter.call(input, input.value + char);

        input.dispatchEvent(new InputEvent('input', {
            bubbles: true,
            inputType: 'insertText',
            data: char
        }));

        input.dispatchEvent(new KeyboardEvent('keyup', {
            key: char,
            bubbles: true
        }));

        await new Promise(resolve => setTimeout(resolve, 100));
    }

    input.dispatchEvent(new Event('change', {
        bubbles: true
    }));

    return true;
}
// Station Name से केवल Station Code निकालना
function getStationCode(station) {
    const value = String(station || '').trim().toUpperCase();
    return /^[A-Z0-9]+$/.test(value) ? value : '';
    // const value = String(station || '').trim();
    // const match = value.match(/-\s*([A-Z0-9]+)(?:\s*\([^)]*\))?\s*$/);
    // return match ? match[1].trim().toUpperCase() : '';
}

// IRCTC Autocomplete से सही Station Select करना
async function selectStationSuggestion(input, station) {
    if (!input || !station) {
        console.log('[SABBOLE JOURNEY] Station input missing.');
        return false;
    }

    const stationCode = getStationCode(station);

    if (!stationCode) {
        console.log('[SABBOLE JOURNEY] Invalid station code:', station);
        return false;
    }

    console.log(
        '[SABBOLE JOURNEY] Typing station code:',
        stationCode
    );

    // एक-एक Character टाइप करना
    const typed = await typeTextSequentially(input, stationCode);

    if (!typed) return false;

    // Suggestion List का इंतज़ार
    const startTime = Date.now();

    while (Date.now() - startTime < 15000) {

        const listId = input.getAttribute('aria-controls');

        const list = (
            listId ? document.getElementById(listId) : null
        ) || input.closest('p-autocomplete')?.querySelector(
            'ul[role="listbox"]'
        );

        const options = Array.from(
            list?.querySelectorAll('li[role="option"]') || []
        ).filter(option =>
            option.getClientRects().length > 0 &&
            option.getAttribute('aria-disabled') !== 'true' &&
            option.querySelector('span:not(.disable-selection)') &&
            !option.classList.contains('disable-selection')
        );

        const matchingOption = options.find(option => {
            const optionText = option.innerText
                .replace(/\s+/g, ' ')
                .trim()
                .toUpperCase();

            const codePattern = new RegExp(
                `-\\s*${stationCode}(?:\\s|\\(|$)`
            );

            return codePattern.test(optionText);
        });

        if (matchingOption) {

            console.log(
                '[SABBOLE JOURNEY] Matching station found:',
                matchingOption.innerText.trim()
            );

            await simulateFastClick(matchingOption);

            await new Promise(resolve => setTimeout(resolve, 700));

            console.log(
                '[SABBOLE JOURNEY] Station selected:',
                stationCode
            );

            return true;
        }

        await new Promise(resolve => setTimeout(resolve, 200));
    }

    console.log(
        '[SABBOLE JOURNEY] Station suggestion not found:',
        stationCode
    );

    return false;
}
// IRCTC Login के बाद Journey Form आने का इंतजार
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
// Booking Time आने तक इंतजार करना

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
            hour: '2-digit',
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

// IRCTC Journey में From और To Station भरना
async function fillJourneyStations(form) {
    ipcRenderer.send(
        'sabbole:irctc:status',
        'JOURNEY DETAILS FILLING...'
    );
    let lastTxnPopupbtn = document.querySelectorAll('button.btn.btn-primary[type="button"]');
    if (lastTxnPopupbtn.length > 0 && lastTxnPopupbtn[1]) {
      await simulateFastClick(lastTxnPopupbtn[1], 'Last Transaction Popup Closed!');
    }
    if (!form) {
        console.log('[SABBOLE JOURNEY] Journey form not found.');
        return false;
    }
    const fromStation = bookingData?.ticket?.fromStation || '';
    const fromInput = form.querySelector("input#origin");
    if (fromInput && fromStation) {
      // 1. Station code type karo
      await humanLikeTyping(fromInput, getStationCode(fromStation));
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
        await randomDelay(300, 500);
        await simulateClick(fromOption);
        await randomDelay(500, 800);
      } else {
        console.warn("[SABBOLE] From station suggestion not found:", fromStation);
      }
    }
    const toStation = bookingData?.ticket?.toStation || '';
    const toInput = form.querySelector("input#destination");
    if (toInput && toStation) {
      // 1. Destination station code type karo
      await humanLikeTyping(toInput, getStationCode(toStation));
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
        await randomDelay(300, 500);
        await simulateClick(toOption);
        await randomDelay(500, 800);
      }
    }
    console.log('[SABBOLE JOURNEY] Both stations selected successfully.');
    // STEP 1: Journey Date भरना
    const dateInput = form.querySelector("input#jDate");
    const ticketDate = bookingData?.ticket?.journeyDate;
    if (dateInput && ticketDate) {
      const formattedDate = ticketDate?.split("-").reverse().join("/");
      await humanLikeTyping(dateInput, formattedDate);
    }
    // STEP 2: Travel Class और Quota Select करना
    
    const classContainer = form.querySelector("#journeyClass");
    if (classContainer) {
      const classBtn = classContainer.querySelector("div[role='button']");
      await randomDelay(150, 300);
      if (classBtn) await simulateClick(classBtn);
        const className = bookingData?.ticket?.travelClass;
      if (className) {
        const classOption = [...classContainer.querySelectorAll("ul li")].find((el) => el.innerText.trim().toLowerCase() === className.trim().toLowerCase());
        await randomDelay(150, 300);
        if (classOption) await simulateClick(classOption);
      }
    }
    const quotaContainer = form.querySelector("#journeyQuota");
    if (quotaContainer) {
      await randomDelay(150, 300);
      const quotaBtn = quotaContainer.querySelector("div[role='button']");
      if (quotaBtn) await simulateClick(quotaBtn);
      const quotaName = bookingData?.ticket?.quota;
      if (quotaName) {
        const quotaOption = [...quotaContainer.querySelectorAll("ul li")].find((el) => el.innerText.trim().toLowerCase() === quotaName.trim().toLowerCase());
        await randomDelay(150, 300);
        if (quotaOption) await simulateClick(quotaOption);
      }
    }
    // STEP 3: Search Button की जानकारी प्राप्त करना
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

        await new Promise(resolve => setTimeout(resolve, 1000));

        console.log(
            '[SABBOLE JOURNEY] Train list loaded:',
            document.querySelectorAll('app-train-avl-enq').length
        );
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
            // STEP 4: Saved Travel Class के अनुसार Matching Train में Class ढूंढना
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
                // Booking Time का इंतजार — Train और Class मिलने के बाद
                const bookingTimeReady = await waitForBookingOpening();

                if (!bookingTimeReady) {
                    return false;
                }
                ipcRenderer.send(
                    'sabbole:irctc:status',
                    'PROCCESSING...'
                );
            // STEP 5: Saved Travel Class पर क्लिक करना
            if (classContainer) {
                console.log(
                    '[SABBOLE JOURNEY] Clicking Selected Class:',
                    selectedTravelClass
                );

                await simulateFastClick(classContainer);

                await new Promise(resolve => setTimeout(resolve, 100));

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

                        await simulateFastClick(dateCell);

                        await new Promise(resolve => setTimeout(resolve, 100));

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
                        // STEP 1: पहले Book Now तैयार होने का इंतजार
                        let bookClicked = await waitAndClickBookNow(
                            matchedTrain
                        );

                        // STEP 2: तैयार नहीं हुआ तो Class पर क्लिक, फिर Date पर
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
                            // Booking Error आने पर Retry Watcher चालू करना
                            startBookingErrorWatcher(
                                matchedTrain,
                                classContainer,
                                formattedDate
                            );
                            // Confirmation popup को बिना रुके detect करना
                            startBookingConfirmationWatcher();

                            const passengerPageReady = await waitForPassengerDetailsPage(Infinity);

                            
                            if (passengerPageReady) {

                                // Passenger page खुलने पर दोनों Watcher बंद करें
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

                                            // Continue क्लिक होने के बाद Passenger Observer शुरू करें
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

// IRCTC Login प्रक्रिया
async function startIrctcLoginFlow() {
    console.log('[SABBOLE FLOW] Function started');

    try {
        if (loginFlowStarted) {
            console.log('[SABBOLE FLOW] Already started');
            return;
        }

        loginFlowStarted = true;
        ipcRenderer.send(
            'sabbole:irctc:status',
            'LOGIN PROCESSING...'
        );
        console.log('[SABBOLE FLOW] Login process initialized');
        // STEP 1: English Alert बंद करना
        const confirmBtn = Array.from(document.querySelectorAll('button.btn.btn-primary')).find(btn => btn.innerText.trim() === "English");
        if (confirmBtn && getComputedStyle(confirmBtn).display !== "none" && !confirmBtn.disabled) {
            await simulateClick(confirmBtn);
        }
        console.log('[SABBOLE FLOW] Alert step completed');

        // STEP 2: LOGIN / REGISTER बटन
        await loginButton();
        console.log('[SABBOLE] Login button clicked.');

        // STEP 3: Login form आने का इंतजार
        const userInput = await waitForElement(
            "#divMain > app-login input[type='text'][formcontrolname='userid']",
            5000
        );

        const passInput = document.querySelector(
            "#divMain > app-login input[type='password'][formcontrolname='password']"
        );

        if (!userInput || !passInput) {
            console.log('[SABBOLE] Login fields not found.');
            return;
        }

        // STEP 4: चुनी हुई IRCTC ID से credentials भरना
        const username = bookingData?.irctcProfile?.username || '';
        const password = bookingData?.irctcProfile?.password || '';

        if (!username || !password) {
            console.log('[SABBOLE] IRCTC credentials missing.');
            return;
        }

        await humanLikeTyping(userInput, username);
        await humanLikeTyping(passInput, password);

        console.log('[SABBOLE] Username and password filled.');
        // STEP 5: SIGN IN बटन की उपलब्धता जाँचना
        const signInBtn = await waitForElement(
            '#divMain app-login button[type="submit"]',
            10000
        );

        if (signInBtn && !signInBtn.disabled) {
            console.log('[SABBOLE] SIGN IN button found and enabled.');
            console.log('[SABBOLE] Username and password filled successfully.');
            await simulateClick(signInBtn);
            // SIGN IN करने के बाद Journey Details भरना
            if (!journeyFlowStarted) {
                journeyFlowStarted = true;

                (async () => {
                    try {
                        const form = await waitForJourneyForm();

                        if (!form) {
                            console.log(
                                '[SABBOLE JOURNEY] Login wait timed out.'
                            );
                            journeyFlowStarted = false;
                            return;
                        }
                        console.log(
                            '[SABBOLE JOURNEY] Login detected. Starting journey details.'
                        );

                        const success = await fillJourneyStations(form);

                        if (success) {
                            console.log(
                                '[SABBOLE] Journey details filled successfully.'
                            );
                        } else {
                            journeyFlowStarted = false;
                            console.log(
                                '[SABBOLE] Journey details filling failed.'
                            );
                        }

                    } catch (error) {
                        journeyFlowStarted = false;
                        console.error(
                            '[SABBOLE JOURNEY] Error:',
                            error.message
                        );
                    }
                })();
            }

        } else {

            console.log('[SABBOLE] SIGN IN button not available.');
        }
    } catch (error) {
        console.error('[SABBOLE] Login flow error:', error.message);
    }
}

// Book & Pay Button की Readiness Check करना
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
                console.log(
                    '[SABBOLE BOOK & PAY] Button is READY. Clicking automatically...'
                );

                ipcRenderer.send(
                    'sabbole:irctc:status',
                    'PAYMENT PROCESSING...'
                );

                await simulateFastClick(button);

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

// Payment Options Page को बिना Reload Detect करना
function startPaymentGatewayWatcher() {
    if (paymentGatewayWatcherStarted) return;

    paymentGatewayWatcherStarted = true;

    console.log('[SABBOLE PAYMENT] Waiting for Payment Options page...');

    const paymentWatcher = setInterval(async () => {

        if (
            window.location.pathname !==
            '/nget/payment/bkgPaymentOptions'
        ) {
            return;
        }

        if (!bookingData?.ticket) {
            console.log('[SABBOLE PAYMENT] Waiting for booking data...');
            return;
        }

        clearInterval(paymentWatcher);
        paymentGatewayWatcherStarted = false;
        console.log('[SABBOLE PAYMENT] Payment Options page detected.');
        ipcRenderer.send(
            'sabbole:irctc:status',
            'PLEASE WAIT...'
        );
        await new Promise(resolve => setTimeout(resolve, 1500));

        const selected = await selectPreferredPaymentGateway();

        if (selected) {
            console.log(
                '[SABBOLE PAYMENT] Preferred payment gateway selected and verified.'
            );
            // Book & Pay Button की Readiness Check
            await checkBookPayButtonReadiness();
        } else {
            console.log(
                '[SABBOLE PAYMENT] No configured gateway could be selected. Manual selection required.'
            );
        }

    }, 500);
}

// Main process से Booking Data प्राप्त करना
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

    startIrctcLoginFlow();
});
// ===============================
// SABBOLE IRCTC QR CODE DETECTION
// ===============================

let lastQrCodeDataUrl = '';
let qrHiddenSent = false;

function sendQrCodeToMain(dataUrl) {
    if (
        typeof dataUrl !== 'string' ||
        !/^data:image\/(png|jpeg|webp);base64,/i.test(dataUrl)
    ) {
        return;
    }

    if (dataUrl === lastQrCodeDataUrl) return;

    lastQrCodeDataUrl = dataUrl;
    qrHiddenSent = false;

    ipcRenderer.send('sabbole:irctc:qr-code', {
        dataUrl: dataUrl
    });

    console.log('[SABBOLE QR] QR Code detected and sent.');
}

function sendQrCodeHidden() {
    if (qrHiddenSent) return;

    lastQrCodeDataUrl = '';
    qrHiddenSent = true;

    ipcRenderer.send('sabbole:irctc:qr-code-hidden');

    console.log('[SABBOLE QR] QR Code hidden signal sent.');
}

// ===============================
// PAYTM QR CODE AUTO DETECTION
// ===============================

function detectPaytmQrCode() {
    const qrImage = document.querySelector(
        '#ptm-qr img[data-key="qr-code"]'
    );

    // QR element गायब होने पर Pair से भी QR हटाओ
    if (!qrImage) {
        sendQrCodeHidden();
        return;
    }

    const qrDataUrl = qrImage.getAttribute('src');

    // QR image का src हटने पर Pair से QR हटाओ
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

    const isIrctcBookingPage =
        currentUrl.startsWith('https://www.irctc.co.in/') &&
        (
            currentUrl.includes('booking/train-ticket') ||
            currentUrl.includes('eticket') ||
            currentUrl.includes('booking-confirm')
        );

    if (!isIrctcBookingPage) return;

    const bodyText = document.body?.innerText || '';

    const bookingSuccess =
        /Congratulations!\s*,?\s*You have successfully booked a ticket/i.test(bodyText);
    if (!paymentVerifyingStatusSent) {
        paymentVerifyingStatusSent = true;

        ipcRenderer.send(
            'sabbole:irctc:status',
            'PAYMENT VERIFYING...'
        );
    }
    if (!bookingSuccess) return;

    // PNR निकालना
    const pnrMatch = bodyText.match(/PNR\s*:\s*(\d{10})/i);

    if (!pnrMatch) return;

    const pnr = pnrMatch[1];

    // PNR मिलने पर Pair Window में Status भेजना
    ipcRenderer.send(
        'sabbole:irctc:status',
        'PNR HITTING...'
    );

    // Train Details
    const trainHeader = document.querySelector('.train-Header');
    const trainName = trainHeader?.innerText
        ?.split('\n')[0]
        ?.trim() || '';

    // Payment Details Container
    const containers = Array.from(
        document.querySelectorAll('.border-all.form-group')
    );

    const paymentContainer = containers.find(container =>
        /Payment Details/i.test(container.innerText) &&
        /Total Amount/i.test(container.innerText)
    );

    if (!paymentContainer) return;

    const fareRows = Array.from(
        paymentContainer.querySelectorAll('.line-def')
    );

    function getAmount(label) {
        const row = fareRows.find(item =>
            item.querySelector('.pull-left')
                ?.innerText.trim()
                .toLowerCase() === label.toLowerCase()
        );

        return row?.querySelector('.pull-right')
            ?.innerText.trim() || '';
    }

    const totalAmount = getAmount('Total Amount');
    const ticketFare = getAmount('Ticket Fare');

    if (!totalAmount) return;

    // Transaction ID
    const transactionId = getAmount('Transaction ID');

    const resultKey = `${pnr}_${transactionId}`;

    // Duplicate result रोकना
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
}

// Page पर बदलाव होने पर booking result check करना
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

    await simulateFastClick(noButton);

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
ipcRenderer.send('sabbole:irctc:preload-ready');