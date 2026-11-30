const hero = document.querySelector('.hero');
const car = hero.querySelector('.hero-picture img');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const animations = [];
function showStaticHero() {
  document.documentElement.classList.remove('hero-loading');
  animations.forEach(animation => animation.cancel());
}
async function intro() {
  if (reduced.matches || typeof hero.animate !== 'function') {
    showStaticHero();
    return;
  }
  let timeout;
  try {
    const loaded = car.complete ? (car.naturalWidth ? Promise.resolve() : Promise.reject()) : new Promise((resolve, reject) => {
      car.addEventListener('load', resolve, {once: true});
      car.addEventListener('error', reject, {once: true});
    });
    await Promise.race([loaded, new Promise((_, reject) => {timeout = setTimeout(reject, 4000);})]);
    clearTimeout(timeout);
    if (reduced.matches) {showStaticHero(); return;}
    const easing = 'cubic-bezier(.22,.61,.36,1)';
    const reveal = [{opacity: 0, transform: 'translateY(24px)'}, {opacity: 1, transform: 'translateY(0)'}];
    const play = (selector, duration, delay) => {
      animations.push(hero.querySelector(selector).animate(reveal, {duration, delay, fill: 'both', easing}));
    };
    play('.eyebrow', 1350, 0);
    play('.first', 1400, 180);
    play('.second', 1400, 950);
    play('.hero-description', 1250, 1750);
    play('.hero-buttons', 1150, 2450);
    const mobile = matchMedia('(max-width: 767px)').matches;
    const visual = hero.querySelector('.hero-visual');
    const approach = visual.animate([
      {opacity: 0, transform: mobile ? 'translateY(-5px) scale(.985)' : 'translateY(-12px) scale(.945)'},
      {opacity: 1, transform: 'translateY(0) scale(1)'}
    ], {duration: mobile ? 2400 : 2900, delay: 3500, fill: 'both', easing: 'cubic-bezier(.25,.46,.35,1)'});
    const openingBackground = hero.querySelector('.hero-opening-background');
    animations.push(approach, openingBackground.animate(
      [{opacity: 1}, {opacity: 0}],
      {duration: mobile ? 2400 : 2900, delay: 3500, fill: 'both', easing: 'cubic-bezier(.25,.46,.35,1)'}
    ));
    approach.finished.then(() => {
      if (reduced.matches) return;
      const optics = hero.querySelector('.hero-optics');
      animations.push(optics.animate(
        [
          {opacity: 0, offset: 0, easing: 'ease-out'},
          {opacity: 1, offset: .24},
          {opacity: 1, offset: .33, easing: 'ease-in-out'},
          {opacity: .32, offset: .43, easing: 'ease-in-out'},
          {opacity: 1, offset: .54},
          {opacity: 1, offset: .64, easing: 'ease-in-out'},
          {opacity: .32, offset: .74, easing: 'ease-in-out'},
          {opacity: 1, offset: .87},
          {opacity: 1, offset: 1}
        ],
        {delay: 280, duration: 1780, iterations: 1, fill: 'both'}
      ));
    }).catch(() => {});
    document.documentElement.classList.remove('hero-loading');
  } catch {
    clearTimeout(timeout);
    showStaticHero();
  }
}
reduced.addEventListener('change', () => {if (reduced.matches) showStaticHero();});
intro();
