const API = "http://localhost:3000";
const columnas = {
  pendiente: document.querySelector("#pendTasks"),
  en_proceso: document.querySelector("#prepTasks"),
  terminada: document.querySelector("#finishedTasks"),
};
const NOMBRES_ESTADO = { pendiente: "Pendiente", en_proceso: "En proceso", terminada: "Terminada" };
const SIGUIENTE_ESTADO = { pendiente: "en_proceso", en_proceso: "terminada", terminada: "pendiente" };

const formNewTask = document.querySelector("#formNewTask");
const nombreT = document.querySelector("#nombreS");
const descT = document.querySelector("#descripcionS");
const prioridadT = document.querySelector("#prioridadS");
const tasks = document.querySelector("#tareas");
const edit = document.querySelector(".editarr");
const filtroEstado = document.querySelector("select.filtroe");
const filtroPrioridad = document.querySelector("select.filtrop");
const buscador = document.querySelector("#buscador");
const crear = document.querySelector(".cnt")
const modal = document.querySelector("#newTask")
const cer = document.querySelector(".cerrarr")
const filtros = document.querySelector("#filtro")

let tareas = [];

function escapar(texto) {
  return String(texto).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

// Hace la petición y lanza un error si el servidor responde mal
async function api(ruta, method = "GET", datos) {
    const token = localStorage.getItem("token")
  const pet = await fetch(API + ruta, {
    method,
    headers: datos ? { "Content-Type": "application/json","Authorization":`Bearer ${token}` } : {"Authorization":`Bearer ${token}`},
    body: datos ? JSON.stringify(datos) : undefined,
  });
  const respuesta = await pet.json().catch(() => ({}));
    if(pet.status===401){
        window.location.replace("login.html")
    }
  if (!pet.ok) {
    throw new Error(respuesta.error || "Error del servidor");
  }
  return respuesta;
}

function avisar(error) {
  console.error(error);
  alert("No se pudo completar la acción: " + error.message);
}

function tarjeta(tarea) {
  return `
    <article class="tarea">
      <h2>${escapar(tarea.nombre)}</h2>
      <p>${escapar(tarea.descripcion)}</p>
      <p>Prioridad: ${escapar(tarea.prioridad)}</p>
      <p>Estado: ${NOMBRES_ESTADO[tarea.estado]}</p>
      <div class="tbut">
        <button class="cestado btn" data-id="${tarea.id}">Cambiar estado</button>
        <button class="editar btn" data-id="${tarea.id}">Editar tarea</button>
        <button class="delete btn" data-id="${tarea.id}">Borrar tarea</button>
      </div>
    </article>`;
}

// Dibuja lo que ya está en memoria, sin consultar al servidor
function pintarTareas() {
  const texto = buscador.value.toLowerCase();
  const visibles = tareas.filter((t) =>
    (filtroEstado.value === "todos" || filtroEstado.value === t.estado) &&
    (filtroPrioridad.value === "todos" || filtroPrioridad.value === t.prioridad) &&
    t.nombre.toLowerCase().includes(texto)
  );
  for (const [estado, columna] of Object.entries(columnas)) {
    columna.innerHTML = visibles.filter((t) => t.estado === estado).map(tarjeta).join("");
  }
}

async function mostrarTareas() {
  try {
    tareas = await api("/tareas");
    pintarTareas();
  } catch (error) {
    avisar(error);
  }
}

function editarTarea(tarea) {
  const opciones = ["baja", "media", "alta"]
    .map((p) => `<option value="${p}" ${tarea.prioridad === p ? "selected" : ""}>${p}</option>`)
    .join("");

  edit.innerHTML = `
    <form class="editForm f">
    <h2>Editar tarea</h2>
      <input id="newName" placeholder="Nombre" value="${escapar(tarea.nombre)}" required>
      <input id="newDesc" placeholder="Descripción" value="${escapar(tarea.descripcion)}" required>
      <p>Prioridad</p><select id="newPri">${opciones}</select>
      <button type="submit" class="btn submit">Guardar</button>
      <button type="button" class="cerrar btn submit">Cancelar</button>
    </form>`;
    edit.showModal()
  document.querySelector(".editForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await api(`/editar/${tarea.id}`, "PUT", {
        nombre: document.querySelector("#newName").value,
        descripcion: document.querySelector("#newDesc").value,
        prioridad: document.querySelector("#newPri").value,
      });
      edit.innerHTML = "";
      await mostrarTareas();
      edit.close()
    } catch (error) {
      avisar(error);
    }
  });
  document.querySelector(".cerrar").addEventListener("click",()=>{
    edit.innerHTML=""
    edit.close()
  })
  document.querySelector("#newName").focus();
}

formNewTask.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    await api("/newtask", "POST", {
      nombre: nombreT.value,
      descripcion: descT.value,
      prioridad: prioridadT.value,
    });
    formNewTask.reset();
    await mostrarTareas();
    modal.close()
  } catch (error) {
    avisar(error);
    modal.close()
  }
});



tasks.addEventListener("click", async (e) => {
  const boton = e.target.closest("button[data-id]");
  if (!boton) return;
  const tarea = tareas.find((t) => String(t.id) === boton.dataset.id);
  if (!tarea) return;

  try {
    if (boton.classList.contains("editar")) {
      editarTarea(tarea);
      return;
    }
    if (boton.classList.contains("cestado")) {
      await api(`/estado/${tarea.id}`, "PUT", { estado: SIGUIENTE_ESTADO[tarea.estado] });
    } else if (boton.classList.contains("delete")) {
      if (!confirm(`¿Borrar la tarea "${tarea.nombre}"?`)) return;
      await api(`/borrar/${tarea.id}`, "DELETE");
      edit.innerHTML = "";
    }
    await mostrarTareas();
  } catch (error) {
    avisar(error);
  }
});

cer.addEventListener("click",()=>{
    modal.close()
})

cerrar?.addEventListener("click",()=>{
    if(!confirm("Seguro?")){
        return
    }
    localStorage.removeItem("token")
    window.location.replace("login.html")
})

crear.addEventListener("click",()=>{
    modal.showModal();
})

const menu = document.querySelector(".mb")
menu.addEventListener("click",()=>{
    
    filtros.classList.toggle("activo")
})


filtroEstado.addEventListener("change", pintarTareas);
filtroPrioridad.addEventListener("change", pintarTareas);
buscador.addEventListener("input", pintarTareas);

mostrarTareas();