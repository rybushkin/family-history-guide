/* Moscow is a geographic landmark, never an extra place or person. */
const moscowOverview=(()=>{
  const xy=([,x,y])=>({lon:41+x/1000,lat:55+y/1000});
  const capital=xy(regionalCities[0]);
  const cos=a=>Math.cos(a*Math.PI/180);
  const small=(w,h)=>w<560||h<420;
  const visible=(lat,lon,sx,sy,w,h)=>sy>=32&&sy<=2600&&
    lat>50.7-h/(2*sy)&&lat<58.9+h/(2*sy)&&lon>33.7-w/(2*sx)&&lon<47.9+w/(2*sx);
  const intersects=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
  function destination(places){
    if(!places.every(p=>p.example))return;
    return places.find(p=>p.name==='Луговое'&&p.lat===55.08&&p.lon===44.71);
  }
  function viewport(w,h,end){
    const base=Math.min(w/360,h/180);
    if(!end)return {lat:capital.lat,lon:capital.lon,zoom:Math.min(w/2,h/1.6)/base};
    const compact=small(w,h);
    const mid=(end.lat+capital.lat)/2;
    const span=Math.min(w*.67,Math.max(120,w-154));
    const scale=span/((end.lon-capital.lon)*cos(mid));
    const lat=mid+(compact?-12:8)/scale;
    return {lat,lon:(capital.lon+end.lon)/2+(compact?15:0)/(scale*cos(lat)),zoom:scale/base};
  }
  let paths;
  function terrain(c,w,h,lat,lon,sx,sy){
    if(!visible(lat,lon,sx,sy,w,h))return;
    paths??=regionalPaths.map(s=>new Path2D(s));
    const transform=new DOMMatrix([sx/1000,0,0,-sy/1000,w/2+(41-lon)*sx,h/2+(lat-55)*sy]);
    c.save();c.lineJoin='round';c.lineCap='round';
    const width=Math.min(1.7,Math.max(.7,sy/130));
    const colors=['#a6b588','#dea873','#659fa5','#659fa5','#bb8a55','#a47246'];
    for(const [i,path] of paths.entries()){
      const layer=new Path2D();layer.addPath(path,transform);
      if(i<3){
        c.globalAlpha=i===0?.73:.88;c.fillStyle=colors[i];c.fill(layer);
      }else{
        c.globalAlpha=.88;c.strokeStyle=colors[i];c.lineWidth=[0,0,0,1.3,1.9,3.2][i]*width;c.stroke(layer);
        if(i>3){c.strokeStyle='#fff3d4';c.lineWidth=(i===4?1:1.9)*width;c.stroke(layer)}
      }
    }
    c.restore();
  }
  function city(c,w,h,x,y,name,rank,blocked){
    const main=rank===1,big=rank<=5,compact=small(w,h);
    if(x<8||x>w-8||y<8||y>h-8)return;
    const size=main?(compact?22:30):big?(compact?13:17):(compact?12:14);
    c.font='bold '+size+'px '+(main?'Georgia':'Arial');
    const width=c.measureText(name).width,dy=size*.65,off=main?16:8;
    const below=[x-width/2,y+dy+off],above=[x-width/2,y-dy-off];
    const sides=[[x+off,y],[x-off-width,y]];
    for(const [tx,ty] of main?[below,above,...sides]:[...sides,below,above]){
      const box=[Math.min(tx-5,x-6),Math.min(ty-dy,y-6),Math.max(tx+width+5,x+6),Math.max(ty+dy,y+6)];
      if(box[0]<2||box[1]<2||box[2]>w-2||box[3]>h-2||blocked.some(b=>intersects(box,b)))continue;
      blocked.push(box);
      c.fillStyle=main?'#173f3b':'#4d412e';c.strokeStyle='#fff5db';
      c.lineWidth=main?3:1.5;
      c.beginPath();c.arc(x,y,main?10:big?4:3,0,Math.PI*2);c.fill();c.stroke();
      if(main){
        c.fillStyle='#fff0c8';c.beginPath();c.arc(x,y,4,0,Math.PI*2);c.fill();c.fillStyle='#173f3b';
      }
      c.textAlign='left';c.textBaseline='middle';c.lineWidth=main?5:3.5;
      c.strokeText(name,tx,ty);c.fillText(name,tx,ty);break;
    }
  }
  function labels(c,w,h,lat,lon,sx,sy,blocked,end){
    if(!visible(lat,lon,sx,sy,w,h))return;
    const x=w/2+(capital.lon-lon)*sx,y=h/2+(lat-capital.lat)*sy;
    c.save();c.lineJoin='round';
    if(end){
      const u=w/2+(end.lon-lon)*sx,v=h/2+(lat-end.lat)*sy;
      const fraction=w<350?.58:.5;
      const tx=x+(u-x)*fraction,ty=y+(v-y)*fraction;
      c.strokeStyle='#8c4026';c.lineWidth=2;c.setLineDash([4,7]);c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
      c.setLineDash([]);c.lineWidth=1;c.fillStyle='#fff9ea';
      c.beginPath();c.roundRect(tx-42,ty-13,84,26,13);c.fill();c.stroke();
      c.fillStyle='#883319';c.textAlign='center';c.textBaseline='middle';c.font='bold 14px Arial';
      c.fillText('≈ 450 км',tx,ty+1);blocked.push([tx-45,ty-15,tx+45,ty+15]);
    }
    city(c,w,h,x,y,'Москва',1,blocked);
    c.restore();
  }
  function towns(c,w,h,lat,lon,sx,sy,blocked){
    if(!visible(lat,lon,sx,sy,w,h))return;
    c.save();c.lineJoin='round';
    const limit=Math.min(11,sy<80?6:sy<180?7:9);
    const gap=small(w,h)?14:24;
    for(const item of regionalCities){
      const [name,,,rank]=item;
      if(rank===1)continue;
      if(rank>limit)break;
      const pt=xy(item),x=w/2+(pt.lon-lon)*sx,y=h/2+(lat-pt.lat)*sy;
      if(blocked.some(b=>intersects([x-gap,y-gap,x+gap,y+gap],b)))continue;
      city(c,w,h,x,y,name,rank,blocked);
    }
    c.restore();
  }
  return {destination,viewport,terrain,labels,towns,
    hint:'Учебный пример. Места условные. От Москвы до Лугового около 450 км по прямой.'};
})();
