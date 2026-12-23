import { conectarResenas, configurado, tarjetaResena } from './supabase/resenas-client.js';

const form = document.querySelector('#resenas-form');
const alternativa = document.querySelector('#resenas-alternativa');
const estado = document.querySelector('#resenas-estado');
const lista = document.querySelector('#resenas-lista');

function mostrar(elemento, mensaje) {
  elemento.textContent = mensaje;
  elemento.hidden = false;
}

async function iniciar() {
  if (!configurado) {
    mostrar(estado, 'Por ahora puedes compartir tu experiencia por WhatsApp.');
    return;
  }

  mostrar(estado, 'Cargando reseñas…');
  try {
    const cliente = await conectarResenas();
    const { data, error } = await cliente.from('resenas_dlclean')
      .select('nombre,calificacion,comentario')
      .eq('estado', 'publicada')
      .order('created_at', { ascending: false })
      .limit(9);
    if (error) throw error;

    lista.replaceChildren(...data.map(tarjetaResena));
    if (data.length) estado.hidden = true;
    else mostrar(estado, 'Aún no hay reseñas publicadas.');
    form.addEventListener('submit', event => enviar(event, cliente));
    alternativa.hidden = true;
    form.hidden = false;
  } catch {
    mostrar(estado, 'Las reseñas no están disponibles en este momento.');
  }
}

async function enviar(event, cliente) {
  event.preventDefault();
  const boton = form.querySelector('button');
  if (boton.disabled) return;

  const datos = new FormData(form);
  const aviso = form.querySelector('#resena-respuesta');
  const nombre = datos.get('nombre').trim();
  const comentario = datos.get('comentario').trim();
  if (nombre.length < 2 || comentario.length < 10) {
    mostrar(aviso, 'Escribe al menos 2 caracteres en el nombre y 10 en la reseña.');
    return;
  }

  boton.disabled = true;
  mostrar(aviso, 'Enviando…');
  try {
    const { error } = await cliente.rpc('enviar_resena_dlclean', {
      p_nombre: nombre,
      p_calificacion: Number(datos.get('calificacion')),
      p_comentario: comentario,
      p_sitio: datos.get('sitio')
    });
    if (error) throw error;
    form.reset();
    mostrar(aviso, '¡Gracias! Recibimos tu reseña. Quedó pendiente de revisión.');
  } catch {
    mostrar(aviso, 'No pudimos enviar tu reseña. Intenta de nuevo en un momento.');
    alternativa.hidden = false;
  } finally {
    boton.disabled = false;
  }
}

iniciar();
