import { getMembers, createMember, deleteMember } from "./api.js";

// ---------------------------------------------------------------
// 1. Elementos de la página (los ids vienen de panel.html)
// ---------------------------------------------------------------
const formSocio = document.getElementById("formSocio");
const listaSocios = document.getElementById("listaSocios");
const btnInscribir = formSocio.querySelector('button[type="submit"]');

// ---------------------------------------------------------------
// 2. Mostrar un mensaje en la zona de la lista
//    (se usa para: cargando, vacío y error)
// ---------------------------------------------------------------
function mostrarMensaje(texto, clases) {
    listaSocios.replaceChildren(); // borra lo que hubiera
    const p = document.createElement("p");
    p.textContent = texto;
    p.className = clases;
    listaSocios.appendChild(p);
}

// ---------------------------------------------------------------
// 3. Crear la fila de un socio: nombre, documento, plan y Eliminar
// ---------------------------------------------------------------
function crearFila(socio) {
    const fila = document.createElement("div");
    fila.className =
        "flex items-center justify-between gap-4 border-b border-gray-200 py-3";

    const info = document.createElement("div");

    const nombre = document.createElement("p");
    nombre.className = "font-medium";
    nombre.textContent = socio.name;

    const detalle = document.createElement("p");
    detalle.className = "text-sm text-gray-600";
    detalle.textContent = `Documento: ${socio.document} · Plan: ${socio.plan}`;

    info.append(nombre, detalle);

    const btnEliminar = document.createElement("button");
    btnEliminar.type = "button";
    btnEliminar.textContent = "Eliminar";
    btnEliminar.className =
        "bg-red-600 text-white text-sm rounded px-3 py-1 hover:bg-red-700";
    btnEliminar.addEventListener("click", () => eliminarSocio(socio.id));

    fila.append(info, btnEliminar);
    return fila;
}

// ---------------------------------------------------------------
// 4. Cargar la lista (maneja los 4 estados de la pantalla)
// ---------------------------------------------------------------
async function cargarSocios() {
    // Estado 1: cargando
    mostrarMensaje("Cargando socios...", "text-gray-500");

    try {
        const socios = await getMembers();

        // Estado 2: sin socios
        if (socios.length === 0) {
            mostrarMensaje("No hay socios registrados", "text-gray-500");
            return;
        }

        // Estado 3: lista con socios
        listaSocios.replaceChildren(...socios.map(crearFila));
    } catch (error) {
        // Estado 4: la API no responde
        mostrarMensaje("No pudimos conectar con el servidor", "text-red-600");
    }
}

// ---------------------------------------------------------------
// 5. Inscribir un socio nuevo
// ---------------------------------------------------------------
formSocio.addEventListener("submit", async (evento) => {
    evento.preventDefault(); // evita que la página se recargue

    btnInscribir.disabled = true; // evita el doble envío

    try {
        await createMember({
            name: document.getElementById("nombre").value.trim(),
            document: document.getElementById("documento").value.trim(),
            birthDate: document.getElementById("fechaNacimiento").value,
            plan: document.getElementById("plan").value,
        });

        formSocio.reset();
        await cargarSocios();
    } finally {
        btnInscribir.disabled = false; // se reactiva pase lo que pase
    }
});

// ---------------------------------------------------------------
// 6. Eliminar un socio
// ---------------------------------------------------------------
async function eliminarSocio(id) {
    await deleteMember(id);
    await cargarSocios();
}

// ---------------------------------------------------------------
// 7. Al abrir el panel, cargar la lista
// ---------------------------------------------------------------
cargarSocios();