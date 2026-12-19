@echo off
cd /d C:\Users\Abner\Documents\mgm-producao
git push > push-bat.log 2>&1
echo %ERRORLEVEL% >> push-bat.log
exit
