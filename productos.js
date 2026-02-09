let salto = 0;
const limite = 10;
let totalProductos = 0;
const tabla = document.getElementById('tablaProductos');
const btnAnterior = document.getElementById('anterior');
const btnSiguiente = document.getElementById('siguiente');
const indicadorPagina = document.getElementById('infoPagina');
const buscar = document.getElementById('busqueda');
const seleccionarCategoria = document.getElementById('selectCategoria');
const seleccionarOrden = document.getElementById('ordenar');
const btnNuevoProducto = document.getElementById('btnNuevo');
/* Para cragar los productos*/
async function cargarProductos() {
    const consulta = buscar.value;
    const categoria = seleccionarCategoria.value;
    const [ordenarPor, direccion] = seleccionarOrden.value.split('-');
    let url = `https://dummyjson.com/products?limit=${limite}&skip=${salto}`;
    if (ordenarPor && direccion) {
        url = `https://dummyjson.com/products?limit=${limite}&skip=${salto}&sortBy=${ordenarPor}&order=${direccion}`;
    }
    if (consulta) {
        url = `https://dummyjson.com/products/search?q=${consulta}&limit=${limite}&skip=${salto}`;
    } 
    else if (categoria) {
        url = `https://dummyjson.com/products/category/${categoria}?limit=${limite}&skip=${salto}`;
    }
    try {
        const respuesta = await fetch(url);
        const datos = await respuesta.json();
        totalProductos = datos.total || datos.products.length;
        renderizarTabla(datos.products);
        actualizarPaginacion();
    } catch (error) {
        console.error("Error al obtener datos:", error);
    }
}
function renderizarTabla(productos) {
    tabla.innerHTML = '';

    productos.forEach(prod => {
        const fila = document.createElement('tr');

        fila.innerHTML = `
            <td>${prod.id}</td>
            <td><img src="${prod.thumbnail}" class="img-thumb"></td>
            <td><strong>${prod.title}</strong></td>
            <td>$${prod.price}</td>
            <td><span class="badge">${prod.category}</span></td>
            <td class="actions">
                <button onclick="editarProducto(${prod.id})">Editar</button>
                <button onclick="eliminarProducto(${prod.id}, this)">Eliminar</button>
            </td>
        `;
        tabla.appendChild(fila);
    });
}
/*Cargar las categorias */
async function cargarCategorias() {
    try {
        const respuesta = await fetch('https://dummyjson.com/products/category-list');
        const categorias = await respuesta.json();

        categorias.forEach(cat => {
            const opcion = document.createElement('option');
            opcion.value = cat;
            opcion.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
            seleccionarCategoria.appendChild(opcion);
        });
    } catch (e) {
        console.error("Error al cargar categorías", e);
    }
}
/*Para crear producto */
btnNuevoProducto.onclick = async () => {
    const titulo = prompt("Nombre del producto:");
    const precio = prompt("Precio:");
    if (titulo && precio) {
        const respuesta = await fetch('https://dummyjson.com/products/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title: titulo,
                price: parseFloat(precio),
                category: 'general'
            })
        });
        const datos = await respuesta.json();
        alert(`Éxito: Producto "${datos.title}" creado con ID: ${datos.id} (Simulado)`);
        cargarProductos();
    }
};
/*Para editar producto */
async function editarProducto(id) {
    const nuevoNombre = prompt("Nuevo nombre para el producto:");

    if (nuevoNombre) {
        const respuesta = await fetch(`https://dummyjson.com/products/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: nuevoNombre })
        });
        const datos = await respuesta.json();
        alert(`Actualizado: ${datos.title} (Simulado)`);
        cargarProductos();
    }
}
/* Para eliminar producto */
function eliminarProducto(id, boton) {
    if (confirm(`¿Eliminar producto #${id}?`)) {
        fetch(`https://dummyjson.com/products/${id}`, { method: 'DELETE' })
            .then(respuesta => {
                if (respuesta.ok) {
                    boton.closest('tr').remove();
                    alert("Eliminado correctamente");
                }
            });
    }
}
/*La paginacion*/
function actualizarPaginacion() {
    const paginaActual = (salto / limite) + 1;
    const totalPaginas = Math.ceil(totalProductos / limite);

    indicadorPagina.textContent = `Página ${paginaActual} de ${totalPaginas || 1}`;

    btnAnterior.disabled = salto === 0;
    btnSiguiente.disabled = (salto + limite) >= totalProductos;
}
btnSiguiente.onclick = () => {
    salto += limite;
    cargarProductos();
};
btnAnterior.onclick = () => {
    salto -= limite;
    cargarProductos();
};
buscar.onkeypress = (e) => {
    if (e.key === 'Enter') {
        salto = 0;
        cargarProductos();
    }
};
seleccionarCategoria.onchange = () => {
    salto = 0;
    cargarProductos();
};
seleccionarOrden.onchange = () => {
    salto = 0;
    cargarProductos();
};
/*Aqui se inicializa */
cargarCategorias();
cargarProductos();