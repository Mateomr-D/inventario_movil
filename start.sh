#!/bin/bash
echo "============================================"
echo " 📱 INVENTARIO DE CELULARES - DASHBOARD"
echo "============================================"
echo ""

if [ ! -d "venv" ]; then
    echo "Creando entorno virtual..."
    python3 -m venv venv
fi

echo "Activando entorno virtual..."
source venv/bin/activate

echo "Instalando dependencias..."
pip install -r requirements.txt

echo ""
echo "============================================"
echo " 🚀 INICIANDO SERVIDOR..."
echo " Abre tu navegador en: http://localhost:8000"
echo "============================================"
echo ""

uvicorn main:app --reload
