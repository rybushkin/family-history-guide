let changed=false,sample=true;
function studio(open){
  document.body.classList.toggle('editing',open);
  $('stage').inert=open&&compact.matches;
  if(!open&&current)$('gallery').focus({preventScroll:true});
  else if(open&&compact.matches)$('closeStudio').focus();
  if(current)walk.stop();
}
function setupEditor(){
  studio(!compact.matches);
  $('walk').onclick=$('closeStudio').onclick=()=>studio(false);
  $('switch').onclick=()=>studio(true);
  compact.addEventListener('change',()=>studio(document.body.classList.contains('editing')));
  $('change').onclick=()=>edit(current);
  $('rename').onclick=()=>titleForm(false);
  $('fresh').onclick=()=>replaceSafely(()=>titleForm(true));
  $('openFile').onclick=()=>$('file').click();
  $('save').onclick=exportsPanel;
  $('file').onchange=()=>{
    const file=$('file').files[0];$('file').value='';
    if(!file)return;
    replaceSafely(async()=>{
      try{
        if(file.size>Pedigree.maxBytes)throw new Error('Размер проекта превышает 20 МБ.');
        await install(JSON.parse(await file.text()),'r',false);
      }catch(e){failure(e)}
    });
  };
  window.addEventListener('beforeunload',event=>{
    if(changed){event.preventDefault();event.returnValue=true}
  });
}
function replaceSafely(go){
  if(!changed)return go();
  panel('Заменить проект?').append(el('p','В этой вкладке есть изменения. Скачайте проект JSON, чтобы вернуться к нему позже.'),
    button('Сохранить проект',()=>{saveJSON();closePanel()},'primary'),
    button('Продолжить без сохранения',go),button('Отмена',closePanel,'link'));
}
function updateStudio(){
  $('projectTitle').textContent=project.title;
  $('sampleFlag').hidden=!sample;
  $('edition').textContent=sample?'Вымышленный пример':'Мой музей';
  $('status').textContent=changed?'Для продолжения работы скачайте JSON.':'Данные остаются в этой вкладке.';
  const n=museum.rooms.length;
  $('count').textContent=n+' '+(n%100>=11&&n%100<=14?'залов':n%10===1?'зал':[2,3,4].includes(n%10)?'зала':'залов');
  const outline=$('outline'),active=document.activeElement?.dataset.person;
  outline.replaceChildren(pedigree(museum.home,true));
  const row=outline.querySelector('[aria-current]');
  row?.scrollIntoView({block:'nearest'});
  if(active)row?.focus({preventScroll:true});
}
function failure(e){
  panel('Проверьте файл').append(el('p',e instanceof SyntaxError?'В файле нет корректного проекта JSON.':e.message),
    el('p','Текущий проект сохранён во вкладке.','note'),button('Закрыть',closePanel));
}
async function install(value,id,dirty=true){
  const next=Pedigree.verify(value);
  const layout=Pedigree.layout(next);
  const decoded=await decodePhotos(layout);
  walk.clear();
  pictures.clear();for(const [k,v] of decoded)pictures.set(k,v);
  Object.assign(museum,layout);
  project=next;
  reflectStyle();
  sample=false;changed=dirty;
  closePanel();
  walk.enter(museum.byId.get(id)||museum.home);
}
function inputLabel(txt,max,value){
  const label=el('label',txt),input=el('input');input.maxLength=max;input.required=true;
  input.autocomplete='off';input.value=value;label.append(input);return label;
}
function titleForm(fresh){
  panel(fresh?'Новый музей':'Название музея');
  const form=el('form'),title=inputLabel('Название',54,fresh?'Мой семейный музей':project.title);
  const name=inputLabel('С кого начнём дерево?',72,'');
  const err=el('p','','error');
  form.append(title);
  if(fresh)form.append(name,el('p','В первом зале будет этот человек. Дальше можно добавить его родителей, а затем их предков. Данные примера в музей не попадут.','note'));
  form.append(err,el('button',fresh?'Создать музей':'Применить','primary'));
  box.append(form);
  form.onsubmit=async e=>{
    e.preventDefault();
    try{
      const updated=fresh?{version:1,style:project.style,root:{name:name.firstElementChild.value}}:structuredClone(project);
      updated.title=title.firstElementChild.value;
      await install(updated,fresh?'r':current.id);
      if(fresh)edit(current);
    }catch(e){err.textContent=e.message}
  };
  title.firstElementChild.select();
}
function fromPath(tree,path){
  let node=tree.root;
  for(const key of path.slice(1))node=node.parents[Number(key)];
  return node;
}
async function localJPEG(file){
  if(!['image/jpeg','image/webp','image/png'].includes(file.type)||file.size>16*1024*1024)
    throw new Error('Нужен снимок JPEG, PNG или WebP до 16 МБ.');
  const url=URL.createObjectURL(file);
  try{
    const img=new Image();img.src=url;
    await img.decode();
    const scale=Math.min(1,860/Math.max(img.width,img.height)),sheet=el('canvas');
    sheet.width=Math.max(1,Math.round(img.width*scale));sheet.height=Math.max(1,Math.round(img.height*scale));
    const c=sheet.getContext('2d');c.fillStyle='#fff9ea';c.fillRect(0,0,sheet.width,sheet.height);
    c.drawImage(img,0,0,sheet.width,sheet.height);
    return sheet.toDataURL('image/jpeg',.81);
  }finally{URL.revokeObjectURL(url)}
}
function edit(h,child,side){
  panel(h?'Карточка человека':side?'Добавить мать':'Добавить отца');
  if(child)box.append(el('p','Для кого — '+child.name,'note'));
  const form=$('editForm').content.firstElementChild.cloneNode(true);
  const field=form.elements;
  let photo=h?.node.photo||'';
  const img=form.querySelector('img'),remove=form.querySelector('.remove');
  function showPhoto(){img.hidden=remove.hidden=!photo;if(photo)img.src=photo}
  for(const key of ['dates','story'])field[key].value=h?.node[key]||'';
  field.person.value=h?.name||'';
  field.place.value=h?.node.place?.name||'';
  let pin=Number.isFinite(h?.node.place?.lat)?h.node.place:null;
  function showPin(){
    field.pin.textContent=pin?pin.lat.toFixed(4)+'°, '+pin.lon.toFixed(4)+'°':'Поставить точку';
    field.unpin.hidden=!pin;
    field.place.required=!!pin;
  }
  showPin();
  field.pin.onclick=()=>geo.open(p=>{pin=p;showPin();if(!field.place.value)field.place.focus()},pin);
  field.unpin.onclick=()=>{pin=null;showPin()};
  showPhoto();
  remove.onclick=()=>{photo='';showPhoto()};
  const err=form.querySelector('.error'),submit=form.querySelector('.primary');
  field.picture.onchange=async()=>{
    const file=field.picture.files[0];if(!file)return;
    field.picture.value='';submit.disabled=true;
    try{photo=await localJPEG(file);showPhoto();err.textContent=''}
    catch{err.textContent='Выберите исправный снимок JPEG, PNG или WebP до 16 МБ.'}
    finally{submit.disabled=false}
  };
  const before=JSON.stringify([field.person.value,field.dates.value,field.story.value,photo,field.place.value,pin]);
  function pending(){
    return before!==JSON.stringify([field.person.value,field.dates.value,field.story.value,photo,field.place.value,pin]);
  }
  function nextCard(go){
    if(submit.disabled)return;
    if(pending()) {
      err.textContent='Сначала нажмите «Применить», чтобы сохранить изменения в карточке.';
      submit.focus();
    }else go();
  }
  form.onsubmit=async e=>{
    e.preventDefault();submit.disabled=true;
    const updated=structuredClone(project);
    const node=h?fromPath(updated,h.id):{};
    Object.assign(node,{name:field.person.value,dates:field.dates.value,story:field.story.value,photo});
    if(field.place.value.trim()||pin)node.place={...pin,name:field.place.value};
    else delete node.place;
    if(!h)fromPath(updated,child.id).parents[side]=node;
    try{
      await install(updated,h?h.id:child.id+side);
      if(compact.matches)studio(false);
    }catch(e){err.textContent=e.message;submit.disabled=false}
  };
  box.append(form);
  if(!h){field.person.focus();return}
  if(h.level+1<Pedigree.maxDepth){
    const choices=el('div','','choices');
    h.parents.forEach((p,i)=>{
      const role=i?'Мать':'Отец';
      const b=button(p?p.name:i?'Добавить мать':'Добавить отца',()=>nextCard(()=>p?edit(p):edit(null,h,i)));
      if(!p&&museum.rooms.length>=Pedigree.maxCount)b.disabled=true;
      if(p)b.prepend(el('small',role));
      choices.append(b);
    });
    box.append(el('h3','Родители'),choices);
    if(museum.rooms.length>=Pedigree.maxCount)box.append(el('p','Достигнут предел в 127 человек.','note'));
  }else box.append(el('p','Достигнут предел в 12 поколений.','note'));
  box.append(button('Перейти в зал',()=>nextCard(()=>jump(h))));
  if(h.child)box.append(button('Удалить ветвь',()=>{
    const n=museum.rooms.filter(r=>r.id.startsWith(h.id)).length;
    panel('Удалить ветвь?').append(el('p',h.name+' и все предки в этой ветви исчезнут из проекта. Карточек для удаления — '+n+'.'),
      button('Отмена',()=>edit(h),'primary'),button('Удалить ветвь',async()=>{
        const updated=structuredClone(project);
        fromPath(updated,h.child.id).parents[h.line===1?1:0]=null;
        await install(updated,h.child.id);
      },'link'));
  },'link'));
}
function download(text,type,filename){
  const url=URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'}));
  const a=el('a');a.download=filename;a.href=url;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
function saveJSON(){
  download(JSON.stringify(project,null,2),'application/json','museum-project.json');
  changed=false;$('status').textContent='Проверьте файл JSON в загрузках.';
}
function saveHTML(){
  const out=template.cloneNode(true);
  out.querySelectorAll('[data-studio]').forEach(n=>n.remove());
  out.querySelector('title').textContent=project.title;
  out.querySelector('#data').textContent=JSON.stringify(project).replace(/</g,'\\u003c');
  download('<!doctype html>\n'+out.outerHTML,'text/html','family-museum.html');
}
function exportsPanel(){
  panel('Сохранить музей').append(
    el('p','Оба файла содержат все карточки, фотографии и координаты. Передавайте их только тем, кому доверяете.'),
    button('Скачать музей · HTML',saveHTML,'primary'),
    el('p','Для прогулки без интернета. Откройте скачанный файл в браузере с поддержкой WebGL 2.','note'),
    button('Скачать проект · JSON',saveJSON),
    el('p','Для редактирования. В следующий раз нажмите «Открыть JSON» в мастерской и выберите этот файл. После закрытия вкладки данные в браузере не сохраняются.','note'));
}
