const api = "https://dev.to/api/articles";
let codigosNotas = [];
let posicion = 0;
let cargando = false;

const contenedorNotas = document.getElementById("notas");
const mensaje = document.getElementById("mensaje");

async function consultar(url) {
    const respuesta = await fetch(url);
    if (!respuesta.ok) {
        throw new Error("Error en la API: " + respuesta.status);
    }
    return respuesta.json();
}

// Guarda los ids del listado sin repetirlos
async function obtenerListado() {
    const listado = await consultar(`${api}?page=1&per_page=20`);

    for (const articulo of listado) {
        if (!codigosNotas.includes(articulo.id)) {
            codigosNotas.push(articulo.id);
        }
    }
}

// Carga una sola nota
async function cargarNota() {
    cargando = true;
    mensaje.textContent = "Cargando nota...";

    try {
        if (codigosNotas.length === 0) {
            await obtenerListado();
        }

        const nota = await consultar(`${api}/${codigosNotas[posicion]}`);
        mostrarNota(nota);
        posicion++;
        cargando = false;

        if (posicion === codigosNotas.length) {
            mensaje.textContent = "No hay más notas";
        }
    } catch (error) {
        console.error(error);
        mensaje.textContent = "No se pudo cargar la nota, reintentando...";
        setTimeout(cargarNota, 5000);
    }
}

function mostrarNota(nota) {
    const imagen = nota.cover_image || nota.social_image;
    const fecha = new Date(nota.published_at).toLocaleDateString("es-HN", {
        day: "numeric", month: "long", year: "numeric"
    });
    const twitter = nota.user.twitter_username
        ? `<a href="https://x.com/${nota.user.twitter_username}" target="_blank">@${nota.user.twitter_username}</a>`
        : "No disponible";
    const github = nota.user.github_username
        ? `<a href="https://github.com/${nota.user.github_username}" target="_blank">@${nota.user.github_username}</a>`
        : "No disponible";
    const enlace = encodeURIComponent(nota.url);

    const articulo = document.createElement("article");
    articulo.className = "min-vh-100 py-4 border-bottom border-3";
    articulo.innerHTML = `
        <div class="col-lg-8">
            <p class="nota-categoria fw-bold text-uppercase mb-1"></p>
            <h1 class="fw-bold"></h1>
            <p class="nota-descripcion fs-5 fst-italic text-secondary"></p>
            <img class="img-fluid w-100 shadow" src="${imagen}" alt="Imagen de la nota">

            <div class="d-flex align-items-center gap-3 py-3 border-bottom">
                <img class="rounded-circle" src="${nota.user.profile_image}" alt="" width="50" height="50">
                <div class="nota-autor">
                    <strong></strong><br>
                    <small class="text-secondary">${fecha}</small>
                </div>
            </div>

            <div class="nota-contenido py-4 overflow-x-auto">${nota.body_html}</div>

            <div class="nota-redes py-3 border-top">
                <p class="fw-bold mb-2">Comparte esta nota:</p>
                <a class="btn" href="https://www.facebook.com/sharer/sharer.php?u=${enlace}" target="_blank" title="Facebook"><i class="fa-brands fa-facebook-f"></i></a>
                <a class="btn" href="https://api.whatsapp.com/send?text=${enlace}" target="_blank" title="WhatsApp"><i class="fa-brands fa-whatsapp"></i></a>
                <a class="btn" href="https://twitter.com/intent/tweet?url=${enlace}" target="_blank" title="X"><i class="fa-brands fa-x-twitter"></i></a>

                <p class="fw-bold mt-4 mb-2">Redes del autor:</p>
                <p class="mb-1"><i class="fa-brands fa-x-twitter" title="X"></i> ${twitter}</p>
                <p><i class="fa-brands fa-github" title="GitHub"></i> ${github}</p>
            </div>
        </div>
    `;

    articulo.querySelector(".nota-categoria").textContent = nota.tags.join(", ");
    articulo.querySelector("h1").textContent = nota.title;
    articulo.querySelector(".nota-descripcion").textContent = nota.description;
    articulo.querySelector(".nota-autor strong").textContent = nota.user.name;
    contenedorNotas.appendChild(articulo);
}

// Scroll infinito
window.addEventListener("scroll", function () {
    const distancia = mensaje.getBoundingClientRect().top - window.innerHeight;

    if (distancia < 500 && !cargando && posicion < codigosNotas.length) {
        cargarNota();
    }
});

// Primera nota
cargarNota();
