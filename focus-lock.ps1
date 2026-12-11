param(
    [Parameter(Mandatory = $true)]
    [string]$WindowHandle,

    [Parameter(Mandatory = $true)]
    [int]$ParentPid
)

$ErrorActionPreference = 'Stop'

$source = @'
using System;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Threading;

public static class SabboleNativeFocusLock
{
    private const int WH_MOUSE_LL = 14;
    private const int WM_LBUTTONDOWN = 0x0201;
    private const int WM_LBUTTONUP = 0x0202;
    private const int WM_RBUTTONDOWN = 0x0204;
    private const int WM_RBUTTONUP = 0x0205;
    private const int WM_MBUTTONDOWN = 0x0207;
    private const int WM_MBUTTONUP = 0x0208;
    private const int WM_XBUTTONDOWN = 0x020B;
    private const int WM_XBUTTONUP = 0x020C;
    private const int WM_HOTKEY = 0x0312;
    private const uint WM_QUIT = 0x0012;

    private const uint MOD_ALT = 0x0001;
    private const uint MOD_CONTROL = 0x0002;
    private const uint MOD_NOREPEAT = 0x4000;
    private const uint VK_F = 0x46;
    private const int HOTKEY_ID = 0x5311;
    private const uint GA_ROOT = 2;
    private const uint PM_NOREMOVE = 0x0000;
    private const int SW_RESTORE = 9;

    [StructLayout(LayoutKind.Sequential)]
    private struct POINT
    {
        public int x;
        public int y;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct MSLLHOOKSTRUCT
    {
        public POINT pt;
        public uint mouseData;
        public uint flags;
        public uint time;
        public IntPtr dwExtraInfo;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct MSG
    {
        public IntPtr hwnd;
        public uint message;
        public UIntPtr wParam;
        public IntPtr lParam;
        public uint time;
        public POINT pt;
    }

    private delegate IntPtr LowLevelMouseProc(int nCode, IntPtr wParam, IntPtr lParam);
    private static LowLevelMouseProc _hookCallback = HookCallback;
    private static IntPtr _hook = IntPtr.Zero;
    private static IntPtr _targetWindow = IntPtr.Zero;
    private static bool _enabled = true;
    private static uint _threadId;
    private static int _parentPid;
    private static Timer _parentWatch;

    [DllImport("user32.dll", SetLastError = true)]
    private static extern IntPtr SetWindowsHookEx(int idHook, LowLevelMouseProc callback, IntPtr moduleHandle, uint threadId);

    [DllImport("user32.dll", SetLastError = true)]
    private static extern bool UnhookWindowsHookEx(IntPtr hook);

    [DllImport("user32.dll")]
    private static extern IntPtr CallNextHookEx(IntPtr hook, int nCode, IntPtr wParam, IntPtr lParam);

    [DllImport("user32.dll")]
    private static extern IntPtr WindowFromPoint(POINT point);

    [DllImport("user32.dll")]
    private static extern IntPtr GetAncestor(IntPtr window, uint flags);

    [DllImport("user32.dll")]
    private static extern bool IsWindow(IntPtr window);

    [DllImport("user32.dll")]
    private static extern bool ShowWindow(IntPtr window, int command);

    [DllImport("user32.dll")]
    private static extern bool BringWindowToTop(IntPtr window);

    [DllImport("user32.dll")]
    private static extern bool SetForegroundWindow(IntPtr window);

    [DllImport("user32.dll", SetLastError = true)]
    private static extern bool RegisterHotKey(IntPtr window, int id, uint modifiers, uint virtualKey);

    [DllImport("user32.dll")]
    private static extern bool UnregisterHotKey(IntPtr window, int id);

    [DllImport("user32.dll", SetLastError = true)]
    private static extern int GetMessage(out MSG message, IntPtr window, uint minFilter, uint maxFilter);

    [DllImport("user32.dll")]
    private static extern bool TranslateMessage(ref MSG message);

    [DllImport("user32.dll")]
    private static extern IntPtr DispatchMessage(ref MSG message);

    [DllImport("user32.dll")]
    private static extern bool PeekMessage(out MSG message, IntPtr window, uint minFilter, uint maxFilter, uint removeMessage);

    [DllImport("user32.dll", SetLastError = true)]
    private static extern bool PostThreadMessage(uint threadId, uint message, UIntPtr wParam, IntPtr lParam);

    [DllImport("kernel32.dll", CharSet = CharSet.Auto)]
    private static extern IntPtr GetModuleHandle(string moduleName);

    [DllImport("kernel32.dll")]
    private static extern uint GetCurrentThreadId();

    private static void ActivateTargetWindow()
    {
        if (!IsWindow(_targetWindow)) return;

        ShowWindow(_targetWindow, SW_RESTORE);
        BringWindowToTop(_targetWindow);
        SetForegroundWindow(_targetWindow);
    }

    private static bool IsMouseButtonMessage(int message)
    {
        return message == WM_LBUTTONDOWN ||
               message == WM_LBUTTONUP ||
               message == WM_RBUTTONDOWN ||
               message == WM_RBUTTONUP ||
               message == WM_MBUTTONDOWN ||
               message == WM_MBUTTONUP ||
               message == WM_XBUTTONDOWN ||
               message == WM_XBUTTONUP;
    }

    private static IntPtr HookCallback(int nCode, IntPtr wParam, IntPtr lParam)
    {
        if (nCode >= 0 && _enabled && IsMouseButtonMessage(wParam.ToInt32()))
        {
            MSLLHOOKSTRUCT mouse = (MSLLHOOKSTRUCT)Marshal.PtrToStructure(
                lParam,
                typeof(MSLLHOOKSTRUCT)
            );

            IntPtr clickedWindow = WindowFromPoint(mouse.pt);
            IntPtr clickedRoot = clickedWindow == IntPtr.Zero
                ? IntPtr.Zero
                : GetAncestor(clickedWindow, GA_ROOT);
            IntPtr targetRoot = GetAncestor(_targetWindow, GA_ROOT);

            if (clickedRoot != targetRoot)
            {
                // Block the outside click before it can activate another window.
                return (IntPtr)1;
            }
        }

        return CallNextHookEx(_hook, nCode, wParam, lParam);
    }

    private static void CheckParentProcess(object state)
    {
        try
        {
            using (Process parent = Process.GetProcessById(_parentPid))
            {
                if (!parent.HasExited) return;
            }
        }
        catch
        {
            // Parent app has exited; release the global hook.
        }

        PostThreadMessage(_threadId, WM_QUIT, UIntPtr.Zero, IntPtr.Zero);
    }

    public static void Run(long targetHandle, int parentPid)
    {
        _targetWindow = new IntPtr(targetHandle);
        _parentPid = parentPid;
        _threadId = GetCurrentThreadId();

        if (!IsWindow(_targetWindow))
        {
            throw new InvalidOperationException("SABBOLE target window handle is invalid.");
        }

        MSG ignored;
        PeekMessage(out ignored, IntPtr.Zero, 0, 0, PM_NOREMOVE);

        if (!RegisterHotKey(
            IntPtr.Zero,
            HOTKEY_ID,
            MOD_CONTROL | MOD_ALT | MOD_NOREPEAT,
            VK_F
        ))
        {
            throw new InvalidOperationException(
                "Could not register Ctrl+Alt+F. The shortcut may already be in use. Win32 error: " +
                Marshal.GetLastWin32Error()
            );
        }

        string moduleName = Process.GetCurrentProcess().MainModule.ModuleName;
        IntPtr moduleHandle = GetModuleHandle(moduleName);

        _hook = SetWindowsHookEx(WH_MOUSE_LL, _hookCallback, moduleHandle, 0);

        if (_hook == IntPtr.Zero)
        {
            int error = Marshal.GetLastWin32Error();
            UnregisterHotKey(IntPtr.Zero, HOTKEY_ID);
            throw new InvalidOperationException(
                "Could not install the Windows mouse hook. Win32 error: " + error
            );
        }

        _parentWatch = new Timer(CheckParentProcess, null, 1000, 1000);

        try
        {
            MSG message;
            int result;

            while ((result = GetMessage(out message, IntPtr.Zero, 0, 0)) > 0)
            {
                if (message.message == WM_HOTKEY && message.wParam.ToUInt64() == (ulong)HOTKEY_ID)
                {
                    _enabled = !_enabled;

                    // Turning the lock back ON should reactivate SABBOLE.
                    if (_enabled)
                    {
                        ActivateTargetWindow();
                    }
                }

                TranslateMessage(ref message);
                DispatchMessage(ref message);
            }
        }
        finally
        {
            if (_parentWatch != null)
            {
                _parentWatch.Dispose();
                _parentWatch = null;
            }

            if (_hook != IntPtr.Zero)
            {
                UnhookWindowsHookEx(_hook);
                _hook = IntPtr.Zero;
            }

            UnregisterHotKey(IntPtr.Zero, HOTKEY_ID);
        }
    }
}
'@

Add-Type -TypeDefinition $source -Language CSharp -ErrorAction Stop
[SabboleNativeFocusLock]::Run([long]$WindowHandle, $ParentPid)
