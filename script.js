const config = SITE_CONFIG;
const get = selector => document.querySelector(selector);
const params = new URLSearchParams(location.search);
const campaign = params.get('utm_source')?.toLowerCase();
const source = Object.hasOwn(config.sources, campaign) ? config.sources[campaign] : 'Sitio web';
const demo = params.get('demo') === '1' && !config.offersConfirmed;
const pricedOffers = config.offersConfirmed || demo;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
}

function whatsapp(lines) {
    const url = new URL(`https://wa.me/${config.whatsapp}`);
    url.searchParams.set('text', [...lines, '', `Origen: ${source}.`].join('\n'));
    return url.href;
}

const contactMessages = {
    photo: 'Hola, DL Clean. Quiero cotizar una limpieza. Les envío fotos de las piezas y mi zona para que me orienten.',
    business: 'Hola, DL Clean. Quisiera una cotización para mi empresa. Les comparto ubicación, cantidad de piezas y horarios disponibles.',
    general: 'Hola, DL Clean. Quiero consultar por una limpieza a domicilio.',
};

document.querySelectorAll('[data-contact]').forEach(link => {
    link.href = whatsapp([contactMessages[link.dataset.contact]]);
});

function comparison(work, hero = false) {
    const view = get('#comparison-template').content.firstElementChild.cloneNode(true);
    const range = view.querySelector('input');
    view.style.setProperty('--position', work.position || 'center');
    for (const stage of ['before', 'after']) {
        const image = view.querySelector(`.${stage}`);
        image.src = work[stage];
        image.alt = `${work.title} ${stage === 'before' ? 'antes' : 'después'} de la limpieza`;
        image.loading = hero ? 'eager' : 'lazy';
        image.decoding = 'async';
        if (hero) image.fetchPriority = 'high';
    }
    range.setAttribute('aria-label', `Comparar antes y después: ${work.title}`);
    const position = () => {
        view.style.setProperty('--split', `${range.value}%`);
        range.setAttribute('aria-valuetext', `${range.value}% antes, ${100 - range.value}% después`);
    };
    range.addEventListener('input', position);
    position();
    return view;
}

const hero = config.cases.find(work => work.id === config.heroCase);
if (hero) {
    const caption = element('p', `${hero.title} · Arrastra para comparar`, 'comparison-caption');
    get('#hero-result').append(comparison({ ...hero, ...config.heroImages }, true), caption);
}

const gallery = get('#cases');
const filterButtons = new Map();
function renderGallery(category) {
    filterButtons.forEach((button, id) => button.setAttribute('aria-pressed', id === category));
    const cases = config.cases.filter(work => category === 'all' || work.category === category);
    gallery.replaceChildren();
    get('#gallery-status').textContent = `${cases.length} trabajos disponibles`;

    if (!cases.length) {
        const empty = element('div', '', 'empty-gallery');
        const link = element('a', 'Consultar por WhatsApp ↗', 'under');
        link.href = whatsapp(['Hola, DL Clean. ¿Me pueden mostrar trabajos de esta categoría?', `Categoría: ${filterButtons.get(category).textContent}.`]);
        empty.append(element('p', 'Todavía no hay fotos publicadas en esta categoría.'), link);
        gallery.append(empty);
        return;
    }
    cases.forEach(work => {
        const card = element('article', '', 'case');
        const info = element('div', '', 'case-info');
        const facts = [work.problem, work.treatment, work.duration].filter(Boolean);
        info.append(element('h3', work.title), element('p', facts.join(' · ')));
        if (work.testimonial) info.append(element('blockquote', work.testimonial));
        card.append(comparison(work), info);
        gallery.append(card);
    });
}
config.categories.forEach(([id, label]) => {
    const button = element('button', label);
    button.type = 'button';
    button.addEventListener('click', () => renderGallery(id));
    filterButtons.set(id, button);
    get('#filters').append(button);
});
renderGallery('all');

const quote = get('#estimate');
const steps = [...quote.querySelectorAll('[data-step]')];
const indicators = [...quote.querySelectorAll('.progress li')];
const itemControls = new Map();
const extraControls = new Map();
const comboControls = new Map();
const zone = get('#zone');
const send = get('#send-quote');
const error = get('#form-error');
const receiptDetails = get('#receipt-details');
const desktopReceipt = matchMedia('(min-width: 840px)');
const updateReceiptDetails = () => { receiptDetails.open = desktopReceipt.matches; };
desktopReceipt.addEventListener('change', updateReceiptDetails);
updateReceiptDetails();
let step = 0;
let activeCombo = '';
let lastTotal = '';

const usd = new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', maximumFractionDigits: 0,
});
const dollars = price => usd.format(price);
function priceText(price) {
    if (!price) return 'Por confirmar';
    const [low, high] = price;
    if (high === null) return `Desde ${dollars(low)}`;
    return high === low ? dollars(low) : `${dollars(low)}–${dollars(high)}`;
}

function quantity(input) {
    return Math.max(0, Math.min(config.maxQuantity, Math.trunc(Number(input.value) || 0)));
}

config.services.forEach(service => {
    const group = element('details', '', 'item-group');
    group.open = service === config.services[0];
    group.append(element('summary', service.label));
    service.options.forEach(option => {
        const id = `${service.id}:${option.id}`;
        const row = element('div', '', 'item-row');
        const name = `${service.label}, ${option.label}`;
        const quantityBox = element('div', '', 'quantity');
        const input = element('input');
        input.type = 'number';
        input.min = 0;
        input.max = config.maxQuantity;
        input.value = 0;
        input.inputMode = 'numeric';
        input.setAttribute('aria-label', `Cantidad: ${name}`);
        input.addEventListener('input', updateQuote);
        input.addEventListener('change', () => {
            input.value = quantity(input);
            updateQuote();
        });

        function adjust(delta) {
            const button = element('button', delta < 0 ? '−' : '+');
            button.type = 'button';
            button.setAttribute('aria-label', `${delta < 0 ? 'Quitar' : 'Añadir'} ${name}`);
            button.addEventListener('click', () => {
                input.value = Math.max(0, Math.min(config.maxQuantity, quantity(input) + delta));
                updateQuote();
            });
            return button;
        }

        const minus = adjust(-1);
        const plus = adjust(1);
        quantityBox.append(minus, input, plus);
        const caption = element('div');
        caption.append(element('span', option.label), element('small', priceText(option.price)));
        row.append(caption, quantityBox);
        group.append(row);
        itemControls.set(id, { name, option, input, group, minus, plus });
    });
    get('#items').append(group);
});

zone.add(new Option('Selecciona una zona', ''));
config.zones.forEach(area => zone.add(new Option(area.label, area.id)));

config.extras.forEach(extra => {
    const label = element('label', '', 'extra');
    const box = element('input');
    box.type = 'checkbox';
    box.addEventListener('change', updateQuote);
    const content = element('span');
    content.append(element('strong', extra.label), element('small', extra.detail));
    label.append(box, content, element('span', pricedOffers ? priceText(extra.price) : 'Por confirmar', 'extra-price'));
    get('#extras').append(label);
    extraControls.set(extra.id, { extra, box });
});

function comboComplete(combo) {
    return combo.items.every(id => quantity(itemControls.get(id).input) > 0)
        && (!combo.extra || extraControls.get(combo.extra).box.checked);
}

config.combos.forEach(combo => {
    const button = element('button', '', 'combo');
    button.type = 'button';
    button.setAttribute('aria-pressed', 'false');
    button.append(element('strong', combo.label),
        element('small', pricedOffers ? `Ahorra ${dollars(combo.saving)}` : 'Consulta el precio del combo'));
    button.addEventListener('click', () => {
        combo.items.forEach(id => {
            const item = itemControls.get(id);
            item.input.value = Math.max(1, quantity(item.input));
            item.group.open = true;
        });
        if (combo.extra) extraControls.get(combo.extra).box.checked = true;
        activeCombo = combo.id;
        changeStep(0);
    });
    comboControls.set(combo.id, button);
    get('#combos').append(button);
});

function quoteState(showOfferPrices) {
    const pieces = Array.from(itemControls.values()).filter(item => quantity(item.input) > 0);
    const extras = Array.from(extraControls.values()).filter(({ box }) => box.checked);
    const combo = config.combos.find(candidate => candidate.id === activeCombo && comboComplete(candidate));
    const lines = pieces.map(({ name, option, input }) => {
        const count = quantity(input);
        return {
            label: `${count} × ${name}`,
            price: option.price && [option.price[0] * count, option.price[1] === null ? null : option.price[1] * count],
        };
    });
    extras.forEach(({ extra }) => lines.push({
        label: extra.label, price: showOfferPrices ? extra.price : null,
    }));
    const saving = combo && showOfferPrices ? combo.saving : 0;
    const minimum = lines.reduce((total, line) => total + (line.price?.[0] ?? 0), 0) - saving;
    const hasOpenPrice = lines.some(line => line.price === null || line.price[1] === null);
    const maximum = hasOpenPrice ? null : lines.reduce((total, line) => total + line.price[1], 0) - saving;
    const price = lines.some(line => line.price) ? [minimum, maximum] : null;

    return { pieces, extras, combo, lines, saving, price, hasOpenPrice };
}

function receiptLine(label, value) {
    const row = element('div', '', 'receipt-line');
    row.append(element('span', label), element('span', value));
    return row;
}

function updateQuote() {
    const estimate = quoteState(pricedOffers);
    if (!estimate.combo) activeCombo = '';
    comboControls.forEach((button, id) => button.setAttribute('aria-pressed', id === activeCombo));
    itemControls.forEach(({ input, minus, plus }) => {
        const count = quantity(input);
        minus.disabled = count === 0;
        plus.disabled = count === config.maxQuantity;
    });
    const lines = get('#receipt-lines');
    lines.replaceChildren(...estimate.lines.map(line => receiptLine(line.label, priceText(line.price))));
    if (estimate.saving) lines.append(receiptLine(`Ahorro · ${estimate.combo.label}`, `−${dollars(estimate.saving)}`));
    if (!estimate.lines.length) lines.append(element('p', 'Agrega una pieza para empezar.', 'hint'));
    const value = estimate.lines.length ? priceText(estimate.price) : '—';
    const output = get('#total');
    if (value !== lastTotal) {
        output.value = value;
        if (!reduceMotion) {
            output.animate([{ opacity: .5, transform: 'translateY(3px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 170 });
        }
        lastTotal = value;
    }

    const area = config.zones.find(item => item.id === zone.value);
    get('#zone-note').textContent = area?.note || 'El traslado se confirma con tu ubicación.';
    const estimateMessage = estimate.hasOpenPrice
        ? 'Hay servicios o extras por confirmar. Traslado sujeto a ubicación.'
        : 'Precio referencial. Traslado y total sujetos a confirmación.';
    get('#estimate-note').textContent = demo ? `Modo de prueba. Extras y descuentos de ejemplo. ${estimateMessage}` : estimateMessage;
    send.hidden = step !== 2 || !estimate.pieces.length || !area;

    if (!send.hidden) {
        const confirmedEstimate = demo ? quoteState(false) : estimate;
        const neighborhood = get('#neighborhood').value.trim();
        const note = get('#note').value.trim();
        const message = [
            'Hola, DL Clean. Quiero cotizar una limpieza a domicilio.',
            '',
            ...estimate.pieces.map(item => `• ${quantity(item.input)} × ${item.name}`),
            ...estimate.extras.map(({ extra }) => `• Extra: ${extra.label}`),
        ];
        if (estimate.combo) message.push(`Combo: ${estimate.combo.label}`);
        message.push(`Zona: ${area.label}${neighborhood ? ` · ${neighborhood}` : ''}`);
        if (note) message.push(`Detalle: ${note}`);
        if (confirmedEstimate.price) message.push(`Estimado web: ${priceText(confirmedEstimate.price)} (pendiente de confirmar).`);
        message.push('', 'Les adjunto fotos de las piezas para confirmar el precio y la disponibilidad.');
        send.href = whatsapp(message);
    }
}

function changeStep(next, focus = true) {
    step = next;
    steps.forEach((field, index) => {
        field.hidden = index !== step;
        field.disabled = index !== step;
        if (index === step) indicators[index].setAttribute('aria-current', 'step');
        else indicators[index].removeAttribute('aria-current');
    });
    get('#back').hidden = step === 0;
    get('#next').hidden = step === steps.length - 1;
    error.hidden = true;
    updateQuote();
    if (focus) steps[step].querySelector('legend').focus();
}

quote.addEventListener('submit', event => {
    event.preventDefault();
    if (step === 0 && !quoteState(false).pieces.length) {
        error.textContent = 'Agrega al menos una pieza para continuar.';
        error.hidden = false;
        return;
    }
    if (step < steps.length - 1) changeStep(step + 1);
    else if (!send.hidden) send.click();
});
get('#back').addEventListener('click', () => changeStep(step - 1));
zone.addEventListener('change', updateQuote);
get('#neighborhood').addEventListener('input', updateQuote);
get('#note').addEventListener('input', updateQuote);

const choice = config.services.find(service => service.id === params.get('servicio'));
if (choice) itemControls.get(`${choice.id}:${choice.options[0].id}`).group.open = true;
get('#quote-app').hidden = false;
changeStep(0, false);
if (params.get('servicio') === 'empresas' && location.hash === '#cotizar') {
    location.replace('#empresas');
}

if (!reduceMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(({ isIntersecting, target }) => {
            if (!isIntersecting) return;
            target.animate([{ opacity: .7, transform: 'translateY(7px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 320, easing: 'ease-out' });
            observer.unobserve(target);
        });
    }, { threshold: .25 });
    document.querySelectorAll('.phases li').forEach(phase => observer.observe(phase));
}
