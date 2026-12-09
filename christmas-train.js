/* BALI Christmas Express — real-time, articulated 3D railway. */
(function(){
'use strict';
if(!window.THREE)return;
const T=THREE,stage=document.getElementById('stage');
let renderer;
try{renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});}catch(e){stage.dataset.trainStatus='webgl-unavailable';return}
try{
const scene=new T.Scene(),camera=new T.OrthographicCamera(-464,464,110,-110,.1,2500);
const pitch=.22;camera.position.set(0,Math.sin(pitch)*1100,Math.cos(pitch)*1100);camera.lookAt(0,0,0);
renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
const canvas=renderer.domElement;canvas.id='train3d';canvas.style.cssText='position:absolute;pointer-events:none;z-index:1;display:block';stage.insertBefore(canvas,document.getElementById('fx'));
const bandTop=275,bandHeight=220;const base=new T.Group();scene.add(base);base.position.set(0,-12*Math.cos(pitch),12*Math.sin(pitch));
let seed=867;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
function tex(w,h,paint){let c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const metalTex=tex(256,128,(c,w,h)=>{c.fillStyle='#bcb4a2';c.fillRect(0,0,w,h);for(let i=0;i<6200;i++){let x=rand()*w,y=rand()*h;c.fillStyle=rand()>.5?'rgba(255,255,255,.07)':'rgba(24,18,10,.10)';c.fillRect(x,y,1+rand()*5,.5)}});
const env=tex(512,256,(c,w,h)=>{let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#394d39');g.addColorStop(.55,'#1c241b');g.addColorStop(1,'#100d09');c.fillStyle=g;c.fillRect(0,0,w,h);for(let [x,y,r] of [[85,90,90],[342,110,60],[475,48,36]]){let a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,'rgba(255,221,158,1)');a.addColorStop(.3,'rgba(244,161,67,.45)');a.addColorStop(1,'rgba(255,175,70,0)');c.fillStyle=a;c.fillRect(0,0,w,h)}});env.mapping=T.EquirectangularReflectionMapping;const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromEquirectangular(env).texture;env.dispose();pm.dispose();
scene.add(new T.HemisphereLight(0xffead1,0x382c18,2.1));let key=new T.DirectionalLight(0xffd49a,3.8);key.position.set(-120,160,240);scene.add(key);let rim=new T.DirectionalLight(0xf6b766,2.0);rim.position.set(160,55,-180);scene.add(rim);
const mat=(color,roughness,metalness,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
const brass=mat(0xc29a51,.27,.87,{map:metalTex}),polished=mat(0xe4c283,.22,.85),iron=mat(0x282620,.49,.79),black=mat(0x171b18,.36,.65),steel=mat(0x776b5b,.41,.83),wine=mat(0x6f171a,.31,.50),green=mat(0x123a29,.32,.49),roof=mat(0x292a24,.74,.36),wood=mat(0x533120,.83,.08),warm=new T.MeshBasicMaterial({color:0xffcb76}),headlight=new T.MeshBasicMaterial({color:0xffecc0}),snow=mat(0xdedbc8,.95,0),glass=mat(0x9b622f,.19,.15,{emissive:0xff9f40,emissiveIntensity:.75});
const unitBox=new T.BoxGeometry(1,1,1),sphereGeo=new T.SphereGeometry(1,20,12);
function group(p,x=0,y=0,z=0){let a=new T.Group();a.position.set(x,y,z);p.add(a);return a}
function mesh(g,m,p,x=0,y=0,z=0){let a=new T.Mesh(g,m);a.position.set(x,y,z);p.add(a);return a}
function box(w,h,d,m,p,x=0,y=0,z=0){let a=mesh(unitBox,m,p,x,y,z);a.scale.set(w,h,d);return a}
function sphere(r,m,p,x,y,z,sx=1,sy=1,sz=1){let a=mesh(sphereGeo,m,p,x,y,z);a.scale.set(r*sx,r*sy,r*sz);return a}
function cyl(rt,rb,h,m,p,x,y,z,axis='y',n=24){let a=mesh(new T.CylinderGeometry(rt,rb,h,n),m,p,x,y,z);if(axis==='x')a.rotation.z=Math.PI/2;if(axis==='z')a.rotation.x=Math.PI/2;return a}
function torus(r,w,m,p,x,y,z,axis='z'){let a=mesh(new T.TorusGeometry(r,w,8,36),m,p,x,y,z);if(axis==='x')a.rotation.y=Math.PI/2;if(axis==='y')a.rotation.x=Math.PI/2;return a}
function beam(a,b,w,d,m,p){let A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),o=box(w,v.length(),d,m,p);o.position.copy(A.add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
const RX=550,RZ=105,TAU=Math.PI*2;
function point(a){return new T.Vector3(RX*Math.sin(a),0,RZ*Math.cos(a))}
const arc=[0],samples=4096;let total=0,last=point(0);for(let i=1;i<=samples;i++){let p=point(i/samples*TAU);total+=p.distanceTo(last);arc.push(total);last=p}
function at(s){s=((s%total)+total)%total;let lo=0,hi=samples;while(hi-lo>1){let m=(lo+hi)>>1;if(arc[m]<=s)lo=m;else hi=m}let a=(lo+(s-arc[lo])/(arc[hi]-arc[lo]))/samples*TAU;return {p:point(a),a,yaw:Math.atan2(RZ*Math.sin(a),RX*Math.cos(a))}}
function railCurve(offset){let points=[];for(let i=0;i<=140;i++){let a=-1.52+3.04*i/140;points.push(new T.Vector3((RX+offset)*Math.sin(a),0,(RZ+offset)*Math.cos(a)))}return new T.CatmullRomCurve3(points)}
for(let offset of [-9,9]){let curve=railCurve(offset);mesh(new T.TubeGeometry(curve,160,1.4,8,false),steel,base);let below=curve.getPoints(150).map(p=>p.clone().add(new T.Vector3(0,-5,0)));mesh(new T.TubeGeometry(new T.CatmullRomCurve3(below),160,2.25,8,false),iron,base)}
for(let i=0;i<=77;i++){let a=-1.5+3*i/77,p=point(a),g=group(base,p.x,-2.5,p.z);g.rotation.y=Math.atan2(RZ*Math.sin(a),RX*Math.cos(a));box(5,3.0,27,wood,g);for(let z of [-9,9])box(2.2,1.1,3.3,brass,g,0,1.7,z);if(i%3===0){sphere(1.35,warm,g,0,-5,14);box(2.5,2.6,3,brass,g,0,-4,14)}}
for(let x of [-349,-221,221,349]){let a=Math.asin(x/RX),p=point(a);beam([x,-7,p.z],[x,-35,p.z-13],2.4,2.4,iron,base);beam([x,-7,p.z],[x+Math.sign(x)*15,-32,p.z-13],2,2,brass,base);box(8,5,7,brass,base,x,-35,p.z-13)}
const wheelsets=[],rods=[];
function wheel(p,x,r,z){let a=group(p,x,r+2,z);cyl(r,r,3,iron,a,0,0,0,'z',32);torus(r-.45,.85,steel,a,0,0,z>0?1.8:-1.8);torus(r*.73,.55,brass,a,0,0,z>0?1.9:-1.9);for(let i=0;i<10;i++){let q=i/10*TAU,sp=box(.85,r*.8,.85,wine,a,Math.sin(q)*r*.42,Math.cos(q)*r*.42,z>0?2:-2);sp.rotation.z=-q}cyl(2.1,2.1,4.1,brass,a,0,0,0,'z');wheelsets.push({a,r});return a}
function axle(p,x,r){cyl(1.15,1.15,23,steel,p,x,r+2,0,'z',12);wheel(p,x,r,11);wheel(p,x,r,-11)}
function frame(p,len){box(len,4.6,20,black,p,0,13,0);box(len+2,1.2,22,brass,p,0,15.8,0);box(len-5,3,16,iron,p,0,9,0);for(let x of [-len/2,len/2]){box(3,5,24,wine,p,x,13,0);for(let z of [-6,6])cyl(2.4,2.4,3.7,steel,p,x+Math.sign(x)*2.5,13,z,'x');box(6,2,2,steel,p,x+Math.sign(x)*3,9,0)}}
function rivets(p,x0,x1,y,z,step=5){for(let x=x0;x<=x1;x+=step)sphere(.56,brass,p,x,y,z,1,1,.6)}
const loco=group(base);frame(loco,91);
for(let x of [-28,-9,10])axle(loco,x,8.2);axle(loco,35,5);
const boiler=group(loco,8,28.5,0);cyl(11.9,11.9,52,green,boiler,0,0,0,'x',40);for(let x of [-25,-12,6,22])torus(11.85,.85,brass,boiler,x,0,0,'x');cyl(12.2,12.2,13,black,boiler,28,0,0,'x',40);torus(12.3,1.05,brass,boiler,34.8,0,0,'x');cyl(11.6,11.6,1.4,iron,boiler,36,0,0,'x',40);torus(8.7,.45,steel,boiler,37,0,0,'x');sphere(2.8,brass,boiler,37,0,0,.7,1,1);
for(let z of [-12.1,12.1]){beam([-18,25,z],[36,25,z],.9,.9,brass,loco);for(let x of [-14,3,20,32])sphere(.95,brass,loco,x,25,z);rivets(loco,-16,34,19,z,4.6)}
for(let x of [3,20]){cyl(4.3,5.5,5,brass,loco,x,42,0);sphere(4.3,polished,loco,x,45,0,1,.66,1)}
cyl(3.0,4.1,10,black,loco,32,45,0);cyl(4.4,3.1,2.4,brass,loco,32,51,0);torus(4.15,.85,polished,loco,32,52.3,0,'y');
cyl(4.3,4.3,5.5,brass,loco,43,35,0,'x');cyl(3.5,3.5,.9,headlight,loco,46,35,0,'x');torus(4,.6,polished,loco,46.6,35,0,'x');
const cab=group(loco,-29,0,0);box(24,23,22,wine,cab,0,28,0);box(25,1.7,23,brass,cab,0,17,0);box(25,1.5,23,brass,cab,0,39.6,0);
for(let s of [-1,1]){let z=s*11.2;box(13,13,.75,black,cab,1,32,z);box(11.2,11.2,.9,glass,cab,1,32,z+s*.5);box(.8,11.5,1.1,brass,cab,1,32,z+s);box(20,.8,1,brass,cab,0,23,z+s*.4);rivets(cab,-10,10,19,z+s*.7,4);box(5,2,1,polished,cab,-5,22,z+s)}
function roundedRoof(p,len,width,y){let sh=new T.Shape();sh.moveTo(-width/2,0);sh.quadraticCurveTo(-width*.4,5,0,5);sh.quadraticCurveTo(width*.4,5,width/2,0);sh.lineTo(width/2,-1.7);sh.quadraticCurveTo(0,2.5,-width/2,-1.7);sh.closePath();let a=mesh(new T.ExtrudeGeometry(sh,{depth:len,bevelEnabled:false,curveSegments:12}),roof,p,-len/2,y,0);a.rotation.y=Math.PI/2;for(let z of [-width/2,width/2])box(len+1,.75,1,brass,p,0,y-.8,z);return a}
roundedRoof(cab,28,26,41);
for(let z of [-9,9]){cyl(3.8,3.8,10,black,loco,20,12,z,'x');torus(3.6,.5,brass,loco,25,12,z,'x');let rod=box(37,1.35,1.2,steel,loco,-8,10,z>0?14:-14);rods.push({rod,z:z>0?14:-14});}
for(let z of [-10,10])beam([42,12,z],[50,3,z*1.25],2,2,iron,loco);for(let z=-10;z<=10;z+=3)beam([43,12,z],[50,3,z*1.17],1.1,1.1,wine,loco);
const coaches=[];
const windowTex=tex(128,96,(c,w,h)=>{let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fff1c1');g.addColorStop(.5,'#dc9d48');g.addColorStop(1,'#855227');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#6b3b20';c.fillRect(0,69,w,27);c.fillStyle='#b17b42';for(let i=0;i<3;i++){let x=8+i*44;c.fillRect(x,57,27,17);c.fillStyle='#f8d591';c.fillRect(x+3,54,21,3);c.fillStyle='#b17b42'}c.fillStyle='rgba(99,44,15,.28)';c.fillRect(0,0,11,h);c.fillRect(w-11,0,11,h)});
const windowMat=mat(0xffffff,.24,.05,{map:windowTex,emissive:0xffab5b,emissiveMap:windowTex,emissiveIntensity:.95});
function coach(idx){let g=group(base);frame(g,77);for(let x of [-26,26])axle(g,x,5.7);box(75,24,24,idx===0?wine:green,g,0,29,0);box(76,1.45,25,brass,g,0,18,0);box(76,.85,25,brass,g,0,40,0);for(let s of [-1,1]){let z=s*12.1;box(75,.7,.85,polished,g,0,22,z);box(75,.75,.9,brass,g,0,39,z);for(let x of [-27,-13.5,0,13.5,27]){box(11.7,15,.7,brass,g,x,30.5,z);box(10.3,13.5,.8,black,g,x,30.5,z+s*.4);let pane=mesh(new T.PlaneGeometry(9.2,12),windowMat,g,x,30.5,z+s*.94);if(s<0)pane.rotation.y=Math.PI;box(.65,13.5,1,brass,g,x,30.5,z+s);box(10.4,.65,1,brass,g,x,33,z+s);box(11,1.1,1.6,polished,g,x,23.2,z+s*.6)}rivets(g,-34,34,19,z+s*.55,5);box(2.4,16,1.4,brass,g,-36,29,z);box(2.4,16,1.4,brass,g,36,29,z)}
roundedRoof(g,80,28,41);for(let x of [-27,0,27]){box(4,1.5,7,iron,g,x,46,0);box(5,.7,8,brass,g,x,47,0)}for(let x of [-39,39]){box(1.7,15,12,black,g,x,28,0);box(2,1.3,17,brass,g,x,19,0);for(let z of [-8,8])beam([x,19,z],[x,31,z],.8,.8,brass,g)}
for(let x of [-31,31])for(let s of [-1,1])sphere(1.25,warm,g,x,41,s*13);
coaches.push(g);return g}
coach(0);coach(1);
const glowTex=tex(128,128,(c,w,h)=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,242,196,.98)');g.addColorStop(.18,'rgba(255,194,88,.42)');g.addColorStop(1,'rgba(255,170,54,0)');c.fillStyle=g;c.fillRect(0,0,w,h)});
const halo=new T.Sprite(new T.SpriteMaterial({map:glowTex,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending}));halo.scale.set(23,23,1);halo.position.set(47,35,0);loco.add(halo);
const smokeTex=tex(128,128,(c,w,h)=>{for(let i=0;i<18;i++){let a=rand()*TAU,r=rand()*23,x=64+Math.cos(a)*r,y=64+Math.sin(a)*r,s=14+rand()*25,g=c.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,'rgba(235,229,206,.13)');g.addColorStop(1,'rgba(180,181,160,0)');c.fillStyle=g;c.fillRect(0,0,w,h)}});
const steam=[];for(let i=0;i<24;i++){let m=new T.SpriteMaterial({map:smokeTex,transparent:true,opacity:0,depthWrite:false});let s=new T.Sprite(m);base.add(s);s.visible=false;steam.push({s,age:99})}
let steamIndex=0,prev=0,prevSmoke=0,manualAt=null,manualEnd=0,lastDistance=0,rotation=0;
const station=92,dwell=5,lap=300,travel=lap-dwell;
function distanceFor(ms){let sec=((ms/1000)%lap+lap)%lap;if(sec<dwell)return station;let u=(sec-dwell)/travel;const edge=3/travel;let f=u<edge?u*u/(2*edge):u>1-edge?1-edge-(1-u)*(1-u)/(2*edge)+edge/2:u-edge/2; // continuous velocity easing via integrated ramps
if(u>1-edge)f=1-edge-(1-u)*(1-u)/(2*edge);
return station+total*Math.max(0,Math.min(1,f/(1-edge)))}
function setCar(g,s){let a=at(s);g.position.copy(a.p);g.rotation.y=a.yaw;g.visible=Math.cos(a.a)>-.035;return a}
function resize(){let r=stage.getBoundingClientRect(),scale=Math.max(r.width/928,r.height/1648),left=(r.width-928*scale)/2;canvas.style.left=left+'px';canvas.style.top=bandTop*scale+'px';canvas.style.width=928*scale+'px';canvas.style.height=bandHeight*scale+'px';renderer.setPixelRatio(Math.min(devicePixelRatio||1,2.5,2160/Math.max(1,928*scale)));renderer.setSize(928*scale,bandHeight*scale,false)}
new ResizeObserver(resize).observe(stage);resize();
function loop(now){let dt=Math.min(.05,Math.max(0,(now-prev)/1000));prev=now;let ms=window.baliClockNow?window.baliClockNow():Date.now();if(manualAt!==null){if(now>manualEnd)manualAt=null;else ms=manualAt+(now-(manualEnd-22000))*1000/1000}let dist=distanceFor(ms),diff=((dist-lastDistance+total/2)%total+total)%total-total/2;if(Math.abs(diff)<100)rotation+=diff;lastDistance=dist;let a=setCar(loco,dist);setCar(coaches[0],dist-89);setCar(coaches[1],dist-170);for(let w of wheelsets)w.a.rotation.z=-rotation/w.r;for(let r of rods){let a=rotation/8.2;r.rod.position.y=10+Math.cos(a)*3.1;r.rod.position.x=-8+Math.sin(a)*3.1}
let speed=Math.abs(diff)/Math.max(dt,.001);if(loco.visible&&now-prevSmoke>(speed<1?520:240)){prevSmoke=now;let p=new T.Vector3(32,54,0);loco.updateMatrix();p.applyMatrix4(loco.matrix);let q=steam[steamIndex++%steam.length];q.s.position.copy(p);q.age=0;q.s.visible=true;q.phase=rand()*6.28}
for(let q of steam){q.age+=dt;if(q.age>3.1){q.s.visible=false;continue}q.s.position.y+=dt*(8+q.age*2);q.s.position.x-=dt*(4+Math.min(speed,20)*.4);q.s.position.z-=dt*1.4;q.s.scale.setScalar(8+q.age*13);q.s.material.opacity=.55*Math.sin(Math.PI*Math.min(1,q.age/3.1));}
halo.material.opacity=.78+.10*Math.sin(now*.004);renderer.render(scene,camera);stage.dataset.trainStatus='running';stage.dataset.trainStation=(Math.abs(((ms/1000)%300+300)%300)<5?'stopped':'moving');requestAnimationFrame(loop)}
window.baliTrainDemo=()=>{let m=Date.now();manualAt=Math.floor(m/300000)*300000-11000;manualEnd=performance.now()+22000;};canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stage.dataset.trainStatus='webgl-lost';canvas.style.display='none'});requestAnimationFrame(loop);
}catch(e){console.error('BALI train:',e);stage.dataset.trainStatus='error';renderer.dispose();renderer.domElement.remove()}
})();