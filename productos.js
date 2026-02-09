const urlBase = "https://dummyjson.com/products";
const ITEMS_POR_PAGINA = 10;

let paginaActual = 0;
let totalProductos = 0;
let terminoBusqueda = "";
let categoriaFiltrada = "";
let campoOrden = "";
let tipoOrden = "";

// Carga automática al abrir la página
window.onload = () => {

    cargarCategorias();
    cargarProductos(0, "");
};

function cargarProductos(pagina, busqueda = "") {

    paginaActual = pagina;
    terminoBusqueda = busqueda.trim();

    // URL base 
    let url = `${urlBase}?limit=${ITEMS_POR_PAGINA}&skip=${pagina * ITEMS_POR_PAGINA}`;

    // Categoría
    if (categoriaFiltrada !== "") {
        url = `${urlBase}/category/${categoriaFiltrada}?limit=${ITEMS_POR_PAGINA}&skip=${pagina * ITEMS_POR_PAGINA}`;
    }

    // Búsqueda
    if (terminoBusqueda !== "") {
        url = `${urlBase}/search?q=${encodeURIComponent(terminoBusqueda)}&limit=${ITEMS_POR_PAGINA}&skip=${pagina * ITEMS_POR_PAGINA}`;
    }

    // Ordenamiento
    if (campoOrden !== "") {
        url += `&sortBy=${campoOrden}&order=${tipoOrden}`;
    }

    mostrarLoader();

    fetch(url)
        .then(respuesta => respuesta.json())
        .then(data => {

            totalProductos = data.total || 0;

            mostrarProductos(data.products || []);

            document.getElementById("paginacion").style.display = "block";
            actualizarInfoPaginacion();

            document.getElementById("btnAnterior").disabled = (paginaActual === 0);
            document.getElementById("btnSiguiente").disabled =
                ((paginaActual + 1) * ITEMS_POR_PAGINA >= totalProductos);
        })
        .catch(error => {

            console.error("Error:", error);

            document.getElementById("contenedor-productos").innerHTML =
                `<p style="color:red; text-align:center; font-size:1.2rem;">
                    Error al cargar los productos 😢
                </p>`;
        });
}

async function cargarCategorias() {

    try {

        const respuesta = await fetch(`${urlBase}/category-list`);
        const categorias = await respuesta.json();

        const select = document.getElementById("filtroCategoria");

        categorias.forEach(cat => {

            const option = document.createElement("option");
            option.value = cat;
            option.textContent = cat;

            select.appendChild(option);
        });

    } catch (error) {

        console.error("Error cargando categorías:", error);
    }
}

function aplicarOrden() {

    campoOrden = document.getElementById("ordenCampo").value;
    tipoOrden = document.getElementById("ordenTipo").value;

    paginaActual = 0;

    cargarProductos(0, terminoBusqueda);
}

function mostrarProductos(productos) {
    const contenedor = document.getElementById("contenedor-productos");
    contenedor.innerHTML = "";

    if (productos.length === 0) {
        contenedor.innerHTML = '<p style="text-align:center; font-size:1.3rem; color:#555; margin:40px 0;">No se encontraron productos 😔</p>';
        document.getElementById("paginacion").style.display = "none";
        return;
    }

    productos.forEach(producto => {
        const tarjeta = document.createElement("div");
        tarjeta.classList.add("product-card");
        tarjeta.style.cursor = "pointer";

        const imagen = producto.thumbnail || "img/17003579.png";

        tarjeta.innerHTML = `
            <img src="${imagen}" 
                alt="${producto.title}"
                class="producto-img"
                onerror="this.src='img/17003579.png'">

            <h3 class="practice-title">${producto.title}</h3>

            <p><strong>Precio:</strong> $${producto.price}</p>
            <p><strong>Categoría:</strong> ${producto.category}</p>
            <p><strong>Rating:</strong> ${producto.rating} ⭐</p>

            <div class="product-actions">
                <button class="btn btn-warning btn-sm btn-editar">
                    Editar
                </button>

                <button class="btn btn-danger btn-sm btn-eliminar">
                    Eliminar
                </button>
            </div>
        `;

        const btnEditar = tarjeta.querySelector(".btn-editar");
        const btnEliminar = tarjeta.querySelector(".btn-eliminar");

        btnEliminar.addEventListener("click", (e) => {
            e.stopPropagation();
            eliminarProducto(producto.id, tarjeta);
        });

        btnEditar.addEventListener("click", (e) => {
            e.stopPropagation();
            abrirModalEditar(producto);
        });

        tarjeta.onclick = () => {
            window.location.href = `detalles.html?id=${producto.id}`;
        };

        contenedor.appendChild(tarjeta);
    });
}

function cambiarPagina(delta) {
    const nuevaPagina = paginaActual + delta;
    if (nuevaPagina < 0 || nuevaPagina * ITEMS_POR_PAGINA >= totalProductos) return;
    cargarProductos(nuevaPagina, terminoBusqueda);
}

function actualizarInfoPaginacion() {
    const totalPaginas = Math.ceil(totalProductos / ITEMS_POR_PAGINA);
    const texto = terminoBusqueda
        ? `Resultados para "${terminoBusqueda}" - Página ${paginaActual + 1} de ${totalPaginas}`
        : `Página ${paginaActual + 1} de ${totalPaginas} (${totalProductos} productos)`;

    document.getElementById("infoPagina").textContent = texto;
}

function eliminarProducto(id, tarjetaHTML) {

    const confirmar = confirm("¿Seguro que deseas eliminar este producto?");

    if (!confirmar) return;

    fetch(`https://dummyjson.com/products/${id}`, {
        method: "DELETE",
    })
        .then(res => res.json())
        .then(data => {

            tarjetaHTML.remove();

            alert("Producto eliminado correctamente");

        })
        .catch(error => {
            console.error("Error al eliminar:", error);
            alert("No se pudo eliminar el producto");
        });
}


function mostrarLoader() {
    document.getElementById("contenedor-productos").innerHTML = `
        <div class="loader-container">
            <div class="spinner"></div>
        </div>
    `;
}

function crearProducto() {

    const titulo = document.getElementById("productoTitulo").value;
    const precio = document.getElementById("productoPrecio").value;

    fetch('https://dummyjson.com/products/add', {

        method: 'POST',
        headers: { 'Content-Type': 'application/json' },

        body: JSON.stringify({
            title: titulo,
            price: Number(precio)
        })

    })
        .then(res => res.json())
        .then(data => {

            alert("Producto creado correctamente");

            cerrarModal();

            cargarProductos(paginaActual, terminoBusqueda);
        })
        .catch(err => {
            console.error(err);
            alert("Error al crear producto");
        });
}


function abrirModalEditar(producto) {
    document.getElementById("modalProducto").classList.remove("hidden");
    document.getElementById("modalTitulo").textContent = "Editar producto";

    document.getElementById("productoId").value = producto.id;
    document.getElementById("productoTitulo").value = producto.title;
    document.getElementById("productoPrecio").value = producto.price;
}

function abrirModalAgregar() {

    document.getElementById("modalProducto")
        .classList.remove("hidden");

    document.getElementById("modalTitulo")
        .textContent = "Agregar producto";

    document.getElementById("productoId").value = "";
    document.getElementById("productoTitulo").value = "";
    document.getElementById("productoPrecio").value = "";
}


function cerrarModal() {

    document.getElementById("modalProducto")
        .classList.add("hidden");

    document.getElementById("formProducto").reset();
}


// Eventos
document.getElementById("btnBuscar").addEventListener("click", () => {

    categoriaFiltrada = "";
    document.getElementById("filtroCategoria").value = "";

    const valor = document.getElementById("busqueda").value.trim();

    cargarProductos(0, valor);
});

document.getElementById("btnLimpiar").addEventListener("click", () => {

    document.getElementById("busqueda").value = "";
    document.getElementById("filtroCategoria").value = "";

    categoriaFiltrada = "";
    campoOrden = "";
    tipoOrden = "";

    document.getElementById("ordenCampo").value = "";
    document.getElementById("ordenTipo").value = "asc";

    cargarProductos(0, "");
});

document.getElementById("btnAgregar")
    .addEventListener("click", abrirModalAgregar);

document.getElementById("busqueda").addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        const valor = document.getElementById("busqueda").value.trim();
        cargarProductos(0, valor);
    }
});

document.getElementById("filtroCategoria")
    .addEventListener("change", (e) => {

        categoriaFiltrada = e.target.value;

        paginaActual = 0;

        cargarProductos(0, terminoBusqueda);
    });

document.getElementById("formProducto")
    .addEventListener("submit", async function (e) {

        e.preventDefault();

        const id = document.getElementById("productoId").value;
        const titulo = document.getElementById("productoTitulo").value;
        const precio = document.getElementById("productoPrecio").value;

        try {

            let url = "https://dummyjson.com/products/add";
            let method = "POST";

            if (id) {
                url = `https://dummyjson.com/products/${id}`;
                method = "PUT";
            }

            const respuesta = await fetch(url, {
                method: method,
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    title: titulo,
                    price: Number(precio)
                }),
            });

            const data = await respuesta.json();

            alert(
                id
                    ? "Producto actualizado correctamente"
                    : "Producto agregado correctamente "
            );

            cerrarModal();
            cargarProductos(paginaActual, terminoBusqueda);

        } catch (error) {
            console.error("Error:", error);
            alert("Ocurrió un error al guardar el producto");
        }
    });

document.getElementById("ordenCampo")
    .addEventListener("change", aplicarOrden);

document.getElementById("ordenTipo")
    .addEventListener("change", aplicarOrden);

document.getElementById("btnCancelar")
    .addEventListener("click", cerrarModal);

document.getElementById("modalProducto")
    .addEventListener("click", function (e) {

        if (e.target === this) {
            cerrarModal();
        }
    });