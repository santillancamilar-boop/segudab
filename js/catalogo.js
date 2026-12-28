/* Catálogo: filtros, ventana de producto y consulta por WhatsApp */
const WHATSAPP = '5491137286846';
let currentProduct = null;

let visibleProductCards = [];
let currentProductIndex = -1;
let searchTerm = '';

let currentGallery = [];
let galleryIndex = 0;

function formatPrice(value) { return Number(value).toLocaleString('es-AR'); }

// Abre WhatsApp con la consulta del producto ya escrita
function consultarPorWhatsApp(datos) {
  const lineas = ['Hola Segudab, quisiera consultar por este producto:', '', 'Producto: ' + datos.nombre];
  datos.opciones.forEach(([etiqueta, valor]) => lineas.push(etiqueta + ': ' + valor));
  lineas.push('Cantidad: ' + datos.cantidad);
  if (datos.precio > 0) lineas.push('Precio en la web: $' + formatPrice(datos.precio) + ' c/u');
  lineas.push('', '¿Me confirman stock, precio final y formas de pago?');
  window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(lineas.join('\n')), '_blank', 'noopener');
}

const sizeOptionsByCategory = {
  botas: ['38','39','40','41','42','43','44','45'],
  correajes: ['S','M','L','XL'],
  accesorios: ['Único'],
  indumentaria: ['S','M','L','XL','XXL'],
  zapatos: ['38','39','40','41','42','43','44','45'],
  borcegos: ['38','39','40','41','42','43','44','45'],
  botines: ['38','39','40','41','42','43','44','45'],
};

function updateGalleryArrows() {
  const prev = document.getElementById('gallery-prev-btn');
  const next = document.getElementById('gallery-next-btn');
  const show = currentGallery && currentGallery.length > 1;

  if (prev) prev.style.display = show ? 'flex' : 'none';
  if (next) next.style.display = show ? 'flex' : 'none';
}

function setGalleryIndex(idx) {
  const detailImage = document.getElementById('detail-image');
  if (!currentGallery || !currentGallery.length) return;

  galleryIndex = (idx + currentGallery.length) % currentGallery.length;
  const url = currentGallery[galleryIndex];

  if (detailImage && url) {
    detailImage.style.backgroundImage = `url('${url}')`;
    if (currentProduct) currentProduct.imageUrl = url;
  }
}

function showNextGallery() { setGalleryIndex(galleryIndex + 1); }
function showPrevGallery() { setGalleryIndex(galleryIndex - 1); }

let currentCard = null;
function openProductDetail(card) {
  currentCard = card;
  actualizarBarra();
  const overlay = document.getElementById('product-detail-overlay');
  const nameEl = card.querySelector('.product-name');
  const descEl = card.querySelector('.product-desc');
  const tagEl  = card.querySelector('.product-tag');
  const imgEl  = card.querySelector('.product-image img');

  const name = nameEl ? nameEl.textContent.trim() : '';
  const desc = descEl ? descEl.textContent.trim() : '';
  const tag  = tagEl ? tagEl.textContent.trim() : '';
  const cat  = card.dataset.category || '';
  const basePrice = Number(card.dataset.price || 0);
  const article = card.dataset.article || '';
  const stockTextFromCard = card.dataset.stock;

  const imageUrl = imgEl ? imgEl.dataset.foto : '';

  const modelOptionsRaw = card.dataset.modelOptions;
  const modelImagesRaw  = card.dataset.modelImages;
  const modelPricesRaw  = card.dataset.modelPrices;
  const modelColorsRaw  = card.dataset.modelColors;

  const modelOptions = modelOptionsRaw ? modelOptionsRaw.split('|').map(s => s.trim()).filter(Boolean) : null;
  const modelImages  = modelImagesRaw  ? modelImagesRaw.split('|').map(s => s.trim()).filter(Boolean) : null;
  const modelPrices  = modelPricesRaw  ? modelPricesRaw.split('|').map(s => Number(String(s).trim() || 0)) : null;
  const modelColors  = modelColorsRaw  ? modelColorsRaw.split('|').map(s => s.trim()) : null;

  const colorOptionsRaw = card.dataset.colorOptions;
  const colorOptions = colorOptionsRaw ? colorOptionsRaw.split('|').map(s => s.trim()).filter(Boolean) : null;

  function readColorBundle(colorName) {
    const key = (colorName || '').toLowerCase();
    const modelsRaw = card.dataset['colorModels' + key.charAt(0).toUpperCase() + key.slice(1)] || card.getAttribute('data-color-models-' + key);
    const pricesRaw = card.dataset['colorPrices' + key.charAt(0).toUpperCase() + key.slice(1)] || card.getAttribute('data-color-prices-' + key);
    const imagesRaw = card.dataset['colorImages' + key.charAt(0).toUpperCase() + key.slice(1)] || card.getAttribute('data-color-images-' + key);

    const models = modelsRaw ? String(modelsRaw).split('|').map(s => s.trim()).filter(Boolean) : [];
    const prices = pricesRaw ? String(pricesRaw).split('|').map(s => Number(String(s).trim() || 0)) : [];
    const images = imagesRaw ? String(imagesRaw).split('|').map(s => s.trim()).filter(Boolean) : [];
    return { models, prices, images };
  }

  currentProduct = {
    name,
    price: basePrice,
    category: cat,
    imageUrl,
    tag,
    desc,
    article,
    modelOptions,
    modelImages,
    modelPrices,
    modelColors,
    colorOptions,
    readColorBundle
  };

  if (!visibleProductCards.length) buildVisibleProductCards();
  currentProductIndex = visibleProductCards.indexOf(card);
  if (currentProductIndex === -1) {
    buildVisibleProductCards();
    currentProductIndex = visibleProductCards.indexOf(card);
  }

  const detailImage   = document.getElementById('detail-image');
  const detailTag     = document.getElementById('detail-tag');
  const detailName    = document.getElementById('detail-name');
  const detailDesc    = document.getElementById('detail-desc');
  const detailPrice   = document.getElementById('detail-price');
  const detailSize    = document.getElementById('detail-size');
  const detailQty     = document.getElementById('detail-qty');
  const detailStock   = document.getElementById('detail-stock');
  const sizeLabelEl   = document.getElementById('detail-size-label');

  const colorWrap   = document.getElementById('detail-color-wrap');
  const colorSelect = document.getElementById('detail-color');

  const talleWrap   = document.getElementById('detail-talle-wrap');
  const talleSelect = document.getElementById('detail-talle');

  if (colorWrap) colorWrap.style.display = 'none';
  if (colorSelect) colorSelect.innerHTML = '';

  if (talleWrap) talleWrap.style.display = 'none';
  if (talleSelect) talleSelect.innerHTML = '';

  detailSize.innerHTML = '';

  currentGallery = imageUrl ? [imageUrl] : [];
  detailImage.style.backgroundImage = imageUrl ? `url('${imageUrl}')` : 'none';
  updateGalleryArrows();

  detailTag.textContent = tag;
  detailName.textContent = name;
  const itemsEl = descEl ? descEl.querySelector('.desc-items') : null;
  if (itemsEl) detailDesc.innerHTML = itemsEl.outerHTML;
  else detailDesc.textContent = desc;

const relatedWrap = document.getElementById('detail-related-actions');
if (relatedWrap) {
  relatedWrap.innerHTML = '';

  if (article === 'ART-BOR-APOLO') {
const btnEco = document.createElement('button');
btnEco.type = 'button';
btnEco.textContent = '♻️ Ver versión ecológica';
btnEco.addEventListener('click', (e) => {
  e.preventDefault();
  e.stopPropagation();
  const target = document.querySelector('.product-card[data-article="ART-BOR-APOLO-ECO"]');
  if (target) openProductDetail(target);
});
relatedWrap.appendChild(btnEco);
  }

  if (article === 'ART-BOR-APOLO-ECO') {
const btnOrig = document.createElement('button');
btnOrig.type = 'button';
btnOrig.textContent = 'Ver versión estándar';
btnOrig.addEventListener('click', (e) => {
  e.preventDefault();
  e.stopPropagation();
  const target = document.querySelector('.product-card[data-article="ART-BOR-APOLO"]');
  if (target) openProductDetail(target);
});
relatedWrap.appendChild(btnOrig);
  }
}

  
  if (detailStock) {
    detailStock.textContent = stockTextFromCard
      ? stockTextFromCard
      : 'Stock a confirmar según talle y cantidad.';
  }

  function setDetailPrice(p) {
    const n = Number(p || 0);
    currentProduct.price = n;
    detailPrice.textContent = n > 0 ? ('$' + formatPrice(n)) : 'Consultar';
  }

  function setDetailImage(url) {
    if (!url) return;
    detailImage.style.backgroundImage = `url('${url}')`;
    currentProduct.imageUrl = url;
  }

  function fillTallesIfAny() {
    if (!talleWrap || !talleSelect) return;

    const customSizes = card.dataset.sizeOptions;
    if (!customSizes) {
      talleWrap.style.display = 'none';
      talleSelect.innerHTML = '';
      return;
    }

    
    const talles = customSizes.split(',').map(s => s.trim()).filter(Boolean);
    if (!talles.length) {
      talleWrap.style.display = 'none';
      talleSelect.innerHTML = '';
      return;
    }

    talleWrap.style.display = '';
    talleSelect.innerHTML = '';

    talles.forEach(t => {
      const opt = document.createElement('option');
      opt.value = t;
      opt.textContent = t;
      talleSelect.appendChild(opt);
    });

    talleSelect.selectedIndex = 0;
  }

  if (colorSelect) colorSelect.onchange = null;
  detailSize.onchange = null;

  if (Array.isArray(currentProduct.colorOptions) && currentProduct.colorOptions.length) {
    if (sizeLabelEl) sizeLabelEl.textContent = 'Modelo';
    fillTallesIfAny();

    if (colorWrap) {
      colorWrap.style.display = '';
    }

    colorSelect.innerHTML = '';
    currentProduct.colorOptions.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c;
      opt.textContent = c;
      colorSelect.appendChild(opt);
    });

    function applySelectedModelFromSize() {
      const opt = detailSize.options[detailSize.selectedIndex];
      if (!opt) return;

      const img = opt.dataset.img || '';
      const prc = opt.dataset.price ? Number(opt.dataset.price) : 0;

      currentGallery = img ? [img] : [];
      galleryIndex = 0;
      if (currentGallery[0]) setDetailImage(currentGallery[0]);
      updateGalleryArrows();

      setDetailPrice(prc);
    }

    function fillModelsForColor(colorName) {
      const bundle = currentProduct.readColorBundle(colorName);

      detailSize.innerHTML = '';
      bundle.models.forEach((m, idx) => {
        const opt = document.createElement('option');
        opt.value = m;
        opt.textContent = m;
        opt.dataset.price = String(bundle.prices[idx] ?? 0);
        opt.dataset.img = bundle.images[idx] ?? '';
        detailSize.appendChild(opt);
      });

      if (!detailSize.options.length) {
        currentGallery = currentProduct.imageUrl ? [currentProduct.imageUrl] : [];
        galleryIndex = 0;
        if (currentGallery[0]) setDetailImage(currentGallery[0]);
        updateGalleryArrows();
        setDetailPrice(currentProduct.price);
        return;
      }

      detailSize.selectedIndex = 0;
      applySelectedModelFromSize();
    }

    fillModelsForColor(colorSelect.value);

    colorSelect.onchange = () => fillModelsForColor(colorSelect.value);
    detailSize.onchange  = () => applySelectedModelFromSize();
  }
  else if (Array.isArray(currentProduct.modelOptions) && currentProduct.modelOptions.length) {
    if (sizeLabelEl) sizeLabelEl.textContent = 'Modelo';
    fillTallesIfAny();

    currentProduct.modelOptions.forEach((m, idx) => {
      const opt = document.createElement('option');
      opt.value = m;
      opt.textContent = m;

      const prc = currentProduct.modelPrices && currentProduct.modelPrices[idx] != null
        ? Number(currentProduct.modelPrices[idx] || 0)
        : currentProduct.price;

      const img = currentProduct.modelImages && currentProduct.modelImages[idx]
        ? currentProduct.modelImages[idx]
        : currentProduct.imageUrl;

      opt.dataset.price = String(prc);
      opt.dataset.img = img || '';
      detailSize.appendChild(opt);
    });

    function setColorsForModel(modelIndex) {
      if (!colorWrap || !colorSelect) return;

      const colorsStr = currentProduct.modelColors && currentProduct.modelColors[modelIndex]
        ? currentProduct.modelColors[modelIndex]
        : '';

      const colors = String(colorsStr).split(',').map(c => c.trim()).filter(Boolean);

      if (colors.length <= 1) {
        colorWrap.style.display = 'none';
        colorSelect.innerHTML = '';
        if (colors[0]) {
          const o = document.createElement('option');
          o.value = colors[0];
          o.textContent = colors[0];
          colorSelect.appendChild(o);
        }
        return;
      }

      colorWrap.style.display = '';
      colorSelect.innerHTML = '';
      colors.forEach(c => {
        const o = document.createElement('option');
        o.value = c;
        o.textContent = c;
        colorSelect.appendChild(o);
      });
    }

    function applySelectedModel() {
      const opt = detailSize.options[detailSize.selectedIndex];
      if (!opt) return;

      const img = opt.dataset.img || '';
      const prc = opt.dataset.price ? Number(opt.dataset.price) : 0;
      const model = (opt.value || '').trim().toLowerCase();

      if (model === 'arena' && card.dataset.galleryArena) {
        currentGallery = card.dataset.galleryArena.split('|').map(s => s.trim()).filter(Boolean);
      } else if (card.dataset.galleryDefault) {
        currentGallery = card.dataset.galleryDefault.split('|').map(s => s.trim()).filter(Boolean);
      } else {
        currentGallery = img ? [img] : [];
      }
      galleryIndex = 0;

      if (currentGallery[0]) setDetailImage(currentGallery[0]);
      updateGalleryArrows();

      setDetailPrice(prc);
      setColorsForModel(detailSize.selectedIndex);
    }

    // Foto según el color dentro de cada modelo (data-model-color-images="|Negro=url,Verde=url")
    const colorImgMaps = (card.dataset.modelColorImages || '').split('|').map(part => {
      const mapa = {};
      part.split(',').forEach(par => {
        const i = par.indexOf('=');
        if (i > 0) mapa[par.slice(0, i).trim().toLowerCase()] = par.slice(i + 1).trim();
      });
      return mapa;
    });
    function applyColorImage() {
      if (!colorSelect) return;
      const mapa = colorImgMaps[detailSize.selectedIndex];
      const url = mapa && mapa[(colorSelect.value || '').toLowerCase()];
      if (url) { currentGallery = [url]; galleryIndex = 0; setDetailImage(url); updateGalleryArrows(); }
    }

    applySelectedModel();
    applyColorImage();
    detailSize.onchange = () => { applySelectedModel(); applyColorImage(); };
    if (colorSelect && card.dataset.modelColorImages) colorSelect.onchange = applyColorImage;
  }
  else {
    if (sizeLabelEl) sizeLabelEl.textContent = 'Talle';
    if (talleWrap) talleWrap.style.display = 'none';
    if (talleSelect) talleSelect.innerHTML = '';

    const customSizes = card.dataset.sizeOptions;
    const options = customSizes
      ? customSizes.split(',').map(s => s.trim()).filter(Boolean)
      : (sizeOptionsByCategory[cat] || ['A coordinar']);

    options.forEach(talle => {
      const opt = document.createElement('option');
      opt.value = talle;
      opt.textContent = talle;
      detailSize.appendChild(opt);
    });

    currentGallery = imageUrl ? [imageUrl] : [];
    galleryIndex = 0;

    if (currentGallery[0]) setDetailImage(currentGallery[0]);
    updateGalleryArrows();

    setDetailPrice(currentProduct.price);
  }

  detailQty.value = 1;
  overlay.style.display = 'flex';
  overlay.scrollTop = 0;
  document.body.classList.add('sin-scroll');
}

function closeProductDetail() {
  const overlay = document.getElementById('product-detail-overlay');
  overlay.style.display = 'none';
  document.body.classList.remove('sin-scroll');
  currentProduct = null;
  currentProductIndex = -1;
  currentGallery = [];
  galleryIndex = 0;
  updateGalleryArrows();
}

function buildVisibleProductCards() {
  visibleProductCards = Array.from(document.querySelectorAll('.product-card'))
    .filter(card => card.style.display !== 'none');
}

// Producto de al lado. Si el filtro muestra un solo producto, sigue con todo el catálogo.
function productoVecino(paso) {
  if (!visibleProductCards.length) buildVisibleProductCards();
  const lista = visibleProductCards.length > 1 ? visibleProductCards : [...document.querySelectorAll('.product-card')];
  const actual = Math.max(0, lista.indexOf(currentCard));
  return lista[(actual + paso + lista.length) % lista.length];
}
const moverProducto = paso => openProductDetail(productoVecino(paso));

// Barra de abajo: muestra el nombre del producto anterior y del siguiente
function actualizarBarra() {
  [['anterior', -1], ['siguiente', 1]].forEach(([lado, paso]) => {
    const nombre = productoVecino(paso).querySelector('.product-name').textContent.trim();
    document.getElementById('nombre-' + lado).textContent = nombre;
    document.getElementById('detail-' + lado).setAttribute('aria-label', `Producto ${lado}: ${nombre}`);
  });
}
const showNextProduct = () => moverProducto(1);
const showPrevProduct = () => moverProducto(-1);

let currentCategory = 'all';
const filterButtons = document.querySelectorAll('.filter-btn');
const filterPrice = document.getElementById('filter-price');
const clearFiltersBtn = document.getElementById('clear-filters');

function updateProductCount() {
  const label = document.getElementById('product-count-text');
  const visible = visibleProductCards.length;
  if (label) label.textContent = visible === 1 ? 'Mostrando 1 producto' : `Mostrando ${visible} productos`;
}

function loadCategoryFromURL() {
  const params = new URLSearchParams(window.location.search);
  const cat = params.get('cat');
  if (!cat) return;

  const btn = document.querySelector(`.filter-btn[data-category="${cat}"]`);
  if (btn) {
    filterButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentCategory = cat;
  }
}

function applyFilters() {
  const priceFilter = filterPrice.value;
  const cards = document.querySelectorAll('.product-card');
  visibleProductCards = [];

  cards.forEach(card => {
    const cardCat = card.dataset.category;
    const priceValue = Number(card.dataset.price);
    let show = true;

    if (currentCategory === 'calzado') {
      if (!['zapatos','borcegos','botines','botas'].includes(cardCat)) show = false;
    } else if (currentCategory !== 'all' && cardCat !== currentCategory) {
      show = false;
    }

    if (priceFilter !== 'all') {
      if (priceFilter === 'low' && priceValue >= 20000) show = false;
      if (priceFilter === 'mid' && (priceValue < 20000 || priceValue > 40000)) show = false;
      if (priceFilter === 'high' && priceValue <= 40000) show = false;
    }

    if (searchTerm) {
      const nameEl = card.querySelector('.product-name');
      const descEl = card.querySelector('.product-desc');
      const text = ((nameEl ? nameEl.textContent : '') + ' ' + (descEl ? descEl.textContent : '')).toLowerCase();
      if (!text.includes(searchTerm)) show = false;
    }

    card.style.display = show ? '' : 'none';
    if (show) visibleProductCards.push(card);
  });

  updateProductCount();

  document.getElementById('sin-resultados').hidden = visibleProductCards.length > 0;

  // El cartel de la base se muestra solo si hay calzado a la vista
  const cartel = document.getElementById('cartel-calzado');
  if (cartel) cartel.hidden = !visibleProductCards.some(c => ['borcegos', 'botines', 'zapatos', 'botas'].includes(c.dataset.category));
}

filterButtons.forEach(btn => {
  const cat = btn.dataset.category;
  if (!cat) return;

  btn.addEventListener('click', () => {
    filterButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentCategory = btn.dataset.category;
    applyFilters();
  });
});

filterPrice.addEventListener('change', applyFilters);

if (clearFiltersBtn) {
  clearFiltersBtn.addEventListener('click', () => {
    currentCategory = 'all';
    const allBtn = document.querySelector('.filter-btn[data-category="all"]');
    if (allBtn) {
      filterButtons.forEach(b => b.classList.remove('active'));
      allBtn.classList.add('active');
    }
    filterPrice.value = 'all';
    const filterSearch = document.getElementById('filter-search');
    searchTerm = '';
    if (filterSearch) filterSearch.value = '';
    applyFilters();
  });
}

function setupProductDetailEvents() {
  const cards = document.querySelectorAll('.product-card');

  cards.forEach(card => {
    card.addEventListener('click', () => openProductDetail(card));

    const btn = card.querySelector('.btn-small');
    if (btn) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openProductDetail(card);
      });
    }
  });

  const overlay = document.getElementById('product-detail-overlay');
  const closeBtn = document.getElementById('detail-close-btn');
  const addBtn = document.getElementById('detail-add-btn');
  const prevBtn = document.getElementById('detail-prev-btn');
  const nextBtn = document.getElementById('detail-next-btn');

  const gPrev = document.getElementById('gallery-prev-btn');
  const gNext = document.getElementById('gallery-next-btn');

  if (closeBtn) closeBtn.addEventListener('click', closeProductDetail);

  if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); showPrevProduct(); });
  if (nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); showNextProduct(); });

  document.getElementById('detail-siguiente').addEventListener('click', () => { showNextProduct(); overlay.scrollTop = 0; });
  document.getElementById('detail-anterior').addEventListener('click', () => { showPrevProduct(); overlay.scrollTop = 0; });

  if (gPrev) gPrev.addEventListener('click', (e) => { e.stopPropagation(); showPrevGallery(); });
  if (gNext) gNext.addEventListener('click', (e) => { e.stopPropagation(); showNextGallery(); });

  if (overlay) {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeProductDetail();
    });
  }

  const detailImage = document.getElementById('detail-image');
  const zoomOverlay = document.getElementById('image-zoom-overlay');
  const zoomImage = document.getElementById('zoom-image');

  if (detailImage && zoomOverlay && zoomImage) {
    detailImage.addEventListener('click', () => {
      if (!currentProduct || !currentProduct.imageUrl) return;
      zoomImage.src = currentProduct.imageUrl;
      zoomOverlay.style.display = 'flex';
    });

    zoomOverlay.addEventListener('click', () => {
      zoomOverlay.style.display = 'none';
    });
  }

  document.addEventListener('keydown', (e) => {
    const overlayEl = document.getElementById('product-detail-overlay');
    const isDetailOpen = overlayEl && overlayEl.style.display === 'flex';

    if (e.key === 'Escape') {
      closeProductDetail();
      const zoomOverlayEl = document.getElementById('image-zoom-overlay');
      if (zoomOverlayEl) zoomOverlayEl.style.display = 'none';
    }

    if (isDetailOpen && e.key === 'ArrowRight') { e.preventDefault(); showNextProduct(); }
    if (isDetailOpen && e.key === 'ArrowLeft')  { e.preventDefault(); showPrevProduct(); }
  });

  if (addBtn) {
    addBtn.addEventListener('click', () => {
      if (!currentProduct) return;

      const detailSizeEl = document.getElementById('detail-size');
      const detailQtyEl  = document.getElementById('detail-qty');
      const colorEl = document.getElementById('detail-color');

      const modelOrSize = detailSizeEl ? (detailSizeEl.value || 'A coordinar') : 'A coordinar';

      const talleEl = document.getElementById('detail-talle');
      const talleWrapEl = document.getElementById('detail-talle-wrap');
      const talle = (talleWrapEl && talleWrapEl.style.display !== 'none' && talleEl && talleEl.options.length)
        ? (talleEl.value || '')
        : '';

      const color = (colorEl && colorEl.options.length) ? (colorEl.value || '') : '';

      const etiquetaEl = document.getElementById('detail-size-label');
      const opciones = [];
      if (modelOrSize) opciones.push([etiquetaEl ? etiquetaEl.textContent.trim() : 'Talle', modelOrSize]);
      if (talle) opciones.push(['Talle', talle]);
      if (color) opciones.push(['Color', color]);

      const qty = detailQtyEl ? Math.max(1, parseInt(detailQtyEl.value || '1', 10)) : 1;

      consultarPorWhatsApp({ nombre: currentProduct.name, opciones, cantidad: qty, precio: currentProduct.price });
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadCategoryFromURL();

  const filterSearch = document.getElementById('filter-search');
  if (filterSearch) {
    filterSearch.addEventListener('input', () => {
      searchTerm = filterSearch.value.toLowerCase().trim();
      applyFilters();
    });
  }

  applyFilters();
  setupProductDetailEvents();
  updateGalleryArrows();
});
document.querySelectorAll('.product-card').forEach(card => {
  card.addEventListener('click', () => {

document.querySelectorAll('.product-card.is-selected')
  .forEach(c => c.classList.remove('is-selected'));

card.classList.add('is-selected');
  });
});
