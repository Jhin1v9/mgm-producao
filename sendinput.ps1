
Add-Type -Namespace Win32b -Name Console2 -MemberDefinition @"
[System.Runtime.InteropServices.DllImport("kernel32.dll")] public static extern bool FreeConsole();
[System.Runtime.InteropServices.DllImport("kernel32.dll")] public static extern bool AttachConsole(uint pid);
[System.Runtime.InteropServices.DllImport("kernel32.dll")] public static extern System.IntPtr GetStdHandle(int n);
[System.Runtime.InteropServices.DllImport("kernel32.dll", CharSet=System.Runtime.InteropServices.CharSet.Unicode)] public static extern bool WriteConsoleInput(System.IntPtr h, INPUT_RECORD[] rec, uint len, out uint written);
public struct INPUT_RECORD { public ushort EventType; public KEY_EVENT_RECORD Event; }
public struct KEY_EVENT_RECORD { public bool bKeyDown; public ushort wRepeatCount; public ushort wVirtualKeyCode; public ushort wVirtualScanCode; public char UnicodeChar; public uint dwControlKeyState; }
"@
[Win32b.Console2]::FreeConsole() | Out-Null
if ([Win32b.Console2]::AttachConsole(28696)) {
    $h = [Win32b.Console2]::GetStdHandle(-10)
    $rec = New-Object Win32b.Console2+INPUT_RECORD[] 2
    $key = New-Object Win32b.Console2+KEY_EVENT_RECORD
    $key.bKeyDown = $true; $key.wVirtualKeyCode = 13; $key.wVirtualScanCode = 28; $key.UnicodeChar = [char]13; $key.wRepeatCount = 1
    $rec[0].EventType = 1; $rec[0].Event = $key
    $key2 = New-Object Win32b.Console2+KEY_EVENT_RECORD
    $key2.bKeyDown = $false; $key2.wVirtualKeyCode = 13; $key2.wVirtualScanCode = 28; $key2.UnicodeChar = [char]13; $key2.wRepeatCount = 1
    $rec[1].EventType = 1; $rec[1].Event = $key2
    $written = 0
    $ok = [Win32b.Console2]::WriteConsoleInput($h, $rec, 2, [ref]$written)
    [Win32b.Console2]::FreeConsole() | Out-Null
    Write-Output ("escritos: " + $written + " ok: " + $ok)
} else { Write-Output "ATTACH FALHOU" }
