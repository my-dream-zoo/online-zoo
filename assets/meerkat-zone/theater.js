import * as THREE from 'three';
// 狐獴紙劇場：搬自已驗收展區試看台，獨立群組避免影響其他島。
// 動物立牌審圖台的清單。新增動物或動作就照下面的格式加一段。
// src：圖片路徑（相對於這個資料夾，一律英文）；ms：這格停多久（毫秒）；
// dy：這格往上抬幾像素（跑跳騰空用）；scale：這格額外縮放（讓不同張圖的動物一樣大，以站姿為 1）；
// move：播放時會不會橫向移動；step：每換一格往前走多少。
var ANIMALS = [
  {
    id: 'meerkat', name: '狐獴',
    anims: [
      {
        id: 'stand-look', name: '站崗張望', move: false,
        frames: [
          { src: 'assets/meerkat-zone/meerkat/stand_front_v2.webp', ms: 900, label: '正面' },
          { src: 'assets/meerkat-zone/meerkat/stand_left_v2.webp', ms: 700, label: '左看' },
          { src: 'assets/meerkat-zone/meerkat/stand_front_v2.webp', ms: 350, label: '正面' },
          { src: 'assets/meerkat-zone/meerkat/stand_right_v2.webp', ms: 700, label: '右看' }
        ]
      },
      {
        id: 'bask-sit', name: '坐著曬肚子', move: false,
        source: '狐獴腹部毛稀疏、皮膚深色，會坐起或站著用尾巴撐住、把肚子朝向早晨太陽吸熱（肚子深淺依壽山動物園實拍照片校正）。San Diego Zoo Wildlife Alliance〈Soaking Up the Sun〉https://adminblogs.sandiegozoo.org/?p=129395',
        frames: [
          { src: 'assets/meerkat-zone/meerkat/bask_sit_1_v4.webp', ms: 2600, scale: 0.68, label: '半開眼' },
          { src: 'assets/meerkat-zone/meerkat/bask_sit_2_v4.webp', ms: 2200, scale: 0.68, label: '閉眼仰頭' }
        ]
      },
      {
        id: 'bask-back', name: '仰躺曬肚子', move: false,
        source: '狐獴常仰躺讓深色肚皮吸收陽光熱度。San Diego Zoo Wildlife Alliance〈Soak Up the Sun〉https://adminblogs.sandiegozoo.org/?p=146482',
        frames: [
          { src: 'assets/meerkat-zone/meerkat/bask_back_1_v5.webp', ms: 2600, scale: 0.92, label: '閉眼' },
          { src: 'assets/meerkat-zone/meerkat/bask_back_2_v5.webp', ms: 1400, scale: 0.92, label: '伸懶腰' }
        ]
      },
      {
        id: 'dig', name: '挖土', move: false,
        source: '兩前爪一起貼在洞口快速、小幅度扒土，頭壓低、沙往後噴：依壽山動物園實拍影片（0630_2026 狐獴挖洞 IMG_0213、IMG_0215）與 YouTube 狐獴挖洞影片 https://youtu.be/8n4cjY_O9HU 逐格比對',
        frames: [
          { src: 'assets/meerkat-zone/meerkat/dig_1_v16.webp', ms: 100, scale: 0.77, label: '扒一' },
          { src: 'assets/meerkat-zone/meerkat/dig_2_v16.webp', ms: 100, scale: 0.77, label: '扒二' },
          { src: 'assets/meerkat-zone/meerkat/dig_3_v16.webp', ms: 100, scale: 0.77, label: '扒三' }
        ]
      },
      {
        id: 'burrow', name: '鑽洞（屁股在外）', move: false,
        source: '前半身鑽進洞裡挖，後腳蹲成 Z 字、屁股和尾巴留在洞外，沙往後撥（同上實拍影片參考）',
        frames: [
          { src: 'assets/meerkat-zone/meerkat/burrow_1_v7.webp', ms: 350, scale: 0.77, dy: -103, label: '尾巴往左' },
          { src: 'assets/meerkat-zone/meerkat/burrow_2_v7.webp', ms: 350, scale: 0.77, dy: -103, label: '尾巴下垂' }
        ]
      },
      {
        id: 'walk', name: '走路', move: true, step: 22,
        source: '對角步：一隻前腳與對角後腳同時前進（iNaturalist 觀察紀錄，非正式研究）https://inaturalist.laji.fi/journal/milewski/54895-three-odd-gaits-in-one-brief-video',
        frames: [
          { src: 'assets/meerkat-zone/meerkat/walk_1_v7.webp', ms: 260, scale: 0.9, label: '左前腳' },
          { src: 'assets/meerkat-zone/meerkat/walk_2_v7.webp', ms: 260, scale: 0.9, dy: 4, label: '右前腳' }
        ]
      },
      {
        id: 'run', name: '跑步', move: true, step: 45,
        frames: [
          { src: 'assets/meerkat-zone/meerkat/run_1_v2.webp', ms: 110, dy: 40, scale: 1.6, label: '伸展' },
          { src: 'assets/meerkat-zone/meerkat/run_2_v2.webp', ms: 110, dy: 0, scale: 1.6, label: '收攏' }
        ]
      }
    ]
  }
];

// 棲地預覽：背景板＋景觀立牌＋動物。
// depth：0＝最前面、1＝最後面；x：水平位置（%）；h：在 600px 高的畫面裡的高度；flip：左右翻。
// actors：size＝立牌大小；range＝可以走動的左右範圍（%）；behaviors＝會做的動作（重複寫＝比較常做），min/max＝做幾秒，speed＝每秒走幾 %。
// 紙劇場六層（2026-11-29 作者）：由後往前；frame＝這層有全框（窗口內縮 % [上,右,下,左]），只有 1～3 層可以有框
// 物件：x＝水平中心 %、bottom＝離底 %、h＝600px 高畫面裡的高度、w＝寬度佔盒子 %、edge＝貼齊窗口左/右、flip＝左右翻、fill＝橫向撐滿、sky＝整張背景板
// actors：layer＝放在第幾層、bottom＝腳底離底 %、size＝立牌大小、range＝可以走動的左右範圍 %
var ZONES = [
  {
    id: 'meerkat-zone', name: '狐獴棲地（喀拉哈里）',
    layers: [
      { z: -170, items: [ { sky: true, src: 'assets/meerkat-zone/meerkat-zone/pt/sky.webp' } ] },
      { z: -125, frame: [3.5, 3.2, 10, 3.2], items: [
        { src: 'assets/meerkat-zone/meerkat-zone/pt/clouds.webp', x: 50, bottom: 60, w: 88, paper: false, drift: true },
        { fill: true, src: 'assets/meerkat-zone/meerkat-zone/pt/hills.webp', bottom: 22 },
        { src: 'assets/meerkat-zone/meerkat-zone/pt/shepherd.webp', x: 2, bottom: 0, h: 690, breakout: true },
        { src: 'assets/meerkat-zone/meerkat-zone/pt/quiver.webp', x: 98, bottom: 0, h: 690, breakout: true },
        { src: 'assets/meerkat-zone/meerkat-zone/pt/bushes_v5.webp', x: -2, bottom: 0, w: 36, breakout: true },
        { src: 'assets/meerkat-zone/meerkat-zone/pt/bushes_v5.webp', x: 108, bottom: -6.4, w: 35, breakout: true, corner: true },
        { src: 'assets/meerkat-zone/meerkat-zone/grass.webp', x: 106, bottom: -6.4, h: 235, breakout: true, corner: true, flip: true },
        { src: 'assets/meerkat-zone/meerkat-zone/pt/wall_near_v5.webp', edge: 'left', inset: 1.5, bottom: 10, h: 250 },
        { src: 'assets/meerkat-zone/meerkat-zone/pt/wall_near_v5.webp', edge: 'right', inset: 1.5, bottom: 10, h: 250, flip: true }
      ] },
      { z: -85, frame: [6, 5, 13, 5], items: [
        { fill: true, src: 'assets/meerkat-zone/meerkat-zone/pt/grassland_v8.webp', bottom: 12 },
        { src: 'assets/meerkat-zone/meerkat-zone/pt/wall_near_v5.webp', edge: 'left', inset: 10, bottom: 12, h: 270 },
        { src: 'assets/meerkat-zone/meerkat-zone/pt/wall_near_v5.webp', edge: 'right', inset: 10, bottom: 12, h: 270, flip: true }
      ] },
      { z: -50, items: [
        { src: 'assets/meerkat-zone/meerkat-zone/pt/bushes_v6.webp', x: 50, bottom: 0, w: 66 },
        { src: 'assets/meerkat-zone/meerkat-zone/pt/cave.webp', x: 62, bottom: 12, h: 150 }
      ] },
      { z: -20, items: [
        { src: 'assets/meerkat-zone/meerkat-zone/mound.webp', x: 32, bottom: 12, h: 85 }
      ] },
      { z: 28, items: [
        { src: 'assets/meerkat-zone/meerkat-zone/pt/wall_near_v5.webp', edge: 'left', inset: 0, bottom: 2, h: 300 },
        { src: 'assets/meerkat-zone/meerkat-zone/pt/wall_near_v5.webp', edge: 'right', inset: 0, bottom: 2, h: 300, flip: true },
        { src: 'assets/meerkat-zone/meerkat-zone/rocks.png', x: 24, bottom: 2, h: 95 },
        { src: 'assets/meerkat-zone/meerkat-zone/grass.webp', x: 74, bottom: 1, h: 100, flip: true }
      ] }
    ],
    actors: [
      { animal: 'meerkat', layer: 5, x: 30, bottom: 22, size: 0.13, range: [24, 40], face: 1,
        behaviors: [ { anim: 'stand-look', min: 6, max: 12 }, { anim: 'stand-look', min: 6, max: 12 }, { anim: 'dig', min: 3, max: 5 } ] },
      { animal: 'meerkat', layer: 5, x: 52, bottom: 14, size: 0.14, range: [20, 80], face: -1,
        behaviors: [ { anim: 'walk', min: 3, max: 6, speed: 4 }, { anim: 'dig', min: 3, max: 6 }, { anim: 'burrow', min: 4, max: 8 }, { anim: 'run', min: 1.5, max: 3, speed: 14 } ] },
      // 2026-12-03 作者：曬太陽的坐／躺比較有觀賞性 → 移到最前排（第 6 層）
      { animal: 'meerkat', layer: 6, x: 64, bottom: 4, size: 0.16, range: [60, 68], face: -1,
        behaviors: [ { anim: 'bask-sit', min: 8, max: 15 }, { anim: 'bask-back', min: 8, max: 15 }, { anim: 'walk', min: 2, max: 4, speed: 4 } ] },
      { animal: 'meerkat', layer: 6, x: 40, bottom: 4, size: 0.16, range: [28, 52], face: 1,
        behaviors: [ { anim: 'walk', min: 3, max: 6, speed: 5 }, { anim: 'run', min: 1.5, max: 3, speed: 16 }, { anim: 'dig', min: 3, max: 5 } ] }
    ]
  }
];


export async function createMeerkatTheater({world,renderer,origin,yaw,onColliders}){
const scene=new THREE.Group(); scene.position.copy(origin);scene.rotation.y=yaw;world.add(scene);
const surfaceLoader=new THREE.TextureLoader();
function surfaceTexture(path){const t=surfaceLoader.load(path);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;}
const PAPER_GLOW=.45,SAND_GLOW=.3,ROCK_GLOW=.35;   /* 紙片、沙地的自體亮度（2026-12-05 作者：展場太暗） */
const groundTexture=surfaceTexture('assets/meerkat-zone/meerkat-zone/ground_sand.webp');
const sand=new THREE.MeshStandardMaterial({map:groundTexture,roughness:1,emissive:0xffffff,emissiveMap:groundTexture,emissiveIntensity:SAND_GLOW});
function mesh(geo,mat,x,y,z){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);scene.add(m);return m;}
function groundUV(geo){const p=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/2.5,p.getZ(i)/2.5);uv.needsUpdate=true;return geo;}
const W=7.8,H=4.35,BASE=.28,Z0=-3.5,GAP=.5,zone=ZONES[0];
// 2026-12-05 作者：展場還是太暗 → 紙片自己發光（用紙片本身的圖當發光圖），背光也看得清楚；沙地也亮一點，才不會紙片亮、地面暗。
// 觀賞視角要能退遠一點：天空往上加高（只在觀賞視角顯示，走路時看不到這面高牆）。
const SKY_EXT=3.6;let skyExt=null;
// 圍石沿這條彎曲邊界堆放（前方低、兩側漸高）；沙地也只鋪到這條線往外一點，邊緣藏在石頭底下。
const HABITAT_EDGE=[[-4.72,-2.7],[-4.82,-1.9],[-4.62,-1.05],[-4.35,-.35],[-3.7,.12],[-2.85,.42],[-1.9,.28],[-1.0,.5],[0,.38],[.95,.58],[1.85,.36],[2.75,.5],[3.65,.18],[4.32,-.4],[4.68,-1.1],[4.85,-1.9],[4.7,-2.7]];
// 2026-12-04 作者：「沙地只能在展場內。」→ 沙地範圍＝圍石邊界往外 0.12（藏在石頭下），後方接到背景板後面。
const sandLimit=(()=>{const c=new THREE.CatmullRomCurve3(HABITAT_EDGE.map(([x,z])=>new THREE.Vector3(x,0,z)),false,'centripetal'),pad=.12,poly=[];
for(let i=0;i<=240;i++){const t=i/240,p=c.getPointAt(t),tg=c.getTangentAt(t);poly.push([p.x-tg.z*pad,p.z+tg.x*pad]);}
poly.push([4.7+pad,-4.6],[-4.72-pad,-4.6]);return poly;})();
function insideSand(x,z){let inside=false;for(let i=0,j=sandLimit.length-1;i<sandLimit.length;j=i++){const [xi,zi]=sandLimit[i],[xj,zj]=sandLimit[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)inside=!inside;}return inside;}
// 只留三個頂點都在邊界內的三角形；格子夠細（約 5 公分），鋸齒會被圍石蓋住。
function clipSand(geo){const p=geo.attributes.position,idx=geo.index.array,keep=[];for(let i=0;i<idx.length;i+=3){if(insideSand(p.getX(idx[i]),p.getZ(idx[i]))&&insideSand(p.getX(idx[i+1]),p.getZ(idx[i+1]))&&insideSand(p.getX(idx[i+2]),p.getZ(idx[i+2])))keep.push(idx[i],idx[i+1],idx[i+2]);}geo.setIndex(keep);return geo;}
const floorGeo=new THREE.PlaneGeometry(W+3,4.8,216,96);floorGeo.rotateX(-Math.PI/2);floorGeo.translate(0,0,-1.85);
const floor=mesh(clipSand(groundUV(floorGeo)),sand,0,.008,0);floor.name='展場內平沙地';
floor.receiveShadow=true;
const textures=new Map(),images=new Map(),edges=new Map();let dimensions={};
const sources=[...new Set([...zone.layers.flatMap(l=>l.items.map(i=>i.src)),...ANIMALS[0].anims.flatMap(a=>a.frames.map(f=>f.src))])].filter(s=>!s.endsWith('/rocks.png'));
async function load(src){/* decode() 在同時載很多張圖時會無故失敗 → 改等 onload，失敗重試兩次 */const im=await new Promise((ok,bad)=>{let n=0;const go=()=>{const m=new Image();m.onload=()=>ok(m);m.onerror=()=>{if(++n<3)setTimeout(go,400*n);else bad(new Error(src+" 無法載入"));};m.src=src+(n?(src.includes('?')?'&':'?')+'r='+n:'');};go();});const c=document.createElement('canvas');const k=Math.min(1,1024/Math.max(im.width,im.height));c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const ctx=c.getContext('2d');ctx.drawImage(im,0,0,c.width,c.height);const pixels=ctx.getImageData(0,0,c.width,c.height);for(let i=3;i<pixels.data.length;i+=4)if(pixels.data[i]<60)pixels.data[i]=0;ctx.putImageData(pixels,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());textures.set(src,t);images.set(src,{w:dimensions[src]?.w||im.width,h:dimensions[src]?.h||im.height,canvas:c});}
function cutout(src,w,h,x,y,z,paper=true,flip=false){const g=new THREE.Group();g.position.set(x,y,z);const t=textures.get(src);const mat=new THREE.MeshStandardMaterial({map:t,transparent:false,alphaTest:.35,side:THREE.DoubleSide,roughness:1,emissive:0xffffff,emissiveMap:t,emissiveIntensity:PAPER_GLOW});const face=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);face.castShadow=true;face.receiveShadow=true;g.add(face);
// 將透明輪廓向外擴張數個像素，避免矩形白背板露出。
if(paper){const im=images.get(src),c=document.createElement('canvas');c.width=im.canvas.width;c.height=im.canvas.height;const ctx=c.getContext('2d');for(const [dx,dy] of [[-2,0],[2,0],[0,-2],[0,2],[-1,-1],[1,1]])ctx.drawImage(im.canvas,dx,dy);ctx.globalCompositeOperation='source-in';ctx.fillStyle='#fff9e9';ctx.fillRect(0,0,c.width,c.height);const edge=new THREE.CanvasTexture(c);edge.colorSpace=THREE.SRGBColorSpace;edges.set(src,edge);const em=new THREE.MeshStandardMaterial({map:edge,alphaTest:.3,side:THREE.DoubleSide,roughness:1,emissive:0xffffff,emissiveMap:edge,emissiveIntensity:PAPER_GLOW});for(const zz of [-.025,-.012]){const back=new THREE.Mesh(new THREE.PlaneGeometry(w,h),em);back.position.z=zz;g.add(back);}}
if(flip)g.scale.x=-1;scene.add(g);g.userData.face=face;return g;}
// 加高的天空：直接拿天空圖最上面一排像素往上拉，接縫看不出來。
function extendSky(src,z){const im=images.get(src).canvas,c=document.createElement('canvas');c.width=im.width;c.height=8;c.getContext('2d').drawImage(im,0,1,im.width,1,0,0,im.width,8);const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.PlaneGeometry(W,SKY_EXT),new THREE.MeshStandardMaterial({map:tx,roughness:1,side:THREE.DoubleSide,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:PAPER_GLOW})));g.position.set(0,BASE+H+SKY_EXT/2-.03,z);curveBackdrop(g,W,SKY_EXT);g.visible=false;g.name='觀賞用加高天空';scene.add(g);skyExt=g;}
function curveBackdrop(obj,w,h,offset=0){
const rise=.6,radius=(W*W/4+rise*rise)/(2*rise),half=Math.asin(W/2/radius);
for(const child of obj.children){const geo=new THREE.PlaneGeometry(w,h,96,1),p=geo.attributes.position;
for(let i=0;i<p.count;i++){const a=p.getX(i)/(W/2)*half;p.setXYZ(i,radius*Math.sin(a),p.getY(i),radius*(1-Math.cos(a))+offset);}
geo.computeVertexNormals();child.geometry.dispose();child.geometry=geo;}obj.name='微弧背景'+obj.name;
}
function frame(i){const c=document.createElement('canvas');c.width=1024;c.height=576;const g=c.getContext('2d');g.fillStyle=['#d5bc8c','#e5cfa5','#f3e4c4'][i];g.beginPath();g.roundRect(0,0,1024,576,24);g.fill();const f=i===0?[2,2,5,2]:zone.layers[i].frame;const x=1024*f[3]/100,y=576*f[0]/100,w=1024*(1-(f[1]+f[3])/100),h=576*(1-(f[0]+f[2])/100);g.globalCompositeOperation='destination-out';g.beginPath();g.roundRect(x,y,w,h+100,23);g.fill();g.globalCompositeOperation='source-over';g.strokeStyle='#c49c62';g.lineWidth=3;g.stroke();const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.MeshStandardMaterial({map:t,alphaTest:.4,side:THREE.DoubleSide,roughness:1});for(const dz of [0,-.025,-.05])mesh(new THREE.PlaneGeometry(W,H),m,0,BASE+H/2,Z0+i*GAP+.045+dz);}
// 各石獨立固定種子：塊狀輪廓、斜切頂面與圓潤轉角，保留平滑法線。
const rockColliders=[],habitatRocks=[],lowTufts=[];
function buildRocks(){const texture=surfaceTexture('assets/meerkat-zone/meerkat-zone/rock_sandstone.webp');const material=new THREE.MeshStandardMaterial({map:texture,roughness:1});
// 三向投影使用實際尺寸，頂面不再沿平面 UV 扭成環狀；每顆石頭獨立位移及轉向。
material.onBeforeCompile=shader=>{
shader.vertexShader='varying vec3 vRockPosition; varying vec3 vRockNormal;\n'+shader.vertexShader;
shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRockPosition=position; vRockNormal=normal;');
shader.fragmentShader='varying vec3 vRockPosition; varying vec3 vRockNormal;\n'+shader.fragmentShader;
shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
vec3 weights=pow(abs(normalize(vRockNormal)),vec3(4.0));
weights/=max(dot(weights,vec3(1.0)),0.0001);
vec2 seed=vec2(vMapUv.x,vMapUv.y);
float angle=seed.x*6.2831853;
float sideAngle=sin(angle)*0.09;
mat2 sideRotation=mat2(cos(sideAngle),-sin(sideAngle),sin(sideAngle),cos(sideAngle));
mat2 topRotation=mat2(cos(angle),-sin(angle),sin(angle),cos(angle));
vec4 rockX=texture2D(map,sideRotation*(vRockPosition.zy*0.72)+seed);
vec4 rockY=texture2D(map,topRotation*(vRockPosition.xz*0.72)+seed+vec2(0.37,0.61));
vec4 rockZ=texture2D(map,sideRotation*(vRockPosition.xy*0.72)+seed+vec2(0.19,0.43));
vec4 rockColor=rockX*weights.x+rockY*weights.y+rockZ*weights.z;
rockColor.rgb=mix(rockColor.rgb,vec3(0.64,0.43,0.28),0.16);
diffuseColor*=rockColor;`);
/* 2026-12-05 作者：紙片自己發光後，立體石頭在背光下顯得很黑 → 石頭也加一點自體亮度（石頭本身顏色 × ROCK_GLOW） */
shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*'+ROCK_GLOW.toFixed(2)+';');
};
material.customProgramCacheKey=()=> 'sandstone-triplanar-v15';
// 第十二輪（小美）：照造景石參考，邊界是彎曲不規則的曲線，大小圓石自然堆放、互相塞縫；前方低、兩側漸高。
const specs=[];
{const P=HABITAT_EDGE;
const curve=new THREE.CatmullRomCurve3(P.map(([x,z])=>new THREE.Vector3(x,0,z)),false,'centripetal');const L=curve.getLength();let seed=7;const r=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
const edgeK=(x,z)=>{const side=Math.min(1,Math.max(0,(Math.abs(x)-3.0)/1.6)),back=Math.min(1,Math.max(0,(-z-.1)/2.2));return Math.max(side,back);};
// k＝0 是正前方展示面（石頭最小、石帶最細），k＝1 是兩側後方（石頭大、石帶寬、較高）
for(let s=0;s<L;){const t=s/L,pt=curve.getPointAt(t),tg=curve.getTangentAt(t),nx=-tg.z,nz=tg.x;const k=edgeK(pt.x,pt.z),sz=.5+.5*k,H=.24+.62*k;const big=r()<.55;const w=((big?.95:.68)+r()*.25)*sz,h=Math.min(H,w*(.62+r()*.12))*(.86+r()*.16);
specs.push([pt.x+nx*(r()-.5)*.1*sz,pt.z+nz*(r()-.5)*.1*sz,w,h,w*(.85+r()*.3),0,1]);
const wi=(.5+r()*.22)*sz,gi=(.22+.24*k);specs.push([pt.x-nx*gi+tg.x*w*.4,pt.z-nz*gi+tg.z*w*.4,wi,Math.min(H*.78,wi*.62),wi*(.85+r()*.3),0,1]);
if(k>.35||r()<.25){const wo=(.44+r()*.2)*sz,go=(.2+.24*k);specs.push([pt.x+nx*go-tg.x*w*.3,pt.z+nz*go-tg.z*w*.3,wo,Math.min(H*.7,wo*.6),wo*(.85+r()*.3),0,1]);}
if(r()<.25+.25*k){const w3=(.34+r()*.16)*sz;specs.push([pt.x+tg.x*w*.35,pt.z+tg.z*w*.35,w3,w3*.58,w3,h*.55,1]);}
if(r()<.6)lowTufts.push([pt.x+nx*(r()<.5?1:-1)*(.18+.2*k)+tg.x*w*.5,pt.z+nz*(r()<.5?1:-1)*(.18+.2*k)+tg.z*w*.5,.34+r()*.16]);
s+=w*.58;}}
specs.forEach(([x,z,w,h,d,lift=0,round=0],i)=>{let seed=219+i*7919;const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};const power=round?.74+rand()*.14:.48+rand()*.23,phase=rand()*6.28,tiltX=(rand()-.5)*(round?.35:.7),tiltZ=(rand()-.5)*(round?.3:.6),top=round?.88+rand()*.1:.64+rand()*.2;const planes=Array.from({length:round?3:5},()=>{const a=rand()*6.28;return {x:Math.cos(a),z:Math.sin(a),limit:(round?.9:.81)+rand()*.18};});
const geo=new THREE.SphereGeometry(1,round?30:48,round?20:32),pos=geo.attributes.position;
for(let j=0;j<pos.count;j++){const vx=pos.getX(j),vy=pos.getY(j),vz=pos.getZ(j);const shape=v=>Math.sign(v)*Math.pow(Math.abs(v),power);let px=shape(vx),py=shape(vy),pz=shape(vz);for(const plane of planes){const dot=px*plane.x+pz*plane.z;if(dot>plane.limit){const cut=(dot-plane.limit)*.8;px-=cut*plane.x;pz-=cut*plane.z;}}const cap=top+tiltX*px+tiltZ*pz;if(py>cap)py=cap+(py-cap)*.13;const wave=1+.085*Math.sin(vx*4+phase)*Math.cos(vz*5-phase)+.065*Math.sin(vy*6+vz*3+phase);pos.setXYZ(j,px*wave+.09*vy*vy*Math.sin(phase),py*wave,pz*wave);}
geo.computeBoundingBox();const box=geo.boundingBox,sz=new THREE.Vector3(),center=new THREE.Vector3();box.getSize(sz);box.getCenter(center);geo.translate(-center.x,-box.min.y,-center.z);geo.scale(w/sz.x,h/sz.y,d/sz.z);const uv=geo.attributes.uv;const hash=n=>{const v=Math.sin((i+1)*127.1+n*311.7)*43758.5453;return v-Math.floor(v);};for(let j=0;j<pos.count;j++)uv.setXY(j,hash(1)*8,hash(2)*8);uv.needsUpdate=true;geo.computeVertexNormals();const rock=mesh(geo,material,x,lift,z);rock.name='棲地圍石'+(i+1);rock.rotation.y=(rand()-.5)*.55;rock.castShadow=rock.receiveShadow=true;habitatRocks.push(rock);const a=rock.rotation.y;rockColliders.push({x,z,rx:(Math.abs(Math.cos(a))*w+Math.abs(Math.sin(a))*d)*.54+.25,rz:(Math.abs(Math.cos(a))*d+Math.abs(Math.sin(a))*w)*.6+.25});});}
// ????????????????????????
function buildSideWalls(){
const src='assets/meerkat-zone/meerkat-zone/pt/wall_near_v5.webp',im=images.get(src),h=2.55,w=h*im.w/im.h;
for(const side of [-1,1]){
const wall=cutout(src,w,h,side*4.70,h/2+.015,-2.65,true,side===1);
wall.rotation.y=side*.62;
wall.name=side<0?'左側完整紙片岩壁':'右側完整紙片岩壁';
}
}
function buildSandApron(){
const geo=new THREE.PlaneGeometry(10.8,5.2,216,156);geo.rotateX(-Math.PI/2);
const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i)-1.55;p.setXYZ(i,x,terrainHeight(x,z),z);}
groundUV(geo);geo.computeVertexNormals();clipSand(geo);const apron=mesh(geo,sand,0,0,0);apron.name='四道靜止弧形沙丘';apron.receiveShadow=true;
// ????????????????????
lowTufts.forEach(([x,z,h],i)=>{const src='assets/meerkat-zone/meerkat-zone/grass.webp',im=images.get(src);const g=cutout(src,h*im.w/im.h,h,x,h/2-.025,z,true,i%2===1);g.rotation.y=(i%5-2)*.25;g.name='石縫小草叢'+(i+1);});
}
const clouds=[],actors=[];
function label(){const c=document.createElement('canvas');c.width=1024;c.height=150;const g=c.getContext('2d');g.fillStyle='#b77f42';g.beginPath();g.roundRect(8,12,1008,124,58);g.fill();g.strokeStyle='#fff6df';g.lineWidth=8;g.stroke();g.fillStyle='#fff9ec';g.font='bold 58px Microsoft JhengHei';g.textAlign='center';g.textBaseline='middle';g.fillText(zone.name,512,77);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;mesh(new THREE.PlaneGeometry(4.2,.62),new THREE.MeshBasicMaterial({map:t,alphaTest:.3,side:THREE.DoubleSide}),0,BASE+H+.52,Z0+.12).name='背景中央招牌';}
function build(){zone.layers.forEach((layer,i)=>{const z=Z0+i*GAP;layer.items.forEach((it,j)=>{if(i===5 && (it.src.includes("wall_near")||it.src.endsWith("rocks.png")))return;let w,h,x=0;if(it.sky){w=W;h=H;}else{const im=images.get(it.src);if(it.fill||it.w){w=W*(it.w||100)/100;h=w*im.h/im.w;}else{h=it.h/600*H;w=h*im.w/im.h;}if(it.edge)x=(it.edge==='left'?-1:1)*(W/2-W*(it.inset||0)/100-w/2);else x=((it.x||50)/100-.5)*W;}const grounded=!it.sky&&!it.drift&&(!it.fill||/grassland(?:_v8)?\.webp$/.test(it.src));/* 2026-12-03 作者：低角度看會露出紙片底部直線與後方空隙 → 立在地上的紙片往沙裡埋一點（洞穴、土丘是狐獴踩的地方，不埋） */const sink=!grounded||/cave\.webp$|mound\.webp$/.test(it.src)?0:/grassland/.test(it.src)?.3:Math.min(.2,h*.08);const y=it.sky?BASE+H/2:grounded?h/2+.015-sink:BASE+(it.bottom||0)/100*H+h/2;const obj=cutout(it.src,w,h,x,y,(it.corner?-.05:it.breakout?z+.12:z)+j*.003,it.paper!==false&&!it.sky,it.flip);if(it.sky)extendSky(it.src,obj.position.z);if(it.sky||it.src.endsWith('hills.webp')){curveBackdrop(obj,w,h);if(!it.sky)obj.position.z=Z0+.04;}if(it.drift){clouds.push({obj,x});obj.traverse(o=>{o.castShadow=false;});}});/* ??????????? */});buildSideWalls();buildRocks();buildSandApron();label();zone.actors.forEach((cfg,i)=>{const a={cfg,x:cfg.x,dir:cfg.face||1,index:0,elapsed:0,left:0,obj:null,shadow:null};actors.push(a);pick(a,i);});}
function pick(a,initial=-1){let opts=a.cfg.behaviors;const sentryBusy=actors.some(o=>o!==a&&o.beh&&o.beh.anim==='stand-look');const used=new Set(actors.filter(o=>o!==a&&o.beh&&(o.cfg.layer===a.cfg.layer||o.beh.anim==='stand-look')).map(o=>o.beh.anim));{const f=opts.filter(b=>!used.has(b.anim));if(f.length)opts=f;}const forceAnim=initial>=0&&new URLSearchParams(location.search).get('anim');/* 審圖用：?anim=dig 讓有這個動作的狐獴一開場就做 */const forced=forceAnim&&a.cfg.behaviors.find(b=>b.anim===forceAnim);a.beh=forced?forced:initial>=0&&!used.has(a.cfg.behaviors[0].anim)?a.cfg.behaviors[0]:opts[Math.floor(Math.random()*opts.length)];a.anim=ANIMALS[0].anims.find(n=>n.id===a.beh.anim);a.index=0;a.elapsed=0;a.left=a.beh.min+Math.random()*(a.beh.max-a.beh.min);if(a.anim.move)a.dir=Math.random()<.5?-1:1;show(a);}
// 只供專用站哨狐獴使用；頂緣按紙片 alpha 取樣。
const lookoutPoints=[];
function lookoutHeight(p,x){
const im=images.get(p.src),c=im.canvas,d=im.supportPixels||(im.supportPixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data),u=(x-p.center)/p.width+.5;
if(u<0||u>1)return 0;const col=Math.min(c.width-1,Math.floor(u*c.width));for(let y=0;y<c.height;y++)if(d[(y*c.width+col)*4+3]>=120)return .015+p.height*(1-y/c.height);return 0;
}
function initLookouts(){
if(lookoutPoints.length)return;
for(const [layer,src] of [[4,'assets/meerkat-zone/meerkat-zone/pt/cave.webp'],[5,'assets/meerkat-zone/meerkat-zone/mound.webp']]){
const it=zone.layers[layer-1].items.find(it=>it.src===src),im=images.get(src),height=it.h/600*H,p={layer,src,height,width:height*im.w/im.h,center:(it.x/100-.5)*W,top:0};
for(let col=0;col<im.w;col++){const x=p.center+((col+.5)/im.w-.5)*p.width,h=lookoutHeight(p,x);if(h>p.top){p.top=h;p.x=x;}}lookoutPoints.push(p);
}lookoutPoints.sort((a,b)=>b.top-a.top);
}
const originalPick=pick;
pick=function(a,initial=-1){
if(a.transfer)return;
originalPick(a,initial);
if(a!==actors[0]||a.beh.anim!=='stand-look')return;
initLookouts();const next=lookoutPoints[Math.random()<.7?0:1];
if(a.lookout&&a.lookout!==next){
a.transfer={next,remaining:1.4,hidden:false,beh:a.beh,anim:a.anim};
a.beh={anim:'burrow',min:2,max:2};a.anim=ANIMALS[0].anims.find(n=>n.id==='burrow');a.index=0;a.elapsed=0;a.left=2;show(a);
}else{a.lookout=next;a.x=(next.x/W+.5)*100;show(a);}
};
const originalShow=show;
show=function(a){originalShow(a);if(a.lookout){const z=Z0+(a.lookout.layer-1)*GAP+.045;a.pose.z=z;a.obj.position.z=z;a.shadow.position.z=z+.035;}};
const footAnchors=new Map();
// 原地動作（鑽洞、挖土、曬太陽、站哨）整組用同一個腳底基準，避免某格尾巴垂下時整隻被抬高、上下漂浮
function animAnchor(a,src){if(!a.anim||a.anim.move)return footAnchor(src);return Math.min(...a.anim.frames.map(fr=>footAnchor(fr.src)));}
function footAnchor(src){
if(footAnchors.has(src))return footAnchors.get(src);
const c=images.get(src).canvas,data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
let bottom=0;for(let y=0;y<c.height;y++){let count=0;for(let x=0;x<c.width;x++)if(data[(y*c.width+x)*4+3]>=90)count++;if(count>=Math.max(2,c.width*.006))bottom=y+1;}
const anchor=bottom/c.height;footAnchors.set(src,anchor);return anchor;
}
// 世界座標高度場，四道靜止弧形沙丘，邊緣平順接回沙地。
function terrainHeight(x,z){
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const edge=smooth((5.15-Math.abs(x))/.8)*smooth((z+4.15)/.45)*smooth((1.05-z)/.55);
let rise=0;for(const [center,height,width,phase] of [[-.35,.13,.48,0],[-1.25,.20,.43,1.1],[-2.25,.27,.48,2.3],[-3.25,.33,.50,3.1]]){
const ridge=center+.10*Math.sin(x*.92+phase)+.045*Math.sin(x*1.7-phase);
const d=(z-ridge)/width;rise+=height*Math.exp(-d*d*2);
}return .008+edge*rise;
}
function supportHeight(a,x,z){
if(a.lookout)return lookoutHeight(a.lookout,x);
if(a!==actors[0])return terrainHeight(x,z);
const src='assets/meerkat-zone/meerkat-zone/mound.webp',im=images.get(src),h=85/600*H,w=h*im.w/im.h,c=im.canvas;
const moundData=im.supportPixels||(im.supportPixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data);
const span=(a.anim&&a.anim.id==='dig')?.34:0;let best=Infinity;for(const dx of span?[-span,-span/2,0,span/2,span]:[0]){const u=(x+dx-((32/100-.5)*W))/w+.5;let hh=terrainHeight(x,z);if(u>=0&&u<=1){const column=Math.min(c.width-1,Math.floor(u*c.width));for(let y=0;y<c.height;y++)if(moundData[(y*c.width+column)*4+3]>=120){hh=Math.max(hh,.015+h*(1-y/c.height));break;}}best=Math.min(best,hh);}return best;
}
function contactShadow(){const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,5,64,64,64);g.addColorStop(0,'rgba(67,46,22,.38)');g.addColorStop(.45,'rgba(67,46,22,.20)');g.addColorStop(1,'rgba(67,46,22,0)');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1,16,10),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.rotation.x=-Math.PI/2;m.name='狐獴柔和接地陰影';scene.add(m);return m;}
function show(a){const f=a.anim.frames[a.index],im=images.get(f.src),s=H/600*a.cfg.size*(f.scale||1),w=im.w*s,h=im.h*s;const x=(a.x/100-.5)*W,z=a===actors[0]?Z0+4*GAP+.045:Z0+(a.cfg.layer-1)*GAP+.07,ground=supportHeight(a,x,z),y=ground+h*(animAnchor(a,f.src)-.5);
if(!a.shadow)a.shadow=contactShadow();
// 陰影固定貼地，不隨換格上下跳動；走動時只跟隨地面位置。
a.shadow.position.set(x,ground+.004,z+.035);a.shadow.scale.set(a.cfg.size*2.9,a.cfg.size*1.65,1);
a.targetTilt=THREE.MathUtils.clamp(Math.atan2(supportHeight(a,x+w*.35,z)-supportHeight(a,x-w*.35,z),w*.7),-Math.PI*8/180,Math.PI*8/180);
a.pose={x,z,h,anchor:animAnchor(a,f.src),ground};
a.ground=ground;a.footError=y+h*(.5-animAnchor(a,f.src))-ground;if(!a.obj){a.obj=cutout(f.src,w,h,x,y,z,true);a.baseW=w;a.baseH=h;}a.obj.position.set(x,y,z);a.obj.scale.set((a.anim.move?a.dir:a.cfg.face)*w/a.baseW,h/a.baseH,1);a.obj.userData.face.material.map=a.obj.userData.face.material.emissiveMap=textures.get(f.src);
// 動物換格時同步更新紙邊，不留下上一格的輪廓。
if(!edges.has(f.src)){const temp=cutout(f.src,w,h,0,0,0,true);scene.remove(temp);temp.children.forEach(m=>m.geometry.dispose());}for(const child of a.obj.children.slice(1)){child.material.map=child.material.emissiveMap=edges.get(f.src);child.visible=true;}
}
function conformActor(a,dt){
if(a.transfer){const t=a.transfer;t.remaining-=dt;if(t.remaining<=0){if(!t.hidden){t.hidden=true;t.remaining=.35;a.obj.visible=false;a.shadow.visible=false;}else{a.lookout=t.next;a.x=(t.next.x/W+.5)*100;a.beh=t.beh;a.anim=t.anim;a.index=0;a.elapsed=0;a.left=a.beh.min+Math.random()*(a.beh.max-a.beh.min);a.transfer=null;a.obj.visible=true;a.shadow.visible=true;show(a);}}}
if(!a.pose)return;const {x,z,h,anchor,ground}=a.pose;
a.tilt=a.tilt===undefined?a.targetTilt:a.tilt+(a.targetTilt-a.tilt)*(1-Math.exp(-dt*8));
const offset=h*(anchor-.5);a.obj.rotation.z=a.tilt;
a.obj.position.set(x-Math.sin(a.tilt)*offset,ground+Math.cos(a.tilt)*offset,z);
const p=a.shadow.geometry.attributes.position,sx=a.cfg.size*2.9,sz=a.cfg.size*1.65;
for(let i=0;i<p.count;i++){const dx=p.getX(i)*sx,dz=-p.getY(i)*sz;p.setZ(i,supportHeight(a,x+dx,z+.035+dz)-ground);}
p.needsUpdate=true;
}


const seats=[],benchColliders=[],benchGroups=[];
const wood=new THREE.MeshStandardMaterial({color:'#b9824d',roughness:.93}),steel=new THREE.MeshStandardMaterial({color:'#394b46',roughness:.78});
// 2026-12-03 作者草圖：左右兩區、前後兩排，全部正對展場，中間留走道
for(const [i,x,z] of [[0,-2.4,3.3],[1,2.4,3.3],[2,-2.4,5.0],[3,2.4,5.0]]){
 const yaw=0,g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=yaw;scene.add(g);g.name='公園觀賞長椅'+(i+1);benchColliders.push({x,z,yaw});benchGroups.push(g);
 const part=(w,h,d,px,py,pz,mat)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(px,py,pz);m.castShadow=m.receiveShadow=true;g.add(m);return m;};
 // 2026-12-03 作者：不要椅背 → 平面長凳（四條椅面木條＋兩側鐵腳）
 for(let j=0;j<4;j++)part(2.55,.10,.12,0,.49,-.22+j*.145,wood);
 for(const side of [-1,1]){part(.10,.44,.10,side*1.08,.22,-.2,steel);part(.10,.44,.10,side*1.08,.22,.2,steel);part(.10,.07,.52,side*1.08,.40,0,steel);part(.20,.07,.56,side*1.08,.035,0,steel);}
 for(let j=0;j<3;j++){const v=new THREE.Vector3((j-1)*.77,0,0).applyAxisAngle(new THREE.Vector3(0,1,0),yaw).add(g.position);seats.push({id:`bench-${i+1}-${j+1}`,position:v,yaw:Math.PI+yaw,occupiedBy:null});}
}

const seatStore={occupy(id,who){const s=seats.find(s=>s.id===id);if(!s||s.occupiedBy!==null)return false;s.occupiedBy=who;return true;},release(id,who){const s=seats.find(s=>s.id===id);if(s?.occupiedBy===who)s.occupiedBy=null;}};
dimensions=await(await fetch('assets/meerkat-zone/sizes.json')).json();await Promise.all(sources.map(load));build();
scene.updateMatrixWorld(true);
const toWorld=(x,y,z)=>scene.localToWorld(new THREE.Vector3(x,y,z));
onColliders(rockColliders.map(r=>({p:toWorld(r.x,0,r.z),hw:r.rx,hd:r.rz})),benchColliders.map(b=>({p:toWorld(b.x,0,b.z),hw:1.30,hd:.31})));
return {scene,actors,seats,seatStore,toWorld,skyExt,skyExtH:SKY_EXT,update(dt,time){
clouds.forEach(c=>c.obj.position.x=c.x+Math.sin(time/14)*.16);actors.forEach(a=>{a.elapsed+=dt*1000;a.left-=dt;const frame=a.anim.frames[a.index];if(a.elapsed>=frame.ms){a.elapsed-=frame.ms;a.index=(a.index+1)%a.anim.frames.length;if(a.anim.move){a.x+=a.dir*(a.beh.speed||3)*frame.ms/1000;const [lo,hi]=a.cfg.range;if(a.x<lo){a.x=lo;a.dir=1;}if(a.x>hi){a.x=hi;a.dir=-1;}}if(a.left<=0&&a.index===0)pick(a);else show(a);}});actors.forEach(a=>conformActor(a,dt));
}};
}
