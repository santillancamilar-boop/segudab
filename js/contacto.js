/* Formulario de contacto: arma el mensaje y abre WhatsApp */
document.getElementById('contact-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const valor = (id) => document.getElementById(id).value.trim();
  const lineas = ['Hola Segudab, quiero hacer una consulta:', '', 'Nombre: ' + valor('nombre'), 'Teléfono: ' + valor('telefono')];
  if (valor('email')) lineas.push('Email: ' + valor('email'));
  lineas.push('', 'Mensaje:', valor('consulta'));
  window.open('https://wa.me/5491137286846?text=' + encodeURIComponent(lineas.join('\n')), '_blank', 'noopener');
});
