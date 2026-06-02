from fastapi import FastAPI, Request, Form, HTTPException, status, File, UploadFile
from fastapi.responses import HTMLResponse, RedirectResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
import pandas as pd
import os
import json
from datetime import datetime

app = FastAPI(title="Inventario de Celulares - Dashboard")

app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

USUARIOS_DB = {
    "admin@movilshop.com": "admin123",
    "mt@gmail.com": "1234567"
}


archivos_csv = []

@app.get("/", response_class=HTMLResponse)
@app.get("/login", response_class=HTMLResponse)
async def vista_login(request: Request):
    return templates.TemplateResponse("login.html", {"request": request})

@app.get("/registro", response_class=HTMLResponse)
async def vista_registro(request: Request):
    return templates.TemplateResponse("registro.html", {"request": request})

@app.post("/api/registro")
async def procesar_registro(correo: str = Form(...), contrasena: str = Form(...)):
    if correo in USUARIOS_DB:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El correo ya está registrado."
        )
    USUARIOS_DB[correo] = contrasena
    return {"success": True, "message": "Usuario registrado con éxito"}

@app.post("/api/login")
async def procesar_login(correo: str = Form(...), contrasena: str = Form(...)):
    if correo not in USUARIOS_DB or USUARIOS_DB[correo] != contrasena:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Correo o contraseña incorrectos."
        )
    return {"success": True, "message": "Autenticación correcta"}


@app.get("/panel", response_class=HTMLResponse)
async def vista_panel(request: Request):
    csv_default = os.path.join(UPLOAD_DIR, "csv_2.csv")
    stats = {}

    if os.path.exists(csv_default):
        df = pd.read_csv(csv_default)
        stats = {
            "total_registros": len(df),
            "total_columnas": len(df.columns),
            "valor_stock_total": float(df["TOTAL_CON_IVA"].sum()),
            "productos_agotados": int(len(df[df["ESTADO"] == "Agotado"])),
            "productos_disponibles": int(len(df[df["ESTADO"] == "Disponible"])),
            "en_camino": int(len(df[df["ESTADO"] == "En camino"])),
            "archivos_cargados": len(archivos_csv)
        }
    else:
        stats = {
            "total_registros": 0,
            "total_columnas": 0,
            "valor_stock_total": 0,
            "productos_agotados": 0,
            "productos_disponibles": 0,
            "en_camino": 0,
            "archivos_cargados": len(archivos_csv)
        }

    return templates.TemplateResponse("panel.html", {"request": request, "stats": stats, "archivos": archivos_csv})

@app.get("/estadisticas", response_class=HTMLResponse)
async def vista_estadisticas(request: Request):
    
    return templates.TemplateResponse("estadisticas.html", {"request": request, "archivos": archivos_csv})

@app.get("/api/estadisticas/{nombre_archivo}")
async def obtener_estadisticas(nombre_archivo: str):
    filepath = os.path.join(UPLOAD_DIR, nombre_archivo)

    if not os.path.exists(filepath):
        raise HTTPException(status_code=404, detail="Archivo no encontrado")

    df = pd.read_csv(filepath)

    stats = {}

    marca_counts = df["MARCA"].value_counts().head(8)
    stats["marca"] = {
        "labels": marca_counts.index.tolist(),
        "values": marca_counts.values.tolist()
    }

    tipo_counts = df["TIPO"].value_counts().head(10)
    stats["tipo"] = {
        "labels": tipo_counts.index.tolist(),
        "values": tipo_counts.values.tolist()
    }

    estado_counts = df["ESTADO"].value_counts()
    stats["estado"] = {
        "labels": estado_counts.index.tolist(),
        "values": estado_counts.values.tolist()
    }

    proveedor_stock = df.groupby("PROVEEDOR")["STOCK"].sum().sort_values(ascending=False).head(8)
    stats["proveedor"] = {
        "labels": proveedor_stock.index.tolist(),
        "values": proveedor_stock.values.tolist()
    }

    # 5. Precio promedio por Marca
    precio_marca = df.groupby("MARCA")["PRECIO_VENTA"].mean().sort_values(ascending=False).head(8)
    stats["precio_marca"] = {
        "labels": precio_marca.index.tolist(),
        "values": [round(v, 2) for v in precio_marca.values.tolist()]
    }

    stats["resumen"] = {
        "total_registros": len(df),
        "total_columnas": len(df.columns),
        "valor_total": round(float(df["TOTAL_CON_IVA"].sum()), 2),
        "stock_total": int(df["STOCK"].sum()),
        "marcas_unicas": int(df["MARCA"].nunique()),
        "tipos_unicos": int(df["TIPO"].nunique())
    }

    return JSONResponse(content=stats)

@app.post("/api/cargar-csv")
async def cargar_csv(file: UploadFile = File(...)):
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Solo se permiten archivos CSV")

    # Guardar archivo
    filepath = os.path.join(UPLOAD_DIR, file.filename)
    with open(filepath, "wb") as f:
        content = await file.read()
        f.write(content)

    try:
        df = pd.read_csv(filepath)
        num_cols = len(df.columns)
        num_rows = len(df)
    except Exception as e:
        os.remove(filepath)
        raise HTTPException(status_code=400, detail=f"Error al leer CSV: {str(e)}")

    info = {
        "nombre": file.filename,
        "fecha": datetime.now().strftime("%d/%m/%Y"),
        "hora": datetime.now().strftime("%H:%M"),
        "columnas": num_cols,
        "filas": num_rows
    }

    archivos_csv[:] = [a for a in archivos_csv if a["nombre"] != file.filename]
    archivos_csv.append(info)

    return {
        "success": True,
        "message": f"Archivo '{file.filename}' cargado exitosamente",
        "info": info
    }

@app.get("/api/archivos")
async def listar_archivos():
    return {"archivos": archivos_csv}


@app.get("/api/descargar-csv/{nombre}")
async def descargar_csv(nombre: str):
    from fastapi.responses import FileResponse
    filepath = os.path.join(UPLOAD_DIR, nombre)
    if not os.path.exists(filepath):
        raise HTTPException(status_code=404, detail="Archivo no encontrado")
    return FileResponse(filepath, filename=nombre, media_type="text/csv")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
