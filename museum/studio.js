window.buildGallery=function(canvas,register,museum,pictures){
  const T=THREE, V=T.Vector3, PI=Math.PI;
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(62,1,.038,50);
  scene.background=new T.Color(0x986c50);
  let seed=127;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const paint=(w,h,fn)=>{
    const sheet=document.createElement('canvas');
    sheet.width=w;sheet.height=h;fn(sheet.getContext('2d'),w,h);return sheet;
  };
  function texture(source){
    const t=new T.CanvasTexture(source);
    t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    return t;
  }
  const art=museumArt({canvas:paint,texture,rand},pictures,museum);
  const pulp=texture(paint(512,512,(c,w,h)=>{
    const img=c.createImageData(w,h);
    for(let i=0;i<img.data.length;i+=4){
      const f=rand()*215+20;
      img.data.set([f,f,f,255],i);
    }
    c.putImageData(img,0,0);
    for(let j=0;j<3200;j++){
      const x=rand()*w,y=rand()*h;
      c.beginPath();c.moveTo(x,y);
      c.quadraticCurveTo(x+2,y+rand()*4-2,x+rand()*9,y+rand()*8-4);
      c.lineWidth=.4+rand();c.strokeStyle=j%2?'#ffffff66':'#00000051';c.stroke();
    }
  }));
  pulp.wrapS=pulp.wrapT=T.RepeatWrapping;
  const lamp=new T.OrthographicCamera(-9.8,9.8,9.8,-9.8,.1,43);
  const side=Math.min(2048,renderer.capabilities.maxTextureSize);
  const atlas=new T.WebGLRenderTarget(side,side,{depthTexture:new T.DepthTexture(side,side)});
  const depthPass=new T.MeshDepthMaterial({side:T.DoubleSide});
  const sunMatrix=new T.Matrix4();
  const vertexShader=`
    attribute vec3 pigment;
    attribute float finish;
    varying float surface;
    varying vec3 p,n,ink;
    varying vec2 coord;
    void main(){
      p=(modelMatrix*vec4(position,1.)).xyz;
      n=normal;ink=pigment;coord=uv;surface=finish;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`;
  const fragmentShader=`
    varying vec3 p,n,ink;
    varying vec2 coord;
    varying float surface;
    uniform mat4 lightSpace;
    uniform sampler2D fibres,depthMap,printMap;
    #if defined(YARN) || defined(GALLERY)
    uniform sampler2D fabric;
    ${surfaceFunctions}
    #endif
    uniform float texel;
    float shadow(vec3 normal){
      vec3 q=(lightSpace*vec4(p+normal*.011,1.)).xyz*.5+.5;
      float edge=max(abs(q.x-.5),abs(q.y-.5));
      if(edge>.497)return 0.;
      float shadow=0.;
      float separation=max(0.,q.z-texture2D(depthMap,q.xy).r);
      float spread=mix(.82,3.8,smoothstep(.0005,.048,separation));
      vec2 d=vec2(.707,.707);
      for(int i=0;i<12;i++){
        float r=spread*sqrt(float(i)+.25);
        float z=texture2D(depthMap,q.xy+d*r*texel).r;
        shadow+=smoothstep(.00022,.0007,q.z-z);
        d=mat2(-.73737,.67549,-.67549,-.73737)*d;
      }
      return shadow/12.*(1.-smoothstep(.43,.497,edge));
    }
    void main(){
      vec3 normal=normalize(n)*(gl_FrontFacing?1.:-1.);
      float l=clamp(floor((-p.z+6.1)/17.6),-1.,12.);
      float age=clamp((-p.z+12.)/158.,0.,1.);
      float d=-p.z-l*17.6;
      float x=mod(p.x+l*5.8+5.8,11.6)-5.8;
      float wall=max(0.,5.8-abs(x)),end=min(8.4-d,d+3.);
      float arch=abs(abs(x)-2.9);
      float tunnel=1.-smoothstep(-.24,.15,end);
      float shade=shadow(normal);
      vec3 light=normalize(vec3(.64,1.,.51));
      float diffuse=max(0.,dot(normal,light));
      float ao=1.-.19*exp(-abs(p.y)*4.)-.13*exp(-abs(p.y-4.85)*5.);
      ao*=1.-.23*exp(-wall*3.1)*(1.-abs(normal.x));
      ao*=1.-.22*exp(-abs(end)*3.2)*smoothstep(1.14,1.52,arch)*(1.-abs(normal.z));
      ao*=1.-.14*tunnel;
      float windowLight=exp(-.061*wall*wall-.17*pow(abs(d-4.54),2.))*step(.0,x);
      float pool=exp(-.3*x*x-.38*pow(abs(d-7.9),2.)-.53*pow(abs(p.y-2.36),2.));
      float level=1.-.68*age;
      float intensity=(.825+.354*diffuse+.021*normal.y+.038*normal.x+.18*windowLight);
      intensity*=1.-shade*(.14+.15*diffuse);
      intensity+=.045*cos(x*.79)+.037*cos(d*1.25)+.028*normal.z;
      // Occlusion in the recessed seams between successive die-cut sheets.
      #ifdef PAPER
      if(end>-.04&&end<.385&&abs(normal.z)>.94){
        float radius=length(vec2(arch,max(0.,p.y-2.14)));
        float occlusion=0.;
        for(int i=0;i<5;i++){
          float band=1.25+float(i)*.089+float(i*i)*.008;
          float distanceToEdge=band-radius;
          if(distanceToEdge>0.)occlusion+=.21*exp(-distanceToEdge*23.)*smoothstep(.0,.075,.056+float(i)*.077-end);
        }
        intensity*=1.-occlusion;
      }
      #endif
      vec3 illum=mix(vec3(.997,.99,1.),vec3(1.,.824,.67),age)*level*intensity*ao;
      illum+=vec3(.23,.15,.07)*age*(pool+tunnel*.48);
      vec3 color=ink;
      #ifdef PRINT
        vec4 print=texture2D(printMap,coord);
        if(print.a<.47)discard;
        color=print.rgb;
        illum=clamp(illum,vec3(.69,.64,.59),vec3(1.04));
      #endif
      if(p.y<.002 && normal.y>.9){
        float circle=length(vec2(x,d-5.82));
        #ifdef PAPER
        if(l==0.){
          illum*=1.-.55*exp(-max(0.,circle-1.)*4.);
          float path=abs(x)-1.44-1.46*smoothstep(5.36,7.53,d);
          if(abs(path)<.06 && d>5.68 && d<8.6){
            color=mix(color,x<0.?vec3(.24,.45,.4):vec3(.78,.32,.2),.61);
            if(abs(path)<.012&&fract(d*8.)<.47)color=vec3(.99,.88,.69);
          }
          if(abs(circle-1.42)<.016||abs(circle-1.49)<.008)color=vec3(.75,.49,.28);
          if(abs(circle-1.31)<.025&&sin(atan(x,d-5.82)*64.)>.23)color=vec3(.99,.88,.68);
        }
        float fold=abs(fract((d+.15)*.263)-.5);
        color*=1.-.072*(1.-smoothstep(0.,.005,fold));
        if(arch<1.38 && tunnel>.9 && abs(arch-.99)<.037) color=vec3(.71,.46,.31);
        #endif
        float strip=abs(d-4.54-.37*wall);
        float sun=(1.-smoothstep(1.13,1.52,strip))*smoothstep(.44,1.33,wall)*(1.-smoothstep(6.7,8.52,wall));
        illum+=vec3(.19,.16,.098)*sun*level*(1.-shade);
        illum*=1.-.33*exp(-2.8*length(vec2(max(0.,abs(d-4.47)-1.28),max(0.,abs(x-5.03)-.23))));
      }
      vec3 an=abs(normal);
      vec2 uv=an.y>.63?p.xz:(an.x>.63?p.zy:p.xy);
      float grain=(texture2D(fibres,uv*.29).r-.5)*.136+
        (texture2D(fibres,uv*.061).r-.5)*.047+
        (texture2D(fibres,uv*.013).r-.5)*.038+
        (texture2D(fibres,gl_FragCoord.xy/512.).r-.5)*.053;
      #ifdef YARN
      ${knitSurface}
      #elif defined(GALLERY)
      ${gallerySurface}
      #else
      color=(color+grain*.72)*illum;
      #endif
      float fog=smoothstep(9.,29.,length(p-cameraPosition));
      gl_FragColor=vec4(mix(color,vec3(.79,.65,.49)*level,fog*.79),1.);
    }`;
  let fabric;
  function material(map,style='paper'){
    if(style==='yarn'&&!fabric){
      fabric=texture(knitPattern(paint,rand));
      fabric.wrapS=fabric.wrapT=T.RepeatWrapping;
    }
    return new T.ShaderMaterial({vertexShader,fragmentShader,side:T.DoubleSide,
      defines:map?{PRINT:1}:{[style.toUpperCase()]:1},uniforms:{lightSpace:{value:sunMatrix},depthMap:{value:atlas.depthTexture},
        texel:{value:1/side},fabric:{value:fabric||null},fibres:{value:pulp},printMap:{value:map||null}}});
  }
  const stocks=new Map(),rooms=new Map(),layers=new T.Group();
  let stock;
  scene.add(layers);
  const boxGeo=new T.BoxGeometry(),quadGeo=new T.PlaneGeometry();
  const tint=new T.Color();
  function group(parent,x=0,y=0,z=0,a=0){
    const g=new T.Group();g.position.set(x,y,z);g.rotation.y=a;parent.add(g);return g;
  }
  function part(g,color,geo,x=0,y=0,z=0){
    const o=new T.Mesh(geo,stock);o.position.set(x,y,z);
    o.userData.color=color;g.add(o);return o;
  }
  function box(g,c,x,y,z,w,h,d){
    const b=part(g,c,boxGeo,x,y,z);b.scale.set(w,h,d);return b;
  }
  function cut(g,c,points,z,depth=.016){
    const s=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
    const shape=new T.ExtrudeGeometry(s,{depth,bevelEnabled:false});
    return part(g,c,shape,0,0,z);
  }
  function fold(g,c,faces){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(faces.flat(2),3));
    geo.computeVertexNormals();
    return part(g,c,geo);
  }
  // Keep the vertex normals of rounded surfaces. Bake local transforms only
  // once and share indexed vertices instead of duplicating every triangle.
  function batch(g,stage,cast){
    g.updateMatrixWorld(true);
    let count=0,length=0;
    g.traverse(o=>{
      if(!o.isMesh)return;
      count+=o.geometry.attributes.position.count;
      length+=o.geometry.index?.count||o.geometry.attributes.position.count;
    });
    const data=new T.BufferGeometry();
    function attribute(name,size){
      const a=new T.BufferAttribute(new Float32Array(count*size),size);
      data.setAttribute(name,a);return a;
    }
    const pos=attribute('position',3),rgb=attribute('pigment',3),uv=attribute('uv',2);
    const normals=attribute('normal',3),finish=attribute('finish',1);
    const indices=count>65535?new Uint32Array(length):new Uint16Array(length);
    const v=new V(),nm=new T.Matrix3();
    let base=0,offset=0;
    g.traverse(o=>{
      if(!o.isMesh)return;
      const geo=o.geometry,a=geo.attributes.position;
      const normal=geo.attributes.normal,coord=geo.attributes.uv;
      const {kind=0,repeatX=1,repeatY=1}=o.userData;
      nm.getNormalMatrix(o.matrixWorld);
      const mirror=o.matrixWorld.determinant()<0?-1:1;
      tint.setHex(o.userData.color,T.LinearSRGBColorSpace);
      for(let j=0;j<a.count;j++){
        v.fromBufferAttribute(a,j).applyMatrix4(o.matrixWorld);
        pos.setXYZ(base+j,v.x,v.y,v.z);
        v.fromBufferAttribute(normal,j).applyNormalMatrix(nm).multiplyScalar(mirror);
        normals.setXYZ(base+j,v.x,v.y,v.z);
        rgb.setXYZ(base+j,tint.r,tint.g,tint.b);
        if(coord)uv.setXY(base+j,coord.getX(j)*repeatX,coord.getY(j)*repeatY);
        finish.setX(base+j,kind);
      }
      for(let j=0;j<(geo.index?.count||a.count);j++)indices[offset++]=base+(geo.index?geo.index.getX(j):j);
      base+=a.count;
    });
    data.setIndex(new T.BufferAttribute(indices,1));
    const m=new T.Mesh(data,stock);if(cast)m.layers.enable(1);stage.add(m);
  }
  // A single depth-tested glow pass for all the lights in a room.
  const bloom=new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    uniforms:{height:{value:1}},
    vertexShader:`
      attribute float diameter;
      uniform float height;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        mv.z+=min(.14,diameter*.13);
        gl_PointSize=clamp(height*projectionMatrix[1][1]*diameter/(-2.*mv.z),1.,196.);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      void main(){
        vec2 v=gl_PointCoord-.5;
        float f=dot(v,v);
        gl_FragColor=vec4(1.,.592,.187,.21*exp(-19.*f)+.36*exp(-93.*f));
      }`
  });
  function section(h){
    if(rooms.has(h)){
      const room=rooms.get(h);rooms.delete(h);rooms.set(h,room);return room;
    }
    if(!stocks.has(museum.style))stocks.set(museum.style,material(null,museum.style));
    stock=stocks.get(museum.style);
    const stage=group(layers,h.x,0,h.z),remove=[];
    const set=new T.Group(),shell=new T.Group();
    function print(g,map,x,y,z,w,height,item){
      const geo=quadGeo.clone();
      geo.setAttribute('pigment',new T.Float32BufferAttribute(Array(12).fill(1),3));
      geo.setAttribute('finish',new T.Float32BufferAttribute([0,0,0,0],1));
      const m=new T.Mesh(geo,material(map));
      g.updateWorldMatrix(true,false);
      m.scale.set(w,height,1);m.position.set(x,y,z);m.applyMatrix4(g.matrixWorld);
      stage.add(m);
      if(item){
        const at=(u,v)=>stage.localToWorld(g.localToWorld(new V(x+u,y+v,z+.015)));
        const origin=at(0,0);
        remove.push(register({h,item,origin,right:at(1,0).sub(origin),width:w,height,
          anchor:at(w*.34,-height*.345)}));
      }
    }
    const lights=[],sizes=[];
    function glow(g,x,y,z,size){
      const p=g.localToWorld(new V(x,y,z));
      lights.push(p.x,p.y,p.z);sizes.push(size);
    }
    const kit={T,group,box,part,cut,fold,print,texture,paint,art,glow};
    if(museum.style==='paper')paperRoom(h,shell,set,kit,paperFolds(kit),museum);
    else interior(h,shell,set,kit,museum);
    batch(shell,stage,false);batch(set,stage,true);
    if(lights.length){
      const dots=new T.BufferGeometry();
      dots.setAttribute('position',new T.Float32BufferAttribute(lights,3));
      dots.setAttribute('diameter',new T.Float32BufferAttribute(sizes,1));
      stage.add(new T.Points(dots,bloom));
    }
    stage.userData.cleanup=()=>{
      for(const f of remove)f?.();
      for(const obj of stage.children){
        obj.geometry.dispose();
        if(obj.material.uniforms.printMap?.value){obj.material.uniforms.printMap.value.dispose();obj.material.dispose()}
      }
      stage.removeFromParent();
    };
    rooms.set(h,stage);return stage;
  }
  lamp.layers.set(1);
  let current;
  function show(h){
    if(h===current)return;
    for(const s of rooms.values())s.visible=false;
    section(h).visible=true;
    const target=new V(h.x,1.5,h.z-3.1);
    lamp.position.copy(target).add(new V(10.24,16,8.16));
    lamp.lookAt(target);lamp.updateMatrixWorld();
    sunMatrix.multiplyMatrices(lamp.projectionMatrix,lamp.matrixWorldInverse);
    scene.overrideMaterial=depthPass;
    renderer.setRenderTarget(atlas);renderer.render(scene,lamp);
    renderer.setRenderTarget(null);scene.overrideMaterial=null;
    for(const d of h.doors)section(d.to).visible=true;
    for(const [room,s] of rooms){
      if(rooms.size<=(museum.style==='paper'?8:5))break;
      if(s.visible||room===museum.home)continue;
      s.userData.cleanup();rooms.delete(room);
    }
    current=h;
  }
  const raycaster=new T.Raycaster(),v=new V();
  return {
    clear(){
      for(const s of rooms.values())s.userData.cleanup();
      rooms.clear();current=null;
    },
    resize(w,h){
      camera.aspect=w/h;
      camera.fov=camera.aspect<.82?Math.min(100,2*Math.atan(.498/camera.aspect)*180/PI):
        camera.aspect<1.28?68:camera.aspect>2?2*Math.atan(1.19/camera.aspect)*180/PI:62;
      camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(1.7,devicePixelRatio,Math.min(2280/w,2100/h)));
      renderer.setSize(w,h,false);bloom.uniforms.height.value=canvas.height;
    },
    render(view,h){
      show(h);
      camera.position.set(view.x,1.599,view.z);
      camera.rotation.set(view.pitch,view.yaw,0,'YXZ');
      if(camera.aspect<.82){
        const rear=h===museum.home?Math.max(0,-Math.cos(view.yaw)):0;
        camera.fov=Math.min(108+13*rear,2*Math.atan((.498+.164*rear)/camera.aspect)*180/PI);
        camera.updateProjectionMatrix();
      }
      renderer.render(scene,camera);
    },
    project(p){v.copy(p).project(camera);return v.z<1&&v.z>0?[(v.x+1)*canvas.clientWidth/2,(1-v.y)*canvas.clientHeight/2]:null},
    ray(x,y){raycaster.setFromCamera({x:x*2/canvas.clientWidth-1,y:1-y*2/canvas.clientHeight},camera);return raycaster.ray}
  };
};
