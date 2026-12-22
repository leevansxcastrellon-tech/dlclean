# DL Clean

Sitio estático de DL Clean, servicio de limpieza de tapicería a domicilio en Panamá. El catálogo, los resultados y los datos de contacto viven en `index.html`. La cotización abre un borrador en WhatsApp y la persona decide cuándo enviarlo. El sitio no recopila los datos del formulario en un servidor.

## Vista local

Desde la raíz del repositorio:

```powershell
python -m http.server 8000
```

Abre http://localhost:8000/. Revisa el catálogo, las fotos y la cotización. Los enlaces por servicio preseleccionan el formulario. Con JavaScript deshabilitado queda disponible el contacto directo.

## Publicación

GitHub Pages publica desde `main`. La dirección de producción es https://leevansxcastrellon-tech.github.io/dlclean/. Si cambia el dominio, actualiza la URL canónica, los metadatos sociales, los datos estructurados, el sitemap y los enlaces de campaña.

La sección de comentarios anterior dependía de Supabase y mostraba cinco estrellas para cada comentario sin preguntar por una calificación. La web ahora ofrece un enlace para recibir opiniones por WhatsApp. Los archivos de Supabase se conservan por compatibilidad histórica y la página ya no los carga. El despliegue estático no modifica permisos ni datos de Supabase.

Consulta [la guía de captación](marketing/captacion.md) para usar las piezas de redes, organizar consultas y contactar posibles aliados.
