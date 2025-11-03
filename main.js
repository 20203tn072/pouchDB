const db = new PouchDB('tareas');
const inputName = document.getElementById('nombre');
const inputFecha = document.getElementById('fecha');
const btnAdd = document.getElementById('btnAdd');
const btnList = document.getElementById('btnList');
const lista = document.getElementById('lista');


btnAdd.addEventListener('click', async () => {
  const nombre = inputName.value && inputName.value.trim();
  const fecha = inputFecha.value || '';
  if (!nombre) return alert('Ingrese un nombre');

  const tarea = {
    _id: new Date().toISOString(),
    nombre,
    fecha,
    activo: true
  };

  try {
    await db.put(tarea);
    inputName.value = '';
    inputFecha.value = '';
    renderListado();
  } catch (err) {
    console.error(err);
    alert('Error al guardar tarea');
  }
});

btnList.addEventListener('click', () => renderListado());

async function renderListado() {
  try {
    const res = await db.allDocs({ include_docs: true, descending: true });
    const docs = res.rows.map(r => r.doc).sort((a,b) => (b._id > a._id ? 1 : -1));
    lista.innerHTML = '';
    if (!docs.length) {
      lista.innerHTML = '<p>No hay tareas.</p>';
      return;
    }
    docs.forEach(doc => {
      const container = document.createElement('div');
      container.className = 'tarea';
      const meta = document.createElement('div');
      meta.innerHTML = `<div class="meta"><strong>${escapeHtml(doc.nombre)}</strong><br/><small>${doc.fecha || ''}</small></div>`;
      const actions = document.createElement('div');
      const badge = document.createElement('span');
      badge.className = doc.activo ? 'badge-activo' : 'badge-inactivo';
      badge.textContent = doc.activo ? 'ACTIVO' : 'INACTIVO';

      const toggleBtn = document.createElement('button');
      toggleBtn.className = 'btn-small';
      toggleBtn.textContent = doc.activo ? 'Desactivar' : 'Activar';
      toggleBtn.addEventListener('click', async () => {
        await toggleStatus(doc._id);
      });

      actions.appendChild(badge);
      actions.appendChild(toggleBtn);
      container.appendChild(meta);
      container.appendChild(actions);
      lista.appendChild(container);
    });
  } catch (err) {
    console.error('Error listando tareas', err);
    lista.innerHTML = '<p>Error al leer tareas.</p>';
  }
}

async function toggleStatus(id) {
  try {
    const doc = await db.get(id);
    doc.activo = !doc.activo;
    await db.put(doc);
    renderListado();
  } catch (err) {
    console.error(err);
    alert('Error actualizando status');
  }
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[s]));
}

renderListado();