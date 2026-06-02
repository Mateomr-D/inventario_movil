document.addEventListener("DOMContentLoaded", () => {
    const formularioLogin = document.getElementById("formulario-login");
    const formularioRegistro = document.getElementById("formulario-registro");
    const mensajeError = document.getElementById("mensaje-error");
    const mensajeExito = document.getElementById("mensaje-exito");


    if (formularioLogin) {
        formularioLogin.addEventListener("submit", async (e) => {
            e.preventDefault();
            mensajeError.classList.add("oculto");

            const formData = new FormData(formularioLogin);

            try {
                const response = await fetch("/api/login", {
                    method: "POST",
                    body: formData
                });

                const data = await response.json();

                if (response.ok) {
                    window.location.href = "/panel";
                } else {
                    mostrarMensaje(mensajeError, data.detail || "Error al iniciar sesión.");
                }
            } catch (error) {
                mostrarMensaje(mensajeError, "Error de conexión con el servidor.");
            }
        });
    }

    if (formularioRegistro) {
        formularioRegistro.addEventListener("submit", async (e) => {
            e.preventDefault();
            mensajeError.classList.add("oculto");
            if (mensajeExito) mensajeExito.classList.add("oculto");

            const formData = new FormData(formularioRegistro);

            try {
                const response = await fetch("/api/registro", {
                    method: "POST",
                    body: formData
                });

                const data = await response.json();

                if (response.ok) {
                    mostrarMensaje(mensajeExito, "¡Registro exitoso! Redirigiendo al login...");
                    formularioRegistro.reset();
                    setTimeout(() => {
                        window.location.href = "/login";
                    }, 2000);
                } else {
                    mostrarMensaje(mensajeError, data.detail || "Error al registrar el usuario.");
                }
            } catch (error) {
                mostrarMensaje(mensajeError, "Error de conexión con el servidor.");
            }
        });
    }

    function mostrarMensaje(elemento, texto) {
        if (elemento) {
            elemento.textContent = texto;
            elemento.classList.remove("oculto");
        }
    }
});
