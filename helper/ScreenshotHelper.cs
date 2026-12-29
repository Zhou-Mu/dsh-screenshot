using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Drawing.Text;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Windows.Forms;

namespace DshScreenshot
{
    internal sealed class Options
    {
        public string OutPath;
        public string ResultPath;
        public string CancelFile;
        public string Lang = "zh";
        public string TestRegion;
        public int TestDelayMs = 160;
        public bool HideDsh = true;
        public int ParentPid;
        public int TimeoutSeconds = 600;
        public string SelfTestDir;
        public string Hotkey;
        public string HotkeyDir;
        public string LangFile;
        public string StopFile;
        public string HeartbeatFile;
        public string HotkeyStatusFile;
        public int TestHotkeyMs;

        public static Options Parse(string[] args)
        {
            Options o = new Options();
            for (int i = 0; i < args.Length; i++)
            {
                string a = args[i];
                if (a == "--out" && i + 1 < args.Length) o.OutPath = args[++i];
                else if (a == "--result" && i + 1 < args.Length) o.ResultPath = args[++i];
                else if (a == "--cancel-file" && i + 1 < args.Length) o.CancelFile = args[++i];
                else if (a == "--lang" && i + 1 < args.Length) o.Lang = args[++i] == "en" ? "en" : "zh";
                else if (a == "--test-region" && i + 1 < args.Length) o.TestRegion = args[++i];
                else if (a == "--test-delay" && i + 1 < args.Length) o.TestDelayMs = Math.Max(10, Int32.Parse(args[++i]));
                else if (a == "--no-hide") o.HideDsh = false;
                else if (a == "--parent-pid" && i + 1 < args.Length) o.ParentPid = Int32.Parse(args[++i]);
                else if (a == "--timeout" && i + 1 < args.Length) o.TimeoutSeconds = Math.Max(5, Int32.Parse(args[++i]));
                else if (a == "--self-test" && i + 1 < args.Length) o.SelfTestDir = args[++i];
                else if (a == "--hotkey" && i + 1 < args.Length) o.Hotkey = args[++i];
                else if (a == "--hotkey-dir" && i + 1 < args.Length) o.HotkeyDir = args[++i];
                else if (a == "--lang-file" && i + 1 < args.Length) o.LangFile = args[++i];
                else if (a == "--stop-file" && i + 1 < args.Length) o.StopFile = args[++i];
                else if (a == "--heartbeat-file" && i + 1 < args.Length) o.HeartbeatFile = args[++i];
                else if (a == "--hotkey-status-file" && i + 1 < args.Length) o.HotkeyStatusFile = args[++i];
                else if (a == "--test-hotkey-ms" && i + 1 < args.Length) o.TestHotkeyMs = Math.Max(50, Int32.Parse(args[++i]));
            }
            return o;
        }
    }

    internal sealed class CaptureResult
    {
        public bool Ok;
        public bool Cancelled;
        public string Error;
        public string Mode;
        public int Width;
        public int Height;
        public string WindowTitle;
        public int HiddenWindows;
        public int CandidateWindows;
        public int HideErrorCode;
    }

    internal sealed class WindowInfo
    {
        public IntPtr Handle;
        public string Title;
        public Rectangle Bounds;
    }

    internal static class L10n
    {
        public static string Lang = "zh";
        public static string T(string zh, string en)
        {
            return Lang == "en" ? en : zh;
        }
    }

    internal static class Native
    {
        public delegate bool EnumWindowsProc(IntPtr hwnd, IntPtr lParam);

        [StructLayout(LayoutKind.Sequential)]
        public struct RECT
        {
            public int Left, Top, Right, Bottom;
        }

        [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
        public struct PROCESSENTRY32
        {
            public uint dwSize;
            public uint cntUsage;
            public uint th32ProcessID;
            public IntPtr th32DefaultHeapID;
            public uint th32ModuleID;
            public uint cntThreads;
            public uint th32ParentProcessID;
            public int pcPriClassBase;
            public uint dwFlags;
            [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 260)]
            public string szExeFile;
        }

        [DllImport("user32.dll", SetLastError = true)]
        public static extern bool SetProcessDpiAwarenessContext(IntPtr value);

        [DllImport("user32.dll")]
        public static extern bool SetProcessDPIAware();

        [DllImport("shcore.dll")]
        public static extern int SetProcessDpiAwareness(int value);

        [DllImport("user32.dll")]
        public static extern bool EnumWindows(EnumWindowsProc callback, IntPtr lParam);

        [DllImport("user32.dll")]
        public static extern bool IsWindowVisible(IntPtr hwnd);

        [DllImport("user32.dll")]
        public static extern bool IsIconic(IntPtr hwnd);

        [DllImport("user32.dll", CharSet = CharSet.Unicode)]
        public static extern int GetWindowText(IntPtr hwnd, StringBuilder text, int maxCount);

        [DllImport("user32.dll", CharSet = CharSet.Unicode)]
        public static extern int GetWindowTextLength(IntPtr hwnd);

        [DllImport("user32.dll", CharSet = CharSet.Unicode)]
        public static extern int GetClassName(IntPtr hwnd, StringBuilder name, int maxCount);

        [DllImport("user32.dll")]
        public static extern uint GetWindowThreadProcessId(IntPtr hwnd, out uint pid);

        [DllImport("user32.dll")]
        public static extern bool GetWindowRect(IntPtr hwnd, out RECT rect);

        [DllImport("dwmapi.dll")]
        public static extern int DwmGetWindowAttribute(IntPtr hwnd, int attribute, out RECT value, int size);

        [DllImport("dwmapi.dll")]
        public static extern int DwmGetWindowAttribute(IntPtr hwnd, int attribute, out int value, int size);

        [DllImport("dwmapi.dll")]
        public static extern int DwmFlush();

        [DllImport("user32.dll")]
        public static extern int GetWindowLong(IntPtr hwnd, int index);

        [DllImport("user32.dll")]
        public static extern bool PrintWindow(IntPtr hwnd, IntPtr hdc, uint flags);

        [DllImport("user32.dll", SetLastError = true)]
        public static extern bool ShowWindow(IntPtr hwnd, int command);

        [DllImport("user32.dll")]
        public static extern bool SetForegroundWindow(IntPtr hwnd);

        [DllImport("user32.dll", SetLastError = true)]
        public static extern bool RegisterHotKey(IntPtr hwnd, int id, uint modifiers, uint virtualKey);

        [DllImport("user32.dll", SetLastError = true)]
        public static extern bool UnregisterHotKey(IntPtr hwnd, int id);

        [DllImport("user32.dll")]
        public static extern IntPtr GetForegroundWindow();

        [DllImport("user32.dll")]
        public static extern uint GetWindowThreadProcessId(IntPtr hwnd, IntPtr processId);

        [DllImport("kernel32.dll")]
        public static extern uint GetCurrentThreadId();

        [DllImport("user32.dll")]
        public static extern bool AttachThreadInput(uint idAttach, uint idAttachTo, bool attach);

        [DllImport("user32.dll")]
        public static extern IntPtr SetFocus(IntPtr hwnd);

        [DllImport("user32.dll")]
        public static extern bool BringWindowToTop(IntPtr hwnd);

        [DllImport("kernel32.dll")]
        public static extern IntPtr CreateToolhelp32Snapshot(uint flags, uint pid);

        [DllImport("kernel32.dll", CharSet = CharSet.Unicode)]
        public static extern bool Process32First(IntPtr snapshot, ref PROCESSENTRY32 entry);

        [DllImport("kernel32.dll", CharSet = CharSet.Unicode)]
        public static extern bool Process32Next(IntPtr snapshot, ref PROCESSENTRY32 entry);

        [DllImport("kernel32.dll")]
        public static extern bool CloseHandle(IntPtr handle);

        public const int SW_MINIMIZE = 6;
        public const int SW_SHOW = 5;
        public const int SW_RESTORE = 9;
        public const int GWL_EXSTYLE = -20;
        public const int WS_EX_TOOLWINDOW = 0x80;
        public const uint PW_RENDERFULLCONTENT = 2;
        public const uint MOD_ALT = 0x0001;
        public const uint MOD_CONTROL = 0x0002;
        public const uint MOD_SHIFT = 0x0004;
        public const uint MOD_WIN = 0x0008;
        public const uint MOD_NOREPEAT = 0x4000;
    }

    internal static class CaptureEngine
    {
        public static readonly Color Accent = Color.FromArgb(47, 128, 255);
        private static readonly HashSet<string> ShellClasses = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            "Progman", "WorkerW", "Shell_TrayWnd", "Shell_SecondaryTrayWnd",
            "Windows.UI.Core.CoreWindow", "ForegroundStaging", "MultitaskingViewFrame"
        };

        public static void EnableDpiAwareness()
        {
            try
            {
                if (Native.SetProcessDpiAwarenessContext(new IntPtr(-4))) return;
            }
            catch { }
            try
            {
                Native.SetProcessDPIAware();
            }
            catch
            {
                try { Native.SetProcessDpiAwareness(2); } catch { }
            }
        }

        public static string GetClassName(IntPtr hwnd)
        {
            StringBuilder sb = new StringBuilder(256);
            Native.GetClassName(hwnd, sb, sb.Capacity);
            return sb.ToString();
        }

        public static string GetTitle(IntPtr hwnd)
        {
            StringBuilder sb = new StringBuilder(512);
            Native.GetWindowText(hwnd, sb, sb.Capacity);
            return sb.ToString();
        }

        public static bool IsCloaked(IntPtr hwnd)
        {
            try
            {
                int cloaked;
                if (Native.DwmGetWindowAttribute(hwnd, 14, out cloaked, sizeof(int)) == 0) return cloaked != 0;
            }
            catch { }
            return false;
        }

        public static Rectangle GetWindowRect(IntPtr hwnd)
        {
            Native.RECT r;
            if (!Native.GetWindowRect(hwnd, out r)) return Rectangle.Empty;
            return Rectangle.FromLTRB(r.Left, r.Top, r.Right, r.Bottom);
        }

        public static Rectangle GetVisualBounds(IntPtr hwnd)
        {
            try
            {
                Native.RECT r;
                if (Native.DwmGetWindowAttribute(hwnd, 9, out r, Marshal.SizeOf(typeof(Native.RECT))) == 0)
                {
                    Rectangle bounds = Rectangle.FromLTRB(r.Left, r.Top, r.Right, r.Bottom);
                    if (bounds.Width > 0 && bounds.Height > 0) return bounds;
                }
            }
            catch { }
            return GetWindowRect(hwnd);
        }

        public static List<WindowInfo> ListTargetWindows(IntPtr excludeHandle)
        {
            List<WindowInfo> result = new List<WindowInfo>();
            Rectangle virtualScreen = new Rectangle(0, 0, 1, 1);
            try { virtualScreen = SystemInformation.VirtualScreen; } catch { }
            uint selfPid = (uint)Process.GetCurrentProcess().Id;
            Native.EnumWindows(delegate(IntPtr hwnd, IntPtr lParam)
            {
                try
                {
                    if (hwnd == excludeHandle || !Native.IsWindowVisible(hwnd) || Native.IsIconic(hwnd)) return true;
                    if (IsCloaked(hwnd)) return true;
                    uint pid;
                    Native.GetWindowThreadProcessId(hwnd, out pid);
                    if (pid == selfPid) return true;
                    string cls = GetClassName(hwnd);
                    if (ShellClasses.Contains(cls)) return true;
                    if (Native.GetWindowTextLength(hwnd) <= 0) return true;
                    Rectangle bounds = GetVisualBounds(hwnd);
                    if (bounds.Width < 32 || bounds.Height < 32) return true;
                    if (!bounds.IntersectsWith(virtualScreen)) return true;
                    string title = GetTitle(hwnd).Trim();
                    if (title.Length == 0) return true;
                    if (title.Length > 72) title = title.Substring(0, 71) + "…";
                    WindowInfo info = new WindowInfo();
                    info.Handle = hwnd;
                    info.Title = title;
                    info.Bounds = bounds;
                    result.Add(info);
                }
                catch { }
                return true;
            }, IntPtr.Zero);
            return result;
        }

        public static WindowInfo HitTest(Point pointInClient, Rectangle virtualScreen, List<WindowInfo> windows)
        {
            Point screenPoint = new Point(pointInClient.X + virtualScreen.Left, pointInClient.Y + virtualScreen.Top);
            for (int i = 0; i < windows.Count; i++)
            {
                if (windows[i].Bounds.Contains(screenPoint)) return windows[i];
            }
            return null;
        }

        public static Bitmap CaptureDesktop()
        {
            Rectangle bounds = SystemInformation.VirtualScreen;
            if (bounds.Width <= 0 || bounds.Height <= 0) throw new InvalidOperationException(L10n.T("无法读取显示器范围。", "Could not read the display bounds."));
            Bitmap bitmap = new Bitmap(bounds.Width, bounds.Height, PixelFormat.Format32bppRgb);
            try
            {
                using (Graphics g = Graphics.FromImage(bitmap))
                {
                    g.CopyFromScreen(bounds.Left, bounds.Top, 0, 0, bounds.Size, CopyPixelOperation.SourceCopy);
                }
                return bitmap;
            }
            catch
            {
                bitmap.Dispose();
                throw;
            }
        }

        public static Bitmap Crop(Bitmap source, Rectangle sourceRect)
        {
            Rectangle safe = Rectangle.Intersect(sourceRect, new Rectangle(0, 0, source.Width, source.Height));
            if (safe.Width <= 0 || safe.Height <= 0) throw new InvalidOperationException(L10n.T("选区太小。", "The selected region is too small."));
            Bitmap output = new Bitmap(safe.Width, safe.Height, PixelFormat.Format32bppRgb);
            using (Graphics g = Graphics.FromImage(output))
            {
                g.DrawImage(source, new Rectangle(0, 0, safe.Width, safe.Height), safe, GraphicsUnit.Pixel);
            }
            return output;
        }

        private static bool IsNearlyUniform(Bitmap bitmap)
        {
            if (bitmap.Width < 2 || bitmap.Height < 2) return true;
            int minR = 255, minG = 255, minB = 255;
            int maxR = 0, maxG = 0, maxB = 0;
            int stepX = Math.Max(1, bitmap.Width / 96);
            int stepY = Math.Max(1, bitmap.Height / 96);
            for (int y = 0; y < bitmap.Height; y += stepY)
            {
                for (int x = 0; x < bitmap.Width; x += stepX)
                {
                    Color c = bitmap.GetPixel(x, y);
                    if (c.R < minR) minR = c.R;
                    if (c.G < minG) minG = c.G;
                    if (c.B < minB) minB = c.B;
                    if (c.R > maxR) maxR = c.R;
                    if (c.G > maxG) maxG = c.G;
                    if (c.B > maxB) maxB = c.B;
                }
            }
            return (maxR - minR) <= 3 && (maxG - minG) <= 3 && (maxB - minB) <= 3;
        }

        public static Bitmap CaptureWindow(IntPtr hwnd)
        {
            if (hwnd == IntPtr.Zero || !Native.IsWindowVisible(hwnd))
                throw new InvalidOperationException(L10n.T("目标窗口已不可见。", "The target window is no longer visible."));
            if (Native.IsIconic(hwnd))
                throw new InvalidOperationException(L10n.T("最小化的窗口无法截图，请先恢复窗口后重试。", "Minimized windows cannot be captured. Restore the window and try again."));
            Rectangle windowRect = GetWindowRect(hwnd);
            if (windowRect.Width < 2 || windowRect.Height < 2)
                throw new InvalidOperationException(L10n.T("目标窗口尺寸无效。", "The target window has invalid dimensions."));

            using (Bitmap full = new Bitmap(windowRect.Width, windowRect.Height, PixelFormat.Format32bppRgb))
            {
                bool printed;
                using (Graphics g = Graphics.FromImage(full))
                {
                    g.Clear(Color.Transparent);
                    IntPtr hdc = g.GetHdc();
                    try
                    {
                        printed = Native.PrintWindow(hwnd, hdc, Native.PW_RENDERFULLCONTENT);
                    }
                    finally
                    {
                        g.ReleaseHdc(hdc);
                    }
                }
                if (!printed) throw new InvalidOperationException(L10n.T("系统拒绝读取这个窗口的内容，请改用拖拽区域截图。", "Windows refused to read this window. Drag a region instead."));

                Rectangle visible = GetVisualBounds(hwnd);
                Rectangle crop = new Rectangle(visible.X - windowRect.X, visible.Y - windowRect.Y, visible.Width, visible.Height);
                crop.Intersect(new Rectangle(0, 0, full.Width, full.Height));
                if (crop.Width < 2 || crop.Height < 2)
                    throw new InvalidOperationException(L10n.T("无法确定目标窗口的可见范围。", "Could not determine the window's visible bounds."));

                using (Bitmap output = new Bitmap(crop.Width, crop.Height, PixelFormat.Format32bppRgb))
                {
                    using (Graphics g = Graphics.FromImage(output))
                    {
                        g.DrawImage(full, new Rectangle(0, 0, crop.Width, crop.Height), crop, GraphicsUnit.Pixel);
                    }
                    if (IsNearlyUniform(output))
                        throw new InvalidOperationException(L10n.T("这个窗口没有返回可用的画面（可能使用了硬件加速或受保护内容），请改用拖拽区域截图。", "This window returned no usable image (it may use hardware acceleration or protected content). Drag a region instead."));
                    return (Bitmap)output.Clone();
                }
            }
        }

        public static Dictionary<int, int> BuildParentMap()
        {
            Dictionary<int, int> map = new Dictionary<int, int>();
            IntPtr snapshot = Native.CreateToolhelp32Snapshot(2, 0);
            if (snapshot == IntPtr.Zero || snapshot == new IntPtr(-1)) return map;
            try
            {
                Native.PROCESSENTRY32 entry = new Native.PROCESSENTRY32();
                entry.dwSize = (uint)Marshal.SizeOf(typeof(Native.PROCESSENTRY32));
                if (Native.Process32First(snapshot, ref entry))
                {
                    do
                    {
                        map[(int)entry.th32ProcessID] = (int)entry.th32ParentProcessID;
                        entry.dwSize = (uint)Marshal.SizeOf(typeof(Native.PROCESSENTRY32));
                    }
                    while (Native.Process32Next(snapshot, ref entry));
                }
            }
            finally
            {
                Native.CloseHandle(snapshot);
            }
            return map;
        }

        public static bool IsDshProcess(uint pid)
        {
            try
            {
                using (Process p = Process.GetProcessById((int)pid))
                {
                    return String.Equals(p.ProcessName, "DeepSeek Harness", StringComparison.OrdinalIgnoreCase);
                }
            }
            catch { return false; }
        }

        private static bool LooksLikeDshMainWindow(IntPtr hwnd)
        {
            try
            {
                string cls = GetClassName(hwnd);
                if (!String.Equals(cls, "Chrome_WidgetWin_1", StringComparison.OrdinalIgnoreCase)) return false;
                string title = GetTitle(hwnd).Trim();
                return title.Equals("DeepSeek Harness", StringComparison.OrdinalIgnoreCase)
                    || title.EndsWith("DeepSeek Harness", StringComparison.OrdinalIgnoreCase);
            }
            catch { return false; }
        }

        public static List<IntPtr> MinimizeDshWindows(int helperParentPid, out int candidateCount, out int hideErrorCode)
        {
            List<IntPtr> hidden = new List<IntPtr>();
            int candidates = 0;
            int lastError = 0;
            HashSet<int> ancestors = new HashSet<int>();
            Dictionary<int, int> parents = BuildParentMap();
            int cursor = helperParentPid;
            int hops = 0;
            while (cursor > 0 && hops < 32 && ancestors.Add(cursor))
            {
                int parent;
                if (!parents.TryGetValue(cursor, out parent)) break;
                cursor = parent;
                hops++;
            }
            uint selfPid = (uint)Process.GetCurrentProcess().Id;
            Native.EnumWindows(delegate(IntPtr hwnd, IntPtr lParam)
            {
                try
                {
                    if (!Native.IsWindowVisible(hwnd) || Native.IsIconic(hwnd)) return true;
                    uint pid;
                    Native.GetWindowThreadProcessId(hwnd, out pid);
                    if (pid == selfPid) return true;
                    if (!ancestors.Contains((int)pid) && !IsDshProcess(pid) && !LooksLikeDshMainWindow(hwnd)) return true;
                    Rectangle r = GetWindowRect(hwnd);
                    if (r.Width < 500 || r.Height < 350) return true;
                    candidates++;
                    if (Native.ShowWindow(hwnd, Native.SW_MINIMIZE)) hidden.Add(hwnd);
                    else if (lastError == 0) lastError = Marshal.GetLastWin32Error();
                }
                catch { }
                return true;
            }, IntPtr.Zero);
            candidateCount = candidates;
            hideErrorCode = lastError;
            return hidden;
        }

        public static void RestoreWindows(List<IntPtr> hidden)
        {
            for (int i = 0; i < hidden.Count; i++)
            {
                try
                {
                    Native.ShowWindow(hidden[i], Native.SW_RESTORE);
                    Native.BringWindowToTop(hidden[i]);
                    if (i == 0) Native.SetForegroundWindow(hidden[i]);
                }
                catch { }
            }
        }

        public static void ForceForeground(IntPtr hwnd)
        {
            try
            {
                IntPtr foreground = Native.GetForegroundWindow();
                uint foregroundPid;
                uint foregroundThread = Native.GetWindowThreadProcessId(foreground, out foregroundPid);
                uint currentThread = Native.GetCurrentThreadId();
                bool attached = false;
                if (foregroundThread != 0 && foregroundThread != currentThread)
                {
                    attached = Native.AttachThreadInput(currentThread, foregroundThread, true);
                }
                try
                {
                    Native.ShowWindow(hwnd, Native.SW_SHOW);
                    Native.BringWindowToTop(hwnd);
                    Native.SetForegroundWindow(hwnd);
                    Native.SetFocus(hwnd);
                }
                finally
                {
                    if (attached) Native.AttachThreadInput(currentThread, foregroundThread, false);
                }
            }
            catch { }
        }
    }

    internal sealed class OverlayForm : Form
    {
        private readonly Bitmap original;
        private readonly Options options;
        private readonly Rectangle virtualScreen;
        private readonly List<WindowInfo> windows;
        private readonly DateTime startedAt;
        private readonly System.Windows.Forms.Timer watchdog;
        private readonly System.Windows.Forms.Timer scriptTimer;
        private bool dragging;
        private Point dragStart;
        private Rectangle selection;
        private WindowInfo hover;
        private bool finished;
        private readonly Font font = new Font("Microsoft YaHei UI", 9.5f, FontStyle.Regular, GraphicsUnit.Point);
        private readonly Font hintFont = new Font("Microsoft YaHei UI", 9f, FontStyle.Regular, GraphicsUnit.Point);

        public CaptureResult Result;
        public Bitmap ResultBitmap;

        public OverlayForm(Bitmap original, Options options, Rectangle virtualScreen)
        {
            this.original = original;
            this.options = options;
            this.virtualScreen = virtualScreen;
            this.windows = CaptureEngine.ListTargetWindows(IntPtr.Zero);
            this.startedAt = DateTime.UtcNow;
            this.Text = "DSH Screenshot";
            this.FormBorderStyle = FormBorderStyle.None;
            this.StartPosition = FormStartPosition.Manual;
            this.ShowInTaskbar = false;
            this.TopMost = true;
            this.KeyPreview = true;
            this.AutoScaleMode = AutoScaleMode.None;
            this.BackColor = Color.Black;
            this.Cursor = Cursors.Cross;
            this.Bounds = virtualScreen;
            this.DoubleBuffered = true;
            this.SetStyle(ControlStyles.UserPaint | ControlStyles.AllPaintingInWmPaint | ControlStyles.OptimizedDoubleBuffer | ControlStyles.Selectable, true);
            this.watchdog = new System.Windows.Forms.Timer();
            this.watchdog.Interval = 1000;
            this.watchdog.Tick += delegate { CheckWatchdog(); };
            this.scriptTimer = new System.Windows.Forms.Timer();
            this.scriptTimer.Interval = options.TestDelayMs;
            this.scriptTimer.Tick += delegate { RunScriptedRegion(); };
        }

        protected override void OnShown(EventArgs e)
        {
            base.OnShown(e);
            this.Bounds = virtualScreen;
            this.Activate();
            CaptureEngine.ForceForeground(this.Handle);
            this.watchdog.Start();
            this.Invalidate();
            if (!String.IsNullOrEmpty(options.TestRegion)) this.scriptTimer.Start();
        }

        private void RunScriptedRegion()
        {
            this.scriptTimer.Stop();
            try
            {
                string[] parts = options.TestRegion.Split(',');
                if (parts.Length != 4) { FinishError("Invalid test region."); return; }
                int x = Int32.Parse(parts[0]);
                int y = Int32.Parse(parts[1]);
                int w = Int32.Parse(parts[2]);
                int h = Int32.Parse(parts[3]);
                Point start = new Point(x, y);
                Point end = new Point(x + w, y + h);
                OnMouseDown(new MouseEventArgs(MouseButtons.Left, 1, start.X, start.Y, 0));
                OnMouseMove(new MouseEventArgs(MouseButtons.Left, 1, end.X, end.Y, 0));
                OnMouseUp(new MouseEventArgs(MouseButtons.Left, 1, end.X, end.Y, 0));
            }
            catch (Exception ex)
            {
                FinishError(ex.Message);
            }
        }

        private void CheckWatchdog()
        {
            if (finished) return;
            if (!String.IsNullOrEmpty(options.CancelFile) && File.Exists(options.CancelFile))
            {
                Cancel();
                return;
            }
            if ((DateTime.UtcNow - startedAt).TotalSeconds > options.TimeoutSeconds)
            {
                FinishError(L10n.T("截图等待超时，已取消。", "The screenshot timed out and was cancelled."));
                return;
            }
        }

        private void FinishError(string message)
        {
            if (finished) return;
            finished = true;
            this.Result = new CaptureResult();
            this.Result.Ok = false;
            this.Result.Error = message;
            this.Close();
        }

        private void Cancel()
        {
            if (finished) return;
            finished = true;
            this.Result = new CaptureResult();
            this.Result.Ok = false;
            this.Result.Cancelled = true;
            this.Close();
        }

        private void FinishRegion(Rectangle clientRect)
        {
            if (finished) return;
            Rectangle safe = Rectangle.Intersect(clientRect, new Rectangle(0, 0, original.Width, original.Height));
            if (safe.Width < 2 || safe.Height < 2) return;
            try
            {
                this.ResultBitmap = CaptureEngine.Crop(original, safe);
                finished = true;
                this.Result = new CaptureResult();
                this.Result.Ok = true;
                this.Result.Mode = "region";
                this.Result.Width = this.ResultBitmap.Width;
                this.Result.Height = this.ResultBitmap.Height;
                this.Close();
            }
            catch (Exception ex)
            {
                FinishError(L10n.T("区域截图失败：", "Region capture failed: ") + ex.Message);
            }
        }

        private void FinishWindow(WindowInfo info)
        {
            if (finished || info == null) return;
            try
            {
                this.ResultBitmap = CaptureEngine.CaptureWindow(info.Handle);
                finished = true;
                this.Result = new CaptureResult();
                this.Result.Ok = true;
                this.Result.Mode = "window";
                this.Result.Width = this.ResultBitmap.Width;
                this.Result.Height = this.ResultBitmap.Height;
                this.Result.WindowTitle = info.Title;
                this.Close();
            }
            catch (Exception ex)
            {
                FinishError(ex.Message);
            }
        }

        private Rectangle ScreenBoundsToClient(Rectangle bounds)
        {
            return new Rectangle(bounds.X - virtualScreen.X, bounds.Y - virtualScreen.Y, bounds.Width, bounds.Height);
        }

        private Rectangle NormalizedSelection(Point current)
        {
            int left = Math.Min(dragStart.X, current.X);
            int top = Math.Min(dragStart.Y, current.Y);
            int right = Math.Max(dragStart.X, current.X);
            int bottom = Math.Max(dragStart.Y, current.Y);
            left = Math.Max(0, Math.Min(ClientSize.Width, left));
            top = Math.Max(0, Math.Min(ClientSize.Height, top));
            right = Math.Max(0, Math.Min(ClientSize.Width, right));
            bottom = Math.Max(0, Math.Min(ClientSize.Height, bottom));
            return Rectangle.FromLTRB(left, top, right, bottom);
        }

        protected override void OnMouseDown(MouseEventArgs e)
        {
            base.OnMouseDown(e);
            if (e.Button == MouseButtons.Right) { Cancel(); return; }
            if (e.Button != MouseButtons.Left) return;
            dragging = true;
            dragStart = e.Location;
            selection = Rectangle.Empty;
            this.Capture = true;
        }

        protected override void OnMouseMove(MouseEventArgs e)
        {
            base.OnMouseMove(e);
            if (dragging)
            {
                selection = NormalizedSelection(e.Location);
            }
            else
            {
                hover = CaptureEngine.HitTest(e.Location, virtualScreen, windows);
            }
            this.Invalidate();
        }

        protected override void OnMouseUp(MouseEventArgs e)
        {
            base.OnMouseUp(e);
            if (e.Button != MouseButtons.Left || !dragging) return;
            dragging = false;
            this.Capture = false;
            selection = NormalizedSelection(e.Location);
            int dx = Math.Abs(e.X - dragStart.X);
            int dy = Math.Abs(e.Y - dragStart.Y);
            if (dx < 6 && dy < 6)
            {
                WindowInfo target = CaptureEngine.HitTest(e.Location, virtualScreen, windows);
                selection = Rectangle.Empty;
                if (target != null) { FinishWindow(target); return; }
                this.Invalidate();
                return;
            }
            if (selection.Width < 2 || selection.Height < 2)
            {
                selection = Rectangle.Empty;
                this.Invalidate();
                return;
            }
            FinishRegion(selection);
        }

        protected override void OnKeyDown(KeyEventArgs e)
        {
            base.OnKeyDown(e);
            if (e.KeyCode == Keys.Escape)
            {
                e.Handled = true;
                Cancel();
            }
        }

        protected override void OnFormClosing(FormClosingEventArgs e)
        {
            base.OnFormClosing(e);
            if (!finished && e.CloseReason == CloseReason.UserClosing)
            {
                finished = true;
                this.Result = new CaptureResult();
                this.Result.Ok = false;
                this.Result.Cancelled = true;
            }
        }

        private static GraphicsPath RoundedPath(Rectangle rect, int radius)
        {
            GraphicsPath path = new GraphicsPath();
            int d = radius * 2;
            if (d > rect.Width) d = rect.Width;
            if (d > rect.Height) d = rect.Height;
            if (d <= 1)
            {
                path.AddRectangle(rect);
                return path;
            }
            path.AddArc(rect.Left, rect.Top, d, d, 180, 90);
            path.AddArc(rect.Right - d, rect.Top, d, d, 270, 90);
            path.AddArc(rect.Right - d, rect.Bottom - d, d, d, 0, 90);
            path.AddArc(rect.Left, rect.Bottom - d, d, d, 90, 90);
            path.CloseFigure();
            return path;
        }

        private void DrawLabel(Graphics g, string text, Rectangle anchor, bool inside)
        {
            if (String.IsNullOrEmpty(text)) return;
            Size measured = TextRenderer.MeasureText(g, text, font, new Size(1000, 100), TextFormatFlags.NoPadding);
            int padX = 10, padY = 6;
            int width = measured.Width + padX * 2 + 2;
            int height = measured.Height + padY * 2;
            Rectangle label = new Rectangle(anchor.X, anchor.Bottom + 8, width, height);
            if (inside) label = new Rectangle(anchor.X + 8, anchor.Y + 8, width, height);
            if (label.Right > ClientSize.Width - 8) label.X = Math.Max(8, ClientSize.Width - label.Width - 8);
            if (label.Bottom > ClientSize.Height - 8) label.Y = anchor.Y - label.Height - 8;
            if (label.Y < 8) label.Y = Math.Max(8, anchor.Y + 8);
            using (GraphicsPath path = RoundedPath(label, 6))
            using (SolidBrush back = new SolidBrush(Color.FromArgb(236, 18, 20, 24)))
            {
                g.FillPath(back, path);
            }
            Rectangle textRect = new Rectangle(label.X + padX, label.Y + padY - 1, label.Width - padX * 2, label.Height - padY * 2);
            TextRenderer.DrawText(g, text, font, textRect, Color.White, TextFormatFlags.NoPadding | TextFormatFlags.SingleLine | TextFormatFlags.VerticalCenter);
        }

        private void DrawHint(Graphics g)
        {
            string hint = L10n.T("拖拽选择区域  ·  单击高亮窗口  ·  Esc / 右键取消", "Drag to select a region  ·  Click to capture a highlighted window  ·  Esc / Right-click to cancel");
            Size measured = TextRenderer.MeasureText(g, hint, hintFont, new Size(1400, 100), TextFormatFlags.NoPadding);
            int padX = 16, padY = 10;
            Rectangle box = new Rectangle((ClientSize.Width - measured.Width) / 2 - padX, ClientSize.Height - measured.Height - 44 - padY, measured.Width + padX * 2, measured.Height + padY * 2);
            using (GraphicsPath path = RoundedPath(box, 8))
            using (SolidBrush back = new SolidBrush(Color.FromArgb(232, 18, 20, 24)))
            using (Pen border = new Pen(Color.FromArgb(90, 255, 255, 255), 1))
            {
                g.FillPath(back, path);
                g.DrawPath(border, path);
            }
            Rectangle textRect = new Rectangle(box.X + padX, box.Y + padY - 1, measured.Width, measured.Height);
            TextRenderer.DrawText(g, hint, hintFont, textRect, Color.White, TextFormatFlags.NoPadding | TextFormatFlags.SingleLine | TextFormatFlags.VerticalCenter);
        }

        protected override void OnPaint(PaintEventArgs e)
        {
            base.OnPaint(e);
            Graphics g = e.Graphics;
            g.InterpolationMode = InterpolationMode.NearestNeighbor;
            g.PixelOffsetMode = PixelOffsetMode.Half;
            Rectangle client = new Rectangle(0, 0, ClientSize.Width, ClientSize.Height);
            g.DrawImageUnscaled(original, 0, 0);
            using (SolidBrush dim = new SolidBrush(Color.FromArgb(118, 0, 0, 0)))
            {
                g.FillRectangle(dim, client);
            }

            Rectangle highlight = Rectangle.Empty;
            string labelText = null;
            bool labelInside = false;
            if (dragging)
            {
                Rectangle sel = Rectangle.Intersect(selection, new Rectangle(0, 0, original.Width, original.Height));
                if (sel.Width > 0 && sel.Height > 0)
                {
                    g.DrawImage(original, sel, sel, GraphicsUnit.Pixel);
                    highlight = sel;
                    labelText = sel.Width + " × " + sel.Height;
                }
            }
            else if (hover != null)
            {
                Rectangle local = ScreenBoundsToClient(hover.Bounds);
                Rectangle visible = Rectangle.Intersect(local, client);
                Rectangle source = Rectangle.Intersect(new Rectangle(visible.X, visible.Y, visible.Width, visible.Height), new Rectangle(0, 0, original.Width, original.Height));
                if (source.Width > 0 && source.Height > 0)
                {
                    g.DrawImage(original, source, source, GraphicsUnit.Pixel);
                    highlight = visible;
                    labelText = hover.Title + "   " + hover.Bounds.Width + " × " + hover.Bounds.Height;
                    labelInside = true;
                }
            }

            if (highlight.Width > 0 && highlight.Height > 0)
            {
                using (Pen outer = new Pen(Color.FromArgb(210, 255, 255, 255), 3))
                using (Pen accent = new Pen(CaptureEngine.Accent, 2))
                {
                    g.DrawRectangle(outer, highlight.X - 1, highlight.Y - 1, highlight.Width + 1, highlight.Height + 1);
                    g.DrawRectangle(accent, highlight.X, highlight.Y, Math.Max(1, highlight.Width - 1), Math.Max(1, highlight.Height - 1));
                }
                if (dragging && labelText != null)
                {
                    Rectangle labelAnchor = new Rectangle(highlight.X, highlight.Y, 1, 1);
                    DrawLabel(g, labelText, labelAnchor, false);
                }
                else if (labelText != null)
                {
                    DrawLabel(g, labelText, highlight, labelInside);
                }
            }
            DrawHint(g);
        }

        protected override void Dispose(bool disposing)
        {
            if (disposing)
            {
                try { watchdog.Stop(); watchdog.Dispose(); } catch { }
                try { scriptTimer.Stop(); scriptTimer.Dispose(); } catch { }
                try { font.Dispose(); } catch { }
                try { hintFont.Dispose(); } catch { }
            }
            base.Dispose(disposing);
        }
    }

    internal static class HotkeyUtil
    {
        public static bool TryParse(string text, out uint modifiers, out uint key)
        {
            modifiers = 0;
            key = 0;
            if (String.IsNullOrWhiteSpace(text)) return false;
            string[] parts = text.Split('+');
            if (parts.Length < 2) return false;
            for (int i = 0; i < parts.Length; i++)
            {
                string part = parts[i].Trim();
                if (part.Length == 0) return false;
                string lower = part.ToLowerInvariant();
                if (lower == "alt") modifiers |= Native.MOD_ALT;
                else if (lower == "ctrl" || lower == "control") modifiers |= Native.MOD_CONTROL;
                else if (lower == "shift") modifiers |= Native.MOD_SHIFT;
                else if (lower == "win" || lower == "windows") modifiers |= Native.MOD_WIN;
                else
                {
                    if (i != parts.Length - 1 || key != 0) return false;
                    if (part.Length == 1)
                    {
                        char c = Char.ToUpperInvariant(part[0]);
                        if ((c >= 'A' && c <= 'Z') || (c >= '0' && c <= '9')) key = (uint)c;
                        else return false;
                    }
                    else if (lower.StartsWith("f") && lower.Length >= 2 && lower.Length <= 3)
                    {
                        int number;
                        if (!Int32.TryParse(lower.Substring(1), out number) || number < 1 || number > 24) return false;
                        key = (uint)(0x70 + number - 1);
                    }
                    else if (lower == "space") key = 0x20;
                    else return false;
                }
            }
            return modifiers != 0 && key != 0;
        }
    }

    internal sealed class HotkeyWindow : NativeWindow
    {
        private const int WM_HOTKEY = 0x0312;
        private const int HOTKEY_ID = 0x4453;
        private readonly Options options;
        private readonly System.Windows.Forms.Timer timer;
        private readonly DateTime startedAt = DateTime.UtcNow;
        private bool registered;
        private bool disposed;
        private bool shuttingDown;
        private DateTime shutdownStarted;
        private bool forceKillIssued;
        private bool testTriggered;
        private Process child;
        private string childCancel;

        public HotkeyWindow(Options options)
        {
            this.options = options;
            CreateParams cp = new CreateParams();
            cp.Caption = "DshScreenshotHotkey";
            CreateHandle(cp);
            RegisterHotkey();
            this.timer = new System.Windows.Forms.Timer();
            this.timer.Interval = 250;
            this.timer.Tick += delegate { OnTick(); };
            this.timer.Start();
        }

        private void RegisterHotkey()
        {
            uint mods;
            uint key;
            if (!HotkeyUtil.TryParse(options.Hotkey, out mods, out key))
            {
                WriteStatus("error invalid");
                return;
            }
            if (Native.RegisterHotKey(Handle, HOTKEY_ID, mods | Native.MOD_NOREPEAT, key))
            {
                registered = true;
                WriteStatus("ok " + options.Hotkey);
            }
            else
            {
                WriteStatus("error " + Marshal.GetLastWin32Error());
            }
        }

        private void WriteStatus(string value)
        {
            if (String.IsNullOrEmpty(options.HotkeyStatusFile)) return;
            try
            {
                string dir = Path.GetDirectoryName(options.HotkeyStatusFile);
                if (!String.IsNullOrEmpty(dir)) Directory.CreateDirectory(dir);
                File.WriteAllText(options.HotkeyStatusFile, value, new UTF8Encoding(false));
            }
            catch { }
        }

        protected override void WndProc(ref Message m)
        {
            if (m.Msg == WM_HOTKEY && m.WParam.ToInt32() == HOTKEY_ID)
            {
                StartCapture();
                return;
            }
            base.WndProc(ref m);
        }

        private void OnTick()
        {
            if (disposed) return;
            ReapChild();
            if (shuttingDown)
            {
                if (child != null)
                {
                    if (childCancel != null)
                    {
                        try { File.WriteAllText(childCancel, "cancel"); } catch { }
                    }
                    if (!forceKillIssued && (DateTime.UtcNow - shutdownStarted).TotalSeconds > 6)
                    {
                        forceKillIssued = true;
                        try { child.Kill(); } catch { }
                    }
                    return;
                }
                ExitLoop();
                return;
            }
            if (!String.IsNullOrEmpty(options.StopFile) && File.Exists(options.StopFile))
            {
                BeginShutdown();
                return;
            }
            if (!String.IsNullOrEmpty(options.HeartbeatFile))
            {
                bool stale = false;
                try
                {
                    if (File.Exists(options.HeartbeatFile)) stale = (DateTime.UtcNow - File.GetLastWriteTimeUtc(options.HeartbeatFile)).TotalSeconds > 20;
                    else stale = (DateTime.UtcNow - startedAt).TotalSeconds > 20;
                }
                catch { }
                if (stale)
                {
                    BeginShutdown();
                    return;
                }
            }
            if (options.TestHotkeyMs > 0 && !testTriggered && (DateTime.UtcNow - startedAt).TotalMilliseconds >= options.TestHotkeyMs)
            {
                testTriggered = true;
                StartCapture();
            }
        }

        private void BeginShutdown()
        {
            if (shuttingDown) return;
            shuttingDown = true;
            shutdownStarted = DateTime.UtcNow;
        }

        private void ReapChild()
        {
            if (child == null) return;
            bool exited = false;
            try { exited = child.HasExited; } catch { exited = true; }
            if (!exited) return;
            try { if (!String.IsNullOrEmpty(childCancel) && File.Exists(childCancel)) File.Delete(childCancel); } catch { }
            try { child.Dispose(); } catch { }
            child = null;
            childCancel = null;
        }

        private static void AddArgument(StringBuilder sb, string name, string value)
        {
            if (sb.Length > 0) sb.Append(' ');
            sb.Append('"').Append(value.Replace("\"", "\\\"")).Append('"');
        }

        private void StartCapture()
        {
            if (shuttingDown || disposed || child != null) return;
            if (String.IsNullOrEmpty(options.HotkeyDir)) return;
            try
            {
                Directory.CreateDirectory(options.HotkeyDir);
                string id = DateTime.UtcNow.Ticks.ToString("x") + "-" + Process.GetCurrentProcess().Id;
                string outPath = Path.Combine(options.HotkeyDir, "hotkey-" + id + ".png");
                string resultPath = Path.Combine(options.HotkeyDir, "hotkey-" + id + ".json");
                string cancelPath = Path.Combine(options.HotkeyDir, "hotkey-" + id + ".cancel");
                string lang = options.Lang;
                if (!String.IsNullOrEmpty(options.LangFile))
                {
                    try
                    {
                        string value = File.ReadAllText(options.LangFile).Trim().ToLowerInvariant();
                        if (value.StartsWith("en")) lang = "en";
                        else if (value.StartsWith("zh")) lang = "zh";
                    }
                    catch { }
                }
                StringBuilder args = new StringBuilder();
                args.Append("--out "); AddArgument(args, "", outPath);
                args.Append(" --result "); AddArgument(args, "", resultPath);
                args.Append(" --cancel-file "); AddArgument(args, "", cancelPath);
                args.Append(" --lang "); AddArgument(args, "", lang);
                args.Append(" --parent-pid "); AddArgument(args, "", (options.ParentPid > 0 ? options.ParentPid : Process.GetCurrentProcess().Id).ToString());
                args.Append(" --timeout "); AddArgument(args, "", "600");
                if (!String.IsNullOrEmpty(options.TestRegion))
                {
                    args.Append(" --test-region "); AddArgument(args, "", options.TestRegion);
                    args.Append(" --test-delay "); AddArgument(args, "", options.TestDelayMs.ToString());
                }
                ProcessStartInfo info = new ProcessStartInfo();
                info.FileName = Application.ExecutablePath;
                info.Arguments = args.ToString();
                info.UseShellExecute = false;
                info.CreateNoWindow = true;
                info.WindowStyle = ProcessWindowStyle.Hidden;
                child = Process.Start(info);
                childCancel = cancelPath;
            }
            catch (Exception ex)
            {
                WriteStatus("error spawn " + ex.Message);
                child = null;
                childCancel = null;
            }
        }

        private void ExitLoop()
        {
            Dispose();
            Application.ExitThread();
        }

        public void Dispose()
        {
            if (disposed) return;
            disposed = true;
            try
            {
                try { if (registered) Native.UnregisterHotKey(Handle, HOTKEY_ID); } catch { }
                registered = false;
                try { timer.Stop(); timer.Dispose(); } catch { }
                try { if (child != null) child.Dispose(); } catch { }
            }
            finally
            {
                try { if (Handle != IntPtr.Zero) DestroyHandle(); } catch { }
            }
        }
    }

    internal sealed class HotkeyContext : ApplicationContext
    {
        private readonly HotkeyWindow window;

        public HotkeyContext(Options options)
        {
            this.window = new HotkeyWindow(options);
        }

        protected override void Dispose(bool disposing)
        {
            if (disposing)
            {
                try { if (window != null) window.Dispose(); } catch { }
            }
            base.Dispose(disposing);
        }
    }

    internal static class Program
    {
        private static string JsonEscape(string value)
        {
            if (value == null) return "";
            StringBuilder sb = new StringBuilder(value.Length + 16);
            foreach (char c in value)
            {
                if (c == '"') sb.Append("\\\"");
                else if (c == '\\') sb.Append("\\\\");
                else if (c == '\n') sb.Append("\\n");
                else if (c == '\r') sb.Append("\\r");
                else if (c == '\t') sb.Append("\\t");
                else if (c < 32) sb.Append("\\u").Append(((int)c).ToString("x4"));
                else sb.Append(c);
            }
            return sb.ToString();
        }

        private static void WriteResultFile(string path, CaptureResult result)
        {
            if (String.IsNullOrEmpty(path)) return;
            try
            {
                string dir = Path.GetDirectoryName(path);
                if (!String.IsNullOrEmpty(dir)) Directory.CreateDirectory(dir);
                StringBuilder sb = new StringBuilder();
                sb.Append("{");
                sb.Append("\"ok\":").Append(result.Ok ? "true" : "false");
                sb.Append(",\"cancelled\":").Append(result.Cancelled ? "true" : "false");
                sb.Append(",\"error\":\"").Append(JsonEscape(result.Error)).Append("\"");
                sb.Append(",\"mode\":\"").Append(JsonEscape(result.Mode)).Append("\"");
                sb.Append(",\"width\":").Append(result.Width);
                sb.Append(",\"height\":").Append(result.Height);
                sb.Append(",\"windowTitle\":\"").Append(JsonEscape(result.WindowTitle)).Append("\"");
                sb.Append(",\"hiddenWindows\":").Append(result.HiddenWindows);
                sb.Append(",\"candidateWindows\":").Append(result.CandidateWindows);
                sb.Append(",\"hideErrorCode\":").Append(result.HideErrorCode);
                sb.Append("}");
                File.WriteAllText(path, sb.ToString(), new UTF8Encoding(false));
            }
            catch { }
        }

        private static void WriteDiagnosticLine(Options options, CaptureResult result)
        {
            try
            {
                if (String.IsNullOrEmpty(options.OutPath)) return;
                string dir = Path.GetDirectoryName(options.OutPath);
                if (String.IsNullOrEmpty(dir)) return;
                Directory.CreateDirectory(dir);
                string line = DateTime.UtcNow.ToString("o")
                    + " ok=" + (result.Ok ? "1" : "0")
                    + " cancelled=" + (result.Cancelled ? "1" : "0")
                    + " mode=" + (result.Mode ?? "")
                    + " hidden=" + result.HiddenWindows
                    + " candidates=" + result.CandidateWindows
                    + " hideErr=" + result.HideErrorCode
                    + " error=" + (String.IsNullOrEmpty(result.Error) ? "-" : result.Error)
                    + Environment.NewLine;
                File.AppendAllText(Path.Combine(dir, "helper-diag.log"), line, new UTF8Encoding(false));
            }
            catch { }
        }

        private static string RunSelfTest(string dir)
        {
            Directory.CreateDirectory(dir);
            StringBuilder report = new StringBuilder();
            report.Append("{\n");
            bool regionOk = false;
            string regionError = "";
            try
            {
                using (Bitmap pattern = new Bitmap(640, 360, PixelFormat.Format32bppArgb))
                using (Graphics g = Graphics.FromImage(pattern))
                {
                    g.Clear(Color.FromArgb(20, 60, 120));
                    using (SolidBrush red = new SolidBrush(Color.FromArgb(230, 40, 40))) g.FillRectangle(red, 0, 0, 320, 180);
                    using (SolidBrush green = new SolidBrush(Color.FromArgb(40, 200, 90))) g.FillRectangle(green, 320, 180, 320, 180);
                    g.DrawString("SHOT", new Font("Segoe UI", 24, FontStyle.Bold), Brushes.White, 180, 80);
                    using (Bitmap crop = CaptureEngine.Crop(pattern, new Rectangle(100, 80, 200, 120)))
                    {
                        Color a = crop.GetPixel(10, 10);
                        regionOk = crop.Width == 200 && crop.Height == 120 && a.R > 200 && a.G < 80 && a.B < 80;
                        if (!regionOk) regionError = "unexpected crop dimensions or pixels";
                    }
                }
            }
            catch (Exception ex) { regionError = ex.Message; }
            report.Append("  \"regionCrop\": {\"ok\":").Append(regionOk ? "true" : "false").Append(",\"error\":\"").Append(JsonEscape(regionError)).Append("\"},\n");

            bool windowOk = false;
            string windowError = "";
            int windowW = 0, windowH = 0;
            try
            {
                using (Form probe = new Form())
                {
                    probe.Text = "DSH Screenshot Self Test";
                    probe.FormBorderStyle = FormBorderStyle.FixedSingle;
                    probe.StartPosition = FormStartPosition.Manual;
                    probe.Location = new Point(80, 80);
                    probe.Size = new Size(460, 300);
                    probe.ShowInTaskbar = false;
                    probe.BackColor = Color.FromArgb(245, 248, 252);
                    probe.Paint += delegate(object s, PaintEventArgs pe)
                    {
                        pe.Graphics.Clear(Color.FromArgb(245, 248, 252));
                        using (SolidBrush blue = new SolidBrush(Color.FromArgb(34, 110, 210))) pe.Graphics.FillRectangle(blue, 24, 24, 160, 100);
                        using (SolidBrush orange = new SolidBrush(Color.FromArgb(240, 140, 30))) pe.Graphics.FillEllipse(orange, 240, 60, 120, 120);
                        using (Font f = new Font("Segoe UI", 22, FontStyle.Bold)) pe.Graphics.DrawString("CAPTURE TEST", f, Brushes.Black, 28, 160);
                    };
                    probe.Show();
                    for (int i = 0; i < 12; i++) { Application.DoEvents(); Thread.Sleep(40); }
                    using (Bitmap shot = CaptureEngine.CaptureWindow(probe.Handle))
                    {
                        windowW = shot.Width;
                        windowH = shot.Height;
                        shot.Save(Path.Combine(dir, "selftest-window.png"), ImageFormat.Png);
                        Color blueSample = shot.GetPixel(Math.Min(shot.Width - 1, 90), Math.Min(shot.Height - 1, 90));
                        windowOk = shot.Width > 100 && shot.Height > 100;
                        if (windowOk && blueSample.B < 120) windowOk = false;
                        if (!windowOk) windowError = "captured image did not contain expected test colors";
                    }
                    probe.Close();
                }
            }
            catch (Exception ex) { windowError = ex.Message; }
            report.Append("  \"windowCapture\": {\"ok\":").Append(windowOk ? "true" : "false").Append(",\"width\":").Append(windowW).Append(",\"height\":").Append(windowH).Append(",\"error\":\"").Append(JsonEscape(windowError)).Append("\"},\n");

            bool desktopOk = false;
            string desktopError = "";
            int desktopW = 0, desktopH = 0;
            try
            {
                using (Bitmap desktop = CaptureEngine.CaptureDesktop())
                {
                    desktopW = desktop.Width;
                    desktopH = desktop.Height;
                    Color first = desktop.GetPixel(desktop.Width / 2, desktop.Height / 2);
                    desktopOk = desktop.Width > 0 && desktop.Height > 0 && desktop.RawFormat != null;
                    if (desktopOk)
                    {
                        bool differs = false;
                        for (int y = 16; y < desktop.Height && !differs; y += Math.Max(16, desktop.Height / 40))
                        {
                            for (int x = 16; x < desktop.Width && !differs; x += Math.Max(16, desktop.Width / 40))
                            {
                                Color c = desktop.GetPixel(x, y);
                                if (Math.Abs(c.R - first.R) + Math.Abs(c.G - first.G) + Math.Abs(c.B - first.B) > 20) differs = true;
                            }
                        }
                        if (!differs) desktopError = "desktop capture appears uniform";
                    }
                }
            }
            catch (Exception ex) { desktopError = ex.Message; desktopOk = false; }
            report.Append("  \"desktopCapture\": {\"ok\":").Append(desktopOk ? "true" : "false").Append(",\"width\":").Append(desktopW).Append(",\"height\":").Append(desktopH).Append(",\"error\":\"").Append(JsonEscape(desktopError)).Append("\"}\n");
            report.Append("}\n");
            string reportText = report.ToString();
            File.WriteAllText(Path.Combine(dir, "selftest-report.json"), reportText, new UTF8Encoding(false));
            bool allOk = regionOk && windowOk && desktopOk;
            Console.WriteLine(reportText);
            return allOk ? "1" : "0";
        }

        [STAThread]
        private static int Main(string[] args)
        {
            Options options = Options.Parse(args);
            L10n.Lang = options.Lang;
            CaptureEngine.EnableDpiAwareness();
            if (!String.IsNullOrEmpty(options.SelfTestDir))
            {
                string ok = RunSelfTest(options.SelfTestDir);
                return ok == "1" ? 0 : 1;
            }
            if (!String.IsNullOrEmpty(options.Hotkey))
            {
                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);
                using (HotkeyContext context = new HotkeyContext(options))
                {
                    Application.Run(context);
                }
                return 0;
            }

            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            CaptureResult result = new CaptureResult();
            Bitmap output = null;
            List<IntPtr> hidden = new List<IntPtr>();
            int candidateWindows = 0;
            int hideErrorCode = 0;
            try
            {
                if (String.IsNullOrEmpty(options.OutPath)) throw new InvalidOperationException(L10n.T("缺少输出路径。", "Missing output path."));
                if (options.HideDsh)
                {
                    int pidToHide = options.ParentPid > 0 ? options.ParentPid : Process.GetCurrentProcess().Id;
                    hidden = CaptureEngine.MinimizeDshWindows(pidToHide, out candidateWindows, out hideErrorCode);
                    if (hidden.Count > 0)
                    {
                        try { Native.DwmFlush(); } catch { }
                        Thread.Sleep(320);
                    }
                }
                using (Bitmap desktop = CaptureEngine.CaptureDesktop())
                {
                    Rectangle virtualScreen = SystemInformation.VirtualScreen;
                    using (OverlayForm form = new OverlayForm(desktop, options, virtualScreen))
                    {
                        Application.Run(form);
                        result = form.Result;
                        output = form.ResultBitmap;
                        result.HiddenWindows = hidden.Count;
                        result.CandidateWindows = candidateWindows;
                        result.HideErrorCode = hideErrorCode;
                    }
                }
                if (result == null) { result = new CaptureResult(); result.Cancelled = true; }
                if (result.Ok && output != null)
                {
                    string outDir = Path.GetDirectoryName(options.OutPath);
                    if (!String.IsNullOrEmpty(outDir)) Directory.CreateDirectory(outDir);
                    output.Save(options.OutPath, ImageFormat.Png);
                    result.Width = output.Width;
                    result.Height = output.Height;
                }
            }
            catch (Exception ex)
            {
                result.Ok = false;
                result.Cancelled = false;
                result.Error = ex.InnerException != null ? ex.InnerException.Message : ex.Message;
            }
            finally
            {
                if (output != null) { try { output.Dispose(); } catch { } }
                CaptureEngine.RestoreWindows(hidden);
            }
            WriteDiagnosticLine(options, result);
            WriteResultFile(options.ResultPath, result);
            if (result.Ok) return 0;
            if (result.Cancelled) return 2;
            return 1;
        }
    }
}
