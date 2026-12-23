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
        let busy = false, stopped = false, popupHandled = false, retryRunning = false;
        let observer = null, routeWatcher = null;
        const isPassengerPage = () => location.pathname === '/nget/booking/psgninput';
        const isReviewPage = () => location.pathname === '/nget/booking/reviewBooking';
        const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
        const randomDelay = (min, max) => delay(Math.floor(Math.random() * (max - min + 1)) + min);
        const stopObserver = () => {
            if (stopped) return;
            stopped = true;
            observer?.disconnect();
            if (routeWatcher) clearInterval(routeWatcher);
            routeWatcher = null;
            window.__sabboleChromePassengerObserver = null;
        };
        const findText = (tag, searchText) => {
            const target = String(searchText || '').trim().toLowerCase();
            if (!target) return null;
            return [...document.querySelectorAll(tag)].find(el =>
                (el.innerText || '').trim().toLowerCase().includes(target)
            ) || null;
        };
        const getContinueButton = () => [...document.querySelectorAll(
            'button.train_Search.btnDefault, button.mob-bot-btn.search_btn'
        )].find(el =>
            (el.innerText || '').trim().toLowerCase() === 'continue' &&
            !el.disabled && getComputedStyle(el).display !== 'none' &&
            getComputedStyle(el).visibility !== 'hidden' &&
            el.getBoundingClientRect().width > 0
        ) || null;
        const startObserving = () => {
            if (!stopped && observer && document.body) observer.observe(document.body, {
                childList: true, subtree: true, attributes: true
            });
        };
        async function handleChanges() {
            if (busy || stopped || !isPassengerPage()) return;
            busy = true;
            try {
                if (findText('span', 'Confirmation') && !popupHandled) {
                    popupHandled = true;
                    const racPresent = !!findText('span', 'RAC');
                    const splitCoaches = !!findText('span', 'different/split Coaches');
                    const unavailable = !!findText('span', 'NOT AVAILABLE') ||
                        !!findText('span', 'TQWL') || !!findText('span', 'GNWL') ||
                        !!findText('span', 'WL');
                    if (unavailable && !(racAllowed && racPresent) && !splitCoaches) {
                        document.querySelector('button[type="button"][icon="fa fa-close"]')?.click();
                        await window.__sabboleChromePassengerStatus('NO SEAT AVAILABLE');
                        stopObserver();
                        console.log('[SABBOLE CHROME] Booking stopped: availability unavailable.');
                        return;
                    }
                    if (racAllowed && racPresent) {
                        document.querySelector('button[type="button"][icon="fa fa-check"]')?.click();
                    } else if (splitCoaches) {
                        document.querySelector('button[type="button"][icon="fa fa-close"]')?.click();
                    }
                    await delay(300);
                    popupHandled = false;
                    return;
                }
                const toast = document.querySelector('div.ui-toast-detail') || findText('div', 'Error!');
                if (!toast || retryRunning) return;
                retryRunning = true;
                console.log('[SABBOLE CHROME PASSENGER] Error detected. Preparing retry.');
                const closeToast = document.querySelector('a.ui-toast-close-icon');
                if (!closeToast) {
                    console.log('[SABBOLE CHROME PASSENGER] Toast close button not found yet.');
                    retryRunning = false;
                    return;
                }
                observer.disconnect();
                closeToast.click();
                await randomDelay(250, 500);
                if (isReviewPage()) {
                    console.log('[SABBOLE CHROME PASSENGER] Review page reached. Retry cancelled.');
                    retryRunning = false;
                    stopObserver();
                    return;
                }
                if (!isPassengerPage() || stopped) {
                    console.log('[SABBOLE CHROME PASSENGER] Passenger page not active. Retry cancelled.');
                    retryRunning = false;
                    return;
                }
                console.log('[SABBOLE CHROME PASSENGER] Retrying Passenger Continue.');
                let retryClicked = false;
                while (!retryClicked && !stopped && isPassengerPage()) {
                    const button = getContinueButton();
                    if (button) {
                        await window.__sabboleChromePassengerStatus('HIGH LOAD...');
                        button.click();
                        retryClicked = true;
                        console.log('[SABBOLE CHROME PASSENGER] Retry Continue clicked successfully.');
                    } else await randomDelay(100, 300);
                }
                if (retryClicked && !stopped && isPassengerPage()) {
                    retryRunning = false;
                    busy = false;
                    startObserving();
                    return;
                }
                console.log('[SABBOLE CHROME PASSENGER] Retry stopped.');
                retryRunning = false;
                if (isReviewPage()) stopObserver();
            } finally {
                busy = false;
            }
        }
        observer = new MutationObserver(() => {
            handleChanges().catch(error => console.error('[SABBOLE CHROME PASSENGER OBSERVER]', error));
        });
        routeWatcher = setInterval(() => {
            if (isReviewPage()) {
                stopObserver();
                console.log('[SABBOLE CHROME] Passenger observer stopped on Review Booking.');
            } else if (!isPassengerPage()) {
                stopObserver();
                console.log('[SABBOLE CHROME] Passenger observer stopped after leaving Passenger page.');
            }
        }, 300);
        startObserving();
        window.__sabboleChromePassengerObserver = observer;
        console.log('[SABBOLE CHROME] Passenger submit observer started.');
    }, !!bookingData?.ticket?.racallowed);
}
