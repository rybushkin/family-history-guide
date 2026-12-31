/* Offline physical atlas, shared by the globe and the plate. */
function physicalAtlas(){
  const rad=Math.PI/180, size=3600;
  const paths=atlasVectors.map(layer=>{
    const p=new Path2D();
    for(const line of layer){
      let x=0,y=0;
      for(let i=0;i<line.length;i+=2){
        x+=line[i];y+=line[i+1];
        if(!i)p.moveTo(x/100,-y/100);else p.lineTo(x/100,-y/100);
      }
    }
    return p;
  });
  const sea='#386d74',ink='#98734a',land='#edd6a6';
  function paint(c,scale){
    const [coast,lakes,rivers]=paths;
    c.lineJoin='round';
    c.fillStyle=sea;c.fillRect(-180,-90,360,180);
    if(scale<200){
      for(const [w,a] of [[11,.09],[6,.16],[3,.24]]){
        c.lineWidth=w/scale;c.strokeStyle='rgba(185,221,202,'+a+')';c.stroke(coast);
      }
    }
    c.fillStyle=land;c.strokeStyle=ink;c.lineWidth=.85/scale;
    c.fill(coast);c.stroke(coast);
    c.fillStyle='#689797';c.fill(lakes);
    c.strokeStyle='#659393';c.lineWidth=.95/scale;c.stroke(rivers);
    c.beginPath();
    for(let i=-180;i<=180;i+=15){c.moveTo(i,-90);c.lineTo(i,90)}
    for(let i=-75;i<90;i+=15){c.moveTo(-180,i);c.lineTo(180,i)}
    c.strokeStyle='rgba(253,246,204,.29)';c.lineWidth=.92/scale;c.stroke();
  }
  const texture=document.createElement('canvas');
  texture.width=size;texture.height=size/2;
  const t=texture.getContext('2d');
  t.translate(size/2,size/4);t.scale(size/360,size/360);paint(t,size/360);
  const pixels=new Uint32Array(t.getImageData(0,0,size,size/2).data.buffer);
  const sphere=document.createElement('canvas'),s=sphere.getContext('2d');
  let last='';
  function globe(c,x,y,r,lat,lon,busy){
    const n=Math.min(busy?380:1280,Math.ceil(r*3));
    const key=[n,lat,lon].join('/');
    if(key!==last){
      sphere.width=sphere.height=n;
      // Inverse orthographic projection. Each visible pixel is on the unit sphere.
      const img=s.createImageData(n,n),out=new Uint32Array(img.data.buffer);
      const a=Math.sin(lat*rad),b=Math.cos(lat*rad);
      for(let j=0;j<n;j++){
        const v=1-(2*j+1)/n,q=1-v*v;
        for(let i=0;i<n;i++){
          const u=(2*i+1)/n;
          const dx=u-1,d=q-dx*dx;
          if(d<0)continue;
          const z=Math.sqrt(d);
          const col=((540+lon+Math.atan2(dx,z*b-v*a)/rad)*size/360)%size;
          const row=(90-Math.asin(Math.min(1,Math.max(-1,v*b+z*a)))/rad)*size/360;
          out[j*n+i]=pixels[Math.min(size/2-1,row|0)*size+(col|0)];
        }
      }
      s.putImageData(img,0,0);last=key;
    }
    c.save();c.translate(x,y);
    const brass=c.createLinearGradient(-r,-r,r,r);
    ['#844322','#fff0ad','#b27631','#f9d99b','#79401e'].forEach((v,i)=>brass.addColorStop(i/4,v));
    c.strokeStyle=brass;
    const ring=(radius,w)=>{
      c.lineWidth=w;c.beginPath();c.arc(0,0,radius,0,2*Math.PI);c.stroke();
    };
    ring(r*1.065,Math.max(3,r*.018));
    c.setLineDash([1,Math.PI*r*2.08/180-1]);ring(1.04*r,r*.021);c.setLineDash([]);
    c.shadowColor='#210f08a8';c.shadowBlur=28;c.shadowOffsetY=16;
    c.drawImage(sphere,-r,-r,2*r,2*r);
    c.shadowColor='transparent';
    c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.clip();
    const light=c.createRadialGradient(-r*.36,-r*.51,0,0,0,r*1.03);
    light.addColorStop(0,'#fffada45');light.addColorStop(.55,'#ffecac03');
    light.addColorStop(.9,'#041c2760');light.addColorStop(1,'#0c1826b0');
    c.fillStyle=light;c.fillRect(-r,-r,2*r,2*r);
    ring(r,2);c.restore();
  }
  function flat(c,w,h,lat,lon,sx,sy,terrain){
    c.fillStyle=sea;c.fillRect(0,0,w,h);
    const top=h/2+lat*sy;
    for(let world=-1;world<=1;world++){
      const left=w/2+(world*360-lon)*sx;
      if(left-180*sx>w||left+180*sx<0)continue;
      c.save();c.translate(left,top);c.scale(sx,sy);
      if(sy<=8)c.drawImage(texture,-180,-90,360,180);
      else paint(c,sy);
      c.restore();
    }
    terrain?.(c,w,h,lat,lon,sx,sy);
    if(sy>13){
      const step=10**Math.floor(Math.log10(180/sy));
      c.save();c.strokeStyle='#57412324';c.lineWidth=1;c.setLineDash([4,6]);c.beginPath();
      for(const [mid,origin,k,side,vertical] of [[w/2,-lon,sx,w,true],[h/2,lat,sy,h,false]]){
        const delta=step*k*(step*k<65?5:1);
        for(let a=(mid+origin*k)%delta;a<side;a+=delta){
          if(vertical){c.moveTo(a,0);c.lineTo(a,h)}
          else {c.moveTo(0,a);c.lineTo(w,a)}
        }
      }
      c.stroke();c.restore();
    }
    const shade=c.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.hypot(w,h)/2);
    shade.addColorStop(.45,'#f8eaca08');shade.addColorStop(1,'#41230e33');
    c.fillStyle=shade;c.fillRect(0,0,w,h);
    const km=111.2/sy,power=10**Math.floor(Math.log10(100*km));
    const len=power*(100*km/power>=5?5:100*km/power>=2?2:1);
    const label=len>=1?+len.toFixed(2)+' км':Math.round(len*1000)+' м';
    c.save();c.translate(20,h-21);c.lineWidth=2;
    c.fillStyle='#fff9e7ee';c.beginPath();c.roundRect(-9,-24,len/km+24,39,9);c.fill();
    c.font='12px Arial';c.fillStyle=c.strokeStyle='#3d352c';c.fillText(label,0,-7);
    c.beginPath();c.moveTo(0,-3);c.lineTo(0,2);c.lineTo(len/km,2);c.lineTo(len/km,-3);c.stroke();c.restore();
  }
  return {globe,flat};
}
