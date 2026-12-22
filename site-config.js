const SITE_CONFIG = {
    whatsapp: '50764033388',
    heroCase: 'sillon-marron',
    heroImages: { before: 'img/portada-antes.webp', after: 'img/portada-despues.webp' },
    // Las tarifas base vienen del catálogo anterior. Valida los extras y descuentos
    // con el negocio antes de cambiar offersConfirmed a true. ?demo=1 los muestra para revisión.
    offersConfirmed: false,
    maxQuantity: 30,
    sources: {
        instagram: 'Instagram', tiktok: 'TikTok', google: 'Google',
        aliados: 'Aliados', qr: 'QR',
    },
    services: [
        { id: 'sofas', label: 'Sofá', options: [
            { id: 'dos', label: '2 puestos', price: [35, 35] },
            { id: 'tres', label: '3 puestos', price: [45, 45] },
            { id: 'seccional', label: 'Seccional en L', price: [55, null] },
        ] },
        { id: 'colchones', label: 'Colchón', options: [
            { id: 'twin', label: 'Twin / ¾', price: [25, 25] },
            { id: 'full', label: 'Full / doble', price: [35, 35] },
            { id: 'queen', label: 'Queen', price: [45, 55] },
            { id: 'king', label: 'King', price: [45, 55] },
        ] },
        { id: 'sillas', label: 'Silla de comedor', options: [
            { id: 'asiento', label: 'Solo asiento', price: [5, 8] },
            { id: 'respaldo', label: 'Asiento y respaldo', price: [15, 15] },
        ] },
        { id: 'alfombras', label: 'Alfombra', options: [
            { id: 'pequena', label: 'Pequeña', price: [20, 20] },
            { id: 'mediana', label: 'Mediana o grande', price: null },
        ] },
        { id: 'autos', label: 'Interior de auto', options: [
            { id: 'sedan', label: 'Sedán', price: [55, 55] },
            { id: 'suv', label: 'SUV / 4×4', price: [75, 75] },
        ] },
    ],
    zones: [
        { id: 'panama', label: 'Ciudad de Panamá', note: 'Confirmamos cobertura y traslado según el barrio.' },
        { id: 'arraijan', label: 'Arraiján', note: 'Confirmamos cobertura y traslado según el sector.' },
        { id: 'chorrera', label: 'La Chorrera', note: 'Confirmamos cobertura y traslado según el sector.' },
        { id: 'oeste', label: 'Otro punto de Panamá Oeste', note: 'Indica el sector para revisar ruta y traslado.' },
        { id: 'otro', label: 'Otro punto', note: 'Indica el sector para consultar si podemos atenderte.' },
    ],
    // Cada extra se estima una vez por visita.
    extras: [
        { id: 'proteccion', label: 'Protección antimanchas', detail: 'Consulta si el repelente es compatible con la tela.', price: [12, 20] },
        { id: 'enzimas', label: 'Desodorización enzimática', detail: 'Para evaluar olores asociados a mascotas.', price: [10, 18] },
        { id: 'desinfeccion', label: 'Desinfección adicional', detail: 'Sujeta al material y al producto disponible.', price: [8, 15] },
    ],
    // Al elegir un combo se agregan las piezas que falten y el extra correspondiente.
    // Se aplica un solo descuento por visita y solo si el combo sigue completo.
    combos: [
        { id: 'sala-colchon', label: 'Sala + colchón', items: ['sofas:dos', 'colchones:twin'], saving: 5 },
        { id: 'mascotas', label: 'Hogar con mascotas', items: ['sofas:dos', 'alfombras:pequena'], extra: 'enzimas', saving: 6 },
        { id: 'auto-sofa', label: 'Auto + sofá', items: ['autos:sedan', 'sofas:dos'], saving: 8 },
    ],
    categories: [
        ['all', 'Todos'], ['sofas', 'Sofás'], ['colchones', 'Colchones'],
        ['sillas', 'Sillas y oficinas'], ['autos', 'Autos'],
    ],
    // Agrega material autorizado del mismo trabajo. Completa problema, técnica,
    // duración y testimonio solo cuando conozcas los datos de ese servicio.
    cases: [
        { id: 'sillon-marron', category: 'sofas', title: 'Sillón marrón', before: 'img/antes-sillonmarron.webp', after: 'img/despues-sillonmarron.webp', position: 'center 61%', problem: '', treatment: 'Limpieza de la tapicería', duration: '', testimonial: '' },
        { id: 'sillon-beige', category: 'sofas', title: 'Sillón beige', before: 'img/antes-sillon.webp', after: 'img/despues-sillon.webp', position: 'center 63%', problem: '', treatment: 'Limpieza de la tapicería', duration: '', testimonial: '' },
        { id: 'cojin', category: 'sillas', title: 'Cojín de asiento', before: 'img/antes-coguin.webp', after: 'img/despues-coguin.webp', position: 'center 60%', problem: '', treatment: 'Limpieza del asiento', duration: '', testimonial: '' },
    ],
};
