
Add-Type -Namespace Win32 -Name Console -MemberDefinition @"
[System.Runtime.InteropServices.DllImport("kernel32.dll")] public static extern bool FreeConsole();
[System.Runtime.InteropServices.DllImport("kernel32.dll")] public static extern bool AttachConsole(uint pid);
[System.Runtime.InteropServices.DllImport("kernel32.dll")] public static extern System.IntPtr GetStdHandle(int n);
[System.Runtime.InteropServices.DllImport("kernel32.dll")] public static extern bool GetConsoleScreenBufferInfo(System.IntPtr h, out CONSOLE_SCREEN_BUFFER_INFO info);
[System.Runtime.InteropServices.DllImport("kernel32.dll", CharSet=System.Runtime.InteropServices.CharSet.Unicode)] public static extern bool ReadConsoleOutputCharacter(System.IntPtr h, System.Text.StringBuilder buf, uint len, COORD pos, out uint read);
public struct COORD { public short X; public short Y; }
public struct CONSOLE_SCREEN_BUFFER_INFO { public COORD Size; public COORD Cursor; public short A; public short B; public short W; public short H; public COORD Max; }
"@

[Win32.Console]::FreeConsole() | Out-Null
if ([Win32.Console]::AttachConsole(28696)) {
    $h = [Win32.Console]::GetStdHandle(-11)
    $info = New-Object Win32.Console+CONSOLE_SCREEN_BUFFER_INFO
    [Win32.Console]::GetConsoleScreenBufferInfo($h, [ref]$info) | Out-Null
    $w = $info.Size.X; $ht = $info.Size.Y
    $total = $w * $ht
    $sb = New-Object System.Text.StringBuilder $total
    $pos = New-Object Win32.Console+COORD
    $pos.X = 0; $pos.Y = 0
    $read = 0
    [Win32.Console]::ReadConsoleOutputCharacter($h, $sb, $total, $pos, [ref]$read) | Out-Null
    [Win32.Console]::FreeConsole() | Out-Null
    $text = $sb.ToString()
    Set-Content -Path 'C:\Users\Abner\Documents\mgm-producao\console.txt' -Value $text -Encoding UTF8
    Write-Output ("chars: " + $read + " size: " + $w + "x" + $ht)
} else {
    Write-Output "FALHOU ATTACH"
}
