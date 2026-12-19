@echo off
REM Sync client -> docs antes do commit
copy /Y "C:\Users\Abner\Documents\mgm-producao\client\index.html" "C:\Users\Abner\Documents\mgm-producao\docs\index.html"
echo [OK] client/ sincronizado com docs/
