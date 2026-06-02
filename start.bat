@echo off
echo ============================================
echo  📱 INVENTARIO DE CELULARES - DASHBOARD
echo ============================================
echo.

if not exist venv (
    echo Creando entorno virtual...
    python -m venv venv
)

echo Activando entorno virtual...
call venv\Scripts\activate

echo Instalando dependencias...
pip install -r requirements.txt

echo.
echo ============================================
echo  🚀 INICIANDO SERVIDOR...
echo  Abre tu navegador en: http://localhost:8000
echo ============================================
echo.

uvicorn main:app --reload

pause
