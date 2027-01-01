const test=require('node:test');
const assert=require('node:assert/strict');
const {layout,verify}=require('../museum/model.js');
const demo=require('../museum/demo.json');

test('Вымышленное дерево и переходы между залами',()=>{
  const project=verify(demo),tree=layout(project);
  assert.equal(tree.rooms.length,7);
  assert.equal(tree.home.name,'Мария Карасёва');
  assert.equal(tree.home.parents[0].name,'Иван Савельевич Карасёв');
  assert.equal(tree.home.parents[1].name,'Анна Карасёва');
  for(const node of tree.rooms){
    assert.match(node.name,/Карасёва?$/);
    for(const door of node.doors){
      const other=door.to.doors.find(d=>d.to===node);
      assert.equal(other.x,door.x);
      assert.notEqual(other.forward,door.forward);
      assert.equal(Math.abs(door.to.x-node.x),tree.W);
      assert.equal(Math.abs(door.to.z-node.z),tree.step);
    }
  }
});

test('Односторонняя ветвь после сохранения и загрузки',()=>{
  const raw={version:1,title:demo.title,root:{name:demo.root.name,parents:[null,demo.root.parents[1]]}};
  const project=verify(raw);
  assert.deepEqual(verify(JSON.parse(JSON.stringify(project))),project);
  const tree=layout(project);
  assert.equal(tree.home.doors.length,1);
  assert.equal(tree.home.doors[0].x,2.9);
  assert.equal(tree.byId.get('r11').child.name,'Анна Карасёва');
});

test('Импорт отбрасывает лишние поля и не принимает внешние ссылки на фото',()=>{
  const raw=structuredClone(demo);
  raw.root.notes='ignored';
  assert(!('notes' in verify(raw).root));
  raw.root.photo='https://example.org/photo.jpg';
  assert.throws(()=>verify(raw));
  raw.root.photo='data:image/svg+xml,<svg/>';
  assert.throws(()=>verify(raw));
});

test('Проверка структуры и размера дерева',()=>{
  const raw=structuredClone(demo);
  for(const root of [null,{name:' '},{name:'x',parents:[]},{name:'x',story:'a'.repeat(1601)}])
    assert.throws(()=>verify({...raw,root}));
  let root={name:raw.root.name};
  for(let i=0;i<11;i++)root={name:raw.root.name,parents:[root,null]};
  assert.equal(layout(verify({...raw,root})).rooms.length,12);
  assert.throws(()=>verify({...raw,root:{name:raw.root.name,parents:[root,null]}}));
  let pair={name:raw.root.name};
  for(let i=0;i<6;i++)pair={name:raw.root.name,parents:[pair,pair]};
  assert.equal(layout(verify({...raw,root:pair})).rooms.length,127);
  assert.throws(()=>verify({...raw,root:{name:raw.root.name,parents:[pair,null]}}));
});

test('Старые проекты сохраняют бумажный стиль, смена интерьера сохраняет родство',()=>{
  const original=verify(demo);
  assert.equal(original.style,'paper');
  assert.equal(verify({...demo,style:'invalid'}).style,'paper');
  for(const style of ['paper','yarn','gallery']){
    const saved=verify(JSON.parse(JSON.stringify({...original,style})));
    const tree=layout(saved);
    assert.equal(tree.style,style);
    assert.deepEqual(saved.root,original.root);
    assert.equal(tree.home.doors.length,2);
    assert.equal(tree.byId.get('r0').x,-5.8);
  }
});

test('Места хранятся в карточках, в том числе без координат',()=>{
  const base={version:1,title:'Проект',root:{name:'Имя'}};
  assert(!('place' in verify(base).root));
  for(const place of [{name:'Луговое'},{name:'Ноль',lat:0,lon:0},{name:'Полюс',lat:-90,lon:180}]){
    const raw={...base,root:{name:'Имя',place:{...place,extra:'ignored'}}};
    const roundtrip=verify(JSON.parse(JSON.stringify(verify(raw))));
    assert.deepEqual(layout(roundtrip).home.node.place,place);
  }
  for(const place of [null,{},[],{name:' '},{name:'Н'.repeat(91)},{name:'А',lat:0},{name:'А',lat:null,lon:0},
    {name:'А',lon:0,lat:91},{name:'А',lon:-181,lat:0},{name:'А',lat:0,lon:NaN},{name:'А',lat:'0',lon:0}]){
    assert.throws(()=>verify({...base,root:{name:'И',place}}));
  }
  const points=layout(verify(demo)).rooms.map(h=>h.node.place);
  assert(points.every(p=>p.example));
  assert.equal(new Set(points.map(p=>p.name)).size,6);
});

test('Обзор Москвы сохраняет места Карасёвых и не подменяет точки своего дерева',()=>{
  const read=file=>require('node:fs').readFileSync(require('node:path').join(__dirname,'../museum',file),'utf8');
  const overview=require('node:vm').runInNewContext(read('central-russia.js')+'\n'+read('moscow.js')+'\nmoscowOverview');
  const places=layout(verify(demo)).rooms.map(h=>h.node.place);
  const end=overview.destination(places);
  assert.equal(end.name,'Луговое');
  assert.equal(places.filter(p=>p.name===end.name).length,2);
  assert.equal(overview.destination([]),undefined);
  assert.equal(overview.destination([{...end,example:false}]),undefined);
  assert.equal(overview.destination([...places,{name:'Другое место',lat:0,lon:0}]),undefined);
  assert.equal(overview.destination([{...end,lon:10}]),undefined);
  for(const [w,h] of [[320,213],[375,323],[574,330],[952,744]]){
    const {lat,lon,zoom}=overview.viewport(w,h,end);
    const sy=Math.min(w/360,h/180)*zoom,sx=sy*Math.cos(lat*Math.PI/180);
    const xCoord=p=>w/2+(p.lon-lon)*sx,yCoord=p=>h/2+(lat-p.lat)*sy;
    const start={lon:37.617,lat:55.751};
    assert(xCoord(start)>50&&xCoord(end)<w-50);
    assert(yCoord(start)>38&&yCoord(end)<h-65);
    assert(xCoord(end)-xCoord(start)>155);
  }
});
