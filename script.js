const quoteForm = document.querySelector('#quote-form');
const serviceField = quoteForm.elements.service;
const zoneField = quoteForm.elements.zone;
const detailsField = quoteForm.elements.description;
const whatsapp = 'https://wa.me/50764033388';
const params = new URLSearchParams(location.search);
const sourceNames = new Map([
    ['instagram', 'Instagram'],
    ['tiktok', 'TikTok'],
    ['google', 'Google'],
    ['aliados', 'Aliados'],
    ['qr', 'QR'],
]);
const source = sourceNames.get(params.get('utm_source')?.toLowerCase());

function selectService(value) {
    if (Array.from(serviceField.options).some(option => option.value === value)) {
        serviceField.value = value;
    }
}

selectService(params.get('servicio'));
quoteForm.hidden = false;

document.querySelectorAll('[data-service]').forEach(link => {
    link.addEventListener('click', () => {
        selectService(link.dataset.service);
        zoneField.focus({ preventScroll: true });
    });
});

const reference = source ? `Origen: ${source}.` : 'Origen: sitio web.';
if (source) {
    document.querySelectorAll('a[href^="https://wa.me/"]').forEach(link => {
        const url = new URL(link.href);
        url.searchParams.set('text', `${url.searchParams.get('text')}\n\n${reference}`);
        link.href = url.href;
    });
}

quoteForm.addEventListener('submit', event => {
    event.preventDefault();
    const lines = [
        'Hola, DL Clean. Quiero cotizar una limpieza.',
        `Servicio: ${serviceField.selectedOptions[0].textContent.trim()}`,
        `Zona: ${zoneField.value.trim()}`,
    ];
    const details = detailsField.value.trim();
    if (details) lines.push(`Detalles: ${details}`);
    lines.push('', reference);

    location.assign(`${whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`);
});
