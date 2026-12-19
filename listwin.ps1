
Get-Process | Where-Object { $_.MainWindowTitle -match 'cmd|supabase|Prompt|Login' } | 
  Select-Object Id, ProcessName, MainWindowTitle | Format-Table -AutoSize | Out-String
