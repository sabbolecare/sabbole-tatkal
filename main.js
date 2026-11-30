const { app, BrowserWindow, ipcMain, safeStorage, dialog, Tray, Menu } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { autoUpdater } = require('electron-updater');
let mainWindow;
let tray = null;
let isQuitting = false;
let idWindow;
let ticketWindow;
let ticketListWindow;
let ticketBookingWindow = null;
const ticketBookingWindows = new Map();
let irctcBookingWindow = null;
const irctcBookingWindows = new Map();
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
        width: 420,
        height: 330,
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
function openTicketBookingWindow(ticketId) {

    // Check whether this ticket already has a window
    const existingWindow = ticketBookingWindows.get(ticketId);

    if (existingWindow && !existingWindow.isDestroyed()) {
        existingWindow.focus();
        return;
    }
const { screen } = require('electron');

const workArea = screen.getPrimaryDisplay().workArea;
const pairIndex = ticketBookingWindows.size;

const pairX = workArea.x;
const pairY = workArea.y + (pairIndex * 325);
    const newWindow = createWindow({
        width: 350,
        height: 325,
        minWidth: 350,
        maxWidth: 350,
        minHeight: 325,
        maxHeight: 325,
        title: 'SABBOLE Pair',
        frame: false,
        resizable: false,
        autoHideMenuBar: true,
        x: pairX,
        y: pairY
    }, 'ticket-booking.html');

    ticketBookingWindows.set(ticketId, newWindow);

    newWindow.on('closed', () => {
        ticketBookingWindows.delete(ticketId);
    });

    newWindow.webContents.on('did-finish-load', () => {
        newWindow.webContents.send(
            'sabbole:ticket-booking:load',
            ticketId
        );
    });
}
async function openIrctcBookingWindow(ticketId, proxyProfileId) {

    const existingWindow = irctcBookingWindows.get(ticketId);

    if (existingWindow && !existingWindow.isDestroyed()) {
        existingWindow.focus();
        return;
    }

    const tickets = readTickets();
    const ticket = tickets.find(t => t.id === ticketId);

    if (!ticket) {
        throw new Error('Ticket not found.');
    }

    const selectedProxyId = proxyProfileId || ticket.proxyProfileId || '';
    let proxy = null;

    if (selectedProxyId) {
        const proxies = readProxies();
        proxy = proxies.find(p => p.id === selectedProxyId);

        if (!proxy) {
            throw new Error('Selected proxy profile not found.');
        }
    }

    let proxyUsername = '';
    let proxyPassword = '';

    if (proxy) {
        proxyUsername = proxy.usernameEncrypted
            ? decryptSecret(proxy.usernameEncrypted)
            : '';

        proxyPassword = proxy.passwordEncrypted
            ? decryptSecret(proxy.passwordEncrypted)
            : '';
    }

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

    const partition = `persist:sabbole-irctc-${crypto.randomUUID()}`;
    const irctcSession = session.fromPartition(partition);

    if (proxyRules) {
        await irctcSession.setProxy({
            proxyRules: proxyRules
        });

        await irctcSession.closeAllConnections();
    }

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

    irctcBookingWindows.set(ticketId, newWindow);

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
        irctcBookingWindows.delete(ticketId);
    });

    await newWindow.loadURL('https://www.irctc.co.in/');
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
ipcMain.handle('sabbole:open-irctc-booking', async (_event, ticketId, proxyProfileId) => {
    if (typeof ticketId !== 'string' || !ticketId.trim()) {
        throw new Error('Invalid Ticket ID');
    }

    await openIrctcBookingWindow(ticketId, proxyProfileId);
    return true;
});
ipcMain.handle('sabbole:open-ticket-booking', (_event, ticketId) => {
    if (typeof ticketId !== 'string' || !ticketId.trim()) {
        throw new Error('Invalid Ticket ID');
    }

    openTicketBookingWindow(ticketId);
    return true;
});
ipcMain.handle('sabbole:open-proxy-manager', () => { openProxyWindow(); return true; });
ipcMain.handle('sabbole:open-payment-manager', () => { openPaymentWindow(); return true; });
ipcMain.handle('sabbole:open-settings', () => {
    openSettingsWindow();
    return true;
});

ipcMain.handle('sabbole:ids:list', () => readProfiles().map(publicProfile));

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
    if (!input || typeof input !== 'object') throw new Error('Invalid ticket data.');
    const required = ['trainNumber', 'fromStation', 'toStation', 'journeyDate', 'passengerName'];
    for (const field of required) {
        if (typeof input[field] !== 'string' || !input[field].trim()) {
            throw new Error('Please fill all required fields.');
        }
    }
    return {
        trainNumber: String(input.trainNumber).trim().slice(0, 12),
        trainName: String(input.trainName || '').trim().slice(0, 100),
        fromStation: String(input.fromStation).trim().slice(0, 80),
        toStation: String(input.toStation).trim().slice(0, 80),
        journeyDate: String(input.journeyDate).slice(0, 10),
        travelClass: String(input.travelClass || '').slice(0, 30),
        quota: String(input.quota || '').slice(0, 30),
        passengerName: String(input.passengerName).trim().slice(0, 100),
        passengerAge: String(input.passengerAge || '').slice(0, 3),
        passengerGender: String(input.passengerGender || '').slice(0, 20),
        irctcProfileId: String(input.irctcProfileId || '').slice(0, 80),
        proxyProfileId: String(input.proxyProfileId || '').slice(0, 80),
        notes: String(input.notes || '').trim().slice(0, 1000)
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

ipcMain.handle('sabbole:tickets:save', (_event, input) => {
    const ticketData = cleanTicket(input);
    const tickets = readTickets();
    const now = new Date().toISOString();
    const ticket = { id: crypto.randomUUID(), ...ticketData, createdAt: now, updatedAt: now };
    tickets.push(ticket);
    writeJson(ticketsFile(), tickets);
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
    const name = String(input.name || '').trim();
    const method = String(input.method || '').toUpperCase();
    const provider = String(input.provider || '').trim();
    const notes = String(input.notes || '').trim();
    if (!name) throw new Error('Please enter a profile name.');
    if (!['UPI', 'CARD', 'NETBANKING', 'WALLET'].includes(method)) throw new Error('Select a valid payment method.');
    return { name: name.slice(0, 60), method, provider: provider.slice(0, 80), notes: notes.slice(0, 500) };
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
