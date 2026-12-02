const { app, BrowserWindow, ipcMain, safeStorage, dialog, Tray, Menu, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { spawn } = require('child_process');
const { autoUpdater } = require('electron-updater');
let mainWindow;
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
const chromeBookingProcesses = new Map();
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
let updateWindow = null;
let updatePromptDismissedVersion = null;

const dataPath = (name) => path.join(app.getPath('userData'), name);
const idsFile = () => dataPath('irctc-ids.json');
const ticketsFile = () => dataPath('saved-tickets.json');
const proxiesFile = () => dataPath('proxy-profiles.json');
const paymentMethodsFile = () => dataPath('payment-methods.json');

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

    // जिन विंडो की position तय नहीं है, उन्हें center में खोलें
    if (options.x === undefined && options.y === undefined) {
        win.center();
    }

    win.loadFile(path.join(__dirname, file));
    return win;
}


function createMainWindow() {
    const { screen } = require('electron');

    const display = screen.getPrimaryDisplay();
    const workArea = display.workArea;

    // LOADING / SPLASH WINDOW
    const splashWindow = createWindow({
        width: 400,
        height: 300,
        resizable: false,
        minimizable: false,
        maximizable: false,
        frame: false,
        center: true,
        show: false,
        roundedCorners: true,
        backgroundColor: '#101722'
    }, 'splash.html');

    let mainReady = false;

    splashWindow.once('ready-to-show', () => {
        if (!mainReady && !splashWindow.isDestroyed()) {
            splashWindow.show();
        }
    });

    // MAIN DASHBOARD
    const windowWidth = 768;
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
        x: workArea.x + workArea.width - windowWidth,
        y: workArea.y + workArea.height - windowHeight,

        frame: false,
        show: false
    }, 'dashboard.html');

    // DASHBOARD READY - CLOSE LOADING WINDOW
    mainWindow.once('ready-to-show', () => {
        mainReady = true;

        if (!splashWindow.isDestroyed()) {
            splashWindow.close();
        }

        if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.show();
        }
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

    const trayMenu = Menu.buildFromTemplate([
        {
            label: 'Open SABBOLE',
            click: () => {
                if (mainWindow && !mainWindow.isDestroyed()) {
                    mainWindow.show();
                    mainWindow.focus();
                } else {
                    createMainWindow();
                }
            }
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

    tray.on('double-click', () => {
        if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.show();
            mainWindow.focus();
        } else {
            createMainWindow();
        }
    });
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
        width: 950, height: 680, minWidth: 680, minHeight: 520,
        title: 'SABBOLE Tatkal - Saved Tickets'
    }, 'ticket-list.html');
}
function notifyTicketsChanged() {
    if (ticketListWindow && !ticketListWindow.isDestroyed()) {
        ticketListWindow.webContents.send('sabbole:tickets:changed');
    }
}

function openTicketBookingWindow(ticketId, senderWebContents = null) {

    const { screen, BrowserWindow } = require('electron');
    const workArea = screen.getPrimaryDisplay().workArea;

    const windowWidth = 250;
    const windowHeight = 215;

    // इसी टिकट की सभी Pair Windows खोजें
    const ticketPairs = [...ticketBookingWindows.entries()]
        .filter(([_id, entry]) => entry.ticketId === ticketId);

    // Ticket List से खुलने वाली PAIR 1
    if (!senderWebContents) {

        // उसी टिकट की PAIR 1 पहले से खुली है तो सामने लाएँ
        const existingPair1 = ticketPairs.find(
            ([_id, entry]) => entry.pairNumber === 1
        );

        if (existingPair1) {
            const win = existingPair1[1].window;

            if (!win.isDestroyed()) {
                if (win.isMinimized()) win.restore();
                win.focus();
                return win;
            }
        }

        // दूसरे टिकट की PAIR 1 नीचे खुलेगी
        const openPair1Count = [...ticketBookingWindows.values()]
            .filter(entry =>
                entry.pairNumber === 1 &&
                !entry.window.isDestroyed()
            ).length;

        const pairX = workArea.x;
        const pairY = workArea.y + (openPair1Count * (windowHeight + 5));

        return createNewPairWindow(
            ticketId,
            1,
            pairX,
            pairY,
            windowWidth,
            windowHeight
        );
    }

    // Pair Window से आने वाले अनुरोध की पहचान
    const parentWindow = BrowserWindow.fromWebContents(senderWebContents);

    const parentEntry = [...ticketBookingWindows.values()].find(
        entry => entry.window === parentWindow
    );

    if (!parentEntry || parentEntry.ticketId !== ticketId) {
        return null;
    }

    // केवल PAIR 1 ही आगे की Pair Windows खोल सकती है
    if (parentEntry.pairNumber !== 1) {
        return null;
    }

    // एक टिकट के अधिकतम 5 Pair Windows
    const openPairCount = [...ticketBookingWindows.values()]
        .filter(entry =>
            entry.ticketId === ticketId &&
            entry.window &&
            !entry.window.isDestroyed()
        ).length;

    if (openPairCount >= 5) {
        return null;
    }

    // इसी टिकट का अगला Pair नंबर
    const nextPairNumber = Math.max(1, ...ticketPairs.map(([_id, entry]) => entry.pairNumber)) + 1;

    // हमेशा PAIR 1 के दाईं तरफ अगली Window
    const pair1Entry = ticketPairs.find(
        ([_id, entry]) => entry.pairNumber === 1
    );

    if (!pair1Entry || pair1Entry[1].window.isDestroyed()) {
        throw new Error('PAIR 1 window not found.');
    }

    const pair1Bounds = pair1Entry[1].window.getBounds();

    const pairX = pair1Bounds.x + ((nextPairNumber - 1) * (windowWidth + 5)); 
    const pairY = pair1Bounds.y;

    return createNewPairWindow(
        ticketId,
        nextPairNumber,
        pairX,
        pairY,
        windowWidth,
        windowHeight
    );
}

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
    newWindow.setAlwaysOnTop(true);

// सभी टिकटों के खुले Pair में इस्तेमाल हो रही IDs
const usedIrctcIds = new Set(
    [...ticketBookingWindows.values()]
        .filter(entry =>
            entry.window &&
            !entry.window.isDestroyed()
        )
        .map(entry => entry.selectedIrctcId)
        .filter(Boolean)
);

// उपलब्ध पहली ID अपने-आप चुनें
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
    selectedIrctcId: selectedIrctcId
});

    
    newWindow.on('close', (event) => {

        // PAIR 1 को तभी बंद होने दें जब बाकी सभी Pair बंद हों
        if (Number(pairNumber) === 1) {

            const otherPairsOpen = [...ticketBookingWindows.entries()]
                .some(([id, entry]) =>
                    id !== pairWindowId &&
                    entry.ticketId === ticketId &&
                    !entry.window.isDestroyed()
                );

            if (otherPairsOpen) {
                event.preventDefault();
                return;
            }
        }
    });

    newWindow.on('closed', () => {
        ticketBookingWindows.delete(pairWindowId);
    });


    newWindow.webContents.once('did-finish-load', () => {
        if (!newWindow.isDestroyed()) {
            newWindow.webContents.send(
                'sabbole:ticket-booking:load',
                {
                    ticketId: ticketId,
                    pairNumber: pairNumber,
                    selectedIrctcId: selectedIrctcId
                }
            );
        }
    });

    return newWindow;
}

async function openIrctcBookingWindow(ticketId, proxyProfileId, pairWindowId) {

    const pairEntry = ticketBookingWindows.get(pairWindowId);

    if (!pairEntry || !pairEntry.window || pairEntry.window.isDestroyed()) {
        throw new Error('Pair Window not found.');
    }

    // एक Pair में एक ही Booking Browser
    if (irctcBookingWindows.has(pairWindowId)) {
        const existingWindow = irctcBookingWindows.get(pairWindowId);

        if (!existingWindow.isDestroyed()) {
            existingWindow.focus();
            return;
        }

        irctcBookingWindows.delete(pairWindowId);
    }

    if (chromeBookingProcesses.has(pairWindowId)) {
        throw new Error('इस Pair का Chrome पहले से खुला है।');
    }

    const ticket = readTickets().find(t => t.id === ticketId);

    if (!ticket) {
        throw new Error('Ticket not found.');
    }

    // Dropdown में चुना गया Proxy ही इस्तेमाल होगा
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

    const { session } = require('electron');

    const safeTicketId = ticketId.replace(/[^a-zA-Z0-9_-]/g, '_');

    // हर Pair का स्थायी Login Session
    const partition =
        `persist:sabbole-irctc-${safeTicketId}-pair-${pairEntry.pairNumber}`;

    const irctcSession = session.fromPartition(partition);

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

    const newWindow = new BrowserWindow({
        width: 400,
        height: 500,
        minWidth: 300,
        minHeight: 400,
        show: false,
        title: 'SABBOLE - IRCTC Booking',
        autoHideMenuBar: true,
        webPreferences: {
            session: irctcSession,
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: true
        }
    });

    irctcBookingWindows.set(pairWindowId, newWindow);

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
        await newWindow.loadURL('https://www.irctc.co.in/');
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
        width: 900, height: 700, minWidth: 680, minHeight: 560,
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
ipcMain.handle('sabbole:open-id-manager', () => { openIdWindow(); return true; });
ipcMain.handle('sabbole:open-new-ticket', (_event, ticketId) => { openNewTicketWindow(typeof ticketId === 'string' ? ticketId : null); return true; });
ipcMain.handle('sabbole:open-ticket-list', () => { openTicketListWindow(); return true; });
ipcMain.handle(
    'sabbole:open-irctc-booking',
    async (event, ticketId, proxyProfileId) => {

        if (typeof ticketId !== 'string' || !ticketId.trim()) {
            throw new Error('Invalid Ticket ID');
        }

        // पता लगाओ कि कौन-सा Pair Browser खोल रहा है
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

        await openIrctcBookingWindow(
            ticketId,
            proxyProfileId,
            pairWindowId
        );

        return true;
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

    // PAIR 1 के अलावा बाकी Pair सामान्य रूप से बंद होंगे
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

ipcMain.handle('sabbole:open-proxy-manager', () => { openProxyWindow(); return true; });
ipcMain.handle('sabbole:open-payment-manager', () => { openPaymentWindow(); return true; });
ipcMain.handle('sabbole:open-settings', () => {
    openSettingsWindow();
    return true;
});

ipcMain.handle('sabbole:ids:list', () => readProfiles().map(publicProfile));
// ===============================
// PAIR IRCTC ID SELECTION
// ===============================

ipcMain.handle('sabbole:pair:set-id-selection', (event, selectedId) => {

    // पता करें कि अनुरोध किस Pair Window से आया है
    const currentEntry = [...ticketBookingWindows.values()].find(entry =>
        entry.window &&
        !entry.window.isDestroyed() &&
        entry.window.webContents === event.sender
    );

    if (!currentEntry) {
        return false;
    }

    // खाली ID चुनने की अनुमति
    if (selectedId === '') {
        currentEntry.selectedIrctcId = '';
        return true;
    }

    // जाँचें कि चुनी हुई ID वास्तव में मौजूद है
    const profileExists = readProfiles().some(profile =>
        profile.id === selectedId
    );

    if (!profileExists) {
        return false;
    }

    // उसी टिकट के दूसरे Pair में यह ID इस्तेमाल तो नहीं हो रही
    const alreadyUsed = [...ticketBookingWindows.values()].some(entry =>
        entry !== currentEntry &&
        entry.window &&
        !entry.window.isDestroyed() &&
        entry.selectedIrctcId === selectedId
    );

    if (alreadyUsed) {
        return false;
    }

    // ID सुरक्षित रूप से इस Pair को दे दें
    currentEntry.selectedIrctcId = selectedId;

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

ipcMain.handle('sabbole:tickets:list', () => {
    return readTickets().sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)));
});

ipcMain.handle('sabbole:tickets:get', (_event, id) => {
    const ticket = readTickets().find(item => item.id === id);
    if (!ticket) throw new Error('Ticket not found.');
    return ticket;
});

ipcMain.handle('sabbole:open-chrome-booking', async (event, ticketId, proxyProfileId) => {
    if (typeof ticketId !== 'string' || !ticketId.trim()) {
        throw new Error('Invalid Ticket ID');
    }

    const ticket = readTickets().find(item => item.id === ticketId);

    if (!ticket) {
        throw new Error('Ticket not found.');
    }

    // पता लगाओ कि रिक्वेस्ट किस Pair Window से आई है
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

    // अगर SABBOLE Browser खुला है तो Chrome नहीं खुलेगा
    if (irctcBookingWindows.has(pairWindowId)) {
        throw new Error('इस Pair का SABBOLE Browser पहले से खुला है।');
    }

    if (chromeBookingProcesses.has(pairWindowId)) {
        throw new Error('इस Pair का Chrome पहले से खुला है।');
    }

    // हर Ticket और Pair का अपना स्थायी Chrome Profile
    const safeTicketId = ticketId.replace(/[^a-zA-Z0-9_-]/g, '_');

    const profilePath = path.join(
        app.getPath('userData'),
        'chrome-profiles',
        `${safeTicketId}-pair-${pairNumber}`
    );

    fs.mkdirSync(profilePath, { recursive: true });

    const chromePath =
        'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

    if (!fs.existsSync(chromePath)) {
        throw new Error('Google Chrome not found.');
    }

    // Selected Proxy के लिए Local Proxy तैयार करो
    const localProxy = await createChromeLocalProxy(proxyProfileId);

    const args = [
        `--user-data-dir=${profilePath}`,
        '--no-first-run',
        '--no-default-browser-check',
        // '--new-window',
        '--headless=new',
        'https://www.irctc.co.in/'
    ];
    if (localProxy.proxyUrl) {
        args.unshift(`--proxy-server=${localProxy.proxyUrl}`);
    } else {
        args.unshift('--no-proxy-server');
    }

    let child;

    try {
        child = spawn(chromePath, args, {
            windowsHide: false,
            stdio: 'ignore'
        });

        const processInfo = {
            process: child,
            closeProxy: localProxy.close
        };

        chromeBookingProcesses.set(pairWindowId, processInfo);

        child.on('exit', async () => {
            chromeBookingProcesses.delete(pairWindowId);

            try {
                await localProxy.close();
            } catch (error) {
                console.error('Proxy close error:', error);
            }

            const owner = ticketBookingWindows.get(pairWindowId);

            if (owner?.window && !owner.window.isDestroyed()) {
                owner.window.webContents.send(
                    'sabbole:booking-window:closed'
                );
            }
        });

        child.on('error', async error => {
            console.error('Chrome launch error:', error);

            chromeBookingProcesses.delete(pairWindowId);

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

        return true;

    } catch (error) {
        chromeBookingProcesses.delete(pairWindowId);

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

    // पहले से सेव IP चेक करो
    const duplicate = profiles.some(profile =>
        String(profile.host).trim().toLowerCase() ===
        clean.host.trim().toLowerCase()
    );

    if (duplicate) {
        throw new Error('This IP is already saved!');
    }

    // Save से पहले Proxy टेस्ट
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

    // नया Username/Password न दिया हो तो पुराना इस्तेमाल होगा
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

    // Update से पहले Proxy टेस्ट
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

    profile.lastStatus = result.ok ? 'Working' : 'Failed';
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
        version: app.getVersion()
    };
}

function saveAppSettings(input) {
    const current = readJson(settingsFile(), {});
    const theme = input && input.theme === 'light' ? 'light' : 'dark';

    const next = {
        ...current,
        theme,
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
let installAfterDownload = false;

// सभी खुली Windows को Update की जानकारी भेजना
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

// नया Update Popup

function openUpdatePrompt(info) {
    if (updateWindow && !updateWindow.isDestroyed()) {
        updateWindow.focus();
        return;
    }

    if (updatePromptDismissedVersion === info.version) {
        return;
    }

    const { screen } = require('electron');
    const workArea = screen.getPrimaryDisplay().workArea;

    const popupWidth = 450;
    const popupHeight = 500;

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
        backgroundColor: '#101722',
        show: false,

        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: true
        }
    });

    const currentUpdateWindow = updateWindow;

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


// Update उपलब्ध है
autoUpdater.on('update-available', (info) => {
    sendUpdateStatus('available', {
        version: info.version
    });

    if (showPromptOnAvailable) {
        openUpdatePrompt(info);
    }

    showPromptOnAvailable = false;
});

// कोई नया Update नहीं है
autoUpdater.on('update-not-available', (info) => {
    showPromptOnAvailable = false;

    sendUpdateStatus('not-available', {
        version: info.version
    });
});

// Download Progress
autoUpdater.on('download-progress', (progress) => {
    sendUpdateStatus('progress', {
        percent: Math.round(progress.percent)
    });
});

// Update Download पूरा हुआ
autoUpdater.on('update-downloaded', (info) => {
    sendUpdateStatus('downloaded', {
        version: info.version
    });

    if (installAfterDownload) {
        installAfterDownload = false;

        setImmediate(() => {
            autoUpdater.quitAndInstall();
        });
    }
});

// Update Error
autoUpdater.on('error', (error) => {
    showPromptOnAvailable = false;
    installAfterDownload = false;

    sendUpdateStatus('error', {
        message: error.message
    });
});

// Update Check
ipcMain.handle('sabbole:update:check', async () => {
    if (!app.isPackaged) {
        throw new Error(
            'Auto Update केवल installed application में काम करेगा।'
        );
    }

    showPromptOnAvailable = false;

    return await autoUpdater.checkForUpdates();
});

// पुराना Download API
ipcMain.handle('sabbole:update:download', async () => {
    if (!app.isPackaged) {
        throw new Error('पहले SABBOLE का installed version चलाएँ।');
    }

    return await autoUpdater.downloadUpdate();
});

// नया Download + Automatic Install API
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

// पुराना Install API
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
app.whenReady().then(() => {
    createTray();
    createMainWindow();

    // App खुलने के बाद अपने आप Update Check
    if (app.isPackaged) {
        setTimeout(async () => {
            try {
                showPromptOnAvailable = true;
                await autoUpdater.checkForUpdates();
            } catch (error) {
                showPromptOnAvailable = false;
                console.error('Startup update check failed:', error);
            }
        }, 1000);
    }

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createMainWindow();
        }
    });
});


app.on('window-all-closed', () => {
    // if (process.platform !== 'darwin') app.quit();
});
