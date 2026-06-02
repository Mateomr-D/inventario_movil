document.addEventListener("DOMContentLoaded", () => {

    const uploadArea = document.getElementById("upload-area");
    const fileInput = document.getElementById("file-input");
    const mensajeEstado = document.getElementById("estado-mensaje");
    const tablaArchivos = document.getElementById("tabla-archivos");

    if (uploadArea && fileInput) {
        
        uploadArea.addEventListener("click", () => fileInput.click());

        fileInput.addEventListener("change", (e) => {
            if (e.target.files.length > 0) {
                subirArchivo(e.target.files[0]);
            }
        });

        uploadArea.addEventListener("dragover", (e) => {
            e.preventDefault();
            uploadArea.classList.add("dragover");
        });

        uploadArea.addEventListener("dragleave", () => {
            uploadArea.classList.remove("dragover");
        });

        uploadArea.addEventListener("drop", (e) => {
            e.preventDefault();
            uploadArea.classList.remove("dragover");
            if (e.dataTransfer.files.length > 0) {
                subirArchivo(e.dataTransfer.files[0]);
            }
        });
    }

    async function subirArchivo(archivo) {
        if (!archivo.name.endsWith(".csv")) {
            mostrarEstado("Solo se permiten archivos CSV", "error");
            return;
        }

        const formData = new FormData();
        formData.append("file", archivo);

        uploadArea.innerHTML = '<div class="spinner"></div><p>Subiendo archivo...</p>';

        try {
            const response = await fetch("/api/cargar-csv", {
                method: "POST",
                body: formData
            });

            const data = await response.json();

            if (response.ok) {
                mostrarEstado(data.message, "exito");
                actualizarTablaArchivos();
                // Recargar la página para mostrar nuevos datos
                setTimeout(() => location.reload(), 1000);
            } else {
                mostrarEstado(data.detail || "Error al subir archivo", "error");
                resetUploadArea();
            }
        } catch (error) {
            mostrarEstado("Error de conexión", "error");
            resetUploadArea();
        }
    }

    function resetUploadArea() {
        uploadArea.innerHTML = `
            <div class="upload-icon">📁</div>
            <p class="upload-text">Arrastra y suelta un archivo CSV aquí</p>
            <p class="upload-hint">o haz clic para seleccionar</p>
            <button class="boton-cargar">Cargar Archivo CSV</button>
        `;
    }

    function mostrarEstado(mensaje, tipo) {
        if (mensajeEstado) {
            mensajeEstado.textContent = mensaje;
            mensajeEstado.className = "estado-mensaje " + tipo;
            setTimeout(() => {
                mensajeEstado.className = "estado-mensaje";
            }, 5000);
        }
    }

    async function actualizarTablaArchivos() {
        try {
            const response = await fetch("/api/archivos");
            const data = await response.json();

            if (tablaArchivos && data.archivos) {
                let html = "";
                data.archivos.forEach(archivo => {
                    html += `<tr>
                        <td><span class="archivo-nombre">${archivo.nombre}</span></td>
                        <td>${archivo.fecha}</td>
                        <td>${archivo.hora}</td>
                        <td><span class="archivo-tag tag-csv">${archivo.filas} filas</span></td>
                    </tr>`;
                });
                tablaArchivos.innerHTML = html;
            }
        } catch (e) {
            console.error("Error actualizando tabla:", e);
        }
    }

    const contenedorGraficos = document.getElementById("contenedor-graficos");

    if (contenedorGraficos) {
        cargarTodosLosGraficos();
    }

    async function cargarTodosLosGraficos() {
        try {
            const response = await fetch("/api/archivos");
            const data = await response.json();

            if (data.archivos && data.archivos.length > 0) {
                data.archivos.forEach(archivo => {
                    crearSeccionGraficos(archivo.nombre);
                });
            } else {
                contenedorGraficos.innerHTML = `
                    <div class="panel-section" style="text-align:center; padding:60px;">
                        <div style="font-size:48px; margin-bottom:20px;">📊</div>
                        <h3>No hay archivos CSV cargados</h3>
                        <p style="color:#888; margin-top:10px;">
                            Ve al Panel de Control para cargar tu primer archivo CSV
                        </p>
                        <a href="/panel" class="boton-primario" style="display:inline-block; width:auto; margin-top:20px; text-decoration:none;">
                            Ir al Panel
                        </a>
                    </div>
                `;
            }
        } catch (error) {
            console.error("Error cargando gráficos:", error);
        }
    }

    function crearSeccionGraficos(nombreArchivo) {
        const seccion = document.createElement("div");
        seccion.className = "fade-in";
        seccion.style.marginBottom = "30px";

        seccion.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px;">
                <h3 style="font-size:18px; color:#2c3e50;">
                    📁 ${nombreArchivo}
                </h3>
                <a href="/api/descargar-csv/${nombreArchivo}" class="boton-secundario" style="font-size:12px; padding:6px 12px;">
                    ⬇ Descargar CSV
                </a>
            </div>
            <div class="graficos-grid" id="graficos-${nombreArchivo.replace(/[^a-zA-Z0-9]/g, '-')}">
                <div class="spinner"></div>
            </div>
            <hr style="border:none; border-top:1px solid #e0e0e0; margin:30px 0;">
        `;

        contenedorGraficos.appendChild(seccion);

        cargarGraficosArchivo(nombreArchivo, seccion);
    }

    async function cargarGraficosArchivo(nombreArchivo, seccion) {
        const containerId = "graficos-" + nombreArchivo.replace(/[^a-zA-Z0-9]/g, '-');
        const container = seccion.querySelector(`#${containerId}`);

        try {
            const response = await fetch(`/api/estadisticas/${nombreArchivo}`);
            const data = await response.json();

            if (!response.ok) {
                container.innerHTML = `<p style="color:#c33;">Error: ${data.detail}</p>`;
                return;
            }

            
            container.innerHTML = "";

            const colores = [
                '#6c5ce7', '#00b894', '#fdcb6e', '#e74c3c', 
                '#74b9ff', '#a29bfe', '#fab1a0', '#55efc4',
                '#ff7675', '#d63031', '#e84393', '#00cec9'
            ];

            const cardMarca = document.createElement("div");
            cardMarca.className = "grafico-card";
            cardMarca.innerHTML = `
                <div class="grafico-titulo">🍩 Distribución por Marca</div>
                <div class="chart-container">
                    <canvas id="chart-marca-${containerId}"></canvas>
                </div>
            `;
            container.appendChild(cardMarca);

            new Chart(document.getElementById(`chart-marca-${containerId}`), {
                type: 'doughnut',
                data: {
                    labels: data.marca.labels,
                    datasets: [{
                        data: data.marca.values,
                        backgroundColor: colores,
                        borderWidth: 2,
                        borderColor: '#fff'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { position: 'right', labels: { boxWidth: 15, font: { size: 11 } } }
                    }
                }
            });

            const cardTipo = document.createElement("div");
            cardTipo.className = "grafico-card";
            cardTipo.innerHTML = `
                <div class="grafico-titulo">📊 Cantidad por Tipo de Repuesto</div>
                <div class="chart-container">
                    <canvas id="chart-tipo-${containerId}"></canvas>
                </div>
            `;
            container.appendChild(cardTipo);

            new Chart(document.getElementById(`chart-tipo-${containerId}`), {
                type: 'bar',
                data: {
                    labels: data.tipo.labels,
                    datasets: [{
                        label: 'Cantidad',
                        data: data.tipo.values,
                        backgroundColor: '#6c5ce7',
                        borderRadius: 6,
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        y: { beginAtZero: true, grid: { color: '#f0f0f0' } },
                        x: { grid: { display: false } }
                    }
                }
            });

            const cardEstado = document.createElement("div");
            cardEstado.className = "grafico-card";
            cardEstado.innerHTML = `
                <div class="grafico-titulo">🥧 Distribución por Estado</div>
                <div class="chart-container">
                    <canvas id="chart-estado-${containerId}"></canvas>
                </div>
            `;
            container.appendChild(cardEstado);

            const coloresEstado = ['#00b894', '#fdcb6e', '#e74c3c'];
            new Chart(document.getElementById(`chart-estado-${containerId}`), {
                type: 'pie',
                data: {
                    labels: data.estado.labels,
                    datasets: [{
                        data: data.estado.values,
                        backgroundColor: coloresEstado,
                        borderWidth: 2,
                        borderColor: '#fff'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { position: 'right', labels: { boxWidth: 15, font: { size: 11 } } }
                    }
                }
            });

            const cardProveedor = document.createElement("div");
            cardProveedor.className = "grafico-card";
            cardProveedor.innerHTML = `
                <div class="grafico-titulo">🏭 Stock por Proveedor</div>
                <div class="chart-container">
                    <canvas id="chart-prov-${containerId}"></canvas>
                </div>
            `;
            container.appendChild(cardProveedor);

            new Chart(document.getElementById(`chart-prov-${containerId}`), {
                type: 'bar',
                data: {
                    labels: data.proveedor.labels,
                    datasets: [{
                        label: 'Stock Total',
                        data: data.proveedor.values,
                        backgroundColor: '#fdcb6e',
                        borderRadius: 6,
                    }]
                },
                options: {
                    indexAxis: 'y',
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        x: { beginAtZero: true, grid: { color: '#f0f0f0' } },
                        y: { grid: { display: false } }
                    }
                }
            });

            const cardResumen = document.createElement("div");
            cardResumen.className = "resumen-datos";
            cardResumen.style.gridColumn = "1 / -1";
            cardResumen.innerHTML = `
                <div class="section-title">📋 Resumen de Datos Importados</div>
                <div class="resumen-item">
                    <span class="resumen-label">Total Registros</span>
                    <span class="resumen-value">${data.resumen.total_registros.toLocaleString()}</span>
                </div>
                <div class="resumen-item">
                    <span class="resumen-label">Total Columnas</span>
                    <span class="resumen-value">${data.resumen.total_columnas}</span>
                </div>
                <div class="resumen-item">
                    <span class="resumen-label">Valor Total Stock</span>
                    <span class="resumen-value">$${data.resumen.valor_total.toLocaleString()}</span>
                </div>
                <div class="resumen-item">
                    <span class="resumen-label">Stock Total Unidades</span>
                    <span class="resumen-value">${data.resumen.stock_total.toLocaleString()}</span>
                </div>
                <div class="resumen-item">
                    <span class="resumen-label">Marcas Únicas</span>
                    <span class="resumen-value">${data.resumen.marcas_unicas}</span>
                </div>
                <div class="resumen-item">
                    <span class="resumen-label">Tipos de Repuesto</span>
                    <span class="resumen-value">${data.resumen.tipos_unicos}</span>
                </div>
            `;
            container.appendChild(cardResumen);

        } catch (error) {
            console.error("Error cargando gráficos:", error);
            container.innerHTML = `<p style="color:#c33;">Error al cargar estadísticas</p>`;
        }
    }

    const chartVentasStock = document.getElementById("chart-ventas-stock");
    if (chartVentasStock) {
        new Chart(chartVentasStock, {
            type: 'bar',
            data: {
                labels: ['Pantallas', 'Baterías', 'Cámaras', 'Flex', 'Altavoces', 'Micrófonos'],
                datasets: [{
                    label: 'Stock',
                    data: [500, 800, 300, 450, 600, 350],
                    backgroundColor: ['#e74c3c', '#74b9ff', '#fdcb6e', '#a29bfe', '#55efc4', '#ff7675'],
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { beginAtZero: true, grid: { color: '#f0f0f0' } },
                    x: { grid: { display: false } }
                }
            }
        });
    }

});
