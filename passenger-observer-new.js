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

        const isPassengerPage = () =>
            location.pathname === '/nget/booking/psgninput';

        const isReviewPage = () =>
            location.pathname === '/nget/booking/reviewBooking';

        const delay = ms =>
            new Promise(resolve => setTimeout(resolve, ms));

        const randomDelay = (min, max) =>
            delay(Math.floor(Math.random() * (max - min + 1)) + min);

        const stopObserver = () => {
            if (stopped) return;

            stopped = true;

            observer?.disconnect();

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

            return style.display !== 'none' &&
                style.visibility !== 'hidden' &&
                rect.width > 0 &&
                rect.height > 0;
        };

        const getToast = () =>
            [...document.querySelectorAll('div.ui-toast-detail')]
                .find(isVisible) || null;

        const getContinueButton = () =>
            [...document.querySelectorAll(
                'button.train_Search.btnDefault, button.mob-bot-btn.search_btn'
            )].find(el =>
                (el.innerText || '').trim().toLowerCase() === 'continue' &&
                !el.disabled &&
                isVisible(el)
            ) || null;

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
                        document.querySelector(
                            'button[type="button"][icon="fa fa-close"]'
                        )?.click();

                        await window.__sabboleChromePassengerStatus(
                            'NO SEAT AVAILABLE'
                        );

                        stopObserver();

                        console.log(
                            '[SABBOLE CHROME] Booking stopped: availability unavailable.'
                        );

                        return;
                    }

                    if (racAllowed && racPresent) {
                        document.querySelector(
                            'button[type="button"][icon="fa fa-check"]'
                        )?.click();
                    } else if (splitCoaches) {
                        document.querySelector(
                            'button[type="button"][icon="fa fa-close"]'
                        )?.click();
                    }

                    await delay(300);
                    popupHandled = false;

                    return;
                }

                const toast = getToast();

                if (!toast) return;

                console.log(
                    '[SABBOLE CHROME PASSENGER] Error Toast detected.'
                );

                let closeToast = null;
                const closeDeadline = Date.now() + 5000;

                while (
                    !closeToast &&
                    getToast() &&
                    Date.now() < closeDeadline &&
                    !stopped &&
                    isPassengerPage()
                ) {
                    closeToast = document.querySelector(
                        'a.ui-toast-close-icon'
                    );

                    if (!closeToast) await delay(100);
                }

                if (stopped || !isPassengerPage()) return;

                if (getToast() && !closeToast) {
                    console.error(
                        '[SABBOLE CHROME PASSENGER] Toast close button not found. Retry cancelled.'
                    );

                    stopObserver();
                    return;
                }

                if (closeToast && getToast()) {
                    closeToast.click();

                    console.log(
                        '[SABBOLE CHROME PASSENGER] Toast close clicked.'
                    );
                }

                const toastCloseDeadline = Date.now() + 5000;

                while (
                    getToast() &&
                    Date.now() < toastCloseDeadline &&
                    !stopped &&
                    isPassengerPage()
                ) {
                    await delay(100);
                }

                if (stopped || !isPassengerPage()) return;

                if (getToast()) {
                    console.error(
                        '[SABBOLE CHROME PASSENGER] Toast did not close. Retry cancelled safely.'
                    );

                    stopObserver();
                    return;
                }

                if (isReviewPage()) {
                    stopObserver();
                    return;
                }

                console.log(
                    '[SABBOLE CHROME PASSENGER] Waiting for Continue button.'
                );

                let retryClicked = false;

                while (
                    !retryClicked &&
                    !stopped &&
                    isPassengerPage()
                ) {
                    if (getToast()) {
                        console.log(
                            '[SABBOLE CHROME PASSENGER] Another Toast appeared before retry. Click postponed.'
                        );

                        return;
                    }

                    const button = getContinueButton();

                    if (button) {
                        await window.__sabboleChromePassengerStatus(
                            'HIGH LOAD...'
                        );

                        if (
                            stopped ||
                            !isPassengerPage() ||
                            getToast()
                        ) {
                            return;
                        }

                        button.click();
                        retryClicked = true;

                        console.log(
                            '[SABBOLE CHROME PASSENGER] Retry Continue clicked once.'
                        );
                    } else {
                        await randomDelay(100, 250);
                    }
                }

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

        routeWatcher = setInterval(() => {
            if (isReviewPage()) {
                console.log(
                    '[SABBOLE CHROME] Review Booking reached. Stopping Passenger monitoring.'
                );

                stopObserver();
            } else if (!isPassengerPage()) {
                stopObserver();
            }
        }, 200);

        monitorTimer = setInterval(() => {
            handleChanges();
        }, 150);

        startObserving();

        window.__sabboleChromePassengerObserver = observer;

        console.log(
            '[SABBOLE CHROME] Continuous Toast monitoring active.'
        );

    }, !!bookingData?.ticket?.racallowed);
}