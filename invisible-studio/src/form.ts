declare global { interface Window { STUDIO_CONFIG?: { whatsapp?: string; email?: string; quoteValidityDays?: number } } }

export const SERVICES: Record<string, { from: number; items: string[] }> = {
  'Product Experience': { from: 600, items: ['Un producto interactivo en 3D', 'Exploración en 360°', 'Presentación visual personalizada', 'Puntos informativos interactivos', 'Enlace comercial', 'Adaptación a celulares y computadoras'] },
  'Industrial Experience': { from: 1200, items: ['Todo lo de Product Experience', 'Despiece tridimensional animado', 'Componentes seleccionables', 'Representación visual del funcionamiento', 'Personalización de identidad', 'Modo presentación comercial'] },
  'Immersive Showroom': { from: 2500, items: ['Showroom digital personalizado', 'Hasta tres productos interactivos', 'Navegación tridimensional', 'Catálogo técnico integrado', 'Experiencia comercial personalizada', 'Solicitud de cotizaciones'] },
  'Exhibition Experience': { from: 4000, items: ['Experiencia inmersiva personalizada', 'Modo pantalla completa', 'Compatibilidad con pantallas táctiles', 'Animaciones cinematográficas', 'Presentación automática', 'Personalización integral', 'Optimización para el evento'] },
};

export function initForm() {
  const cfg = window.STUDIO_CONFIG ?? {};
  const wa = (cfg.whatsapp ?? '').replace(/\D/g, '');
  const mail = (cfg.email ?? '').trim();
  const days = cfg.quoteValidityDays ?? 15;
  const form = document.getElementById('brief') as HTMLFormElement;
  const out = document.getElementById('proposal')!;
  const usd = (n: number) => `USD ${n.toLocaleString('es-AR')}`;

  const open = (url: string) => window.open(url, '_blank', 'noopener');
  document.querySelectorAll<HTMLAnchorElement>('[data-wa]').forEach((a) => {
    if (!wa) { a.hidden = true; return; }
    a.href = `https://wa.me/${wa}?text=${encodeURIComponent('Hola, quiero consultar por una experiencia 3D para mi producto.')}`;
  });

  document.querySelectorAll<HTMLElement>('[data-service]').forEach((b) => b.addEventListener('click', () => {
    (form.elements.namedItem('servicio') as HTMLSelectElement).value = b.dataset.service!;
    document.getElementById('contacto')!.scrollIntoView({ behavior: 'smooth' });
  }));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const s = SERVICES[d.servicio];
    const today = new Date();
    const until = new Date(today.getTime() + days * 864e5);
    const date = (x: Date) => x.toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' });
    const currency = d.pesos ? 'En pesos argentinos, con cotización a acordar y vigencia definida.' : 'En dólares estadounidenses.';
    const lines = [
      'INVISIBLE STUDIO · Propuesta comercial preliminar',
      `Fecha: ${date(today)} · Vigencia: ${days} días (hasta el ${date(until)})`,
      '',
      `Para: ${d.nombre}, ${d.empresa}`,
      `Industria: ${d.industria}`,
      `Producto: ${d.producto}`,
      `Presupuesto estimado del cliente: ${d.presupuesto}`,
      `WhatsApp: ${d.whatsapp} · Correo: ${d.correo}`,
      '',
      `Servicio: ${d.servicio}`,
      `Inversión orientativa: desde ${usd(s.from)}`,
      `Moneda: ${currency}`,
      '',
      'Incluye:',
      ...s.items.map((i) => `- ${i}`),
      '',
      'Condiciones propuestas:',
      '- Demostración inicial gratuita',
      `- 50% de anticipo (referencia: desde ${usd(s.from / 2)}) y 50% contra entrega y aceptación`,
      '- Alcance y plazos definidos por escrito',
      '- Dos rondas de modificaciones incluidas',
      '',
      'Valores orientativos según complejidad, modelos 3D disponibles y requisitos.',
      'Modelado desde cero, hardware, traslados e integraciones especiales se presupuestan aparte.',
      'Este documento no es un presupuesto definitivo ni una factura.',
    ];
    const text = lines.join('\n');
    out.hidden = false;
    out.querySelector('pre')!.textContent = text;
    const send = out.querySelector<HTMLButtonElement>('[data-send=wa]')!;
    const sendMail = out.querySelector<HTMLButtonElement>('[data-send=mail]')!;
    send.hidden = !wa;
    sendMail.hidden = !mail;
    send.onclick = () => open(`https://wa.me/${wa}?text=${encodeURIComponent(text)}`);
    sendMail.onclick = () => (location.href = `mailto:${mail}?subject=${encodeURIComponent(`Propuesta ${d.servicio} · ${d.empresa}`)}&body=${encodeURIComponent(text)}`);
    out.querySelector('.send-note')!.textContent = wa || mail
      ? 'Todavía no se envió nada. Elegí cómo hacernos llegar la propuesta.'
      : 'Todavía no se envió nada. Copiá la propuesta y hacésela llegar a tu contacto en el estudio.';
    const copy = out.querySelector<HTMLButtonElement>('[data-send=copy]')!;
    copy.textContent = 'Copiar texto';
    copy.onclick = async () => {
      try { await navigator.clipboard.writeText(text); copy.textContent = 'Copiado'; }
      catch { getSelection()!.selectAllChildren(out.querySelector('pre')!); copy.textContent = 'Seleccionado: copiá manualmente'; }
    };
    const print = out.querySelector<HTMLButtonElement>('[data-send=print]')!;
    print.hidden = window.self !== window.top; // Los visores embebidos suelen bloquear la impresión.
    print.onclick = () => window.print();
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}
