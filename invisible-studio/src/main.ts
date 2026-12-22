import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import '@fontsource-variable/inter-tight';
import './styles.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initHero } from './hero';
import { initDemo } from './demo';
import { initIndustries } from './industries';
import { initForm } from './form';

gsap.registerPlugin(ScrollTrigger);
initForm();

const fallback = (id: string) => {
  const el = document.getElementById(id);
  el?.insertAdjacentHTML('beforeend', '<p class="no-gl">Tu navegador no pudo iniciar gráficos 3D. Probá con otro navegador o activá la aceleración por hardware.</p>');
};
const safe = (fn: () => void, id: string) => { try { fn(); } catch (e) { console.error(e); fallback(id); } };

safe(initHero, 'hero-stage');
// Las escenas siguientes se crean al acercarse, para no frenar la carga inicial.
const lazy = (id: string, fn: () => void) => {
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    safe(fn, id);
  }, { rootMargin: '900px' });
  io.observe(document.getElementById(id)!);
};
lazy('demo-app', initDemo);
lazy('ind-stage', initIndustries);

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  gsap.utils.toArray<HTMLElement>('.reveal').forEach((el) =>
    gsap.from(el, { y: 48, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
}
const top = document.querySelector('.top')!;
addEventListener('scroll', () => top.classList.toggle('scrolled', scrollY > 40), { passive: true });
