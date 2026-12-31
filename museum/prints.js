function museumArt({canvas,texture},pictures,museum){
  const sheet=(w,h,draw)=>texture(canvas(w,h,(c,w,h)=>{
    c.textAlign='center';c.fillStyle='#fffae9';c.fillRect(0,0,w,h);
    draw(c,w,h);
  }));
  function lines(c,words,width,n) {
    const rows=[''];
    for(const word of words.split(/\s+/)){
      const i=rows.length-1,test=rows[i]?rows[i]+' '+word:word;
      if(rows[i]&&c.measureText(test).width>width){
        if(rows.length===n){rows[i]+='…';break}
        rows.push(word);
      }else rows[i]=test;
    }
    return rows;
  }
  function landscape(c,h,x,y,w) {
    const picture=pictures.get(h.node.photo);
    if(picture){
      const size=Math.min(picture.width,picture.height);
      c.drawImage(picture,(picture.width-size)/2,(picture.height-size)/2,size,size,x,y,w,w);
      return;
    }
    c.save();c.translate(x,y);c.scale(w/600,w/600);
    const red=h.line===1,woods=red?['#ecb181','#c86b45','#904533']:['#afc4a0','#558672','#214e48'];
    const disc=(u,v,r,color)=>{
      c.fillStyle=color;c.beginPath();c.arc(u,v,r,0,Math.PI*2);c.fill();
    };
    c.fillStyle=red?'#f8d8ae':'#cfe3d9';c.fillRect(0,0,600,600);
    disc(300,225,164,'#fffae2');disc(300,225,144,'#edb75c');disc(300,225,140,'#fffae2');
    c.fillStyle=woods[2];c.font='136px Georgia';
    c.fillText(initials(h.name),300,263,266);
    for(let i=0;i<3;i++){
      c.fillStyle=woods[i];c.beginPath();c.moveTo(0,600);
      for(let j=0;j<=16;j++)c.lineTo(37.5*j,352+i*80+Math.sin(j*.35+h.level+i*2.7)*50);
      c.lineTo(600,600);c.fill();
    }
    for(const [u,v] of [[60,201],[129,297],[493,302],[542,232]]){
      for(const sign of [-1,1]){
        c.fillStyle=sign<0?woods[2]:woods[1];c.beginPath();
        c.moveTo(u,v);c.lineTo(u+sign*64,v+227);c.lineTo(u,v+227);c.fill();
      }
    }
    for(const [u,v,s] of [[448,105,14],[83,138,21],[127,187,10],[493,159,27],[63,64,9]]){
      c.fillStyle='#fff9df';c.beginPath();
      for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?s/4:s;c.lineTo(u+Math.cos(a)*r,v+Math.sin(a)*r)}
      c.fill();
    }
    c.restore();
  }
  return {
    portrait:h=>sheet(768,768,c=>landscape(c,h,0,0,768)),
    tablet:h=>sheet(760,1000,c=>{
      landscape(c,h,38,38,684);
      c.fillStyle='#203f34';c.font='62px Georgia';
      const rows=lines(c,h.name,698,2);
      rows.forEach((s,i)=>c.fillText(s,380,817+(2-rows.length)*31+i*66,700));
      c.fillStyle='#854830';c.font='36px Arial';c.fillText(h.node.dates,380,957,670);
    }),
    chapter:h=>sheet(1320,600,c=>{
      c.textAlign='left';c.fillStyle=h.line===1?'#a43d22':'#255948';
      c.font='bold 32px Arial';c.fillText('ПОКОЛЕНИЕ  '+(h.level+1)+'    /    ЗАЛ  '+(museum.rooms.indexOf(h)+1),68,94,1170);
      c.fillStyle='#49372a';c.font='48px Georgia';
      lines(c,h.node.story||h.name,1170,6).forEach((row,i)=>c.fillText(row,68,193+62*i,1170));
    })
  };
}
