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
const reference = source ? `Origen: ${source}.` : 'Origen: sitio web.';

if (source) {
    document.querySelectorAll('a[href^="https://wa.me/"]').forEach(link => {
        const url = new URL(link.href);
        url.searchParams.set('text', `${url.searchParams.get('text')}\n\n${reference}`);
        link.href = url.href;
    });
}

const choices = [...document.querySelectorAll('.service-choice')];
const panels = [...document.querySelectorAll('.price-panel')];
const estimate = document.querySelector('.estimate');
const empty = document.querySelector('#estimate-empty');
const selection = document.querySelector('#estimate-selection');
const total = document.querySelector('#estimate-total');
const totalLabel = document.querySelector('#estimate-label');
const totalPrice = document.querySelector('#estimate-price');
const photoNote = document.querySelector('#estimate-photo');
const dialog = document.querySelector('#quote-dialog');
const form = document.querySelector('#quote-form');
const quoteSummary = document.querySelector('#quote-summary');
const requestType = form.elements.requestType;
const dock = document.querySelector('#estimate-dock');
const maxQuantity = 99;

function selectCategory(service) {
    if (!panels.some(panel => panel.dataset.category === service)) return;
    for (const panel of panels) {
        panel.hidden = panel.dataset.category !== service;
    }
    for (const choice of choices) {
        if (choice.dataset.service === service) {
            choice.setAttribute('aria-current', 'true');
        } else {
            choice.removeAttribute('aria-current');
        }
    }
}

function formatPrice(min, max) {
    return min === max ? `$${min}` : `$${min}–$${max}`;
}

const items = panels.flatMap(panel => {
    const category = panel.querySelector('h3').textContent;
    return [...panel.querySelectorAll('.estimate-item')].map(row => {
        const title = row.querySelector('strong').textContent;
        const min = row.hasAttribute('data-price') ? Number(row.dataset.price) : null;
        const max = Number(row.dataset.maxPrice ?? min);

        const controls = document.createElement('div');
        controls.className = 'quantity';
        const remove = document.createElement('button');
        const input = document.createElement('input');
        const add = document.createElement('button');
        remove.type = add.type = 'button';
        remove.textContent = '−';
        add.textContent = '+';
        remove.setAttribute('aria-label', `Quitar una unidad de ${title}`);
        add.setAttribute('aria-label', `Agregar una unidad de ${title}`);
        input.type = 'number';
        input.inputMode = 'numeric';
        input.min = '0';
        input.max = String(maxQuantity);
        input.value = '0';
        input.setAttribute('aria-label', `Cantidad: ${category}, ${title}`);
        controls.append(remove, input, add);
        row.append(controls);

        const item = { category, title, min, max, quantity: 0 };
        remove.disabled = true;

        function setQuantity(value) {
            item.quantity = Math.min(maxQuantity, Math.max(0, Math.trunc(value) || 0));
            if (!(value === 0 && input.value === '') && input.value !== String(item.quantity)) {
                input.value = String(item.quantity);
            }
            remove.disabled = item.quantity === 0;
            add.disabled = item.quantity === maxQuantity;
            if ((remove.disabled && document.activeElement === remove) ||
                (add.disabled && document.activeElement === add)) input.focus();
            renderEstimate();
        }

        remove.addEventListener('click', () => setQuantity(item.quantity - 1));
        add.addEventListener('click', () => setQuantity(item.quantity + 1));
        input.addEventListener('input', () => {
            if (!input.validity.badInput) setQuantity(input.valueAsNumber || 0);
        });
        input.addEventListener('blur', () => {
            input.value = String(item.quantity);
        });
        return item;
    });
});

function calculateEstimate() {
    const selected = items.filter(item => item.quantity > 0);
    let count = 0;
    let min = 0;
    let max = 0;
    let hasPrice = false;
    let hasPhoto = false;
    const lines = selected.map(item => {
        count += item.quantity;
        const label = `${item.quantity} × ${item.category} · ${item.title}`;
        if (item.min === null) {
            hasPhoto = true;
            return { label, price: 'Por foto' };
        }
        hasPrice = true;
        const itemMin = item.min * item.quantity;
        const itemMax = item.max * item.quantity;
        min += itemMin;
        max += itemMax;
        return { label, price: formatPrice(itemMin, itemMax) };
    });
    return {
        lines,
        count,
        hasPrice,
        hasPhoto,
        label: hasPhoto && hasPrice ? 'Subtotal con tarifa' : 'Estimado',
        price: hasPrice ? formatPrice(min, max) : 'Por foto',
    };
}

function quantityLabel(count) {
    return count === 1 ? '1 pieza' : `${count} piezas`;
}

function renderEstimate() {
    const quote = calculateEstimate();
    const selected = quote.count > 0;
    empty.hidden = selected;
    selection.hidden = !selected;
    total.hidden = !selected;
    photoNote.hidden = !quote.hasPhoto;
    totalLabel.textContent = quote.hasPrice ? quote.label : 'Cotización';
    totalPrice.textContent = quote.price;
    dock.hidden = !selected;
    dock.textContent = `Ver estimado · ${quantityLabel(quote.count)}`;

    selection.replaceChildren(...quote.lines.map(line => {
        const row = document.createElement('li');
        const label = document.createElement('span');
        const price = document.createElement('strong');
        label.textContent = line.label;
        price.textContent = line.price;
        row.append(label, price);
        return row;
    }));
}

let initialService = params.get('servicio');
if (!initialService) {
    initialService = panels.find(panel => `#${panel.id}` === location.hash)?.dataset.category;
}
if (initialService === 'empresas') {
    requestType.value = 'empresa';
    initialService = 'sillas';
}

selectCategory(panels.some(panel => panel.dataset.category === initialService) ? initialService : 'sofas');
choices.forEach(choice => {
    choice.addEventListener('click', event => {
        event.preventDefault();
        selectCategory(choice.dataset.service);
    });
});
estimate.hidden = false;

function openQuote() {
    const quote = calculateEstimate();
    quoteSummary.hidden = !quote.count;
    quoteSummary.textContent = quote.count
        ? `${quantityLabel(quote.count)} · ${quote.hasPrice ? `${quote.label}: ${quote.price}` : 'Cotización por foto'}`
        : '';
    dialog.showModal();
}

document.querySelector('#open-quote').addEventListener('click', openQuote);
document.querySelector('#close-quote').addEventListener('click', () => dialog.close());
document.querySelector('[data-service="empresas"]').addEventListener('click', event => {
    event.preventDefault();
    requestType.value = 'empresa';
    if (!calculateEstimate().count) selectCategory('sillas');
    openQuote();
});

form.addEventListener('submit', event => {
    event.preventDefault();
    const quote = calculateEstimate();
    const scope = requestType.value === 'empresa' ? 'para mi empresa' : 'a domicilio';
    const lines = [
        `Hola, DL Clean. Quiero cotizar una limpieza ${scope}.`,
        ...quote.lines.map(line => `• ${line.label} · ${line.price}`),
        `Zona: ${form.elements.zone.value.trim()}`,
        `Horario preferido: ${form.elements.schedule.value}`,
    ];
    const details = form.elements.description.value.trim();
    if (details) lines.push(`Detalles: ${details}`);
    if (quote.hasPrice) lines.push(`${quote.label}: ${quote.price}`);
    if (quote.hasPhoto) lines.push('Adjuntaré las fotos de las piezas por cotizar.');
    lines.push('', reference);
    location.assign(`${whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`);
});

const comparison = document.querySelector('[data-comparison]');
const slider = comparison.querySelector('.comparison-slider');
const divider = comparison.querySelector('.comparison-divider');
const help = comparison.querySelector('.comparison-help');

function updateComparison() {
    comparison.style.setProperty('--split', `${slider.value}%`);
    slider.setAttribute('aria-valuetext', `${slider.value}% antes, ${100 - Number(slider.value)}% después`);
}

comparison.classList.add('is-interactive');
slider.hidden = divider.hidden = help.hidden = false;
slider.addEventListener('input', updateComparison);
updateComparison();
