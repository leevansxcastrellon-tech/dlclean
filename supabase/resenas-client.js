import { url, publishableKey } from './resenas-config.js';

export const configurado = Boolean(url && publishableKey);

export async function conectarResenas() {
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/+esm');
  return createClient(url, publishableKey);
}

export function tarjetaResena(resena) {
  const tarjeta = document.createElement('article');
  tarjeta.className = 'review-card';
  const nombre = document.createElement('strong');
  nombre.textContent = resena.nombre;
  const estrellas = document.createElement('span');
  estrellas.className = 'review-stars';
  estrellas.setAttribute('role', 'img');
  estrellas.setAttribute('aria-label', `${resena.calificacion} de 5 estrellas`);
  estrellas.textContent = '★'.repeat(resena.calificacion) + '☆'.repeat(5 - resena.calificacion);
  const comentario = document.createElement('p');
  comentario.textContent = resena.comentario;
  tarjeta.append(nombre, estrellas, comentario);
  return tarjeta;
}
