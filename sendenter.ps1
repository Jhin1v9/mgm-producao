
$wshell = New-Object -ComObject wscript.shell
$wshell.AppActivate('Supabase Login') | Out-Null
Start-Sleep -Milliseconds 400
$wshell.SendKeys('{ENTER}')
Start-Sleep -Milliseconds 400
Write-Output 'enter-enviado'
