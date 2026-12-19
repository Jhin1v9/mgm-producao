@echo off
echo ==========================================
echo CRIAR BANCO TASUKETE - PostgreSQL
echo ==========================================
echo.

set /p SENHA="Digite a senha do usuario postgres: "

echo.
echo Criando banco tasukete...

"C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres -h localhost -c "CREATE DATABASE tasukete;" 2>nul

if %ERRORLEVEL% EQU 0 (
    echo [OK] Banco tasukete criado!
) else (
    echo [INFO] Banco pode ja existir ou senha incorreta
)

echo.
echo Aplicando schema...

"C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres -h localhost -d tasukete -f "C:\Users\Abner\Documents\mgm-producao\database\schema.sql"

if %ERRORLEVEL% EQU 0 (
    echo [OK] Schema aplicado!
) else (
    echo [ERRO] Falha ao aplicar schema
)

echo.
echo ==========================================
echo CONCLUIDO
echo ==========================================
pause
