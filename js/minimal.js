(()=>{const body=document.body;let stored;try{stored=localStorage.getItem('andreris-theme')}catch(e){}if(stored==='dark')body.classList.add('dark');const t=document.querySelector('.theme-toggle');function update(){let dark=body.classList.contains('dark');t.textContent=dark?'☀':'☾';t.setAttribute('aria-label',dark?'Activar modo claro':'Activar modo oscuro')}if(t){update();t.addEventListener('click',()=>{body.classList.toggle('dark');try{localStorage.setItem('andreris-theme',body.classList.contains('dark')?'dark':'light')}catch(e){}update()})}let page=location.pathname.split('/').pop()||'index.html';document.querySelectorAll('.site-nav a').forEach(a=>{if(a.getAttribute('href')===page)a.setAttribute('aria-current','page')})})();

document.querySelectorAll('[data-open]').forEach(button => {
  button.onclick = () => document.getElementById(button.dataset.open).showModal();
});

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
    window.scrollTo(0,0);
  }
  window.addEventListener('hashchange',showView);
  showView();
}

const projectActions = document.getElementById('project-actions');
for (const dialog of document.querySelectorAll('dialog[id^="project"]')) {
  dialog.append(projectActions.content.cloneNode(true));
  const outside = event => {
    const rect = dialog.getBoundingClientRect();
    return event.target === dialog && (event.clientX < rect.left || event.clientX >= rect.right ||
      event.clientY < rect.top || event.clientY >= rect.bottom);
  };
  let startedOutside = false;
  dialog.addEventListener('pointerdown', event => { startedOutside = outside(event); });
  dialog.addEventListener('click', event => {
    if (startedOutside && outside(event)) dialog.close();
    startedOutside = false;
  });
}
