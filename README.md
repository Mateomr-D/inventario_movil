# 📱 Inventario de Celulares - Dashboard

## Descripción
Sistema de inventario de repuestos celulares con:
- ✅ Login y Registro (funcionando)
- ✅ Dashboard con carga de archivos CSV
- ✅ Visualización de estadísticas con gráficos (Chart.js)
- ✅ 20 columnas y 50,000 filas de datos de ejemplo

## Requisitos
- Python 3.8+
- pip

## Instalación Paso a Paso

### 1. Crear entorno virtual
```bash
cd proyecto
python -m venv venv
```

### 2. Activar entorno virtual

**Windows:**
```bash
venv\Scripts\activate
```

**Linux/Mac:**
```bash
source venv/bin/activate
```

### 3. Instalar dependencias
```bash
pip install -r requirements.txt
```

### 4. Ejecutar el servidor
```bash
uvicorn main:app --reload
```

### 5. Abrir en navegador
```
http://localhost:8000
```

## Usuarios de prueba
| Correo | Contraseña |
|--------|------------|
| admin@movilshop.com | admin123 |
| mt@gmail.com | 1234567 |

## Estructura del CSV
El archivo CSV incluye 20 columnas:
- ID_REPUESTO, NOMBRE, MARCA, TIPO, MODELO
- PRECIO_COMPRA, PRECIO_VENTA, STOCK
- PROVEEDOR, FECHA_INGRESO, ESTADO
- GARANTIA_MESES, CODIGO_BARRAS, UBICACION
- PESO_GRAMOS, COLOR, COMPATIBILIDAD
- DESCUENTO, IVA, TOTAL_CON_IVA

## Rutas del sistema
| Ruta | Descripción |
|------|-------------|
| `/` o `/login` | Página de login |
| `/registro` | Página de registro |
| `/panel` | Dashboard principal |
| `/estadisticas` | Gráficos de todos los CSV |
| `/api/login` | API login (POST) |
| `/api/registro` | API registro (POST) |
| `/api/cargar-csv` | Subir archivo CSV (POST) |
| `/api/archivos` | Listar archivos subidos |
| `/api/estadisticas/{nombre}` | Datos para gráficos |
| `/api/descargar-csv/{nombre}` | Descargar CSV |

## Gráficos disponibles
1. 🍩 **Donut** - Distribución por Marca
2. 📊 **Barras** - Cantidad por Tipo de Repuesto
3. 🥧 **Pie** - Distribución por Estado
4. 📊 **Barras horizontales** - Stock por Proveedor

## Para el profesor (modificaciones fáciles)
El código está organizado para que puedas pedir al estudiante:
- Agregar un nuevo botón en `panel.html`
- Crear una nueva página (copiar `estadisticas.html`)
- Agregar un nuevo tipo de gráfico en `dashboard.js`
- Modificar colores en las variables `colores`
- Agregar una nueva ruta API en `main.py`
