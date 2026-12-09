/* BALI • Midnight in the Jungle — procedural WebGL installation.
   Original scene geometry. Three.js r159, vendored under MIT. */
(function(){
'use strict';
if(!window.THREE)return;
const T=THREE,stage=document.getElementById('stage');
let renderer;
try{renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});}catch(e){console.warn('BALI: WebGL unavailable; using SVG',e);return;}
try{
const scene=new T.Scene();scene.background=new T.Color(0x071b20);scene.fog=new T.FogExp2(0x092b2b,.019);
renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const camera=new T.PerspectiveCamera(33,9/16,.1,120);camera.position.set(.65,.4,51);camera.lookAt(0,.5,0);
const canvas=renderer.domElement;canvas.id='cinematic';canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none';
let seed=712;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
function texture(w,h,paint,repeatX=1,repeatY=1){let c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeatX,repeatY);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}
function noise(c,w,h,n){for(let i=0;i<n;i++){let x=rand()*w,y=rand()*h,a=.015+rand()*.10;c.fillStyle=rand()>.5?'rgba(255,244,215,'+a+')':'rgba(0,0,0,'+a+')';c.fillRect(x,y,1+rand()*5,1+rand()*3)}}
const stoneTex=texture(512,512,(c,w,h)=>{c.fillStyle='#8c7657';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=64)for(let x=-128;x<w;x+=128){let xx=x+(y%128?64:0);let v=100+rand()*48;c.fillStyle='rgb('+v+','+(v*.84|0)+','+(v*.65|0)+')';c.fillRect(xx+2,y+2,124,60);c.fillStyle='#b9a17c';c.fillRect(xx+3,y+3,122,1);c.fillStyle='#3d352a';c.fillRect(xx+3,y+60,122,2)}noise(c,w,h,33000)},2,3);
const goldTex=texture(256,256,(c,w,h)=>{c.fillStyle='#c9a261';c.fillRect(0,0,w,h);for(let i=0;i<3500;i++){let y=rand()*h;c.strokeStyle=rand()>.5?'rgba(255,239,183,.12)':'rgba(40,24,10,.12)';c.beginPath();c.moveTo(rand()*w,y);c.lineTo(w,y+rand()*.6);c.stroke()}noise(c,w,h,9000)});
const roofTex=texture(256,256,(c,w,h)=>{c.fillStyle='#213d37';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=24)for(let x=-32;x<w;x+=32){let xx=x+(y%48?16:0);c.fillStyle=['#19312d','#31534a','#294139','#40564c'][rand()*4|0];c.fillRect(xx+1,y+1,30,22);c.strokeStyle='#142921';c.strokeRect(xx+1,y+1,30,22)}noise(c,w,h,8500)},3,3);
const barkTex=texture(128,512,(c,w,h)=>{c.fillStyle='#746044';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=17){c.strokeStyle='#3f3227';c.lineWidth=3;c.beginPath();c.moveTo(0,y);c.quadraticCurveTo(w/2,y+8,w,y);c.stroke();c.strokeStyle='#ad956e';c.lineWidth=1;c.strokeRect(0,y+3,w,1)}noise(c,w,h,14000)},1,2);
const furTex=texture(256,256,(c,w,h)=>{c.fillStyle='#6b5140';c.fillRect(0,0,w,h);for(let i=0;i<14000;i++){let x=rand()*w,y=rand()*h;c.strokeStyle=['#473327','#896d52','#ae906e','#5b4431'][rand()*4|0];c.lineWidth=.6;c.beginPath();c.moveTo(x,y);c.lineTo(x+(rand()-.5)*5,y+2+rand()*9);c.stroke()}});
const env=texture(512,256,(c,w,h)=>{let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#527787');g.addColorStop(.45,'#173732');g.addColorStop(.53,'#262b22');g.addColorStop(1,'#080e10');c.fillStyle=g;c.fillRect(0,0,w,h);for(let [x,y,r,col] of [[74,94,75,'rgba(255,214,148,1)'],[410,73,50,'rgba(105,211,213,.85)'],[230,130,38,'rgba(255,180,88,.8)']]){let l=c.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,col);l.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=l;c.fillRect(0,0,w,h)}});env.mapping=T.EquirectangularReflectionMapping;
const pmrem=new T.PMREMGenerator(renderer);const envTarget=pmrem.fromEquirectangular(env);scene.environment=envTarget.texture;env.dispose();pmrem.dispose();
const mat=(color,roughness=.7,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
const stone=mat(0xcbb597,.91,.03,{map:stoneTex,bumpMap:stoneTex,bumpScale:.075}),trim=mat(0x9a8058,.65,.16),gold=mat(0xe4b970,.27,.87,{map:goldTex,bumpMap:goldTex,bumpScale:.018}),bronze=mat(0x79502c,.44,.7),dark=mat(0x132620,.83,.08),roof=mat(0x61847c,.72,.35,{map:roofTex,bumpMap:roofTex,bumpScale:.04}),bark=mat(0xb09773,.96,0,{map:barkTex,bumpMap:barkTex,bumpScale:.04});
const leafMats=[0x235631,0x346d3d,0x4c814b,0x1e4b34,0x577d3d].map(c=>mat(c,.65,.04,{side:T.DoubleSide}));
const lightMat=new T.MeshBasicMaterial({color:0xffe6a3}),red=mat(0x942e29,.24,.68),green=mat(0x257354,.23,.7),ivory=mat(0xefe8d2,.89,0);
function mesh(geo,m,parent=scene,x=0,y=0,z=0){let a=new T.Mesh(geo,m);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;parent.add(a);return a}
function box(w,h,d,m,p,x,y,z){return mesh(new T.BoxGeometry(w,h,d),m,p,x,y,z)}
function sphere(r,m,p,x,y,z,sx=1,sy=1,sz=1){let a=mesh(new T.SphereGeometry(r,20,14),m,p,x,y,z);a.scale.set(sx,sy,sz);return a}
function cylinder(rt,rb,h,m,p,x,y,z,n=24){return mesh(new T.CylinderGeometry(rt,rb,h,n),m,p,x,y,z)}
function torus(r,t,m,p,x,y,z,n=96){return mesh(new T.TorusGeometry(r,t,12,n),m,p,x,y,z)}
function tube(points,r,m,p=scene,segments=40){let curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));return mesh(new T.TubeGeometry(curve,segments,r,7,false),m,p)}
function group(p,x=0,y=0,z=0){let g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
scene.add(new T.HemisphereLight(0xb0d4e4,0x483323,1.55));
let key=new T.DirectionalLight(0xffd5a2,3.2);key.position.set(-9,12,12);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-12,right:12,top:16,bottom:-16,near:.5,far:50});key.shadow.normalBias=.03;key.shadow.bias=-.0002;scene.add(key);
const fill=new T.DirectionalLight(0x70c9d6,1.7);fill.position.set(8,7,-9);scene.add(fill);
const spot=new T.SpotLight(0xffb958,1150,38,.68,.6,1.5);spot.position.set(-5,-10,11);spot.target.position.set(0,2,0);scene.add(spot,spot.target);
const moon=sphere(1.05,new T.MeshBasicMaterial({color:0xd9e6d9}),scene,-5.7,11.3,-13);
let starsG=new T.BufferGeometry(),starPos=[];for(let i=0;i<480;i++)starPos.push((rand()-.5)*55,(rand()-.15)*35,-22-rand()*12);starsG.setAttribute('position',new T.Float32BufferAttribute(starPos,3));scene.add(new T.Points(starsG,new T.PointsMaterial({color:0xc9d5d0,size:.045,transparent:true,opacity:.75})));
const tower=group(scene,0,-.2,0);
function ledge(w,y,d=2.9){box(w,.18,d,trim,tower,0,y,0);box(w+.18,.075,d+.16,gold,tower,0,y+.13,0);box(w-.1,.1,d-.1,bronze,tower,0,y-.12,0)}
box(5.1,10.2,2.7,stone,tower,0,-6.0,0);
box(6.6,6.65,3.3,stone,tower,0,2.25,0);
box(3.9,2.5,2.9,stone,tower,0,6.75,0);
ledge(5.6,-10.9,3.5);ledge(5.5,-1,3.25);ledge(6.8,-1.15,3.75);ledge(6.9,5.63,3.8);ledge(4.4,8.0,3.3);
for(let s of [-1,1]){
for(let x of [s*2.35,s*1.94]){box(.28,9.65,.42,trim,tower,x,-5.98,1.48);box(.055,9.3,.09,gold,tower,x,-5.98,1.72);}
for(let x of [s*3.05,s*2.78]){box(.20,6.5,.42,trim,tower,x,2.25,1.8);box(.055,6.25,.1,gold,tower,x,2.25,2.02)}
for(let i=0;i<13;i++){let y=-10.4+i*.72;box(.58,.13,.16,bronze,tower,s*2.3,y,1.73);box(.34,.055,.18,gold,tower,s*2.3,y+.08,1.81)}
for(let i=0;i<9;i++){let y=-.65+i*.72;let r=mesh(new T.OctahedronGeometry(.17),gold,tower,s*2.96,y,2.12);r.scale.z=.55}
for(let z of [-1.34,1.42]){
const pin=group(tower,s*2.94,5.95,z);box(.42,1.5,.42,stone,pin,0,.4,0);box(.62,.15,.62,gold,pin,0,1.18,0);cylinder(0,.43,1.15,roof,pin,0,1.8,0,4).rotation.y=Math.PI/4;sphere(.10,gold,pin,0,2.45,0);
}}
function lancet(x,y,w,h,z){let s=new T.Shape();s.moveTo(-w/2,-h/2);s.lineTo(-w/2,h*.14);s.quadraticCurveTo(-w/2,h*.34,0,h/2);s.quadraticCurveTo(w/2,h*.34,w/2,h*.14);s.lineTo(w/2,-h/2);s.closePath();let g=mesh(new T.ExtrudeGeometry(s,{depth:.07,bevelEnabled:true,bevelSize:.045,bevelThickness:.045,bevelSegments:2,steps:1}),bronze,tower,x,y,z);
let a=mesh(new T.ShapeGeometry(s),new T.MeshStandardMaterial({color:0x9f703b,emissive:0x8c4c16,emissiveIntensity:.8,roughness:.5}),tower,x,y,z+.13);a.scale.set(.78,.86,1);
box(.045,h*.77,.08,gold,tower,x,y-.08,z+.2);for(let i=0;i<3;i++)box(w*.75,.04,.08,gold,tower,x,y-h*.28+i*h*.19,z+.2);}
for(let x of [-1.25,0,1.25])lancet(x,6.82,.73,1.9,1.5);
for(let x of [-2.32,2.32])lancet(x,-3,.34,2.7,1.7);
for(let x of [-2.32,2.32])lancet(x,-7.3,.34,3.1,1.7);
let spire=cylinder(.12,2.75,4.6,roof,tower,0,10.27,0,4);spire.rotation.y=Math.PI/4;for(let s of [-1,1])for(let q of [-1,1])tube([[s*1.94,7.99,q*1.94],[s*1.0,10.18,q*1.0],[s*.08,12.58,q*.08]],.055,gold,tower,8);
cylinder(.035,.13,1.28,gold,tower,0,13.07,0);sphere(.16,gold,tower,0,13.76,0);box(.65,.055,.06,gold,tower,0,13.45,0);
for(let i=0;i<6;i++)ledge(6.45-i*.07,5.32+i*.04,3.48-i*.04);
const cy=2.15,cz=2.03;const clock=group(tower,0,cy,cz);
let backing=cylinder(2.86,2.86,.24,bronze,clock,0,0,0,96);backing.rotation.x=Math.PI/2;
for(let [r,t,z,m] of [[2.77,.12,.19,gold],[2.58,.075,.27,bronze],[2.48,.085,.29,gold],[2.34,.025,.34,bronze]])torus(r,t,m,clock,0,0,z);
const faceTex=texture(1024,1024,(c,w,h)=>{let g=c.createRadialGradient(512,490,30,512,512,510);g.addColorStop(0,'#fff2c6');g.addColorStop(.75,'#dfc792');g.addColorStop(1,'#a97f42');c.fillStyle=g;c.fillRect(0,0,w,h);noise(c,w,h,65000);c.translate(512,512);c.strokeStyle='#8d7449';c.lineWidth=1.2;for(let r of [302,335,451,468]){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()}for(let i=0;i<12;i++){let a=i*Math.PI/6;c.save();c.rotate(a);c.strokeStyle='rgba(113,81,39,.32)';c.lineWidth=2;c.beginPath();c.moveTo(0,-300);c.bezierCurveTo(35,-200,20,-90,0,-40);c.bezierCurveTo(-20,-90,-35,-200,0,-300);c.stroke();c.restore()}c.textAlign='center';c.textBaseline='middle';c.font='bold 76px Georgia';c.fillStyle='#231d16';let rom=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];for(let i=0;i<12;i++){let a=i*Math.PI/6;c.fillText(rom[i],Math.sin(a)*376,-Math.cos(a)*376)}for(let i=0;i<60;i++){let a=i*Math.PI/30;c.strokeStyle='#51422d';c.lineWidth=i%5?2.1:5;c.beginPath();c.moveTo(Math.sin(a)*(i%5?450:431),-Math.cos(a)*(i%5?450:431));c.lineTo(Math.sin(a)*474,-Math.cos(a)*474);c.stroke()}});
const dial=mesh(new T.CircleGeometry(2.39,96),new T.MeshStandardMaterial({map:faceTex,emissive:0xe9bb6a,emissiveMap:faceTex,emissiveIntensity:.45,roughness:.56,metalness:.09}),clock,0,0,.32);
for(let i=0;i<32;i++){let a=i*Math.PI/16;let q=mesh(new T.OctahedronGeometry(.095),gold,clock,Math.sin(a)*2.65,Math.cos(a)*2.65,.30);q.scale.z=.65}
function hand(len,width,z,m){let g=group(clock,0,0,z);let s=new T.Shape();s.moveTo(-width*.8,-.25);s.lineTo(-width,-.04);s.lineTo(-width*.32,len*.72);s.lineTo(0,len);s.lineTo(width*.32,len*.72);s.lineTo(width,-.04);s.lineTo(width*.8,-.25);s.closePath();mesh(new T.ExtrudeGeometry(s,{depth:.035,bevelEnabled:true,bevelSize:.01,bevelThickness:.01,bevelSegments:1}),m,g);return g}
const hands=[hand(1.34,.12,.43,dark),hand(2.02,.087,.49,dark),hand(2.15,.019,.55,red)];sphere(.105,gold,clock,0,0,.62,1,1,.6);
const clockLight=new T.PointLight(0xffcc79,12,8,2);clockLight.position.set(0,cy,3.7);tower.add(clockLight);
const bell=group(tower,0,7.12,2.08);let profile=[[0,0],[.12,.03],[.26,.11],[.31,.27],[.43,.45],[.57,.51],[.59,.58]].map(v=>new T.Vector2(v[0],-.9*v[1]));mesh(new T.LatheGeometry(profile,32),gold,bell);sphere(.08,bronze,bell,0,-.61,0);torus(.56,.035,bronze,bell,0,-.51,0).rotation.x=Math.PI/2;
function panel(x,y,z,w,h){let g=group(tower,x,y,z);box(w+.18,h+.18,.16,gold,g,0,0,0);box(w+.05,h+.05,.19,bronze,g,0,0,.06);let c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;let m=new T.MeshBasicMaterial({map:tex});mesh(new T.PlaneGeometry(w,h),m,g,0,0,.17);return {c,ctx:c.getContext('2d'),tex}}
const cal=panel(0,-5.6,1.48,3.78,7.45),count=panel(0,-11.95,1.6,7.35,1.65);
function panelBase(p){let c=p.ctx,w=p.c.width,h=p.c.height;let g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#0a1e19');g.addColorStop(.5,'#183b2c');g.addColorStop(1,'#071910');c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle='#8b7447';c.lineWidth=3;c.strokeRect(15,15,w-30,h-30);c.textAlign='center';c.textBaseline='middle'}
function label(p,t,x,y,size,color='#f5dfaa',font='Georgia'){p.ctx.font=size+'px '+font;p.ctx.fillStyle=color;p.ctx.fillText(t,x,y)}
let lastKey='';
function updatePanels(){let d=document.getElementById('digital').textContent,day=document.getElementById('dateText').textContent,week=document.getElementById('weekday').textContent;let values=['days','hours','mins','secs'].map(k=>document.getElementById(k).textContent);let key=d+day+values.join('')+stage.classList.contains('midnight');if(key===lastKey)return;lastKey=key;panelBase(cal);let h=cal.c.height;label(cal,week,512,130,47,'#cbb587','Arial');label(cal,day,512,260,86);label(cal,d,512,380,58,'#bfc9ae','Arial');cal.ctx.strokeStyle='#8b7447';cal.ctx.beginPath();cal.ctx.moveTo(85,460);cal.ctx.lineTo(939,460);cal.ctx.stroke();let old=document.getElementById('calendar');for(let e of old.children){let x=(+e.getAttribute('x')-216)*6.7+150,y=(+e.getAttribute('y')-663)*10+585;if(e.tagName==='rect'){cal.ctx.fillStyle=e.getAttribute('fill')==='none'?'#244534':'#e5c785';cal.ctx.fillRect(x,y,+e.getAttribute('width')*6.7,+e.getAttribute('height')*10);if(e.getAttribute('fill')==='none'){cal.ctx.strokeStyle='#ddbd77';cal.ctx.strokeRect(x,y,+e.getAttribute('width')*6.7,+e.getAttribute('height')*10)}}else if(e.tagName==='text'){label(cal,e.textContent,x,y-23,+e.getAttribute('font-size')*6.5,e.getAttribute('fill')||'#e5d6b3','Arial')}}label(cal,'MINSK • BELARUS',512,h-92,34,'#b0ab8b','Arial');cal.tex.needsUpdate=true;
panelBase(count);let h2=count.c.height;if(stage.classList.contains('midnight')){label(count,'HAPPY NEW YEAR 2027',512,h2*.5,64)}else{label(count,'ДО НОВОГО ГОДА',512,39,26,'#d7c295','Arial');values.forEach((v,i)=>{let x=140+i*248;label(count,v,x,110,75);label(count,['ДНЕЙ','ЧАСОВ','МИНУТ','СЕКУНД'][i],x,175,24,'#c2bb9d','Arial')})}count.tex.needsUpdate=true;}
const floor=mesh(new T.PlaneGeometry(90,90),mat(0x173327,.65,.18),scene,0,-12.95,0);floor.rotation.x=-Math.PI/2;
const palms=[];
function palm(x,y,z,h,lean){const g=group(scene,x,y,z);let trunk=[];for(let i=0;i<=22;i++){let t=i/22;trunk.push([lean*t*t,h*t,Math.sin(t*1.4)*.35]);if(i){let a=new T.Vector3(...trunk[i-1]),b=new T.Vector3(...trunk[i]),delta=b.clone().sub(a);let rad=.21-.10*t;let m=cylinder(rad*.97,rad*1.08,delta.length()+.045,bark,g,0,0,0,10);m.position.copy(a.add(b).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());let ring=torus(rad,.018,bronze,g,...trunk[i],20);ring.rotation.x=Math.PI/2;}}
const crown=group(g,...trunk[22]);palms.push({g:crown,phase:rand()*6.28});
for(let j=0;j<11;j++){let a=j*2.39996,l=2.5+rand()*1.75,fr=group(crown);fr.rotation.y=a;fr.rotation.z=(rand()-.5)*.24;let verts=[],inds=[];function leaflet(base,tip,w){let b=new T.Vector3(...base),t=new T.Vector3(...tip),d=t.clone().sub(b),side=new T.Vector3(-d.z,0,d.x).normalize().multiplyScalar(w);let mid=b.clone().lerp(t,.52),k=verts.length/3;for(let v of [b,mid.clone().add(side),mid.clone().add(new T.Vector3(0,.055,0)),mid.clone().sub(side),t])verts.push(v.x,v.y,v.z);inds.push(k,k+1,k+2,k,k+2,k+3,k+1,k+4,k+2,k+2,k+4,k+3)}
let path=[];for(let i=0;i<=16;i++){let t=i/16,yy=Math.sin(t*Math.PI)*(.6+rand()*.09)-t*t*.72;path.push([t*l,yy,0]);if(i>0&&i<16){let span=Math.sin(Math.PI*t)*.72+.1;for(let s of [-1,1])leaflet([t*l,yy,0],[t*l+.35+span*.4,yy-.19-span*.16,s*span],.055+span*.095)}}
let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(inds);geo.computeVertexNormals();mesh(geo,leafMats[j%5],fr);tube(path,.025,leafMats[(j+1)%5],fr,20)}
for(let i=0;i<4;i++){let a=i*1.57;sphere(.22,bronze,crown,Math.cos(a)*.27,-.32,Math.sin(a)*.27,1,1.25,1)}
for(let i=0;i<29;i++){let t=i/29,a=i*1.7;let b=sphere(.042,lightMat,g,lean*t*t+Math.cos(a)*.22,h*t,Math.sin(a)*.22+.25);b.castShadow=false}
}
palm(-6.8,-12.8,-3.3,19.5,2.1);palm(6.7,-12.9,-4.5,20,-2.0);palm(-7.3,-12.8,2.3,13.2,1.7);palm(7.5,-12.8,2.2,13.9,-1.6);palm(-5.4,-13,4.0,6.4,-.9);palm(5.5,-13,3.4,7.1,1.1);
const bulbs=[];
function garland(x1,y1,x2,y2,z,drop){let points=[];for(let i=0;i<=32;i++){let t=i/32,x=x1+(x2-x1)*t,y=y1+(y2-y1)*t-4*drop*t*(1-t);points.push([x,y,z]);if(i%2===0){let b=sphere(.056,new T.MeshBasicMaterial({color:0xffdc8e}),scene,x,y-.08,z);b.castShadow=false;bulbs.push({b,p:rand()*6.28});box(.045,.07,.045,bronze,scene,x,y,z)}}tube(points,.025,dark);}
garland(-7.4,9,-2.25,7.9,2.4,.85);garland(2.25,7.9,7.4,9,2.4,.85);garland(-7.5,-.4,-3.25,-.6,3,.75);garland(3.25,-.6,7.5,-.4,3,.75);
for(let i=0;i<14;i++){let s=i%2?-1:1,x=s*(4.1+rand()*2.2),y=8.7-rand()*15,z=2.5+rand()*1.5,r=.16+rand()*.23;tube([[x,y+.6,z],[x,y+r,z]],.014,gold);sphere(r,[red,gold,green][i%3],scene,x,y,z);cylinder(r*.24,r*.24,.08,gold,scene,x,y+r,z);torus(r*.96,.014,gold,scene,x,y,z).rotation.x=Math.PI/2;}
const fur=mat(0xc5ac87,.94,0,{map:furTex,bumpMap:furTex,bumpScale:.045}),skin=mat(0xad8065,.85,0),eye=mat(0x211c17,.25,.05),hat=mat(0x9c202a,.83,0);
const monkey=group(scene,3.4,15,3.25);monkey.visible=false;let body=sphere(.43,fur,monkey,0,-.36,0,.86,1.2,.73);sphere(.34,fur,monkey,0,.28,.04,1.04,1,.91);sphere(.28,skin,monkey,0,.23,.25,.85,.82,.50);sphere(.17,skin,monkey,0,.09,.32,1.12,.72,.60);for(let s of [-1,1]){sphere(.11,fur,monkey,s*.32,.25,0);sphere(.075,skin,monkey,s*.35,.25,.05);sphere(.045,eye,monkey,s*.10,.29,.45);sphere(.012,ivory,monkey,s*.10-.014,.31,.486);sphere(.025,eye,monkey,s*.041,.12,.425)}tube([[-.10,.04,.44],[0,.015,.47],[.10,.04,.44]],.009,bronze,monkey,10);
let headHat=cylinder(0,.29,.44,hat,monkey,.055,.73,.02,28);headHat.rotation.z=-.37;torus(.28,.047,ivory,monkey,0,.53,.025).rotation.x=Math.PI/2;sphere(.085,ivory,monkey,.13,.94,.02);
function limb(parent,a,b,r,m){let v1=new T.Vector3(...a),v2=new T.Vector3(...b),v=v2.clone().sub(v1);let a1=cylinder(r*.82,r,v.length(),m,parent,0,0,0,16);a1.position.copy(v1.add(v2).multiplyScalar(.5));a1.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return a1}
for(let s of [-1,1]){limb(monkey,[s*.22,-.62,0],[s*.38,-.95,.13],.13,fur);limb(monkey,[s*.38,-.95,.13],[s*.24,-1.15,.27],.10,fur);sphere(.12,skin,monkey,s*.24,-1.16,.31,1,.55,1.3)}
limb(monkey,[.29,-.15,0],[.56,.31,.03],.105,fur);limb(monkey,[.56,.31,.03],[.38,.86,.04],.085,fur);sphere(.11,skin,monkey,.38,.86,.04);
let arm=group(monkey,-.29,-.14,.02);limb(arm,[0,0,0],[-.43,-.07,.08],.105,fur);limb(arm,[-.43,-.07,.08],[-.83,.08,.15],.083,fur);sphere(.1,skin,arm,-.85,.08,.15);box(.32,.23,.04,ivory,arm,-.95,.08,.19);
tube([[.12,-.66,-.16],[.73,-.84,-.23],[1.0,-.42,-.19],[.77,-.18,-.13]],.055,fur,monkey);
const vine=tube([[3.78,15.2,3.2],[3.85,10,3.2],[3.8,5.5,3.2],[3.78,2.7,3.2]],.036,leafMats[0],scene);vine.visible=false;
const parrot=group(scene);parrot.visible=false;const plum=mat(0x197e78,.69,0),scarlet=mat(0xb33126,.73,0),yellow=mat(0xd4ac36,.65,0);sphere(.31,plum,parrot,0,0,0,.78,1.28,.75);sphere(.22,scarlet,parrot,0,.38,.025);sphere(.12,ivory,parrot,.12,.39,.15);sphere(.035,eye,parrot,.14,.42,.245);let beak=cylinder(0,.12,.25,yellow,parrot,.21,.33,.13,12);beak.rotation.z=-Math.PI/2;for(let s of [-1,1]){let tail=mesh(new T.ConeGeometry(.115,.85,8),plum,parrot,s*.09,-.59,-.07);tail.rotation.z=Math.PI+s*.15}
let wings=[];for(let s of [-1,1]){let w=group(parrot,s*.15,.03,0);wings.push(w);let a=sphere(.34,plum,w,s*.24,-.05,0,1.5,.36,.66);for(let i=0;i<7;i++){let f=sphere(.12,i<3?yellow:plum,w,s*(.16+i*.073),-.11-i*.013,0,.48,1.7,.3);f.rotation.z=s*.65}}

/* Practical lights, soft bloom sprites and short fur fibres. */
const bloomTexture=texture(128,128,(c,w,h)=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,235,180,.95)');g.addColorStop(.15,'rgba(255,200,105,.55)');g.addColorStop(.4,'rgba(255,173,65,.14)');g.addColorStop(1,'rgba(255,173,65,0)');c.fillStyle=g;c.fillRect(0,0,w,h)});
for(const a of bulbs){let m=new T.SpriteMaterial({map:bloomTexture,color:0xffe6a3,transparent:true,opacity:.65,depthWrite:false,blending:T.AdditiveBlending});let s=new T.Sprite(m);s.scale.set(.39,.39,1);a.b.add(s);a.glow=s}
const hairPositions=[],hairColors=[];
function hairs(cx,cy,cz,rx,ry,rz,n,face){for(let i=0;i<n;i++){let u=rand()*2-1,a=rand()*Math.PI*2,f=Math.sqrt(1-u*u),nx=f*Math.cos(a),nz=f*Math.sin(a),ny=u;if(face&&nz>.59&&ny>-.65)continue;let x=cx+rx*nx,y=cy+ry*ny,z=cz+rz*nz,ln=.013+rand()*.035;hairPositions.push(x,y,z,x+nx*ln+(rand()-.5)*.014,y+ny*ln-.013,z+nz*ln);let color=new T.Color([0x554131,0x806347,0x9d8162,0xb79a78][rand()*4|0]);for(let j=0;j<2;j++)hairColors.push(color.r,color.g,color.b)}}
hairs(0,-.36,0,.37,.52,.314,4800,false);hairs(0,.28,.04,.353,.34,.31,3300,true);const hairGeo=new T.BufferGeometry();hairGeo.setAttribute('position',new T.Float32BufferAttribute(hairPositions,3));hairGeo.setAttribute('color',new T.Float32BufferAttribute(hairColors,3));const fibres=new T.LineSegments(hairGeo,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.66}));monkey.add(fibres);
const fogTex=texture(256,128,(c,w,h)=>{let g=c.createRadialGradient(w/2,h/2,1,w/2,h/2,w/2);g.addColorStop(0,'rgba(179,219,207,.23)');g.addColorStop(.38,'rgba(145,199,181,.10)');g.addColorStop(1,'rgba(145,199,181,0)');c.fillStyle=g;c.fillRect(0,0,w,h)});
const fogSprites=[];for(let i=0;i<5;i++){let s=new T.Sprite(new T.SpriteMaterial({map:fogTex,color:0x9cc8bb,transparent:true,depthWrite:false,opacity:.25,blending:T.NormalBlending}));s.position.set((i-2)*3.2,-11.2+rand()*1.8,4.8+i*.15);s.scale.set(8.7,1.7,1);scene.add(s);fogSprites.push({s,x:s.position.x,p:rand()*6.28})}

let monkeyStart=0,birdStart=0,prevM=false,prevB=false,lastShow='',running=true;
function resize(){let r=stage.getBoundingClientRect();renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75,2160/Math.max(1,r.width)));renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix()}
new ResizeObserver(resize).observe(stage);resize();
const skyGlow=new T.PointLight(0x70d1bb,45,24,2);skyGlow.position.set(-5,5,-2);scene.add(skyGlow);
function loop(now){if(!running)return;try{let t=now*.001;let hm=document.getElementById('hourHand').getAttribute('transform'),mm=document.getElementById('minuteHand').getAttribute('transform'),sm=document.getElementById('secondHand').getAttribute('transform');[hm,mm,sm].forEach((a,i)=>{let n=parseFloat((a||'rotate(0').slice(7));hands[i].rotation.z=-n*Math.PI/180});
updatePanels();for(let f of fogSprites){f.s.position.x=f.x+Math.sin(t*.21+f.p)*.7;f.s.material.opacity=.18+.10*Math.sin(t*.31+f.p)}for(let p of palms){p.g.rotation.z=Math.sin(t*.58+p.phase)*.055;p.g.rotation.x=Math.sin(t*.43+p.phase)*.035}for(let a of bulbs){a.b.material.color.setRGB(1,.64+.16*Math.sin(t*1.9+a.p),.30+.12*Math.sin(t*1.9+a.p))}
let ma=document.getElementById('monkey').classList.contains('active'),ba=document.getElementById('bird').classList.contains('active');let stamp=stage.dataset.showStart||'';if(ma&&(!prevM||stamp!==lastShow))monkeyStart=t;if(ba&&(!prevB||stamp!==lastShow))birdStart=t;lastShow=stamp;prevM=ma;prevB=ba;monkey.visible=vine.visible=ma;parrot.visible=ba;if(ma){let e=t-monkeyStart,p=Math.min(1,e/2.6),q=Math.min(1,Math.max(0,(e-8.5)/3));monkey.position.y=15-12.5*(p*p*(3-2*p)) +12.5*(q*q*(3-2*q));monkey.position.x=3.45+.13*Math.sin(e*2);arm.rotation.z=e>2.6&&e<8.5?Math.sin(e*5)*.33:0;monkey.rotation.z=.035*Math.sin(e*2)}if(ba){let e=t-birdStart,p=Math.min(1,e/2.7),q=Math.min(1,Math.max(0,(e-7.5)/3.3));parrot.position.set(-10+6.6*p+14*q,6.3-2.7*p+3.6*q+.16*Math.sin(e*3),3.7);parrot.rotation.y=.35;wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*Math.sin(e*15)*.64*(e<2.8||e>7.5?1:.1))}
let ring=stage.classList.contains('ringing');bell.rotation.z=ring?Math.sin(t*8)*.22:0;clockLight.intensity=ring?18+Math.sin(t*8)*7:12+Math.sin(t*.7)*1.3;
renderer.render(scene,camera);requestAnimationFrame(loop);}catch(e){console.error('BALI: 3D runtime fallback',e);running=false;canvas.remove();stage.classList.remove('webgl');renderer.dispose();}}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();running=false;canvas.remove();stage.classList.remove('webgl')});renderer.render(scene,camera);stage.insertBefore(canvas,document.getElementById('fx'));stage.classList.add('webgl');requestAnimationFrame(loop);
}catch(e){console.error('BALI: 3D initialization fallback',e);renderer.dispose();renderer.domElement.remove();}
})();