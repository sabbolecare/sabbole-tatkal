
const { ipcRenderer } = require('electron');
console.log('[SABBOLE TEST] IRCTC Preload Loaded');
let bookingData = null;
let loginFlowStarted = false;
let journeyFlowStarted = false;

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

            matchingOption.click();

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

// IRCTC Journey में From और To Station भरना
async function fillJourneyStations(form) {
    
    const fromInput = form.querySelector('input#origin');
    const toInput = form.querySelector('input#destination');

    const fromStation = bookingData?.ticket?.fromStation || '';
    const toStation = bookingData?.ticket?.toStation || '';

    if (!fromStation || !toStation) {
        console.log('[SABBOLE JOURNEY] Station data missing.');
        return false;
    }

    // पहले From Station Select करना
    const fromSelected = await selectStationSuggestion(
        fromInput,
        fromStation
    );

    if (!fromSelected) {
        console.log('[SABBOLE JOURNEY] From station selection failed.');
        return false;
    }

    // फिर To Station Select करना
    const toSelected = await selectStationSuggestion(
        toInput,
        toStation
    );

        
    if (!toSelected) {
        console.log('[SABBOLE JOURNEY] To station selection failed.');
        return false;
    }

    console.log('[SABBOLE JOURNEY] Both stations selected successfully.');

    // STEP 1: Travel Class और Quota Select करना
    const classQuotaSelected = await fillJourneyClassAndQuota();

    if (!classQuotaSelected) {
        console.log('[SABBOLE JOURNEY] Class/Quota selection failed.');
        return false;
    }

    // STEP 2: Journey Date भरना
    const dateFilled = fillJourneyDate();

    if (!dateFilled) {
        console.log('[SABBOLE JOURNEY] Date filling failed.');
        return false;
    }

    console.log('[SABBOLE JOURNEY] All journey details filled successfully.');

    return true;

}

// IRCTC Dropdown से सही Option Select करना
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

    // Dropdown खोलना
    const trigger = dropdown.querySelector(
        '.ui-dropdown-trigger, .p-dropdown-trigger'
    ) || dropdown;

    trigger.click();

    // Options आने का इंतजार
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

// Ticket Data से Travel Class और Quota Select करना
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

    // पहले Travel Class Select करना
    const classSelected = await selectJourneyDropdown(
        'journeyClass',
        travelClass
    );

    if (!classSelected) {
        console.log('[SABBOLE JOURNEY] Travel class selection failed.');
        return false;
    }

    // फिर Quota Select करना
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

// Ticket Data से Journey Date भरना
function fillJourneyDate() {
    console.log('[SABBOLE JOURNEY] Filling journey date...');

    const ticketDate = bookingData?.ticket?.journeyDate;

    if (!ticketDate) {
        console.log('[SABBOLE JOURNEY] Journey date missing.');
        return false;
    }

    // YYYY-MM-DD को DD/MM/YYYY में बदलना
    const parts = String(ticketDate).split('-');

    if (
        parts.length !== 3 ||
        !/^\d{4}$/.test(parts[0]) ||
        !/^\d{2}$/.test(parts[1]) ||
        !/^\d{2}$/.test(parts[2])
    ) {
        console.log('[SABBOLE JOURNEY] Invalid date format:', ticketDate);
        return false;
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
        console.log('[SABBOLE JOURNEY] Invalid calendar date:', ticketDate);
        return false;
    }

    const formattedDate = `${day}/${month}/${year}`;

    const dateInput = document.querySelector('#jDate');

    if (!dateInput) {
        console.log('[SABBOLE JOURNEY] Date input not found.');
        return false;
    }

    setInputValue(dateInput, formattedDate);

    console.log('[SABBOLE JOURNEY] Journey date filled:', formattedDate);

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

        console.log('[SABBOLE FLOW] Login process initialized');
        // STEP 1: English Alert बंद करना
        // STEP 1: English Alert बंद करना
        const confirmBtn = Array.from(
            document.querySelectorAll('button.btn.btn-primary')
        ).find(btn => btn.innerText.trim() === 'English');

        if (confirmBtn && !confirmBtn.disabled) {
            const rect = confirmBtn.getBoundingClientRect();

            const x = rect.left + rect.width / 2;
            const y = rect.top + rect.height / 2;

            confirmBtn.focus();

            for (const type of [
                'pointerdown',
                'mousedown',
                'pointerup',
                'mouseup',
                'click'
            ]) {
                confirmBtn.dispatchEvent(new MouseEvent(type, {
                    bubbles: true,
                    cancelable: true,
                    view: window,
                    clientX: x,
                    clientY: y,
                    button: 0,
                    detail: 1
                }));
            }

            console.log('[SABBOLE] English click sequence dispatched.');
        } else {
            console.log('[SABBOLE] English button not found.');
        }

        await new Promise(resolve => setTimeout(resolve, 1000));

        console.log(
            '[SABBOLE] English button remaining:',
            Array.from(document.querySelectorAll('button.btn.btn-primary'))
                .some(btn => btn.innerText.trim() === 'English')
        );
        console.log('[SABBOLE FLOW] Alert step completed');

        // STEP 2: LOGIN / REGISTER बटन ढूंढना
        let loginButton = await waitForElement(
            'a.search_btn.loginText.ng-star-inserted',
            20000
        );

        // Mobile layout में User icon
        if (!loginButton) {
            const userIcon = document.querySelector('i.fa-user');
            loginButton = userIcon?.closest('a');
        }

        if (!loginButton) {
            console.log('[SABBOLE] Login button not found.');
            return;
        }

        loginButton.click();
        console.log('[SABBOLE FLOW] Login button clicked');
        console.log('[SABBOLE] Login button clicked.');

        // STEP 3: Login form आने का इंतजार
        const userInput = await waitForElement(
            "#divMain > app-login input[type='text'][formcontrolname='userid']",
            20000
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

        setInputValue(userInput, username);
        setInputValue(passInput, password);

        console.log('[SABBOLE] Username and password filled.');
        // STEP 5: SIGN IN बटन की उपलब्धता जाँचना
        const signInBtn = await waitForElement(
            '#divMain app-login button[type="submit"]',
            10000
        );

        if (signInBtn && !signInBtn.disabled) {
            console.log('[SABBOLE] SIGN IN button found and enabled.');
            console.log('[SABBOLE] Username and password filled successfully.');
            console.log('[SABBOLE] Please click SIGN IN manually.');

            // User के manually SIGN IN करने के बाद Journey Details भरना
            if (!journeyFlowStarted) {
                journeyFlowStarted = true;

                (async () => {
                    try {
                        console.log(
                            '[SABBOLE JOURNEY] Waiting for manual login...'
                        );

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

// Main process से Booking Data प्राप्त करना
ipcRenderer.on('sabbole:irctc:booking-data', (_event, data) => {
    console.error('[SABBOLE DEBUG 1] EVENT RECEIVED');

    if (!data || typeof data !== 'object') {
        console.error('[SABBOLE DEBUG 2] INVALID DATA');
        return;
    }

    bookingData = data;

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

ipcRenderer.send('sabbole:irctc:preload-ready');
