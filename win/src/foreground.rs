//! Whether another app is covering the screen, so the cat can step aside. A maximized window
//! counts, and so does a borderless window drawn edge to edge over its monitor (a game in
//! fullscreen). Our own windows, the desktop, the taskbar and the Start menu never count.
#[cfg(windows)]
mod imp {
    use windows::Win32::Foundation::RECT;
    use windows::Win32::Graphics::Gdi::{
        GetMonitorInfoW, MonitorFromWindow, MONITORINFO, MONITOR_DEFAULTTONEAREST,
    };
    use windows::Win32::System::Threading::GetCurrentProcessId;
    use windows::Win32::UI::WindowsAndMessaging::{
        GetClassNameW, GetForegroundWindow, GetWindowLongW, GetWindowRect, GetWindowThreadProcessId,
        IsIconic, IsZoomed, GWL_STYLE, WS_CAPTION,
    };

    /// Shell windows that cover the screen but are not "a program to hide behind".
    const SHELL: [&str; 6] = [
        "Progman",
        "WorkerW",
        "Shell_TrayWnd",
        "Shell_SecondaryTrayWnd",
        "Windows.UI.Core.CoreWindow",
        "MultitaskingViewFrame",
    ];

    pub fn blocking() -> bool {
        unsafe {
            let window = GetForegroundWindow();
            if window.0.is_null() {
                return false;
            }
            let mut pid = 0u32;
            GetWindowThreadProcessId(window, Some(&mut pid));
            if pid == GetCurrentProcessId() {
                return false;
            }
            let mut class = [0u16; 64];
            let len = GetClassNameW(window, &mut class).max(0) as usize;
            let class = String::from_utf16_lossy(&class[..len.min(class.len())]);
            if SHELL.iter().any(|name| class.eq_ignore_ascii_case(name)) {
                return false;
            }
            if IsIconic(window).as_bool() {
                return false;
            }
            // A maximized window is the common case: any maximizable app, and most games too.
            if IsZoomed(window).as_bool() {
                return true;
            }
            // Otherwise only a captionless window that covers its whole monitor counts, which is
            // what borderless-exclusive fullscreen draws.
            let mut rect = RECT::default();
            if GetWindowRect(window, &mut rect).is_err() {
                return false;
            }
            let monitor = MonitorFromWindow(window, MONITOR_DEFAULTTONEAREST);
            let mut info = MONITORINFO {
                cbSize: std::mem::size_of::<MONITORINFO>() as u32,
                ..Default::default()
            };
            if !GetMonitorInfoW(monitor, &mut info).as_bool() {
                return false;
            }
            let covers = rect.left <= info.rcMonitor.left
                && rect.top <= info.rcMonitor.top
                && rect.right >= info.rcMonitor.right
                && rect.bottom >= info.rcMonitor.bottom;
            covers && (GetWindowLongW(window, GWL_STYLE) & WS_CAPTION.0 as i32) == 0
        }
    }
}

#[cfg(not(windows))]
mod imp {
    pub fn blocking() -> bool {
        false
    }
}

/// True while a maximized or fullscreen window of another process has the foreground.
pub fn blocking() -> bool {
    imp::blocking()
}
