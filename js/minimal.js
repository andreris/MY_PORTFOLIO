(()=>{let page=location.pathname.split('/').pop()||'index.html';document.querySelectorAll('.site-nav a').forEach(a=>{if(a.getAttribute('href')===page)a.setAttribute('aria-current','page')})})();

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
  const card = document.createElement('div');
  card.className = 'project-card case-study';
  const body = document.createElement('div');
  body.className = 'case-body';
  const info = document.createElement('div');
  info.className = 'case-info';
  const title = dialog.querySelector('h2');
  title.id = dialog.id + '-title';
  dialog.setAttribute('aria-labelledby', title.id);
  card.append(dialog.querySelector('form'));
  info.append(...dialog.childNodes);
  const gallery = document.createElement('div');
  gallery.className = 'case-images';
  for (const number of ['01', '02']) {
    const figure = document.createElement('figure');
    const label = document.createElement('figcaption');
    label.textContent = 'Dashboard ' + number;
    figure.append(label);
    gallery.append(figure);
    document.querySelector('[data-open="' + dialog.id + '"]').addEventListener('click', loadImage, {once:true});
    function loadImage() {
      if (!dialog.open) return;
      const image = new Image();
      image.alt = title.textContent + ' — ' + label.textContent;
      image.onload = () => figure.replaceChildren(image);
      image.src = 'assets/dashboards/' + dialog.id + '/' + number + '.png';
    }
  }
  body.append(gallery, info);
  card.append(body);
  dialog.append(card);
  dialog.addEventListener('close', () => { card.scrollTop = 0; });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
}
