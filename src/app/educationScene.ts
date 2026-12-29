import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export function brainGeometry() {
  // A shallow central sulcus in one continuous surface keeps the lobes joined.
  const cortex = new T.IcosahedronGeometry(1, 16);
  const points = cortex.getAttribute('position');
  for (let i=0; i<points.count; i++) {
    const x=points.getX(i), y=points.getY(i), z=points.getZ(i);
    const fold=Math.sin(11*z+2.4*Math.sin(5*y+x)+3*x)*Math.cos(8*y+2*Math.sin(4*x+z));
    const radius=1.035-.15*Math.exp(-24*fold*fold)-.13*Math.exp(-100*x*x);
    points.setXYZ(i,1.31*x*radius,.24+y*radius+.13*z,1.48*z*radius);
  }
  cortex.computeVertexNormals();
  const cerebellum=new T.IcosahedronGeometry(1,5).scale(.78,.44,.62).translate(0,-.64,-.66);
  const stem=new T.IcosahedronGeometry(1,3).scale(.21,.61,.24).rotateX(.34).translate(0,-.96,-.25);
  return mergeGeometries([cortex,cerebellum,stem]);
}

export function brainSamples(geometry:T.BufferGeometry, count:number) {
  const surface=geometry.getAttribute('position');
  return Array.from({length:count},(_,i)=>new T.Vector3().fromBufferAttribute(surface,Math.floor(i*surface.count/count)));
}

// The center of each chapter is at 0.5, 1.5 and 2.5 respectively.
export function flightAt(chapter: number) {
  const step = (a: number, b: number) => T.MathUtils.smoothstep(chapter, a, b);
  const travel=step(.72,1.34), brain=step(1.68,2.32);
  return {
    assembly: step(0, .44),
    travel, brain, galaxy: travel*(1-brain),
    collapse: step(2.52, 2.98),
  };
}

export function startScene(canvas: HTMLCanvasElement, flight: {chapter:number},
  levels: {count:number; color:string}[], signal: AbortSignal) {
  const context = canvas.getContext('webgl2', {alpha:true, antialias:true});
  if (!context) return;
  const renderer = new T.WebGLRenderer({canvas, context, alpha:true});
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(46, 1, .05, 55);
  const host = canvas.parentElement!;
  const additive = {transparent:true, depthWrite:false, blending:T.AdditiveBlending};
  const shell = new T.LineSegments(new T.WireframeGeometry(new T.IcosahedronGeometry(1.42, 3)),
    new T.LineBasicMaterial({...additive, color:0x60afff}));
  const brain = new T.Mesh(brainGeometry(),new T.ShaderMaterial({
    ...additive, wireframe:true, uniforms:{clock:{value:0},strength:{value:0}},
    vertexShader:`varying vec3 localPos;
      void main(){
        localPos=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`uniform float clock, strength;
      varying vec3 localPos;
      void main(){
        float path=localPos.z+.32*sin(5.*localPos.y+localPos.x*3.);
        float pulse=pow(.5+.5*cos(path*5.-clock*3.),16.);
        gl_FragColor=vec4(mix(vec3(.08,.48,1.),vec3(.64,1.,1.),pulse),strength*(.19+.58*pulse));
      }`,
  }));
  brain.position.z = -10;
  scene.add(shell, brain);

  const dust = new T.BufferGeometry();
  const field = Float32Array.from({length: 6000*3}, (_,i)=>
    i%3===2 ? Math.random()*30-25 : (Math.random()-.5)*32);
  dust.setAttribute('position', new T.BufferAttribute(field,3));
  const stars = new T.Points(dust,new T.PointsMaterial({...additive,color:0x8ac5ff,size:.035}));
  scene.add(stars);

  // Only the first 335 points persist as difficulty-colored neurons.
  const colors = levels.flatMap(({count,color})=>Array(count).fill(new T.Color(color)));
  const total=colors.length+6000;
  const galaxy = new T.BufferGeometry();
  const positions = new T.BufferAttribute(new Float32Array(total*3),3);
  galaxy.setAttribute('position',positions);
  const tint = new T.BufferAttribute(new Float32Array(total*3),3);
  colors.forEach((color,i)=>tint.setXYZ(i,color.r,color.g,color.b));
  galaxy.setAttribute('color',tint);
  const dots = new T.Points(galaxy,new T.ShaderMaterial({
    ...additive, vertexColors:true,
    uniforms:{size:{value:1},density:{value:0},solved:{value:colors.length}},
    vertexShader:`uniform float size, density, solved; varying vec4 tint;
      void main(){
        vec4 v=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*v;
        bool neuron=float(gl_VertexID)<solved;
        float core=1.-smoothstep(.0,.64,length(position));
        vec3 starlight=mix(vec3(.12,.48,1.),vec3(1.,.85,.58),core);
        gl_PointSize=clamp(size*(neuron?1.:.4)/max(.1,-v.z),3.,48.);
        tint=neuron?vec4(mix(color,starlight,density),1.):vec4(starlight,density*.62);
      }`,
    fragmentShader:`varying vec4 tint;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        float light=1.-smoothstep(.06,.32,r)+.34*exp(-4.*r*r);
        gl_FragColor=vec4(tint.rgb,light*tint.a);
        #include <colorspace_fragment>
      }`,
  }));
  dots.frustumCulled=false;
  scene.add(dots);

  let mobile=false, scale=1;
  const resize = ()=>{
    const w=canvas.clientWidth, h=canvas.clientHeight;
    if (!w || !h) return;
    mobile=w<=760;
    scale=mobile ? Math.min(.55,w/h) : Math.min(1,.64*w/h);
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,1920/w));
    renderer.setSize(w,h,false);
    camera.setViewOffset(w,h,mobile?0:-.225*w,mobile?.25*h:0,w,h);
    dust.setDrawRange(0,mobile?3000:6000);
    dots.material.uniforms.size.value=(mobile?55:85)*renderer.getPixelRatio();
  };
  resize();
  const sizing=new ResizeObserver(resize);
  sizing.observe(canvas);

  const cursor=new T.Vector2(), origin=new T.Vector2();
  let hovering=false, pulse=-Infinity;
  const track=(e:PointerEvent)=>{
    const rect=canvas.getBoundingClientRect();
    cursor.set((e.clientX-rect.left-rect.width*(mobile?.5:.725))/rect.height,
      (rect.top+rect.height*(mobile?.25:.5)-e.clientY)/rect.height);
    hovering=true;
    if (e.type==='pointerdown') { origin.copy(cursor); pulse=performance.now(); }
  };
  host.addEventListener('pointermove',track,{signal});
  host.addEventListener('pointerdown',track,{signal});
  host.addEventListener('pointerleave',()=>{hovering=false;},{signal});
  host.addEventListener('pointercancel',()=>{hovering=false;},{signal});

  const vertex=new T.Vector3();
  const neurons=brainSamples(brain.geometry,colors.length);
  const surface=brain.geometry.getAttribute('position');
  const target=new T.Vector3();
  const spiral=Array.from({length:total},(_,i)=>{
    const radius=1.86*((i*.61803398875)%1)**.8;
    const angle=i%3*Math.PI*2/3+radius*3.6+.24*Math.sin(i*31);
    return {radius,angle,height:.085*Math.sin(i*7.31)};
  });
  let last=0, time=0;
  const draw=(now:number)=>{
    if (document.hidden || now-last<(mobile?32:15)) return;
    time+=Math.min(.05,(now-last)/1000);
    last=now;
    const {assembly,travel,brain:morph,galaxy:density,collapse}=flightAt(flight.chapter);
    camera.position.z=5-10*travel;
    stars.rotation.z=time*.018+travel*.35;
    stars.material.opacity=(.52+.36*Math.sin(Math.PI*travel))*(1-collapse);
    shell.rotation.set(time*.23,time*.34+assembly*2,.3);
    shell.scale.setScalar(scale*(.4+.6*assembly));
    shell.geometry.setDrawRange(0,2*Math.floor(shell.geometry.attributes.position.count*assembly/2));
    shell.material.opacity=.58*(1-travel);
    brain.rotation.set(.32+.12*Math.sin(time*.35),time*.24+travel*1.2,.04*Math.sin(time*.5));
    brain.scale.setScalar(scale*(1-collapse));
    brain.material.uniforms.clock.value=time;
    brain.material.uniforms.strength.value=morph*morph*(1-collapse);
    brain.visible=morph>0 && collapse<.99;
    dots.material.uniforms.density.value=density;
    const count=colors.length+(density>0 ? (mobile?3000:6000) : 0);
    galaxy.setDrawRange(0,count);
    dots.position.z=-10*travel;
    const age=(now-pulse)/1000;
    const viewHeight=10*Math.tan(camera.fov*Math.PI/360);
    for (let i=0;i<count;i++) {
      const {radius,angle,height}=spiral[i];
      const phase=angle+time*.38+morph*1.2;
      const x=radius*Math.cos(phase), y=radius*Math.sin(phase);
      vertex.set(x,.65*y+.17*x+height,.55*y-height);
      if (travel<1 && i<colors.length) {
        const shellPoints=shell.geometry.attributes.position;
        target.fromBufferAttribute(shellPoints,i*7%shellPoints.count)
          .applyEuler(shell.rotation).multiplyScalar(1+3*(1-assembly));
        vertex.lerp(target,1-travel);
      } else if (morph>0) {
        if (i<colors.length) target.copy(neurons[i]);
        else target.fromBufferAttribute(surface,i*37%surface.count);
        vertex.lerp(target.applyEuler(brain.rotation),morph);
      }
      vertex.multiplyScalar(scale*(1-collapse));
      const depth=viewHeight*(1-vertex.z/5);
      if (hovering) {
        const dx=cursor.x*depth-vertex.x, dy=cursor.y*depth-vertex.y;
        const pull=.72*Math.exp(-4*(dx*dx+dy*dy));
        vertex.x+=dx*pull; vertex.y+=dy*pull;
      }
      if (age<1.4) {
        const dx=vertex.x-origin.x*depth, dy=vertex.y-origin.y*depth;
        const distance=Math.hypot(dx,dy);
        const ripple=.65*(1-age/1.4)*Math.exp(-10*(distance-age*3)**2)/Math.max(.01,distance);
        vertex.x+=dx*ripple; vertex.y+=dy*ripple;
      }
      positions.setXYZ(i,vertex.x,vertex.y,vertex.z);
    }
    positions.needsUpdate=true;
    dots.visible=collapse<.99;
    renderer.render(scene,camera);
  };
  const visible=new IntersectionObserver(([entry])=>renderer.setAnimationLoop(entry.isIntersecting?draw:null));
  visible.observe(canvas);
  canvas.dataset.ready='';
  canvas.addEventListener('webglcontextlost',()=>{delete canvas.dataset.ready;},{signal});
  canvas.addEventListener('webglcontextrestored',()=>{canvas.dataset.ready='';},{signal});
  signal.addEventListener('abort',()=>{
    visible.disconnect(); sizing.disconnect();
    renderer.setAnimationLoop(null);
    for (const obj of [shell,brain,stars,dots]) {obj.geometry.dispose(); obj.material.dispose();}
    renderer.clear(); renderer.dispose();
    delete canvas.dataset.ready;
  },{once:true});
}
