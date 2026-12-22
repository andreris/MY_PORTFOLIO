(()=>{let page=location.pathname.split('/').pop()||'index.html';document.querySelectorAll('.site-nav a').forEach(a=>{if(a.getAttribute('href')===page)a.setAttribute('aria-current','page')})})();



const menu = document.querySelector('.site-nav');
let current = menu.querySelector('[aria-current]') || menu.firstElementChild;
function highlight(item) {
  for (const link of menu.children) link.classList.toggle('lit',link === item);
  const {offsetLeft:x,offsetTop:y,offsetWidth:w,offsetHeight:h}=item;
  for(const [key,value] of Object.entries({x,y,w,h})) menu.style.setProperty('--'+key,value+'px');
}
for(const item of menu.children){
  item.addEventListener('pointerenter',()=>highlight(item));
  item.addEventListener('focus',()=>highlight(item));
}
menu.addEventListener('pointerleave',()=>highlight(current));
menu.addEventListener('focusout',e=>{if(!menu.contains(e.relatedTarget)) highlight(current)});
new ResizeObserver(()=>highlight(menu.querySelector('.lit')||current)).observe(menu);
highlight(current);
requestAnimationFrame(()=>requestAnimationFrame(()=>menu.classList.add('ready')));

const toggle = document.querySelector('.menu-toggle');
function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  if(open) highlight(current);
}
toggle.addEventListener('click',()=>setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click',event=>{
  if(!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && toggle.getAttribute('aria-expanded')==='true'){
    setMenu(false);
    toggle.focus();
  }
});
document.addEventListener('focusin',event=>{
  if(!event.target.closest('.site-header')) setMenu(false);
});
matchMedia('(max-width:639px)').addEventListener('change',()=>setMenu(false));

const contentPane = document.createElement('div');
contentPane.className = 'content-pane';
const pageMain = document.querySelector('main');
const mobileTitle = document.querySelector('.mobile-title');
if (pageMain && document.querySelector('.site-header')) {
  (mobileTitle || pageMain).before(contentPane);
  if (mobileTitle) contentPane.append(mobileTitle);
  contentPane.append(pageMain);
}
const panel = document.querySelector('.portfolio');
if (panel) {
  function showView() {
    const hash = ['#skills', '#certificaciones'].includes(location.hash) ? location.hash : '';
    const id = hash === '#skills' ? 'habilidades' : hash ? 'credenciales' : 'trabajos';
    for (const view of panel.children) view.hidden = view.id !== id;
    current.removeAttribute('aria-current');
    current = menu.querySelector('a[href="proyectos.html' + hash + '"]');
    current.setAttribute('aria-current','page');
    document.querySelector('.mobile-title').textContent = current.textContent;
    document.title = current.textContent + ' | André Rivera';
    highlight(current);
    panel.scrollTop = 0;
    contentPane.scrollTop = 0;
    window.scrollTo(0,0);
    if (/^#project[01245]$/.test(location.hash)) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'center'});
    }
  }
  window.addEventListener('hashchange',showView);
  showView();
}


/* Keep the brand visible while the controls follow the scroll direction. */
const phone = matchMedia('(max-width:639px)');
const reduceMotion = matchMedia('(prefers-reduced-motion:reduce)');
const controls = document.querySelector('.header-tools');
let settleTimer;
let lift = 0;
let previousY = 0;
function mobileY(){
  const max = Math.max(0, contentPane.scrollHeight - contentPane.clientHeight);
  return Math.min(max, Math.max(0, contentPane.scrollTop));
}
function drawHeader(value){
  lift = value;
  document.body.style.setProperty('--header-lift', -value + 'px');
}
function resetHeader(){
  clearTimeout(settleTimer);
  document.body.classList.remove('header-settling');
  previousY = mobileY();
  drawHeader(0);
}
function scrollHeader(){
  if (!phone.matches) return;
  clearTimeout(settleTimer);
  document.body.classList.remove('header-settling');
  const y = mobileY();
  const delta = y - previousY;
  previousY = y;
  if (!y || toggle.getAttribute('aria-expanded') === 'true' ||
      toggle.matches(':focus-visible') || controls.querySelector(':focus-visible')){
    drawHeader(0);
  } else if (delta) {
    const next = Math.min(83, Math.max(0, lift + delta));
    drawHeader(reduceMotion.matches ? (delta < 0 ? 0 : y > 82 ? 83 : 0) : next);
    if (lift > 0 && lift < 83) {
      settleTimer = setTimeout(() => {
        document.body.classList.add('header-settling');
        drawHeader(delta > 0 && y > 32 ? 83 : 0);
      }, 140);
    }
  }
}
contentPane.addEventListener('scroll', scrollHeader, {passive:true});
window.addEventListener('pageshow', resetHeader);
phone.addEventListener('change', resetHeader);
toggle.addEventListener('click', resetHeader);
document.addEventListener('focusin', e => {
  if (phone.matches && (e.target === toggle || controls.contains(e.target))) resetHeader();
});
