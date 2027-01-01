'use strict';
const $=id=>document.getElementById(id);
const editable=Boolean($('studio'));
const template=editable?document.documentElement.cloneNode(true):null;
const compact=matchMedia('(max-width:850px)');
const pictures=new Map(),modal=$('modal'),box=$('body');
let project=Pedigree.verify(JSON.parse($('data').textContent));
const requestedStyle=new URLSearchParams(location.search).get('style');
if(editable&&Pedigree.styles.includes(requestedStyle))project.style=requestedStyle;
let current,museum=Pedigree.layout(project);
function reflectStyle(){
  for(const b of $('styles').children)b.setAttribute('aria-pressed',String(b.dataset.style===project.style));
}
reflectStyle();
for(const b of $('styles').children)b.onclick=()=>{
  const next=b.dataset.style;
  if(project.style===next)return;
  walk.stop();
  project.style=museum.style=next;
  reflectStyle();
  walk.clear();walk.redraw();
  if(editable&&!sample){
    changed=true;
    $('status').textContent='Для продолжения работы скачайте JSON.';
  }
};
function el(tag,txt='',cls=''){
  const node=document.createElement(tag);node.textContent=txt;
  if(cls)node.className=cls;
  return node;
}
function icon(name,cls=''){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),use=document.createElementNS(ns,'use');
  use.setAttribute('href','#'+name);svg.setAttribute('aria-hidden','true');svg.append(use);
  if(cls)svg.setAttribute('class',cls);
  return svg;
}
function button(txt,action,cls=''){
  const b=el('button',txt,cls);b.type='button';b.onclick=action;return b;
}
function initials(name){
  const words=name.split(/\s+/);
  return Array.from(words[0])[0]+(words.length>1?Array.from(words.at(-1))[0]:'');
}
function indicate(h) {
  current=h;
  $('who').textContent=h.name;
  $('generation').textContent='Поколение '+(1+h.level)+'  ·  Зал '+(museum.rooms.indexOf(h)+1);
  $('read').textContent=h.node.story?'Читать историю':'Открыть карточку';
  if(editable)updateStudio();
  drawMini(h);
}
function panel(title){
  walk.stop();box.replaceChildren();$('modalHeading').textContent=title;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;$('dismiss').focus({preventScroll:true});
  return box;
}
function closePanel(){modal.close()}
$('dismiss').onclick=closePanel;
function info(h) {
  panel(h.name);
  box.append(el('p',['Поколение '+(h.level+1),h.node.dates].filter(Boolean).join(' · '),'eyebrow'));
  if(h.node.place)box.append(el('p',h.node.place.name,'note'));
  if(h.node.photo){
    const pic=el('img','','storyPhoto');pic.alt=h.name;pic.src=h.node.photo;box.append(pic);
  }
  if(h.node.story)box.append(el('p',h.node.story));
  else box.append(el('p','Истории пока нет.','note'));
  if(h.doors.length){
    box.append(el('h3','Соседние залы'));
    const group=el('div','','choices');
    for(const d of h.doors){
      const b=button(d.to.name,()=>jump(d.to));b.prepend(el('small',museum.label(d)[0]));group.append(b);
    }
    box.append(group);
  }
  if(editable)box.append(button('Изменить карточку',()=>edit(h),'primary'));
}
function jump(h){
  closePanel();
  if(editable&&compact.matches)studio(false);
  walk.enter(h);$('gallery').focus({preventScroll:true});
}
function pedigree(h,editing=false,depth=0){
  const leaf=el('div','','leaf');
  const role=h.child?(h.line===1?'Мать':'Отец'):'Первый зал';
  const b=button('',()=>{
    if(editing){
      if(current===h||compact.matches){walk.enter(h);edit(h)}
      else walk.enter(h);
    }else if($('fallback').hidden)jump(h);
    else {walk.enter(h);info(h)}
  },'row');
  if(h===current)b.setAttribute('aria-current','location');
  const avatar=el(h.node.photo?'img':'span',h.node.photo?'':initials(h.name),'avatar'+(h.line===1?' terra':''));
  if(h.node.photo){avatar.src=h.node.photo;avatar.alt=''}else avatar.setAttribute('aria-hidden','true');
  const caption=el('span',h.name);
  caption.append(el('small',[role,h.node.dates].filter(Boolean).join(' · ')));
  b.append(avatar,caption);b.dataset.person=h.id;leaf.append(b);
  const branch=el('div','','branch');
  if(depth>3){branch.style.marginLeft='4px';branch.style.paddingLeft='7px'}
  h.parents.forEach((p,i)=>{
    if(p)branch.append(pedigree(p,editing,depth+1));
    else if(editing&&h===current&&depth+1<Pedigree.maxDepth&&museum.rooms.length<Pedigree.maxCount){
      const add=button(i?'Добавить мать':'Добавить отца',()=>edit(null,h,i),'row add');
      add.prepend(icon('more'));add.setAttribute('aria-label',add.textContent+' · '+h.name);
      branch.append(add);
    }
  });
  if(branch.childNodes.length)leaf.append(branch);
  return leaf;
}
function drawMini(h){
  const s=$('miniTree');s.replaceChildren();
  function shape(tag,attrs){
    const n=document.createElementNS(s.namespaceURI,tag);
    for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
    s.append(n);
  }
  function point(room,x,y,step,depth){
    if(depth<2)room.parents.forEach((p,i)=>{
      if(!p)return;
      const end=x+(i?step:-step);
      shape('path',{d:'M'+x+' '+y+' V'+(y-10)+' H'+end+' V'+(y-23)});
      point(p,end,y-23,step/2,depth+1);
    });
    shape('circle',{cx:x,cy:y,r:depth?4.7:7,fill:depth?'#fff5dc':'#af4126',stroke:depth?'#295444':'#fff8e4'});
  }
  if(h.child){
    shape('path',{d:'M67 54 V74'});shape('circle',{cx:67,cy:74,r:4.7,fill:'#fff5dc'});
  }
  point(h,67,54,35,0);
}
function showMap(){
  panel('Карта залов').append(el('p','Текущий зал выделен зелёным. Выберите имя для перехода.','note'),pedigree(museum.home));
  box.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
}
$('helpBtn').onclick=()=>{
  panel('Как гулять по музею').append(
    el('p','Перетаскивайте картинку, чтобы осмотреться. Нажмите на пол, чтобы подойти, или на стрелку у арки, чтобы перейти в другой зал.'),
    el('p','Выбирайте «Бумага», «Пряжа» или «Галерея» вверху экрана. Зал и ракурс сохранятся.'),
    el('p','На клавиатуре используйте W A S D для ходьбы и ← → для поворота. На телефоне удерживайте стрелки внизу.'),
    el('p','В каждом зале есть карточка человека. Нажмите на имя внизу или на портрет. На карте цветная точка отмечает ваш зал. Вверху — предки, внизу — путь назад.'),
    el('p','В «Зале географии» можно вращать глобус и приближать карту. Выберите место, чтобы увидеть всех связанных с ним людей.'),
    button('К первому залу',()=>jump(museum.home),'primary'),button('Карта залов',showMap));
};
$('mini').onclick=$('plainMap').onclick=showMap;
$('location').onclick=()=>info(current);
async function decodePhotos(layout){
  const decoded=new Map();
  for(const {node} of layout.rooms){
    if(!node.photo||decoded.has(node.photo))continue;
    const img=new Image();img.src=node.photo;
    try{await img.decode()}catch{throw new Error('В проекте повреждена фотография.')}
    if(img.width>900||img.height>900)throw new Error('Снимок в проекте слишком большой.');
    decoded.set(node.photo,img);
  }
  return decoded;
}
const started=performance.now();
if(editable)setupEditor();
else {$('viewerTitle').textContent=project.title;$('viewerTitle').hidden=false}
const walk=visitor(museum,pictures,indicate,info);
const geo=geographyHall({
  region:moscowOverview,
  people:()=>museum.rooms.map(h=>({id:h.id,name:h.name,places:h.node.place?[h.node.place]:[],status:'Поколение '+(1+h.level)})),
  stop:()=>walk.stop(),person:id=>info(museum.byId.get(id))
});
async function start(){
  const initial=project;
  if(museum.rooms.some(h=>h.node.photo)){
    const decoded=await decodePhotos(museum);
    if(project===initial)for(const [k,v] of decoded)pictures.set(k,v);
  }
  walk.enter(museum.home);
  const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:3000;
  function tick(now){
    const done=duration?Math.min(1,(now-started)/duration):1;
    $('loading').querySelector('progress').value=done;
    if(done===1)$('loading').hidden=true;
    else requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
start().catch(e=>{$('loading').hidden=true;panel('Не удалось открыть музей').append(el('p',e.message))});
