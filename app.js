const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
function closeMenu() {
  navigation.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}
menuButton.addEventListener('click', () => {
  const open = navigation.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
  if (open) window.dispatchEvent(new Event('apex:close-chat'));
});
navigation.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
document.querySelectorAll('[data-service]').forEach(link => {
  link.addEventListener('click', () => {
    document.querySelector('#service').value = link.dataset.service;
    window.dispatchEvent(new Event('apex:close-chat'));
  });
});
const form = document.querySelector('#lead-form');
// No action, network request or storage is used for the demo form.
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  document.querySelector('#form-status').textContent = 'Это демонстрация интерфейса заявки. Данные не отправлены. Такой функционал может быть подключён для реального бизнеса';
});
document.querySelector('#comparison-range').addEventListener('input', event => {
  document.querySelector('.comparison').style.setProperty('--position', `${event.target.value}%`);
});
const lightbox = document.querySelector('#lightbox');
document.querySelectorAll('[data-image]').forEach(button => {
  button.addEventListener('click', () => {
    const photo=document.querySelector('#lightbox-photo');
    photo.src=button.dataset.image;
    photo.alt=button.textContent.trim();
    document.querySelector('#lightbox-caption').textContent=photo.alt;
    window.dispatchEvent(new Event('apex:close-chat'));
    lightbox.showModal();
  });
});
lightbox.querySelector('button').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', event => { if (event.target === lightbox) lightbox.close(); });
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('enter');
      observer.unobserve(entry.target);
    });
  }, {threshold: 0.08});
  document.querySelectorAll('.section h2, .section-top > p, .values span').forEach(element => element.classList.add('reveal'));
  document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
}
const advantageSection = document.querySelector('.advantages');
const advantages = Array.from(document.querySelectorAll('.advantage-list article'));
const processSection = document.querySelector('.process');
const steps = document.querySelector('.steps');
const stageItems = Array.from(steps.children);
let advantagePoints = [];
let stagePoints = [];
let processTop = 0;
let processHeight = 0;
let stepsTop = 0;
let lineLength = 0;
let mobileStages = false;
let activeAdvantage = -1;
let lastReached = -1;
let sectionsVisible = true;
function documentTop(element) {
  let top = 0;
  for (let current = element; current; current = current.offsetParent) top += current.offsetTop;
  return top;
}
function measureMotion() {
  advantagePoints = advantages.map(element => documentTop(element) + element.offsetHeight / 2);
  processTop = documentTop(processSection);
  processHeight = processSection.offsetHeight;
  stepsTop = documentTop(steps);
  mobileStages = matchMedia('(max-width: 767px)').matches;
  stagePoints = stageItems.map(element => mobileStages ? element.offsetTop : element.offsetLeft);
  lineLength = stagePoints.at(-1) - stagePoints[0];
  steps.style.setProperty('--line-length', lineLength + 'px');
  updateSectionMotion();
}
function updateSectionMotion() {
  if (!sectionsVisible && !reducedMotion.matches) return;
  const anchor = scrollY + innerHeight * .55;
  const nearest = advantagePoints.reduce((best, point, index) => Math.abs(point - anchor) < Math.abs(advantagePoints[best] - anchor) ? index : best, 0);
  advantages.forEach((element, index) => {
    const spacing = Math.max(140, (advantagePoints[index + 1] ?? advantagePoints[index] + 160) - advantagePoints[index]);
    const emphasis = Math.max(0, 1 - Math.abs(advantagePoints[index] - anchor) / (spacing * 1.2));
    element.style.setProperty('--emphasis', emphasis.toFixed(3));
  });
  const clearlyNearer = activeAdvantage < 0 || Math.abs(advantagePoints[nearest] - anchor) + 20 < Math.abs(advantagePoints[activeAdvantage] - anchor);
  if (nearest !== activeAdvantage && clearlyNearer) {
    activeAdvantage = nearest;
    advantages.forEach((element, index) => element.classList.toggle('is-active', index === nearest));
  }
  const rawProgress = mobileStages
    ? (scrollY + innerHeight * .65 - stepsTop - stagePoints[0]) / Math.max(lineLength, 1)
    : (scrollY + innerHeight * .78 - processTop) / Math.max(processHeight + innerHeight * .33, 1);
  const progress = reducedMotion.matches ? 1 : Math.min(1, Math.max(0, rawProgress));
  steps.style.setProperty('--progress', progress.toFixed(4));
  const reached = stagePoints.filter(point => point - stagePoints[0] <= progress * lineLength + 1).length - 1;
  if (reached !== lastReached) {
    lastReached = reached;
    stageItems.forEach((element, index) => {
      element.classList.toggle('is-reached', index <= reached);
      element.classList.toggle('is-current', index === reached);
    });
  }
}
if ('IntersectionObserver' in window) {
  const visibleSections = new Set();
  const motionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {if (entry.isIntersecting) visibleSections.add(entry.target); else visibleSections.delete(entry.target);});
    sectionsVisible = visibleSections.size > 0;
    if (sectionsVisible) updateSectionMotion();
  }, {rootMargin: '100px'});
  motionObserver.observe(advantageSection);
  motionObserver.observe(processSection);
}
window.addEventListener('resize', measureMotion, {passive: true});
window.addEventListener('load', measureMotion, {once: true});
document.fonts?.ready.then(measureMotion);
reducedMotion.addEventListener('change', measureMotion);
measureMotion();

let scheduled = false;
function updateScroll() {
  const offset = window.scrollY;
  document.querySelector('.header').classList.toggle('scrolled', offset > 60);
  updateSectionMotion();

  scheduled = false;
}
window.addEventListener('scroll', () => {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(updateScroll);
}, {passive: true});
updateScroll();
// Keep the no-JavaScript fallback from submitting any entered contact data.
form.querySelector('button').disabled = false;

const serviceDialog = document.querySelector('#service-dialog');
let serviceData;
let currentService;
const dataReady=fetch('service-data.json').then(response=>{if(!response.ok)throw new Error('service data');return response.json();}).then(data=>{serviceData=data;}).catch(()=>{});
document.querySelectorAll('[data-detail]').forEach(button=>{
  button.addEventListener('click',async()=>{
    await dataReady;
    if(!serviceData){button.textContent='Обновите страницу';return;}
    const [name,short,description,features,effect]=serviceData[Number(button.dataset.detail)];
    currentService=name;
    document.querySelector('#service-title').textContent=name;
    document.querySelector('#service-description').textContent=description+'.';
    document.querySelector('#service-features').replaceChildren(...features.map(text=>{const li=document.createElement('li');li.textContent=text+'.';return li;}));
    document.querySelector('#service-effect').textContent=effect;
    window.dispatchEvent(new Event('apex:close-chat'));
    serviceDialog.showModal();
  });
});
serviceDialog.querySelector('.service-close').addEventListener('click',()=>serviceDialog.close());
serviceDialog.addEventListener('click',event=>{if(event.target===serviceDialog)serviceDialog.close();});
document.querySelector('#service-discuss').addEventListener('click',()=>{document.querySelector('#service').value=currentService;serviceDialog.close();});
