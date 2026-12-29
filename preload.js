const { contextBridge, ipcRenderer } = require('electron');
// ===============================
// SABBOLE AUTO UPDATE API
// ===============================

contextBridge.exposeInMainWorld('sabboleUpdate', {
    check: () => ipcRenderer.invoke('sabbole:update:check'),

    download: () => ipcRenderer.invoke('sabbole:update:download'),

    install: () => ipcRenderer.invoke('sabbole:update:install'),

    downloadAndInstall: () =>
        ipcRenderer.invoke('sabbole:update:download-and-install'),

    onStatus: callback => {
        const listener = (_event, data) => callback(data);
        ipcRenderer.on('sabbole:update:status', listener);

        return () => {
            ipcRenderer.removeListener('sabbole:update:status', listener);
        };
    },

    onPromptInfo: callback => {
        const listener = (_event, data) => callback(data);
        ipcRenderer.on('sabbole:update:prompt-info', listener);

        return () => {
            ipcRenderer.removeListener('sabbole:update:prompt-info', listener);
        };
    }
});
contextBridge.exposeInMainWorld('sabbole', {
    openIdManager: () => ipcRenderer.invoke('sabbole:open-id-manager'),
    openNewTicket: (ticketId, source = 'dashboard') =>
    ipcRenderer.invoke('sabbole:open-new-ticket', ticketId, source),
    openTicketList: () => ipcRenderer.invoke('sabbole:open-ticket-list'),
    onTicketsChanged: callback => {
        ipcRenderer.on('sabbole:tickets:changed', () => callback());
    },
    closeTicketBooking: () => ipcRenderer.invoke('sabbole:close-ticket-booking'),
    openTicketBooking: ticketId => ipcRenderer.invoke('sabbole:open-ticket-booking', ticketId),
    setPairIdSelection: id =>
    ipcRenderer.invoke('sabbole:pair:set-id-selection', id),
    setPairQuotaSelection: quota =>
    ipcRenderer.invoke('sabbole:pair:set-quota-selection', quota),
    openIrctcBooking: (ticketId, proxyProfileId, irctcId, paymentId) =>
    ipcRenderer.invoke(
        'sabbole:open-irctc-booking',
        ticketId,
        proxyProfileId,
        irctcId,
        paymentId
    ),

    openChromeBooking: (ticketId, proxyProfileId, irctcId, paymentId, browserType = 'chrome') =>
    ipcRenderer.invoke(
        'sabbole:open-chrome-booking',
        ticketId,
        proxyProfileId,
        irctcId,
        paymentId,
        browserType
    ),
    cancelBooking: () =>
        ipcRenderer.invoke('sabbole:cancel-booking'),
    onIrctcStatus: callback => {
        const listener = (_event, data) => callback(data);
        ipcRenderer.on('sabbole:pair:irctc-status', listener);

        return () => {
            ipcRenderer.removeListener('sabbole:pair:irctc-status', listener);
        };
    },
    onLiveBookingData: callback => {
        const listener = (_event, data) => callback(data);

        ipcRenderer.on('sabbole:pair:live-data', listener);

        return () => {
            ipcRenderer.removeListener(
                'sabbole:pair:live-data',
                listener
            );
        };
    },
    onPremiumFareLimit: callback => {
        const listener = (_event, data) => callback(data);
        ipcRenderer.on('sabbole:pair:premium-fare-limit', listener);
        return () => ipcRenderer.removeListener('sabbole:pair:premium-fare-limit', listener);
    },
    continuePremiumFareLimit: () => ipcRenderer.invoke('sabbole:pair:premium-fare-limit:continue'),
    onReviewAvailability: callback => {
        const listener = (_event, data) => callback(data);
        ipcRenderer.on('sabbole:pair:review-availability', listener);
        return () => ipcRenderer.removeListener('sabbole:pair:review-availability', listener);
    },
    continueReviewAvailability: () => ipcRenderer.invoke('sabbole:pair:review-availability:continue'),
    onPaymentQrCode: callback => {
        const listener = (_event, data) => callback(data);

        ipcRenderer.on('sabbole:pair:qr-code', listener);

        return () => {
            ipcRenderer.removeListener('sabbole:pair:qr-code', listener);
        };
    },
    onPaymentQrCodeHidden: callback => {
        const listener = (_event, data) => callback(data);

        ipcRenderer.on('sabbole:pair:qr-code-hidden', listener);

        return () => {
            ipcRenderer.removeListener(
                'sabbole:pair:qr-code-hidden',
                listener
            );
        };
    },
    // ===============================
    // IRCTC BOOKING RESULT
    // ===============================

    onBookingResult: callback => {
        const listener = (_event, data) => callback(data);

        ipcRenderer.on('sabbole:pair:booking-result', listener);

        return () => {
            ipcRenderer.removeListener(
                'sabbole:pair:booking-result',
                listener
            );
        };
    },
    // =====================================
    // NO SEAT AVAILABLE
    // =====================================

    onNoSeatAvailable: callback => {
        const listener = (_event, data) => callback(data);

        ipcRenderer.on(
            'sabbole:pair:no-seat-available',
            listener
        );

        return () => {
            ipcRenderer.removeListener(
                'sabbole:pair:no-seat-available',
                listener
            );
        };
    },
    onBookingWindowClosed: callback => {
        const listener = () => callback();
        ipcRenderer.on('sabbole:booking-window:closed', listener);

        return () => {
            ipcRenderer.removeListener('sabbole:booking-window:closed', listener);
        };
    },
    onTicketBookingLoad: callback => {
    ipcRenderer.on('sabbole:ticket-booking:load', (_event, data) => {
            callback(data);
        });
    },
    openProxyManager: () => ipcRenderer.invoke('sabbole:open-proxy-manager'),
    openPaymentManager: () => ipcRenderer.invoke('sabbole:open-payment-manager'),
    openSettings: () => ipcRenderer.invoke('sabbole:open-settings'),
    openHistory: () => ipcRenderer.invoke('sabbole:open-history'),
    getBookingHistory: () => ipcRenderer.invoke('sabbole:history:list'),
    getVersion: () => ipcRenderer.invoke('sabbole:get-version'),
    searchTrains: data => ipcRenderer.invoke('sabbole:train-search', data),
    getTrainAvailabilityCache: data => ipcRenderer.invoke('sabbole:train-availability-cache', data)
});

contextBridge.exposeInMainWorld('sabboleIds', {
    list: () => ipcRenderer.invoke('sabbole:ids:list'),
    add: data => ipcRenderer.invoke('sabbole:ids:add', data),
    update: data => ipcRenderer.invoke('sabbole:ids:update', data),
    delete: id => ipcRenderer.invoke('sabbole:ids:delete', id),
});


contextBridge.exposeInMainWorld('sabboleProxies', {
    list: () => ipcRenderer.invoke('sabbole:proxies:list'),
    add: data => ipcRenderer.invoke('sabbole:proxies:add', data),
    update: data => ipcRenderer.invoke('sabbole:proxies:update', data),
    delete: id => ipcRenderer.invoke('sabbole:proxies:delete', id),

    test: data => ipcRenderer.invoke('sabbole:proxies:test', data),
    recheck: id => ipcRenderer.invoke('sabbole:proxies:recheck', id)
});


contextBridge.exposeInMainWorld('sabboleTickets', {
    list: () => ipcRenderer.invoke('sabbole:tickets:list'),
    get: id => ipcRenderer.invoke('sabbole:tickets:get', id),
    getForBooking: id => ipcRenderer.invoke('sabbole:tickets:get-for-booking', id),
    save: data => ipcRenderer.invoke('sabbole:tickets:save', data),
    update: data => ipcRenderer.invoke('sabbole:tickets:update', data),
    delete: id => ipcRenderer.invoke('sabbole:tickets:delete', id),
    onLoadForEdit: callback => {
        const listener = (_event, id) => callback(id);
        ipcRenderer.on('sabbole:ticket:load-for-edit', listener);
        return () => ipcRenderer.removeListener('sabbole:ticket:load-for-edit', listener);
    }
});

contextBridge.exposeInMainWorld('sabbolePayments', {
    list: () => ipcRenderer.invoke('sabbole:payments:list'),
    add: data => ipcRenderer.invoke('sabbole:payments:add', data),
    update: data => ipcRenderer.invoke('sabbole:payments:update', data),
    setDefault: id => ipcRenderer.invoke('sabbole:payments:set-default', id),
    delete: id => ipcRenderer.invoke('sabbole:payments:delete', id)
});
contextBridge.exposeInMainWorld('sabboleSettings', {
    get: () => ipcRenderer.invoke('sabbole:settings:get'),
    save: data => ipcRenderer.invoke('sabbole:settings:save', data),
    reset: () => ipcRenderer.invoke('sabbole:settings:reset'),
    backup: () => ipcRenderer.invoke('sabbole:settings:backup'),
    restore: () => ipcRenderer.invoke('sabbole:settings:restore'),

    getAutoStart: () => ipcRenderer.invoke('sabbole:autostart:get'),
    setAutoStart: enabled => ipcRenderer.invoke('sabbole:autostart:set', enabled)
});
contextBridge.exposeInMainWorld('sabboleTheme', {
    get: () => ipcRenderer.invoke('sabbole:settings:get'),

    onChanged: (callback) => {
        ipcRenderer.on('sabbole:theme-changed', (_event, theme) => {
            callback(theme);
        });
    }
});
// =======================================
// SABBOLE LOGIN & LICENSE API
// =======================================

contextBridge.exposeInMainWorld('sabboleAuth', {

    getState: () =>
        ipcRenderer.invoke('sabbole:auth:get-state'),
    getDashboardLicense: () =>
        ipcRenderer.invoke('sabbole:dashboard:get-license'),
    login: (credentials) =>
        ipcRenderer.invoke('sabbole:auth:login', credentials),

    activate: (data) =>
        ipcRenderer.invoke('sabbole:auth:activate', data),

    adminSignOut: () =>
        ipcRenderer.invoke('sabbole:auth:admin-signout')

});