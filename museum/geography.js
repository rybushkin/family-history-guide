function geographyHall({people,stop,person,region}){
  const dialog=document.createElement('dialog');
  dialog.className='geoHall';dialog.setAttribute('aria-labelledby','geoTitle');
  const icon='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.6" ry="9.5"/><path d="M3 9h18M3 15h18"/></svg>';
  dialog.innerHTML='<div class="geoTop"><h2 id="geoTitle">Зал географии</h2>'+
    '<div class="geoSwitch"><button data-view="globe">'+icon+'Глобус</button><button data-view="map"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16"/></svg>Карта</button></div>'+
    '<button class="geoClose" aria-label="Закрыть зал географии">×</button></div>'+
    '<div class="geoScene"><canvas tabindex="0" aria-label="Карта семьи. Стрелки перемещают, плюс и минус меняют масштаб. Места доступны в списке."></canvas>'+
    '<div class="geoZoom"><button title="Приблизить" aria-label="Приблизить">+</button><button title="Отдалить" aria-label="Отдалить">−</button></div>'+
    '<div class="geoFit"><button>Все места</button><button data-overview>Москва</button><button>Весь мир</button></div></div>'+
    '<div class="geoSide"><div class="geoTools"><strong></strong><small></small>'+
    '<input type="search" placeholder="Имя или место" aria-label="Поиск по имени или месту">'+
    '<div class="geoFilters"><button>Места</button><button>Люди</button><button>Без точки</button></div>'+
    '<div class="geoChosen"><button aria-label="Снять выбор места"></button></div></div>'+
    '<div class="geoList"></div><div class="geoPick"><p>Нажмите на карту или введите координаты населённого пункта в градусах.</p>'+
    '<div><label>Широта<input type="number" step="any" min="-90" max="90"></label><label>Долгота<input type="number" step="any" min="-180" max="180"></label></div>'+
    '<button>Сохранить точку</button></div></div>';
  document.body.append(dialog);
  const get=sel=>dialog.querySelector(sel),canvas=get('canvas'),c=canvas.getContext('2d');
  const list=get('.geoList'),search=get('input[type=search]'),tabs=[...get('.geoFilters').children];
  const [plus,minus]=get('.geoZoom').children,[fitAll,regionButton,world]=get('.geoFit').children;
  const [latInput,lonInput]=dialog.querySelectorAll('.geoPick input');
  const save=get('.geoPick button'),chosen=get('.geoChosen button');
  const clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),wrap=x=>((x+180)%360+360)%360-180;
  const rad=Math.PI/180,cos=x=>Math.cos(x*rad),sin=x=>Math.sin(x*rad);
  const norm=s=>s.toLowerCase().replace(/ё/g,'е').trim();
  const valid=p=>Number.isFinite(p?.lat)&&Number.isFinite(p.lon);
  const count=(n,one,few,many)=>n+' '+(n%100>=11&&n%100<=14?many:n%10===1?one:n%10>=2&&n%10<=4?few:many);
  const coord=p=>[p.lat.toFixed(4)+'°',p.lon.toFixed(4)+'°'].join('  ·  ');
  let atlas,all,places,unplaced,selected,mode,tab,pick,point,frame,finish;
  let lat=0,lon=0,zoom=1,w,h,r,sx,sy,hits=[],busy=false;
  const active=new Map();
  let regional=false,destination,description;
  const credit=document.createElement('div');
  credit.className='mapCredit';
  for(const [name,url] of [['OpenFreeMap','https://openfreemap.org/'],['© OpenMapTiles','https://openmaptiles.org/'],['© OpenStreetMap','https://www.openstreetmap.org/copyright']]){
    const a=document.createElement('a');a.textContent=name;a.href=url;
    a.target='_blank';a.rel='noopener noreferrer';
    if(credit.childNodes.length)credit.append(' · ');
    credit.append(a);
  }
  get('.geoTools small').after(credit);
  function regionalView(){
    modeTo('map');regional=true;
    const view=region.viewport(canvas.clientWidth,canvas.clientHeight,destination);
    lat=view.lat;lon=view.lon;zoom=view.zoom;
    redraw();
  }
  regionButton.onclick=()=>{
    selected=null;tab=places.length?0:1;search.value='';
    regionalView();render();
  };
  function dimensions(){
    w=canvas.clientWidth;h=canvas.clientHeight;
    r=Math.min(w,h)*.402*zoom;
    sy=Math.min(w/360,h/180)*zoom;
    sx=sy*Math.max(.1,cos(lat),1/zoom);
  }
  function position(p){
    const d=wrap(p.lon-lon);
    if(mode==='map')return [w/2+sx*d,h/2+sy*(lat-p.lat)];
    if(sin(p.lat)*sin(lat)+cos(p.lat)*cos(lat)*cos(d)<0)return null;
    return [w/2+r*cos(p.lat)*sin(d),h/2-r*(sin(p.lat)*cos(lat)-cos(p.lat)*sin(lat)*cos(d))];
  }
  function mark(){
    hits=[];
    const clusters=[];
    const contents=selected?[selected,...places.filter(p=>p!==selected)]:places;
    for(const place of pick?(point?[point]:[]):contents){
      const xy=position(place);if(!xy)continue;
      const [x,y]=xy;
      if(x<-15||x>w+15||y<-15||y>h+15)continue;
      if(regional&&(x<0||x>w||y<0||y>h))continue;
      const near=clusters.find(g=>Math.hypot(g.x-x,g.y-y)<40);
      if(near)near.items.push(place);
      else clusters.push({x,y,items:[place]});
    }
    const blocked=clusters.map(({x,y})=>[x-20,y-20,x+20,y+20]);
    const rect=canvas.getBoundingClientRect();
    for(const control of dialog.querySelectorAll('.geoZoom,.geoFit')){
      const q=control.getBoundingClientRect();
      blocked.push([q.left-rect.left-3,q.top-rect.top-3,q.right-rect.left+3,q.bottom-rect.top+3]);
    }
    if(mode==='map'){
      blocked.push([0,h-50,120,h]);
      region.labels(c,w,h,lat,lon,sx,sy,blocked,regional?destination:null);
    }
    clusters.sort((a,b)=>Number(b.items.includes(selected))-Number(a.items.includes(selected)));
    for(const group of clusters){
      const {x,y,items}=group,first=items[0],focus=items.includes(selected)||pick;
      const n=focus&&!pick?first.people.length:new Set(items.flatMap(p=>p.people||[])).size;
      const draw=(text,xx,yy,bg,fg,size)=>{
        c.fillStyle=bg;c.beginPath();c.arc(xx,yy,size,0,Math.PI*2);c.fill();
        c.lineWidth=2;c.strokeStyle='#fff5d8';c.stroke();
        c.fillStyle=fg;c.fillText(text,xx,yy+.5);
      };
      c.save();c.textAlign='center';c.textBaseline='middle';c.font='bold 13px Arial';
      c.shadowColor='#250e005c';c.shadowBlur=6;c.shadowOffsetY=3;
      draw(pick?'':String(n),x,y,focus?'#9b321c':'#ba4a28','#fffbea',pick?9:n>=100?19:15);
      c.shadowColor='transparent';
      if(focus){c.lineWidth=2;c.strokeStyle='#a03620';c.beginPath();c.arc(x,y,23,0,Math.PI*2);c.stroke()}
      hits.push({group,box:[x-21,y-21,x+21,y+21]});
      let label=items.length>1&&!focus?
        ((mode==='map'&&region.groupLabel?.(items))||count(items.length,'место','места','мест')):first.name;
      if(label){
        const max=Math.min(w-50,195);
        if(c.measureText(label).width>max){
          while(label.length&&c.measureText(label+'…').width>max)label=label.slice(0,-1);
          label+='…';
        }
        const lw=c.measureText(label).width/2+10;
        for(const [u,v] of [[x,y-39],[x,y+39],[x+lw+23,y],[x-lw-23,y],[x-lw,y+36],[x+lw,y+36],[x-lw,y-36],[x+lw,y-36]]){
          const box=[u-lw,v-14,u+lw,v+14];
          if(box[0]<5||box[1]<5||box[2]>w-5||box[3]>h-5||blocked.some(b=>box[0]<b[2]&&box[2]>b[0]&&box[1]<b[3]&&box[3]>b[1]))continue;
          blocked.push(box);hits.push({group,box});
          c.fillStyle=focus?'#9b321c':'#203f3c';c.beginPath();c.roundRect(u-lw,v-13,2*lw,26,8);c.fill();
          c.fillStyle='#fffaeb';c.fillText(label,u,v+1);break;
        }
      }
      c.restore();
    }
    if(mode==='map')region.towns?.(c,w,h,lat,lon,sx,sy,blocked);
  }
  function paint(){
    frame=0;if(!dialog.open)return;
    dimensions();if(!w||!h)return;
    const d=Math.min(2,devicePixelRatio);
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    c.scale(d,d);
    atlas??=physicalAtlas();
    if(mode==='map')atlas.flat(c,w,h,lat,lon,sx,sy,region.terrain);
    else atlas.globe(c,w/2,h/2,r,lat,lon,busy);
    const help=get('.geoTools small'),hint=regional&&destination?region.hint:description;
    if(help.textContent!==hint)help.textContent=hint;
    mark();
  }
  function redraw(moving=false){
    if(moving){
      busy=true;clearTimeout(finish);
      finish=setTimeout(()=>{busy=false;redraw()},120);
    }
    if(!frame&&dialog.open)frame=requestAnimationFrame(paint);
  }
  new ResizeObserver(()=>{
    if(dialog.open&&regional)regionalView();else redraw();
  }).observe(canvas);
  function modeTo(m){
    mode=m;
    for(const b of get('.geoSwitch').children)b.setAttribute('aria-pressed',String(m===b.dataset.view));
    dialog.dataset.mode=mode;
  }
  function focus(p){regional=false;lat=p.lat;lon=p.lon;redraw()}
  function fit(items=places){
    regional=false;zoom=1;
    if(!items.length){lat=20;lon=15;redraw();return}
    const ys=items.map(p=>p.lat),xs=items.map(p=>(p.lon+360)%360).sort((a,b)=>a-b);
    let span=360,start=0;
    for(let i=0;i<xs.length;i++){
      const end=xs[(i+1)%xs.length]+(i===xs.length-1?360:0),s=360-(end-xs[i]);
      if(s<span){span=s;start=end}
    }
    const height=Math.max(...ys)-Math.min(...ys);
    lat=(Math.min(...ys)+Math.max(...ys))/2;lon=wrap(start+span/2);
    dimensions();
    if(mode==='map'){
      zoom=clamp(Math.min((w*.67)/(Math.max(.001,span)*sy*Math.max(.1,cos(lat))),(h*.60)/(Math.max(.001,height)*sy)),1,90000);
      if(items.length===1)zoom=Math.min(zoom,14);
      if(zoom===1)lat=0;
    }
    redraw();
  }
  function select(p){
    selected=p;tab=1;search.value='';focus(p);render();
  }
  function row(title,subtitle,action,badge){
    const b=document.createElement('button'),line=document.createElement('span'),small=document.createElement('small');
    b.type='button';line.textContent=title;small.textContent=subtitle;
    line.append(small);b.append(line);
    if(badge){
      const num=document.createElement('b');num.textContent=badge;b.append(num);
    }
    b.onclick=action;list.append(b);
    return b;
  }
  function render(){
    list.replaceChildren();list.scrollTop=0;
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(tab===i)));
    get('.geoChosen').hidden=!selected;
    if(selected)chosen.textContent=selected.name+'  ·  '+selected.people.length+'  ×';
    const q=norm(search.value);
    const matches=p=>norm(p.name+' '+p.places.map(l=>l.name).join(' ')).includes(q);
    if(!tab){
      for(const p of places){
        if(!norm(p.name).includes(q)&&!p.people.some(matches))continue;
        row(p.name,coord(p),()=>select(p),String(p.people.length));
      }
    }else{
      for(const p of (selected?selected.people:tab===2?unplaced:all)){
        if(!matches(p))continue;
        const details=p.places.map(l=>l.name+(valid(l)?'':' · без точки')+(l.note?' ('+l.note+')':'')).join(', ')||'Место не указано';
        const card=row(p.name,[details,p.status].filter(Boolean).join(' · '),()=>{
          dialog.close();person(p.id);
        },'›');
        if(!selected){
          const related=places.filter(l=>l.people.includes(p));
          if(!related.length)continue;
          const holder=document.createElement('div');holder.className='geoPerson';
          card.replaceWith(holder);holder.append(card);
          for(const l of related){
            const go=document.createElement('button');go.innerHTML=icon;go.title='Показать на карте · '+l.name;
            go.setAttribute('aria-label',go.title);go.onclick=()=>{modeTo('map');fit();select(l)};
            holder.append(go);
          }
        }
      }
    }
    if(!list.children.length){
      const note=document.createElement('p');
      note.textContent=q?'Совпадений нет.':tab===2?'Все места отмечены.':'На карте пока нет точек. Добавьте место в карточке человека.';
      list.append(note);
    }
    redraw();
  }
  function setPoint(p){
    point=p;save.disabled=!point;
    latInput.value=p?p.lat.toFixed(5):'';lonInput.value=p?p.lon.toFixed(5):'';
    redraw();
  }
  for(const field of [latInput,lonInput])field.oninput=()=>{
    const p={lat:latInput.valueAsNumber,lon:lonInput.valueAsNumber};
    point=valid(p)&&latInput.validity.valid&&lonInput.validity.valid?p:null;
    save.disabled=!point;if(point)focus(point);else redraw();
  };
  save.onclick=()=>{if(point){dialog.close();pick({lat:+point.lat.toFixed(5),lon:+point.lon.toFixed(5)})}};
  function changeScale(k,x=w/2,y=h/2){
    regional=false;dimensions();
    const before=[lat-(y-h/2)/sy,lon+(x-w/2)/sx];
    zoom=clamp(zoom*k,1,mode==='map'?90000:3.5);
    if(mode==='map'){
      dimensions();lat=clamp(before[0]+(y-h/2)/sy,-90,90);
      dimensions();lon=wrap(before[1]-(x-w/2)/sx);
    }
    redraw(true);
  }
  function pan(dx,dy){
    regional=false;dimensions();
    lat=clamp(lat+dy/(mode==='map'?sy:r*rad),-90,90);
    lon=wrap(lon-dx/(mode==='map'?sx:r*rad*Math.max(.35,cos(lat))));
    redraw(true);
  }
  function click(x,y){
    dimensions();
    if(pick){
      const a=lat-(y-h/2)/sy;
      if(Math.abs(a)<=90)setPoint({lat:a,lon:wrap(lon+(x-w/2)/sx)});
      return;
    }
    const hit=hits.find(({box:[l,t,r,b]})=>x>=l&&y>=t&&x<=r&&y<=b);
    if(!hit)return;
    const items=hit.group.items;
    if(items.length===1){select(items[0]);return}
    modeTo('map');selected=null;search.value='';tab=0;fit(items);render();
    const first=list.children[places.indexOf(items[0])];
    if(first)list.scrollTop=first.offsetTop-list.firstChild.offsetTop;
  }
  function local(e){
    const rect=canvas.getBoundingClientRect();
    return {x:e.clientX-rect.left,y:e.clientY-rect.top};
  }
  let drag=false;
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    const p=local(e);canvas.setPointerCapture(e.pointerId);
    active.set(e.pointerId,{...p,origin:p});drag=active.size>1;
  };
  canvas.onpointermove=e=>{
    const v=active.get(e.pointerId);if(!v)return;
    const p=local(e);
    if(Math.hypot(p.x-v.origin.x,p.y-v.origin.y)>4)drag=true;
    if(!drag)return;
    if(active.size===2){
      const other=[...active.values()].find(a=>a!==v);
      const distance=q=>Math.max(1,Math.hypot(q.x-other.x,q.y-other.y));
      changeScale(distance(p)/distance(v),(p.x+other.x)/2,(p.y+other.y)/2);
    }else if(active.size===1)pan(p.x-v.x,p.y-v.y);
    Object.assign(v,p);
  };
  canvas.onpointerup=e=>{
    const p=local(e);
    if(active.delete(e.pointerId)&&!drag)click(p.x,p.y);
  };
  canvas.onlostpointercapture=canvas.onpointercancel=e=>active.delete(e.pointerId);
  canvas.onwheel=e=>{
    e.preventDefault();const p=local(e);changeScale(Math.exp(-clamp(e.deltaY,-180,180)*.005),p.x,p.y);
  };
  canvas.onkeydown=e=>{
    const arrows={ArrowDown:[0,-45],ArrowUp:[0,45],ArrowRight:[-45,0],ArrowLeft:[45,0]};
    if(arrows[e.key])pan(...arrows[e.key]);
    else if(['+','=','-'].includes(e.key))changeScale(e.key==='-'?.5:2);
    else return;
    e.preventDefault();e.stopPropagation();
  };
  tabs.forEach((b,i)=>b.onclick=()=>{tab=i;selected=null;render()});
  search.oninput=()=>{
    if(selected){selected=null;tab=1}
    if(search.value&&tab===0)tab=1;
    render();
  };
  chosen.onclick=()=>{selected=null;tab=0;render()};
  for(const b of get('.geoSwitch').children)b.onclick=()=>{
    if(mode===b.dataset.view)return;
    modeTo(b.dataset.view);
    if(mode==='map'&&destination&&!selected)regionalView();
    else {fit();if(selected)focus(selected)}
  };
  get('.geoClose').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{active.clear();busy=false;clearTimeout(finish)});
  plus.onclick=()=>changeScale(2);minus.onclick=()=>changeScale(.5);
  fitAll.onclick=()=>{if(pick&&point)focus(point);else fit()};
  world.onclick=()=>{regional=false;zoom=1;lat=mode==='map'?0:20;lon=0;redraw()};
  function open(callback,initial){
    stop();
    pick=callback;selected=null;tab=0;search.value='';
    all=people().map(p=>({...p,places:p.places||[]})).sort((a,b)=>a.name.localeCompare(b.name,'ru'));
    const byPlace=new Map();
    unplaced=all.filter(p=>!p.places.some(valid));
    for(const p of all)for(const l of p.places){
      if(!valid(l))continue;
      const key=[norm(l.name),l.lat,l.lon].join('|');
      if(!byPlace.has(key))byPlace.set(key,{...l,people:[]});
      const group=byPlace.get(key).people;
      if(!group.includes(p))group.push(p);
    }
    places=[...byPlace.values()].sort((a,b)=>b.people.length-a.people.length||a.name.localeCompare(b.name,'ru'));
    get('#geoTitle').textContent=pick?'Точка на карте':'Зал географии';
    get('.geoTools strong').textContent=count(all.length,'человек','человека','человек')+' · '+count(places.length,'место','места','мест');
    description=places.some(p=>p.example)?'Учебный пример. Места условные.':region.description||'Число на метке показывает, сколько человек связано с местом.';
    destination=!pick&&region.destination(places);
    (pick?get('.geoPick'):get('.geoTools')).querySelector(pick?'p':'small').after(credit);
    regionButton.hidden=!!pick;
    tabs[2].textContent='Без точки · '+unplaced.length;
    if(!places.length)tab=1;
    dialog.classList.toggle('picking',!!pick);
    fitAll.textContent=pick?'К точке':'Все места';
    modeTo('map');dialog.showModal();
    setPoint(valid(initial)?initial:null);
    if(destination)regionalView();else fit(pick&&point?[point]:places);
    if(pick&&point)zoom=Math.min(zoom,10);
    if(!pick)render();
    get('.geoClose').focus({preventScroll:true});
  }
  for(const b of document.querySelectorAll('[data-geography]')){
    b.insertAdjacentHTML('afterbegin',icon);
    b.title='Зал географии';b.setAttribute('aria-label','Зал географии');
    b.onclick=()=>open();
  }
  return {open};
}
