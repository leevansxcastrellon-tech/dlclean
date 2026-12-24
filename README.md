# DL Clean

Sitio estático de DL Clean, servicio de limpieza de tapicería a domicilio en Panamá. El catálogo, los resultados y los datos de contacto viven en `index.html`. El cotizador suma las piezas con tarifa, calcula rangos y marca aquellas que requieren fotos. La solicitud abre un borrador en WhatsApp y la persona decide cuándo enviarlo. Las reseñas, cuando se habilitan, se guardan en Supabase.

## Vista local

Desde la raíz del repositorio:

```powershell
python -m http.server 8000
```

Abre http://localhost:8000/. Revisa el catálogo, las fotos y la cotización. Los enlaces de campaña con `?servicio=` abren la categoría indicada. Con JavaScript deshabilitado quedan disponibles las tarifas y el contacto directo.

## Publicación

GitHub Pages publica desde `main`. La dirección de producción es https://leevansxcastrellon-tech.github.io/dlclean/. Si cambia el dominio, actualiza la URL canónica, los metadatos sociales, los datos estructurados, el sitemap y los enlaces de campaña.

## Reseñas y moderación

La dirección del QR es `https://leevansxcastrellon-tech.github.io/dlclean/#dejar-resena`. El enlace abre el formulario. Las reseñas nuevas se guardan como pendientes y solo aparecen públicamente después de aprobarlas. Si la conexión está sin configurar o falla al abrir la sección, queda visible el enlace para enviar la opinión por WhatsApp.

Con acceso al proyecto, abre [la tabla de reseñas de Supabase](https://supabase.com/dashboard/project/ehfebwvxvtadecmftlwt/editor/44321?schema=public). Cambia `estado` a `publicada` para mostrar una reseña o a `pendiente` para ocultarla. Para eliminarla, selecciona su fila y pulsa **Delete**.

### Configuración y acceso al panel del sitio

1. En el SQL Editor del proyecto de Supabase, ejecuta `supabase/resenas.sql`.
2. Crea el usuario moderador desde **Authentication → Users**. En el SQL Editor, registra su UID como moderador. Sustituye el correo por el de la cuenta creada.

   ```sql
   insert into dlclean_private.moderadores_resenas (user_id)
   select id from auth.users where lower(email) = 'dlclean507@gmail.com'
   on conflict do nothing;
   ```

3. Deshabilita el registro abierto si el proyecto es exclusivo de las reseñas. Completa `supabase/resenas-config.js` con la URL del proyecto y su clave **publishable** o **anon**. Mantén las claves secretas, las contraseñas y las credenciales administrativas fuera del repositorio.
4. Una vez publicada la web, abre `administrar-resenas.html` e inicia sesión con el usuario moderador. Usa **Publicar**, **Ocultar** o **Eliminar** para revisar cada reseña. Antes de repartir el QR, comprueba que una reseña de prueba permanezca invisible hasta publicarla y elimínala al terminar.

La nueva tabla no comparte datos ni permisos con la integración anterior de opiniones.

Consulta [la guía de captación](marketing/captacion.md) para usar las piezas de redes, organizar consultas y contactar posibles aliados.
