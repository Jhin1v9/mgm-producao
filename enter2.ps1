
Add-Type -Namespace Win32c -Name Console3 -MemberDefinition @"
[System.Runtime.InteropServices.DllImport("kernel32.dll")] public static extern bool FreeConsole();
[System.Runtime.InteropServices.DllImport("kernel32.dll")] public static extern bool AttachConsole(uint pid);
[System.Runtime.InteropServices.DllImport("kernel32.dll")] public static extern System.IntPtr GetStdHandle(int n);
[System.Runtime.InteropServices.DllImport("kernel32.dll", CharSet=System.Runtime.InteropServices.CharSet.Unicode)] public static extern bool WriteConsoleInput(System.IntPtr h, INPUT_RECORD[] rec, uint len, out uint written);
public struct INPUT_RECORD { public ushort EventType; public KEY_EVENT_RECORD Event; }
public struct KEY_EVENT_RECORD { public bool bKeyDown; public ushort wRepeatCount; public ushort wVirtualKeyCode; public ushort wVirtualScanCode; public char UnicodeChar; public uint dwControlKeyState; }
"@
$log = 'C:\Users\Abner\Documents\mgm-producao\enter-result.txt'
[Win32c.Console3]::FreeConsole() | Out-Null
$okAttach = [Win32c.Console3]::AttachConsole(25032)
if ($okAttach) {
    $h = [Win32c.Console3]::GetStdHandle(-10)
    $rec = New-Object Win32c.Console3+INPUT_RECORD[] 2
    $k = New-Object Win32c.Console3+KEY_EVENT_RECORD
    $k.bKeyDown = $true; $k.wVirtualKeyCode = 13; $k.wVirtualScanCode = 28; $k.UnicodeChar = [char]13; $k.wRepeatCount = 1
    $rec[0].EventType = 1; $rec[0].Event = $k
    $k2 = New-Object Win32c.Console3+KEY_EVENT_RECORD
    $k2.bKeyDown = $false; $k2.wVirtualKeyCode = 13; $k2.wVirtualScanCode = 28; $k2.UnicodeChar = [char]13; $k2.wRepeatCount = 1
    $rec[1].EventType = 1; $rec[1].Event = $k2
    $written = 0
    $ok = [Win32c.Console3]::WriteConsoleInput($h, $rec, 2, [ref]$written)
    Set-Content -Path $log -Value ("attach=OK written=" + $written + " ok=" + $ok)
    [Win32c.Console3]::FreeConsole() | Out-Null
} else {
    Set-Content -Path $log -Value "attach=FALHOU 25032"
}
