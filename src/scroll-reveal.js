// Progressive enhancement: content stays visible without JavaScript or motion support.
export function mountScrollReveals(root = document) {
  if (!('IntersectionObserver' in window) || !Element.prototype.animate) return () => {};
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const selectors = [
    '.hero .lead', '.hero .actions', '.heroVisual', '.hero-visual',
    '.split-title', '.service-row', '.problem-item', '.offer-note > div',
    '.proof-grid > article', '.about-grid > div', '.about-visual',
    '.personal-strip > figure', '.ribbon-inner > div', '.faq-grid > div',
    '.contact-grid > div', '.article-grid > *', '.deliverable', '.education-card',
    'section > .wrap > h2', 'section > .wrap > .intro',
    '.grid3 > article', '.proofGrid > article', '.profileCard',
    '.formGrid > div', '.talk > div'
  ];
  const candidates = [...root.querySelectorAll(selectors.join(','))];
  const targets = candidates.filter(el => !el.closest('[data-scroll-story]') &&
    !candidates.some(parent => parent !== el && parent.contains(el)));
  const animations = new Set();
  const observer = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
    visible.forEach((entry, index) => {
      observer.unobserve(entry.target);
      if (motion.matches || entry.target.contains(document.activeElement)) return;
      const compact = window.matchMedia('(max-width: 760px)').matches;
      const animation = entry.target.animate([
        { opacity: 0, translate: compact ? '0 12px' : '0 24px' },
        { opacity: 1, translate: '0 0' }
      ], {
        duration: compact ? 450 : 650,
        delay: Math.min(index, 2) * (compact ? 45 : 75),
        easing: 'cubic-bezier(.22,1,.36,1)',
        fill: 'backwards'
      });
      animations.add(animation);
      animation.onfinish = () => animations.delete(animation);
      animation.oncancel = () => animations.delete(animation);
    });
  }, { threshold: 0, rootMargin: '0px 0px -24px 0px' });
  if (!motion.matches) targets.forEach(target => observer.observe(target));
  const stop = () => {
    observer.disconnect();
    animations.forEach(animation => animation.cancel());
    animations.clear();
  };
  const changed = () => { if (motion.matches) stop(); };
  const focused = () => {
    animations.forEach(animation => {
      if (animation.effect?.target?.contains(document.activeElement)) animation.cancel();
    });
  };
  motion.addEventListener('change', changed);
  root.addEventListener('focusin', focused);
  return () => {
    stop();
    motion.removeEventListener('change', changed);
    root.removeEventListener('focusin', focused);
  };
}
