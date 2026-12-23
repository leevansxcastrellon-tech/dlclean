import { conectarResenas, configurado, tarjetaResena } from './supabase/resenas-client.js';

const login = document.querySelector('#admin-login');
const panel = document.querySelector('#admin-panel');
const filtro = document.querySelector('#admin-filtro');
const lista = document.querySelector('#admin-lista');
const estado = document.querySelector('#admin-estado');
const mas = document.querySelector('#admin-mas');
const tamanoPagina = 25;
let cliente;
let limite = tamanoPagina;
let consulta = 0;

function mostrar(mensaje) {
  estado.textContent = mensaje;
  estado.hidden = !mensaje;
}

async function revisarSesion() {
  const { data, error } = await cliente.rpc('puede_moderar_resenas_dlclean');
  if (error || !data) {
    if (!error) await cliente.auth.signOut();
    login.hidden = false;
    panel.hidden = true;
    mostrar(error ? 'No se pudo verificar el acceso.' : 'Esta cuenta no tiene acceso a la moderación.');
    return;
  }
  login.hidden = true;
  panel.hidden = false;
  await cargar();
}

async function cargar() {
  const turno = ++consulta;
  const seleccion = filtro.value;
  mostrar('Cargando reseñas…');
  mas.hidden = true;
  const { data, error } = await cliente.from('resenas_dlclean')
    .select('id,nombre,calificacion,comentario,estado')
    .eq('estado', seleccion)
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(limite + 1);
  if (turno !== consulta) return;
  if (error) {
    lista.replaceChildren();
    mostrar('No pudimos cargar las reseñas.');
    return;
  }
  lista.replaceChildren(...data.slice(0, limite).map(fila));
  mas.hidden = data.length <= limite;
  mostrar(data.length ? '' : 'No hay reseñas en esta lista.');
}

function fila(resena) {
  const tarjeta = tarjetaResena(resena);
  const acciones = document.createElement('div');
  acciones.className = 'actions';
  const publicar = resena.estado === 'pendiente';
  const cambiar = document.createElement('button');
  cambiar.type = 'button';
  cambiar.className = 'button primary';
  cambiar.textContent = publicar ? 'Publicar' : 'Ocultar';
  cambiar.addEventListener('click', () => moderar(resena, publicar ? 'publicada' : 'pendiente', acciones));
  const borrar = document.createElement('button');
  borrar.type = 'button';
  borrar.className = 'button review-secondary';
  borrar.textContent = 'Eliminar';
  borrar.addEventListener('click', () => {
    if (confirm('¿Eliminar esta reseña definitivamente?')) moderar(resena, null, acciones);
  });
  acciones.append(cambiar, borrar);
  tarjeta.append(acciones);
  return tarjeta;
}

async function moderar(resena, nuevoEstado, acciones) {
  for (const boton of acciones.children) boton.disabled = true;
  const tabla = cliente.from('resenas_dlclean');
  const cambio = nuevoEstado ? tabla.update({ estado: nuevoEstado }) : tabla.delete();
  const { data, error } = await cambio.eq('id', resena.id).eq('estado', resena.estado).select('id');
  await cargar();
  if (error || !data?.length) mostrar('No se aplicó el cambio. Revisa la lista e inténtalo de nuevo.');
}

async function iniciar() {
  if (!configurado) {
    mostrar('Conecta Supabase para habilitar el acceso a la moderación.');
    return;
  }
  try {
    cliente = await conectarResenas();
    const { data, error } = await cliente.auth.getSession();
    if (error) throw error;
    if (data.session) await revisarSesion();
    else login.hidden = false;
  } catch {
    mostrar('No se pudo conectar con la administración de reseñas.');
  }
}

login.addEventListener('submit', async event => {
  event.preventDefault();
  const boton = login.querySelector('button');
  if (boton.disabled) return;
  const datos = new FormData(login);
  boton.disabled = true;
  mostrar('Verificando acceso…');
  try {
    const { error } = await cliente.auth.signInWithPassword({ email: datos.get('email').trim(), password: datos.get('password') });
    login.reset();
    if (error) mostrar('No se pudo iniciar sesión. Revisa tus datos.');
    else await revisarSesion();
  } catch {
    mostrar('No pudimos verificar tu acceso. Intenta de nuevo.');
  } finally {
    boton.disabled = false;
  }
});

document.querySelector('#admin-salir').addEventListener('click', async () => {
  const { error } = await cliente.auth.signOut();
  if (error) {
    mostrar('No se pudo cerrar la sesión. Intenta de nuevo.');
    return;
  }
  consulta++;
  lista.replaceChildren();
  panel.hidden = true;
  login.hidden = false;
  mostrar('');
});

filtro.addEventListener('change', () => {
  limite = tamanoPagina;
  cargar();
});
mas.addEventListener('click', () => {
  limite += tamanoPagina;
  cargar();
});
iniciar();
