/* A project is a rooted pedigree. Paths are generated, never trusted from a file. */
const Pedigree=(()=>{
  const maxDepth=12,maxCount=127,maxBytes=20*1024*1024;
  const styles=['paper','yarn','gallery'];
  function verify(value) {
    const fail=reason=>{throw new Error(reason)};
    const field=(s,max,required=false)=>{
      if(s===undefined&&!required)return '';
      if(typeof s!=='string'||s.length>max||(required&&!s.trim()))fail('Проверьте имена и длину полей в проекте.');
      return s.trim();
    };
    if(value?.version!==1)fail('Выберите JSON-проект этой мастерской.');
    let n=0,bytes=0;
    function parse(node,depth) {
      if(depth>=maxDepth||++n>maxCount)fail('В проекте может быть до 12 поколений и 127 человек.');
      if(!node||typeof node!=='object'||Array.isArray(node))fail('Не удалось прочитать карточку.');
      const {parents=[null,null]}=node;
      if(!Array.isArray(parents)||parents.length!==2)fail('Проверьте связи с родителями.');
      const photo=field(node.photo,800000);
      if(photo&&!/^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+=*$/.test(photo))fail('Не удалось прочитать фотографию.');
      bytes+=photo.length;
      if(bytes>maxBytes-1000000)fail('Фотографии занимают больше 19 МБ. Удалите часть снимков.');
      let place;
      if(node.place!==undefined){
        const p=node.place;
        if(!p||typeof p!=='object'||Array.isArray(p))fail('Проверьте место.');
        place={name:field(p.name,90,true)};
        if(p.lat!==undefined||p.lon!==undefined){
          if(!Number.isFinite(p.lat)||!Number.isFinite(p.lon)||Math.abs(p.lat)>90||Math.abs(p.lon)>180)
            fail('Проверьте широту и долготу.');
          place.lat=p.lat;place.lon=p.lon;
          if(p.example===true)place.example=true;
        }
      }
      return {...(place?{place}:{}),name:field(node.name,72,true),dates:field(node.dates,40),story:field(node.story,1600),photo,
        parents:parents.map(p=>p===null?null:parse(p,depth+1))};
    }
    const style=styles.includes(value.style)?value.style:'paper';
    return {version:1,style,title:field(value.title,54,true),root:parse(value.root,0)};
  }
  function layout(project) {
    const rooms=[],byId=new Map(),W=5.8,step=17.6;
    function visit(node,id,x,level,line,child) {
      const room={node,name:node.name,id,x,z:-level*step,level,line,child,doors:[],parents:[]};
      rooms.push(room);byId.set(id,room);
      if(child){
        const mid=(child.x+x)/2;
        child.doors.push({from:child,to:room,forward:true,x:mid});
        room.doors.push({from:room,to:child,forward:false,x:mid});
      }
      room.parents=node.parents.map((p,i)=>p?visit(p,id+i,x+(i?W:-W),level+1,i?1:-1,room):null);
      return room;
    }
    const home=visit(project.root,'r',0,0,0,null);
    function label(d) {
      const role=d.forward?(d.to.line===1?'Мать':'Отец'):'Обратно';
      return [role,d.to.name];
    }
    return {style:project.style,W,step,front:8.4,rear:3,lane:2.9,boundary:11.5,home,rooms,byId,label};
  }
  return {verify,layout,styles,maxDepth,maxCount,maxBytes};
})();
if(typeof module!=='undefined')module.exports=Pedigree;
