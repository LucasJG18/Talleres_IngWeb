// Referencias a los elementos del DOM
const btnConsultar = document.getElementById("btnConsultar");
const estado = document.getElementById("estado");
const contenedorProductos = document.getElementById("productos");

const URL_PRODUCTOS = "https://dummyjson.com/products?limit=5";

// Función auxiliar para mostrar un mensaje de estado
function mostrarEstado(texto, tipo) {
  estado.textContent = texto;          // textContent: nunca inserta HTML
  estado.className = "estado visible " + tipo;
}

function ocultarEstado() {
  estado.textContent = "";
  estado.className = "estado";
}

// Limpia las tarjetas anteriores
function limpiarProductos() {
  while (contenedorProductos.firstChild) {
    contenedorProductos.removeChild(contenedorProductos.firstChild);
  }
}

// Crea una tarjeta de producto usando solo textContent (sin innerHTML)
function crearTarjeta(producto) {
  const tarjeta = document.createElement("article");
  tarjeta.className = "tarjeta";

  const categoria = document.createElement("span");
  categoria.className = "categoria";
  categoria.textContent = producto.category ?? "Sin categoría";

  const nombre = document.createElement("h2");
  nombre.className = "nombre";
  nombre.textContent = producto.title ?? "Producto sin nombre";

  const precio = document.createElement("p");
  precio.className = "precio";
  precio.textContent = "$" + Number(producto.price ?? 0).toFixed(2);

  tarjeta.appendChild(categoria);
  tarjeta.appendChild(nombre);
  tarjeta.appendChild(precio);

  return tarjeta;
}

// Función principal que consume la API
async function consultarProductos() {
  btnConsultar.disabled = true;
  limpiarProductos();
  mostrarEstado("Cargando productos...", "cargando");

  try {
    const respuesta = await fetch(URL_PRODUCTOS);

    // fetch no lanza error en 404/500: hay que revisar response.ok
    if (!respuesta.ok) {
      throw new Error("El servidor respondió con estado " + respuesta.status);
    }

    const datos = await respuesta.json();

    // Validación defensiva de la estructura esperada
    if (!datos || !Array.isArray(datos.products)) {
      throw new Error("La respuesta no tiene el formato esperado.");
    }

    if (datos.products.length === 0) {
      mostrarEstado("No se encontraron productos.", "vacio");
      return;
    }

    ocultarEstado();

    // Se muestran como máximo 5 productos
    datos.products.slice(0, 5).forEach(function (producto) {
      contenedorProductos.appendChild(crearTarjeta(producto));
    });
  } catch (error) {
    // Error de red, de estado HTTP o de formato
    mostrarEstado("Ocurrió un error al consultar la API: " + error.message, "error");
  } finally {
    btnConsultar.disabled = false;
  }
}

btnConsultar.addEventListener("click", consultarProductos);