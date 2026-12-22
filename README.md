# DL Clean

Sitio estático de limpieza de tapicería a domicilio en Panamá.

## Vista previa

Desde la raíz del repositorio:

```powershell
python -m http.server 8000
```

- Vista normal en http://localhost:8000/
- Prueba de extras y ahorro en http://localhost:8000/?demo=1#cotizar

En la vista normal se conservan las tarifas del catálogo anterior. Los precios abiertos, el traslado y los extras pendientes se confirman por WhatsApp. El modo de prueba muestra cifras de ejemplo y las excluye del mensaje de WhatsApp.

## Editar información

[site-config.js](site-config.js) centraliza el teléfono, los servicios y precios, la cobertura, los extras, los combos y los casos. Completa la ficha de cada trabajo con sus fotos y agrega el problema, tratamiento, tiempo y testimonio cuando estén registrados. Para activar un precio de extra o un ahorro del combo, confirma el alcance y los importes con DL Clean antes de activar `offersConfirmed`.

El cotizador calcula en el navegador y arma un borrador de WhatsApp. La persona adjunta las fotos y envía el mensaje desde su cuenta.

## Publicación

GitHub Pages publica desde `main` en https://leevansxcastrellon-tech.github.io/dlclean/. El rediseño se prepara en `rediseno/restauracion-textil`. Si cambia el dominio, actualiza la URL canónica, los metadatos sociales, el sitemap y la [guía de captación](marketing/captacion.md).

Los archivos históricos de Supabase se conservan fuera del flujo de la página.
