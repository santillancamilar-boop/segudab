/* Menú, aparición al bajar y año del pie (todas las páginas) */
(() => {
  const encabezado = document.getElementById('site-header');
  const boton = document.getElementById('mobile-toggle');
  const nav = document.getElementById('main-nav');
  const fondo = document.getElementById('nav-overlay');
  const item = document.getElementById('nav-products');
  const enlace = document.getElementById('products-link');
  const esCelular = () => window.matchMedia('(max-width: 980px)').matches;

  function abrirMenu(abierto) {
    encabezado.classList.toggle('nav-open', abierto);
    document.body.classList.toggle('sin-scroll', abierto);
    boton.setAttribute('aria-expanded', String(abierto));
    boton.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
    if (!abierto) abrirCatalogo(false);
  }
  function abrirCatalogo(abierto) {
    item.classList.toggle('open', abierto);
    enlace.setAttribute('aria-expanded', String(abierto));
  }

  boton.addEventListener('click', () => abrirMenu(!encabezado.classList.contains('nav-open')));
  fondo.addEventListener('click', () => abrirMenu(false));
  nav.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a || !esCelular()) return;
    if (a === enlace) { e.preventDefault(); abrirCatalogo(!item.classList.contains('open')); }
    else abrirMenu(false);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') abrirMenu(false); });
  window.addEventListener('resize', () => { if (!esCelular() && encabezado.classList.contains('nav-open')) abrirMenu(false); });

  document.querySelectorAll('[data-anio]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    const obs = new IntersectionObserver((entradas) => entradas.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('visto'); obs.unobserve(en.target); }
    }), { rootMargin: '0px 0px -40px' });
    document.querySelectorAll('.aparece').forEach((el) => obs.observe(el));
  }
})();
