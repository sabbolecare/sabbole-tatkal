
const { ipcRenderer } = require('electron');
console.log('[SABBOLE TEST] IRCTC Preload Loaded');
let bookingData = null;
let loginFlowStarted = false;
let journeyFlowStarted = false;
let finalBookingClicked = false;
let reviewBookingWatcherStarted = false;
// Screen size ke hisaab se visible Continue button dhoondhna
function getVisibleContinueButton() {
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
            rect.bottom > 0 &&
            rect.right > 0 &&
            rect.top < window.innerHeight &&
            rect.left < window.innerWidth &&
            !button.disabled
        );
    }) || null;
}
// Review Booking page par Continue button click karna
async function clickReviewBookingContinueButton() {
    console.log('[SABBOLE REVIEW] Checking Review Booking page...');

    if (window.location.pathname !== '/nget/booking/reviewBooking') {
        console.log('[SABBOLE REVIEW] Review Booking page not detected.');
        return false;
    }

    const button = getVisibleContinueButton();

    if (!button) {
        console.log('[SABBOLE REVIEW] Continue button not found.');
        return false;
    }

    console.log('[SABBOLE REVIEW] Continue button found.');

    button.click();

    console.log('[SABBOLE REVIEW] Continue button clicked.');

    return true;
}
// Review Booking page ko bina reload detect karna
function startReviewBookingWatcher() {
    if (reviewBookingWatcherStarted) return;

    reviewBookingWatcherStarted = true;

    console.log('[SABBOLE REVIEW] Waiting for Review Booking page...');

    const reviewWatcher = setInterval(async () => {

        if (
            window.location.pathname !==
            '/nget/booking/reviewBooking'
        ) {
            return;
        }

        const button = getVisibleContinueButton();

        if (!button) {
            console.log('[SABBOLE REVIEW] Waiting for Continue button...');
            return;
        }

        clearInterval(reviewWatcher);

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

    button.click();

    console.log('[SABBOLE CONTINUE] Continue button clicked.');

    return true;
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
async function waitAndClickBookNow(selectedTrain, timeout = 30000) {
    console.log('[SABBOLE BOOKING] Waiting for Book Now button...');

    const startTime = Date.now();

    while (Date.now() - startTime < timeout) {

        if (finalBookingClicked) {
            console.log('[SABBOLE BOOKING] Already clicked. Stopping.');
            return false;
        }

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
            finalBookingClicked = true;

            console.log('[SABBOLE BOOKING] Book Now button is enabled.');
            console.log('[SABBOLE BOOKING] Clicking Book Now...');

            bookButton.click();

            console.log('[SABBOLE BOOKING] Book Now clicked successfully.');

            return true;
        }

        await new Promise(resolve => setTimeout(resolve, 150));
    }

    console.log('[SABBOLE BOOKING] Book Now button timeout.');
    return false;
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

            return true;
        }

        await new Promise(resolve => setTimeout(resolve, 250));
    }

    console.log('[SABBOLE PASSENGER] Passenger Details page timeout.');

    return false;
}
// यात्रियों की संख्या के अनुसार Passenger Rows जोड़ना
async function preparePassengerRows() {
    const passengers = bookingData?.ticket?.passengers || [];

    if (passengers.length === 0) {
        console.log('[SABBOLE PASSENGER] No passenger data found.');
        return false;
    }

    const nameSelector =
        'p-autocomplete[formcontrolname="passengerName"] input';

    let currentRows = document.querySelectorAll(nameSelector).length;

    console.log('[SABBOLE PASSENGER] Required:', passengers.length);
    console.log('[SABBOLE PASSENGER] Current:', currentRows);

    while (currentRows < passengers.length) {
        const addPassengerLink = Array.from(
            document.querySelectorAll('a')
        ).find(link =>
            link.innerText.includes('+ Add Passenger')
        );

        if (!addPassengerLink) {
            console.log('[SABBOLE PASSENGER] Add Passenger link not found.');
            return false;
        }

        addPassengerLink.click();

        await new Promise(resolve => setTimeout(resolve, 500));

        currentRows = document.querySelectorAll(nameSelector).length;
    }

    console.log('[SABBOLE PASSENGER] All passenger rows are ready.');

    return true;
}
// Passenger input में value भरने का helper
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

    const nameInputs = document.querySelectorAll(
        'p-autocomplete[formcontrolname="passengerName"] input'
    );

    const ageInputs = document.querySelectorAll(
        'input[formcontrolname="passengerAge"]'
    );

    const genderSelects = document.querySelectorAll(
        'select[formcontrolname="passengerGender"]'
    );

    const berthSelects = document.querySelectorAll(
        'select[formcontrolname="passengerBerthChoice"]'
    );
    const foodSelects = Array.from(
        document.querySelectorAll('select')
    ).filter(select =>
        Array.from(select.options).some(option =>
            /Catering Service Option/i.test(option.textContent)
        )
    );
    if (
        passengers.length === 0 ||
        nameInputs.length < passengers.length ||
        ageInputs.length < passengers.length ||
        genderSelects.length < passengers.length ||
        berthSelects.length < passengers.length ||
        foodSelects.length < passengers.length
    ) {
        console.log('[SABBOLE PASSENGER] Passenger fields are incomplete.');
        return false;
    }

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
        const foodSelect = foodSelects[i];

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
        } else {
            console.log(
                `[SABBOLE PASSENGER] Food preference not selected:`,
                {
                    passenger: i + 1,
                    savedFood,
                    foodSelectFound: Boolean(foodSelect)
                }
            );
        }

        console.log(
            `[SABBOLE PASSENGER] Passenger ${i + 1} details filled.`
        );
        await new Promise(resolve => setTimeout(resolve, 200));
    }
    // Mobile Number भरना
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
            bookingData.ticket.confirmberths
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
        insuranceRadio.click();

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
        loyaltyRadio.click();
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
                paymentRadio.click();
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
    maxAttempts = 5
) {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {

        if (finalBookingClicked) return true;

        console.log(
            `[SABBOLE BOOKING] Attempt ${attempt}/${maxAttempts}`
        );

        // STEP 1: Saved Travel Class पर दोबारा क्लिक
        if (!classContainer || !classContainer.isConnected) {
            console.log('[SABBOLE BOOKING] Class element not available.');
            return false;
        }

        const expectedClass = String(
            bookingData?.ticket?.travelClass || ''
        ).trim().toUpperCase();

        const actualClass = classContainer.innerText
            .replace(/\s+/g, ' ')
            .trim()
            .toUpperCase();

        if (!actualClass.includes(expectedClass)) {
            console.log('[SABBOLE BOOKING] Class mismatch. Retry stopped.', {
                expectedClass,
                actualClass
            });

            return false;
        }

        classContainer.click();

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

        // STEP 3: उसी Journey Date को ढूंढना
        const dateCell = Array.from(
            selectedTrain.querySelectorAll(
                'div div table td div.pre-avl'
            )
        ).find(element =>
            isMatchingTrainDateCell(element, formattedDate)
        );

        if (!dateCell) {
            console.log('[SABBOLE BOOKING] Journey date not found.');
            continue;
        }

        // STEP 4: Date पर दोबारा क्लिक
        dateCell.click();

        console.log('[SABBOLE BOOKING] Journey date clicked again.');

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

        // STEP 6: Book Now तैयार होने का इंतजार
        const clicked = await waitAndClickBookNow(
            selectedTrain,
            3000
        );

        if (clicked) return true;
    }

    console.log('[SABBOLE BOOKING] All retry attempts completed.');
    return false;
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
    const dateFilled = await fillJourneyDate();

    if (!dateFilled) {
        console.log('[SABBOLE JOURNEY] Date filling failed.');
        return false;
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
    const searchButton = document.querySelector(
        'button.search_btn.train_Search'
    );

    if (searchButton && !searchButton.disabled) {
        console.log('[SABBOLE JOURNEY] Search Trains button found and enabled.');
        console.log('[SABBOLE JOURNEY] Clicking Search Trains button...');

        searchButton.click();

        console.log('[SABBOLE JOURNEY] Search Trains button clicked.');

        await new Promise(resolve => setTimeout(resolve, 5000));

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
            // STEP 5: Saved Travel Class पर क्लिक करना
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
                } else {
                    const [, year, month, day] = dateParts;
                    const dateObject = new Date(Number(year), Number(month) - 1, Number(day));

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

                        await new Promise(resolve => setTimeout(resolve, 2500));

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
                            matchedTrain,
                            3000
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
                                5
                            );
                        }

                        console.log('[SABBOLE BOOKING] Final Result:', bookClicked);

                        console.log('[SABBOLE BOOKING] Final Result:', bookClicked);
                        if (bookClicked) {
                            const passengerPageReady = await waitForPassengerDetailsPage(30000);

                            if (passengerPageReady) {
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
                                            console.log('[SABBOLE CONTINUE] Passenger Continue step completed.');
                                        } else {
                                            console.log('[SABBOLE CONTINUE] Continue button click skipped.');
                                        }

                                    } else {
                                        console.log('[SABBOLE PASSENGER] Passenger details could not be filled.');
                                    }

                                } else {
                                    console.log('[SABBOLE PASSENGER] Passenger rows preparation failed.');
                                }

                            } else {
                                console.log('[SABBOLE PASSENGER] Could not detect passenger page.');
                            }
                        }
                    } else {
                        console.log('[SABBOLE JOURNEY] Saved Date Cell Not Found:', formattedDate);

                        console.log(
                            '[SABBOLE JOURNEY] Available Date Cells:',
                            Array.from(
                                matchedTrain.querySelectorAll('div div table td div.pre-avl')
                            ).map(element => ({
                                text: element.innerText.trim(),
                                html: element.outerHTML
                            }))
                        );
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
        }
    } else {
        console.log('[SABBOLE JOURNEY] Search Trains button not found or disabled.');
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
async function fillJourneyDate() {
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

    await typeTextSequentially(dateInput, formattedDate);

    dateInput.blur();

    await new Promise(resolve => setTimeout(resolve, 500));

    console.log(
        '[SABBOLE DATE ANGULAR STATE]',
        dateInput.closest('p-calendar')?.className
    );
    console.log(
        '[SABBOLE DATE DEBUG HTML]',
        dateInput.parentElement?.parentElement?.outerHTML
    );

    console.log(
        '[SABBOLE DATE DEBUG ATTRIBUTES]',
        Array.from(dateInput.attributes).map(attr => ({
            name: attr.name,
            value: attr.value
        }))
    );
    console.log('[SABBOLE JOURNEY] Journey date filled:', formattedDate);
    console.log('[SABBOLE DATE DEBUG]', {
        inputValue: dateInput.value,
        attributeValue: dateInput.getAttribute('value'),
        inputType: dateInput.type,
        datepicker: dateInput.outerHTML
    });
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
            5000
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
            signInBtn.click();
            // SIGN IN करने के बाद Journey Details भरना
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
