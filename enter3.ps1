
Add-Type @"
using System;
using System.Runtime.InteropServices;
public class WinP {
  [DllImport("user32.dll")] public static extern bool PostMessage(IntPtr h, uint msg, IntPtr w, IntPtr l);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32.dll")] public static extern bool BringWindowToTop(IntPtr h);
}
"@
$p = Get-Process -Id 25032
$h = $p.MainWindowHandle
[WinP]::BringWindowToTop($h) | Out-Null
[WinP]::SetForegroundWindow($h) | Out-Null
Start-Sleep -Milliseconds 500
$WM_KEYDOWN = 0x0100
$WM_KEYUP = 0x0101
$VK_RETURN = [IntPtr]13
[WinP]::PostMessage($h, $WM_KEYDOWN, $VK_RETURN, [IntPtr]::Zero) | Out-Null
Start-Sleep -Milliseconds 200
[WinP]::PostMessage($h, $WM_KEYUP, $VK_RETURN, [IntPtr]::Zero) | Out-Null
Set-Content -Path 'C:\Users\Abner\Documents\mgm-producao\enter3.txt' -Value ('hwnd=' + $h + ' posted')
