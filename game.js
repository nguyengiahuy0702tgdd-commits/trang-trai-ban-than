import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

/* ================== CẤU HÌNH ================== */
const $=s=>document.querySelector(s);
const PREFIX='ttbt2-hiu26-',MAXP=5;
const COLORS=['#e2553d','#f2a93b','#4f9a3a','#3b8fd9','#9b6bd6','#e86fa6','#2bb5a5','#f4f1e8'];
const EMOTES=['👍','😂','❤️','🆘','🎉','😡','😭','🤡'];
const ICE={config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'}]}};
const PH='https://dl.polyhaven.org/file/ph-assets';
// Thế giới tính bằng mét. x: tây→đông, z: bắc→nam.
const WB={x1:-52,x2:46,z1:-40,z2:14};
const ZONES={
  A:{n:'Trang trại chính',x1:-12,x2:8,z1:-10,z2:14},
  C:{n:'Khu chuồng gà phía Đông',x1:8,x2:22,z1:-10,z2:14,req:1,c:40,d:'Có 3 con gà đẻ trứng'},
  B:{n:'Trại heo & cừu',x1:-28,x2:-12,z1:-10,z2:14,req:2,c:60,d:'Có sẵn 2 heo (ăn no sẽ đào nấm truffle 🍄 giá 25 xu) và 2 cừu (cắt lông lấy len 🧶)'},
  F:{n:'Hồ câu cá',x1:22,x2:46,z1:-40,z2:-10,req:2,c:70,d:'Hồ lớn để câu cá rô, cá chép, tôm, cua và cá koi hiếm'},
  D:{n:'Cánh đồng lớn sau nhà',x1:-28,x2:22,z1:-40,z2:-10,req:3,c:90,d:'24 ô ruộng nối liền ruộng cũ, mê cung bắp có rương báu, nhà kính hoa, ao nuôi vịt'},
  E:{n:'Vườn cây ăn trái',x1:22,x2:46,z1:-10,z2:14,req:3,c:100,d:'6 cây xoài, cam, táo. Lắc cây để hái trái'},
  G:{n:'Đồng cỏ nuôi bò',x1:-52,x2:-28,z1:-40,z2:14,req:4,c:120,d:'2 con bò cho sữa, có cối xay gió'}
};
const ZK=['C','B','F','D','E','G'];
const DANCEN=12;   // 1-10 điệu nhảy, 11 ngồi xích đu, 12 ngồi ghế
// đồ trang trí ngoài trời: mua bằng quỹ chung, đặt sẵn chỗ đẹp. sit: có thể ngồi (E)
const DECO=[
  {k:'lamps',n:'Đèn đường dọc lối đi',c:40,d:'5 cột đèn sáng ấm khi trời tối.'},
  {k:'bench',n:'Ghế gỗ công viên',c:30,d:'Nhấn E để ngồi nghỉ, hồi sức nhanh gấp 5.',sit:12},
  {k:'swing',n:'Xích đu đôi có mái che',c:45,d:'Góc vườn xích đu cho 2 người ở góc Tây Nam sân nhà. Nhấn E để ngồi đu đưa, hồi sức nhanh gấp 5.',sit:11},
  {k:'picnic',n:'Bàn picnic có dù',c:40,d:'Bàn ăn ngoài trời, nhấn E để ngồi.',sit:12},
  {k:'campfire',n:'Lửa trại',c:50,d:'Lửa bập bùng, sáng về đêm. Nhấn E ngồi sưởi, hồi sức nhanh gấp 5.',sit:12},
  {k:'tramp',n:'Bạt nhún lò xo',c:55,d:'Bước lên là bật tung lên trời, còn lộn nhào!'},
  {k:'hive',n:'Tổ ong mật',c:60,d:'Ong làm mật ong 🍯 (bán 15 xu/hũ). Click vào tổ để lấy mật.'},
  {k:'fountain',n:'Đài phun nước',c:70,d:'Nước phun lấp lánh giữa sân.'},
  {k:'arch',n:'Cổng hoa hồng',c:35,d:'Vòm hoa hồng bắc ngang lối vào.'},
  {k:'gnome',n:'Chú lùn giữ vườn',c:20,d:'Chú lùn mũ đỏ đứng canh vườn.'},
  {k:'mailbox',n:'Hộp thư đỏ',c:15,d:'Hộp thư xinh ở cổng, thỉnh thoảng có thư bất ngờ kèm xu thưởng!'},
  {k:'cat',n:'Mèo mướp',c:45,d:'Mèo con lang thang ngủ nắng. Click để vuốt ve.'}
];
const DECOP={lamps:[[-11,7.6],[-7.8,7.6],[-2.2,7.6],[4.5,7.6],[1.3,12.6]],bench:[-6,12.6,0],swing:[-10,11.8,0],picnic:[-3.3,10.4,0],campfire:[5.3,11.8,0],tramp:[6.3,2.8,0],hive:[-11.2,9,0],fountain:[3,9.9,0],arch:[0,12.4,0],gnome:[-1.6,8.6,0],mailbox:[1.4,13.5,0],cat:[2,4,0]};
// hàng rào/tường bao quanh từng khu (chừa cổng) - đổi thành hộp va chạm mỏng
function segBoxes(segs,t=.18){return segs.map(([x1,z1,x2,z2])=>({x1:Math.min(x1,x2)-t,x2:Math.max(x1,x2)+t,z1:Math.min(z1,z2)-t,z2:Math.max(z1,z2)+t}))}
const SITS={sakura:Array.from({length:8},(_,i)=>{const a=i/8*Math.PI*2;return[Math.cos(a)*2.05,78+Math.sin(a)*2.05,Math.atan2(-Math.cos(a),-Math.sin(a))]}),bench:[[-6.5,12.6,0],[-5.5,12.6,0]],swing:[[-10.42,11.75,0],[-9.58,11.75,0]],picnic:[[-3.75,9.6,Math.PI],[-2.85,9.6,Math.PI],[-3.75,11.2,0],[-2.85,11.2,0]],campfire:[[5.3,10.6,Math.PI],[6.5,11.8,Math.PI/2],[4.1,11.8,-Math.PI/2],[5.3,13.0,0]]};
function decoCirc(up){const L=[{x:-124,z:50,r:1.6},{x:-108,z:62,r:.6},{x:-82,z:80,r:.1},{x:CHEST.x,z:CHEST.z,r:.55},{x:FERRIS.x-2.4,z:FERRIS.z,r:.4},{x:FERRIS.x+2.4,z:FERRIS.z,r:.4},{x:MFOUNT.x,z:MFOUNT.z,r:1.45},{x:SAKURA.x,z:SAKURA.z,r:1.45},{x:CAROUSEL.x,z:CAROUSEL.z,r:.45},{x:FUN.che.x,z:FUN.che.z,r:.9},{x:FUN.balloon.x-.9,z:FUN.balloon.z,r:.3}];if(up.D)L.push({x:WTOWER.x,z:WTOWER.z,r:1.3},{x:DOVE.x,z:DOVE.z,r:.3});if(up.god)L.push({x:-3.2,z:3.4,r:.5});if(up.fountain)L.push({x:3,z:9.9,r:1.35});if(up.campfire)L.push({x:5.3,z:11.8,r:.6});if(up.hive)L.push({x:-11.2,z:9,r:.45});if(up.lamps)for(const[x,z]of DECOP.lamps)L.push({x,z,r:.15});if(up.arch)L.push({x:-1.15,z:12.4,r:.15},{x:1.15,z:12.4,r:.15});if(up.mailbox)L.push({x:1.4,z:13.5,r:.2});if(up.gnome)L.push({x:-1.6,z:8.6,r:.25});return L}
function decoBoxes(up){const B=[...FENCEB,...doorBoxes(up),{x1:GARAGE.x1+.4,x2:GARAGE.x2-.4,z1:GARAGE.z2-.6,z2:GARAGE.z2-.3},{x1:GARAGE.x1+.4,x2:GARAGE.x1+.7,z1:GARAGE.z1+1,z2:GARAGE.z2-.3},{x1:GARAGE.x2-.7,x2:GARAGE.x2-.4,z1:GARAGE.z1+1,z2:GARAGE.z2-.3},{x1:GCOUNT.x-1.6,x2:GCOUNT.x+1.6,z1:GCOUNT.z+.9,z2:GCOUNT.z+1.6},...Object.values(GAMEB).map(b=>({x1:b.x-1.3,x2:b.x+1.3,z1:b.z+1,z2:b.z+2})),{x1:-95,x2:-89,z1:85.5,z2:90.5},{x1:-104.5,x2:-95.5,z1:48.2,z2:51.8}];if(up.D)B.push(...MAZEW,GHOUSE,{x1:TRACTOR.x-1.1,x2:TRACTOR.x+1.1,z1:TRACTOR.z-1.6,z2:TRACTOR.z+1.6});for(const k in STALL){const s=STALL[k];B.push({x1:s.x-1.6,x2:s.x+1.6,z1:s.z-2.2,z2:s.z+2.2})}for(const k of['wheel','toss']){const s=FUN[k];B.push({x1:s.x-1.8,x2:s.x+1.8,z1:s.z+.2-1,z2:s.z+.2+1.4})}for(const h of CITYH)B.push({x1:h.x-3,x2:h.x+3,z1:h.z-2.5,z2:h.z+2.5});B.push({x1:GAS.x-1.5,x2:GAS.x+1.5,z1:GAS.z-4.6,z2:GAS.z-2.2});if(up.bench)B.push({x1:-7,x2:-5,z1:12.9,z2:13.2});if(up.swing)B.push({x1:-11.2,x2:-11,z1:11.6,z2:12},{x1:-9,x2:-8.8,z1:11.6,z2:12});if(up.picnic)B.push({x1:-4.1,x2:-2.5,z1:10.1,z2:10.7});return B}
const PAINTS=[['Trắng sữa','#f4efe4'],['Kem vàng','#f2d98a'],['Vàng chanh','#e8dc5a'],['Cam đất','#d9823b'],['Đỏ gạch','#b5503a'],['Hồng phấn','#f4b6c8'],['Tím oải hương','#b49ad8'],['Xanh bạc hà','#9ed9c0'],['Xanh lá','#6fae58'],['Xanh da trời','#8cc4ea'],['Xanh dương','#3f6fb5'],['Nâu gỗ','#8a5a32'],['Xám đá','#8d939a'],['Đen than','#3a3a3e']];
const PAINTC=20;
const SUP=[{k:'pest1',n:'Chai thuốc trừ sâu 🧪',c:5,d:'Nạp cho Máy phun thuốc: mỗi lần phun tốn 1 chai.',pest:1},{k:'pest5',n:'Thùng 5 chai thuốc trừ sâu',c:20,d:'Rẻ hơn mua lẻ.',pest:5},{k:'fertf',n:'Phân bón thần kỳ ✨',c:25,d:'Rắc lên ô đang lớn: cây lớn ngay 1 giai đoạn.',fert:1}];
const GARAGE={x1:6,x2:20,z1:34.5,z2:47},GCOUNT={x:13,z:43.2};
const VPARK={x1:21.5,x2:33.5,z1:35.5,z2:47};const VSLOTS=[];for(let r=0;r<2;r++)for(let c=0;c<5;c++)VSLOTS.push([VPARK.x1+1.2+c*2.4,r?44.2:38.4,r?Math.PI:0]);
function freeSlot(){const used=[];for(const q of Object.values(G.P))for(const k in (q.vp||{}))used.push(q.vp[k]);for(const s of VSLOTS)if(!used.some(u=>dist(u[0],u[1],s[0],s[1])<1.2))return s.slice();return[VPARK.x2+1.5,VPARK.z1+Math.random()*10,0]}
function vpStr(p){const o=[];for(const k in (p.vp||{})){const a=p.vp[k];o.push(k+':'+a[0].toFixed(1)+':'+a[1].toFixed(1)+':'+a[2].toFixed(2))}return o.join(';')}
let FENCEB=[];
const PIGPEN={x1:-27,x2:-19,z1:-9,z2:-1.5},PIGTR={x:-19.8,z:-2.6},SHEEPF={x1:-27,x2:-14,z1:1.5,z2:13};
const DOVE={x:9.5,z:-12.5},GHOUSE={x1:-24.5,x2:-17.5,z1:-18.5,z2:-13.5},WTOWER={x:18,z:-36},TRACTOR={x:-9,z:-28};
// mê cung bắp: lưới 7x7 ô, mỗi ô 2m, sinh bằng số ngẫu nhiên cố định để mọi máy giống nhau
const MZ={x:-27,z:-39,n:7,c:2};
const MAZEW=(()=>{let sd=1337;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;const n=MZ.n,vis=Array(n*n).fill(0),E=new Set();
  const st=[[3,6]];vis[6*n+3]=1;while(st.length){const[cx,cz]=st[st.length-1];const nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dz])=>[cx+dx,cz+dz]).filter(([x,z])=>x>=0&&z>=0&&x<n&&z<n&&!vis[z*n+x]);
    if(!nb.length){st.pop();continue}const[nx,nz]=nb[Math.floor(rnd()*nb.length)];vis[nz*n+nx]=1;E.add(Math.min(cx,nx)+','+Math.min(cz,nz)+','+(cx!==nx?'h':'v'));st.push([nx,nz])}
  const W=[],c=MZ.c,t=.45;
  for(let z=0;z<=n;z++)for(let x=0;x<n;x++){const open=z===n?x===3:z===0?false:E.has(x+','+(z-1)+',v');if(!open)W.push({x1:MZ.x+x*c-t/2,x2:MZ.x+(x+1)*c+t/2,z1:MZ.z+z*c-t/2,z2:MZ.z+z*c+t/2})}
  for(let x=0;x<=n;x++)for(let z=0;z<n;z++){const open=x===0||x===n?false:E.has((x-1)+','+z+',h');if(!open)W.push({x1:MZ.x+x*c-t/2,x2:MZ.x+x*c+t/2,z1:MZ.z+z*c-t/2,z2:MZ.z+(z+1)*c+t/2})}
  return W})();
const MAZECH={x:MZ.x+3.5*MZ.c,z:MZ.z+3.5*MZ.c};
// Chợ Làng: đi bộ theo con đường từ cổng phía Nam
const ROAD={x1:-2.6,x2:2.6,z1:12,z2:60},MKT={x1:-30,x2:30,z1:58,z2:100};
const STALL={
  sell:{x:-14,z:66,f:1,n:'Sạp thu mua nông sản',v:'Chú Năm'},gro:{x:-14,z:74,f:1,n:'Tiệm tạp hóa',v:'Cô Tư'},trade:{x:-14,z:82,f:1,n:'Sạp đổi đồ',v:'Ông Ba'},lux:{x:-14,z:90,f:1,n:'Tiệm đồ quý',v:'Bà Sáu'},
  fish:{x:14,z:66,f:-1,n:'Sạp cá Dì Bảy',v:'Dì Bảy'},flower:{x:14,z:74,f:-1,n:'Sạp hoa Chị Hai',v:'Chị Hai'},bakery:{x:14,z:82,f:-1,n:'Tiệm bánh Bà Tư',v:'Bà Tư'},smith:{x:14,z:90,f:-1,n:'Lò rèn Chú Sáu',v:'Chú Sáu'},
  veg:{x:-25,z:68,f:1,n:'Vựa rau củ',v:'Anh Tư'},fruit:{x:-25,z:78,f:1,n:'Sạp trái cây',v:'Cô Ba'},drink:{x:-25,z:88,f:1,n:'Quán nước Cô Út',v:'Cô Út'},
  dairy:{x:25,z:68,f:-1,n:'Sạp sữa & trứng',v:'Cô Năm'},wool:{x:25,z:78,f:-1,n:'Sạp len, nấm & mật',v:'Chú Bảy'},
  liv:{x:46,z:85,f:-1,n:'Lái buôn gia súc',v:'Ông Bảy'}};
// sạp chuyên thu mua: mua đúng loại hàng với giá cao hơn
const SELLX={veg:{m:1.25,d:'Mua mọi loại rau củ quả trồng ngoài ruộng',its:()=>CROPS.map((c,i)=>i)},fruit:{m:1.5,d:'Mua xoài, cam, táo',its:()=>[FRUIT0,FRUIT0+1,FRUIT0+2]},
  dairy:{m:1.5,d:'Mua sữa bò, trứng gà, trứng vịt',its:()=>[MILKI,EGGI,DEGGI]},wool:{m:1.4,d:'Mua lông cừu, nấm truffle, mật ong',its:()=>[WOOLI,TRUFI,HONEYI]}};
const BAKE=[{k:'bao',n:'Bánh bao nóng 🥟',c:5,d:'Ăn (phím G) hồi 25 sức lực.'},{k:'xeo',n:'Bánh xèo giòn 🥞',c:11,d:'Ăn hồi 50 sức lực.'},{k:'bread',n:'Bánh mì 🍞',c:8,d:'Ăn hồi 40 sức lực.'}];
const VEH=[null,{k:'bike',n:'Xe đạp',e:'🚲',c:40,sp:1.75,d:'Nhanh gấp 1,75 lần đi bộ. Chạy được mọi nơi, không tốn xăng.'},
  {k:'moto',n:'Xe máy',e:'🛵',c:150,sp:3,d:'Nhanh gấp 3 lần nhưng CHỈ chạy nhanh trên đường (đường đất, đường nhựa, phố). Tốn xăng: đổ xăng ở cây xăng ngoài phố.'},
  {k:'tractor',n:'Máy cày',e:'🚜',c:120,sp:1.5,d:'Nhanh gấp 1,5 lần, chạy được cả ruộng đồng. Có thùng xe: giỏ chứa thêm 15 món khi đang lái. Vào chợ và phố thì chạy chậm.'}];
const LIVP={pig:{n:'heo',e:'🐷',b:45,s:25,need:'B'},sheep:{n:'cừu',e:'🐑',b:50,s:30,need:'B'},cow:{n:'bò sữa',e:'🐄',b:70,s:45,need:'G'},chick:{n:'gà mái',e:'🐔',b:15,s:8,need:'C'}};
const LIVT=[{k:'c2p',n:'Đổi 4 gà lấy 1 heo',give:['chick',4],get:'pig'},{k:'p2c',n:'Đổi 2 heo lấy 1 bò',give:['pig',2],get:'cow'},{k:'s2c',n:'Đổi 2 cừu lấy 1 bò',give:['sheep',2],get:'cow'},{k:'p2s',n:'Đổi 1 heo lấy 1 cừu',give:['pig',1],get:'sheep'}];
// góc vui chơi ở chợ
const FUN={wheel:{x:-60,z:55,r:3},toss:{x:-80,z:55,r:3},che:{x:-63.5,z:48.5,r:2.1},balloon:{x:-76.5,z:48.5,r:2.1}};
const CAROUSEL={x:-70,z:65,r:3.4},SAKURA={x:0,z:78},MFOUNT={x:0,z:64.5};
// Chợ gia súc (phía Đông chợ) và Phố thị (phía Nam chợ)
const LIV={x1:34,x2:68,z1:62,z2:96},LIVC={x1:29,x2:35,z1:85,z2:93};
const LIVPEN={pig:{x1:36,x2:45,z1:64,z2:73},sheep:{x1:47,x2:56,z1:64,z2:73},cow:{x1:58,x2:67,z1:64,z2:76},chick:{x1:53,x2:66,z1:84,z2:94}};
// Ngã tư phía Nam cổng nông trại: đi thẳng xuống Chợ Làng, rẽ Đông tới Phố thị, rẽ Tây tới Khu vui chơi
const CX=122,CZ=-72;   // Phố thị được dời sang phía Đông
const CITY={x1:CX-46,x2:CX+46,z1:112+CZ,z2:196+CZ};
const FP={x1:-132,x2:-44,z1:44,z2:94},FPX=-70;   // Khu vui chơi riêng ở phía Tây
const JUNC={x:0,z:32};
const ROADS=[{x1:-2.6,x2:CX+3,z1:29.5,z2:34.5},{x1:CX-3,x2:CX+3,z1:29.5,z2:CITY.z1+2},{x1:FPX-2.6,x2:2.6,z1:29.5,z2:34.5},{x1:FPX-2.6,x2:FPX+2.6,z1:29.5,z2:FP.z1+2}];
const CHEST={x:1.8,z:3.2},CHESTCAP=80;
// Đi tự do khắp nơi; chỉ hàng rào, tường và khu đất chưa mở mới chặn
const WORLD={x1:FP.x1-14,x2:CITY.x2+14,z1:-58,z2:Math.max(100,CITY.z2)+14};
// các trò chơi mới trong khu vui chơi: điểm đứng để nhấn E
const RIDEA={coaster:{x:-102,z:79,n:'Tàu lượn siêu tốc'},chairs:{x:-108,z:55.5,n:'Đu quay dây văng'},drop:{x:-124,z:53.2,n:'Tháp rơi tự do'},pirate:{x:-100,z:45.8,n:'Thuyền hải tặc'},
  cups:{x:-56,z:84,n:'Tách trà xoay'},bumper:{x:-56,z:58.5,n:'Xe điện đụng'},train:{x:-66,z:47.6,n:'Tàu hỏa mini'},slide:{x:-128,z:64.4,n:'Cầu trượt khổng lồ'},haunt:{x:-92,z:83.2,n:'Nhà ma'}};
const GAMEB={mole:{x:-86,z:49,c:5,n:'Đập chuột'},darts:{x:-91.5,z:49,c:5,n:'Phi tiêu bóng bay'},duck:{x:-50,z:49,c:3,n:'Câu vịt may mắn'}};
const FERRIS={x:-82,z:80,r:7,h:8.6},BOUNCE={x1:-60,x2:-54,z1:76,z2:82};
const STREETS=[{n:'Đường Hoa Mai',z:124+CZ},{n:'Đường Hoa Sen',z:150+CZ},{n:'Đường Hoa Đào',z:176+CZ}];
const GAS={x:CX+18,z:CITY.z1+4.6};   // cây xăng nằm trong lô đất, không lấn ra đường
// nhà trong phố: mỗi nhà có số, quay mặt ra đường
const CITYH=(()=>{const H=[];let n=1;const rows=[[131.5,0],[142.5,1],[157.5,1],[168.5,2],[183.5,2]];
  const cols=[[-12,'#f2d98a'],[-20,'#9ed9c0'],[-36,'#f4b6c8'],[12,'#8cc4ea'],[20,'#f2efe4'],[36,'#d9b38a']];
  for(const[z,si]of rows)for(const[x,c]of cols){const st=STREETS[si];H.push({n:n++,x:x+CX,z:z+CZ,st:st.n,c})}
  for(const h of H){const sz=STREETS.find(s=>s.n===h.st).z;h.door={x:h.x,z:h.z+Math.sign(sz-h.z)*3.4}}
  return H})();
const WHEELP=[{n:'10 xu',w:24},{n:'30 xu',w:12},{n:'3 phân bón thần kỳ',w:14},{n:'Túi hạt giống bí ẩn',w:12},{n:'2 bánh mì',w:14},{n:'100 xu',w:4},{n:'Chúc may mắn lần sau',w:20}];
const FLOWERD=[{k:'fpots',n:'Chậu hoa trước hiên',c:35,d:'Hàng chậu hoa nhiều màu dọc hiên nhà.'},{k:'tulip',n:'Luống tulip quanh giếng',c:50,d:'Vòng hoa tulip đỏ, vàng, hồng bao quanh giếng nước.'},{k:'bougain',n:'Giàn hoa giấy trên cổng',c:65,d:'Hoa giấy hồng rực phủ kín cổng chào nông trại.'}];
const stallFront=k=>({x:STALL[k].x+STALL[k].f*2.4,z:STALL[k].z});
const GRO=[{k:'fert',n:'Phân bón thần kỳ ✨',c:20,d:'Rắc lên ô đang lớn: cây lớn ngay 1 giai đoạn. Cầm trên thanh đồ rồi click vào ô.'},{k:'fert3',n:'Bao 3 phân bón thần kỳ ✨✨✨',c:50,d:'Rẻ hơn mua lẻ.'},
  {k:'bread',n:'Bánh mì 🍞',c:8,d:'Ăn (phím G) hồi 40 sức lực. Bỏ vào giỏ của bạn.'},{k:'myst',n:'Túi hạt giống bí ẩn 🎁',c:45,d:'5 hạt một loại cây ngẫu nhiên, có thể là loại chưa mở khóa!'}];
const TRADES=[{k:'scarf',n:'Đan khăn len',in:{wool:4},out:'scarf',d:'4 lông cừu → 1 khăn len (bán 70 xu)'},
  {k:'cake',n:'Làm bánh kem',in:{milk:3,egg:3},out:'cake',d:'3 sữa + 3 trứng → 1 bánh kem (bán 85 xu, ăn hồi 60 sức)'},
  {k:'cider',n:'Ủ rượu táo mật ong',in:{honey:2,apple:3},out:'cider',d:'2 mật ong + 3 táo → 1 chai (bán 95 xu)'},
  {k:'fishfert',n:'Ủ phân bón cá',in:{ro:4},fert:3,d:'4 cá rô → 3 phân bón thần kỳ'},
  {k:'duckfert',n:'Đổi trứng vịt lấy phân bón',in:{degg:4},fert:2,d:'4 trứng vịt → 2 phân bón thần kỳ'},
  {k:'trufseed',n:'Đổi nấm lấy hạt quý',in:{truffle:2},seeds:1,d:'2 nấm truffle → túi hạt giống bí ẩn'}];
const LUX=[{k:'god',n:'Tượng thần tài vàng',c:250,d:'Đặt trước nhà. Mọi lần bán hàng ở chợ được thêm 10% xu.'},{k:'vase',n:'Bình gốm Bát Tràng',c:110,d:'Cặp bình gốm men lam đặt hai bên cửa nhà.'},{k:'hlant',n:'Dây đèn lồng Hội An',c:90,d:'Dây đèn lồng nhiều màu giăng trước sân, sáng lung linh về đêm.'}];
const ITK=k=>{let i=CROPS.findIndex(c=>c.k===k);if(i<0)i=NC+EXTRA.findIndex(x=>x.k===k);return i};
const LAKE={x:34,z:-26,r:8},BARN={x:-46,z:7};
const OTREES=[[27,-5,0],[33,-5,1],[39,-5,2],[27,4,1],[33,4,2],[39,4,0]];   // cây ăn trái: x, z, loại
const WELL={x:-9,z:1.5},SHIPBOX={x:0,z:6.5},SHOP={x:-5,z:6.5},TROUGH={x:16,z:2.6},BOARD={x:2.2,z:6.8},POND={x:13,z:-18,r:3.2};
const PEN={x1:11,x2:19,z1:1,z2:8};
// Cửa chuồng: đóng thì chặn đường, nhấn E để mở/đóng (trạng thái chung cho cả đội, lưu trong G.up 'doN')
const DOORS=[{x:14,z:1,ax:'x',w:1.2,n:'chuồng gà'},{x:-23,z:-1.5,ax:'x',w:2.2,n:'chuồng heo'},{x:-14,z:6.5,ax:'z',w:2.4,n:'bãi cừu (cửa Đông)'},{x:-27,z:6.5,ax:'z',w:2.4,n:'bãi cừu (cửa Tây)'},
  ...Object.entries(LIVPEN).map(([k,P])=>({x:(P.x1+P.x2)/2,z:P.z2,ax:'x',w:2,n:'chuồng '+{pig:'heo',sheep:'cừu',cow:'bò',chick:'gà'}[k]+' (chợ gia súc)'}))];
function doorBoxes(up){return DOORS.filter((d,i)=>!up['do'+i]).map(d=>d.ax==='x'?{x1:d.x-d.w/2,x2:d.x+d.w/2,z1:d.z-.15,z2:d.z+.15}:{x1:d.x-.15,x2:d.x+.15,z1:d.z-d.w/2,z2:d.z+d.w/2})}
// Công viên thú cưng (phía Đông nông trại, đi từ đường lớn lên phía Bắc)
const PETP={x1:54,x2:82,z1:-30,z2:8},PHOUSE={x:61,z:-2},PBOWL={x:68,z:-11},PTOI={x1:70.5,x2:75.5,z1:-23.5,z2:-18.5};
const PETS=[null,{n:'Corgi Bơ',e:'🐕',c:60},{n:'Chó Mực',e:'🐕',c:40},{n:'Poodle Bông',e:'🐩',c:70},{n:'Mèo Mướp',e:'🐈',c:35},{n:'Mèo Mun',e:'🐈',c:35},{n:'Thỏ Bông',e:'🐇',c:25}];
// Quầy thú cưng trong Chợ gia súc (mua bé), quầy bán vé khu vui chơi
const PETSHOP={x:41,z:92},TIXB={x:-76.5,z:40.2};
const TIX=[{k:'one',n:'Vé lẻ 🎟️',c:3,t:1,d:'Chơi 1 lượt bất kỳ trò nào.'},{k:'five',n:'Combo 5 vé 🎟️×5',c:12,t:5,d:'Rẻ hơn mua lẻ 3 xu.'},{k:'twelve',n:'Combo 12 vé 🎟️×12',c:25,t:12,d:'Cho người chơi nhiều.'},{k:'day',n:'Vé trọn ngày 🌟',c:35,day:1,d:'Chơi không giới hạn mọi trò tới hết ngày hôm nay trong game.'}];
const RIDEK=['ferris','carousel','bounce'];
const DRINK=[{k:'tra',n:'Trà đá 🧊',c:2,en:12,d:'Mát lạnh, hồi 12 sức lực.'},{k:'mia',n:'Nước mía 🥤',c:4,en:25,d:'Ngọt thanh, hồi 25 sức lực.'},{k:'cafe',n:'Cà phê sữa đá ☕',c:8,en:15,b:40,d:'Hồi 15 sức lực và chạy nhanh trong 40 giây.'},{k:'sinhto',n:'Sinh tố bơ 🥑',c:10,en:45,d:'Béo ngậy, hồi 45 sức lực.'},{k:'dua',n:'Nước dừa tươi 🥥',c:6,en:30,d:'Giải khát, hồi 30 sức lực.'}];
// Nhà có 3 cấp, mỗi cấp to hơn và có thêm nội thất để mua. Cửa luôn ở tường phía nam (x = -7).
const HOUSES={1:{x1:-10.5,x2:-3.5,z1:-8.5,z2:-3.5,h:3},2:{x1:-11.5,x2:-2,z1:-9.5,z2:-3.5,h:3.2},3:{x1:-11.8,x2:-1.2,z1:-9.8,z2:-2.2,h:3.6}};
const HREQ={2:2,3:4};   // số đơn hàng cần xong để được nâng cấp lên cấp này
const HSTY=[
  {k:'H2tranh',lv:2,n:'Nhà tranh mái lá',c:90,wall:'bamboo',roof:'thatch',wc:'#e6c98a',rc:'#c9a24a',d:'Mái lá dốc đứng phủ thấp có tua rủ, cột tre, lu nước, bắp phơi trước cửa. Rẻ nhất.'},
  {k:'H2go',lv:2,n:'Nhà gỗ ấm cúng',c:120,wall:'wood',roof:'tile',wc:'#a8794e',rc:'#b5543a',d:'Nhà gỗ khúc chồng góc, cửa chớp xanh, hiên lan can có ghế, ống khói đá bốc khói.'},
  {k:'H2gach',lv:2,n:'Nhà gạch đỏ',c:160,wall:'brick',roof:'tileDark',wc:'#a5523a',rc:'#5a4a44',d:'Nhà gạch 2 tầng: có lầu, ban công trên cửa, vòm cửa trắng, ống khói gạch.'},
  {k:'H3go',lv:3,n:'Nhà gỗ thông có hiên',c:240,wall:'woodDark',roof:'tileGreen',wc:'#7a5a40',rc:'#4f6e4a',d:'Kiểu chalet: mái dốc lớn lộ khung gỗ, cửa sổ tam giác, ban công gác xép, chân tường đá.'},
  {k:'H3gach',lv:3,n:'Nhà gạch cổ rộng rãi',c:280,wall:'brick',roof:'tile',wc:'#a5523a',rc:'#b5543a',d:'Nhà cổ: mái ngói 2 tầng đầu đao cong, rồng chầu mặt nguyệt, cột son, đèn lồng đỏ, câu đối.'},
  {k:'H3bt',lv:3,n:'Biệt thự vườn trắng',c:340,wall:'plaster',roof:'tileBlue',wc:'#f3efe6',rc:'#4a6fa5',d:'Biệt thự 2 tầng: mái chóp, tháp tròn có cờ, sảnh 4 cột kiểu cổ điển, cửa sổ vòm.'}
];
function houseLv(up){let lv=1;for(const k in up){if(k.startsWith('H3'))return 3;if(k.startsWith('H2'))lv=2}return lv}
function houseStyle(up){const lv=houseLv(up);return lv===1?null:HSTY.find(s=>s.lv===lv&&up[s.k])}
function houseRect(up){return HOUSES[houseLv(up)]}
function houseBoxes(up){const h=houseRect(up),t=.2;return[{x1:h.x1,x2:h.x2,z1:h.z1,z2:h.z1+t},{x1:h.x1,x2:h.x1+t,z1:h.z1,z2:h.z2},{x1:h.x2-t,x2:h.x2,z1:h.z1,z2:h.z2},{x1:h.x1,x2:-7.7,z1:h.z2-t,z2:h.z2},{x1:-6.3,x2:h.x2,z1:h.z2-t,z2:h.z2},...housePosts(up).map(([x,z])=>({x1:x-.2,x2:x+.2,z1:z-.2,z2:z+.2}))]}
// cột hiên của từng kiểu nhà (để không đi xuyên qua)
function housePosts(up){const st=houseStyle(up),h=houseRect(up);if(!st)return[];const z2=h.z2;
  return({H2tranh:[[h.x1-.3,z2+1],[-8.4,z2+1],[-5.6,z2+1],[h.x2+.3,z2+1]],H2go:[[-9.5,z2+1.65],[-4.5,z2+1.65]],H3go:[[-9.2,z2+1.7],[-4.8,z2+1.7]],H3gach:[[h.x1+.2,z2+1.8],[-9.2,z2+1.8],[-4.8,z2+1.8],[h.x2-.2,z2+1.8]],H3bt:[[-9.4,z2+1.8],[-8.1,z2+1.8],[-5.9,z2+1.8],[-4.6,z2+1.8]]})[st.k]||[]}
function furnBox(f,lv){const p=f.P[lv];if(!p||f.nobox)return null;const sw=Math.abs(Math.sin(p[2]))>.5,w=sw?f.d:f.w,d=sw?f.w:f.d;return{x1:p[0]-w/2,x2:p[0]+w/2,z1:p[1]-d/2,z2:p[1]+d/2}}
function bedPos(up){const p=FURN[0].P[houseLv(up)];return{x:p[0],z:p[1]}}
const BOXES=[
  {x1:15.9,x2:18.5,z1:5.4,z2:7.8},                  // chuồng gà
  {x1:-6.3,x2:-3.7,z1:5.9,z2:7.1},                  // quầy cửa hàng
  {x1:-.55,x2:.55,z1:5.95,z2:7.05},                 // thùng giao hàng
  {x1:15.1,x2:16.9,z1:2.35,z2:2.85},                // máng ăn
  {x1:11,x2:13.4,z1:.9,z2:1.1},{x1:14.6,x2:19,z1:.9,z2:1.1},{x1:11,x2:19,z1:7.9,z2:8.1},{x1:10.9,x2:11.1,z1:1,z2:8},{x1:18.9,x2:19.1,z1:1,z2:8} // rào chuồng gà, cổng phía bắc
];
const CIRC=[{x:WELL.x,z:WELL.z,r:1.05},{x:BOARD.x,z:BOARD.z,r:.25},{x:POND.x,z:POND.z,r:POND.r},{x:LAKE.x,z:LAKE.z,r:LAKE.r},...OTREES.map(([x,z])=>({x,z,r:.45})),{x:-33,z:-15,r:1.8}];
BOXES.push({x1:BARN.x-3,x2:BARN.x+3,z1:BARN.z-2.2,z2:BARN.z+2.2});
// Dụng cụ có độ bền: mỗi lần dùng mất 1, hết thì hỏng (bao thức ăn thì hết thức ăn) và phải mua mới.
const TOOLS=[{k:'hand',n:'Tay không',e:'✋',c:0},{k:'hoe',n:'Cuốc',e:'⛏️',c:15,dur:40},{k:'can',n:'Bình tưới',e:'💧',c:15,dur:80},{k:'sickle',n:'Liềm',e:'🌾',c:15,dur:60},{k:'feed',n:'Bao thức ăn gà',e:'🥣',c:10,dur:15},{k:'rod',n:'Cần câu',e:'🎣',c:20,dur:40},{k:'bucket',n:'Xô vắt sữa',e:'🪣',c:15,dur:40},{k:'shears',n:'Kéo cắt lông',e:'✂️',c:15,dur:40},{k:'sprayer',n:'Máy phun thuốc',e:'🧴',c:35,dur:40},{k:'net',n:'Vợt bắt côn trùng',e:'🥅',c:20,dur:60},{k:'pruner',n:'Kéo tỉa cành',e:'🌿',c:18,dur:40}];
const PI2=Math.PI/2;
const FURN=[
  {k:'bed',n:'Giường ngủ',c:40,lv:1,w:1.7,d:2.2,ds:'Ngủ hồi sức lực. Ban đêm cả đội cùng ngủ thì qua sáng.',P:{1:[-9.4,-7.2,0],2:[-10.4,-8.2,0],3:[-10.7,-8.5,0]}},
  {k:'lamp',n:'Tủ đầu giường & đèn',c:20,lv:1,w:.6,d:.6,ds:'Thắp sáng nhà ban đêm.',P:{1:[-10,-5.6,0],2:[-11,-6.6,0],3:[-11.3,-6.9,0]}},
  {k:'table',n:'Bàn ăn và 2 ghế',c:30,lv:1,w:1.4,d:1.2,P:{1:[-5.2,-6.3,0],2:[-5,-6.6,0],3:[-4,-6.6,0]}},
  {k:'rug',n:'Thảm trải sàn',c:15,lv:1,nobox:1,P:{1:[-7,-4.9,0],2:[-7,-5.6,0],3:[-7,-5.2,0]}},
  {k:'plant',n:'Chậu cây xanh',c:10,lv:1,w:.6,d:.6,P:{1:[-4.1,-4.1,0],2:[-2.7,-4.2,0],3:[-1.9,-2.9,0]}},
  {k:'wardrobe',n:'Tủ quần áo',c:25,lv:2,w:1.2,d:.55,P:{2:[-7.6,-9.0,0],3:[-8.6,-9.3,0]}},
  {k:'stove',n:'Bếp lò',c:35,lv:2,w:.95,d:.65,P:{2:[-3.0,-8.9,0],3:[-2.1,-9.2,0]}},
  {k:'shelf',n:'Kệ sách',c:40,lv:2,w:1.4,d:.4,P:{2:[-5.6,-9.1,0],3:[-6.6,-9.4,0]}},
  {k:'sofa',n:'Ghế sofa',c:60,lv:2,w:2,d:.85,P:{2:[-9.4,-4.3,0],3:[-9.8,-3.0,0]}},
  {k:'fire',n:'Lò sưởi đá',c:70,lv:2,w:1.6,d:.6,ds:'Lửa bập bùng sưởi ấm ban đêm.',P:{2:[-10.95,-5.0,PI2],3:[-11.25,-5.3,PI2]}},
  {k:'paint',n:'Tranh phong cảnh',c:30,lv:2,nobox:1,P:{2:[-4.0,-9.28,0],3:[-4.2,-9.58,0]}},
  {k:'bath',n:'Bồn tắm',c:80,lv:3,w:1.7,d:.8,P:{3:[-1.95,-5.2,PI2]}},
  {k:'aqua',n:'Bể cá cảnh',c:100,lv:3,w:1.2,d:.5,ds:'Có cá vàng bơi tung tăng.',P:{3:[-9.0,-6.0,0]}},
  {k:'gramo',n:'Máy hát đĩa than',c:70,lv:3,w:.6,d:.6,P:{3:[-3.9,-3.0,0]}},
  {k:'chand',n:'Đèn chùm pha lê',c:120,lv:3,nobox:1,ds:'Sáng rực cả căn nhà ban đêm.',P:{3:[-6.5,-6,0]}},
  {k:'piano',n:'Đàn piano',c:150,lv:3,w:1.5,d:.6,P:{3:[-6.4,-7.6,0]}}
];
// Trang phục (mỗi người tự mua cho mình, trả bằng quỹ chung). Món giá 0 là đồ có sẵn.
const COS=[
  {k:'nonla',s:'hat',n:'Nón lá',c:0},{k:'none_h',s:'hat',n:'Không đội mũ',c:0},{k:'straw',s:'hat',n:'Mũ rơm nông dân',c:20},{k:'cap',s:'hat',n:'Mũ lưỡi trai',c:20},
  {k:'beanie',s:'hat',n:'Mũ len có quả bông',c:25},{k:'bow',s:'hat',n:'Nơ hồng xinh',c:15},{k:'flower',s:'hat',n:'Vòng hoa đội đầu',c:30},{k:'bunny',s:'hat',n:'Tai thỏ',c:40},{k:'frog',s:'hat',n:'Mũ chú ếch',c:45},
  {k:'tee',s:'top',n:'Áo thun màu đội',c:0},{k:'overall',s:'top',n:'Quần yếm jean',c:0,g:0},{k:'baba',s:'top',n:'Áo bà ba nâu',c:0},{k:'hoodie',s:'top',n:'Áo khoác có mũ',c:0,g:0},{k:'dress',s:'top',n:'Váy hoa',c:0,g:1},{k:'shirt',s:'top',n:'Sơ mi caro',c:0,g:0},{k:'skirt',s:'top',n:'Áo kiểu + chân váy',c:0,g:1},{k:'aodai',s:'top',n:'Áo dài',c:0,g:1},{k:'yem',s:'top',n:'Yếm váy jean',c:0,g:1},{k:'cardi',s:'top',n:'Áo len + váy xếp ly',c:0,g:1},
  {k:'none_a',s:'acc',n:'Không phụ kiện',c:0},{k:'glasses',s:'acc',n:'Kính tròn',c:15},{k:'scarf',s:'acc',n:'Khăn quàng đỏ',c:20},{k:'backpack',s:'acc',n:'Ba lô vàng',c:30},{k:'leafpin',s:'acc',n:'Lá xanh cài tóc',c:10}
];
const COSDEF={hat:'nonla',top:'tee',acc:'none_a'};
const HAIRS=['#3a2418','#1d1a1a','#8a5a2b','#d9a441','#b5543a'];
const repairCost=(i,d)=>Math.max(2,Math.ceil(TOOLS[i].c*.6*(1-d/TOOLS[i].dur)));   // sửa rẻ hơn mua mới, càng hỏng nặng càng tốn
const SPN=['Bà Năm bán xôi','Chú Bảy nhà hàng','Cô giáo Mai','Anh shipper Tèo','Bé Na sinh nhật','Ông trưởng thôn','Chị Hai tiệm bánh','Đầu bếp Tư Mập'];
const UPG=[{k:'pig',n:'Mua thêm 2 con heo (đào nấm truffle)',c:50,need:'B'},{k:'sheep',n:'Mua thêm 2 con cừu (cho lông len)',c:55,need:'B'},{k:'duck',n:'Đàn vịt 3 con ở ao (đẻ trứng vịt)',c:45,need:'D'},{k:'pigeon',n:'Chuồng bồ câu đưa tin: chim tha hạt giống về tặng',c:55,need:'D'},{k:'cow',n:'Mua thêm 2 con bò',c:70,need:'G'},{k:'dog',n:'Chú chó giữ vườn: tự đuổi quạ, chạy theo bạn',c:60},{k:'chick',n:'Mua thêm 2 con gà',c:40,need:'C'},{k:'scare',n:'Dựng bù nhìn: quạ ít tới hơn',c:50},{k:'bigcan',n:'Bình tưới lớn cho cả đội (24 lần tưới)',c:35}];
const PLOTS=[];
for(let r=0;r<4;r++)for(let c=0;c<3;c++)PLOTS.push({x:.2+c*2.3,z:-8.3+r*2.3,zone:'A'});
for(let r=0;r<4;r++)for(let c=0;c<6;c++)PLOTS.push({x:-6.7+c*2.3,z:-12.6-r*2.3,zone:'D'});   // ruộng sau nhà nối liền ruộng trước
// 16 loại cây. tier = mở khóa sau khi xong bao nhiêu đơn hàng. kind/shape = kiểu dáng để dựng hình 3D.
const CROPS=[
  {k:'carrot',n:'Cà rốt',e:'🥕',T:6,y:1,p:5,sp:4,tier:0,kind:'root',shape:'cone',c:0xff7a1a},
  {k:'lettuce',n:'Xà lách',e:'🥬',T:5,y:1,p:4,sp:3,tier:0,kind:'leafy',c:0x8fd45a},
  {k:'potato',n:'Khoai tây',e:'🥔',T:7,y:2,p:4,sp:5,tier:0,kind:'root',shape:'ball',c:0xb08a5a},
  {k:'onion',n:'Hành tây',e:'🧅',T:7,y:1,p:6,sp:5,tier:1,kind:'root',shape:'ball',c:0xd9b0d0},
  {k:'tomato',n:'Cà chua',e:'🍅',T:9,y:2,p:4,sp:6,tier:1,kind:'bush',shape:'ball',c:0xd8261c},
  {k:'cucumber',n:'Dưa leo',e:'🥒',T:8,y:2,p:4,sp:6,tier:1,kind:'vine',shape:'long',c:0x3f8a2f},
  {k:'chili',n:'Ớt',e:'🌶️',T:9,y:3,p:3,sp:7,tier:2,kind:'bush',shape:'cone',c:0xe0201a},
  {k:'eggplant',n:'Cà tím',e:'🍆',T:10,y:2,p:6,sp:8,tier:2,kind:'bush',shape:'long',c:0x5a2a7a},
  {k:'strawberry',n:'Dâu tây',e:'🍓',T:8,y:3,p:4,sp:9,tier:2,kind:'bush',shape:'cone',c:0xe8283a,low:1},
  {k:'corn',n:'Bắp',e:'🌽',T:11,y:2,p:5,sp:8,tier:3,kind:'stalk',c:0xf7c933},
  {k:'broccoli',n:'Bông cải xanh',e:'🥦',T:10,y:1,p:9,sp:9,tier:3,kind:'leafy',head:1,c:0x2f6a2a},
  {k:'sweetpotato',n:'Khoai lang',e:'🍠',T:10,y:2,p:6,sp:8,tier:3,kind:'root',shape:'long',c:0xa8443a},
  {k:'pepper',n:'Ớt chuông',e:'🫑',T:11,y:2,p:7,sp:10,tier:4,kind:'bush',shape:'big',c:0xf2b632},
  {k:'sunflower',n:'Hướng dương',e:'🌻',T:12,y:1,p:14,sp:10,tier:4,kind:'stalk',flower:1,c:0xffd23f},
  {k:'watermelon',n:'Dưa hấu',e:'🍉',T:15,y:1,p:22,sp:14,tier:4,kind:'vine',shape:'huge',c:0x2f7a2f},
  {k:'pumpkin',n:'Bí ngô',e:'🎃',T:15,y:1,p:18,sp:12,tier:4,kind:'vine',shape:'huge',c:0xf08a1c}
];
const NC=CROPS.length,EGGI=NC,SEEDPACK=5;   // sau 16 loại cây là trứng, trái cây, sữa, cá
const EXTRA=[{k:'egg',n:'Trứng',e:'🥚',p:6},{k:'mango',n:'Xoài',e:'🥭',p:8},{k:'orange',n:'Cam',e:'🍊',p:6},{k:'apple',n:'Táo',e:'🍎',p:7},{k:'milk',n:'Sữa bò',e:'🥛',p:10},
  {k:'ro',n:'Cá rô',e:'🐟',p:6},{k:'chep',n:'Cá chép',e:'🐠',p:10},{k:'tom',n:'Tôm càng',e:'🦐',p:12},{k:'cua',n:'Cua đồng',e:'🦀',p:14},{k:'koi',n:'Cá koi vàng',e:'🎏',p:50},{k:'honey',n:'Mật ong',e:'🍯',p:15},
  {k:'wool',n:'Lông cừu',e:'🧶',p:12},{k:'truffle',n:'Nấm truffle',e:'🍄',p:25},{k:'degg',n:'Trứng vịt',e:'🪺',p:9},{k:'scarf',n:'Khăn len',e:'🧣',p:70},{k:'cake',n:'Bánh kem',e:'🎂',p:85},{k:'cider',n:'Rượu táo mật ong',e:'🍾',p:95},{k:'bread',n:'Bánh mì',e:'🍞',p:4},{k:'bao',n:'Bánh bao',e:'🥟',p:3},{k:'xeo',n:'Bánh xèo',e:'🥞',p:6},{k:'sau',n:'Sâu xanh',e:'🐛',p:2},{k:'butter',n:'Bướm',e:'🦋',p:8},{k:'lady',n:'Bọ rùa',e:'🐞',p:6},{k:'beetle',n:'Bọ hung',e:'🪲',p:12}];
const NI=NC+EXTRA.length,FRUIT0=NC+1,MILKI=NC+4,FISH0=NC+5,HONEYI=NC+10,WOOLI=NC+11,TRUFI=NC+12,DEGGI=NC+13,SCARFI=NC+14,CAKEI=NC+15,CIDERI=NC+16,BREADI=NC+17,BAOI=NC+18,XEOI=NC+19,SAUI=NC+20,BUGI={butter:NC+21,lady:NC+22,beetle:NC+23};
const ITN=[...CROPS.map(c=>c.n),...EXTRA.map(x=>x.n)],ITE=[...CROPS.map(c=>c.e),...EXTRA.map(x=>x.e)],PRICE=[...CROPS.map(c=>c.p),...EXTRA.map(x=>x.p)];
const FOOD=PRICE.map((p,i)=>i===EGGI?12:i===MILKI?15:i===BREADI?40:i===BAOI?25:i===XEOI?50:i===CAKEI?60:Math.min(16,4+Math.round(p*.6)));
const FISHW=[40,28,18,10,4];   // tỉ lệ câu được: rô, chép, tôm, cua, koi   // sức lực hồi khi ăn 1 món
const cropUnlocked=(ty,oi)=>CROPS[ty].tier<=oi;
const ORD=m=>{const q=Array(NI).fill(0);for(const k in m){let i=CROPS.findIndex(c=>c.k===k);if(i<0)i=NC+EXTRA.findIndex(x=>x.k===k);q[i]=m[k]}return q};
const ORDERS=[
  {n:'Đơn đầu tiên của chợ làng',q:ORD({carrot:3,lettuce:2})},
  {n:'Bữa sáng nhà bác Tư',q:ORD({potato:3,carrot:2,egg:3})},
  {n:'Quán canh chua cô Ba',q:ORD({tomato:4,onion:2,cucumber:3})},
  {n:'Tiệm cơm tấm đầu ngõ',q:ORD({chili:3,eggplant:2,strawberry:4,egg:3})},
  {n:'Xe bắp nướng chợ đêm',q:ORD({corn:4,broccoli:2,sweetpotato:3})},
  {n:'Nhà hàng cá sông',q:ORD({ro:3,chep:2,tom:2,lettuce:3})},
  {n:'Quán sinh tố cô Út',q:ORD({mango:3,orange:3,strawberry:3})},
  {n:'Lễ hội trăng rằm',q:ORD({pumpkin:2,watermelon:1,sunflower:3,apple:3})},
  {n:'Tiệm bánh sữa tươi',q:ORD({milk:3,egg:4,strawberry:3})},
  {n:'Tiệc cưới đầu làng',q:ORD({pepper:3,tomato:4,corn:3,egg:5,lettuce:3})},
  {n:'Hội chợ cuối mùa',q:ORD({pumpkin:3,watermelon:2,sunflower:3,eggplant:3,carrot:4,egg:6,milk:3,chep:2,mango:3})}
];
const BAGCAP=20,HOURSEC=20;
const capOf=p=>BAGCAP+(p.bagUp||0)+(p.vh===3?15:0);   // 1 giờ trong game = 20 giây ngoài đời
const dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const sum=a=>a.reduce((x,y)=>x+y,0);
const zoneOpen=(k,up)=>k==='A'||!!(up&&up[k]);
function inBox(x,z,B){return x>=B.x1&&x<=B.x2&&z>=B.z1&&z<=B.z2}
function inZones(x,z,up){if(!(x>=WB.x1&&x<=WB.x2&&z>=WB.z1&&z<=WB.z2))return x>=WORLD.x1&&x<=WORLD.x2&&z>=WORLD.z1&&z<=WORLD.z2;if(inBox(x,z,GARAGE)||inBox(x,z,LIV)||inBox(x,z,LIVC)||inBox(x,z,CITY)||inBox(x,z,FP)||ROADS.some(B=>inBox(x,z,B)))return true;if(x>=ROAD.x1&&x<=ROAD.x2&&z>=ROAD.z1&&z<=ROAD.z2)return true;if(x>=MKT.x1&&x<=MKT.x2&&z>=MKT.z1&&z<=MKT.z2)return true;for(const k in ZONES){const Z=ZONES[k];if(zoneOpen(k,up)&&x>=Z.x1&&x<=Z.x2&&z>=Z.z1&&z<=Z.z2)return true}return false}
function allowed(x,z,up,r=.35){return inZones(x-r,z,up)&&inZones(x+r,z,up)&&inZones(x,z-r,up)&&inZones(x,z+r,up)}
function pushCircle(e,r,ox,oz,or){const dx=e.x-ox,dz=e.z-oz,d=Math.hypot(dx,dz),m=r+or;if(d<m){if(d<.001){e.x+=m;return}e.x=ox+dx/d*m;e.z=oz+dz/d*m}}
function collide(e,r,up){
  const lv=houseLv(up||{}),bx=BOXES.concat(houseBoxes(up||{}),decoBoxes(up||{}),FURN.filter(f=>up&&up[f.k]).map(f=>furnBox(f,lv)).filter(Boolean));
  for(const b of bx){const cx=clamp(e.x,b.x1,b.x2),cz=clamp(e.z,b.z1,b.z2),dx=e.x-cx,dz=e.z-cz,d=Math.hypot(dx,dz);
    if(d<r){if(d>1e-4){e.x=cx+dx/d*r;e.z=cz+dz/d*r}else{const L=e.x-b.x1,Rr=b.x2-e.x,T=e.z-b.z1,B=b.z2-e.z,m=Math.min(L,Rr,T,B);if(m===L)e.x=b.x1-r;else if(m===Rr)e.x=b.x2+r;else if(m===T)e.z=b.z1-r;else e.z=b.z2+r}}}
  for(const c of CIRC)pushCircle(e,r,c.x,c.z,c.r);
  for(const c of decoCirc(up||{}))pushCircle(e,r,c.x,c.z,c.r);
  solidCollide(e,r);
  e.x=clamp(e.x,WORLD.x1+r,WORLD.x2-r);e.z=clamp(e.z,WORLD.z1+r,WORLD.z2-r);
}
function targetPlot(x,z,yaw){const px=x-Math.sin(yaw)*1.0,pz=z-Math.cos(yaw)*1.0;let best=-1,bd=1.3;
  PLOTS.forEach((p,i)=>{const d=Math.max(Math.abs(px-p.x),Math.abs(pz-p.z));if(d<bd){bd=d;best=i}});return best}
function nearWhat(x,z){
  const up=curUp(),H=houseRect(up);if(x>H.x1&&x<H.x2&&z>H.z1&&z<H.z2){if(up.wardrobe){const wp=FURN.find(f=>f.k==='wardrobe').P[houseLv(up)];if(wp&&dist(x,z,wp[0],wp[1])<1.6)return'wardrobe'}const b=bedPos(up);return dist(x,z,b.x,b.z)<2.1?'bed':'house'}
  if(dist(x,z,WELL.x,WELL.z)<2.6)return'well';
  if(dist(x,z,TROUGH.x,TROUGH.z)<1.9)return'trough';
  for(let i=0;i<DOORS.length;i++)if(dist(x,z,DOORS[i].x,DOORS[i].z)<1.5)return'pdoor:'+i;
  if(dist(x,z,TIXB.x+2,TIXB.z)<1.9)return'tixbooth';
  if(dist(x,z,PETSHOP.x,PETSHOP.z-2.8)<2.2)return'petshop';
  if(dist(x,z,(BOUNCE.x1+BOUNCE.x2)/2,BOUNCE.z1-1.1)<1.7)return'bounce';
  if(x>PETP.x1-2&&x<PETP.x2+2&&z>PETP.z1-2&&z<PETP.z2+2){if(dist(x,z,PHOUSE.x,PHOUSE.z+3.8)<2.2)return'pethouse';if(dist(x,z,PBOWL.x,PBOWL.z)<2.4)return'petbowl'}
  if(dist(x,z,SHIPBOX.x,SHIPBOX.z)<2.1)return'ship';
  if(dist(x,z,SHOP.x,SHOP.z)<2.5)return'shop';
  if(up.B&&dist(x,z,PIGTR.x,PIGTR.z)<1.9)return'pigtr';
  if(dist(x,z,CHEST.x,CHEST.z)<1.8)return'chest';
  if(dist(x,z,GCOUNT.x,GCOUNT.z)<2.4)return'garage';
  if(x<FP.x2+2&&z>FP.z1-2){for(const k in GAMEB)if(dist(x,z,GAMEB[k].x,GAMEB[k].z+.2)<2)return k;for(const k in RIDEA)if(dist(x,z,RIDEA[k].x,RIDEA[k].z)<2.2)return'ride:'+k}
  for(const k in FUN)if(dist(x,z,FUN[k].x,FUN[k].z)<FUN[k].r)return k;if(dist(x,z,FERRIS.x,FERRIS.z+1.6)<2.6)return'ferris';
  if(z>MKT.z1-1){for(const k in STALL){const f=stallFront(k);if(dist(x,z,f.x,f.z)<2.3)return k}}
  if(x>CITY.x1-2){if(dist(x,z,GAS.x,GAS.z)<3)return'gas';for(let i=0;i<CITYH.length;i++){const d=CITYH[i].door;if(dist(x,z,d.x,d.z)<1.8)return'door:'+i}}
  if(dist(x,z,CAROUSEL.x,CAROUSEL.z)<CAROUSEL.r+1.2)return'carousel';
  return null;
}
const isNightH=h=>h>=20||h<5.5;

/* ================== TRẠNG THÁI CHUNG ================== */
let peer=null,isHost=false,myId=null,hostId=null,hostConn=null;
const conns={};let meta={};let V=null;
const me={name:'',color:COLORS[0],hair:'#3a2418'};
const PRESETS=[{gfx:0,res:.75,shadow:0,grass:500,far:70,trees:false,sky2k:false,fps:30},{gfx:1,res:1,shadow:1,grass:1600,far:120,trees:true,sky2k:false,fps:30},{gfx:2,res:1.25,shadow:2,grass:3500,far:180,trees:true,sky2k:true,fps:60}];
const SET={music:.6,sfx:.8,sens:1,...PRESETS[1],fov:72,bright:100,showFps:false,hud:'compact',mini:true,view:'tp',camDist:4.2};
try{const sv=JSON.parse(localStorage.getItem('ttbt-set')||'{}');if(sv.res===undefined&&sv.gfx!==undefined)Object.assign(sv,PRESETS[sv.gfx]||PRESETS[1]);if(sv.fps30!==undefined){if(sv.fps===undefined)sv.fps=sv.fps30?30:60;delete sv.fps30}Object.assign(SET,sv)}catch(e){}
function saveSet(){try{localStorage.setItem('ttbt-set',JSON.stringify(SET))}catch(e){}}
const keys={};let actA=0,actE=0,seedSel=0,toolSel=0,aimIdx=-1;
const CAM={yaw:0,pitch:.38};   // góc camera (góc nhìn thứ ba quay quanh nhân vật)
const L={x:0,z:10.5,yaw:0,pitch:-.12,seq:0,init:false,bob:0};
let upStr=null,upObj={};
function curUp(){if(isHost)return G.up;if(!V)return{};if(V.up!==upStr){upStr=V.up;upObj={};(V.up||'').split(',').filter(Boolean).forEach(k=>upObj[k]=1)}return upObj}

/* ================== MÁY CHỦ (CHỦ PHÒNG) ================== */
const G={stage:0,clock:0,coins:0,oi:0,od:Array(NI).fill(0),orders:[],feed:4,up:{},P:{},F:[],K:[],E:[],W:[],eid:1,wid:1,crowT:50,tpSeq:1,hour:6,day:1,weather:'sun',wT:90,rb:0,sp:null,spT:120,dog:null,TR:[],CW:[],PG:[],SH:[],chest:[],cseeds:[],jobs:[],jid:1,jobT:5,pfd:4,pigeonT:120,hive:{n:0,t:0},paint:{w:'',r:'',d:''},mailT:90};
function spawnPos(i){return[-2+i,10.5,0]}
function addChickens(n){for(let i=0;i<n;i++)G.K.push({x:12.5+Math.random()*5,z:4+Math.random()*3,tx:15,tz:5,yaw:0,eggT:8+Math.random()*10})}
function addPigs(n){for(let i=0;i<n;i++)G.PG.push({x:-25+Math.random()*4,z:-7+Math.random()*4,tx:-23,tz:-5,yaw:0,t:20+Math.random()*20})}
function addSheep(n){for(let i=0;i<n;i++)G.SH.push({x:-24+Math.random()*7,z:4+Math.random()*6,tx:-20,tz:8,yaw:0,wool:1,t:0})}
function amove(a,dt,sp){if(a.w>0){a.w-=dt;return}const d=dist(a.x,a.z,a.tx,a.tz);if(d<.05)return;const s=Math.min(sp*dt,d);a.x+=(a.tx-a.x)/d*s;a.z+=(a.tz-a.z)/d*s;const want=Math.atan2(-(a.tx-a.x),-(a.tz-a.z));let df=want-(a.yaw||0);df=Math.atan2(Math.sin(df),Math.cos(df));a.yaw=(a.yaw||0)+clamp(df,-dt*4,dt*4)}
function wander(a,B,dt,sp){const d=dist(a.x,a.z,a.tx,a.tz);if(d<.3&&!(a.w>0)||Math.random()<dt*.03){a.tx=B.x1+1+Math.random()*(B.x2-B.x1-2);a.tz=B.z1+1+Math.random()*(B.z2-B.z1-2);if(d<.3)a.w=1.5+Math.random()*4}amove(a,dt,sp)}
function addCows(n){for(let i=0;i<n;i++)G.CW.push({x:-44+Math.random()*10,z:-20+Math.random()*25,tx:-40,tz:-10,yaw:0,milk:0,t:20+Math.random()*20})}
const nearTree=p=>OTREES.findIndex(([x,z])=>dist(p.x,p.z,x,z)<2.4);
const nearCow=p=>{let b=-1,bd=2.3;G.CW.forEach((c,i)=>{const d=dist(p.x,p.z,c.x,c.z);if(d<bd){bd=d;b=i}});return b};
function addBag(p,i,n){const room=capOf(p)-sum(p.bag);const g=Math.min(n,room);p.bag[i]+=g;return g}
function maxEnergy(){const st=houseStyle(G.up);return 100+10*FURN.filter(f=>G.up[f.k]).length+(st?Math.round(st.c/10):0)}
function resetPlayer(p){p.pown=p.pown||0;p.tix=p.tix||0;p.vp=p.vp||{};for(let v=1;v<4;v++)if((p.vown||0)>>v&1&&!p.vp[v])p.vp[v]=freeSlot();p.bag=Array(NI).fill(0);p.water=0;p.own=1;p.dur=Array(TOOLS.length).fill(0);p.fert=0;p.mz=0;p.wd=0;p.bait=0;p.boost=0;p.vown=p.vown||0;p.pest=p.pest||0;p.fuel=p.fuel??100;p.vh=0;p.bagUp=p.bagUp||0;if(p.bal==null)p.bal=0;p.seeds=Array(NC).fill(0);p.seeds[0]=4;p.seeds[1]=3;p.tool=0;p.en=100;p.sleep=0;p.idle=0;p.st={h:0,w:0,d:0,e:0,c:0};if(!p.out){p.out={...COSDEF};p.cos=[]}}
function initFarm(){const np=Math.max(1,Object.keys(G.P).length);
  G.F=PLOTS.map(()=>({st:0,ty:0,sg:0,wet:0,t:0,gold:0}));G.TR=OTREES.map(()=>({fr:2,t:0}));G.CW=[];addCows(2);G.PG=[];G.SH=[];addPigs(2);addSheep(2);G.jobs=[];G.jid=1;G.jobT=5;G.chest=Array(NI).fill(0);G.cseeds=Array(NC).fill(0);G.pfd=4;G.pigeonT=120;G.hive={n:0,t:0};G.paint={w:'',r:'',d:''};G.mailT=90;G.weather='sun';G.wT=80+Math.random()*60;G.rb=0;G.sp=null;G.spT=110;G.dog=null;G.K=[];G.E=[];G.W=[];G.feed=4;G.coins=50+25*np;G.oi=0;G.od=Array(NI).fill(0);G.up={};G.crowT=50;G.clock=0;G.hour=6;G.day=1;
  for(const p of Object.values(G.P))resetPlayer(p)}
function newPlayer(id,i){const[x,z,yaw]=spawnPos(i);const p={id,x,z,yaw,cd:0,sw:0,lastA:null,lastS:null};resetPlayer(p);return p}
function addPlayer(id){const n=Object.keys(G.P).length;G.P[id]=newPlayer(id,n);restorePlayer(G.P[id],id);if(meta[id]&&meta[id].look){const t=LK_TOP[parseLook(meta[id].look).top];if(t)G.P[id].out.top=t}const p=G.P[id];sendTo(id,{t:'tp',s:G.tpSeq,pos:{[id]:[p.x,p.z,p.yaw]}})}
function removePlayer(id){delete G.P[id];delete conns[id];const nm=meta[id]?meta[id].name:'Ai đó';delete meta[id];bcastRoster();bcast({t:'sys',m:nm+' đã rời phòng'})}
function placeAtSpawn(){G.tpSeq++;const pos={};Object.values(G.P).forEach((p,i)=>{const[x,z,yaw]=spawnPos(i);p.x=x;p.z=z;p.yaw=yaw;p.sleep=0;pos[p.id]=[x,z,yaw]});bcast({t:'tp',s:G.tpSeq,pos})}
function setStage(n){
  SAVEDP=null;
  const np=Math.max(1,Object.keys(G.P).length);G.stage=n;
  if(n===0){for(const id in meta)meta[id].ready=id===myId;bcastRoster();initFarm();placeAtSpawn()}
  if(n===1){initFarm();const f=1+.35*(np-1);G.orders=ORDERS.map(o=>({n:o.n,q:o.q.map(v=>Math.round(v*f))}));placeAtSpawn()}
  bcast({t:'ev',k:'stage',s:n,coins:G.coins});
}
function msgTo(id,m){sendTo(id,{t:'msg',m})}
function needTool(p,i,verb){
  if(!(p.own>>i&1)){msgTo(p.id,'Bạn chưa có '+TOOLS[i].n+'. Mua ở Cửa hàng → Dụng cụ.');return false}
  if(p.dur[i]<=0){msgTo(p.id,TOOLS[i].n+(i===4?' đã hết thức ăn':' đã hỏng')+'! Mang ra Cửa hàng → Dụng cụ để sửa.');return false}
  if(p.tool!==i){msgTo(p.id,'Hãy cầm '+TOOLS[i].n+' trên thanh đồ để '+verb+'.');return false}
  return true;
}
function wear(p,i){p.dur[i]=Math.max(0,p.dur[i]-1);if(p.dur[i]===0)msgTo(p.id,TOOLS[i].n+(i===4?' đã hết thức ăn':' đã hỏng')+'! Mang ra Cửa hàng → Dụng cụ để sửa.')}
function eat(p,i){
  if(!(i>=0&&i<NI&&p.bag[i]>0)){let best=-1;p.bag.forEach((n,k)=>{if(n>0&&(best<0||PRICE[k]<PRICE[best]))best=k});i=best}
  if(i<0){msgTo(p.id,'Giỏ không có gì để ăn. Thu hoạch rồi nhấn G để ăn.');return}
  const mx=maxEnergy();if(p.en>=mx){msgTo(p.id,'Bạn đang no và khỏe, chưa cần ăn.');return}
  p.bag[i]--;const g=Math.min(FOOD[i],mx-p.en);p.en+=g;sendTo(p.id,{t:'ev',k:'eat',id:p.id,i,g:Math.round(g)});
}
function useEnergy(p,c){if(p.en<c){msgTo(p.id,'Bạn mệt quá rồi! Nghỉ một lát hoặc vào nhà ngủ (cần Giường).');return false}p.en-=c;return true}
// Phím E: lên giường / thức dậy, giao hàng
function doInteract(p){
  if(p.sleep){p.sleep=0;bcast({t:'ev',k:'wake',id:p.id});return}
  if(p.jy>2)return;
  const w=nearWhat(p.x,p.z);
  if(w&&w.startsWith('door:')){homeDeliver(p,+w.slice(5));return}
  if(w==='gas'){if(!(p.vown>>2&1)){msgTo(p.id,'Bạn chưa có xe máy. Mua ở Gara xe Ba Tèo ngay ngã tư.');return}if((p.fuel??100)>=99){msgTo(p.id,'Bình xăng còn đầy.');return}if(!pay(p.id,5))return;p.fuel=100;bcast({t:'ev',k:'gas',id:p.id});return}
  if(w==='bed'){if(!G.up.bed){msgTo(p.id,'Chưa có giường. Mua Giường ngủ ở Cửa hàng → Nội thất.');return}p.sleep=1;bcast({t:'ev',k:'sleep',id:p.id});return}
  if(w==='ship')msgTo(p.id,'Thương lái không ghé thùng nữa! Mang hàng theo con đường ở cổng phía Nam ra Chợ Làng, giao ở Sạp thu mua.');
  if(w==='sell')deliver(p);
}
// Click chuột trái: múc nước, cho gà ăn, đuổi quạ, cuốc / gieo / tưới / thu hoạch
function doUse(p,seed,tp){
  if(p.sleep||p.jy>2)return;
  p.sw=.3;
  const w=nearWhat(p.x,p.z);
  if(w==='house'||w==='bed'||w==='ship'||w==='shop'||w==='wardrobe')return;
  if(w==='well'){if(!needTool(p,2,'múc nước'))return;p.water=G.up.bigcan?24:12;bcast({t:'ev',k:'fill',x:WELL.x,z:WELL.z});return}
  if(w==='trough'){if(!G.up.C||!needTool(p,4,'cho gà ăn'))return;if(G.feed>=20){msgTo(p.id,'Máng đã đầy thức ăn.');return}if(!useEnergy(p,1))return;wear(p,4);G.feed=Math.min(20,G.feed+6);bcast({t:'ev',k:'feed',x:TROUGH.x,z:TROUGH.z});return}
  if(G.W.some(c=>c.st<2&&c.y<4&&dist(c.x,c.z,p.x,p.z)<4.5)){p.cd=0;doSwing(p);return}
  if(w==='pigtr'){if(!needTool(p,4,'cho heo ăn'))return;if(G.pfd>=20){msgTo(p.id,'Máng heo đã đầy.');return}if(!useEnergy(p,1))return;wear(p,4);G.pfd=Math.min(20,G.pfd+6);bcast({t:'ev',k:'feed',x:PIGTR.x,z:PIGTR.z});return}
  {const si=G.up.B?G.SH.findIndex(c=>dist(p.x,p.z,c.x,c.z)<1.8):-1;
   if(si>=0){const S=G.SH[si];if(!needTool(p,7,'cắt lông cừu'))return;if(!S.wool){msgTo(p.id,'Lông cừu chưa mọc lại, chờ thêm chút.');return}if(!useEnergy(p,2))return;if(!addBag(p,WOOLI,1)){msgTo(p.id,'Giỏ đầy rồi!');return}wear(p,7);S.wool=0;S.t=50+Math.random()*30;bcast({t:'ev',k:'shear',x:S.x,z:S.z,id:p.id});return}}
  if(G.up.D&&dist(p.x,p.z,MAZECH.x,MAZECH.z)<1.6){if(p.mz===G.day){msgTo(p.id,'Hôm nay bạn mở rương rồi. Mai quay lại nhé!');return}p.mz=G.day;const v=20+Math.floor(Math.random()*21),av=CROPS.map((c,i)=>i).filter(i=>cropUnlocked(i,G.oi)),ty=av[Math.floor(Math.random()*av.length)];G.coins+=v;p.seeds[ty]+=3;p.fert=(p.fert||0)+1;bcast({t:'ev',k:'maze',id:p.id,v,ty});return}
  // lấy mật ong
  if(G.up.hive&&dist(p.x,p.z,-11.2,9)<1.9){if(!G.hive.n){msgTo(p.id,'Ong đang làm mật, chờ thêm chút nhé 🐝');return}const g=addBag(p,HONEYI,G.hive.n);if(!g){msgTo(p.id,'Giỏ đầy rồi!');return}G.hive.n-=g;bcast({t:'ev',k:'honey',n:g,x:-11.2,z:9});return}
  // lắc cây ăn trái (tay không hay cầm gì cũng được)
  const ti=G.up.E?nearTree(p):-1;
  if(ti>=0&&p.tool===10){const T=G.TR[ti];if(T.pr){msgTo(p.id,'Cây này vừa được tỉa rồi.');return}if(!useEnergy(p,2))return;wear(p,10);T.pr=1;bcast({t:'ev',k:'prune',x:OTREES[ti][0],z:OTREES[ti][1],id:p.id});return}
  if(ti>=0){const T=G.TR[ti];if(T.fr<=0){msgTo(p.id,'Cây chưa ra trái, chờ thêm chút nhé.');return}if(!useEnergy(p,2))return;
    const ty=FRUIT0+OTREES[ti][2],got=addBag(p,ty,T.fr);if(!got){msgTo(p.id,'Giỏ đầy rồi!');return}T.fr-=got;if(T.fr<=0)T.pr=0;p.st.h++;bcast({t:'ev',k:'shake',ti,x:OTREES[ti][0],z:OTREES[ti][1],i:ty,n:got});return}
  // vắt sữa bò
  const ci=G.up.G?nearCow(p):-1;
  if(ci>=0){const C=G.CW[ci];if(!needTool(p,6,'vắt sữa'))return;if(!C.milk){msgTo(p.id,'Bò chưa có sữa, để bò ăn cỏ thêm chút.');return}if(!useEnergy(p,2))return;
    if(!addBag(p,MILKI,1)){msgTo(p.id,'Giỏ đầy rồi!');return}wear(p,6);C.milk=0;C.t=40+Math.random()*20;bcast({t:'ev',k:'milk',x:C.x,z:C.z,id:p.id});return}
  let i=-1;if(Number.isInteger(tp)&&tp>=0&&tp<PLOTS.length&&dist(p.x,p.z,PLOTS[tp].x,PLOTS[tp].z)<2.9)i=tp;else i=targetPlot(p.x,p.z,p.yaw);
  if(i<0){doSwing(p);return}
  const pl=PLOTS[i];if(!zoneOpen(pl.zone,G.up)){msgTo(p.id,'Khu đất này chưa mở.');return}
  const f=G.F[i];
  if(p.tool===8){if(!(p.pest>0)){msgTo(p.id,'Hết thuốc trừ sâu. Mua ở Cửa hàng → Vật tư.');return}if(!useEnergy(p,1))return;p.pest--;wear(p,8);let n=0;G.F.forEach((g,j)=>{if(dist(PLOTS[j].x,PLOTS[j].z,pl.x,pl.z)<2.6){if(g.pest){g.pest=0;n++}g.prot=120}});bcast({t:'ev',k:'spray',id:p.id,x:pl.x,z:pl.z,n});return}
  if(p.tool===9&&f.pest){if(!useEnergy(p,1))return;wear(p,9);f.pest=0;f.prot=40;addBag(p,SAUI,1);bcast({t:'ev',k:'catchpest',id:p.id,x:pl.x,z:pl.z});return}
  if(p.tool===90){if(!(p.fert>0)){msgTo(p.id,'Hết phân bón. Mua ở Tiệm tạp hóa ngoài Chợ Làng.');return}if(f.st!==2||f.sg>=3){msgTo(p.id,'Rắc phân bón lên ô có cây đang lớn nhé.');return}p.fert--;f.sg++;f.wet=0;f.t=0;bcast({t:'ev',k:'fert',x:pl.x,z:pl.z,id:p.id});return}
  if(f.st===0){if(!needTool(p,1,'cuốc đất')||!useEnergy(p,4))return;wear(p,1);f.st=1;f.wet=0;f.gold=0;bcast({t:'ev',k:'till',x:pl.x,z:pl.z});return}
  if(f.st===1){const ty=p.tool-100;if(!(ty>=0&&ty<NC)){msgTo(p.id,'Cầm một gói hạt giống trên thanh đồ để gieo.');return}
    if(!cropUnlocked(ty,G.oi)){msgTo(p.id,'Hạt '+CROPS[ty].n+' chưa mở khóa.');return}if(p.seeds[ty]<=0){msgTo(p.id,'Hết hạt '+CROPS[ty].n+'. Mua thêm ở Cửa hàng → Hạt giống.');return}if(!useEnergy(p,1))return;p.seeds[ty]--;
    f.st=2;f.ty=ty;f.sg=0;f.wet=0;f.t=0;bcast({t:'ev',k:'plant',x:pl.x,z:pl.z});return}
  if(f.sg>=3){
    if(!needTool(p,3,'thu hoạch'))return;
    const room=capOf(p)-sum(p.bag);if(room<=0){msgTo(p.id,'Giỏ đầy rồi! Mang ra Chợ Làng bán bớt.');return}
    if(!useEnergy(p,2))return;wear(p,3);
    const got=Math.min(CROPS[f.ty].y,room);p.bag[f.ty]+=got;p.st.h++;const ty=f.ty;f.st=1;f.sg=0;f.wet=0;f.t=0;
    for(const c of G.W)if(c.plot===i)c.st=2;
    bcast({t:'ev',k:'harvest',x:pl.x,z:pl.z,ty,n:got,id:p.id});
    if(f.gold){f.gold=0;const b=CROPS[ty].p*CROPS[ty].y*6+10;G.coins+=b;bcast({t:'ev',k:'golden',id:p.id,b,x:pl.x,z:pl.z,ty})}return}
  if(f.wet){msgTo(p.id,'Đất còn ẩm, cây đang lớn. Chờ chút nhé!');return}
  if(!needTool(p,2,'tưới cây'))return;
  if(p.water<=0){msgTo(p.id,'Bình tưới hết nước! Ra giếng múc nước.');return}
  if(!useEnergy(p,2))return;
  wear(p,2);p.water--;f.wet=1;p.st.w++;bcast({t:'ev',k:'water',x:pl.x,z:pl.z});
}
function deliver(p){
  if(!sum(p.bag)){msgTo(p.id,'Giỏ đang trống. Thu hoạch hoặc nhặt trứng rồi mang ra đây.');return}
  const o=G.orders[G.oi];let gave=0,sold=0,coins=0;
  for(let k=0;k<NI;k++){let n=p.bag[k];if(!n)continue;
    if(G.sp&&n>0){const g=Math.min(n,Math.max(0,G.sp.q[k]-G.sp.d[k]));G.sp.d[k]+=g;gave+=g;n-=g}   // khách đặc biệt (có đếm giờ) được ưu tiên
    if(o&&n>0){const g=Math.min(n,Math.max(0,o.q[k]-G.od[k]));G.od[k]+=g;gave+=g;n-=g}
    coins+=n*PRICE[k];sold+=n;p.bag[k]=0}
  if(G.up.god)coins=Math.round(coins*1.1);p.st.d+=gave+sold;G.coins+=coins;
  {const sf=stallFront('sell');bcast({t:'ev',k:'deliver',id:p.id,gave,sold,coins,x:sf.x,z:sf.z})}
  if(G.sp&&G.sp.q.every((q,k)=>G.sp.d[k]>=q)){G.coins+=G.sp.reward;bcast({t:'ev',k:'spdone',n:G.sp.n,r:G.sp.reward,id:p.id});G.sp=null;G.spT=150+Math.random()*90}
  if(o&&o.q.every((q,k)=>G.od[k]>=q)){
    const reward=Math.round(sum(o.q.map((q,k)=>q*PRICE[k]))*1.5);G.coins+=reward;
    bcast({t:'ev',k:'order',n:o.n,reward,i:G.oi});G.oi++;G.od=Array(NI).fill(0);
    if(G.oi>=G.orders.length)finish();
  }
}
function doSwing(p){
  if(p.cd>0||p.sleep)return;p.cd=.35;p.sw=.3;let n=0;
  for(const c of G.W){if(c.st===2)continue;const d=dist(c.x,c.z,p.x,p.z);if(d<4.5&&c.y<4){c.st=2;n++}}
  if(n){p.st.c+=n;bcast({t:'ev',k:'shoo',id:p.id,x:p.x,z:p.z})}
}
function pay(id,c){if(G.coins<c){msgTo(id,'Quỹ chung chưa đủ xu.');return false}G.coins-=c;return true}
function buy(id,cat,k){
  const p=G.P[id];if(!p||(G.stage!==1&&cat!=='cos'))return;
  if(cat==='tool'){const i=TOOLS.findIndex(t=>t.k===k);if(i<1)return;if(p.own>>i&1)return;if(!pay(id,TOOLS[i].c))return;p.own|=1<<i;p.dur[i]=TOOLS[i].dur;bcast({t:'ev',k:'buy',id,n:TOOLS[i].n,cat,ti:i});return}
  if(cat==='repair'){const i=TOOLS.findIndex(t=>t.k===k);if(i<1||!(p.own>>i&1)||p.dur[i]>=TOOLS[i].dur)return;if(!pay(id,repairCost(i,p.dur[i])))return;p.dur[i]=TOOLS[i].dur;bcast({t:'ev',k:'buy',id,n:'sửa '+TOOLS[i].n,cat});return}
  if(cat==='cos'){const C=COS.find(c=>c.k===k);if(!C)return;if(C.c>0&&!p.cos.includes(k)){if(!pay(id,C.c))return;p.cos.push(k);bcast({t:'ev',k:'buy',id,n:C.n,cat})}p.out[C.s]=k;return}
  if(cat==='seed'){const ty=CROPS.findIndex(c=>c.k===k);if(ty<0)return;if(!cropUnlocked(ty,G.oi)){msgTo(id,'Hạt '+CROPS[ty].n+' mở sau khi xong '+CROPS[ty].tier+' đơn hàng.');return}if(!pay(id,CROPS[ty].sp))return;p.seeds[ty]+=SEEDPACK;bcast({t:'ev',k:'buy',id,n:'gói '+SEEDPACK+' hạt '+CROPS[ty].n,cat,ty});return}
  if(cat==='zone'){const Z=ZONES[k];if(!Z||k==='A'||G.up[k])return;if(G.oi<Z.req){msgTo(id,'Cần hoàn thành '+Z.req+' đơn hàng trước.');return}if(!pay(id,Z.c))return;
    G.up[k]=1;if(k==='C'&&!G.K.length)addChickens(3);bcast({t:'ev',k:'zone',id,n:Z.n});return}
  if(cat==='house'){const S=HSTY.find(h=>h.k===k);if(!S||G.up[k])return;const lv=houseLv(G.up);
    if(S.lv===lv){if(!pay(id,Math.round(S.c/2)))return;for(const o of HSTY)if(o.lv===lv)delete G.up[o.k];G.up[k]=1;bcast({t:'ev',k:'house',id,n:S.n,lv,re:1});return}
    if(S.lv!==lv+1){msgTo(id,S.lv<lv?'Nhà đã lớn hơn cấp này rồi.':'Cần nâng nhà lên cấp '+(S.lv-1)+' trước.');return}
    if(G.oi<HREQ[S.lv]){msgTo(id,'Cần hoàn thành '+HREQ[S.lv]+' đơn hàng để nâng nhà lên cấp '+S.lv+'.');return}
    if(!pay(id,S.c))return;G.up[k]=1;bcast({t:'ev',k:'house',id,n:S.n,lv:S.lv});return}
  if(cat==='chest'){if(nearWhat(p.x,p.z)!=='chest'){msgTo(id,'Hãy đứng cạnh rương chung.');return}const[op,kind,si,sn]=k.split(':'),i=+si,all=sn==='all';
    if(kind==='item'){if(!(i>=0&&i<NI))return;if(!G.chest.length)G.chest=Array(NI).fill(0);
      if(op==='put'){const room=CHESTCAP-sum(G.chest);let n=Math.min(all?p.bag[i]:1,p.bag[i],room);if(room<=0){msgTo(id,'Rương đầy rồi (tối đa '+CHESTCAP+' món).');return}if(n<=0)return;p.bag[i]-=n;G.chest[i]+=n;bcast({t:'ev',k:'chest',id,m:'cất '+n+' '+ITE[i]+' vào rương'});return}
      if(op==='take'){let n=Math.min(all?G.chest[i]:1,G.chest[i],capOf(p)-sum(p.bag));if(capOf(p)-sum(p.bag)<=0){msgTo(id,'Giỏ của bạn đầy rồi.');return}if(n<=0)return;G.chest[i]-=n;p.bag[i]+=n;bcast({t:'ev',k:'chest',id,m:'lấy '+n+' '+ITE[i]+' từ rương'});return}}
    if(kind==='seed'){if(!(i>=0&&i<NC))return;if(!G.cseeds.length)G.cseeds=Array(NC).fill(0);
      if(op==='put'){const n=Math.min(all?p.seeds[i]:1,p.seeds[i]);if(n<=0)return;p.seeds[i]-=n;G.cseeds[i]+=n;bcast({t:'ev',k:'chest',id,m:'cất '+n+' hạt '+CROPS[i].n+' vào rương'});return}
      if(op==='take'){const n=Math.min(all?G.cseeds[i]:1,G.cseeds[i]);if(n<=0)return;G.cseeds[i]-=n;p.seeds[i]+=n;bcast({t:'ev',k:'chest',id,m:'lấy '+n+' hạt '+CROPS[i].n+' từ rương'});return}}
    return}
  if(cat==='drink'){if(nearWhat(p.x,p.z)!=='drink'){msgTo(id,'Hãy tới Quán nước Cô Út trong chợ nhé.');return}const d=DRINK.find(d=>d.k===k);if(!d)return;if(!pay(id,d.c))return;p.en=Math.min(maxEnergy(),p.en+d.en);if(d.b)p.boost=Math.max(p.boost||0,d.b);bcast({t:'ev',k:'buy',id,n:d.n,cat});return}
  if(cat==='tix'){if(nearWhat(p.x,p.z)!=='tixbooth'){msgTo(id,'Hãy tới Quầy bán vé ở cổng Khu vui chơi nhé.');return}const T=TIX.find(t=>t.k===k);if(!T)return;if(T.day&&p.pass===G.day){msgTo(id,'Bạn đã có vé trọn ngày hôm nay rồi.');return}if(!pay(id,T.c))return;if(T.day)p.pass=G.day;else p.tix=(p.tix||0)+T.t;bcast({t:'ev',k:'buy',id,n:T.n,cat});return}
  if(cat==='pet'){const now=Date.now();
    if(k.startsWith('buy:')){const n=+k.slice(4)|0;if(nearWhat(p.x,p.z)!=='petshop'||!PETS[n]){msgTo(id,'Hãy tới Quầy thú cưng trong Chợ gia súc nhé.');return}if((p.pown||0)>>n&1)return;if(!pay(id,PETS[n].c))return;p.pown=(p.pown||0)|1<<n;p.pet=n;bcast({t:'ev',k:'pet',id,a:'buy',n});return}
    if(k.startsWith('walk:')){const n=+k.slice(5)|0;if(n&&!((p.pown||0)>>n&1))return;p.pet=n;bcast({t:'ev',k:'pet',id,a:n?'walk':'home',n});return}
    if(k==='spa'){if(!p.pet||nearWhat(p.x,p.z)!=='pethouse')return;if(!pay(id,2))return;bcast({t:'ev',k:'pet',id,a:'spa',n:p.pet});return}
    if(k==='clean'){if(!p.pet||now-(p.petC||0)<4000)return;p.petC=now;G.coins+=2;bcast({t:'ev',k:'pet',id,a:'clean'});return}
    return}
  if(['sellx','bakery','smith','xe','liv'].includes(cat)){const w=nearWhat(p.x,p.z),want=cat==='sellx'?k:cat;if(w!==want&&!(cat==='xe'&&w==='garage')){msgTo(id,'Hãy tới đúng quầy trong chợ nhé.');return}
    if(cat==='sellx'){const S=SELLX[k];if(!S)return;let n=0,c=0;for(const i of S.its()){c+=Math.round(PRICE[i]*S.m)*p.bag[i];n+=p.bag[i];p.bag[i]=0}if(!n){msgTo(id,'Bạn không có món nào sạp này mua.');return}if(G.up.god)c=Math.round(c*1.1);G.coins+=c;bcast({t:'ev',k:'sellx',id,n,c,s:STALL[k].n});return}
    if(cat==='bakery'){const b=BAKE.find(b=>b.k===k);if(!b)return;if(sum(p.bag)>=capOf(p)){msgTo(id,'Giỏ đầy rồi!');return}if(!pay(id,b.c))return;p.bag[ITK(k)]++;bcast({t:'ev',k:'buy',id,n:b.n,cat});return}
    if(cat==='smith'){if(k==='repairall'){let c=0;for(let i=1;i<TOOLS.length;i++)if((p.own>>i&1)&&p.dur[i]<TOOLS[i].dur)c+=Math.max(1,Math.floor(repairCost(i,p.dur[i])*.8));if(!c){msgTo(id,'Dụng cụ của bạn còn tốt cả.');return}if(!pay(id,c))return;for(let i=1;i<TOOLS.length;i++)if(p.own>>i&1)p.dur[i]=TOOLS[i].dur;bcast({t:'ev',k:'buy',id,n:'sửa toàn bộ dụng cụ ('+c+' xu)',cat});return}
      if(k==='bagup'){if((p.bagUp||0)>=20)return;const c=p.bagUp?120:60;if(!pay(id,c))return;p.bagUp=(p.bagUp||0)+10;bcast({t:'ev',k:'buy',id,n:'giỏ lớn hơn (chứa '+capOf(p)+' món)',cat});return}return}
    if(cat==='xe'&&k==='fuel'){if(!(p.vown>>2&1)){msgTo(id,'Bạn chưa có xe máy.');return}if((p.fuel??100)>=99){msgTo(id,'Bình xăng còn đầy.');return}if(!pay(id,5))return;p.fuel=100;bcast({t:'ev',k:'gas',id});return}
    if(cat==='xe'){const v=VEH.findIndex(v=>v&&v.k===k);if(v<1||(p.vown>>v&1))return;if(!pay(id,VEH[v].c))return;p.vown|=1<<v;if(v===2)p.fuel=100;p.vp=p.vp||{};p.vp[v]=freeSlot();bcast({t:'ev',k:'veh',id,v});return}
    if(cat==='liv'){const[a,b]=k.split(':');const arr={pig:G.PG,sheep:G.SH,cow:G.CW,chick:G.K},add={pig:addPigs,sheep:addSheep,cow:addCows,chick:addChickens};
      if(a==='buy'){const L=LIVP[b];if(!L)return;if(!G.up[L.need]){msgTo(id,'Cần mở khu '+ZONES[L.need].n+' trước để có chỗ nuôi '+L.n+'.');return}if(arr[b].length>=12){msgTo(id,'Chuồng '+L.n+' đã đầy (tối đa 12 con).');return}if(!pay(id,L.b))return;add[b](1);bcast({t:'ev',k:'liv',id,m:'mua 1 '+L.n+' '+L.e});return}
      if(a==='sell'){const L=LIVP[b];if(!L)return;if(arr[b].length<1){msgTo(id,'Nông trại không còn con '+L.n+' nào để bán.');return}arr[b].pop();let c=L.s;if(G.up.god)c=Math.round(c*1.1);G.coins+=c;bcast({t:'ev',k:'liv',id,m:'bán 1 '+L.n+' '+L.e+' được '+c+' xu'});return}
      if(a==='trade'){const T=LIVT.find(t=>t.k===b);if(!T)return;const[g,n]=T.give;if(arr[g].length<n){msgTo(id,'Không đủ '+n+' '+LIVP[g].n+' để đổi.');return}if(!G.up[LIVP[T.get].need]){msgTo(id,'Cần mở khu '+ZONES[LIVP[T.get].need].n+' trước.');return}for(let i=0;i<n;i++)arr[g].pop();add[T.get](1);bcast({t:'ev',k:'liv',id,m:T.n.toLowerCase()+' '+LIVP[T.get].e});return}}
    return}
  if(cat==='game'){const[g,sc]=k.split(':');const B=GAMEB[g];if(!B)return;if(nearWhat(p.x,p.z)!==g){msgTo(id,'Hãy đứng ở quầy trò chơi nhé.');return}
    if(sc===undefined){if(!pay(id,B.c))return;p.gpay=g;bcast({t:'ev',k:'gamepay',id,g});return}
    if(p.gpay!==g)return;p.gpay=null;let n='';const s2=Math.max(0,Math.min(40,sc|0));
    if(g==='mole'){const c=Math.min(40,s2*2);G.coins+=c;n=c?c+' xu':'không có gì';if(s2>=15){p.fert=(p.fert||0)+1;n+=' + 1 phân bón'}}
    if(g==='darts'){const c=[0,5,12,20,35][Math.min(4,s2)];G.coins+=c;n=c?c+' xu':'không có gì';}
    if(g==='duck'){const r=Math.random();if(r<.4){G.coins+=8;n='8 xu'}else if(r<.7){const av=CROPS.map((c,i)=>i).filter(i=>cropUnlocked(i,G.oi)),ty=av[Math.floor(Math.random()*av.length)];p.seeds[ty]+=3;n='3 hạt '+CROPS[ty].n}else if(r<.9){p.bag[BREADI]+=Math.min(1,capOf(p)-sum(p.bag));n='1 bánh mì'}else{G.coins+=40;n='GIẢI ĐẶC BIỆT 40 xu'}}
    bcast({t:'ev',k:'gameres',id,g,n});return}
  if(['fish','flower','fun'].includes(cat)){const w=nearWhat(p.x,p.z);if(w!==(cat==='fun'?k:cat)){msgTo(id,'Hãy tới đúng quầy trong Chợ Làng nhé.');return}
    if(cat==='fish'){if(k==='bait'){if(!pay(id,15))return;p.bait=(p.bait||0)+5;bcast({t:'ev',k:'buy',id,n:'mồi câu thơm (5 lần câu)',cat});return}
      if(k==='sellfish'){let n=0,c=0;for(let i=FISH0;i<FISH0+5;i++){c+=Math.round(PRICE[i]*1.5)*p.bag[i];n+=p.bag[i];p.bag[i]=0}if(!n){msgTo(id,'Bạn không có con cá nào trong giỏ.');return}if(G.up.god)c=Math.round(c*1.1);G.coins+=c;bcast({t:'ev',k:'sellfish',id,n,c});return}return}
    if(cat==='flower'){if(k==='bouquet'){if(!pay(id,6))return;let n=0;for(const q of Object.values(G.P))if(q!==p&&dist(q.x,q.z,p.x,p.z)<8){q.en=Math.min(maxEnergy(),q.en+15);n++}p.en=Math.min(maxEnergy(),p.en+5);bcast({t:'ev',k:'bouquet',id,n,x:p.x,z:p.z});return}
      const d=FLOWERD.find(d=>d.k===k);if(!d||G.up[k])return;if(!pay(id,d.c))return;G.up[k]=1;bcast({t:'ev',k:'buy',id,n:d.n,cat});return}
    if(k==='wheel'){const free=p.wd!==G.day;if(!free&&!pay(id,10))return;p.wd=G.day;let r=Math.random()*sum(WHEELP.map(x=>x.w)),pi=0;while(r>WHEELP[pi].w){r-=WHEELP[pi].w;pi++}
      if(pi===0)G.coins+=10;if(pi===1)G.coins+=30;if(pi===2)p.fert=(p.fert||0)+3;if(pi===3){const ty=Math.floor(Math.random()*NC);p.seeds[ty]+=5}if(pi===4)p.bag[BREADI]+=Math.min(2,capOf(p)-sum(p.bag));if(pi===5)G.coins+=100;
      bcast({t:'ev',k:'wheel',id,pi,free});return}
    if(k==='toss'){if(!pay(id,5))return;const win=Math.random()<.42;let n='';if(win){const r=Math.random();if(r<.35){G.coins+=15;n='15 xu'}else if(r<.7){const av=CROPS.map((c,i)=>i).filter(i=>cropUnlocked(i,G.oi)),ty=av[Math.floor(Math.random()*av.length)];p.seeds[ty]+=3;n='3 hạt '+CROPS[ty].n}else{p.fert=(p.fert||0)+1;n='1 phân bón thần kỳ'}}bcast({t:'ev',k:'toss',id,win,n});return}
    if(k==='che'){if(!pay(id,12))return;p.en=Math.min(maxEnergy(),p.en+30);p.boost=45;bcast({t:'ev',k:'che',id,x:p.x,z:p.z});return}
    if(k==='balloon'){if(!pay(id,10))return;let b;do{b=1+Math.floor(Math.random()*6)}while(b===p.bal);p.bal=b;bcast({t:'ev',k:'balloon',id});return}
    return}
  if(cat==='gro'||cat==='trade'||cat==='lux'){if(nearWhat(p.x,p.z)!==cat){msgTo(id,'Hãy đứng ở quầy trong Chợ Làng để mua bán.');return}
    if(cat==='gro'){const g=GRO.find(g=>g.k===k);if(!g)return;if(k==='bread'&&sum(p.bag)>=capOf(p)){msgTo(id,'Giỏ đầy rồi!');return}if(!pay(id,g.c))return;
      if(k==='fert')p.fert=(p.fert||0)+1;if(k==='fert3')p.fert=(p.fert||0)+3;if(k==='bread')p.bag[BREADI]++;
      if(k==='myst'){const ty=Math.floor(Math.random()*NC);p.seeds[ty]+=5;bcast({t:'ev',k:'myst',id,ty});return}bcast({t:'ev',k:'buy',id,n:g.n,cat});return}
    if(cat==='trade'){const T=TRADES.find(t=>t.k===k);if(!T)return;for(const ik in T.in)if(p.bag[ITK(ik)]<T.in[ik]){msgTo(id,'Chưa đủ đồ để đổi: '+T.d);return}
      for(const ik in T.in)p.bag[ITK(ik)]-=T.in[ik];if(T.out)p.bag[ITK(T.out)]++;if(T.fert)p.fert=(p.fert||0)+T.fert;
      if(T.seeds){const ty=Math.floor(Math.random()*NC);p.seeds[ty]+=5;bcast({t:'ev',k:'myst',id,ty})}bcast({t:'ev',k:'trade',id,n:T.n,o:T.out?ITE[ITK(T.out)]:'✨'});return}
    if(cat==='lux'){const u=LUX.find(u=>u.k===k);if(!u||G.up[k])return;if(!pay(id,u.c))return;G.up[k]=1;bcast({t:'ev',k:'buy',id,n:u.n,cat});return}}
  if(cat==='sup'){const S=SUP.find(x=>x.k===k);if(!S)return;if(!pay(id,S.c))return;if(S.pest)p.pest=(p.pest||0)+S.pest;if(S.fert)p.fert=(p.fert||0)+S.fert;bcast({t:'ev',k:'buy',id,n:S.n,cat});return}
  if(cat==='deco'){const d=DECO.find(d=>d.k===k);if(!d||G.up[k])return;if(!pay(id,d.c))return;G.up[k]=1;bcast({t:'ev',k:'buy',id,n:d.n,cat});return}
  if(cat==='paint'){const[part,hex]=k.split(':');if(!['w','r','d'].includes(part))return;if(hex&&!PAINTS.some(c=>c[1]===hex))return;if(G.paint[part]===(hex||''))return;if(hex&&!pay(id,PAINTC))return;G.paint[part]=hex||'';bcast({t:'ev',k:'buy',id,n:hex?'sơn '+({w:'tường',r:'mái',d:'cửa & khung gỗ'})[part]+' màu '+PAINTS.find(c=>c[1]===hex)[0].toLowerCase():'trả lại màu gốc',cat});return}
  if(cat==='furn'){const f=FURN.find(f=>f.k===k);if(!f||G.up[k])return;if(f.lv>houseLv(G.up)){msgTo(id,'Cần nhà cấp '+f.lv+' mới đặt được '+f.n+'.');return}if(!pay(id,f.c))return;G.up[k]=1;bcast({t:'ev',k:'buy',id,n:f.n,cat});return}
  if(cat==='upg'){const u=UPG.find(u=>u.k===k);if(!u||G.up[k])return;if(u.need&&!G.up[u.need]){msgTo(id,'Cần mở '+ZONES[u.need].n+' trước.');return}if(!pay(id,u.c))return;
    G.up[k]=1;if(k==='chick')addChickens(2);if(k==='cow')addCows(2);if(k==='pig')addPigs(2);if(k==='sheep')addSheep(2);bcast({t:'ev',k:'buy',id,n:u.n,cat})}
}
function applyActs(p,a,e,seed,tp){
  if(p.lastA===null){p.lastA=a;p.lastE=e;return}
  if(e!==p.lastE){p.lastE=e;doInteract(p)}
  if(a!==p.lastA){p.lastA=a;doUse(p,seed,tp)}
}
function step(dt){
  const PL=Object.values(G.P),np=Math.max(1,PL.length),mx=maxEnergy();
  if(G.stage===1){G.clock+=dt;G.hour+=dt/HOURSEC;if(G.hour>=24){G.hour-=24;G.day++}}
  const mp=G.P[myId];if(mp){if(!mp.sleep){mp.x=L.x;mp.z=L.z}mp.yaw=L.yaw;mp.tool=toolSel;mp.dn=mp.sleep?0:myDance;mp.jy=(L.y||0)+(L.fl||0);{const v=myVeh;mp.vh=v>0&&(mp.vown>>v&1)&&mp.jy<2&&!mp.sleep?v:0;if(mp.vh===2){const d=dist(mp._lx??mp.x,mp._lz??mp.z,mp.x,mp.z);if(d<5)mp.fuel=Math.max(0,(mp.fuel??100)-d*.15)}mp._lx=mp.x;mp._lz=mp.z}applyActs(mp,actA,actE,seedSel,aimIdx)}
  for(const p of PL){p.cd-=dt;p.sw-=dt;const mv=Math.hypot(p.x-(p.lx??p.x),p.z-(p.lz??p.z))>.01;p.lx=p.x;p.lz=p.z;p.idle=mv?0:(p.idle||0)+dt;
    p.en=Math.min(mx,p.en+dt*(p.sleep?8:p.dn>=11?3:p.idle>2?1.2:.6))}   // thức: .6/giây, đứng nghỉ: 1.2/giây, ngủ: 8/giây
  if(G.stage!==1)return;
  // ngủ: cả đội cùng ngủ ban đêm thì qua sáng; ngủ ban ngày thì dậy khi đủ sức
  if(isNightH(G.hour)&&PL.length&&PL.every(p=>p.sleep)){if(G.hour>=20)G.day++;G.hour=6;PL.forEach(p=>{p.sleep=0;p.en=mx});bcast({t:'ev',k:'morning',day:G.day})}
  for(const p of PL)if(p.sleep&&!isNightH(G.hour)&&p.en>=mx){p.sleep=0;bcast({t:'ev',k:'wake',id:p.id,full:1})}
  const day=G.hour>=6&&G.hour<19.5;
  G.F.forEach((f,i)=>{if(f.st===2&&f.sg<3&&f.wet&&!f.pest){f.t+=dt;if(f.t>=CROPS[f.ty].T){f.sg++;f.t=0;f.wet=0;
    if(f.sg===3&&Math.random()<.07){f.gold=1;bcast({t:'ev',k:'goldgrow',x:PLOTS[i].x,z:PLOTS[i].z,ty:f.ty})}}}});
  // thời tiết: nắng / nhiều mây / mưa (mưa tự tưới cây, tạnh mưa thì có cầu vồng)
  G.wT-=dt;if(G.wT<=0){const prev=G.weather,r=Math.random();G.weather=prev==='rain'?(r<.5?'cloud':'sun'):r<.3?'rain':r<.55?'cloud':'sun';
    G.wT=G.weather==='rain'?40+Math.random()*30:90+Math.random()*90;if(prev==='rain'&&G.weather!=='rain')G.rb=45;if(G.weather!==prev)bcast({t:'ev',k:'weather',w:G.weather})}
  if(G.rb>0)G.rb-=dt;
  if(G.weather==='rain')for(const f of G.F)if(f.st===2&&f.sg<3&&!f.wet)f.wet=1;
  // khách đặc biệt đặt hàng gấp
  if(G.sp){G.sp.t-=dt;if(G.sp.t<=0){bcast({t:'ev',k:'spfail',n:G.sp.n});G.sp=null;G.spT=150+Math.random()*90}}
  else{G.spT-=dt;if(G.spT<=0&&day)spawnSpecial(np)}
  if(G.up.dog)dogStep(dt,PL);
  // sâu bệnh: thỉnh thoảng sâu bò vào ô đang lớn, làm cây ngừng lớn và lây sang ô bên cạnh
  G.pestT=(G.pestT??20)-dt;
  G.F.forEach((f,i)=>{if(f.prot>0)f.prot-=dt;if(f.pest){f.pt=(f.pt||0)+dt;if(f.pt>35){f.pt=0;const pl=PLOTS[i];const nb=G.F.map((g,j)=>j).filter(j=>j!==i&&G.F[j].st===2&&G.F[j].sg<3&&!G.F[j].pest&&!(G.F[j].prot>0)&&dist(PLOTS[j].x,PLOTS[j].z,pl.x,pl.z)<2.5);if(nb.length){G.F[nb[Math.floor(Math.random()*nb.length)]].pest=1;bcast({t:'ev',k:'pest',x:pl.x,z:pl.z})}}}});
  if(G.pestT<=0&&G.stage===1){G.pestT=25+Math.random()*25;if(day&&Math.random()<(G.up.duck?.35:.6)){const c=G.F.map((g,j)=>j).filter(j=>G.F[j].st===2&&G.F[j].sg<3&&!G.F[j].pest&&!(G.F[j].prot>0)&&zoneOpen(PLOTS[j].zone,G.up));if(c.length){const j=c[Math.floor(Math.random()*c.length)];G.F[j].pest=1;G.F[j].pt=0;bcast({t:'ev',k:'pest',x:PLOTS[j].x,z:PLOTS[j].z,first:1})}}}
  // heo: ăn no thì đào nấm truffle; cừu: lông mọc lại; vịt đẻ trứng ở ao; bồ câu tha hạt giống về
  for(const g of G.PG){wander(g,PIGPEN,dt,.6);if(G.up.B&&day){g.t-=dt;if(g.t<=0){g.t=35+Math.random()*20;if(G.pfd>0&&G.E.length<24){G.pfd--;G.E.push({id:G.eid++,x:g.x,z:g.z,i:TRUFI});bcast({t:'ev',k:'truffle',x:g.x,z:g.z})}}}}
  for(const c of G.SH){wander(c,SHEEPF,dt,.55);if(!c.wool&&day){c.t-=dt;if(c.t<=0)c.wool=1}}
  if(G.up.duck&&day){G.dkT=(G.dkT??25)-dt;if(G.dkT<=0){G.dkT=28+Math.random()*14;if(G.E.length<24){const a=Math.random()*6.28,r=POND.r+.7;G.E.push({id:G.eid++,x:POND.x+Math.cos(a)*r,z:POND.z+Math.sin(a)*r,i:DEGGI});bcast({t:'ev',k:'lay',x:POND.x,z:POND.z})}}}
  if(G.up.pigeon){G.pigeonT-=dt;if(G.pigeonT<=0){G.pigeonT=120+Math.random()*80;const ps=PL.filter(p=>!p.sleep);if(ps.length){const p=ps[Math.floor(Math.random()*ps.length)],av=CROPS.map((c,i)=>i).filter(i=>cropUnlocked(i,G.oi)),ty=av[Math.floor(Math.random()*av.length)];p.seeds[ty]+=3;bcast({t:'ev',k:'pigeon',id:p.id,ty})}}}
  for(const p of PL)if(p.boost>0)p.boost-=dt;
  if(G.stage===1){G.jobT-=dt;if(G.jobT<=0&&G.jobs.length<3){G.jobT=25+Math.random()*20;spawnJob()}for(const j of G.jobs){j.t-=dt;j.t0+=dt;if(j.t<=0){j.dead=1;bcast({t:'ev',k:'hfail',h:j.h})}}G.jobs=G.jobs.filter(j=>!j.dead)}
  // tổ ong làm mật ban ngày, tối đa 3 hũ
  if(G.up.hive&&day&&G.hive.n<3){G.hive.t+=dt;if(G.hive.t>=45){G.hive.t=0;G.hive.n++}}
  // hộp thư: thỉnh thoảng có thư kèm xu thưởng
  if(G.up.mailbox){G.mailT-=dt;if(G.mailT<=0){G.mailT=150+Math.random()*120;const v=[10,15,20,25][Math.random()*4|0],m=['Bà ngoại gửi thư hỏi thăm, kèm','Hội nông dân tặng thưởng','Khách quen gửi thư cảm ơn, kèm','Thư từ bạn cũ, trong có'][Math.random()*4|0];G.coins+=v;bcast({t:'ev',k:'mail',m:m+' '+v+' xu!'})}}
  // cây ăn trái ra trái dần, bò ăn cỏ đi lại và có sữa
  if(G.up.E)G.TR.forEach(T=>{if(T.fr<(T.pr?7:4)&&day){T.t+=dt;if(T.t>=(T.pr?14:22)){T.t=0;T.fr++}}});
  for(const c of G.CW){const d=dist(c.x,c.z,c.tx,c.tz);
    if(d<.3&&!(c.w>0)||Math.random()<dt*.02){c.tx=-50+Math.random()*19;c.tz=-38+Math.random()*50;if(dist(c.tx,c.tz,-33,-15)<3||dist(c.tx,c.tz,BARN.x,BARN.z)<4)c.tx=-40;if(d<.3)c.w=3+Math.random()*6}
    if(day)amove(c,dt,.55);
    if(G.up.G&&!c.milk&&day){c.t-=dt;if(c.t<=0)c.milk=1}}
  for(const k of G.K){
    const d=dist(k.x,k.z,k.tx,k.tz);
    if(d<.2||Math.random()<dt*.15){k.tx=PEN.x1+.7+Math.random()*(PEN.x2-PEN.x1-1.4);k.tz=PEN.z1+1+Math.random()*(PEN.z2-PEN.z1-1.8);if(k.tx>15.6&&k.tz>5)k.tx=14;if(Math.abs(k.tx-16)<1.2&&k.tz<3.3)k.tz=4}
    if(d<.2&&!(k.w>0))k.w=.6+Math.random()*2.5;if(day)amove(k,dt,1.1);
    if(G.feed>0&&day){k.eggT-=dt;if(k.eggT<=0){k.eggT=15+Math.random()*7;if(G.E.length<14){G.feed--;G.E.push({id:G.eid++,x:k.x,z:k.z});bcast({t:'ev',k:'lay',x:k.x,z:k.z})}}}
  }
  for(const p of PL)if(!p.sleep)for(const e of G.E)if(!e.dead&&dist(p.x,p.z,e.x,e.z)<.9){if(sum(p.bag)>=capOf(p))continue;e.dead=1;p.bag[e.i||EGGI]++;p.st.e++;bcast({t:'ev',k:'egg',x:e.x,z:e.z,i:e.i||EGGI,id:p.id})}
  G.E=G.E.filter(e=>!e.dead);
  G.crowT-=dt;
  if(G.crowT<=0){
    G.crowT=30/(1+.3*(np-1))*(G.up.scare?1.9:1)*(.8+Math.random()*.4);
    const cands=G.F.map((f,i)=>i).filter(i=>G.F[i].st===2&&!G.W.some(w=>w.plot===i&&w.st<2));
    if(day&&cands.length&&G.W.length<4){const i=cands[Math.random()*cands.length|0],a=Math.random()*6.28;G.W.push({id:G.wid++,x:Math.cos(a)*40,y:9,z:Math.sin(a)*40-6,plot:i,st:0,t:0});bcast({t:'ev',k:'crow'})}
  }
  for(const c of G.W){
    const pl=PLOTS[c.plot],f=G.F[c.plot];
    if(c.st<2&&f.st!==2)c.st=2;
    if(c.st===0){const d=dist(c.x,c.z,pl.x,pl.z),sp=7*dt;if(d<=sp){c.x=pl.x;c.z=pl.z;c.y=.25;c.st=1;bcast({t:'ev',k:'land',ty:f.ty})}else{c.x+=(pl.x-c.x)/d*sp;c.z+=(pl.z-c.z)/d*sp;c.y=.25+Math.min(8.75,d*.35)}}
    else if(c.st===1){c.t+=dt;if(c.t>=10){const ty=f.ty;f.st=1;f.sg=0;f.wet=0;f.t=0;f.gold=0;c.st=2;bcast({t:'ev',k:'eaten',ty,x:pl.x,z:pl.z})}}
    else{const d=Math.hypot(c.x,c.z+6)||1;c.x+=c.x/d*9*dt;c.z+=(c.z+6)/d*9*dt;c.y+=4*dt;if(d>45)c.dead=1}
  }
  G.W=G.W.filter(c=>!c.dead);
}
// câu cá: người chơi tự canh phao cắn câu, bấm kịp thì chủ phòng chọn ngẫu nhiên con cá
function catchFish(p){
  if(!G.up.F||dist(p.x,p.z,LAKE.x,LAKE.z)>LAKE.r+3.5)return;
  if(!needTool(p,5,'câu cá'))return;if(!useEnergy(p,2))return;wear(p,5);
  let useWorm=!(p.bait>0)&&p.bag[SAUI]>0;if(useWorm)p.bag[SAUI]--;const FW=(p.bait>0||useWorm)?[30,26,20,14,10]:FISHW;if(p.bait>0)p.bait--;let r=Math.random()*sum(FW),k=0;while(r>FW[k]){r-=FW[k];k++}
  const i=FISH0+k;if(!addBag(p,i,1)){msgTo(p.id,'Giỏ đầy rồi! Cá nhảy về hồ mất.');return}
  bcast({t:'ev',k:'fish',id:p.id,i,x:p.x,z:p.z});
}
// đơn giao tận nhà ở Phố thị
function jobItems(){const av=CROPS.map((c,i)=>i).filter(i=>cropUnlocked(i,G.oi));if(G.up.C)av.push(EGGI);if(G.up.G)av.push(MILKI);if(G.up.E)av.push(FRUIT0,FRUIT0+1,FRUIT0+2);if(G.up.hive)av.push(HONEYI);if(G.up.F)av.push(FISH0);return av}
function spawnJob(){const free=CITYH.map((h,i)=>i).filter(i=>!G.jobs.some(j=>j.h===i));if(!free.length)return;const h=free[Math.floor(Math.random()*free.length)],av=jobItems(),q=[];
  const nt=1+(Math.random()<.5?1:0);for(let k=0;k<nt;k++){const i=av[Math.floor(Math.random()*av.length)];if(q.some(x=>x[0]===i))continue;q.push([i,1+Math.floor(Math.random()*3)])}
  const r=Math.round(q.reduce((a,[i,n])=>a+PRICE[i]*n,0)*2+18);G.jobs.push({id:G.jid++,h,q,t:300+Math.random()*120,r,t0:0})}
function homeDeliver(p,h){const j=G.jobs.find(j=>j.h===h);const H=CITYH[h];if(!j){msgTo(p.id,'Nhà số '+H.n+' ('+H.st+') không đặt hàng. Xem danh sách "Giao tận nhà" để biết nhà nào đang chờ.');return}
  const lack=j.q.filter(([i,n])=>p.bag[i]<n);if(lack.length){msgTo(p.id,'Nhà số '+H.n+' cần: '+j.q.map(([i,n])=>n+' '+ITE[i]).join(', ')+'. Bạn còn thiếu: '+lack.map(([i,n])=>(n-p.bag[i])+' '+ITN[i]).join(', ')+'.');return}
  for(const[i,n]of j.q)p.bag[i]-=n;let c=j.r,tip=0;if(j.t0<90){tip=Math.round(j.r*.3);c+=tip}if(G.up.god)c=Math.round(c*1.1);G.coins+=c;p.st.d++;G.jobs=G.jobs.filter(x=>x!==j);
  bcast({t:'ev',k:'hdeliv',id:p.id,h,c,tip,x:H.door.x,z:H.door.z})}
function spawnSpecial(np){
  const av=CROPS.map((c,i)=>i).filter(i=>cropUnlocked(i,G.oi));if(G.up.C)av.push(EGGI);if(G.up.E)av.push(FRUIT0,FRUIT0+1,FRUIT0+2);if(G.up.G)av.push(MILKI);if(G.up.F)av.push(FISH0,FISH0+1);if(G.up.hive)av.push(HONEYI);
  const q=Array(NI).fill(0),k=Math.random()<.5?1:2;for(let j=0;j<k;j++){const it=av[Math.random()*av.length|0];q[it]+=2+(Math.random()*2|0)+Math.floor((np-1)*.6)}
  const reward=Math.round(sum(q.map((n,i)=>n*PRICE[i]))*2.2)+10;
  G.sp={n:SPN[Math.random()*SPN.length|0],q,d:Array(NI).fill(0),t:150,reward};bcast({t:'ev',k:'special',n:G.sp.n});
}
function dogStep(dt,PL){
  if(!G.dog)G.dog={x:2,z:3,yaw:0,tx:2,tz:3,run:0,cd:0};
  const d=G.dog;let tgt=null,bd=16,tx,tz,sp;
  for(const c of G.W)if(c.st<2){const dd=dist(d.x,d.z,c.x,c.z);if(dd<bd){bd=dd;tgt=c}}
  if(tgt){tx=tgt.x;tz=tgt.z;sp=6.5;if(bd<1.3&&tgt.y<3){tgt.st=2;bcast({t:'ev',k:'bark',x:d.x,z:d.z})}}
  else{let pp=null,pd=1e9;for(const p of PL)if(!p.sleep){const dd=dist(d.x,d.z,p.x,p.z);if(dd<pd){pd=dd;pp=p}}
    if(pp&&pd>3.5){tx=pp.x+1;tz=pp.z+1;sp=pd>8?5.5:3}
    else{d.cd-=dt;if(d.cd<=0){d.cd=2+Math.random()*3;d.tx=d.x+(Math.random()-.5)*5;d.tz=d.z+(Math.random()-.5)*5}tx=d.tx;tz=d.tz;sp=1.3}}
  const dd=dist(d.x,d.z,tx,tz);
  if(dd>.25){const s=Math.min(sp*dt,dd),ox=d.x,oz=d.z;d.x+=(tx-d.x)/dd*s;d.z+=(tz-d.z)/dd*s;collide(d,.3,G.up);if(!allowed(d.x,d.z,G.up,.3)){d.x=ox;d.z=oz;d.cd=0}d.yaw=Math.atan2(-(tx-ox),-(tz-oz));d.run=sp>2?2:1}else d.run=0;
}
function finish(){
  G.stage=2;
  const stats=Object.values(G.P).map(p=>({id:p.id,name:(meta[p.id]||{}).name||'?',...p.st}));
  bcast({t:'ev',k:'win',time:G.clock,coins:G.coins,day:G.day,stats});
}
const r2=v=>Math.round(v*100)/100;
function snap(){
  return{t:'st',s:G.stage,ck:G.clock|0,co:G.coins,oi:G.oi,od:G.od,ord:G.orders,fd:G.feed,up:Object.keys(G.up).join(','),hr:+G.hour.toFixed(3),day:G.day,mx:maxEnergy(),wx:G.weather,rb:G.rb>0?1:0,sp:G.sp?{n:G.sp.n,q:G.sp.q,d:G.sp.d,t:Math.ceil(G.sp.t),r:G.sp.reward}:null,dog:G.up.dog&&G.dog?[r2(G.dog.x),r2(G.dog.z),r2(G.dog.yaw),G.dog.run]:null,TR:G.TR.map(T=>T.fr),CW:G.CW.map(c=>[r2(c.x),r2(c.z),r2(c.yaw),c.milk]),
    P:Object.values(G.P).map(p=>[p.id,r2(p.x),r2(p.z),r2(p.yaw),p.sw>0?1:0,p.water,p.bag,p.tool,p.own,Math.floor(p.en),p.sleep,p.dur,p.seeds,p.out.hat+','+p.out.top+','+p.out.acc,p.cos.join(','),p.dn||0,r2(p.jy||0),p.fert||0,p.bal||0,p.boost>0?1:0,p.bait||0,p.vown||0,Math.round(p.fuel??100),p.vh||0,capOf(p),p.pest||0,p.pet||0,p.tix||0,p.pass===G.day?1:0,p.pown||0,vpStr(p),p.pas||'']),JB:G.jobs.map(j=>[j.id,j.h,j.q,Math.ceil(j.t),j.r]),CH:G.chest,CS:G.cseeds,PG:G.PG.map(g=>[r2(g.x),r2(g.z),r2(g.yaw)]),SH:G.SH.map(c=>[r2(c.x),r2(c.z),r2(c.yaw),c.wool]),pfd:G.pfd,pt:[G.paint.w,G.paint.r,G.paint.d],hv:G.hive.n,
    F:G.F.map(f=>f.st+3*f.sg+12*f.wet+24*f.ty+384*(f.gold?1:0)+768*(f.pest?1:0)),
    K:G.K.map(k=>[r2(k.x),r2(k.z),r2(k.yaw)]),E:G.E.map(e=>[e.id,r2(e.x),r2(e.z),e.i||EGGI]),W:G.W.map(c=>[c.id,r2(c.x),r2(c.y),r2(c.z),c.st])};
}
function bcastRoster(){bcast({t:'ro',m:meta,h:myId})}
function bcast(o){if(!isHost)return;for(const id in conns){const c=conns[id];if(c&&c.open){try{c.send(o)}catch(e){}}}if(o.t!=='st')onMsg(o)}
function sendTo(id,o){if(id===myId)onMsg(o);else{const c=conns[id];if(c&&c.open){try{c.send(o)}catch(e){}}}}
function hostRecv(id,o){QACT=id;if(o&&o.t==='qclaim'&&G.P[id]){qClaim(G.P[id],o);return}if(o&&o.t==='qreroll'&&G.P[id]){qReroll(G.P[id],o.i);return}
  if(!o||typeof o!=='object')return;
  if(o.t==='hello'){
    if(meta[id])return;
    if(Object.keys(meta).length>=MAXP){const c=conns[id];if(c){c.send({t:'full'});setTimeout(()=>c.close(),400)}delete conns[id];return}
    const used=Object.values(meta).map(m=>m.color);let col=COLORS.includes(o.color)?o.color:COLORS[0];
    if(used.includes(col))col=COLORS.find(c=>!used.includes(c))||col;
    meta[id]={name:cleanName(o.name),color:col,hair:HAIRS.includes(o.hair)?o.hair:HAIRS[0],look:validLook(o.look),mic:false,ready:false};
    addPlayer(id);bcastRoster();bcast({t:'sys',m:meta[id].name+' đã vào phòng'});return;
  }
  if(!meta[id])return;
  const p=G.P[id];
  if(o.t==='in'&&p){
    p._ox=p.x;p._oz=p.z;
    if(!p.sleep&&o.s===G.tpSeq&&isFinite(o.x)&&isFinite(o.z)&&allowed(+o.x,+o.z,G.up,.2)){p.x=+o.x;p.z=+o.z;collide(p,.35,G.up)}
    if(isFinite(o.yaw))p.yaw=+o.yaw;
    p.dn=p.sleep?0:Math.max(0,Math.min(DANCEN,o.dn|0));p.jy=isFinite(o.jy)?clamp(+o.jy,0,22):0;
    {const v=o.vh|0;p.vh=v>0&&v<4&&(p.vown>>v&1)&&!p.sleep&&p.jy<2?v:0;if(p.vh===2){const d=dist(p._ox,p._oz,p.x,p.z);if(d<5)p.fuel=Math.max(0,(p.fuel??100)-d*.15)}}
    {const t=o.tool|0;p.tool=(t>=0&&t<TOOLS.length)||(t>=100&&t<100+NC)||t===90?t:0}
    applyActs(p,o.a|0,o.e|0,o.seed|0,o.tp);
  }
  if(o.t==='wake'&&p&&p.sleep){p.sleep=0;bcast({t:'ev',k:'wake',id})}
  if(o.t==='eat'&&p&&!p.sleep)eat(p,o.i);
  if(o.t==='fish'&&p&&!p.sleep)catchFish(p);
  if(o.t==='bug'&&p&&!p.sleep&&BUGI[o.k]!==undefined){const now=Date.now();if(p.tool!==9||!(p.own>>9&1)||(p.dur[9]||0)<=0||now-(p.bugT||0)<900)return;p.bugT=now;if(!addBag(p,BUGI[o.k],1)){msgTo(p.id,'Giỏ đầy rồi!');return}wear(p,9);bcast({t:'ev',k:'bug',id:p.id,b:o.k,x:p.x,z:p.z})}
  if(o.t==='buy')buy(id,String(o.cat),String(o.k));
  if(o.t==='ride'&&p&&!p.sleep){const k=String(o.k),w=nearWhat(p.x,p.z);if(!(RIDEK.includes(k)||RIDEA[k])||!(w===k||w==='ride:'+k))return;
    if(p.pass===G.day){bcast({t:'ev',k:'rideok',id,r:k,pass:1});return}if((p.tix||0)<1){msgTo(id,'🎟️ Bạn hết vé rồi! Mua vé ở Quầy bán vé cạnh cổng Khu vui chơi.');return}p.tix--;bcast({t:'ev',k:'rideok',id,r:k})}
  if(o.t==='savereq'&&p&&G.stage===1){const now=Date.now();if(now-(p._svT||0)>8000){p._svT=now;sendTo(id,{t:'savedata',d:buildSave()})}}
  if(o.t==='pass'&&p){const d=String(o.d||'');if(!d){if(p.pas){p.pas='';bcast({t:'ev',k:'pass',id,d:0})}}else{const q=G.P[d];if(q&&d!==id&&(q.vh===1||q.vh===2)&&!p.vh&&dist(p.x,p.z,q.x,q.z)<4&&!Object.values(G.P).some(r=>r.pas===d)){p.pas=d;bcast({t:'ev',k:'pass',id,d})}}}
  if(o.t==='vpark'&&p){const v=o.v|0;if(v>0&&v<4&&(p.vown>>v&1)&&isFinite(+o.x)&&isFinite(+o.z)&&dist(+o.x,+o.z,p.x,p.z)<6){p.vp=p.vp||{};p.vp[v]=[+o.x,+o.z,+o.y||0]}}
  if(o.t==='pdoor'&&p&&!p.sleep){const i=o.i|0,d=DOORS[i];if(d&&dist(p.x,p.z,d.x,d.z)<2.4){const k='do'+i;if(G.up[k])delete G.up[k];else G.up[k]=1;bcast({t:'ev',k:'pdoor',i,o:G.up[k]?1:0,id})}}
  if(o.t==='chat'){const m=String(o.m||'').slice(0,120).trim();if(m)bcast({t:'chat',id,m})}
  if(o.t==='emo')bcast({t:'emo',id,e:clamp(o.e|0,0,EMOTES.length-1)});
  if(o.t==='ping')bcast({t:'ping',id,x:clamp(+o.x||0,-60,60),z:clamp(+o.z||0,-60,60)});
  if(o.t==='mic'){meta[id].mic=!!o.on;bcastRoster()}
  if(o.t==='ready'&&G.stage===0){meta[id].ready=!!o.on;bcastRoster()}
}
const cleanName=s=>String(s||'').replace(/\s+/g,' ').trim().slice(0,14)||'Nông Dân';


FENCEB=segBoxes([[WB.x1,WB.z1,WB.x2,WB.z1],[WB.x1,WB.z2,-1.6,WB.z2],[1.6,WB.z2,WB.x2,WB.z2],[WB.x1,WB.z1,WB.x1,WB.z2],[WB.x2,WB.z1,WB.x2,WB.z2],
  [MKT.x1,MKT.z1,-3.2,MKT.z1],[3.2,MKT.z1,MKT.x2,MKT.z1],[MKT.x1,MKT.z2,MKT.x2,MKT.z2],[MKT.x1,MKT.z1,MKT.x1,MKT.z2],[MKT.x2,MKT.z1,MKT.x2,LIVC.z1],[MKT.x2,LIVC.z2,MKT.x2,MKT.z2],
  [LIV.x1,LIV.z1,LIV.x2,LIV.z1],[LIV.x1,LIV.z2,LIV.x2,LIV.z2],[LIV.x2,LIV.z1,LIV.x2,LIV.z2],[LIV.x1,LIV.z1,LIV.x1,LIVC.z1],[LIV.x1,LIVC.z2,LIV.x1,LIV.z2],
  [FP.x1,FP.z1,FPX-3.2,FP.z1],[FPX+3.2,FP.z1,FP.x2,FP.z1],[FP.x1,FP.z2,FP.x2,FP.z2],[FP.x1,FP.z1,FP.x1,FP.z2],[FP.x2,FP.z1,FP.x2,FP.z2]]);
// rào chuồng heo, bãi cừu, chuồng ở chợ gia súc và công viên thú cưng (chừa chỗ cho cửa)
FENCEB.push(...segBoxes([[PIGPEN.x1,PIGPEN.z1,PIGPEN.x2,PIGPEN.z1],[PIGPEN.x1,PIGPEN.z1,PIGPEN.x1,PIGPEN.z2],[PIGPEN.x2,PIGPEN.z1,PIGPEN.x2,PIGPEN.z2],[PIGPEN.x1,PIGPEN.z2,-24.1,PIGPEN.z2],[-21.9,PIGPEN.z2,PIGPEN.x2,PIGPEN.z2],
  [SHEEPF.x1,SHEEPF.z1,SHEEPF.x2,SHEEPF.z1],[SHEEPF.x1,SHEEPF.z2,SHEEPF.x2,SHEEPF.z2],[SHEEPF.x2,SHEEPF.z1,SHEEPF.x2,5.3],[SHEEPF.x2,7.7,SHEEPF.x2,SHEEPF.z2],[SHEEPF.x1,SHEEPF.z1,SHEEPF.x1,5.3],[SHEEPF.x1,7.7,SHEEPF.x1,SHEEPF.z2],
  ...Object.values(LIVPEN).flatMap(P=>[[P.x1,P.z1,P.x2,P.z1],[P.x1,P.z1,P.x1,P.z2],[P.x2,P.z1,P.x2,P.z2],[P.x1,P.z2,(P.x1+P.x2)/2-1,P.z2],[(P.x1+P.x2)/2+1,P.z2,P.x2,P.z2]]),
  [PETP.x1,PETP.z1,PETP.x2,PETP.z1],[PETP.x1,PETP.z1,PETP.x1,PETP.z2],[PETP.x2,PETP.z1,PETP.x2,PETP.z2],[PETP.x1,PETP.z2,66,PETP.z2],[70,PETP.z2,PETP.x2,PETP.z2]]),
  {x1:PHOUSE.x-3.6,x2:PHOUSE.x+3.6,z1:PHOUSE.z-2.3,z2:PHOUSE.z+2.3},{x1:PHOUSE.x-1.6,x2:PHOUSE.x+1.6,z1:PHOUSE.z+2.5,z2:PHOUSE.z+3.1},{x1:PBOWL.x-.9,x2:PBOWL.x+.9,z1:PBOWL.z-.9,z2:PBOWL.z+.9},
  {x1:CX-7.1,x2:CX-5.3,z1:CITY.z1-.9,z2:CITY.z1+.9},{x1:CX+5.3,x2:CX+7.1,z1:CITY.z1-.9,z2:CITY.z1+.9},{x1:-2.75,x2:-1.85,z1:WB.z2-.45,z2:WB.z2+.45},{x1:1.85,x2:2.75,z1:WB.z2-.45,z2:WB.z2+.45});
/* ================== KẾT NỐI MẠNG ================== */
function status(m){$('#status').textContent=m}
function genCode(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<5;i++)s+=A[Math.random()*A.length|0];return s}
function ensurePeer(){return new Promise((res,rej)=>{if(window.Peer)return res();status('Đang tải thư viện mạng…');const sc=document.createElement('script');sc.src='https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';sc.onload=()=>window.Peer?res():rej();sc.onerror=()=>rej();document.head.appendChild(sc)})}
const PERR={'network':'Mất kết nối tới máy chủ ghép phòng.','server-error':'Máy chủ ghép phòng đang lỗi, thử lại sau ít phút.','browser-incompatible':'Trình duyệt không hỗ trợ chơi qua mạng. Hãy dùng Chrome hoặc Edge.','socket-error':'Không mở được kết nối tới máy chủ ghép phòng.','socket-closed':'Kết nối tới máy chủ ghép phòng bị đóng.','webrtc':'Mạng đang chặn kết nối trực tiếp giữa các máy. Thử đổi mạng khác (ví dụ 4G).','unavailable-id':'Mã phòng bị trùng, thử lại.','peer-unavailable':'Không tìm thấy phòng này.'};
const perr=e=>PERR[e&&e.type]||('Lỗi kết nối: '+((e&&e.type)||e));
const NOLIB='Không tải được thư viện mạng PeerJS. Kiểm tra Internet, tắt trình chặn quảng cáo rồi thử lại.';
function readMe(){me.name=cleanName($('#nameIn').value);try{localStorage.setItem('ttbt-me',JSON.stringify(me))}catch(e){}}
let roomCode='',busy=false;
async function createRoom(tries=0){
  if(busy&&!tries)return;busy=true;readMe();ac();
  try{await ensurePeer()}catch(e){busy=false;status(NOLIB);return}
  roomCode=genCode();status('Đang tạo phòng…');
  peer=new Peer(PREFIX+roomCode,ICE);
  const to=setTimeout(()=>{if(!myId){busy=false;status('Không kết nối được máy chủ ghép phòng. Thử lại, đổi mạng, hoặc bấm “Chơi thử một mình”.')}},15000);
  peer.on('open',id=>{clearTimeout(to);isHost=true;myId=id;hostId=id;
    meta[id]={name:me.name,color:me.color,hair:me.hair,look:me.look||'',mic:false,ready:true};initFarm();addPlayer(id);
    enterRoom();bcastRoster();onMsg({t:'sys',m:'Phòng đã tạo. Gửi mã '+roomCode+' cho bạn bè (tối đa 5 người).'})});
  peer.on('error',e=>{
    if(e.type==='unavailable-id'&&tries<4){clearTimeout(to);peer.destroy();createRoom(tries+1);return}
    if(!myId){clearTimeout(to);busy=false;status(perr(e))}else toast(perr(e));
  });
  peer.on('connection',c=>{
    c.on('open',()=>{conns[c.peer]=c});
    c.on('data',o=>{conns[c.peer]=c;hostRecv(c.peer,o)});
    c.on('close',()=>{if(meta[c.peer]||G.P[c.peer])removePlayer(c.peer)});
    c.on('error',()=>{});
  });
  setupCalls();
  peer.on('disconnected',()=>{try{peer&&peer.reconnect()}catch(e){}});
}
async function joinRoom(){
  if(busy)return;readMe();ac();
  const code=$('#codeIn').value.trim().toUpperCase();
  if(code.length!==5){status('Mã phòng gồm 5 ký tự.');return}
  busy=true;
  try{await ensurePeer()}catch(e){busy=false;status(NOLIB);return}
  roomCode=code;status('Đang tìm phòng '+code+'…');
  peer=new Peer(ICE);
  const fail=m=>{busy=false;status(m);try{peer&&peer.destroy()}catch(x){}peer=null;myId=null;hostConn=null};
  const to=setTimeout(()=>{if(!V)fail('Không vào được phòng '+code+'. Kiểm tra lại mã, nhờ chủ phòng giữ trang mở, hoặc thử đổi mạng.')},20000);
  peer.on('open',id=>{
    myId=id;status('Đã kết nối, đang vào phòng '+code+'…');
    hostConn=peer.connect(PREFIX+code,{serialization:'json'});
    hostConn.on('open',()=>hostConn.send({t:'hello',name:me.name,color:me.color,hair:me.hair,look:me.look||''}));
    hostConn.on('data',o=>{if(o&&o.t==='st'&&!V){clearTimeout(to);onMsg(o);enterRoom();return}onMsg(o)});
    hostConn.on('close',()=>{if(V)lost('Chủ phòng đã thoát hoặc mất kết nối.')});
    hostConn.on('error',e=>{if(!V){clearTimeout(to);fail(perr(e))}});
  });
  peer.on('error',e=>{if(!V){clearTimeout(to);fail(e.type==='peer-unavailable'?'Không tìm thấy phòng '+code+'. Kiểm tra lại mã, hoặc phòng đã đóng.':perr(e))}});
  setupCalls();
  peer.on('disconnected',()=>{try{peer&&peer.reconnect()}catch(e){}});
}
function playSolo(){
  if(busy)return;readMe();ac();isHost=true;myId='solo-'+genCode();hostId=myId;roomCode='CHƠI ĐƠN';
  meta[myId]={name:me.name,color:me.color,hair:me.hair,look:me.look||'',mic:false,ready:true};initFarm();addPlayer(myId);
  enterRoom();bcastRoster();onMsg({t:'sys',m:'Chế độ chơi một mình (không dùng mạng). Bấm “Bắt đầu mùa vụ” để ra đồng.'});
}
function lost(m){toast(m,8000);banner('Mất kết nối',4000);addLog(null,null,m+' Bấm “Rời phòng” hoặc tải lại trang để chơi tiếp.')}
function sendHost(o){if(isHost)hostRecv(myId,o);else if(hostConn&&hostConn.open){try{hostConn.send(o)}catch(e){}}}
setInterval(()=>{if(!isHost&&hostConn&&hostConn.open&&V&&L.init)sendHost({t:'in',x:r2(L.x),z:r2(L.z),yaw:+L.yaw.toFixed(3),a:actA,e:actE,tp:aimIdx,seed:seedSel,tool:toolSel,dn:myDance,jy:r2((L.y||0)+(L.fl||0)),vh:myVeh,s:L.seq})},60);

/* ================== GIỌNG NÓI (MIC) ================== */
let micStream=null,deaf=false;const outCalls={},audios={},meters={};let localMeter=null;
function setupCalls(){peer.on('call',call=>{try{call.answer()}catch(e){return}call.on('stream',s=>attachAudio(call.peer,s));call.on('close',()=>detachAudio(call.peer));call.on('error',()=>detachAudio(call.peer))})}
function attachAudio(id,s){let a=audios[id];if(!a){a=document.createElement('audio');a.autoplay=true;a.playsInline=true;document.body.appendChild(a);audios[id]=a}
  if(a.srcObject!==s){a.srcObject=s;a.muted=deaf;a.play().catch(()=>{});meters[id]=makeMeter(s)}}
function detachAudio(id){const a=audios[id];if(a){a.srcObject=null;a.remove()}delete audios[id];delete meters[id]}
function makeMeter(s){const A=ac();if(!A)return null;try{const src=A.createMediaStreamSource(s),an=A.createAnalyser();an.fftSize=512;src.connect(an);return{an,buf:new Uint8Array(an.fftSize)}}catch(e){return null}}
function level(m){if(!m)return 0;m.an.getByteTimeDomainData(m.buf);let s=0;for(const v of m.buf){const d=(v-128)/128;s+=d*d}return Math.sqrt(s/m.buf.length)}
const talking=id=>(id===myId?level(localMeter):level(meters[id]))>.035;
async function toggleMic(){
  ac();
  if(micStream){micStream.getTracks().forEach(t=>t.stop());micStream=null;localMeter=null}
  else{
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){toast('Trình duyệt này không cho dùng mic. Thử Chrome/Edge.');return}
    try{micStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}
    catch(e){toast('Không mở được mic: hãy cho phép quyền micro trên trình duyệt.');return}
    localMeter=makeMeter(micStream);
  }
  sendHost({t:'mic',on:!!micStream});voiceSync();
  for(const b of[$('#micBtn'),$('#micBtn2')]){b.className=micStream?'on':'off';b.querySelector('span').textContent='Mic: '+(micStream?'Bật':'Tắt')}
}
function voiceSync(){
  if(!peer)return;
  for(const id in meta){if(id===myId||!micStream||outCalls[id])continue;
    try{const c=peer.call(id,micStream);if(c){outCalls[id]=c;c.on('close',()=>{if(outCalls[id]===c)delete outCalls[id]});c.on('error',()=>{if(outCalls[id]===c)delete outCalls[id]})}}catch(e){}}
  for(const id in outCalls)if(!meta[id]||!micStream){try{outCalls[id].close()}catch(e){}delete outCalls[id]}
  for(const id in audios)if(!meta[id])detachAudio(id);
}
function toggleDeaf(){deaf=!deaf;for(const id in audios)audios[id].muted=deaf;const b=$('#spkBtn');b.className=deaf?'off':'on';b.querySelector('span').textContent='Loa: '+(deaf?'Tắt':'Bật')}

/* ================== ÂM THANH ================== */
let AC=null,sfxGain=null,musGain=null,dryBus=null,revIn=null;
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();setupBus()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function tone(f,d,type='sine',v=.12,f2,delay=0){const a=AC;if(!a)return;const t0=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+d);g.gain.setValueAtTime(v,t0);g.gain.exponentialRampToValueAtTime(.001,t0+d);o.connect(g);g.connect(sfxGain||a.destination);o.start(t0);o.stop(t0+d+.03)}
function noise(d,v=.15,fq=800,delay=0){const a=AC;if(!a)return;const n=a.createBufferSource(),b=a.createBuffer(1,Math.max(1,a.sampleRate*d|0),a.sampleRate),ch=b.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=(Math.random()*2-1)*(1-i/ch.length);n.buffer=b;const f=a.createBiquadFilter();f.frequency.value=fq;const g=a.createGain();g.gain.value=v;n.connect(f);f.connect(g);g.connect(sfxGain||a.destination);n.start(a.currentTime+delay)}
const SFX={
  till:()=>{noise(.18,.35,350);tone(110,.12,'sine',.15,60)},
  sleep:()=>[392,330,262].forEach((f,i)=>tone(f,.5,'sine',.06,0,i*.3)),wake:()=>tone(523,.2,'triangle',.06,784),
  morning:()=>[523,659,784,1046].forEach((f,i)=>tone(f,.25,'triangle',.08,0,i*.15)),
  zone:()=>[392,523,659,784,1046].forEach((f,i)=>tone(f,.2,'triangle',.1,0,i*.09)),drop:()=>{},
  deny:()=>tone(220,.15,'square',.04,180),
  plant:()=>{noise(.08,.12,1500);tone(600,.08,'sine',.06,900,.05)},
  water:()=>{noise(.5,.18,2600);noise(.3,.1,5000,.1)},
  fill:()=>{noise(.8,.2,1800);tone(300,.4,'sine',.05,600)},
  harvest:()=>{tone(520,.08,'triangle',.12,780);tone(1040,.14,'triangle',.08,0,.07)},
  feed:()=>{noise(.4,.18,4000)},
  lay:()=>{},egg:()=>{tone(880,.08,'triangle',.08);tone(1320,.1,'triangle',.06,0,.06)},
  deliver:()=>[784,988,1318].forEach((f,i)=>tone(f,.12,'triangle',.08,0,i*.06)),
  order:()=>[523,659,784,1046,784,1046,1318].forEach((f,i)=>tone(f,.2,'triangle',.1,0,i*.1)),
  crow:()=>{tone(700,.18,'sawtooth',.05,420);tone(650,.2,'sawtooth',.05,380,.25)},land:()=>{},
  eaten:()=>tone(330,.4,'sawtooth',.05,160),
  shoo:()=>{noise(.2,.15,1200);tone(650,.15,'sawtooth',.04,900)},
  buy:()=>[659,880,1318].forEach((f,i)=>tone(f,.15,'triangle',.1,0,i*.08)),
  win:()=>[523,659,784,1046,784,1046,1318,1568].forEach((f,i)=>tone(f,.25,'triangle',.1,0,i*.12)),
  ping:()=>tone(1200,.12,'sine',.07,900),chat:()=>tone(700,.06,'sine',.05),
  swing:()=>noise(.1,.06,2200),step:()=>noise(.05,.035,500+Math.random()*300),
  cluck:v=>{tone(900,.06,'square',.03*v,600);tone(820,.07,'square',.025*v,500,.1)}
};
/* ---- nhạc nền violin đồng quê (máy tự tấu) ---- */
function setupBus(){
  const a=AC;sfxGain=a.createGain();sfxGain.gain.value=SET.sfx;sfxGain.connect(a.destination);
  musGain=a.createGain();musGain.gain.value=0;musGain.connect(a.destination);
  const comp=a.createDynamicsCompressor();comp.threshold.value=-20;comp.ratio.value=3;comp.connect(musGain);
  const conv=a.createConvolver(),len=a.sampleRate*3|0,ir=a.createBuffer(2,len,a.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2)}
  conv.buffer=ir;revIn=a.createGain();revIn.gain.value=.6;revIn.connect(conv);const wet=a.createGain();wet.gain.value=.5;conv.connect(wet);wet.connect(comp);
  dryBus=a.createGain();dryBus.gain.value=.7;dryBus.connect(comp);musicLevel();
}
function musicLevel(){if(!musGain||!AC)return;const inW=V&&V.s>=1;musGain.gain.setTargetAtTime(SET.music*(inW?.5:1)*1.1,AC.currentTime,.8);const q=$('#musicQuick');if(q)q.textContent='Nhạc: '+(SET.music>0?'Bật':'Tắt')}
const mf=m=>440*Math.pow(2,(m-69)/12);
function violin(t,m,dur){
  const a=AC,f=mf(m),end=t+dur+.6;
  const g=a.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+.2);g.gain.setValueAtTime(.05,t+Math.max(.22,dur-.05));g.gain.linearRampToValueAtTime(0,t+dur+.5);
  const hp=a.createBiquadFilter();hp.type='highpass';hp.frequency.value=200;
  const body=a.createBiquadFilter();body.type='peaking';body.frequency.value=1050;body.gain.value=6;body.Q.value=1.1;
  const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;lp.Q.value=.7;
  const vib=a.createOscillator();vib.frequency.value=5.2;const vg=a.createGain();vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(f*.0055,t+.5);vib.connect(vg);
  for(const det of[-5,5]){const o=a.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=det;vg.connect(o.frequency);o.connect(hp);o.start(t);o.stop(end)}
  hp.connect(body);body.connect(lp);lp.connect(g);g.connect(dryBus);g.connect(revIn);vib.start(t);vib.stop(end);
}
function strings(t,notes,dur,vol){
  const a=AC,g=a.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+dur*.35);g.gain.setValueAtTime(vol,t+dur*.75);g.gain.linearRampToValueAtTime(0,t+dur+1.1);
  const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=850;lp.connect(g);g.connect(dryBus);g.connect(revIn);
  for(const m of notes)for(const det of[-7,6]){const o=a.createOscillator();o.type='sawtooth';o.frequency.value=mf(m);o.detune.value=det;o.connect(lp);o.start(t);o.stop(t+dur+1.2)}
}
function pluck(t,m){const a=AC,o=a.createOscillator(),g=a.createGain(),lp=a.createBiquadFilter();o.type='triangle';o.frequency.value=mf(m);lp.type='lowpass';lp.frequency.value=1800;g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.001,t+.9);o.connect(lp);lp.connect(g);g.connect(dryBus);g.connect(revIn);o.start(t);o.stop(t+1)}
const BEAT=60/58;
// G – D – Em – C – G – Am – D – G
const CH=[[43,[59,62,67]],[42,[57,62,66]],[40,[59,64,67]],[48,[60,64,67]],[43,[59,62,67]],[45,[57,60,64]],[50,[57,62,66]],[43,[59,62,67]]];
const hn=n=>[[n,2]],qn=(a,b)=>[[a,1],[b,1]];
const PHR=[
  [hn(71),hn(69),hn(67),hn(64),hn(62),hn(64),hn(66),hn(67)],
  [qn(74,71),qn(69,66),qn(67,71),qn(72,67),qn(71,74),qn(72,69),qn(66,69),hn(67)],
  [[[74,1.5],[76,.5]],qn(78,74),hn(76),qn(72,76),qn(74,71),qn(72,76),[[74,1],[72,.5],[71,.5]],hn(71)],
  [qn(67,71),qn(74,69),qn(71,67),qn(64,67),qn(71,74),qn(76,72),qn(69,74),hn(79)]
];
const ORDER=[-1,0,1,2,3,1,2,-1];
let musT=0,musIdx=0;
function musTick(){
  if(!AC||!musGain||AC.state!=='running'||SET.music<=0)return;
  const now=AC.currentTime;if(musT<now+.05)musT=now+.15;
  while(musT<now+1.6){
    const cyc=Math.floor(musIdx/8),slot=musIdx%8,ph=ORDER[cyc%ORDER.length],[bass,tri]=CH[slot],dur=2*BEAT;
    strings(musT,tri,dur,.013);strings(musT,[bass],dur,.028);
    tri.forEach((m,i)=>pluck(musT+i*BEAT*.5,m+12));
    if(ph>=0){let tt=musT;for(const[n,b]of PHR[ph][slot]){violin(tt,n,b*BEAT*.96);tt+=b*BEAT}}
    musT+=dur;musIdx++;
  }
}
setInterval(musTick,250);
addEventListener('pointerdown',()=>{ac();musicLevel()},true);
addEventListener('keydown',()=>{ac()},true);

/* ================== NHẬN TIN NHẮN ================== */
const bubbles={},pings=[];
function nm(id){return(meta[id]||{}).name||'?'}
function onMsg(o){
  if(!o||typeof o!=='object')return;
  switch(o.t){
    case'savedata':gotSave(o.d);break;case'qs':gotQ(o.q);break;case'st':V=o;if(!L.init){const p=o.P.find(p=>p[0]===myId);if(p){L.x=p[1];L.z=p[2];L.yaw=p[3];CAM.yaw=p[3];L.init=true}}break;
    case'tp':{const q=o.pos&&o.pos[myId];if(q){L.x=q[0];L.z=q[1];L.yaw=q[2];CAM.yaw=q[2];L.init=true}if(o.s)L.seq=o.s;break}
    case'ro':meta=o.m||{};hostId=o.h;renderRoster();voiceSync();break;
    case'chat':addLog(nm(o.id),(meta[o.id]||{}).color,o.m);bubbles[o.id]={m:o.m,t:performance.now()};if(o.id!==myId)SFX.chat();break;
    case'emo':bubbles[o.id]={m:EMOTES[o.e]||'',t:performance.now(),big:1};break;
    case'ping':pings.push({x:o.x,z:o.z,id:o.id,t:performance.now()});SFX.ping();break;
    case'sys':addLog(null,null,o.m);break;
    case'msg':toast(o.m,2600);SFX.deny();break;
    case'full':status('Phòng đã đủ 5 người rồi!');break;
    case'ev':onEv(o);break;
  }
}
function onEv(e){
  if(typeof lifeEv==='function')lifeEv(e);
  if(e.k==='stage'){if(e.s===0)$('#endOv').style.display='none';
    if(e.s===1){banner('Mùa vụ bắt đầu!',2200);toolSel=0;seedSel=0;setTimeout(()=>toast('Quỹ chung '+(e.coins||0)+' xu. Mỗi người có sẵn vài hạt cà rốt và xà lách. Ra Cửa hàng mua dụng cụ trước nhé!',6500),2300);
      let seen=false;try{seen=!!localStorage.getItem('ttbt2-help');localStorage.setItem('ttbt2-help','1')}catch(x){}if(!seen)$('#helpOv').style.display='flex'}
    lastBoard='';musicLevel();return}
  const s=SFX[e.k];if(s)s();
  if(e.k==='till')burst(e.x,e.z,0x7a4f2c,12,.2);
  if(e.k==='plant')burst(e.x,e.z,0x9be07a,6,.2);
  if(e.k==='water')burst(e.x,e.z,0x6cc4ff,16,.6);
  if(e.k==='fill')burst(e.x,e.z,0x6cc4ff,12,1);
  if(e.k==='harvest')burst(e.x,e.z,CROPS[e.ty]?CROPS[e.ty].c:0xffffff,14,.6);
  if(e.k==='feed')burst(e.x,e.z,0xe8c66a,12,.6);
  if(e.k==='egg')burst(e.x,e.z,0xfff6e0,8,.3);
  if(e.k==='deliver'){burst(e.x,e.z,0xffd23f,16,1.2);if(e.id===myId)toast((e.gave?'Đã giao '+e.gave+' món cho đơn hàng. ':'')+(e.sold?'Bán '+e.sold+' món dư được '+e.coins+' xu.':''),3200)}
  if(e.k==='order'){banner('Xong đơn: '+e.n,2600);addLog(null,null,'Hoàn thành “'+e.n+'”, thưởng '+e.reward+' xu!');
    const nc=CROPS.filter(c=>c.tier===e.i+1),zs=ZK.filter(k=>ZONES[k].req===e.i+1);
    setTimeout(()=>toast([nc.length?'Mở khóa hạt giống: '+nc.map(c=>c.e+' '+c.n).join(', '):'',zs.length?'Có thể mua khu đất mới: '+zs.map(k=>ZONES[k].n).join(', '):''].filter(Boolean).join(' · ')||'Tiếp tục đơn tiếp theo!',5000),2600)}
  if(e.k==='crow')addLog(null,null,'Có quạ đang bay tới ruộng!');
  if(e.k==='land')toast('Quạ đang ăn '+CROPS[e.ty].n.toLowerCase()+'! Chạy ra vẫy tay đuổi nó đi!',2500);
  if(e.k==='eaten'){addLog(null,null,'Quạ đã ăn mất một luống '+CROPS[e.ty].n.toLowerCase()+'.');burst(e.x,e.z,0x222222,10,.5)}
  if(e.k==='shoo')addLog(null,null,nm(e.id)+' đã đuổi quạ đi!');
  if(e.k==='buy'){addLog(null,null,nm(e.id)+' đã mua: '+e.n);if(e.id===myId&&e.cat==='tool'&&e.ti){toolSel=e.ti;updSlots(true)}if(e.id===myId&&e.cat==='seed'&&toolSel<100){toolSel=100+e.ty;updSlots(true)}}
  if(e.k==='zone'){addLog(null,null,nm(e.id)+' đã mở khu: '+e.n+'!');banner('Mở khu mới: '+e.n,2800)}
  if(e.k==='house'&&e.re){addLog(null,null,nm(e.id)+' đã đổi nhà sang kiểu: '+e.n);banner('Nhà mới: '+e.n,2500);SFX.zone()}
  else if(e.k==='house'){addLog(null,null,nm(e.id)+' đã nâng cấp nhà: '+e.n+' (cấp '+e.lv+')!');banner('Nhà mới: '+e.n,2800);SFX.zone();setTimeout(()=>toast('Nhà cấp '+e.lv+': có thêm nội thất mới trong Cửa hàng → Nội thất',4000),2800)}
  if(e.k==='sleep')addLog(null,null,nm(e.id)+' đi ngủ…');
  if(e.k==='wake'&&e.id===myId&&e.full)toast('Bạn đã ngủ đủ, sức lực đầy!',2500);
  if(e.k==='morning'){banner('Ngày '+e.day+' bắt đầu!',2400);addLog(null,null,'Cả đội ngủ ngon, trời đã sáng. Sức lực hồi đầy!')}
  if(e.k==='eat'&&e.id===myId)toast('Ăn 1 '+ITN[e.i].toLowerCase()+': +'+e.g+' sức lực',1800);
  if(e.k==='win')showEnd(e);
}
function addLog(name,color,m){
  const d=document.createElement('div');d.dataset.t=Date.now();
  if(name===null){d.className='sys';d.textContent=m}
  else{const b=document.createElement('b');b.textContent=name+': ';b.style.color=new THREE.Color(color||'#333').lerp(new THREE.Color(0),.45).getStyle();d.appendChild(b);d.appendChild(document.createTextNode(m))}
  for(const Lg of[$('#log'),$('#log2')]){Lg.appendChild(Lg===$('#log')?d:d.cloneNode(true));while(Lg.children.length>80)Lg.firstChild.remove();Lg.scrollTop=Lg.scrollHeight}
}
let bannerT=0;function banner(m,ms){const b=$('#banner');b.textContent=m;b.classList.add('show');clearTimeout(bannerT);bannerT=setTimeout(()=>b.classList.remove('show'),ms)}
let toastT=0;function toast(m,ms=3500){const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(toastT);toastT=setTimeout(()=>t.style.display='none',ms)}
const MIC_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="#3b8a2a" stroke-width="3" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/></svg>';
function renderRoster(){
  const Lp=$('#plist');Lp.innerHTML='';
  for(const id in meta){const m=meta[id],d=document.createElement('div');d.className='pl';d.dataset.id=id;
    const dot=document.createElement('span');dot.className='dot';dot.style.background=m.color;d.appendChild(dot);
    const n=document.createElement('span');n.textContent=m.name+(id===hostId?' ★':'')+(id===myId?' (bạn)':'');d.appendChild(n);
    if(m.mic){const s=document.createElement('span');s.innerHTML=MIC_SVG;d.appendChild(s.firstChild)}Lp.appendChild(d)}
  const LP=$('#lobPlayers');LP.innerHTML='';const ids=Object.keys(meta);
  for(let i=0;i<MAXP;i++){const id=ids[i],d=document.createElement('div');d.className='pcard'+(id?'':' empty');
    if(!id){d.textContent='Đang chờ bạn bè vào…';LP.appendChild(d);continue}
    const m=meta[id];d.dataset.id=id;const av=document.createElement('span');av.className='avatarDot';av.style.background=m.color;d.appendChild(av);
    const n=document.createElement('span');n.className='nm';n.textContent=m.name+(id===myId?' (bạn)':'');d.appendChild(n);
    if(m.mic){const sp=document.createElement('span');sp.innerHTML=MIC_SVG;d.appendChild(sp.firstChild)}
    const b=document.createElement('span');b.className='badge'+(id===hostId?' host':m.ready?' ok':'');b.textContent=id===hostId?'Chủ phòng':m.ready?'Sẵn sàng':'Chưa sẵn sàng';d.appendChild(b);LP.appendChild(d)}
  $('#lobCount').textContent=ids.length+'/5';
  const nr=ids.filter(id=>id===hostId||meta[id].ready).length,all=nr===ids.length;
  const st=$('#lobStart'),rb=$('#readyBtn');st.style.display=isHost?'':'none';rb.style.display=isHost?'none':'';st.disabled=!all;
  const mine=meta[myId];rb.textContent=mine&&mine.ready?'Đã sẵn sàng':'Sẵn sàng';rb.className='big'+(mine&&mine.ready?' on':'');
  $('#lobNote').textContent=isHost?(all?(ids.length>1?'Cả đội đã sẵn sàng, bấm Bắt đầu mùa vụ!':'Bạn có thể bắt đầu ngay, hoặc chờ bạn bè vào phòng.'):'Đang chờ mọi người bấm Sẵn sàng ('+nr+'/'+ids.length+')'):'Bấm Sẵn sàng rồi chờ chủ phòng bắt đầu.';
}
function showEnd(e){
  const T=e.time|0;$('#endTime').textContent='Thời gian: '+String(T/60|0).padStart(2,'0')+':'+String(T%60).padStart(2,'0')+' · Quỹ cuối mùa: '+e.coins+' xu';
  const B=$('#endBody');B.innerHTML='';
  for(const s of e.stats){const tr=document.createElement('tr');[s.name,s.h,s.w,s.d,s.e,s.c].forEach((v,i)=>{const td=document.createElement('td');td.textContent=v;if(!i)td.style.fontWeight=800;tr.appendChild(td)});B.appendChild(tr)}
  $('#againBtn').style.display=isHost?'':'none';$('#endNote').textContent=isHost?'':'Chờ chủ phòng bấm Chơi lại.';
  setTimeout(()=>{try{document.exitPointerLock()}catch(x){}$('#endOv').style.display='flex'},1800);
}

/* ================== ĐỒ HỌA 3D ================== */
const cv=$('#cv');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:SET.gfx>=1,powerPreference:'default'});
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9fd0ee);scene.fog=new THREE.Fog(0xcfe3ea,40,130);
const camera=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.05,800);camera.rotation.order='YXZ';scene.add(camera);
const hemi=new THREE.HemisphereLight(0xeaf4ff,0x6a7a3a,.75);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff0d0,2.4);sun.shadow.mapSize.set(1024,1024);
{const c=sun.shadow.camera;c.left=-24;c.right=24;c.top=24;c.bottom=-24;c.near=1;c.far=90}
sun.shadow.bias=-.0005;sun.shadow.normalBias=.04;scene.add(sun);scene.add(sun.target);
let lastSh=-1;
function applyQuality(){
  renderer.setPixelRatio(Math.min(2,SET.res*(devicePixelRatio||1)));if(typeof PERF!=="undefined")PERF.r=null;
  const sh=SET.shadow;renderer.shadowMap.enabled=sh>0;sun.castShadow=sh>0;
  const sz=sh===2?2048:1024;if(sun.shadow.mapSize.x!==sz){if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}sun.shadow.mapSize.set(sz,sz)}
  if(lastSh!==sh){lastSh=sh;scene.traverse(o=>{if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true)}})}
  scene.fog.far=SET.far;scene.fog.near=SET.far*.35;camera.far=Math.max(220,SET.far+80);
  camera.fov=SET.fov;renderer.toneMappingExposure=.95*SET.bright/100;
  resize();
}
function applyGfx(){applyQuality();if(typeof window.buildGrass==='function'){window.buildGrass(SET.grass);setTrees(SET.trees);loadSky(SET.sky2k)}}
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
addEventListener('resize',resize);

/* ---- tải tài nguyên miễn phí (có hình thay thế nếu lỗi) ---- */
let loadedN=0,totalN=0,failN=0;
function updLoad(){const el=$('#loadInfo');if(el)el.textContent=loadedN<totalN?'Đang tải đồ họa 3D: '+loadedN+'/'+totalN+' (vẫn có thể vào chơi trước)':(failN?'Đã tải xong ('+failN+' mục dùng hình đơn giản thay thế)':'Đã tải xong đồ họa 3D')}
function track(p){totalN++;updLoad();return p.then(v=>{loadedN++;updLoad();return v},e=>{loadedN++;failN++;updLoad();console.warn('Tải lỗi',e);throw e})}
const TL=new THREE.TextureLoader();TL.setCrossOrigin('anonymous');
function ptex(id,map,rep,srgb){return new Promise((res,rej)=>TL.load(`${PH}/Textures/jpg/1k/${id}/${id}_${map}_1k.jpg`,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=4;if(srgb)t.colorSpace=THREE.SRGBColorSpace;res(t)},undefined,rej))}
// một bộ vân bề mặt có thể gắn cho nhiều vật liệu (ví dụ đất khô và đất ướt)
function pbrSet(id,rep,mats){
  track(Promise.all([ptex(id,'diff',rep,true),ptex(id,'nor_gl',rep),ptex(id,'arm',rep)])).then(([d,n,a])=>{
    for(const[m,col]of mats){m.map=d;m.normalMap=n;m.aoMap=a;m.roughnessMap=a;m.roughness=1;m.color.set(col);m.needsUpdate=true}}).catch(()=>{});
}
function phModel(id){
  const mgr=new THREE.LoadingManager();
  mgr.setURLModifier(u=>{const f=u.split('/').pop().split('?')[0];
    if(f.endsWith('.bin'))return`${PH}/Models/gltf/8k/${id}/${f}`;
    if(/\.(jpg|png)$/i.test(f))return`${PH}/Models/jpg/1k/${id}/${f}`;return u});
  return track(new Promise((res,rej)=>new GLTFLoader(mgr).load(`${PH}/Models/gltf/1k/${id}/${id}_1k.gltf`,g=>res(g.scene),undefined,rej)));
}
function shadowAll(o,cast=true){o.traverse(m=>{if(m.isMesh){m.castShadow=cast;m.receiveShadow=true}});return o}
function fitTo(obj,size,axis='y'){
  const w=new THREE.Group();w.add(obj);obj.updateMatrixWorld(true);
  const b=new THREE.Box3().setFromObject(obj),s=b.getSize(new THREE.Vector3());
  obj.scale.multiplyScalar(size/(axis==='y'?s.y:Math.max(s.x,s.z)||1));obj.updateMatrixWorld(true);
  const b2=new THREE.Box3().setFromObject(obj),c=b2.getCenter(new THREE.Vector3());obj.position.x-=c.x;obj.position.z-=c.z;obj.position.y-=b2.min.y;return w;
}
function M(col,o={}){return new THREE.MeshStandardMaterial({color:col,roughness:.85,...o})}
function mesh(geo,mat,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m}
const SKY={};let skyCur='';
function loadSky(hi){const k=hi?'2k':'1k';if(skyCur===k)return;skyCur=k;
  const use=t=>{if(skyCur!==k)return;scene.environment=t;scene.background=t;scene.backgroundIntensity=1};
  if(SKY[k]){use(SKY[k]);return}
  track(new Promise((res,rej)=>new RGBELoader().load(PH+'/HDRIs/hdr/'+k+'/meadow_2_'+k+'.hdr',t=>{t.mapping=THREE.EquirectangularReflectionMapping;SKY[k]=t;use(t);res()},undefined,rej))).catch(()=>{if(k==='2k'){skyCur='';loadSky(false)}});
}

/* ---- vật liệu ---- */
const grassMat=M(0x6c9a44,{roughness:1});
const soilMat=M(0x7b5434,{roughness:1}),soilWetMat=M(0x4a301c,{roughness:.6});
const woodMat=M(0x9a7048),roofMat=M(0xb5543a),plankDark=M(0x6b4a2f);
pbrSet('aerial_grass_rock',30,[[grassMat,0xd8ecc0]]);
pbrSet('brown_mud_02',1,[[soilMat,0xffffff],[soilWetMat,0x8a7060]]);
pbrSet('wood_planks',1,[[woodMat,0xffffff]]);
pbrSet('roof_tiles_14',2,[[roofMat,0xffffff]]);
const stoneMat=M(0x9c9488,{roughness:.95}),waterMat=new THREE.MeshStandardMaterial({color:0x2f6f8f,roughness:.05,metalness:.2});
const leafMat=M(0x4f9a3a,{roughness:.7}),leafDark=M(0x3b7a2b,{roughness:.7}),stemMat=M(0x6b8f3a);
const carrotMat=M(0xff7a1a,{roughness:.6}),tomatoMat=new THREE.MeshPhysicalMaterial({color:0xd8261c,roughness:.25,clearcoat:.8}),cornMat=M(0xf7c933,{roughness:.6}),pumpkinMat=M(0xf08a1c,{roughness:.55}),huskMat=M(0x9fbf5a);
const whiteMat=M(0xf6f2ea,{roughness:.9}),redMat=M(0xd8261c),yellowMat=M(0xf2b632),blackMat=M(0x1d1d22,{roughness:.6}),skinMat=M(0xe8b88a,{roughness:.7}),hatMat=M(0xe6cf8f,{roughness:.95}),jeansMat=M(0x34507a);
const metalGreen=new THREE.MeshStandardMaterial({color:0x3f8f4f,metalness:.6,roughness:.35});

/* ---- mặt đất & cỏ ---- */
const ground=mesh(new THREE.PlaneGeometry(900,900),grassMat);ground.position.z=78;ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;
const PATHS=[[0,59.5,0,5.5],[0,32,CX,32],[CX,32,CX,CITY.z1+1],[0,32,FPX,32],[FPX,32,FPX,FP.z1+1],[-10,6.5,10,6.5],[-9,6.5,-9,2.6],[-7,6.5,-7,-2],[13.9,6.5,13.9,.6],[8,6.5,14,6.5],[-12,6.5,-20,6.5],[-20,6.5,-20,2.5],[6.5,-9,6.5,-17],[6.5,-9,6.5,-1],
  [9.5,6.5,9.5,10.8],[9.5,10.8,30,10.8],[30,10.8,30,-.5],[23.5,-.5,42.5,-.5],[6.5,-17,7,-24],[7,-24,23,-23],[-20,6.5,-36,6.5],[-36,6.5,-43,3.5],
  [68,32,68,4],[58,4,78,4],[78,4,78,-26],[78,-26,58,-26],[58,-26,58,4]];
// lối đi: nền cát mịn viền mờ hòa vào cỏ + đá lát bước chân
{
  const tex=textCanvas(64,256,(g,W,H)=>{const id=g.createImageData(W,H),d=id.data;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const e=Math.min(x,W-1-x)/(W*.5),a=Math.min(1,Math.max(0,(e-.05)/.5)),r=Math.random(),k=(y*W+x)*4,sp=r<.06?-40:r>.97?25:0,v=(Math.random()-.5)*22;
      d[k]=200+v+sp;d[k+1]=176+v+sp;d[k+2]=132+v*.8+sp;d[k+3]=255*a*a*(.82+Math.random()*.18)}
    g.putImageData(id,0,0)});
  tex.wrapT=THREE.RepeatWrapping;
  const stoneM=M(0xbdb3a0,{roughness:.95}),stoneG=new THREE.CylinderGeometry(.5,.56,.09,9);
  const stones=[];
  for(const[x1,z1,x2,z2]of PATHS){const L=Math.hypot(x2-x1,z2-z1),t=tex.clone();t.needsUpdate=true;t.repeat.set(1,L/3.5);
    const mt=new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-2});
    const m=mesh(new THREE.PlaneGeometry(2.6,L+1.4),mt,(x1+x2)/2,.015,(z1+z2)/2);m.rotation.x=-Math.PI/2;m.rotation.z=Math.atan2(x2-x1,z2-z1);m.receiveShadow=true;m.renderOrder=-1;
    const n=Math.floor(L/.95),ux=(x2-x1)/L,uz=(z2-z1)/L;for(let k=0;k<=n;k++){const side=(k%2?1:-1)*(.12+Math.random()*.18);stones.push([x1+ux*k*.95-uz*side,z1+uz*k*.95+ux*side])}}
  const im=new THREE.InstancedMesh(stoneG,stoneM,stones.length),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),sc=new THREE.Vector3();
  stones.forEach(([x,z],i)=>{e.set(0,Math.random()*6.28,0);q.setFromEuler(e);const r=.55+Math.random()*.35;sc.set(r,1,r*(.8+Math.random()*.3));v.set(x,.035,z);m4.compose(v,q,sc);im.setMatrixAt(i,m4)});
  im.receiveShadow=true;im.frustumCulled=false;scene.add(im);
}
function onPath(x,z){for(const[x1,z1,x2,z2]of PATHS){const dx=x2-x1,dz=z2-z1,l2=dx*dx+dz*dz||1,t=clamp(((x-x1)*dx+(z-z1)*dz)/l2,0,1);if(dist(x,z,x1+dx*t,z1+dz*t)<1.2)return true}return false}
{
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  for(let i=0;i<40;i++){const x=10+Math.random()*108,h=55+Math.random()*68,bend=(Math.random()-.5)*30;g.strokeStyle=`hsl(${85+Math.random()*25},${45+Math.random()*20}%,${30+Math.random()*20}%)`;g.lineWidth=2+Math.random()*2;g.beginPath();g.moveTo(x,128);g.quadraticCurveTo(x+bend*.3,128-h*.6,x+bend,128-h);g.stroke()}
  for(let i=0;i<6;i++){g.fillStyle=['#ffe25a','#ffffff','#f59ac2'][i%3];g.beginPath();g.arc(15+Math.random()*98,30+Math.random()*40,4,0,6.28);g.fill()}
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;
  const mat=new THREE.MeshStandardMaterial({map:tx,alphaTest:.45,side:THREE.DoubleSide,roughness:.9});window.__grassMat=mat;
  const p1=new THREE.PlaneGeometry(.8,.5);p1.translate(0,.25,0);const p2=p1.clone();p2.rotateY(Math.PI/2);
  const geo=mergeGeometries([p1,p2]);let im=null,curN=-1;
  window.buildGrass=N=>{N=N|0;if(N===curN)return;curN=N;if(im){scene.remove(im);im.dispose();im=null}if(N<=0)return;
    im=new THREE.InstancedMesh(geo,mat,N);const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),sc=new THREE.Vector3();
    let n=0;for(let i=0;i<N*4&&n<N;i++){const x=WB.x1-6+Math.random()*(WB.x2-WB.x1+12),z=WB.z1-6+Math.random()*(WB.z2-WB.z1+12);if(dist(x,z,LAKE.x,LAKE.z)<LAKE.r+1.4||(x>BARN.x-3.4&&x<BARN.x+3.4&&z>BARN.z-2.6&&z<BARN.z+2.6))continue;
      if(PLOTS.some(p=>Math.abs(x-p.x)<1.2&&Math.abs(z-p.z)<1.2)||BOXES.slice(0,4).some(b=>x>b.x1-.5&&x<b.x2+.5&&z>b.z1-.5&&z<b.z2+.5)||(x>HOUSES[3].x1-.3&&x<HOUSES[3].x2+.3&&z>HOUSES[3].z1-.3&&z<HOUSES[3].z2+3)||dist(x,z,POND.x,POND.z)<POND.r+.4||onPath(x,z))continue;
      e.set(0,Math.random()*6.28,0);q.setFromEuler(e);const s=.6+Math.random()*.9;sc.set(s,s*(.7+Math.random()*.6),s);v.set(x,0,z);m4.compose(v,q,sc);im.setMatrixAt(n++,m4)}
    im.count=n;im.frustumCulled=false;scene.add(im)};
}
/* ---- hàng rào gỗ ---- */
function fenceSet(segs,mat,parent=scene,postH=1.1){
  const posts=[],rails=[];
  for(const[x1,z1,x2,z2]of segs){const L=Math.hypot(x2-x1,z2-z1),n=Math.max(1,Math.round(L/2.4));for(let i=0;i<=n;i++)posts.push([x1+(x2-x1)*i/n,z1+(z2-z1)*i/n]);rails.push([x1,z1,x2,z2,L])}
  const pg=new THREE.BoxGeometry(.14,postH,.14);pg.translate(0,postH/2,0);
  const pim=new THREE.InstancedMesh(pg,mat,posts.length),m4=new THREE.Matrix4();
  posts.forEach((p,i)=>{m4.makeTranslation(p[0],0,p[1]);pim.setMatrixAt(i,m4)});pim.castShadow=true;pim.frustumCulled=false;parent.add(pim);
  const rg=new THREE.BoxGeometry(1,.1,.06),rim=new THREE.InstancedMesh(rg,mat,rails.length*2);let k=0;
  const q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),sc=new THREE.Vector3();
  for(const[x1,z1,x2,z2,L]of rails)for(const h of[postH*.4,postH*.78]){e.set(0,-Math.atan2(z2-z1,x2-x1),0);q.setFromEuler(e);v.set((x1+x2)/2,h,(z1+z2)/2);sc.set(L,1,1);m4.compose(v,q,sc);rim.setMatrixAt(k++,m4)}
  rim.castShadow=true;rim.frustumCulled=false;parent.add(rim);
}
fenceSet([[WB.x1,WB.z1,WB.x2,WB.z1],[WB.x1,WB.z2,-1.6,WB.z2],[1.6,WB.z2,WB.x2,WB.z2],[WB.x1,WB.z1,WB.x1,WB.z2],[WB.x2,WB.z1,WB.x2,WB.z2],
  [PEN.x1,PEN.z1,13.4,PEN.z1],[14.6,PEN.z1,PEN.x2,PEN.z1],[PEN.x1,PEN.z2,PEN.x2,PEN.z2],[PEN.x1,PEN.z1,PEN.x1,PEN.z2],[PEN.x2,PEN.z1,PEN.x2,PEN.z2]],woodMat);
function textCanvas(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function signBoard(text,w,x,y,z,ry=0,bg='#f4e3b5'){
  const t=textCanvas(512,128,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle='#6b4a2f';g.lineWidth=14;g.strokeRect(7,7,W-14,H-14);g.fillStyle='#3a2a18';g.font='800 64px "Baloo 2",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,W/2,H/2+4,W-40)});
  const tm=M(0xffffff,{map:t});const m=mesh(new THREE.BoxGeometry(w,w/4,.06),[plankDark,plankDark,plankDark,plankDark,tm,tm],x,y,z);m.rotation.y=ry;m.castShadow=true;return m;
}
/* ---- ranh giới các khu đất chưa mở ---- */
const stripeTex=textCanvas(128,16,(g,W,H)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#ffffff':'#d8392b';g.fillRect(i*16,0,16,H)}});stripeTex.wrapS=THREE.RepeatWrapping;
const EDGES=[{a:'A',b:'B',s:[-12,-10,-12,14]},{a:'A',b:'C',s:[8,-10,8,14]},{a:'A',b:'D',s:[-12,-10,8,-10]},{a:'B',b:'D',s:[-28,-10,-12,-10]},{a:'C',b:'D',s:[8,-10,22,-10]},
  {a:'C',b:'E',s:[22,-10,22,14]},{a:'D',b:'F',s:[22,-40,22,-10]},{a:'E',b:'F',s:[22,-10,46,-10]},{a:'B',b:'G',s:[-28,-10,-28,14]},{a:'D',b:'G',s:[-28,-40,-28,-10]}];
for(const E of EDGES){
  const g=new THREE.Group();scene.add(g);E.g=g;const[x1,z1,x2,z2]=E.s,L=Math.hypot(x2-x1,z2-z1);
  const n=Math.round(L/3);for(let i=0;i<=n;i++){const x=x1+(x2-x1)*i/n,z=z1+(z2-z1)*i/n;mesh(new THREE.CylinderGeometry(.07,.09,1.2,8),plankDark,x,.6,z,g).castShadow=true}
  const tex=stripeTex.clone();tex.needsUpdate=true;tex.repeat.set(L/2,1);
  for(const h of[.55,1.05]){const r=mesh(new THREE.BoxGeometry(L,.08,.05),M(0xffffff,{map:tex}),(x1+x2)/2,h,(z1+z2)/2,g);r.rotation.y=-Math.atan2(z2-z1,x2-x1)}
  E.sign=null;E.key='';
}
/* ---- nhà: 3 cấp, nhiều kiểu (dựng lại khi nâng cấp) ---- */
const floorMat=M(0x9a7048);pbrSet('wood_planks',3,[[floorMat,0xd8c0a0]]);
const HMAT={};
function hMat(kind){
  if(HMAT[kind])return HMAT[kind];let m;
  if(kind==='wood')m=woodMat;
  else if(kind==='woodDark'){m=M(0x7a5a40);pbrSet('wood_planks',2,[[m,0x9a7a60]])}
  else if(kind==='bamboo'){m=M(0xe6c98a);pbrSet('wood_planks',2,[[m,0xffe2a8]])}
  else if(kind==='brick'){m=M(0xa5523a);pbrSet('red_brick_03',3,[[m,0xffffff]])}
  else if(kind==='plaster'){m=M(0xf3efe6);pbrSet('painted_plaster_wall',3,[[m,0xffffff]])}
  else if(kind==='tile')m=roofMat;
  else if(kind==='tileDark'){m=M(0x5a4a44);pbrSet('roof_tiles_14',3,[[m,0x8a7a74]])}
  else if(kind==='tileGreen'){m=M(0x4f6e4a);pbrSet('roof_tiles_14',3,[[m,0x9fc09a]])}
  else if(kind==='tileBlue'){m=M(0x4a6fa5);pbrSet('roof_tiles_14',3,[[m,0x9fbfef]])}
  else if(kind==='thatch'){m=M(0xc9a24a,{roughness:1});pbrSet('thatch_roof_angled',3,[[m,0xffffff]])}
  else m=woodMat;
  return HMAT[kind]=m;
}
let houseG=null,houseKey='';
function buildHouse(up){const lv=houseLv(up),st=houseStyle(up),pt=(typeof V!=='undefined'&&V&&V.pt)||['','',''],key=lv+(st?st.k:'')+pt.join('|');if(key===houseKey)return;houseKey=key;if(houseG)scene.remove(houseG);houseG=makeHouseModel(lv,st,pt);scene.add(houseG)}
function makeHouseModel(lv,st,pt){
  const h=HOUSES[lv],wallM=hMat(st?st.wall:'wood'),roofM=hMat(st?st.roof:'tile');
  const g=new THREE.Group();
  const cx=(h.x1+h.x2)/2,cz=(h.z1+h.z2)/2,W=h.x2-h.x1,D=h.z2-h.z1,H=h.h;
  const fl=mesh(new THREE.PlaneGeometry(W-.4,D-.4),floorMat,cx,.03,cz,g);fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;
  // tường có khoét lỗ thật cho cửa ra vào và cửa sổ (nhìn xuyên ra ngoài được)
  const T=.2,WW2=1.3,Y0=.85,Y1=2.15;
  const glass=new THREE.MeshStandardMaterial({color:0xd8f0ff,roughness:.05,metalness:.1,transparent:true,opacity:.14,depthWrite:false});
  function wallRun(axis,fixed,a,b,ops){
    ops=ops.slice().sort((p,q)=>p.c-q.c);let cur=a;
    const piece=(from,to,y0,y1)=>{if(to-from<.02||y1-y0<.02)return;const L=to-from,c=(from+to)/2,hh=y1-y0;
      if(axis==='x')mesh(new THREE.BoxGeometry(L,hh,T),wallM,c,y0+hh/2,fixed,g);else mesh(new THREE.BoxGeometry(T,hh,L),wallM,fixed,y0+hh/2,c,g)};
    for(const o of ops){const l=o.c-o.w/2,r=o.c+o.w/2;piece(cur,l,0,H);piece(l,r,0,o.y0);piece(l,r,o.y1,H);cur=r;
      if(o.win){const at=(u,y,w,hh,d,m)=>axis==='x'?mesh(new THREE.BoxGeometry(w,hh,d),m,u,y,fixed,g):mesh(new THREE.BoxGeometry(d,hh,w),m,fixed,y,u,g);
        at(o.c,(o.y0+o.y1)/2,o.w,o.y1-o.y0,.02,glass);                                   // kính trong
        at(o.c,o.y0-.03,o.w+.2,.07,T+.16,plankDark);at(o.c,o.y1+.03,o.w+.2,.07,T+.1,plankDark);   // bậu & đầu cửa sổ
        at(l-.03,(o.y0+o.y1)/2,.07,o.y1-o.y0,T+.1,plankDark);at(r+.03,(o.y0+o.y1)/2,.07,o.y1-o.y0,T+.1,plankDark);
        at(o.c,(o.y0+o.y1)/2,.04,o.y1-o.y0,.05,plankDark);at(o.c,(o.y0+o.y1)/2,o.w,.04,.05,plankDark)}}  // song chữ thập
    piece(cur,b,0,H);
  };
  const winsAlong=(a,b,n)=>Array.from({length:n},(_,i)=>({c:a+(b-a)*(i+1)/(n+1),w:WW2,y0:Y0,y1:Y1,win:1}));
  const nx=Math.max(1,Math.round(W/3.2)),nz=Math.max(1,Math.round(D/2.6));
  wallRun('x',h.z1+T/2,h.x1,h.x2,winsAlong(h.x1,h.x2,nx));                                   // tường bắc
  wallRun('z',h.x1+T/2,h.z1,h.z2,winsAlong(h.z1,h.z2,nz));                                   // tường tây
  wallRun('z',h.x2-T/2,h.z1,h.z2,winsAlong(h.z1,h.z2,nz));                                   // tường đông (nhìn ra ruộng)
  const lw=-7.7-h.x1,rw=h.x2+6.3,south=[{c:-7,w:1.4,y0:0,y1:2.2}];
  if(lw>2.2)south.push({c:h.x1+lw/2,w:WW2,y0:Y0,y1:Y1,win:1});if(rw>2.2)south.push({c:h.x2-rw/2,w:WW2,y0:Y0,y1:Y1,win:1});
  wallRun('x',h.z2-T/2,h.x1,h.x2,south);                                                    // tường nam có cửa ra vào
  houseDecor(g,lv,st,{h,cx,cz,W,D,H,wallM,roofM,lw,rw,nz});
  const ceil=mesh(new THREE.PlaneGeometry(W-.2,D-.2),st&&st.wall==='plaster'?M(0xf3efe6):M(0x8a6040),cx,H-.02,cz,g);ceil.rotation.x=Math.PI/2;
  for(const s of[-1,1])mesh(new THREE.BoxGeometry(.12,2.25,.3),plankDark,-7+s*.72,1.12,h.z2-.1,g);
  mesh(new THREE.BoxGeometry(1.3,2.1,.06),plankDark,-7.62,1.05,h.z2+.55,g).rotation.y=Math.PI/2;
  for(const[x,z]of[[h.x1,h.z1],[h.x2,h.z1],[h.x1,h.z2],[h.x2,h.z2]])mesh(new THREE.BoxGeometry(.28,H,.28),lv>1?plankDark:wallM,x,H/2,z,g);
  mesh(new THREE.BoxGeometry(2.4,.15,1.2),plankDark,-7,.08,h.z2+.65,g);
  if(lv>=2){ // bồn hoa dưới cửa sổ
    for(const x of[h.x1+lw/2,h.x2-rw/2]){mesh(new THREE.BoxGeometry(1.3,.35,.4),plankDark,x,.18,h.z2+.25,g);for(let i=0;i<5;i++)mesh(new THREE.SphereGeometry(.1,8,6),M([0xe2553d,0xffd23f,0xe86fa6][i%3]),x-.5+i*.25,.42,h.z2+.25,g)}
  }
  shadowAll(g);
  const sb=signBoard(st?st.n.toUpperCase():'NHÀ',lv===1?1.2:1.9,-7,2.45,h.z2+.08);g.add(sb);
  // sơn nhà theo màu người chơi chọn: tường, mái, cửa & khung gỗ
  if(pt&&(pt[0]||pt[1]||pt[2])){const wm=pt[0]?M(pt[0],{roughness:.85}):null;let rm=null;if(pt[1]){rm=roofM.clone();rm.color=new THREE.Color(pt[1]).multiplyScalar(1.25);if(rm.map)rm.color.lerp(new THREE.Color(pt[1]),.5)}const dm=pt[2]?M(pt[2],{roughness:.6}):null;
    g.traverse(o=>{if(!o.isMesh)return;if(wm&&o.material===wallM)o.material=wm;else if(rm&&o.material===roofM)o.material=rm;else if(dm&&o.material===plankDark)o.material=dm})}
  return g;
}
/* ---- kiến trúc riêng cho từng kiểu nhà: dáng mái, số tầng, hiên, trang trí ---- */
function houseDecor(g,lv,st,c){
  const{h,cx,cz,W,D,H,wallM,roofM,lw,rw,nz}=c,k=st?st.k:'base';
  const B=(w,hh,d,m,x,y,z,rx=0,ry=0,rz=0)=>{const o=mesh(new THREE.BoxGeometry(w,hh,d),m,x,y,z,g);o.rotation.set(rx,ry,rz);return o};
  const C=(r1,r2,hh,m,x,y,z,seg=10)=>mesh(new THREE.CylinderGeometry(r1,r2,hh,seg),m,x,y,z,g);
  const white=M(0xf6f3ea,{roughness:.6}),gold=M(0xd9a520,{metalness:.6,roughness:.35}),red=M(0xa8231b,{roughness:.5}),glassD=M(0x3d5f7a,{roughness:.1,metalness:.3});
  // mái hai mái, nóc chạy dọc theo trục z (đầu hồi quay ra trước)
  const gableFront=(y,rh,ov,m)=>{const sh=new THREE.Shape();sh.moveTo(-W/2-ov,0);sh.lineTo(0,rh);sh.lineTo(W/2+ov,0);sh.closePath();const rg=new THREE.ExtrudeGeometry(sh,{depth:D+2*ov,bevelEnabled:false});rg.translate(0,0,-(D+2*ov)/2);return mesh(rg,m,cx,y,cz,g)};
  // mái hai mái, nóc chạy dọc theo trục x (mái dốc quay ra trước)
  const gableSide=(y,rh,ovW,ovD,m,w=W,d=D)=>{const sh=new THREE.Shape();sh.moveTo(-d/2-ovD,0);sh.lineTo(0,rh);sh.lineTo(d/2+ovD,0);sh.closePath();const rg=new THREE.ExtrudeGeometry(sh,{depth:w+2*ovW,bevelEnabled:false});rg.translate(0,0,-(w+2*ovW)/2);rg.rotateY(Math.PI/2);return mesh(rg,m,cx,y,cz,g)};
  // mái bằng hai tấm nghiêng (để lộ đầu hồi tự trang trí)
  const slabRoof=(y,rh,ov,m)=>{const hw=W/2+ov,L=Math.hypot(hw,rh*(1+ov/(W/2))),a=Math.atan2(rh,W/2);for(const s of[-1,1])B(Math.hypot(W/2+ov,(W/2+ov)*Math.tan(a)),.28,D+2*ov,m,cx+s*(W/2+ov)/2,y+rh-(W/2+ov)*Math.tan(a)/2,cz,0,0,-s*a);B(.3,.3,D+2*ov+.1,plankDark,cx,y+rh+.05,cz)};
  const triWall=(y,rh,z,m,face)=>{const sh=new THREE.Shape();sh.moveTo(-W/2,0);sh.lineTo(0,rh);sh.lineTo(W/2,0);sh.closePath();const t=mesh(new THREE.ShapeGeometry(sh),m,cx,y,z,g);if(face<0)t.rotation.y=Math.PI;return t};
  const win=(x,y,z,w,hh,face,arch)=>{ // cửa sổ trang trí trên tường ngoài (mặt nam face=1, đông 2, tây -2)
    const o=new THREE.Group();o.position.set(x,y,z);o.rotation.y=face===1?0:face===2?Math.PI/2:face===-2?-Math.PI/2:Math.PI;g.add(o);
    mesh(new THREE.BoxGeometry(w,hh,.05),glassD,0,0,.03,o);mesh(new THREE.BoxGeometry(w+.16,.09,.12),white,0,-hh/2,.06,o);mesh(new THREE.BoxGeometry(w+.16,.09,.12),white,0,hh/2,.06,o);
    for(const s of[-1,1])mesh(new THREE.BoxGeometry(.08,hh,.1),white,s*w/2,0,.06,o);mesh(new THREE.BoxGeometry(.05,hh,.08),white,0,0,.07,o);
    if(arch){mesh(new THREE.CircleGeometry(w/2,16,0,Math.PI),glassD,0,hh/2,.03,o);const r=mesh(new THREE.TorusGeometry(w/2,.05,6,14,Math.PI),white,0,hh/2,.07,o)}
    return o};
  const sideWins=[];for(let i=0;i<nz;i++)sideWins.push(h.z1+(h.z2-h.z1)*(i+1)/(nz+1));
  const frontWins=[];if(lw>2.2)frontWins.push(h.x1+lw/2);if(rw>2.2)frontWins.push(h.x2-rw/2);
  const shutters=(m)=>{for(const x of frontWins)for(const s of[-1,1])B(.42,1.35,.05,m,x+s*.88,1.5,h.z2+.13);for(const z of sideWins)for(const[x,sx]of[[h.x1-.13,1],[h.x2+.13,1]])for(const s of[-1,1])B(.05,1.35,.42,m,x,1.5,z+s*.88)};
  // tầng lầu rỗng có cửa ra ban công, sàn gỗ, cầu thang xoắn và đồ đạc
  const upperShell=(UH,winsF,winsS)=>{const T=.2;B(W,UH,T,wallM,cx,H+UH/2,h.z1+T/2);B(T,UH,D,wallM,h.x1+T/2,H+UH/2,cz);B(T,UH,D,wallM,h.x2-T/2,H+UH/2,cz);
    B(-7.5-h.x1,UH,T,wallM,(h.x1-7.5)/2,H+UH/2,h.z2-T/2);B(h.x2+6.5,UH,T,wallM,(h.x2-6.5)/2,H+UH/2,h.z2-T/2);B(1,UH-2.15,T,wallM,-7,H+2.15+(UH-2.15)/2,h.z2-T/2);
    const fl=mesh(new THREE.PlaneGeometry(W-.4,D-.4),floorMat,cx,H+.135,cz,g);fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;
    for(const x of winsF)B(1,1.2,.04,glassD,x,H+1.3,h.z2-.22);for(const z of winsS){B(.04,1.1,.9,glassD,h.x1+.22,H+1.3,z);B(.04,1.1,.9,glassD,h.x2-.22,H+1.3,z)}
    for(const x of[-7.55,-6.45])B(.1,2.15,.24,white,x,H+1.2,h.z2-.1);B(1.2,.1,.24,white,-7,H+2.2,h.z2-.1)};
  const stairs=(sx,sz)=>{const sm=M(0x8a5a32,{roughness:.7});C(.08,.08,H+.2,ironM,sx,(H+.2)/2,sz,8);
    for(let i=0;i<15;i++){const a=i/15*Math.PI*1.75+Math.PI,y=.2+i*(H-.1)/15;const st=B(.78,.06,.32,sm,sx+Math.cos(a)*.42,y,sz-Math.sin(a)*.42,0,a,0)}
    for(let i=0;i<10;i++){const a=i/10*Math.PI*1.4+Math.PI*1.35;C(.015,.015,.85,ironM,sx+Math.cos(a)*.85,H+.55,sz-Math.sin(a)*.85,4)}
    const hole=mesh(new THREE.CircleGeometry(.82,20),M(0x2a1e16),sx,H+.14,sz,g);hole.rotation.x=-Math.PI/2};
  const F=H+.135,wood=M(0x8a5a32,{roughness:.75}),dark=M(0x3a2a20),cloth=c=>M(c,{roughness:.95});
  const lantern=(x,y,z,m=M(0xffd27a,{emissive:0xffb040,emissiveIntensity:.6}))=>{B(.22,.3,.22,m,x,y,z);B(.3,.05,.3,plankDark,x,y+.18,z);B(.28,.04,.28,plankDark,x,y-.17,z)};
  if(k==='base'){gableFront(H,2.2,.45,roofM);B(.7,1.8,.7,stoneMat,h.x2-2,H+1.8,cz-1);return}
  if(k==='H2tranh'){ // NHÀ TRANH: mái lá dốc đứng phủ thấp, tua lá rủ, cột tre, lu nước, bắp phơi
    const y0=H-.35,ovD=1.25,ovW=.7,rh=3.2;gableSide(y0,rh,ovW,ovD,roofM);
    C(.2,.2,W+2*ovW+.2,roofM,cx,y0+rh,cz).rotation.z=Math.PI/2;
    const fr=M(0xb8923e,{roughness:1});for(const zs of[-1,1])for(let x=h.x1-ovW;x<=h.x2+ovW;x+=.32)B(.3,.42,.08,fr,x,y0-.12,cz+zs*(D/2+ovD-.05),zs*.25,0,(Math.random()-.5)*.25);
    const bam=hMat('bamboo');for(const x of[h.x1-.3,-8.4,-5.6,h.x2+.3])C(.07,.08,y0+.1,bam,x,(y0+.1)/2,h.z2+ovD-.25,8);
    B(W+.6,.08,.08,bam,cx,y0-.05,h.z2+ovD-.25);
    for(const[x,z]of[[h.x2-.7,h.z2+.6],[h.x2-1.35,h.z2+.5]]){const l=mesh(new THREE.SphereGeometry(.34,12,10),M(0x8a4a2a,{roughness:.8}),x,.33,z,g);l.scale.y=1.15;C(.2,.24,.1,M(0x6a3a22),x,.72,z)}
    const corn=M(0xf2c230,{roughness:.8}),chili=M(0xd8392b,{roughness:.6});for(let i=0;i<4;i++){mesh(new THREE.CapsuleGeometry(.07,.25,4,8),corn,-8.6+i*.18,2.1-(i%2)*.1,h.z2+.25,g)}for(let i=0;i<6;i++)mesh(new THREE.CapsuleGeometry(.03,.09,3,6),chili,-5.4,2.3-i*.13,h.z2+.25,g);
    B(1.4,.08,.4,bam,-9.6,.45,h.z2+.9);for(const s of[-1,1])B(.06,.45,.35,bam,-9.6+s*.6,.22,h.z2+.9);
    return}
  if(k==='H2go'){ // NHÀ GỖ: đầu gỗ chồng góc kiểu nhà gỗ khúc, cửa chớp xanh, hiên lan can, ống khói đá bốc khói
    gableFront(H,2.4,.55,roofM);const logM=M(0x8a5a32,{roughness:.9});
    for(const[x,z]of[[h.x1,h.z1],[h.x2,h.z1],[h.x1,h.z2],[h.x2,h.z2]])for(let y=.2;y<H;y+=.32){const l=C(.13,.13,.9,logM,x,y,z,8);if(Math.round(y/.32)%2)l.rotation.x=Math.PI/2;else l.rotation.z=Math.PI/2}
    shutters(M(0x3f7f4a,{roughness:.7}));
    const pz=h.z2+.85;B(5.2,.12,1.7,floorMat,-7,.1,pz);for(const x of[-9.5,-8.6,-5.4,-4.5])C(.05,.05,.8,plankDark,x,.5,h.z2+1.65,6);
    for(const s of[-1,1])B(1.7,.07,.07,plankDark,-7+s*2.05,.88,h.z2+1.65);
    for(const x of[-9.5,-4.5])C(.09,.09,2.5,plankDark,x,1.25,h.z2+1.65,8);B(5.4,.1,1.9,roofM,-7,2.55,h.z2+.95,.2);
    B(1.2,.08,.38,plankDark,-9,.48,h.z2+.4);for(const s of[-1,1])B(.06,.4,.3,plankDark,-9+s*.5,.25,h.z2+.4);
    for(let y=.3;y<H+2.6;y+=.45)B(.95,.45,.95,stoneMat,h.x2+.5,y,cz-.8);B(1.1,.15,1.1,stoneMat,h.x2+.5,H+2.75,cz-.8);
    const sm=new THREE.MeshStandardMaterial({color:0xe8e8e8,transparent:true,opacity:.45,roughness:1});[[.0,.4,.25],[.15,.95,.32],[-.1,1.55,.4]].forEach(([dx,dy,r])=>mesh(new THREE.SphereGeometry(r,10,8),sm,h.x2+.5+dx,H+2.9+dy,cz-.8,g));
    lantern(-8.05,2.05,h.z2+.2);lantern(-5.95,2.05,h.z2+.2);return}
  if(k==='H2gach'){ // NHÀ GẠCH 2 TẦNG: thêm tầng lầu, ban công trên cửa, vòm cửa trắng, ống khói gạch
    const UH=2.4;upperShell(UH,[h.x1+1.3,h.x2-1.3],sideWins);B(W+.25,.2,D+.25,white,cx,H+.02,cz);B(W+.2,.15,D+.2,white,cx,H+UH,cz);stairs(-2.95,-6.6);
    // phòng ngủ trên lầu
    B(2,.35,2.3,wood,-9.8,F+.18,-8.2);B(1.9,.2,2.15,M(0xfaf6ee),-9.8,F+.45,-8.2);B(1.94,.08,1.45,cloth(0x7aa8d8),-9.8,F+.58,-7.7);B(2.1,1.05,.12,wood,-9.8,F+.52,-9.35);
    for(const x of[-10.3,-9.3]){const pl=mesh(new THREE.SphereGeometry(.28,10,8),M(0xffffff),x,F+.62,-8.95,g);pl.scale.set(1.3,.45,.8)}
    {const tb=new THREE.Group();tb.position.set(-10.3,F+.75,-8.3);g.add(tb);const fu=M(0xc8905a,{roughness:1});mesh(new THREE.SphereGeometry(.16,10,8),fu,0,0,0,tb);mesh(new THREE.SphereGeometry(.12,10,8),fu,0,.22,0,tb);for(const s of[-1,1])mesh(new THREE.SphereGeometry(.05,6,4),fu,s*.09,.32,0,tb)}
    B(.5,.55,.45,wood,-11.05,F+.28,-9.05);C(.08,.12,.35,M(0xfff1c4,{emissive:0xffc860,emissiveIntensity:.4}),-11.05,F+.75,-9.05,10);
    B(1.6,.07,.7,wood,-5.6,F+.75,-9.05);for(const[x,z]of[[-6.3,-9.3],[-4.9,-9.3],[-6.3,-8.8],[-4.9,-8.8]])B(.06,.75,.06,dark,x,F+.37,z);B(.6,.04,.42,M(0x333333),-5.6,F+.8,-9.05);const scr=B(.58,.38,.03,new THREE.MeshStandardMaterial({color:0x8cc4ea,emissive:0x4a8ad8,emissiveIntensity:.6}),-5.6,F+1,-9.28);scr.rotation.x=-.15;
    B(.5,.06,.5,wood,-5.6,F+.47,-8.35);B(.5,.6,.06,wood,-5.6,F+.78,-8.1);for(const[x,z]of[[-5.8,-8.55],[-5.4,-8.55],[-5.8,-8.15],[-5.4,-8.15]])B(.05,.47,.05,dark,x,F+.23,z);
    B(1.3,2,.4,wood,-7.7,F+1,-9.25);for(let r=0;r<4;r++)for(let i=0;i<6;i++)B(.12,.32,.25,M([0xd8392b,0x3f6fb5,0xffd23f,0x6fbf4a,0xa98bff][(r+i)%5]),-8.15+i*.18,F+.35+r*.45,-9.2);
    {const rg=mesh(new THREE.CircleGeometry(1.3,24),cloth(0xe8a0b8),-7.4,F+.01,-6.4,g);rg.rotation.x=-Math.PI/2}
    {const bb=mesh(new THREE.SphereGeometry(.45,14,10),cloth(0xffd23f),-9.6,F+.28,-4.6,g);bb.scale.set(1,.65,1)}
    B(.9,.55,.55,M(0xd8392b),-11,F+.28,-4.4);B(.95,.06,.6,M(0xffd23f),-11,F+.57,-4.4);
    B(1.2,2,.6,wood,-4.6,F+1,-3.98);for(const x of[-4.85,-4.35])B(.03,.25,.03,M(0xd9a520),x,F+1.05,-3.66);
    {const ck=mesh(new THREE.CylinderGeometry(.25,.25,.05,20),M(0xffffff),-7.7,F+1.85,-9.4,g);ck.rotation.x=Math.PI/2;B(.02,.18,.02,M(0x222222),-7.7,F+1.9,-9.36);B(.13,.02,.02,M(0x222222),-7.66,F+1.85,-9.36)}
    {const pt=C(.22,.17,.4,M(0xb5603a),-2.7,F+.2,-4.2,10);mesh(new THREE.IcosahedronGeometry(.4,1),M(0x4f8f2f),-2.7,F+.7,-4.2,g)}
    gableFront(H+UH,2,.5,roofM);
    for(const x of[h.x1+1.3,h.x2-1.3]){win(x,H+1.25,h.z2+.01,1.1,1.3,1);B(1.3,.22,.32,M(0x7a4a2a),x,H+.52,h.z2+.2);for(let i=0;i<5;i++)mesh(new THREE.SphereGeometry(.1,8,6),M([0xe2553d,0xffd23f,0xff7fb0][i%3]),x-.5+i*.25,H+.7,h.z2+.2,g)}
    for(const z of sideWins){win(h.x1-.01,H+1.25,z,1,1.2,-2);win(h.x2+.01,H+1.25,z,1,1.2,2)}
    B(2.8,.14,1.2,white,-7,H+.05,h.z2+.6);
    for(let x=-8.3;x<=-5.7;x+=.26)C(.03,.03,.75,white,x,H+.5,h.z2+1.15,6);B(2.8,.07,.1,white,-7,H+.9,h.z2+1.15);for(const s of[-1,1])B(.1,.07,1.1,white,-7+s*1.38,H+.9,h.z2+.6);
    const ar=mesh(new THREE.TorusGeometry(.72,.09,8,16,Math.PI),white,-7,2.2,h.z2+.12,g);
    B(.75,2.2,.75,wallM,h.x1+1.6,H+UH+1.1,cz-1.2);B(.9,.14,.9,white,h.x1+1.6,H+UH+2.2,cz-1.2);
    lantern(-8.1,2,h.z2+.18,M(0xfff3c8,{emissive:0xffd27a,emissiveIntensity:.6}));lantern(-5.9,2,h.z2+.18,M(0xfff3c8,{emissive:0xffd27a,emissiveIntensity:.6}));return}
  if(k==='H3go'){ // NHÀ GỖ THÔNG KIỂU CHALET: mái dốc lớn đầu hồi lộ khung gỗ, ban công gác xép, cửa sổ tam giác, chân tường đá
    const rh=3.8,ov=1.1;slabRoof(H,rh,ov,roofM);
    for(const[z,f]of[[h.z2,1],[h.z1,-1]])triWall(H,rh,z+f*.0,wallM,f);
    const gw=M(0xf2e3c4,{roughness:.8});for(const s of[-1,1]){B(.12,Math.hypot(W/2,rh),.1,plankDark,cx+s*W/4,H+rh/2,h.z2+.05,0,0,s*Math.atan2(W/2,rh))}B(W,.14,.12,plankDark,cx,H+.05,h.z2+.06);B(.14,rh,.12,plankDark,cx,H+rh/2,h.z2+.06);
    const tw=new THREE.Shape();tw.moveTo(-1.1,0);tw.lineTo(0,1.3);tw.lineTo(1.1,0);tw.closePath();const tri=mesh(new THREE.ShapeGeometry(tw),glassD,cx,H+1.1,h.z2+.08,g);
    B(W*.62,.14,1.3,plankDark,cx,H+.05,h.z2+.7);for(let x=cx-W*.3;x<=cx+W*.3;x+=.28)B(.07,.7,.07,plankDark,x,H+.45,h.z2+1.3);B(W*.62,.08,.1,plankDark,cx,H+.82,h.z2+1.3);
    B(W+.12,.7,.14,stoneMat,cx,.35,h.z1-.06);B(-7.7-h.x1+.06,.7,.14,stoneMat,(h.x1-.06-7.7)/2,.35,h.z2+.06);B(h.x2+6.3+.06,.7,.14,stoneMat,(h.x2+.06-6.3)/2,.35,h.z2+.06);for(const x of[h.x1-.06,h.x2+.06])B(.14,.7,D+.12,stoneMat,x,.35,cz);
    for(const x of[-9.2,-4.8]){C(.15,.17,2.6,plankDark,x,1.3,h.z2+1.7,10);lantern(x,2.1,h.z2+1.95)}
    B(5.6,.12,2.2,roofM,-7,2.72,h.z2+1.05,.2);B(5.6,.14,2.1,floorMat,-7,.07,h.z2+1);
    shutters(M(0xa8392b,{roughness:.7}));
    for(let i=0;i<9;i++)C(.12,.12,1,M(0x9a6a3a),h.x1+.7,.15+Math.floor(i/3)*.24,h.z2+.6+(i%3)*.25,8).rotation.z=Math.PI/2;
    return}
  if(k==='H3gach'){ // NHÀ CỔ: mái ngói hai tầng, đầu đao cong vút, rồng chầu mặt nguyệt, cột son, đèn lồng đỏ, câu đối
    const Ys=H+.35,ovS=2.1,ov=1.1,drop=.95;
    B(W-.4,1.1,D-.4,wallM,cx,H+.55,cz);
    const sl=(len,ovX,a,x,z,rx,rz,wid)=>B(len,.18,wid,roofM,x,Ys-drop/2,z,rx,0,rz);
    const aS=Math.atan2(drop,ovS),aN=Math.atan2(drop,ov);
    B(W+2*ov,.18,Math.hypot(ovS,drop),roofM,cx,Ys-drop/2,h.z2+ovS/2,aS);
    B(W+2*ov,.18,Math.hypot(ov,drop),roofM,cx,Ys-drop/2,h.z1-ov/2,-aN);
    for(const s of[-1,1])B(Math.hypot(ov,drop),.18,D+ov+ovS,roofM,cx+s*(W/2+ov/2),Ys-drop/2,cz+(ovS-ov)/2,0,0,-s*aN);
    const tipM=M(0x3f5f3a,{roughness:.6});for(const[x,z]of[[h.x1-ov,h.z1-ov],[h.x2+ov,h.z1-ov],[h.x1-ov,h.z2+ovS],[h.x2+ov,h.z2+ovS]]){const t=mesh(new THREE.ConeGeometry(.13,.9,6),tipM,x,Ys-drop+.3,z,g);t.rotation.set(Math.sign(z-cz)*.7,0,-Math.sign(x-cx)*.7)}
    const y2=H+1.1;gableSide(y2,1.9,.6,.55,roofM);
    B(W+1.6,.28,.32,tipM,cx,y2+1.95,cz);
    for(const s of[-1,1]){const d=mesh(new THREE.TorusGeometry(.42,.1,8,14,Math.PI*1.2),tipM,cx+s*(W/2+.55),y2+2.25,cz,g);d.rotation.set(0,0,s>0?-.3:Math.PI+.3);const t=mesh(new THREE.ConeGeometry(.1,.5,6),tipM,cx+s*(W/2+.95),y2+2.5,cz,g);t.rotation.z=-s*.6}
    mesh(new THREE.SphereGeometry(.26,14,10),M(0xff6a3a,{emissive:0xd8392b,emissiveIntensity:.4}),cx,y2+2.45,cz,g);
    for(const s of[-1,1]){const cl=mesh(new THREE.TorusGeometry(.2,.06,6,10,Math.PI),gold,cx+s*.4,y2+2.2,cz,g);cl.rotation.z=s>0?0:Math.PI}
    for(const x of[h.x1+.2,-9.2,-4.8,h.x2-.2]){C(.16,.18,Ys-drop+.15,red,x,(Ys-drop+.15)/2,h.z2+ovS-.3,12);C(.24,.26,.2,stoneMat,x,.1,h.z2+ovS-.3,12)}
    for(const x of[-9.2,-7,-4.8]){const l=mesh(new THREE.SphereGeometry(.26,14,10),M(0xd8292b,{emissive:0xc81e1e,emissiveIntensity:.35,roughness:.5}),x,1.85,h.z2+ovS-.75,g);l.scale.y=1.2;C(.12,.12,.08,gold,x,2.17,h.z2+ovS-.75);C(.12,.12,.08,gold,x,1.53,h.z2+ovS-.75);C(.03,.01,.3,gold,x,1.35,h.z2+ovS-.75,5)}
    for(const s of[-1,1]){B(.32,1.7,.05,red,-7+s*1.05,1.2,h.z2+.04);for(let i=0;i<5;i++)B(.16,.16,.02,gold,-7+s*1.05,1.85-i*.32,h.z2+.08)}
    B(1.8,.35,.06,red,-7,2.55,h.z2+.04);B(1.5,.12,.02,gold,-7,2.55,h.z2+.08);
    B(W+1.2,.14,ovS+.2,stoneMat,cx,.07,h.z2+ovS/2);
    for(const x of[h.x1+1,h.x2-1]){B(.6,.4,.6,M(0x5a6a7a),x,.2,h.z2+ovS+.6);mesh(new THREE.SphereGeometry(.45,10,8),M(0x3f7f2a),x,.85,h.z2+ovS+.6,g).scale.y=.7}
    return}
  if(k==='H3bt'){ // BIỆT THỰ: 2 tầng vữa trắng, mái chóp, tháp tròn mái nhọn có cờ, sảnh cột kiểu cổ điển, ban công lan can
    const UH=2.7,top=H+UH;upperShell(UH,[h.x1+1.4,h.x2-2.9],sideWins);B(W+.3,.22,D+.3,white,cx,H,cz);B(W+.4,.25,D+.4,white,cx,top,cz);stairs(-2.05,-7.3);
    // phòng giải trí trên lầu: TV, sofa, bàn bi-a, máy chơi game, kính thiên văn ngoài ban công
    B(2.4,.5,.5,wood,-8.5,F+.25,-9.45);B(2.1,1.2,.08,new THREE.MeshStandardMaterial({color:0x1a2a3a,emissive:0x3a6ab8,emissiveIntensity:.5}),-8.5,F+1.35,-9.62);
    B(2.6,.45,.9,cloth(0x3f6fb5),-8.5,F+.23,-6.5);B(2.6,.65,.22,cloth(0x3f6fb5),-8.5,F+.6,-6.05);for(const s of[-1,1])B(.22,.6,.9,cloth(0x35609e),-8.5+s*1.4,F+.3,-6.5);for(const x of[-9.2,-7.8])B(.8,.12,.7,cloth(0x5a88cf),x,F+.5,-6.55);
    B(1.2,.08,.6,M(0xf2efe6),-8.5,F+.42,-7.8);for(const[x,z]of[[-9,-8],[-8,-8],[-9,-7.6],[-8,-7.6]])C(.03,.03,.4,dark,x,F+.2,z,4);
    {const rg=mesh(new THREE.PlaneGeometry(3.4,2.4),cloth(0xc9a26a),-8.5,F+.01,-7.3,g);rg.rotation.x=-Math.PI/2}
    B(2.4,.75,1.4,wood,-4.6,F+.38,-6.2);B(2.2,.06,1.2,M(0x2f8f4a,{roughness:1}),-4.6,F+.78,-6.2);for(let i=0;i<7;i++)mesh(new THREE.SphereGeometry(.05,8,6),M([0xffffff,0xd8392b,0xffd23f,0x3f6fb5,0x6fbf4a,0x2a2a2a,0xa98bff][i]),-5.2+i*.18,F+.86,-6.2+Math.sin(i*2)*.3,g);
    {const cue=B(1.4,.03,.03,M(0xd8b48a),-4.4,F+.84,-5.75);cue.rotation.y=.3}
    B(.8,1.8,.7,M(0x2a1a4a),-3.6,F+.9,-9.35);B(.65,.5,.05,new THREE.MeshStandardMaterial({color:0x101030,emissive:0xd84aff,emissiveIntensity:.7}),-3.6,F+1.35,-8.99);B(.7,.1,.3,M(0xd8392b),-3.6,F+.95,-8.95);
    B(.4,2,1.6,wood,-11.4,F+1,-5.4);for(let r=0;r<4;r++)for(let i=0;i<7;i++)B(.25,.3,.12,M([0xd8392b,0x3f6fb5,0xffd23f,0x6fbf4a][(r+i)%4]),-11.25,F+.35+r*.45,-6+i*.18);
    for(const[x,z]of[[-11.2,-9.2],[-6.2,-9.3]]){C(.22,.17,.4,M(0xf2efe6),x,F+.2,z,10);mesh(new THREE.IcosahedronGeometry(.42,1),M(0x4f8f2f),x,F+.75,z,g)}
    {const tg=new THREE.Group();tg.position.set(-8.8,H+.25,h.z2+.9);g.add(tg);for(let i=0;i<3;i++){const l=mesh(new THREE.CylinderGeometry(.02,.02,1.1,4),ironM,Math.cos(i*2.1)*.2,.5,Math.sin(i*2.1)*.2,tg);l.rotation.set(Math.sin(i*2.1)*.35,0,-Math.cos(i*2.1)*.35)}const tb=mesh(new THREE.CylinderGeometry(.07,.1,.9,12),M(0xf2efe6,{metalness:.3}),0,1.1,0,tg);tb.rotation.x=-.9}
    const hip=new THREE.ConeGeometry(1,1,4,1);hip.rotateY(Math.PI/4);const hr=mesh(hip,roofM,cx,top+1.1,cz,g);hr.scale.set((W+1.2)/Math.SQRT2,2.2,(D+1.2)/Math.SQRT2);
    for(const x of[h.x1+1.4,h.x2-2.9])win(x,H+1.3,h.z2+.01,1,1.3,1,true);for(const z of sideWins){win(h.x1-.01,H+1.3,z,.9,1.2,-2,true);win(h.x2+.01,H+1.3,z,.9,1.2,2,true)}
    const tx=h.x2-.3,tz=h.z2-.3;C(1.05,1.05,UH+2.3,wallM,tx,H+(UH+2.3)/2,tz,20);const cb=mesh(new THREE.ConeGeometry(1.05,1.1,20),wallM,tx,H-.55,tz,g);cb.rotation.x=Math.PI;C(1.15,1.15,.18,white,tx,top+2.3,tz,20);
    const tc=mesh(new THREE.ConeGeometry(1.3,2.6,20),roofM,tx,top+2.3+1.3,tz,g);C(.03,.03,1.4,M(0x444444),tx,top+2.3+3.1,tz,6);B(.6,.35,.02,M(0xd8392b),tx+.3,top+2.3+3.55,tz);
    for(let i=0;i<3;i++){const a=-.3+i*.8;win(tx+Math.cos(a)*1.06,top+1,tz+Math.sin(a)*1.06,.45,.9,1,true).rotation.y=Math.PI/2-a}
    const cz2=h.z2+1.8;for(const x of[-9.4,-8.1,-5.9,-4.6]){C(.17,.2,H,white,x,H/2,cz2,14);C(.28,.28,.18,white,x,.09,cz2,12);B(.38,.12,.38,white,x,H-.06,cz2)}
    B(5.6,.3,2.3,white,-7,H+.1,h.z2+1.1);
    const pd=new THREE.Shape();pd.moveTo(-2.8,0);pd.lineTo(0,1.1);pd.lineTo(2.8,0);pd.closePath();mesh(new THREE.ExtrudeGeometry(pd,{depth:.3,bevelEnabled:false}),white,-7,H+.25,cz2-.1,g);
    for(let i=0;i<3;i++)B(3-i*.4,.13,.5,white,-7,.065+i*.13,h.z2+2.5-i*.3);
    for(const x of[-10.3,-3.7]){C(.28,.2,.5,white,x,.25,h.z2+2.3,12);mesh(new THREE.SphereGeometry(.4,10,8),M(0x4f9a3a),x,.85,h.z2+2.3,g)}
    shutters(M(0x4a6fa5,{roughness:.6}));
    lantern(-8.1,2.1,h.z2+.2,M(0xfff3c8,{emissive:0xffd27a,emissiveIntensity:.7}));lantern(-5.9,2.1,h.z2+.2,M(0xfff3c8,{emissive:0xffd27a,emissiveIntensity:.7}));return}
  gableFront(H,2.4,.45,roofM);
}
/* ---- nội thất (dựng một lần, đặt vị trí theo cấp nhà) ---- */
const FURNG={};let lampLight=null,fireLight=null,chandLight=null;const fishes=[];
{
  const F=k=>{const f=new THREE.Group();f.visible=false;scene.add(f);FURNG[k]=f;return f};
  const fm=floorMat,dark=plankDark,white=M(0xf5f1e8),gloss=new THREE.MeshPhysicalMaterial({color:0x111114,roughness:.15,clearcoat:1,metalness:.2});
  {const f=F('bed');mesh(new THREE.BoxGeometry(1.7,.35,2.2),fm,0,.25,0,f);mesh(new THREE.BoxGeometry(1.55,.2,2.05),white,0,.52,0,f);
    mesh(new THREE.BoxGeometry(1.58,.09,1.3),M(0x3b6fb0,{roughness:1}),0,.63,.35,f);mesh(new THREE.BoxGeometry(1.1,.14,.42),M(0xffffff),0,.68,-.78,f);mesh(new THREE.BoxGeometry(1.7,1,.12),fm,0,.6,-1.08,f)}
  {const f=F('lamp');mesh(new THREE.BoxGeometry(.55,.55,.55),fm,0,.28,0,f);mesh(new THREE.CylinderGeometry(.06,.1,.35,10),M(0x333333),0,.72,0,f);
    mesh(new THREE.ConeGeometry(.22,.25,14,1,true),M(0xffe2a8,{emissive:0xffb85a,emissiveIntensity:.8,side:THREE.DoubleSide}),0,1.0,0,f);
    lampLight=new THREE.PointLight(0xffc070,0,10,1.6);lampLight.position.set(.3,1.3,0);f.add(lampLight)}
  {const f=F('table');mesh(new THREE.BoxGeometry(1.4,.08,1.2),fm,0,.78,0,f);for(const[x,z]of[[-.6,-.5],[.6,-.5],[-.6,.5],[.6,.5]])mesh(new THREE.BoxGeometry(.07,.76,.07),dark,x,.38,z,f);
    for(const s of[-1,1]){const z=s*.9;mesh(new THREE.BoxGeometry(.5,.06,.5),fm,0,.48,z,f);mesh(new THREE.BoxGeometry(.5,.55,.06),fm,0,.76,z+s*.24,f);for(const[x,zz]of[[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]])mesh(new THREE.BoxGeometry(.05,.46,.05),dark,x,.23,z+zz,f)}
    mesh(new THREE.CylinderGeometry(.08,.06,.22,10),M(0x6fa0d8,{roughness:.3}),0,.93,0,f)}
  {const f=F('rug');const t=textCanvas(256,180,(c,W,H)=>{c.fillStyle='#a8442e';c.fillRect(0,0,W,H);c.strokeStyle='#f2d28a';c.lineWidth=8;c.strokeRect(14,14,W-28,H-28);c.strokeStyle='#2f5f7a';c.lineWidth=6;c.strokeRect(34,34,W-68,H-68);
      c.fillStyle='#f2d28a';for(let i=0;i<5;i++){c.beginPath();c.moveTo(W/2,50+i*18);c.lineTo(W/2+20,60+i*18);c.lineTo(W/2,70+i*18);c.lineTo(W/2-20,60+i*18);c.fill()}});
    const r=mesh(new THREE.PlaneGeometry(2.4,1.7),M(0xffffff,{map:t,roughness:1}),0,.04,0,f);r.rotation.x=-Math.PI/2;r.receiveShadow=true}
  {const f=F('plant');mesh(new THREE.CylinderGeometry(.22,.16,.4,12),M(0xb8643c),0,.2,0,f);for(let i=0;i<5;i++)mesh(new THREE.IcosahedronGeometry(.22,0),i%2?leafMat:leafDark,Math.cos(i*1.3)*.12,.55+i*.09,Math.sin(i*1.3)*.12,f)}
  {const f=F('wardrobe');mesh(new THREE.BoxGeometry(1.2,2.1,.55),fm,0,1.05,0,f);mesh(new THREE.BoxGeometry(.02,1.9,.02),dark,0,1.05,.28,f);for(const s of[-1,1])mesh(new THREE.SphereGeometry(.035,8,6),M(0xd4a843,{metalness:.8,roughness:.3}),s*.1,1.1,.3,f)}
  {const f=F('stove');mesh(new THREE.BoxGeometry(.95,.8,.65),M(0x2b2b30,{metalness:.6,roughness:.5}),0,.4,0,f);mesh(new THREE.CylinderGeometry(.09,.09,2.4,10),M(0x2b2b30,{metalness:.6}),.2,2,-.15,f);
    mesh(new THREE.CylinderGeometry(.2,.16,.2,14),M(0x8a8f96,{metalness:.8,roughness:.3}),-.15,.9,0,f);mesh(new THREE.BoxGeometry(.4,.2,.04),M(0xff7a2a,{emissive:0xff5a1a,emissiveIntensity:.7}),0,.3,.33,f)}
  {const f=F('shelf');mesh(new THREE.BoxGeometry(1.4,1.9,.04),dark,0,.95,-.18,f);for(const s of[-1,1])mesh(new THREE.BoxGeometry(.04,1.9,.4),fm,s*.68,.95,0,f);
    for(let i=0;i<5;i++){mesh(new THREE.BoxGeometry(1.36,.03,.38),fm,0,.05+i*.45,0,f);if(i<4)for(let b=0;b<9;b++){const hh=.22+Math.random()*.12;mesh(new THREE.BoxGeometry(.1,hh,.26),M([0x8a2b2b,0x2b5a8a,0x2f7a3f,0xc9a24a,0x5a3d26][b%5]),-.56+b*.135,.07+i*.45+hh/2,0,f)}}}
  {const f=F('paint');mesh(new THREE.BoxGeometry(.95,.7,.04),dark,0,1.8,0,f);
    const t=textCanvas(256,190,(c,W,H)=>{const gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#8fd0f0');gr.addColorStop(.55,'#ffe8b0');gr.addColorStop(.56,'#6fae4a');gr.addColorStop(1,'#3f7a2a');c.fillStyle=gr;c.fillRect(0,0,W,H);
      c.fillStyle='#ffd23f';c.beginPath();c.arc(190,50,22,0,6.28);c.fill();c.fillStyle='#4f8a3a';c.beginPath();c.moveTo(0,110);c.quadraticCurveTo(70,60,140,108);c.quadraticCurveTo(200,80,256,105);c.lineTo(256,190);c.lineTo(0,190);c.fill();
      c.fillStyle='#b5543a';c.fillRect(60,120,40,28);c.beginPath();c.moveTo(55,120);c.lineTo(80,100);c.lineTo(105,120);c.fill()});
    mesh(new THREE.PlaneGeometry(.82,.57),M(0xffffff,{map:t}),0,1.8,.022,f)}
  {const f=F('sofa');const fab=M(0x4f7a8a,{roughness:1});mesh(new THREE.BoxGeometry(2,.4,.85),fab,0,.22,0,f);for(const s of[-1,1])mesh(new THREE.BoxGeometry(.9,.15,.66),fab,s*.46,.48,-.06,f);
    mesh(new THREE.BoxGeometry(2,.6,.2),fab,0,.72,.33,f);for(const s of[-1,1])mesh(new THREE.BoxGeometry(.18,.55,.85),fab,s*.91,.5,0,f);mesh(new THREE.BoxGeometry(.4,.3,.12),M(0xf2d28a),-.5,.7,.18,f)}
  {const f=F('fire');mesh(new THREE.BoxGeometry(1.6,1.2,.6),stoneMat,0,.6,0,f);mesh(new THREE.BoxGeometry(.9,.65,.12),M(0x111111),0,.42,.26,f);mesh(new THREE.BoxGeometry(1.8,.1,.7),dark,0,1.25,.05,f);
    for(let i=0;i<3;i++){const fl=mesh(new THREE.ConeGeometry(.12,.4,8),new THREE.MeshBasicMaterial({color:i%2?0xffd23f:0xff7a2a,toneMapped:false}),-.2+i*.2,.32,.2,f);fl.userData.flame=1}
    fireLight=new THREE.PointLight(0xff8a3a,0,7,1.8);fireLight.position.set(0,.6,.7);f.add(fireLight)}
  {const f=F('bath');const tub=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.15,clearcoat:1});mesh(new THREE.BoxGeometry(1.7,.55,.8),tub,0,.3,0,f);mesh(new THREE.BoxGeometry(1.5,.04,.6),new THREE.MeshStandardMaterial({color:0x8fd0ff,roughness:.05,transparent:true,opacity:.8}),0,.5,0,f);
    mesh(new THREE.CylinderGeometry(.03,.03,.35,8),M(0xc0c4c8,{metalness:.9,roughness:.2}),-.75,.7,0,f)}
  {const f=F('aqua');mesh(new THREE.BoxGeometry(1.2,.7,.5),fm,0,.35,0,f);mesh(new THREE.BoxGeometry(1.15,.6,.45),new THREE.MeshPhysicalMaterial({color:0xddeeff,roughness:.05,transparent:true,opacity:.25}),0,1.0,0,f);
    mesh(new THREE.BoxGeometry(1.08,.48,.38),new THREE.MeshStandardMaterial({color:0x3fa0d8,transparent:true,opacity:.45}),0,.98,0,f);mesh(new THREE.BoxGeometry(1.08,.06,.38),M(0xd8c4a0),0,.74,0,f);
    for(let i=0;i<4;i++){const fi=mesh(new THREE.BoxGeometry(.1,.05,.03),M(i%2?0xff8a2a:0xffd23f,{emissive:0x331100}),0,.95,0,f);fi.userData.ph=i*1.7;fishes.push(fi)}}
  {const f=F('gramo');mesh(new THREE.BoxGeometry(.6,.6,.6),fm,0,.3,0,f);mesh(new THREE.BoxGeometry(.42,.14,.36),dark,0,.67,0,f);mesh(new THREE.CylinderGeometry(.16,.16,.02,20),M(0x111111),0,.75,0,f);
    const hn=mesh(new THREE.ConeGeometry(.2,.45,16,1,true),M(0xd4a843,{metalness:.8,roughness:.3,side:THREE.DoubleSide}),.12,1.05,-.05,f);hn.rotation.z=-.9}
  {const f=F('chand');mesh(new THREE.CylinderGeometry(.02,.02,.5,6),M(0xd4a843,{metalness:.8}),0,3.35,0,f);mesh(new THREE.TorusGeometry(.45,.03,8,24),M(0xd4a843,{metalness:.8,roughness:.3}),0,3.0,0,f).rotation.x=Math.PI/2;
    for(let i=0;i<8;i++){const a=i/8*6.28;mesh(new THREE.SphereGeometry(.06,8,6),M(0xfff2c8,{emissive:0xffd890,emissiveIntensity:1}),Math.cos(a)*.45,3.05,Math.sin(a)*.45,f);mesh(new THREE.OctahedronGeometry(.05,0),new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:0,transmission:.6}),Math.cos(a)*.45,2.88,Math.sin(a)*.45,f)}
    chandLight=new THREE.PointLight(0xffe0a8,0,14,1.4);chandLight.position.y=2.8;f.add(chandLight)}
  {const f=F('piano');mesh(new THREE.BoxGeometry(1.5,1.15,.5),gloss,0,.58,-.05,f);mesh(new THREE.BoxGeometry(1.4,.05,.25),white,0,.76,.3,f);
    for(let i=0;i<10;i++)if(i%7!==2&&i%7!==6)mesh(new THREE.BoxGeometry(.05,.04,.14),gloss,-.62+i*.14,.8,.25,f);
    mesh(new THREE.BoxGeometry(.8,.45,.35),gloss,0,.23,.75,f)}
  for(const k in FURNG)shadowAll(FURNG[k]);
}
function placeFurniture(up,t){
  const lv=houseLv(up);
  for(const f of FURN){const g=FURNG[f.k],p=f.P[lv],on=!!up[f.k]&&!!p;g.visible=on;if(on){g.position.set(p[0],0,p[1]);g.rotation.y=p[2]}}
  if(FURNG.chand.visible)FURNG.chand.position.y=HOUSES[lv].h-3.6;
  for(const fi of fishes){const a=t*.8+fi.userData.ph;fi.position.set(Math.cos(a)*.4,.9+Math.sin(a*1.7)*.12,Math.sin(a)*.12);fi.rotation.y=-a+(Math.cos(a)>0?0:Math.PI)}
  FURNG.fire.children.forEach(c=>{if(c.userData.flame)c.scale.y=.8+Math.random()*.5});
}

/* ---- giếng ---- */
{
  const g=new THREE.Group();g.position.set(WELL.x,0,WELL.z);scene.add(g);
  mesh(new THREE.CylinderGeometry(1,1.05,.9,24,1,true),stoneMat,0,.45,0,g);
  mesh(new THREE.CylinderGeometry(.86,.86,.9,24,1,true),M(0x7d776d,{side:THREE.BackSide}),0,.45,0,g);
  mesh(new THREE.TorusGeometry(.93,.1,8,24),stoneMat,0,.9,0,g).rotation.x=Math.PI/2;
  mesh(new THREE.CircleGeometry(.86,24),waterMat,0,.35,0,g).rotation.x=-Math.PI/2;
  for(const s of[-1,1])mesh(new THREE.BoxGeometry(.14,2.2,.14),woodMat,s*.95,1.1,0,g);
  mesh(new THREE.BoxGeometry(2.6,.08,1.6),roofMat,0,2.35,-.35,g).rotation.x=-.45;mesh(new THREE.BoxGeometry(2.6,.08,1.6),roofMat,0,2.35,.35,g).rotation.x=.45;
  mesh(new THREE.CylinderGeometry(.07,.07,2,8),plankDark,0,1.75,0,g).rotation.z=Math.PI/2;
  mesh(new THREE.CylinderGeometry(.2,.16,.3,12),woodMat,0,1.2,0,g);
  shadowAll(g);signBoard('GIẾNG NƯỚC',1.6,WELL.x,1.3,WELL.z+1.25);
}
/* ---- chuồng gà ---- */
{
  const g=new THREE.Group();g.position.set(17.2,0,6.6);scene.add(g);
  mesh(new THREE.BoxGeometry(2.6,1.5,2.4),woodMat,0,.95,0,g);
  for(const s of[-1,1])mesh(new THREE.BoxGeometry(2.9,.08,1.5),roofMat,0,1.95,s*.62,g).rotation.x=s*.55;
  mesh(new THREE.BoxGeometry(.7,.7,.06),plankDark,-.6,.55,-1.22,g);
  mesh(new THREE.BoxGeometry(.5,.05,1),woodMat,-.6,.12,-1.6,g).rotation.x=.35;
  for(const[x,z]of[[-1.1,-1],[1.1,-1],[-1.1,1],[1.1,1]])mesh(new THREE.BoxGeometry(.12,.2,.12),plankDark,x,.1,z,g);
  shadowAll(g);
  const tr=new THREE.Group();tr.position.set(TROUGH.x,0,TROUGH.z);scene.add(tr);
  mesh(new THREE.BoxGeometry(1.8,.35,.5),woodMat,0,.2,0,tr);
  window.__feedMesh=mesh(new THREE.BoxGeometry(1.6,.05,.35),yellowMat,0,.32,0,tr);shadowAll(tr);
  signBoard('MÁNG ĂN',1.3,TROUGH.x,.85,TROUGH.z-.3);signBoard('CHUỒNG GÀ',1.6,14,1.5,.85);
  for(const[x,z]of[[20.5,3],[20.6,6.2]]){const hay=mesh(new THREE.CylinderGeometry(.6,.6,1,16),M(0xe0c26a,{roughness:1}),x,.5,z);hay.rotation.z=Math.PI/2;hay.castShadow=true}
}
/* ---- cửa hàng ---- */
{
  const g=new THREE.Group();g.position.set(SHOP.x,0,SHOP.z);scene.add(g);
  mesh(new THREE.BoxGeometry(2.6,1,1.2),woodMat,0,.5,0,g);
  for(const[x,z]of[[-1.2,-.5],[1.2,-.5],[-1.2,.5],[1.2,.5]])mesh(new THREE.BoxGeometry(.1,2.3,.1),plankDark,x,1.15,z,g);
  const stripes=textCanvas(256,64,(c,W,H)=>{for(let i=0;i<8;i++){c.fillStyle=i%2?'#ffffff':'#d8392b';c.fillRect(i*32,0,32,H)}});
  mesh(new THREE.BoxGeometry(2.9,.06,1.6),M(0xffffff,{map:stripes}),0,2.35,0,g).rotation.x=-.18;
  // bày dụng cụ trên quầy
  const steel=M(0x9aa0a6,{metalness:.8,roughness:.35});
  const h1=mesh(new THREE.CylinderGeometry(.02,.02,.9,6),plankDark,-.8,1.05,0,g);h1.rotation.z=1.2;mesh(new THREE.BoxGeometry(.18,.03,.12),steel,-.42,1.2,0,g);
  mesh(new THREE.SphereGeometry(.13,10,8),M(0xb08a5a),.1,1.12,0,g);mesh(new THREE.CylinderGeometry(.08,.09,.16,12),metalGreen,.7,1.08,0,g);
  shadowAll(g);signBoard('CỬA HÀNG',1.8,SHOP.x,2.75,SHOP.z+.4);
}
/* ---- thùng giao hàng + bảng đơn ---- */
{
  const g=new THREE.Group();g.position.set(SHIPBOX.x,0,SHIPBOX.z);scene.add(g);
  const fb=mesh(new THREE.BoxGeometry(1.05,.9,1.05),woodMat,0,.45,0,g);shadowAll(g);
  phModel('wooden_crate_02').then(m=>{shadowAll(m);g.remove(fb);g.add(fitTo(m,1.05,'xz'))}).catch(()=>{});
  signBoard('GIAO HÀNG',1.5,SHIPBOX.x,1.55,SHIPBOX.z+.1,0,'#ffe27a');
  for(const s of[-1,1])mesh(new THREE.BoxGeometry(.08,1.6,.08),plankDark,SHIPBOX.x+s*.65,.8,SHIPBOX.z+.1);
}
const boardTex=textCanvas(512,384,()=>{});
{ const g=new THREE.Group();g.position.set(BOARD.x,0,BOARD.z);scene.add(g);
  for(const s of[-1,1])mesh(new THREE.BoxGeometry(.1,2.3,.1),plankDark,s*.8,1.15,0,g);
  mesh(new THREE.BoxGeometry(1.8,1.35,.06),[plankDark,plankDark,plankDark,plankDark,M(0xffffff,{map:boardTex}),plankDark],0,1.65,.03,g);
  mesh(new THREE.BoxGeometry(2,.06,.4),roofMat,0,2.4,.05,g);shadowAll(g)}
let lastBoard='';
function drawBoard(){
  const o=V&&V.ord&&V.ord[V.oi],key=V?V.s+'|'+V.oi+'|'+V.od.join(','):'';if(key===lastBoard)return;lastBoard=key;
  const c=boardTex.image,g=c.getContext('2d');g.fillStyle='#f4e3b5';g.fillRect(0,0,512,384);g.strokeStyle='#6b4a2f';g.lineWidth=12;g.strokeRect(6,6,500,372);
  g.fillStyle='#3a2a18';g.textAlign='center';g.font='800 44px "Baloo 2",Arial,sans-serif';g.fillText('ĐƠN HÀNG',256,58);
  if(!o){g.font='700 32px "Baloo 2",Arial,sans-serif';g.fillText(V&&V.s===2?'Mùa vụ đã xong!':'Chờ bắt đầu mùa vụ',256,200)}
  else{g.font='700 30px "Baloo 2",Arial,sans-serif';g.fillText(o.n,256,104,480);let y=150;g.textAlign='left';
    o.q.forEach((q,k)=>{if(!q)return;const d=V.od[k];g.font='30px sans-serif';g.fillText(ITE[k],70,y+4);g.font='700 27px "Baloo 2",Arial,sans-serif';g.fillStyle=d>=q?'#2f7a1f':'#3a2a18';g.fillText(ITN[k]+': '+d+'/'+q,120,y);g.fillStyle='#3a2a18';y+=33})}
  boardTex.needsUpdate=true;
}
/* ---- ao nước ở cánh đồng phía Bắc ---- */
{const w=mesh(new THREE.CircleGeometry(POND.r,40),new THREE.MeshStandardMaterial({color:0x3a7f9a,roughness:.05,metalness:.3}),POND.x,.05,POND.z);w.rotation.x=-Math.PI/2;
 for(let i=0;i<22;i++){const a=i/22*6.28;const s=mesh(new THREE.DodecahedronGeometry(.28+Math.random()*.15,0),stoneMat,POND.x+Math.cos(a)*(POND.r+.15),.12,POND.z+Math.sin(a)*(POND.r+.15));s.castShadow=true}
 for(let i=0;i<14;i++){const a=Math.random()*6.28,r=POND.r-.3;mesh(new THREE.CylinderGeometry(.02,.03,.9+Math.random()*.5,5),stemMat,POND.x+Math.cos(a)*r,.45,POND.z+Math.sin(a)*r)}
 for(let i=0;i<4;i++){const l=mesh(new THREE.CircleGeometry(.3,12),leafMat,POND.x+(Math.random()-.5)*3,.07,POND.z+(Math.random()-.5)*3);l.rotation.x=-Math.PI/2}}
/* ---- cây quanh trang trại ---- */
const treeSlots=[];
let treeModel=null,treeLoading=false,treeMode=null;const trunkMat=M(0x5a3d26),trunkG=new THREE.CylinderGeometry(.22,.35,2.6,8),crownG=[0,1,2].map(i=>new THREE.IcosahedronGeometry(1.6-i*.3,1));
{const R=[];for(let x=WB.x1-6;x<=WB.x2+6;x+=12){R.push([x+Math.random()*3,WB.z1-7-Math.random()*4]);R.push([x+Math.random()*3,WB.z2+7+Math.random()*4])}for(let z=WB.z1+4;z<WB.z2;z+=12){R.push([WB.x1-7-Math.random()*4,z]);R.push([WB.x2+7+Math.random()*4,z])}
 R.push([-48,-34],[-38,-30],[-50,-2],[42,-36],[26,-36]);
 for(const[x,z]of R){if(Math.abs(x)<9&&z>WB.z2)continue;const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=Math.random()*6;g.userData.h=6+Math.random()*2.5;scene.add(g);treeSlots.push(g)}}
function setTrees(real){
  const want=real&&treeModel?'real':'simple';
  if(real&&!treeModel&&!treeLoading){treeLoading=true;phModel('island_tree_01').then(model=>{shadowAll(model);model.traverse(m=>{if(m.isMesh&&m.material){m.material.alphaTest=.4;m.material.transparent=false;m.material.side=THREE.DoubleSide}});treeModel=model;setTrees(SET.trees)}).catch(()=>{})}
  if(want===treeMode)return;treeMode=want;
  for(const g of treeSlots){g.clear();
    if(want==='real')g.add(fitTo(treeModel.clone(),g.userData.h));
    else{mesh(trunkG,trunkMat,0,1.3,0,g);for(let i=0;i<3;i++)mesh(crownG[i],i%2?leafDark:leafMat,(i-1)*.5,3+i*.9,(i%2-.5)*.6,g);shadowAll(g)}}
}
phModel('Barrel_01').then(m=>{shadowAll(m);for(const[x,z]of[[-11.4,.2],[-10.8,.9],[-8.3,2.9]]){const b=fitTo(m.clone(),.9);b.position.set(x,0,z);scene.add(b)}}).catch(()=>{});
const scarecrow=new THREE.Group();{scarecrow.position.set(6.6,0,-5);mesh(new THREE.CylinderGeometry(.06,.06,2.2,6),woodMat,0,1.1,0,scarecrow);mesh(new THREE.CylinderGeometry(.05,.05,1.5,6),woodMat,0,1.6,0,scarecrow).rotation.z=Math.PI/2;
  mesh(new THREE.BoxGeometry(.6,.7,.3),M(0x3b6fb0),0,1.45,0,scarecrow);mesh(new THREE.SphereGeometry(.22,12,10),M(0xe8d39a),0,2.05,0,scarecrow);mesh(new THREE.ConeGeometry(.45,.3,16),hatMat,0,2.3,0,scarecrow);shadowAll(scarecrow);scarecrow.visible=false;scene.add(scarecrow)}

/* ---- ô ruộng & cây trồng (16 loại, dựng theo kiểu dáng, gộp hình khối để nhẹ máy) ---- */
const P_=(geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{const g=geo.clone();g.scale(sx,sy,sz);g.rotateX(rx);g.rotateZ(rz);g.rotateY(ry);g.translate(x,y,z);return[g,mat]};
const bladeG=new THREE.ConeGeometry(.04,.4,5);bladeG.translate(0,.2,0);
const ballG=new THREE.SphereGeometry(.5,12,8),cylG=new THREE.CylinderGeometry(.5,.5,1,8),leafG=new THREE.SphereGeometry(.5,8,6),coneG=new THREE.ConeGeometry(.5,1,8);
const CMAT={};const cmat=(c,o={})=>CMAT[c+JSON.stringify(o)]||(CMAT[c+JSON.stringify(o)]=M(c,{roughness:.5,...o}));
const lightLeaf=M(0x8fd45a,{roughness:.7}),petalMat=M(0xffd23f,{roughness:.6}),seedHeadMat=M(0x5a3d26,{roughness:.9}),stripeMat=M(0x9fcf6a,{roughness:.5});
function cropParts(ty,sg){
  const P=[],C=CROPS[ty],k=sg/3,fm=cmat(C.c);
  if(sg===0){for(const[x,z]of[[-.4,-.4],[.4,-.4],[-.4,.4],[.4,.4]]){P.push(P_(bladeG,leafMat,x-.03,0,z,0,0,.4,1,.4,1),P_(bladeG,leafMat,x+.03,0,z,0,0,-.4,1,.4,1))}return P}
  if(C.kind==='root'){ // củ: lá mọc thành khóm, chín thì lộ phần củ
    for(const[x,z]of[[-.45,-.45],[.45,-.45],[-.45,.45],[.45,.45],[0,0]]){
      const n=C.k==='onion'?3:5;for(let i=0;i<n;i++){const a=i*6.28/n;P.push(P_(bladeG,i%2?leafMat:leafDark,x+Math.cos(a)*.03,0,z+Math.sin(a)*.03,Math.sin(a)*.3,0,Math.cos(a)*.3,C.k==='onion'?.6:1,.6+k*(C.k==='onion'?1.1:.7),C.k==='onion'?.6:1))}
      if(sg===3){if(C.shape==='cone')P.push(P_(coneG,fm,x,.03,z,Math.PI,0,0,.16,.25,.16));
        else if(C.shape==='ball')P.push(P_(ballG,fm,x,.06,z,0,0,0,.2,C.k==='onion'?.2:.14,.2));
        else P.push(P_(ballG,fm,x,.05,z,0,i0(x,z),0,.3,.12,.14))}}}
  if(C.kind==='leafy'){
    if(!C.head){for(const[x,z]of[[-.45,-.45],[.45,-.45],[-.45,.45],[.45,.45]])for(let i=0;i<6;i++){const a=i*1.05;P.push(P_(leafG,i%2?lightLeaf:leafMat,x+Math.cos(a)*.08*k,.08+.04*k,z+Math.sin(a)*.08*k,Math.sin(a)*.5,0,Math.cos(a)*.5,.18+.12*k,.08+.06*k,.18+.12*k))}}
    else{for(const[x,z]of[[-.4,-.4],[.4,.4],[-.4,.4],[.4,-.4]]){for(let i=0;i<5;i++){const a=i*1.26;P.push(P_(leafG,leafDark,x+Math.cos(a)*.15,.15+.1*k,z+Math.sin(a)*.15,Math.sin(a)*.8,0,Math.cos(a)*.8,.14,.04,.26*k+.08))}
      if(sg===3)for(let i=0;i<5;i++)P.push(P_(ballG,fm,x+Math.cos(i*1.3)*.07,.36+(i%2)*.04,z+Math.sin(i*1.3)*.07,0,0,0,.12,.1,.12))}}}
  if(C.kind==='bush'){ // bụi có cọc, chín thì ra trái
    const low=C.low,h=low?.25:.8;
    if(!low)P.push(P_(cylG,stemMat,0,(h*k+.2)/2,0,0,0,0,.04,h*k+.2,.04));
    const spots=low?[[-.4,-.4],[.4,-.4],[-.4,.4],[.4,.4]]:[[0,0],[.25,.15],[-.2,.2],[.1,-.25]];
    for(const[x,z]of spots){const s=low?.35:.5*k+.15;P.push(P_(leafG,leafMat,x*(low?1:k),low?.12:.3+.4*k,z*(low?1:k),0,0,0,s,low?.15:s*.9,s))}
    if(sg===3){const fr=low?[[-.4,-.25],[.35,-.45],[-.3,.45],[.45,.35],[.1,.15]].map(([x,z])=>[x,.08,z]):[[.25,.7,.2],[-.3,.55,.1],[.1,.9,-.28],[-.15,.42,-.3],[.32,.45,-.1],[-.05,.95,.25]];
      for(const[x,y,z]of fr){if(C.shape==='ball')P.push(P_(ballG,fm,x,y,z,0,0,0,.16,.15,.16));
        else if(C.shape==='big')P.push(P_(ballG,cmat([0xf2b632,0xd8261c,0x3f8a2f][Math.abs(x*10|0)%3]),x,y,z,0,0,0,.2,.22,.2));
        else if(C.shape==='long')P.push(P_(ballG,fm,x,y-.08,z,0,0,0,.13,.3,.13));
        else P.push(P_(coneG,fm,x,y-.05,z,Math.PI,0,0,low?.08:.05,low?.12:.2,low?.08:.05))}}}
  if(C.kind==='vine'){ // dây bò trên đất
    for(let i=0;i<3+sg*2;i++){const a=i*2.1,r=.2+i*.06;P.push(P_(leafG,i%2?leafMat:leafDark,Math.cos(a)*r,.08,Math.sin(a)*r,0,0,0,.35,.08,.35))}
    if(sg>=2){const big=C.shape==='huge';
      if(big){const s=sg===3?(C.k==='watermelon'?.85:.75):.3;P.push(P_(ballG,sg===3?fm:leafDark,0,sg===3?.3:.15,0,0,.5,0,s*(C.k==='watermelon'?1.25:1),sg===3?.5:.24,s));
        if(sg===3&&C.k==='watermelon')for(let i=0;i<6;i++)P.push(P_(ballG,stripeMat,0,.3,0,0,i*.52,0,1.07,.52,.08));
        if(sg===3&&C.k==='pumpkin')P.push(P_(cylG,stemMat,0,.6,0,0,0,.3,.06,.18,.06))}
      else for(const[x,z]of[[.3,.2],[-.35,-.1],[.05,-.4]])P.push(P_(ballG,fm,x,.08,z,0,x*3,Math.PI/2,.09,sg===3?.32:.18,.09))}}
  if(C.kind==='stalk'){
    const pts=C.flower?[[-.35,-.3],[.35,.3]]:[[-.45,0],[.4,-.35],[.3,.45]];
    for(const[x,z]of pts){const h=.6+(C.flower?1.7:1.5)*k;P.push(P_(cylG,stemMat,x,h/2,z,0,0,0,.07,h,.07));
      for(let i=0;i<2+sg*2;i++){const a=i*2.4;P.push(P_(new THREE.BoxGeometry(.06,.02,.6),i%2?leafMat:leafDark,x+Math.cos(a)*.22,h*(.25+i*.1),z+Math.sin(a)*.22,0,-a,-.5))}
      if(sg===3){if(C.flower){P.push(P_(cylG,petalMat,x,h+.02,z+.08,1.3,0,0,.42,.04,.42),P_(cylG,seedHeadMat,x,h+.04,z+.1,1.3,0,0,.22,.05,.22))}
        else P.push(P_(cylG,cornMat,x+.1,h*.62,z,0,0,.25,.12,.35,.12),P_(cylG,huskMat,x+.1,h*.55,z,0,0,.25,.14,.2,.14))}
      else if(sg===2&&C.flower)P.push(P_(ballG,leafDark,x,h,z,0,0,0,.2,.12,.2))}}
  return P;
}
function i0(x,z){return(x+z)*2}
const CROPCACHE={};
function cropModel(ty,sg){
  const key=ty*4+sg;if(!CROPCACHE[key]){const by=new Map();for(const[g,m]of cropParts(ty,sg)){if(!by.has(m))by.set(m,[]);by.get(m).push(g.index?g.toNonIndexed():g)}
    CROPCACHE[key]=[...by].map(([m,gs])=>[mergeGeometries(gs.map(g=>{const c=new THREE.BufferGeometry();for(const a of['position','normal','uv'])c.setAttribute(a,g.getAttribute(a));return c})),m])}
  const grp=new THREE.Group();for(const[g,m]of CROPCACHE[key]){const me=new THREE.Mesh(g,m);me.castShadow=true;grp.add(me)}return grp;
}
const dropTex=textCanvas(64,64,(g)=>{g.fillStyle='#3b9be0';g.beginPath();g.moveTo(32,6);g.quadraticCurveTo(56,38,32,58);g.quadraticCurveTo(8,38,32,6);g.fill();g.strokeStyle='#fff';g.lineWidth=4;g.stroke()});
const starTex=textCanvas(64,64,(g)=>{g.fillStyle='#ffd23f';g.strokeStyle='#6b4a2f';g.lineWidth=4;g.beginPath();for(let i=0;i<10;i++){const r=i%2?13:28,a=i*Math.PI/5-Math.PI/2;g.lineTo(32+Math.cos(a)*r,34+Math.sin(a)*r)}g.closePath();g.fill();g.stroke()});
const lockTex=textCanvas(128,64,(g)=>{g.fillStyle='rgba(255,255,255,.85)';g.fillRect(0,0,128,64);g.fillStyle='#3a2a18';g.font='800 30px "Baloo 2",Arial';g.textAlign='center';g.fillText('ĐẤT KHÓA',64,44)});
const plots=PLOTS.map((p,i)=>{
  const g=new THREE.Group();g.position.set(p.x,0,p.z);scene.add(g);
  const frame=new THREE.Group();g.add(frame);
  for(const[x,z,w,d]of[[0,-.95,2,.1],[0,.95,2,.1],[-.95,0,.1,1.8],[.95,0,.1,1.8]])mesh(new THREE.BoxGeometry(w,.14,d),woodMat,x,.07,z,frame);
  const soil=mesh(new THREE.BoxGeometry(1.8,.1,1.8),soilMat,0,.05,0,g);soil.receiveShadow=true;soil.visible=false;
  const drop=new THREE.Sprite(new THREE.SpriteMaterial({map:dropTex,depthTest:false}));drop.scale.set(.45,.45,1);drop.position.y=1.4;drop.renderOrder=10;drop.visible=false;g.add(drop);
  const star=new THREE.Sprite(new THREE.SpriteMaterial({map:starTex,depthTest:false}));star.scale.set(.55,.55,1);star.position.y=1.6;star.renderOrder=10;star.visible=false;g.add(star);
  const lock=new THREE.Sprite(new THREE.SpriteMaterial({map:lockTex,transparent:true}));lock.scale.set(1.2,.6,1);lock.position.y=.6;lock.visible=false;g.add(lock);
  shadowAll(frame);return{g,frame,soil,drop,star,lock,crop:null,key:-1};
});

/* ---- gà, trứng, quạ ---- */
const chickG=(()=>{const P=[P_(ballG,whiteMat,0,.32,0,0,0,0,.4,.34,.5),P_(ballG,whiteMat,0,.55,-.22,0,0,0,.22,.24,.22),P_(new THREE.ConeGeometry(.05,.12,6),yellowMat,0,.55,-.36,-Math.PI/2),P_(new THREE.BoxGeometry(.04,.1,.12),redMat,0,.7,-.22),P_(new THREE.ConeGeometry(.12,.2,6),whiteMat,0,.42,.26,Math.PI/2.6),P_(cylG,yellowMat,-.08,.08,0,0,0,0,.03,.18,.03),P_(cylG,yellowMat,.08,.08,0,0,0,0,.03,.18,.03),P_(ballG,blackMat,-.08,.6,-.3,0,0,0,.04,.04,.04),P_(ballG,blackMat,.08,.6,-.3,0,0,0,.04,.04,.04)];
  const by=new Map();for(const[g,m]of P){if(!by.has(m))by.set(m,[]);by.get(m).push(g.toNonIndexed())}
  return[...by].map(([m,gs])=>[mergeGeometries(gs.map(g=>{const c=new THREE.BufferGeometry();for(const a of['position','normal','uv'])c.setAttribute(a,g.getAttribute(a));return c})),m])})();
function makeChicken(){const g=new THREE.Group();const b=new THREE.Group();g.add(b);for(const[geo,m]of chickG){const me=new THREE.Mesh(geo,m);me.castShadow=true;b.add(me)}g.userData.b=b;scene.add(g);return g}
const eggGeo=new THREE.SphereGeometry(.07,10,8);eggGeo.scale(1,1.3,1);const eggMat=M(0xf7ecd6,{roughness:.5});
function makeCrow(){const g=new THREE.Group();mesh(new THREE.SphereGeometry(.18,10,8),blackMat,0,.2,0,g).scale.set(1,.9,1.6);mesh(new THREE.SphereGeometry(.11,10,8),blackMat,0,.33,-.24,g);
  const bk=mesh(new THREE.ConeGeometry(.04,.14,6),M(0x555555),0,.32,-.38,g);bk.rotation.x=-Math.PI/2;
  const wl=new THREE.Group(),wr=new THREE.Group();wl.position.set(-.12,.25,0);wr.position.set(.12,.25,0);g.add(wl,wr);
  mesh(new THREE.BoxGeometry(.5,.02,.26),blackMat,-.25,0,0,wl);mesh(new THREE.BoxGeometry(.5,.02,.26),blackMat,.25,0,0,wr);
  g.userData.wl=wl;g.userData.wr=wr;shadowAll(g);scene.add(g);return g}

/* ---- dụng cụ (dùng chung cho tay mình và đồng đội) ---- */
const steelMat=new THREE.MeshStandardMaterial({color:0x9aa0a6,metalness:.85,roughness:.3});
const handleMat=M(0x8a5a32,{roughness:.7}),sackMat=M(0xb08a5a,{roughness:1}),feedSackMat=M(0xe0c26a,{roughness:1});
// i: 1 cuốc, 2 bình tưới, 3 liềm, 4 bao thức ăn, >=100 gói hạt giống (màu theo loại cây)
function toolModel(i){
  const g=new THREE.Group();
  if(i===1){mesh(new THREE.CylinderGeometry(.022,.026,1.05,8),handleMat,0,.38,0,g);const b=mesh(new THREE.BoxGeometry(.22,.17,.02),steelMat,0,.9,-.09,g);b.rotation.x=-1.25;mesh(new THREE.CylinderGeometry(.03,.03,.06,8),steelMat,0,.89,0,g).rotation.x=Math.PI/2}
  if(i===2){mesh(new THREE.CylinderGeometry(.09,.1,.2,14),metalGreen,0,0,0,g);const sp=mesh(new THREE.CylinderGeometry(.015,.022,.28,8),metalGreen,0,.03,-.17,g);sp.rotation.x=-1.1;
    mesh(new THREE.TorusGeometry(.08,.012,6,14,Math.PI),metalGreen,0,.1,.03,g).rotation.y=Math.PI/2;mesh(new THREE.CylinderGeometry(.035,.02,.04,10),metalGreen,0,.1,-.3,g).rotation.x=-1.1}
  if(i===3){mesh(new THREE.CylinderGeometry(.018,.022,.3,8),handleMat,0,0,0,g);const bl=mesh(new THREE.TorusGeometry(.13,.014,6,20,Math.PI*1.15),steelMat,0,.24,-.1,g);bl.rotation.set(0,Math.PI/2,.2)}
  if(i===4){mesh(new THREE.SphereGeometry(.15,12,10),feedSackMat,0,.06,0,g).scale.set(1,1.25,.8);mesh(new THREE.BoxGeometry(.16,.1,.01),M(0xd8392b),0,.08,-.12,g)}
  if(i===5){const r=mesh(new THREE.CylinderGeometry(.012,.024,1.3,8),handleMat,0,.45,0,g);mesh(new THREE.CylinderGeometry(.03,.03,.16,10),M(0x2a2a2a),0,-.05,0,g);
    mesh(new THREE.TorusGeometry(.045,.012,6,12),steelMat,.04,.12,0,g).rotation.y=Math.PI/2;mesh(new THREE.CylinderGeometry(.002,.002,.8,3),M(0xeeeeee),0,.7,-.02,g).rotation.x=.08;
    mesh(new THREE.SphereGeometry(.03,8,6),M(0xd8392b),0,.3,-.05,g)}
  if(i===6){mesh(new THREE.CylinderGeometry(.13,.1,.22,14,1,true),steelMat,0,.0,0,g);mesh(new THREE.CircleGeometry(.1,14),steelMat,0,-.11,0,g).rotation.x=Math.PI/2;
    const h=mesh(new THREE.TorusGeometry(.13,.008,6,16,Math.PI),handleMat,0,.11,0,g);h.rotation.y=Math.PI/2}
  if(i===7){for(const s of[-1,1]){const b=mesh(new THREE.BoxGeometry(.03,.32,.06),steelMat,s*.025,.22,0,g);b.rotation.z=s*.12;const h=mesh(new THREE.TorusGeometry(.06,.018,6,12),M(0xd8392b),s*.05,-.02,0,g);h.rotation.y=Math.PI/2}}
  if(i===8){const tk=mesh(new THREE.CylinderGeometry(.11,.11,.32,12),M(0xffd23f,{roughness:.4}),-.08,.1,.05,g);mesh(new THREE.CylinderGeometry(.04,.04,.06,8),M(0xd8392b),-.08,.29,.05,g);
    const w=mesh(new THREE.CylinderGeometry(.012,.012,.55,6),steelMat,.08,.28,-.1,g);w.rotation.x=.9;mesh(new THREE.CylinderGeometry(.02,.03,.06,8),M(0x2a2a2a),.08,.46,-.33,g).rotation.x=.9}
  if(i===9){mesh(new THREE.CylinderGeometry(.014,.014,.9,6),handleMat,0,.3,0,g);const h=mesh(new THREE.TorusGeometry(.17,.012,6,18),steelMat,0,.86,0,g);h.rotation.x=Math.PI/2;
    const n=mesh(new THREE.ConeGeometry(.17,.3,12,1,true),new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.55,side:THREE.DoubleSide}),0,.71,0,g);n.rotation.x=Math.PI}
  if(i===10){for(const s of[-1,1]){const b=mesh(new THREE.BoxGeometry(.025,.16,.04),steelMat,s*.02,.24,0,g);b.rotation.z=s*.25;const hnd=mesh(new THREE.BoxGeometry(.03,.2,.04),M(0x3f8f3a),s*.05,.06,0,g);hnd.rotation.z=-s*.2}}
  if(i===90){mesh(new THREE.BoxGeometry(.2,.26,.09),M(0x6fbf4a,{roughness:.9}),0,.1,0,g);mesh(new THREE.BoxGeometry(.15,.09,.01),M(0xffd23f),0,.12,-.05,g);for(let k=0;k<4;k++)mesh(new THREE.OctahedronGeometry(.025),M(0xfff6a0,{emissive:0xffe060,emissiveIntensity:.8}),Math.cos(k*1.6)*.14,.3,Math.sin(k*1.6)*.1,g)}
  if(i>=100){const C=CROPS[i-100]||CROPS[0];mesh(new THREE.BoxGeometry(.16,.2,.05),sackMat,0,.08,0,g);mesh(new THREE.BoxGeometry(.12,.1,.012),M(C.c),0,.1,-.03,g);
    mesh(new THREE.BoxGeometry(.16,.03,.055),M(0xffffff),0,.19,0,g)}
  g.traverse(m=>{if(m.isMesh)m.castShadow=true});return g;
}
/* ---- nông dân (đồng đội) ---- */
const basketG=new THREE.CylinderGeometry(.17,.13,.22,10);
function textSprite(text,{fg='#2a2118',bg='rgba(255,251,240,.9)',px=44,h=.32,border=null,pad=18}={}){
  const c=document.createElement('canvas'),g=c.getContext('2d');g.font=`800 ${px}px "Baloo 2",Arial,sans-serif`;
  const w=Math.min(900,Math.ceil(g.measureText(text).width)+pad*2),H=px+pad;c.width=w;c.height=H;
  g.font=`800 ${px}px "Baloo 2",Arial,sans-serif`;g.fillStyle=bg;g.beginPath();g.roundRect(2,2,w-4,H-4,H/2.6);g.fill();
  if(border){g.lineWidth=5;g.strokeStyle=border;g.stroke()}
  g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,H/2+2,w-pad);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));s.scale.set(h*w/H,h,1);s.renderOrder=20;return s;
}
function disposeSprite(s){if(!s)return;s.parent&&s.parent.remove(s);s.material.map.dispose();s.material.dispose()}
const AV={};
/* nhân vật chibi: đầu tròn to, má hồng, mắt long lanh; trang phục thay được */
const legG2=new THREE.CapsuleGeometry(.075,.16,4,8),shoeG=new THREE.BoxGeometry(.13,.08,.2),bodyG2=new THREE.SphereGeometry(.27,18,14),armG2=new THREE.CapsuleGeometry(.06,.18,4,8),handG=new THREE.SphereGeometry(.06,10,8),headG2=new THREE.SphereGeometry(.33,22,16);
const cheekMat=M(0xff9eb0,{roughness:.8}),shoeMat=M(0x6b4a2f),whiteM=M(0xffffff,{roughness:.3}),strawMat=M(0xe6cf8f,{roughness:.95});
// ngoại hình chọn khi tạo nhân vật (miễn phí): kiểu tóc, mắt, miệng, màu da, màu quần, kiểu áo
const LK_HS=['short','spiky','bob','long','pigtails','bun','curly','pony','part','buzz','quiff','wavy'],LK_HSN=['Ngắn gọn','Dựng ngược','Bob ngang vai','Dài thẳng','Buộc 2 bên','Búi tó','Xoăn tít','Đuôi ngựa','Rẽ ngôi','Đầu đinh','Vuốt ngược','Dài uốn sóng'];const LK_SEXN=['Nam','Nữ'];
const LK_EYE=['round','happy','big','sleepy','wink','cool','dreamy'],LK_EYEN=['Tròn','Cười híp ^^','Long lanh','Lim dim','Nháy mắt','Ngầu','Mơ màng'];
const LK_MO=['smile','open','cat','tongue','o','smirk','kiss'],LK_MON=['Mỉm cười','Cười tươi','Mèo :3','Lè lưỡi','Ngạc nhiên','Nhếch mép','Chu môi'];
const LK_SKIN=['#f6d3b3','#e8b88a','#d49a6a','#a8704a','#7a4a2e'],LK_PANTS=['#3d5a80','#2a2a2e','#c9a86a','#f2f0ea','#b8322a'];
const LK_TOP=['tee','overall','baba','hoodie','dress','shirt','skirt','aodai','yem','cardi'],LK_TOPN=['Áo thun + quần dài','Quần yếm jean','Áo bà ba','Áo khoác hoodie','Váy hoa','Sơ mi caro','Áo kiểu + chân váy','Áo dài','Yếm váy jean','Áo len + váy xếp ly'];
// mỗi giới tính có bộ lựa chọn riêng (chỉ số trong các mảng trên)
const LKG={hs:[[0,10,8,1,9,6],[3,2,11,7,4,5]],eye:[[0,5,1,3,4],[2,6,1,4,0]],mo:[[0,5,1,3,4],[0,6,2,1,4]],top:[[0,5,3,2,1],[4,6,7,8,9]]};
const LKFEM_TOP=['dress','skirt','aodai','yem','cardi'];
// gộp nhiều khối cùng chất liệu trong một nhóm thành 1 khối duy nhất (ít lệnh vẽ hơn → máy nhẹ hơn)
const PLAIDT={};
function mergeGeoms(items){let nv=0,ni=0,uv=true;for(const it of items){const g=it.g,p=g.attributes&&g.attributes.position;if(!p||!(p.array instanceof Float32Array)||!g.attributes.normal)return null;nv+=p.count;ni+=g.index?g.index.count:p.count;if(!g.attributes.uv)uv=false}
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=uv?new Float32Array(nv*2):null,I=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let vo=0,io=0;const v=new THREE.Vector3(),nm=new THREE.Matrix3();
  for(const it of items){const g=it.g,m=it.m,pa=g.attributes.position,na=g.attributes.normal,ua=g.attributes.uv,flip=m.determinant()<0;nm.getNormalMatrix(m);
    for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i).applyMatrix4(m);P[(vo+i)*3]=v.x;P[(vo+i)*3+1]=v.y;P[(vo+i)*3+2]=v.z;v.fromBufferAttribute(na,i).applyMatrix3(nm).normalize();N[(vo+i)*3]=v.x;N[(vo+i)*3+1]=v.y;N[(vo+i)*3+2]=v.z;if(U){U[(vo+i)*2]=ua.getX(i);U[(vo+i)*2+1]=ua.getY(i)}}
    const idx=g.index?g.index.array:null,cnt=idx?idx.length:pa.count;for(let k=0;k<cnt;k+=3){const a=idx?idx[k]:k,b=idx?idx[k+1]:k+1,c=idx?idx[k+2]:k+2;I[io++]=vo+a;I[io++]=vo+(flip?c:b);I[io++]=vo+(flip?b:c)}vo+=pa.count}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(P,3));geo.setAttribute('normal',new THREE.BufferAttribute(N,3));if(U)geo.setAttribute('uv',new THREE.BufferAttribute(U,2));geo.setIndex(new THREE.BufferAttribute(I,1));geo.computeBoundingSphere();return geo}
function mergeChildMeshes(parent,mat){const L2=parent.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&o.material===mat&&o.children.length===0);if(L2.length<2)return;
  try{for(const o of L2)o.updateMatrix();const geo=mergeGeoms(L2.map(o=>({g:o.geometry,m:o.matrix})));if(!geo)return;for(const o of L2)parent.remove(o);const mm=new THREE.Mesh(geo,mat);mm.castShadow=true;mm.receiveShadow=true;parent.add(mm)}catch(e){}}
function parseLook(s){const a=String(s||'').split('.').map(x=>x|0);return{hs:(a[0]%LK_HS.length)||0,eye:(a[1]%LK_EYE.length)||0,mo:(a[2]%LK_MO.length)||0,skin:a.length>3?a[3]%LK_SKIN.length:1,pants:a[4]%LK_PANTS.length||0,top:a[5]%LK_TOP.length||0,sex:(a[6]||0)%2}}
function validLook(s){return /^[0-9]{1,2}(\.[0-9]{1,2}){5,6}$/.test(String(s||''))?String(s):''}
// buildChibi dựng nhân vật mà không gắn vào cảnh, để dùng chung cho thế giới và khung thử đồ trong cửa hàng
function buildChibi(m,outStr){
  m=m||{};const col=m.color||'#ffffff',hairM=M(m.hair||'#3a2418',{roughness:.7}),LK=parseLook(m.look);const skM=m.look&&LK.skin!==1?M(LK_SKIN[LK.skin],{roughness:.8}):skinMat;
  const[hat,top,acc]=(outStr||'nonla,tee,none_a').split(',');
  const g=new THREE.Group();g.userData.dyn=1;const pivot=new THREE.Group();g.add(pivot);
  const shirt=M(col,{roughness:.8});let topM=shirt,sleeveM=shirt,pantM=LK.pants?M(LK_PANTS[LK.pants],{roughness:.9}):jeansMat;
  if(top==='baba'){topM=sleeveM=M(0x7a5236,{roughness:.95});pantM=M(0x2a2a2a,{roughness:.9})}
  if(top==='hoodie'){topM=sleeveM=M(new THREE.Color(col).multiplyScalar(.75).getHex(),{roughness:1})}
  const fem=LK.sex===1,skirtTop=['dress','skirt','yem','cardi'].includes(top),skirtM=LK.pants?M(LK_PANTS[LK.pants],{roughness:.9}):M(0x2f3f6a,{roughness:.9});
  if(skirtTop)pantM=skM;
  if(top==='shirt'){if(!PLAIDT[col]){const t=textCanvas(64,64,(c,W,H)=>{c.fillStyle=col;c.fillRect(0,0,W,H);c.fillStyle='rgba(0,0,0,.22)';c.fillRect(0,24,W,10);c.fillRect(24,0,10,H);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(0,50,W,4);c.fillRect(50,0,4,H)});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,3);PLAIDT[col]=new THREE.MeshStandardMaterial({map:t,roughness:.85})}topM=sleeveM=PLAIDT[col]}
  if(top==='cardi')sleeveM=topM=M(new THREE.Color(col).multiplyScalar(.82).getHex(),{roughness:1});
  if(top==='aodai')pantM=M(0xf6f3ea,{roughness:.85});
  const legs=[-1,1].map(s=>{const p=new THREE.Group();p.position.set(s*.1,.36,0);pivot.add(p);mesh(legG2,pantM,0,-.13,0,p);mesh(shoeG,shoeMat,0,-.3,-.03,p);return p});
  const body=mesh(bodyG2,topM,0,.62,0,pivot);if(fem)body.scale.set(.9,1.1,.84);else body.scale.set(1.05,1.12,.92);
  if(!fem&&!skirtTop)mesh(new THREE.CylinderGeometry(.26,.27,.08,16),M(0x3a2a1a,{roughness:.7}),0,.44,0,pivot);
  if(top==='shirt'){for(const s of[-1,1]){const c=mesh(new THREE.BoxGeometry(.12,.05,.09),M(0xffffff,{roughness:.8}),s*.07,.93,-.2,pivot);c.rotation.set(-.4,0,s*.5)}for(let i=0;i<3;i++)mesh(new THREE.SphereGeometry(.016,6,4),whiteM,0,.82-i*.1,-.255,pivot)}
  if(top==='skirt'){const sk=mesh(new THREE.ConeGeometry(.34,.36,18,1,true),skirtM,0,.4,0,pivot);for(let i=0;i<9;i++){const a=i/9*6.28;mesh(new THREE.BoxGeometry(.02,.34,.04),skirtM,Math.cos(a)*.27,.4,Math.sin(a)*.27,pivot).rotation.y=-a}mesh(new THREE.TorusGeometry(.12,.025,6,12),whiteM,0,.93,-.12,pivot).rotation.x=Math.PI/2.2}
  if(top==='yem'){mesh(new THREE.ConeGeometry(.35,.36,18,1,true),jeansMat,0,.4,0,pivot);mesh(new THREE.BoxGeometry(.24,.2,.05),jeansMat,0,.68,-.22,pivot);for(const s of[-1,1]){mesh(new THREE.BoxGeometry(.045,.28,.04),jeansMat,s*.09,.82,-.19,pivot).rotation.x=-.2;mesh(new THREE.SphereGeometry(.02,6,4),M(0xff7fb0),s*.09,.76,-.25,pivot)}}
  if(top==='cardi'){mesh(new THREE.BoxGeometry(.14,.34,.04),M(0xfaf7ef,{roughness:.9}),0,.66,-.235,pivot);for(let i=0;i<3;i++)for(const s of[-1,1])mesh(new THREE.SphereGeometry(.016,6,4),M(0xffd23f),s*.085,.78-i*.1,-.25,pivot);const sk=mesh(new THREE.ConeGeometry(.33,.34,16,1,true),skirtM,0,.41,0,pivot);for(let i=0;i<10;i++){const a=i/10*6.28;mesh(new THREE.BoxGeometry(.03,.33,.03),skirtM,Math.cos(a)*.26,.41,Math.sin(a)*.26,pivot).rotation.y=-a}}
  if(top==='aodai'){for(const s of[-1,1]){const f=mesh(new THREE.BoxGeometry(.3,.5,.02),shirt,0,.3,s*.2,pivot);f.rotation.x=s*-.12}mesh(new THREE.CylinderGeometry(.1,.11,.07,14),shirt,0,.92,0,pivot);for(let i=0;i<5;i++)mesh(new THREE.SphereGeometry(.022,6,4),M(0xffd23f),.1+i*.01,.86-i*.08,-.235,pivot)}
  if(top==='overall'){mesh(new THREE.CylinderGeometry(.27,.29,.24,16),jeansMat,0,.5,0,pivot);mesh(new THREE.BoxGeometry(.26,.2,.05),jeansMat,0,.7,-.23,pivot);
    for(const s of[-1,1])mesh(new THREE.BoxGeometry(.05,.3,.04),jeansMat,s*.1,.83,-.2,pivot).rotation.x=-.2;for(const s of[-1,1])mesh(new THREE.SphereGeometry(.022,6,4),yellowMat,s*.1,.77,-.26,pivot)}
  if(top==='baba')for(let i=0;i<3;i++)mesh(new THREE.SphereGeometry(.02,6,4),M(0xe6d3b0),0,.78-i*.1,-.25,pivot);
  if(top==='hoodie'){mesh(new THREE.TorusGeometry(.2,.07,8,18),topM,0,.98,.1,pivot).rotation.x=Math.PI/2.4;mesh(new THREE.BoxGeometry(.22,.1,.04),topM,0,.52,-.25,pivot);for(const s of[-1,1])mesh(new THREE.CylinderGeometry(.01,.01,.16,4),whiteM,s*.06,.84,-.27,pivot)}
  if(top==='dress'){mesh(new THREE.ConeGeometry(.38,.42,20,1,true),shirt,0,.43,0,pivot);for(let i=0;i<8;i++){const a=i*.8;mesh(new THREE.SphereGeometry(.025,6,4),whiteM,Math.cos(a)*.3,.38+(i%2)*.06,Math.sin(a)*.3,pivot)}}
  const arms=[-1,1].map(s=>{const p=new THREE.Group();p.position.set(s*(fem?.25:.285),.8,0);if(fem&&(top==='skirt'||top==='dress'))mesh(new THREE.SphereGeometry(.085,10,8),sleeveM,0,-.02,0,p);pivot.add(p);mesh(armG2,sleeveM,0,-.12,0,p);mesh(handG,skM,0,-.27,0,p);return p});
  const toolHold=new THREE.Group();toolHold.position.set(0,-.3,-.05);toolHold.rotation.x=-.4;arms[1].add(toolHold);
  mesh(headG2,skM,0,1.2,0,pivot);
  // tóc: mái phủ đỉnh đầu ôm sát, phần sau gáy, rồi mái trước + kiểu riêng
  const HG=new THREE.SphereGeometry(1,14,10),HC=new THREE.CapsuleGeometry(1,1,4,10),HK=new THREE.ConeGeometry(1,1,7);
  const hp=(az,el,r=.345)=>[r*Math.cos(el)*Math.sin(az),1.2+r*Math.sin(el),-r*Math.cos(el)*Math.cos(az)];
  const H=(g,p,sx,sy,sz,rx=0,ry=0,rz=0)=>{const m=mesh(g,hairM,p[0],p[1],p[2],pivot);m.scale.set(sx,sy,sz);m.rotation.set(rx,ry,rz);return m};
  const hs=LK_HS[LK.hs];
  mesh(new THREE.SphereGeometry(.352,24,16,0,Math.PI*2,0,Math.PI*.46),hairM,0,1.214,.012,pivot);
  H(HG,[0,1.16,.075],.335,.3,.29);for(const s of[-1,1])H(HG,[s*.25,1.18,.06],.12,.17,.2);
  // mái trước
  const bangsSide=()=>{for(let i=0;i<6;i++){const az=-.78+i*.29,p=hp(az,.6);H(HG,p,.1,.075,.06,-.5,az,.45)}};
  const bangsMid=()=>{for(const s of[-1,1])for(let i=0;i<3;i++){const az=s*(.22+i*.27),p=hp(az,.56);H(HG,p,.1,.085,.06,-.45,az,s*-.35)}};
  const bangsStraight=()=>{for(let i=0;i<7;i++){const az=-.75+i*.25,p=hp(az,.52,.35);H(HG,p,.085,.1,.055,-.35,az,0)}};
  if(hs==='short'){bangsSide();for(const s of[-1,1])H(HG,hp(s*1.4,.15),.055,.1,.06)}
  if(hs==='part'){for(const s of[-1,1])H(HG,hp(s*.45,.72),.2,.1,.16,-.4,s*.45,s*-.5);H(HG,hp(-.9,.55),.12,.08,.08,-.3,-.9,.3);for(const s of[-1,1])H(HG,hp(s*1.4,.15),.055,.1,.06)}
  if(hs==='spiky'){bangsSide();for(let i=0;i<9;i++){const a=i/9*6.28,r=i%2?.16:.24,c=H(HK,[Math.cos(a)*r,1.47-(r-.16)*.6,Math.sin(a)*r+.04],.075,.26,.075);c.rotation.set(Math.sin(a)*.75,0,-Math.cos(a)*.75)}
    for(const s of[-1,0,1]){const c=H(HK,[s*.12,1.43,-.2],.07,.24,.07);c.rotation.set(-.9,0,s*-.3)}}
  if(hs==='bob'){bangsStraight();for(const s of[-1,1]){H(HG,[s*.3,1.1,.0],.1,.2,.22);H(HG,[s*.27,1.02,-.08],.08,.09,.12)}H(HG,[0,1.06,.16],.3,.18,.16)}
  if(hs==='long'){bangsMid();const b=H(HC,[0,.95,.2],.26,.22,.11);for(const s of[-1,1]){const f=H(HC,[s*.29,1.0,-.06],.07,.14,.07);f.rotation.z=s*.12}}
  if(hs==='pigtails'){bangsMid();for(const s of[-1,1]){mesh(new THREE.SphereGeometry(.055,10,8),M(0xff7fb0),s*.36,1.29,.04,pivot);const t=H(HC,[s*.44,1.12,.06],.075,.11,.075);t.rotation.z=s*.35;H(HG,[s*.5,.98,.08],.065,.07,.065)}}
  if(hs==='bun'){bangsSide();H(HG,[0,1.55,.12],.15,.14,.15);mesh(new THREE.TorusGeometry(.11,.025,6,16),M(0xff7fb0),0,1.47,.11,pivot).rotation.x=Math.PI/2.3;for(const s of[-1,1]){const w=H(HC,[s*.3,1.08,-.04],.035,.07,.035);w.rotation.z=s*.1}}
  if(hs==='pony'){bangsSide();mesh(new THREE.SphereGeometry(.05,10,8),M(0xff7fb0),0,1.36,.34,pivot);const t=H(HC,[0,1.13,.42],.09,.16,.09);t.rotation.x=-.35;H(HG,[0,.93,.45],.07,.08,.07)}
  if(hs==='buzz'){for(const s of[-1,1])H(HG,hp(s*1.4,.2),.05,.08,.05)}
  if(hs==='quiff'){const q=H(HG,hp(0,.78,.33),.22,.12,.16,-.9,0,0);for(const s of[-1,1])H(HG,hp(s*.5,.72),.14,.08,.12,-.6,s*.5,s*-.3);for(const s of[-1,1])H(HG,hp(s*1.4,.15),.055,.1,.06)}
  if(hs==='wavy'){bangsMid();H(HC,[0,.95,.2],.27,.22,.11);for(let i=0;i<8;i++){const a=(i/7-.5)*2.6,r=.3;H(HG,[Math.sin(a)*r,.78+Math.abs(i-3.5)*.02,Math.cos(a)*r*.5+.12],.09,.09,.09)}for(const s of[-1,1]){H(HC,[s*.3,1.0,-.05],.075,.14,.075);H(HG,[s*.31,.86,-.05],.08,.08,.08)}}
  if(hs==='curly'){for(let i=0;i<26;i++){const az=i*2.4,el=.15+(i%7)*.2,p=hp(az,el,.37);if(Math.cos(az)>.35&&el<.75)continue;H(HG,p,.1,.1,.1)}for(let i=0;i<5;i++){const p=hp(-.6+i*.3,.68,.36);H(HG,p,.08,.08,.08)}}
  // lông mày, mi mắt (nữ), môi
  const brow=fem?M(m.hair||'#3a2418'):M(0x2a1a12);for(const s of[-1,1]){if(fem){const b=mesh(new THREE.TorusGeometry(.05,.008,5,10,Math.PI*.8),brow,s*.11,1.27,-.305,pivot);b.rotation.z=Math.PI*.1}else{const b=mesh(new THREE.BoxGeometry(.085,.022,.02),brow,s*.11,1.285,-.31,pivot);b.rotation.z=s*-.12}}
  const ey=LK_EYE[LK.eye];
  const eyeRound=(s,big)=>{mesh(new THREE.SphereGeometry(big?.062:.05,10,8),blackMat,s*.11,1.2,-.29,pivot).scale.set(1,1.35,.6);mesh(new THREE.SphereGeometry(big?.024:.018,6,4),whiteM,s*.11+.02,1.235,-.33,pivot);if(big)mesh(new THREE.SphereGeometry(.012,6,4),whiteM,s*.11-.018,1.18,-.33,pivot)};
  const eyeArc=s=>{mesh(new THREE.TorusGeometry(.045,.012,6,12,Math.PI),blackMat,s*.11,1.19,-.315,pivot)};
  if(fem&&ey!=='sleepy')for(const s of[-1,1]){if(ey==='happy'||ey==='wink'&&s>0)continue;for(let k=0;k<2;k++){const l=mesh(new THREE.BoxGeometry(.035,.012,.012),blackMat,s*(.15+k*.02),1.255-k*.02,-.3,pivot);l.rotation.z=s*(.5+k*.4)}}
  for(const s of[-1,1]){if(ey==='cool'){const e=mesh(new THREE.SphereGeometry(.05,10,8),blackMat,s*.11,1.19,-.29,pivot);e.scale.set(1.1,.75,.6);const lid=mesh(new THREE.BoxGeometry(.11,.025,.03),skM,s*.11,1.225,-.315,pivot);lid.rotation.z=s*.15;mesh(new THREE.SphereGeometry(.014,6,4),whiteM,s*.11+.018,1.205,-.325,pivot);mesh(new THREE.SphereGeometry(.05,10,6),cheekMat,s*.19,1.11,-.26,pivot).scale.set(1.3,.7,.5);continue}
    if(ey==='dreamy'){const e=mesh(new THREE.SphereGeometry(.055,10,8,0,Math.PI*2,Math.PI/2,Math.PI/2),blackMat,s*.11,1.205,-.29,pivot);e.scale.set(1,1.2,.6);mesh(new THREE.BoxGeometry(.1,.014,.02),blackMat,s*.11,1.205,-.318,pivot);mesh(new THREE.SphereGeometry(.05,10,6),cheekMat,s*.19,1.11,-.26,pivot).scale.set(1.5,.8,.5);continue}
    if(ey==='happy'||ey==='wink'&&s>0)eyeArc(s);else if(ey==='sleepy'){const b=mesh(new THREE.BoxGeometry(.085,.016,.02),blackMat,s*.11,1.195,-.318,pivot);b.rotation.z=s*-.12}else eyeRound(s,ey==='big');
    mesh(new THREE.SphereGeometry(.05,10,6),cheekMat,s*.19,1.11,-.26,pivot).scale.set(1.3,.7,.5)}
  const mt=LK_MO[LK.mo],lip=M(fem?0xc8404f:0x8a3a2a);
  if(mt==='smile'||mt==='tongue'){const mo=mesh(new THREE.TorusGeometry(.035,.01,6,12,Math.PI),lip,0,1.1,-.32,pivot);mo.rotation.z=Math.PI;if(mt==='tongue'){const tg=mesh(new THREE.SphereGeometry(.024,8,6),M(0xff7f9a),.008,1.068,-.318,pivot);tg.scale.set(1,1.2,.5)}}
  if(mt==='open'){const o=mesh(new THREE.SphereGeometry(.05,12,8,0,Math.PI*2,Math.PI/2,Math.PI/2),M(0x7a2a22),0,1.11,-.305,pivot);o.scale.set(1,.85,.45);mesh(new THREE.SphereGeometry(.022,8,6),M(0xff7f9a),0,1.078,-.315,pivot).scale.set(1.2,.6,.4)}
  if(mt==='cat')for(const s of[-1,1]){const c=mesh(new THREE.TorusGeometry(.02,.008,6,10,Math.PI),lip,s*.02,1.1,-.322,pivot);c.rotation.z=Math.PI}
  if(mt==='o')mesh(new THREE.TorusGeometry(.022,.009,6,12),lip,0,1.1,-.322,pivot);
  if(mt==='smirk'){const c=mesh(new THREE.TorusGeometry(.03,.009,6,12,Math.PI*.7),lip,.02,1.105,-.322,pivot);c.rotation.z=Math.PI+.5}
  if(mt==='kiss'){for(const y of[1.112,1.092])mesh(new THREE.SphereGeometry(.018,8,6),M(0xd8405a),0,y,-.318,pivot).scale.set(1.3,.7,.6)}
  if(fem)for(const s of[-1,1])mesh(new THREE.SphereGeometry(.055,10,6),cheekMat,s*.19,1.11,-.255,pivot).scale.set(1.4,.75,.5);
  // mũ
  if(hat==='nonla')mesh(new THREE.ConeGeometry(.44,.25,22),hatMat,0,1.6,0,pivot);
  if(hat==='straw'){mesh(new THREE.CylinderGeometry(.48,.48,.03,26),strawMat,0,1.47,0,pivot);mesh(new THREE.CylinderGeometry(.24,.28,.18,18),strawMat,0,1.57,0,pivot);mesh(new THREE.CylinderGeometry(.285,.285,.05,18),M(0xd8392b),0,1.51,0,pivot)}
  if(hat==='cap'){const c=mesh(new THREE.SphereGeometry(.35,20,10,0,Math.PI*2,0,Math.PI/2),shirt,0,1.23,0,pivot);c.scale.y=.85;const v=mesh(new THREE.BoxGeometry(.3,.025,.22),shirt,0,1.3,-.36,pivot);v.rotation.x=-.15}
  if(hat==='beanie'){mesh(new THREE.SphereGeometry(.355,20,10,0,Math.PI*2,0,Math.PI/2),M(0xd8392b,{roughness:1}),0,1.25,0,pivot);mesh(new THREE.TorusGeometry(.34,.04,8,22),M(0xf2f2f2,{roughness:1}),0,1.27,0,pivot).rotation.x=Math.PI/2;mesh(new THREE.SphereGeometry(.08,10,8),M(0xffffff,{roughness:1}),0,1.62,0,pivot)}
  if(hat==='bow'){const pk=M(0xff7fb0,{roughness:.5});for(const s of[-1,1]){const b=mesh(new THREE.SphereGeometry(.08,10,8),pk,.2+s*.08,1.47,-.05,pivot);b.scale.set(1.2,.8,.5)}mesh(new THREE.SphereGeometry(.04,8,6),pk,.2,1.47,-.06,pivot)}
  if(hat==='flower')for(let i=0;i<9;i++){const a=i/9*6.28;mesh(new THREE.SphereGeometry(.055,8,6),M([0xff7fb0,0xffd23f,0xffffff][i%3]),Math.cos(a)*.3,1.43,Math.sin(a)*.3,pivot)}
  if(hat==='bunny')for(const s of[-1,1]){const e=mesh(new THREE.SphereGeometry(.07,12,10),whiteM,s*.13,1.72,.02,pivot);e.scale.set(1,3.1,.6);e.rotation.z=-s*.15;const n=mesh(new THREE.SphereGeometry(.04,10,8),cheekMat,s*.13,1.72,-.02,pivot);n.scale.set(1,3.6,.4);n.rotation.z=-s*.15}
  if(hat==='frog'){mesh(new THREE.SphereGeometry(.355,20,10,0,Math.PI*2,0,Math.PI/2),M(0x6fbf4a,{roughness:.6}),0,1.23,0,pivot);for(const s of[-1,1]){mesh(new THREE.SphereGeometry(.09,12,10),whiteM,s*.15,1.56,-.14,pivot);mesh(new THREE.SphereGeometry(.045,8,6),blackMat,s*.15,1.57,-.22,pivot)}}
  // phụ kiện
  if(acc==='glasses'){const gm=M(0x2a2a2a);for(const s of[-1,1])mesh(new THREE.TorusGeometry(.07,.012,6,16),gm,s*.11,1.2,-.33,pivot);mesh(new THREE.BoxGeometry(.08,.015,.015),gm,0,1.21,-.33,pivot)}
  if(acc==='scarf'){const sm=M(0xd8392b,{roughness:1});mesh(new THREE.TorusGeometry(.19,.055,8,18),sm,0,.97,0,pivot).rotation.x=Math.PI/2;mesh(new THREE.BoxGeometry(.09,.22,.04),sm,.1,.82,-.22,pivot)}
  if(acc==='backpack'){mesh(new THREE.BoxGeometry(.34,.36,.18),M(0xf2b632),0,.68,.3,pivot);mesh(new THREE.BoxGeometry(.24,.12,.05),M(0xe08a1c),0,.6,.4,pivot)}
  if(acc==='leafpin'){const l=mesh(new THREE.SphereGeometry(.07,8,6),leafMat,-.22,1.42,-.12,pivot);l.scale.set(1.6,.5,.8);l.rotation.z=.5}
  const basket=mesh(basketG,woodMat,0,.7,acc==='backpack'?.45:.3,pivot);basket.visible=false;
  // gom đầu, tóc, mặt, mũ vào một nhóm riêng để lắc đầu khi nhảy
  const head=new THREE.Group();head.position.y=.95;pivot.add(head);
  for(const o of pivot.children.slice())if(o.isMesh&&o.position.y>=.95){pivot.remove(o);o.position.y-=.95;head.add(o)}
  mergeChildMeshes(head,hairM);mergeChildMeshes(pivot,hairM);
  shadowAll(g);
  return{g,pivot,legs,arms,basket,shirt,toolHold,col,head};
}
function makeAvatar(id,outStr){
  const m=meta[id]||{},c=buildChibi(m,outStr);const{g,pivot,legs,arms,basket,shirt,toolHold,col,head}=c;scene.add(g);
  const a={id,g,pivot,legs,arms,basket,shirt,toolHold,head,toolIdx:-1,phase:0,spd:0,name:'',color:col,outKey:(outStr||'')+'|'+(m.hair||'')+'|'+col+'|'+(m.look||''),label:null,bub:null,bubT:0,talkIcon:null,zz:null};
  a.talkIcon=textSprite('🔊',{bg:'rgba(155,224,122,.95)',px:40,h:.3,pad:10});a.talkIcon.position.y=2.25;a.talkIcon.visible=false;g.add(a.talkIcon);
  a.zz=textSprite('Zzz…',{bg:'rgba(59,111,176,.9)',fg:'#fff',px:40,h:.3});a.zz.position.set(0,1.1,-1.2);a.zz.visible=false;g.add(a.zz);
  AV[id]=a;return a;
}
function removeAvatar(id){const a=AV[id];if(!a)return;scene.remove(a.g);[a.label,a.bub,a.talkIcon,a.zz].forEach(disposeSprite);delete AV[id]}
/* ---- dụng cụ trên tay (góc nhìn thứ nhất) ---- */
const hand=new THREE.Group();camera.add(hand);
// tay góc nhìn thứ nhất: 1 cuốc, 2 bình tưới, 3 liềm, 4 bao thức ăn, 5 gói hạt
const VM=[null,{s:.55,p:[.36,-.62,-.62],r:[.35,.25,-.15]},{s:.62,p:[.33,-.34,-.62],r:[0,0,0]},{s:1,p:[.32,-.36,-.58],r:[.2,0,-.35]},{s:1,p:[.3,-.38,-.58],r:[0,.3,0]},{s:.6,p:[.34,-.5,-.6],r:[.5,.2,-.2]},{s:1,p:[.3,-.32,-.58],r:[0,.3,0]},{s:1.6,p:[.3,-.36,-.58],r:[0,.3,0]},{s:1.2,p:[.32,-.38,-.58],r:[.3,.2,-.4]},{s:1.4,p:[.3,-.38,-.58],r:[0,.3,0]},{s:1,p:[.3,-.42,-.55],r:[.2,.2,0]},{s:.7,p:[.34,-.55,-.6],r:[.6,.2,-.2]},{s:1.3,p:[.3,-.38,-.58],r:[.2,.3,-.3]}];
const VMSEED=7;
const vmTools=[null,1,2,3,4,5,6,100,7,90,8,9,10].map((id,i)=>{if(!i)return null;const m=toolModel(id);m.traverse(o=>{if(o.isMesh)o.castShadow=false});const v=VM[i];m.scale.setScalar(v.s);m.visible=false;hand.add(m);return m});
let swingT=0,useT=0;

/* ---- hạt hiệu ứng ---- */
const fxList=[],fxGeo=new THREE.SphereGeometry(.05,6,4);
function burst(x,z,col,n,h){const mat=new THREE.MeshBasicMaterial({color:col,transparent:true});for(let i=0;i<n;i++){const m=new THREE.Mesh(fxGeo,mat);m.position.set(x+(Math.random()-.5)*.6,h+Math.random()*.3,z+(Math.random()-.5)*.6);const a=Math.random()*6.28,s=.6+Math.random()*1.6;m.userData={vx:Math.cos(a)*s,vy:1.5+Math.random()*2.5,vz:Math.sin(a)*s,l:.7+Math.random()*.4};scene.add(m);fxList.push(m)}}

/* ================== ĐIỀU KHIỂN ================== */
const locked=()=>document.pointerLockElement===cv;
function lockMouse(){if(!V||V.s<1||locked())return;try{const r=cv.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(e){}}
function myP(){return V&&V.P.find(p=>p[0]===myId)}
const owns=i=>{const p=myP();return!!p&&!!(p[8]>>i&1)};
const sleeping=()=>{const p=myP();return!!(p&&p[10])};
cv.addEventListener('mousedown',e=>{if(!V||V.s<1)return;ac();if(!locked()){lockMouse();return}if(sleeping())return;if(e.button===0)doClick();if(e.button===2)doPing()});
const crowNear=()=>V&&V.W.some(c=>c[4]<2&&c[2]<4&&dist(c[1],c[3],L.x,L.z)<4.5);
function doClick(){
  if(myDance){stopDance();return}
  if(L.fl>0)return;
  if(bugClick())return;
  {const w=nearWhat(L.x,L.z);if(!sleeping()){if(w==='shop'){openShop();return}if(w==='wardrobe'){openShop('cos');return}if(w==='sell'||w==='gas'||(w&&w.startsWith('door:'))){actE++;return}if(w==='garage'){mktE();return}if(mktE())return}}
  if(decoClick())return;
  if(fishClick())return;
  const w=nearWhat(L.x,L.z);aimIdx=targetPlot(L.x,L.z,CAM.yaw);
  if(aimIdx>=0||w==='well'||w==='trough')L.yaw=SET.view==='fp'?CAM.yaw:Math.atan2(-((aimIdx>=0?PLOTS[aimIdx].x:w==='well'?WELL.x:TROUGH.x)-L.x),-((aimIdx>=0?PLOTS[aimIdx].z:w==='well'?WELL.z:TROUGH.z)-L.z));
  actA++;const tool=toolSel>=100||(toolSel&&owns(toolSel));if(tool&&!crowNear()&&(aimIdx>=0||w==='well'||w==='trough'))useT=.45;else{swingT=.3;SFX.swing()}
}
cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mousemove',e=>{if(!locked())return;CAM.yaw-=e.movementX*.0022*SET.sens;CAM.pitch=SET.view==='fp'?clamp(CAM.pitch+e.movementY*.0022*SET.sens,-1.35,1.4):clamp(CAM.pitch+e.movementY*.0022*SET.sens,-.25,1.25)});
// Thanh đồ: mỗi dụng cụ và mỗi loại hạt là một ô riêng (0-4 dụng cụ, 100+n hạt giống loại n)
const myDur=i=>{const p=myP();return p&&p[11]?p[11][i]:0};
const mySeeds=ty=>{const p=myP();return p&&p[12]?p[12][ty]:0};
function hotItems(){const L2=[0];for(let i=1;i<TOOLS.length;i++)if(owns(i))L2.push(i);{const p=myP();if(p&&p[17]>0)L2.push(90)}for(let t=0;t<NC;t++)if(mySeeds(t)>0)L2.push(100+t);return L2}
const itemName=id=>id===90?'Phân bón thần kỳ':id>=100?'Hạt '+CROPS[id-100].n:TOOLS[id].n;
function keyOf(id){const i=hotItems().indexOf(id);return i<0?'':i<9?'phím '+(i+1):i===9?'phím 0':'lăn chuột'}
function selItem(id){toolSel=id;updSlots(true)}
addEventListener('wheel',e=>{if(!locked())return;const L2=hotItems();let k=L2.indexOf(toolSel);if(k<0)k=0;k=(k+(e.deltaY>0?1:L2.length-1))%L2.length;selItem(L2[k])},{passive:true});
function cycleSeed(){const L2=hotItems().filter(id=>id>=100);if(!L2.length){toast('Bạn chưa có hạt giống nào. Mua ở Cửa hàng → Hạt giống.',2200);return}let k=L2.indexOf(toolSel);selItem(L2[(k+1)%L2.length]);toast('Đang cầm: '+itemName(toolSel),1200)}
function doPing(){const dir=new THREE.Vector3(0,0,-1).applyQuaternion(camera.quaternion);let x=L.x,z=L.z;
  if(dir.y<-.02){const t=-camera.position.y/dir.y;if(t<60){x=camera.position.x+dir.x*t;z=camera.position.z+dir.z*t}}else{x=L.x+dir.x*12;z=L.z+dir.z*12}sendHost({t:'ping',x,z})}
function keyMove(){if(document.activeElement===$('#chatIn'))return[0,0];return[(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)]}
const HUDN={compact:'Gọn',full:'Đầy đủ',none:'Ẩn hết'};
function applyHud(){const c=document.body.classList;c.toggle('hud-compact',SET.hud==='compact');c.toggle('hud-none',SET.hud==='none');c.toggle('nomini',!SET.mini);if($('#sHud'))updSetOut()}
addEventListener('keydown',e=>{
  if(!V)return;
  const inW=V.s>=1,ci=inW?$('#chatIn'):$('#chatIn2'),ae=document.activeElement;
  if(ae===$('#chatIn')||ae===$('#chatIn2')){
    if(e.key==='Enter'){const m=ae.value.trim();if(m)sendHost({t:'chat',m});ae.value='';if(ae===$('#chatIn')){ae.blur();lockMouse()}}
    else if(e.key==='Escape')ae.blur();return}
  if(ae&&ae.tagName==='INPUT')return;
  if(e.key==='Enter'){try{document.exitPointerLock()}catch(x){}ci.focus();e.preventDefault();return}
  if(!inW){if(e.code==='KeyM'&&!e.repeat)toggleMic();return}
  if(e.code==='Tab'){e.preventDefault();document.body.classList.add('showTab');return}
  if(e.code==='KeyH'&&!e.repeat){SET.hud=SET.hud==='compact'?'full':SET.hud==='full'?'none':'compact';saveSet();applyHud();toast('Giao diện: '+HUDN[SET.hud],1500);return}
  if(e.code==='KeyN'&&!e.repeat){SET.mini=!SET.mini;saveSet();applyHud();return}
  if(BM.el.style.display==='flex'){if((e.code==='KeyM'&&!e.repeat)||e.key==='Escape')toggleMap();return}
  if($('#shopOv').style.display!=='none'){if(e.code==='KeyE'||e.key==='Escape')closeShop();return}
  if(e.code==='KeyM'&&!e.repeat){toggleMap();return}
  if(danceKey(e))return;
  keys[e.code]=true;
  if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();
  if(e.repeat)return;
  if(e.code==='KeyE'&&BUMP.on){stopBump();return}
  if(e.code==='KeyE'&&L.fl>0&&!sleeping()){if(myDance)stopDance();else if(!stairE())upE();return}
  if(e.code==='KeyE'&&!sleeping()&&stairE())return;
  if(e.code==='KeyE'&&!sleeping()&&mktE())return;
  if(e.code==='KeyE'&&!myDance&&!sleeping()&&nearWhat(L.x,L.z)!=='shop'&&decoE())return;
  if(e.code==='KeyE'&&myDance)stopDance();
  if(e.code==='KeyE'){const w2=nearWhat(L.x,L.z);if(!sleeping()&&w2==='shop')openShop();else if(!sleeping()&&w2==='wardrobe')openShop('cos');else actE++}
  if(e.code==='KeyV'){SET.view=SET.view==='fp'?'tp':'fp';CAM.pitch=SET.view==='fp'?.1:.38;saveSet();if($('#sView'))updSetOut();toast('Góc nhìn: '+(SET.view==='fp'?'thứ nhất':'thứ ba'),1400)}
  if(e.code==='KeyQ')doPing();
  if(e.code==='KeyR')cycleSeed();
  if(e.code==='KeyK')toggleMic();
  const n=['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9','Digit0'].indexOf(e.code);if(n>=0){const L2=hotItems();if(L2[n]!==undefined)selItem(L2[n])}
  const em=['KeyZ','KeyX','KeyC','KeyB','KeyT','KeyY','KeyU','KeyI'].indexOf(e.code);if(em>=0)sendHost({t:'emo',e:em});
  if(e.code==='KeyG')sendHost({t:'eat'});
});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='Tab')document.body.classList.remove('showTab')});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;document.body.classList.remove('showTab')});
let stepAcc=0,wakeT=0;
function moveLocal(dt){
  if(!V||!L.init||$('#shopOv').style.display!=='none'||BM.el.style.display==='flex'||BUMP.on)return 0;
  const[f,r]=keyMove();if(!f&&!r)return 0;
  if(myDance)stopDance();
  if(sleeping()){const now=performance.now();if(now-wakeT>600){wakeT=now;sendHost({t:'wake'})}return 0}
  const up=curUp(),l=Math.hypot(f,r),run=keys.ShiftLeft||keys.ShiftRight,sp=(myVeh?4*vehFactor()*(run?1.1:1):(run?6.2:4))*(myP()&&myP()[19]?1.35:1);
  const cy=CAM.yaw,fx=-Math.sin(cy),fz=-Math.cos(cy),rx=Math.cos(cy),rz=-Math.sin(cy);
  const dx=(fx*f+rx*r)/l*sp*dt,dz=(fz*f+rz*r)/l*sp*dt,ox=L.x,oz=L.z;
  if(SET.view==='fp')L.yaw=cy;else{let d=Math.atan2(-dx,-dz)-L.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));L.yaw+=d*Math.min(1,dt*12)}
  const tryMove=(ax,az)=>{L.x=ox+ax;L.z=oz+az;collide(L,.35,up);return allowed(L.x,L.z,up)};
  L.lastMove=performance.now();
  if(!tryMove(dx,dz)&&!tryMove(dx,0)&&!tryMove(0,dz)){L.x=ox;L.z=oz;if(!barrierT){barrierT=1;const z=ZK.find(k=>!zoneOpen(k,up)&&dist(L.x,L.z,(ZONES[k].x1+ZONES[k].x2)/2,(ZONES[k].z1+ZONES[k].z2)/2)<40);if(z)toast('Khu “'+ZONES[z].n+'” chưa mở. Mở ở Cửa hàng → Mở rộng đất.',2500);setTimeout(()=>barrierT=0,3000)}}
  upMove(ox,oz);
  stepAcc+=sp*dt;if(stepAcc>(run?1.7:1.4)){stepAcc=0;SFX.step()}
  return sp;
}
let barrierT=0;
/* ---- cửa hàng ---- */
let shopTab='tool';
function openShop(tab){if(tab)shopTab=tab;else if(String(shopTab).startsWith('mk')||shopTab==='chest')shopTab='tool';if(!String(shopTab).startsWith('mk')&&shopTab!=='chest'){$('#shopOv').classList.remove('market');$('#shopTitle').textContent='Cửa hàng nông trại'}try{document.exitPointerLock()}catch(e){}renderShop();$('#shopOv').style.display='flex'}
function closeShop(){$('#shopOv').style.display='none';lockMouse()}
function renderShop(){
  if(!V)return;const up=curUp();$('#shopCoins').textContent='Quỹ chung của cả đội: '+V.co+' xu';
  document.querySelectorAll('#shopTabs button').forEach(b=>b.classList.toggle('sel',b.dataset.tab===shopTab));
  const Ls=$('#shopList');Ls.innerHTML='';
  let firstPv=null,keepPv=null;const selKey=PV.sel?JSON.stringify(PV.sel):'';
  const row=(name,desc,price,state,onBuy,sw,label,pv)=>{const d=document.createElement('div');d.className='upg';
    if(pv){const kk=JSON.stringify(pv);d.dataset.pv=kk;d.classList.add('pvr');const it=[pv,name,desc];if(!firstPv)firstPv=it;if(kk===selKey)keepPv=it;d.onclick=e=>{if(e.target.tagName==='BUTTON')return;pvSelect(pv,name,desc)}}if(sw){const pv=document.createElement('span');pv.className='hsw';pv.style.background='linear-gradient(180deg,'+sw[1]+' 0 45%,'+sw[0]+' 45% 100%)';d.appendChild(pv)}const t=document.createElement('div');t.className='nm';t.textContent=name;
    if(desc){const s=document.createElement('div');s.className='ds';s.textContent=desc;t.appendChild(s)}
    const p=document.createElement('span');p.className='price';p.textContent=price===''?'':price+' xu';const b=document.createElement('button');
    b.textContent=state||label||'Mua';b.disabled=!!state||V.co<price;b.onclick=()=>{if(pv)PV.sel=pv;onBuy();setTimeout(renderShop,250)};d.append(t,p,b);Ls.appendChild(d)};
  if(shopTab==='tool'){const n=document.createElement('p');n.className='shopNote';n.textContent='Dụng cụ là của riêng từng người. Mỗi người tự mua bộ của mình, hoặc chia việc: người cuốc, người tưới, người thu hoạch.';Ls.appendChild(n);
    TOOLS.forEach((t,i)=>{if(!i)return;const d=myDur(i),has=owns(i);
      row(t.e+' '+t.n,['','Cuốc đất trước khi gieo. Dùng được '+t.dur+' lần.','Tưới cây, múc nước ở giếng. Tưới được '+t.dur+' lần.','Thu hoạch cây chín. Dùng được '+t.dur+' lần.','Đổ thức ăn vào máng gà. Đổ được '+t.dur+' lần.','Câu cá ở hồ lớn (cần mở khu Hồ câu cá). Quăng cần, chờ phao chìm rồi click thật nhanh. Câu được '+t.dur+' lần.','Vắt sữa bò ở đồng cỏ (cần mở khu Đồng cỏ nuôi bò). Dùng được '+t.dur+' lần.','Cắt lông cừu lấy len ở Trại heo & cừu. Dùng được '+t.dur+' lần.','Phun thuốc diệt sâu trên ruộng (cần chai thuốc trừ sâu ở tab Vật tư). Phun cả ô xung quanh và giữ cây an toàn 2 phút.','Bắt sâu trên ruộng (sâu xanh làm mồi câu cá cực tốt) và bắt bướm, bọ rùa, bọ hung để bán.','Tỉa cành cây ăn trái: cây ra trái nhanh hơn và nhiều hơn (tối đa 7 trái).'][i]+(has?' Độ bền còn '+d+'/'+t.dur+(d<=0?' (đã hỏng)':'')+'. Sửa xong sẽ như mới.':''),
        has?repairCost(i,d):t.c,has&&d>=t.dur?'Còn mới':'',()=>sendHost({t:'buy',cat:has?'repair':'tool',k:t.k}),null,has?(d<=0?'Sửa lại':'Sửa'):'Mua',['tool',i])})}
  if(shopTab==='cos'){const p=myP(),out=(p&&p[13]||'nonla,tee,none_a').split(','),owned=(p&&p[14]||'').split(',');
    const n=document.createElement('p');n.className='shopNote';n.textContent='Trang phục là của riêng bạn, trả bằng quỹ chung. Đồ đã mua thì mặc lại miễn phí, ở đây hoặc ở tủ quần áo trong nhà.';Ls.appendChild(n);
    for(const[slot,tt,si]of[['hat','Mũ & đồ đội đầu',0],['top','Quần áo',1],['acc','Phụ kiện',2]]){const hd=document.createElement('h3');hd.className='shopHd';hd.textContent=tt;Ls.appendChild(hd);
      for(const C of COS.filter(c=>c.s===slot&&(c.g===undefined||c.g===parseLook((meta[myId]||{}).look).sex))){const has=C.c===0||owned.includes(C.k),on=out[si]===C.k;
        const o2=out.slice();o2[si]=C.k;row(C.n,C.c===0?'Đồ có sẵn':has?'Đã mua':'',has?0:C.c,on?'Đang mặc':'',()=>sendHost({t:'buy',cat:'cos',k:C.k}),null,has?'Mặc':'Mua & mặc',['cos',C.k,o2.join(',')])}}}
  if(shopTab==='seed'){const n=document.createElement('p');n.className='shopNote';n.textContent='Mỗi gói có '+SEEDPACK+' hạt, là của riêng người mua. Hạt mới mở dần khi cả đội hoàn thành đơn hàng.';Ls.appendChild(n);
    CROPS.forEach((C,ty)=>{const lk=!cropUnlocked(ty,V.oi);row(C.e+' '+C.n,'Lớn '+C.T+' giây mỗi lần tưới (3 lần) · thu '+C.y+' quả/ô · bán '+C.p+' xu/quả · ăn hồi '+FOOD[ty]+' sức lực'+(mySeeds(ty)?' · bạn đang có '+mySeeds(ty)+' hạt':''),C.sp,lk?'Mở sau đơn '+C.tier:'',()=>sendHost({t:'buy',cat:'seed',k:C.k}),null,'Mua gói',['seed',ty])})}
  if(shopTab==='zone')for(const k of ZK){const Z=ZONES[k];const st=up[k]?'Đã mở':V.oi<Z.req?'Cần xong '+Z.req+' đơn':'';row(Z.n,Z.d+' · mở khóa sau khi hoàn thành '+Z.req+' đơn hàng (đã xong '+V.oi+')',Z.c,st,()=>sendHost({t:'buy',cat:'zone',k}),null,'',['zone',k])}
  if(shopTab==='house'){const lv=houseLv(up),cur=houseStyle(up);
    const n=document.createElement('p');n.className='shopNote';n.textContent='Nhà hiện tại: cấp '+lv+(cur?' · '+cur.n:' · Nhà gỗ nhỏ')+'. Nhà càng lớn càng có thêm nội thất để mua. Chọn một kiểu cho mỗi lần nâng cấp, kiểu đắt hơn thì đẹp hơn và cộng nhiều sức lực tối đa hơn.';Ls.appendChild(n);
    for(const L2 of[2,3]){const hd=document.createElement('h3');hd.className='shopHd';hd.textContent='Nâng lên nhà cấp '+L2+' · cần xong '+HREQ[L2]+' đơn (đã xong '+V.oi+')';Ls.appendChild(hd);
      for(const S of HSTY.filter(s=>s.lv===L2)){const sw=lv===L2&&!up[S.k],st=lv>L2?'Đã qua cấp này':up[S.k]?'Đang ở':lv<L2-1?'Cần nhà cấp '+(L2-1):V.oi<HREQ[L2]?'Cần xong '+HREQ[L2]+' đơn':'';
        row(S.n,S.d+' +'+Math.round(S.c/10)+' sức lực tối đa. '+(sw?'Đổi sang kiểu này chỉ tốn nửa giá.':'Mở thêm: '+FURN.filter(f=>f.lv===L2).map(f=>f.n.toLowerCase()).join(', ')+'.'),sw?Math.round(S.c/2):S.c,st,()=>sendHost({t:'buy',cat:'house',k:S.k}),[S.wc,S.rc],sw?'Đổi kiểu':'',['house',S.k])}}}
  if(shopTab==='furn'){const lv=houseLv(up);for(const L2 of[1,2,3]){const hd=document.createElement('h3');hd.className='shopHd';hd.textContent=(L2===1?'Nhà cấp 1':'Cần nhà cấp '+L2)+(L2>lv?' (chưa mở)':'');Ls.appendChild(hd);
    for(const f of FURN.filter(f=>f.lv===L2))row(f.n,(f.ds?f.ds+' ':'')+'+10 sức lực tối đa cho cả đội.',f.c,up[f.k]?'Đã mua':f.lv>lv?'Cần nhà cấp '+f.lv:'',()=>sendHost({t:'buy',cat:'furn',k:f.k}),null,'',['furn',f.k])}}
  if(shopTab==='upg')for(const u of UPG)row(u.n,u.need&&!up[u.need]?'Cần mở '+ZONES[u.need].n+' trước':'',u.c,up[u.k]?'Đã mua':(u.need&&!up[u.need]?'Chưa mở':''),()=>sendHost({t:'buy',cat:'upg',k:u.k}),null,'',['upg',u.k]);
  if(shopTab==='mkgro'){const n=document.createElement('p');n.className='shopNote';n.textContent='Cô Tư: "Mua gì cứ lấy nha con!" Trả bằng quỹ chung. Phân bón và hạt là của riêng bạn.';Ls.appendChild(n);
    for(const g of GRO)row(g.n,g.d,g.c,'',()=>sendHost({t:'buy',cat:'gro',k:g.k}),null,'Mua',['mk',g.k])}
  if(shopTab==='mktrade'){const me2=myP(),bag=me2?me2[6]:[];const n=document.createElement('p');n.className='shopNote';n.textContent='Ông Ba: "Đưa đồ đây, ông đổi cho thứ có giá hơn!" Đồ lấy từ giỏ của bạn, đem bán ở Sạp thu mua được nhiều xu hơn.';Ls.appendChild(n);
    for(const T of TRADES){const ok=Object.keys(T.in).every(k=>bag[ITK(k)]>=T.in[k]),have=Object.keys(T.in).map(k=>ITE[ITK(k)]+' '+(bag[ITK(k)]||0)+'/'+T.in[k]).join('  ');
      row(T.n,T.d+' · bạn có: '+have,'',ok?'':'Thiếu đồ',()=>sendHost({t:'buy',cat:'trade',k:T.k}),null,'Đổi',['mk',T.out||(T.fert?'fert3':'myst')])}}
  if(shopTab==='mklux'){const n=document.createElement('p');n.className='shopNote';n.textContent='Bà Sáu: "Đồ quý mang về trưng ở nông trại, đẹp lắm nghen!" Trả bằng quỹ chung.';Ls.appendChild(n);
    for(const u of LUX)row(u.n,u.d,u.c,up[u.k]?'Đã mua':'',()=>sendHost({t:'buy',cat:'lux',k:u.k}),null,'Mua',['mk',u.k])}
  $('#shopPv').style.display=shopTab==='chest'?'none':'';if(shopTab==='chest'){renderChest(Ls);return}
  if(shopTab==='mksellx'){const k=MKSTALLK,S=SELLX[k],me2=myP(),bag=me2?me2[6]:[];if(S){let n=0,c=0,lst=[];for(const i of S.its()){if(bag[i]){n+=bag[i];c+=Math.round(PRICE[i]*S.m)*bag[i];lst.push(bag[i]+ITE[i])}}
    const t=document.createElement('p');t.className='shopNote';t.textContent=STALL[k].v+': "'+S.d+', giá gấp '+String(S.m).replace('.',',')+' lần đó nha!" Tiền bán vào quỹ chung.';Ls.appendChild(t);
    row('Bán hết hàng sạp này mua',n?'Bạn có: '+lst.join(' ')+' · được '+c+' xu':'Bạn chưa có món nào sạp này mua.','',n?'':'Chưa có hàng',()=>sendHost({t:'buy',cat:'sellx',k}),null,'Bán',['mk',k==='veg'?'fishbox':'myst'])}}
  if(shopTab==='mkdrink'){const t=document.createElement('p');t.className='shopNote';t.textContent='Cô Út: "Uống ly nước mát cho khỏe rồi làm tiếp nghen!" Nước uống tại chỗ, hồi sức lực ngay.';Ls.appendChild(t);
    for(const d of DRINK)row(d.n,d.d,d.c,'',()=>{sendHost({t:'buy',cat:'drink',k:d.k});toast('😋 Ực ực… '+d.n+' ngon quá!',1500)},null,'Uống',['mk','bread'])}
  if(shopTab==='mkbake'){const t=document.createElement('p');t.className='shopNote';t.textContent='Bà Tư: "Bánh mới ra lò, nóng hổi nè con!" Bánh bỏ vào giỏ của bạn, nhấn G để ăn.';Ls.appendChild(t);
    for(const b of BAKE)row(b.n,b.d,b.c,'',()=>sendHost({t:'buy',cat:'bakery',k:b.k}),null,'Mua',['mk',b.k==='bread'?'bread':b.k==='bao'?'cake':'bread'])}
  if(shopTab==='mksmith'){const me2=myP();const t=document.createElement('p');t.className='shopNote';t.textContent='Chú Sáu: "Đồ nghề hư bao nhiêu chú sửa hết, rẻ hơn tiệm ở nông trại!"';Ls.appendChild(t);
    let c=0;if(me2)for(let i=1;i<TOOLS.length;i++)if((me2[8]>>i&1)&&me2[11][i]<TOOLS[i].dur)c+=Math.max(1,Math.floor(repairCost(i,me2[11][i])*.8));
    row('Sửa toàn bộ dụng cụ',c?'Sửa mọi dụng cụ của bạn về như mới, rẻ hơn 20%.':'Dụng cụ của bạn còn tốt cả.',c||0,c?'':'Còn tốt',()=>sendHost({t:'buy',cat:'smith',k:'repairall'}),null,'Sửa',['tool',1]);
    const cap=me2?me2[24]:20,bu=cap>=40||(me2&&me2[24]-(me2[23]===3?15:0)>=40);row('Đan giỏ to hơn (+10 chỗ)','Giỏ của bạn hiện chứa '+cap+' món. Nâng tối đa 2 lần.',(me2&&(me2[24]-(me2[23]===3?15:0))>20)?120:60,bu?'Đã tối đa':'',()=>sendHost({t:'buy',cat:'smith',k:'bagup'}),null,'Nâng',['mk','fishbox'])}
  if(shopTab==='mkxe'){const me2=myP(),own=me2?me2[21]:0;const t=document.createElement('p');t.className='shopNote';t.textContent='Ba Tèo: "Xe nào cũng có cái hay riêng nghen!" Mua bằng quỹ chung, xe là của riêng bạn. Nhấn F để lên/đổi/xuống xe.';Ls.appendChild(t);
    for(let v=1;v<VEH.length;v++)row(VEH[v].e+' '+VEH[v].n,VEH[v].d,VEH[v].c,own>>v&1?'Đã có':'',()=>sendHost({t:'buy',cat:'xe',k:VEH[v].k}),null,'Mua',['veh',v]);
    if(own>>2&1)row('⛽ Đổ đầy xăng xe máy','Xăng hiện còn '+(me2?me2[22]:0)+'%.',5,me2&&me2[22]>=99?'Đầy rồi':'',()=>sendHost({t:'buy',cat:'xe',k:'fuel'}),null,'Đổ xăng',['veh',2])}
  if(shopTab==='mkliv'){const cnt={pig:(V.PG||[]).length,sheep:(V.SH||[]).length,cow:(V.CW||[]).length,chick:(V.K||[]).length};
    const t=document.createElement('p');t.className='shopNote';t.textContent='Ông Bảy: "Mua, bán, đổi con giống đều được!" Nông trại đang có: 🐷 '+cnt.pig+' · 🐑 '+cnt.sheep+' · 🐄 '+cnt.cow+' · 🐔 '+cnt.chick+'. Con mua về sẽ tự tới chuồng.';Ls.appendChild(t);
    const hd=x=>{const h=document.createElement('h3');h.className='shopHd';h.textContent=x;Ls.appendChild(h)};
    hd('Mua con giống');for(const k in LIVP){const P=LIVP[k];row('Mua 1 '+P.n+' '+P.e,up[P.need]?'Thả vào chuồng ở khu '+ZONES[P.need].n+'.':'Cần mở khu '+ZONES[P.need].n+' trước.',P.b,up[P.need]?'':'Chưa có chuồng',()=>sendHost({t:'buy',cat:'liv',k:'buy:'+k}),null,'Mua',['liv',k])}
    hd('Bán bớt vật nuôi');for(const k in LIVP){const P=LIVP[k];row('Bán 1 '+P.n+' '+P.e,'Đang có '+cnt[k]+' con.',P.s,cnt[k]?'':'Không có',()=>sendHost({t:'buy',cat:'liv',k:'sell:'+k}),null,'Bán +'+P.s+' xu',['liv',k])}
    hd('Đổi con');for(const T of LIVT){const[g,n]=T.give;row(T.n,'Đang có '+cnt[g]+' '+LIVP[g].n+'.','',cnt[g]>=n?'':'Chưa đủ',()=>sendHost({t:'buy',cat:'liv',k:'trade:'+T.k}),null,'Đổi',['liv',T.get])}}
  if(shopTab==='mkfish'){const me2=myP(),bag=me2?me2[6]:[];let n=0,c=0;for(let i=FISH0;i<FISH0+5;i++){n+=bag[i]||0;c+=Math.round(PRICE[i]*1.5)*(bag[i]||0)}
    const t=document.createElement('p');t.className='shopNote';t.textContent='Dì Bảy: "Cá tươi thì dì mua giá cao, gấp rưỡi chỗ khác!" Tiền bán vào quỹ chung.';Ls.appendChild(t);
    row('Bán hết cá trong giỏ',n?'Bạn có '+n+' con cá · dì trả '+c+' xu (giá gấp rưỡi)':'Bạn chưa có con cá nào. Ra Hồ câu cá câu thêm nhé!','',n?'':'Chưa có cá',()=>sendHost({t:'buy',cat:'fish',k:'sellfish'}),null,'Bán',['mk','fishbox']);
    row('Mồi câu thơm',"5 lần câu kế tiếp dễ ra cá to: tôm, cua và cá koi vàng nhiều hơn hẳn. Bạn còn "+((me2&&me2[20])||0)+' lần.',15,'',()=>sendHost({t:'buy',cat:'fish',k:'bait'}),null,'Mua',['mk','bait'])}
  if(shopTab==='mkflower'){const t=document.createElement('p');t.className='shopNote';t.textContent='Chị Hai: "Hoa đẹp mang về trang trí nông trại nè!" Trả bằng quỹ chung.';Ls.appendChild(t);
    row('Bó hoa tặng bạn 💐','Tặng ngay cho mọi người đứng gần bạn: ai cũng được +15 sức lực.',6,'',()=>sendHost({t:'buy',cat:'flower',k:'bouquet'}),null,'Tặng',['mk','bouquet']);
    for(const d of FLOWERD)row(d.n,d.d,d.c,up[d.k]?'Đã mua':'',()=>sendHost({t:'buy',cat:'flower',k:d.k}),null,'Mua',['mk',d.k])}
  if(shopTab==='sup'){const me2=myP();const t=document.createElement('p');t.className='shopNote';t.textContent='Vật tư nông nghiệp: trả bằng quỹ chung, đồ là của riêng bạn. Bạn đang có '+((me2&&me2[25])||0)+' chai thuốc trừ sâu, '+((me2&&me2[17])||0)+' phân bón.';Ls.appendChild(t);
    for(const S of SUP)row(S.n,S.d,S.c,'',()=>sendHost({t:'buy',cat:'sup',k:S.k}),null,'Mua',['mk',S.pest?'cider':'fert'])}
  if(shopTab==='deco'){const n=document.createElement('p');n.className='shopNote';n.textContent='Đồ trang trí ngoài sân, mua bằng quỹ chung và đặt sẵn ở sân trước nhà. Bấm vào từng món để xem trước.';Ls.appendChild(n);
    for(const d of DECO)row(d.n,d.d,d.c,up[d.k]?'Đã mua':'',()=>sendHost({t:'buy',cat:'deco',k:d.k}),null,'',['deco',d.k])}
  if(shopTab==='paint'){const pt=V.pt||['','',''],sig=houseLv(up)+(houseStyle(up)||{k:''}).k+pt.join('|');
    const n=document.createElement('p');n.className='shopNote';n.textContent='Tự sơn nhà theo ý bạn: '+PAINTC+' xu mỗi lần sơn (quỹ chung). Bấm vào ô màu để xem trước, ưng rồi mới bấm Sơn. Ô có dấu ✓ là màu đang dùng.';Ls.appendChild(n);
    const sel=PV.sel&&PV.sel[0]==='paint'?PV.sel:null,PART={w:[0,'Tường nhà'],r:[1,'Mái nhà'],d:[2,'Cửa & khung gỗ']};
    const bb=document.createElement('div');bb.className='upg';Ls.appendChild(bb);
    if(sel){const[pi,lb]=PART[sel[1]],hex=sel[2],nm=hex?PAINTS.find(c=>c[1]===hex)[0]:'Màu gốc',same=pt[pi]===hex;const t=document.createElement('div');t.className='nm';t.textContent=(same?'Đang dùng: ':'Sơn ')+lb.toLowerCase()+' màu '+nm.toLowerCase();
      const pr=document.createElement('span');pr.className='price';pr.textContent=(hex?PAINTC:0)+' xu';const b=document.createElement('button');b.textContent=same?'Đang dùng':'Sơn ngay';b.disabled=same||(hex&&V.co<PAINTC);b.onclick=()=>{sendHost({t:'buy',cat:'paint',k:sel[1]+':'+hex});setTimeout(renderShop,250)};bb.append(t,pr,b)}
    else{bb.textContent='Chọn một màu bên dưới để xem trước.'}
    for(const part of['w','r','d']){const[pi,lb]=PART[part];const hd=document.createElement('h3');hd.className='shopHd';hd.textContent=lb;Ls.appendChild(hd);const gr=document.createElement('div');gr.className='paintGrid';Ls.appendChild(gr);
      for(const[nm,hex]of[['Màu gốc',''],...PAINTS]){const b=document.createElement('button');b.className='psw'+(pt[pi]===hex?' cur':'')+(sel&&sel[1]===part&&sel[2]===hex?' pick':'');b.style.background=hex||'repeating-linear-gradient(45deg,#d8d2c4 0 6px,#fff 6px 12px)';b.title=nm;
        b.onclick=()=>{pvSelect(['paint',part,hex,sig],lb+': '+nm,hex?'Xem trước màu sơn mới':'Màu gốc của kiểu nhà');renderShop()};gr.appendChild(b)}}
    if(!sel)pvSelect(['paint','w',pt[0],sig],'Nhà của bạn','Bấm vào ô màu để xem trước');
    return}
  const pick=keepPv||firstPv;if(pick)pvSelect(...pick);
}
document.querySelectorAll('#shopTabs button').forEach(b=>b.onclick=()=>{shopTab=b.dataset.tab;renderShop()});

/* ================== GIAO DIỆN TRONG GAME ================== */
function decodeF(c){return{st:c%3,sg:Math.floor(c/3)%4,wet:Math.floor(c/12)%2,ty:Math.floor(c/24)%16,gold:Math.floor(c/384)%2,pest:c>=768?1:0}}
function toolHint(i,verb){if(!owns(i))return'Cần '+TOOLS[i].n+' để '+verb+' (mua ở Cửa hàng)';if(myDur(i)<=0)return TOOLS[i].n+(i===4?' đã hết thức ăn':' đã hỏng')+', ra Cửa hàng sửa (tốn xu)';if(toolSel!==i)return'Cầm '+TOOLS[i].n+' ('+keyOf(i)+') để '+verb;return null}
function lookTarget(){
  const p=myP();if(!p)return null;if(p[10])return{t:''};
  if(L.fl>0)return upLook();
  if(nearStair())return{t:'E: Lên lầu 🪜'};
  const up=curUp(),w=nearWhat(L.x,L.z),tired=p[9]<4?(sum(p[6])?' (mệt rồi, nhấn G để ăn)':' (mệt rồi, cần nghỉ)'):'';
  if(w==='bed')return{t:up.bed?'E: Lên giường ngủ'+(isNightH(V.hr)?' (cả đội cùng ngủ để qua đêm)':' (hồi sức lực)'):'Chỗ kê giường: mua Giường ngủ ở Cửa hàng → Nội thất'};
  if(w==='wardrobe')return{t:'E: Mở tủ quần áo (thay trang phục)'};
  if(w==='house')return null;
  if(w==='well')return{t:toolHint(2,'múc nước')||'Click: Múc nước đầy bình'};
  if(w==='trough'){if(!up.C)return null;return{t:toolHint(4,'cho gà ăn')||(V.fd>=20?'Máng đã đầy':'Click: Đổ thức ăn (máng '+V.fd+'/20, bao còn '+myDur(4)+')'+tired)}}
  if(w==='ship')return{t:'Thương lái không ghé thùng nữa: mang hàng ra Chợ Làng (đi theo đường ở cổng phía Nam) để giao'};
  if(w==='shop')return{t:'E: Mở cửa hàng'};
  {const bl=bugLook();if(bl)return bl}
  {const mk=mktLook();if(mk)return mk}
  if(crowNear())return{t:'Click: vẫy tay đuổi quạ!'};
  const dl=decoLook();if(dl)return dl;
  const ex=extraLook();if(ex)return ex;
  const i=targetPlot(L.x,L.z,CAM.yaw);if(i<0||!zoneOpen(PLOTS[i].zone,up))return null;
  const f=decodeF(V.F[i]);
  if(f.pest)return{t:toolSel===8?(toolHint(8,'phun thuốc')||((p[25]||0)>0?'Click: Phun thuốc diệt sâu 🧴 (còn '+p[25]+' chai)':'Hết thuốc trừ sâu! Mua ở Cửa hàng → Vật tư')):toolSel===9?(toolHint(9,'bắt sâu')||'Click: Bắt sâu bằng vợt 🐛'):'🐛 Ruộng bị sâu, cây ngừng lớn! Cầm Máy phun thuốc hoặc Vợt để diệt'};
  if(toolSel===8&&f.st===2&&f.sg<3)return{t:(toolHint(8,'phun thuốc')||((p[25]||0)>0?'Click: Phun phòng sâu (bảo vệ 2 phút, còn '+p[25]+' chai)':'Hết thuốc trừ sâu! Mua ở Cửa hàng → Vật tư'))};
  if(toolSel===90)return{t:f.st===2&&f.sg<3?'Click: Rắc phân bón thần kỳ ✨ (còn '+(p[17]||0)+')':'Rắc phân bón lên ô có cây đang lớn'};
  if(f.st===0)return{t:(toolHint(1,'cuốc đất')||'Click: Cuốc đất')+tired};
  if(f.st===1){if(toolSel<100){const L2=hotItems().filter(id=>id>=100);return{t:L2.length?'Cầm một gói hạt ('+keyOf(L2[0])+', R: đổi hạt) để gieo':'Hết hạt giống! Mua ở Cửa hàng → Hạt giống'}}
    const ty=toolSel-100;if(mySeeds(ty)<=0)return{t:'Hết hạt '+CROPS[ty].n+', mua thêm ở Cửa hàng'};return{t:'Click: Gieo hạt '+CROPS[ty].e+' '+CROPS[ty].n+' (còn '+mySeeds(ty)+')'+tired}}
  if(f.sg>=3)return{t:(toolHint(3,'thu hoạch')||'Click: Thu hoạch '+CROPS[f.ty].e+' '+CROPS[f.ty].n)+tired};
  if(f.wet)return{t:CROPS[f.ty].n+' đang lớn…'};
  const h=toolHint(2,'tưới cây');if(h)return{t:h};
  return{t:p[5]>0?'Click: Tưới nước (bình còn '+p[5]+')'+tired:'Bình hết nước! Ra giếng múc nước'};
}
let slotKey='';
function updSlots(force){
  if(!V)return;const p=myP();if(!p)return;const L2=hotItems();if(!L2.includes(toolSel)&&toolSel!==0)toolSel=0;
  const key=toolSel+'|'+L2.join(',')+'|'+(p[11]||[]).join(',')+'|'+(p[12]||[]).join(',')+'|'+(p[17]||0)+'|'+(p[25]||0);if(!force&&key===slotKey)return;slotKey=key;
  const S=$('#slots');S.innerHTML='';
  L2.forEach((id,n)=>{const d=document.createElement('div');d.className='slot'+(id===toolSel?' sel':'')+(id>=100?' seed':'');
    const k=document.createElement('span');k.className='k';k.textContent=n<9?n+1:n===9?0:'';const e=document.createElement('span');e.className='em';e.textContent=id===90?'✨':id>=100?CROPS[id-100].e:TOOLS[id].e;
    d.append(k,e,document.createTextNode(id===90?'Phân bón':id>=100?CROPS[id-100].n:TOOLS[id].n));
    if(id===90){const c=document.createElement('span');c.className='cnt';c.textContent='×'+(p[17]||0);d.appendChild(c)}
    else if(id>=100){const c=document.createElement('span');c.className='cnt';c.textContent='×'+mySeeds(id-100);d.appendChild(c)}
    if(id===8){const c=document.createElement('span');c.className='cnt';c.textContent='🧪'+(p[25]||0);d.appendChild(c)}
    if(id>0&&id!==90&&id<100){const b=document.createElement('div');b.className='dur';const f=document.createElement('i');const r=myDur(id)/TOOLS[id].dur;f.style.width=(r*100)+'%';f.style.background=r<.2?'#e2553d':r<.5?'#f2a93b':'#4f9a3a';b.appendChild(f);d.appendChild(b)}
    S.appendChild(d)});
}
let lastScr='';
function syncScreens(){
  if(!V)return;const inW=V.s>=1,k=inW?'w':'l';document.body.classList.toggle('inworld',inW);if(k===lastScr)return;lastScr=k;
  $('#lobby').style.display=inW?'none':'flex';
  for(const id of['#roster','#order','#chat'])$(id).style.display=inW?'block':'none';
  $('#mini').style.display=inW?'':'none';$('#tools').style.display=inW?'flex':'none';$('#hotbar').style.display=inW?'flex':'none';
  if(!inW){try{document.exitPointerLock()}catch(e){}$('#lockHint').style.display='none';$('#cross').style.display='none';$('#prompt').textContent='';$('#startBtn').style.display='none';$('#shopOv').style.display='none';$('#sleepOv').style.display='none'}
  musicLevel();updSlots(true);
}
let lastCoin=null;
const hhmm=h=>String(Math.floor(h)).padStart(2,'0')+':'+String(Math.floor((h%1)*60)).padStart(2,'0');
function updateHud(){
  syncScreens();for(const el of document.querySelectorAll('.pl[data-id],.pcard[data-id]'))el.classList.toggle('talk',talking(el.dataset.id));
  drawBoard();if(V.s===0)return;
  const o=V.ord&&V.ord[V.oi];
  $('#oName').textContent=o?o.n:(V.s===2?'Mùa vụ hoàn thành!':'');
  const OI=$('#oItems');OI.innerHTML='';if(o)o.q.forEach((q,k)=>{if(!q)return;const d=document.createElement('div');d.className='oit'+(V.od[k]>=q?' done':'');const e=document.createElement('span');e.textContent=ITE[k];d.append(e,document.createTextNode(V.od[k]+'/'+q));OI.appendChild(d)});
  $('#oCoins').textContent='Quỹ: '+V.co+' xu';
  {const cv2=$('#coinV');if(cv2.textContent!==String(V.co)){const old=+cv2.textContent||0;cv2.textContent=V.co;if(lastCoin!==null){const b=$('#coinBox');b.classList.remove('up','down');void b.offsetWidth;b.classList.add(V.co>old?'up':'down')}lastCoin=V.co}}$('#oStep').textContent=V.ord&&V.ord.length?'Đơn '+Math.min(V.oi+1,V.ord.length)+'/'+V.ord.length:'';
  $('#oClock').textContent=(V.wx==='rain'?'🌧️':V.wx==='cloud'?'⛅':isNightH(V.hr)?'🌙':'☀️')+' Ngày '+V.day+' · '+hhmm(V.hr);
  const p=myP();if(p){const mw=curUp().bigcan?24:12;$('#waterFill').style.width=(p[5]/mw*100)+'%';$('#waterTxt').textContent=p[5]+'/'+mw;
    $('#enFill').style.width=(p[9]/V.mx*100)+'%';$('#enFill').style.background=p[9]<15?'#e2553d':'';$('#enTxt').textContent=p[9]+'/'+V.mx;
    const items=p[6].map((n,k)=>n?ITE[k]+n:'').filter(Boolean).join(' ');$('#bagTxt').textContent=items?'Giỏ: '+items+' ('+sum(p[6])+'/'+(p[24]||BAGCAP)+')':'Giỏ trống';
    $('#sleepOv').style.display=p[10]?'flex':'none';
    if(p[10]){const n=V.P.filter(q=>q[10]).length;$('#sleepTxt').textContent=isNightH(V.hr)?(n<V.P.length?'Đang chờ cả đội cùng ngủ ('+n+'/'+V.P.length+') để qua đêm…':'Cả đội đang ngủ…'):'Đang ngủ trưa, hồi sức lực '+p[9]+'/'+V.mx}}
  updSlots();
  const sb=$('#startBtn');sb.style.display=isHost&&V.s===2?'block':'none';
  $('#lockHint').style.display=!locked()&&document.activeElement!==$('#chatIn')&&['#helpOv','#endOv','#setOv','#shopOv','#pauseOv','#questOv','#photoOv'].every(x=>$(x).style.display==='none')?'block':'none';
  $('#cross').style.display=locked()&&!sleeping()?'block':'none';
  const t=lookTarget();$('#prompt').textContent=t?t.t:'';
  document.body.classList.toggle('paused',!locked());
  const now=Date.now();for(const d of $('#log').children)d.classList.toggle('old',now-(+d.dataset.t||0)>12000);
  if($('#shopOv').style.display!=='none'){{const w=nearWhat(L.x,L.z);if(!(['shop','wardrobe','chest'].includes(w)||MKTAB[w]))closeShop();else renderShopCoins()}}
}
function renderShopCoins(){const t='Quỹ chung của cả đội: '+V.co+' xu';if($('#shopCoins').textContent!==t)renderShop()}
const mm=$('#mm'),mc=mm.getContext('2d');
function drawMini(){
  if(L.z>WB.z2+1||L.x>WB.x2+1||L.x<WB.x1-1){drawWorldMini();return}
  const W=mm.width,H=mm.height,sx=x=>(x-WB.x1)/(WB.x2-WB.x1)*W,sz=z=>(z-WB.z1)/(WB.z2-WB.z1)*H,up=curUp();
  mc.setTransform(1,0,0,1,0,0);mc.fillStyle='#86b35a';mc.fillRect(0,0,W,H);
  for(const k of ZK)if(!up[k]){const Z=ZONES[k];mc.fillStyle='rgba(30,30,30,.45)';mc.fillRect(sx(Z.x1),sz(Z.z1),sx(Z.x2)-sx(Z.x1),sz(Z.z2)-sz(Z.z1));mc.fillStyle='#fff';mc.font='bold 20px sans-serif';mc.textAlign='center';mc.fillText('KHÓA',sx((Z.x1+Z.x2)/2),sz((Z.z1+Z.z2)/2)+7)}
  const HR=houseRect(up);mc.fillStyle='#b5543a';mc.fillRect(sx(HR.x1),sz(HR.z1),sx(HR.x2)-sx(HR.x1),sz(HR.z2)-sz(HR.z1));
  mc.strokeStyle='#6b4a2f';mc.lineWidth=2;mc.strokeRect(sx(PEN.x1),sz(PEN.z1),sx(PEN.x2)-sx(PEN.x1),sz(PEN.z2)-sz(PEN.z1));
  mc.fillStyle='#3a7f9a';mc.beginPath();mc.arc(sx(POND.x),sz(POND.z),POND.r/(WB.x2-WB.x1)*W,0,6.28);mc.fill();miniExtra(sx,sz,W);
  PLOTS.forEach((p,i)=>{if(!zoneOpen(p.zone,up))return;const f=decodeF(V.F[i]);mc.fillStyle=f.st===0?'#9cc46c':f.st===1?'#7b5434':f.sg>=3?'#ffd23f':f.wet?'#3f7a2a':'#6fb04a';mc.fillRect(sx(p.x-.9),sz(p.z-.9),sx(p.x+.9)-sx(p.x-.9),sz(p.z+.9)-sz(p.z-.9))});
  for(const[pt,col]of[[WELL,'#3b9be0'],[SHIPBOX,'#ffd23f'],[SHOP,'#e2553d'],[TROUGH,'#e0c26a']]){mc.fillStyle=col;mc.strokeStyle='#2a2118';mc.lineWidth=2;mc.beginPath();mc.arc(sx(pt.x),sz(pt.z),6,0,6.28);mc.fill();mc.stroke()}
  mc.fillStyle='#fff';for(const c of V.K){mc.beginPath();mc.arc(sx(c[0]),sz(c[1]),2.5,0,6.28);mc.fill()}
  mc.fillStyle='#111';for(const c of V.W){mc.beginPath();mc.arc(sx(c[1]),sz(c[3]),4,0,6.28);mc.fill()}
  for(const p of pings){mc.strokeStyle=(meta[p.id]||{}).color||'#fff';mc.lineWidth=2;mc.beginPath();mc.arc(sx(p.x),sz(p.z),8,0,6.28);mc.stroke()}
  for(const p of V.P){if(p[0]===myId)continue;mc.fillStyle=(meta[p[0]]||{}).color||'#fff';mc.strokeStyle='#111';mc.lineWidth=2;mc.beginPath();mc.arc(sx(p[1]),sz(p[2]),5,0,6.28);mc.fill();mc.stroke()}
  mc.save();mc.translate(sx(L.x),sz(L.z));mc.rotate(-L.yaw);mc.fillStyle=me.color;mc.strokeStyle='#111';mc.lineWidth=2;mc.beginPath();mc.moveTo(0,-10);mc.lineTo(7,7);mc.lineTo(0,3);mc.lineTo(-7,7);mc.closePath();mc.fill();mc.stroke();mc.restore();
}

/* ================== VÒNG LẶP ================== */
const clock=new THREE.Clock();let netT=0,hudT=0,lastSim=0,cluckT=4;
function hostTick(){const now=performance.now(),dt=Math.min(.25,lastSim?(now-lastSim)/1000:0);lastSim=now;step(dt);V=snap();netT-=dt;if(netT<=0){netT=.066;bcast(V)}}
setInterval(()=>{if(isHost&&V&&performance.now()-lastSim>150)hostTick()},50);
function lerpObj(o,x,z,k){if(!o.userData.init||Math.abs(o.position.x-x)>6||Math.abs(o.position.z-z)>6){o.position.x=x;o.position.z=z;o.userData.init=true}else{o.position.x+=(x-o.position.x)*k;o.position.z+=(z-o.position.z)*k}}
const CHK=[],EGG={},CROW={};let myMove=0;
const hlMat=new THREE.MeshBasicMaterial({color:0xffe14a,transparent:true,opacity:.8,depthWrite:false});const hlG=new THREE.Group();hlG.visible=false;scene.add(hlG);
for(const[x,z,w,d]of[[0,-1.02,2.1,.08],[0,1.02,2.1,.08],[-1.02,0,.08,2.1],[1.02,0,.08,2.1]])mesh(new THREE.BoxGeometry(w,.05,d),hlMat,x,.2,z,hlG);
const nightFog=new THREE.Color(0x1a2438),dayFog=new THREE.Color(0xcfe3ea),dayHemi=new THREE.Color(0xeaf4ff),nightHemi=new THREE.Color(0x5a6a9a);
function dayF(h){if(h<5||h>=20.5)return 0;if(h<7)return(h-5)/2;if(h>18.5)return(20.5-h)/2;return 1}
function applyDaylight(h){
  const f=dayF(h),dusk=f>0&&f<1;
  sun.intensity=.04+2.34*f;sun.color.setHSL(.09,dusk?.8:.4,dusk?.62:.86);
  hemi.intensity=.055+.695*f;hemi.color.copy(nightHemi).lerp(dayHemi,f);
  renderer.toneMappingExposure=.95*SET.bright/100*(.5+.5*f);
  scene.backgroundIntensity=.12+.88*f;scene.fog.color.copy(nightFog).lerp(dayFog,f);
  const u=curUp();lampLight.intensity=u.lamp?(.6+5*(1-f)):0;fireLight.intensity=u.fire&&houseLv(u)>=2?(1.2+2.8*(1-f))*(.85+Math.random()*.3):0;chandLight.intensity=u.chand&&houseLv(u)===3?(1+9*(1-f)):0;
}
function syncWorld(dt,t){
  const k=isHost?1-Math.exp(-dt*14):1-Math.exp(-dt*12),up=curUp();
  scarecrow.visible=!!up.scare;
  if(window.__feedMesh){window.__feedMesh.visible=!!up.C&&V.fd>0;window.__feedMesh.scale.set(1,1,Math.max(.1,V.fd/20))}
  buildHouse(up);placeFurniture(up,t);
  applyDaylight(V.s>=1?V.hr:12);
  for(const E of EDGES){const show=zoneOpen(E.a,up)!==zoneOpen(E.b,up);E.g.visible=show;
    const lk=zoneOpen(E.a,up)?E.b:E.a,key=show?lk+V.oi:'';
    if(key!==E.key){E.key=key;disposeSprite(E.sign);E.sign=null;
      if(show){const Z=ZONES[lk];E.sign=textSprite('KHU KHÓA: '+Z.n+(V.oi<Z.req?' · cần xong '+Z.req+' đơn':' · mở ở Cửa hàng')+' · '+Z.c+' xu',{bg:'rgba(255,240,200,.95)',border:'#d8392b',px:34,h:.38});
        const[x1,z1,x2,z2]=E.s;E.sign.position.set((x1+x2)/2,1.9,(z1+z2)/2);E.sign.material.depthTest=true;E.g.add(E.sign)}}}
  PLOTS.forEach((p,i)=>{const P=plots[i],lk=!zoneOpen(p.zone,up);P.g.visible=!lk;P.lock.visible=false;if(lk)return;
    const f=decodeF(V.F[i]);P.soil.visible=f.st>=1;P.soil.material=f.st===2&&f.wet?soilWetMat:soilMat;
    syncPests(P,f,t);
    const key=f.st<2?-1:f.ty*4+f.sg+f.gold*1000;if(key!==P.key){if(P.crop){P.g.remove(P.crop);P.crop=null}if(key>=0){P.crop=cropModel(f.ty,f.sg);if(f.gold)P.crop.traverse(o=>{if(o.isMesh)o.material=goldMat});P.crop.position.y=.1;P.g.add(P.crop);if(P.key!==-2)P.pop=.4}P.key=key}
    if(P.pop>0&&P.crop){P.pop-=dt;const s2=1+Math.sin(Math.max(0,1-P.pop/.4)*Math.PI)*.3;P.crop.scale.set(s2,s2,s2)}
    if(f.gold&&Math.random()<dt*1.5)burst(p.x,p.z,0xffe14a,2,.9);
    P.drop.visible=f.st===2&&f.sg<3&&!f.wet;P.star.visible=f.st===2&&f.sg>=3;
    if(P.star.visible)P.star.position.y=1.5+Math.sin(t*4+i)*.1;if(P.drop.visible)P.drop.position.y=1.3+Math.sin(t*3+i)*.08});
  while(CHK.length<V.K.length)CHK.push(makeChicken());
  while(CHK.length>V.K.length)scene.remove(CHK.pop());
  V.K.forEach((c,i)=>{const m=CHK[i];const ox=m.position.x,oz=m.position.z;lerpObj(m,c[0],c[1],k);m.rotation.y=c[2];const mv=Math.hypot(m.position.x-ox,m.position.z-oz)>.002;
    m.userData.b.rotation.x=mv?Math.sin(t*14+i)*.08:Math.max(0,Math.sin(t*2+i*1.7))*.5;m.userData.b.position.y=mv?Math.abs(Math.sin(t*14+i))*.04:0});
  const seenE={};for(const[id,x,z,ei]of V.E){seenE[id]=1;if(!EGG[id]){const e=eggMesh(ei);e.castShadow=true;e.position.set(x,.09,z);scene.add(e);EGG[id]=e}}
  for(const id in EGG)if(!seenE[id]){scene.remove(EGG[id]);delete EGG[id]}
  const seenW={};for(const[id,x,y,z,st]of V.W){seenW[id]=1;let m=CROW[id];if(!m)m=CROW[id]=makeCrow();
    const ox=m.position.x,oz=m.position.z;lerpObj(m,x,z,k);m.position.y+=(y-m.position.y)*k;
    const dx=m.position.x-ox,dz=m.position.z-oz;if(Math.abs(dx)+Math.abs(dz)>.001)m.rotation.y=Math.atan2(-dx,-dz);
    const fl=st!==1?Math.sin(t*22+id)*.9:0;m.userData.wl.rotation.z=fl;m.userData.wr.rotation.z=-fl;m.rotation.x=st===1?Math.max(0,Math.sin(t*9+id))*.5:0}
  for(const id in CROW)if(!seenW[id]){scene.remove(CROW[id]);delete CROW[id]}
  const now=performance.now(),seenP={};
  for(const p of V.P){const[id,x,z,yaw,sw,water,bag,tool,own,en,sl]=p;if(id===myId)continue;seenP[id]=1;
    const ok2=(p[13]||'')+'|'+((meta[id]||{}).hair||'')+'|'+((meta[id]||{}).color||'#ffffff')+'|'+((meta[id]||{}).look||'');let a=AV[id];if(a&&a.outKey!==ok2){removeAvatar(id);a=null}if(!a)a=makeAvatar(id,p[13]);const m=meta[id]||{};
    if(a.name!==m.name||a.color!==m.color){a.name=m.name;a.color=m.color;disposeSprite(a.label);a.label=textSprite(m.name||'?',{border:m.color});a.label.position.y=2.0;a.g.add(a.label);a.shirt.color.set(m.color||'#fff')}
    if(a.toolIdx!==tool){a.toolHold.clear();if(tool>0)a.toolHold.add(toolModel(tool));a.toolIdx=tool}
    if(sl){const bp=bedPos(up);a.g.position.set(bp.x,0,bp.z+.65);a.g.rotation.y=0;a.pivot.rotation.x=-Math.PI/2;a.pivot.position.y=.62;a.zz.visible=true;a.zz.position.y=1.3+Math.sin(t*2)*.08;a.spd=0;a.g.userData.init=false}
    else{a.pivot.rotation.x=0;a.pivot.position.y=0;a.zz.visible=false;
      const ox=a.g.position.x,oz=a.g.position.z;lerpObj(a.g,x,z,k);a.g.position.y+=((p[16]||0)-a.g.position.y)*Math.min(1,k*1.5+.2);
      const spd=dt>0?Math.hypot(a.g.position.x-ox,a.g.position.z-oz)/dt:0;a.spd+=(spd-a.spd)*Math.min(1,dt*8);
      let dy=yaw-a.g.rotation.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));a.g.rotation.y+=dy*Math.min(1,dt*12)}
    a.phase+=dt*a.spd*2.6;const sA=Math.min(1,a.spd/3)*.7*Math.sin(a.phase);
    a.legs[0].rotation.x=sl?0:sA;a.legs[1].rotation.x=sl?0:-sA;a.arms[0].rotation.x=sl?0:-sA;a.arms[1].rotation.x=sl?0:sw?-1.6+Math.sin(t*20)*.4:sA*.6-.3;
    danceAnim(a,sl?0:(p[15]|0),t);
    vehPose(a,sl?0:(p[23]|0),t,dt);
    a.basket.visible=sum(bag)>0&&!sl;a.talkIcon.visible=talking(id);
    const bb=bubbles[id];
    if(bb&&now-bb.t<4500){if(a.bubT!==bb.t){disposeSprite(a.bub);a.bub=textSprite(bb.m.length>40?bb.m.slice(0,39)+'…':bb.m,{px:bb.big?64:38,h:bb.big?.5:.3});a.bub.position.y=bb.big?2.65:2.45;a.g.add(a.bub);a.bubT=bb.t}}
    else if(a.bub){disposeSprite(a.bub);a.bub=null;a.bubT=0}
  }
  // nhân vật của chính mình (góc nhìn thứ ba)
  const myp=myP();
  if(myp&&V.s>=1&&SET.view!=='fp'){seenP[myId]=1;const ok2=(myp[13]||'')+'|'+((meta[myId]||{}).hair||'')+'|'+((meta[myId]||{}).color||'#ffffff')+'|'+((meta[myId]||{}).look||'');let a=AV[myId];if(a&&a.outKey!==ok2){removeAvatar(myId);a=null}if(!a)a=makeAvatar(myId,myp[13]);const m=meta[myId]||{};a.g.visible=true;
    if(a.color!==m.color){a.color=m.color;a.shirt.color.set(m.color||'#fff')}
    const ht=toolSel>=100||toolSel===90?toolSel:(toolSel&&owns(toolSel)?toolSel:0);if(a.toolIdx!==ht){a.toolHold.clear();if(ht)a.toolHold.add(toolModel(ht));a.toolIdx=ht}
    const sl=!!myp[10];
    if(sl){const bp=bedPos(up);a.g.position.set(bp.x,0,bp.z+.65);a.g.rotation.y=0;a.pivot.rotation.x=-Math.PI/2;a.pivot.position.y=.62;a.zz.visible=true;a.zz.position.y=1.3+Math.sin(t*2)*.08}
    else{a.g.position.set(L.x,(L.y||0)+(L.fl||0),L.z);a.g.rotation.y=L.yaw;a.pivot.rotation.x=0;a.pivot.position.y=0;a.zz.visible=false}
    const sp=sl?0:myMove;a.phase+=dt*sp*2.6;const sA=Math.min(1,sp/3)*.7*Math.sin(a.phase),us=useT>0?Math.sin((1-useT/.45)*Math.PI):0,sw=swingT>0?Math.sin((1-swingT/.3)*Math.PI):0;
    a.legs[0].rotation.x=sl?0:sA;a.legs[1].rotation.x=sl?0:-sA;a.arms[0].rotation.x=sl?0:-sA;a.arms[1].rotation.x=sl?0:(us?-.3-us*1.7:sw?-2.4+sw*.6:sA*.6-.3);a.arms[1].rotation.z=sw?.5*sw:0;
    danceAnim(a,sl?0:myDance,t);
    if(flipT>0&&!sl){const th=-(1-flipT/1.15)*Math.PI*2;a.pivot.rotation.x=th;a.pivot.position.y=.7-.7*Math.cos(th);a.pivot.position.z=-.7*Math.sin(th)}
    ownBubble(a,performance.now());
    vehPose(a,sl?0:myVeh,t,dt);
    a.basket.visible=sum(myp[6])>0&&!sl;a.talkIcon.visible=talking(myId)}
  else if(AV[myId])AV[myId].g.visible=false;
  if(AV[myId])seenP[myId]=1;
  for(const id in AV)if(!seenP[id])removeAvatar(id);
  // khung vàng đánh dấu ô đất sẽ làm việc
  const ai=V.s===1&&myp&&!myp[10]?targetPlot(L.x,L.z,CAM.yaw):-1;
  hlG.visible=ai>=0&&zoneOpen(PLOTS[ai].zone,up)&&!crowNear();if(hlG.visible){hlG.position.set(PLOTS[ai].x,0,PLOTS[ai].z);hlMat.opacity=.6+.35*Math.sin(t*6)}
  for(let i=pings.length-1;i>=0;i--){const p=pings[i],age=(now-p.t)/3000;
    if(!p.obj){const g=new THREE.Group(),col=new THREE.Color((meta[p.id]||{}).color||'#fff');
      const beam=mesh(new THREE.CylinderGeometry(.1,.1,30,10,1,true),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false}),0,15,0,g);
      const ring=mesh(new THREE.RingGeometry(.35,.55,28),new THREE.MeshBasicMaterial({color:col,transparent:true,side:THREE.DoubleSide,depthWrite:false}),0,.05,0,g);ring.rotation.x=-Math.PI/2;
      const lb=textSprite(nm(p.id)+' đánh dấu',{border:(meta[p.id]||{}).color,px:36,h:.32});lb.position.y=2.3;g.add(lb);
      g.position.set(p.x,0,p.z);scene.add(g);p.obj=g;p.ring=ring;p.beam=beam;p.lb=lb}
    if(age>1){scene.remove(p.obj);disposeSprite(p.lb);pings.splice(i,1);continue}
    const s=1+((age*3)%1)*2;p.ring.scale.set(s,s,1);p.ring.material.opacity=1-((age*3)%1);p.beam.material.opacity=.5*(1-age)}
  for(let i=fxList.length-1;i>=0;i--){const m=fxList[i],u=m.userData;u.vy-=9*dt;m.position.x+=u.vx*dt;m.position.y=Math.max(.03,m.position.y+u.vy*dt);m.position.z+=u.vz*dt;u.l-=dt;m.scale.setScalar(Math.max(.01,u.l));if(u.l<=0){scene.remove(m);fxList.splice(i,1)}}
  cluckT-=dt;if(cluckT<=0){cluckT=4+Math.random()*7;const d=dist(L.x,L.z,15,4.5);if(V.s>=1&&d<18&&V.K.length&&dayF(V.hr)>.5)SFX.cluck(1-d/18)}
}
const camHit=new THREE.Vector3();
function camBlocked(x,y,z,up){
  if(y<.25)return true;const H=houseRect(up);
  if(x>H.x1&&x<H.x2&&z>H.z1&&z<H.z2&&y>H.h-.25)return true;
  for(const b of houseBoxes(up))if(x>b.x1-.18&&x<b.x2+.18&&z>b.z1-.18&&z<b.z2+.18&&y<H.h+.4)return true;
  for(const b of BOXES)if(x>b.x1-.1&&x<b.x2+.1&&z>b.z1-.1&&z<b.z2+.1&&y<1.3)return true;
  return false;
}
function updCamera(dt,moving){
  const sl=sleeping(),up=curUp();myMove+=(moving-myMove)*Math.min(1,dt*10);
  swingT=Math.max(0,swingT-dt);useT=Math.max(0,useT-dt);
  if(SET.view!=='fp'){ // góc nhìn thứ ba: camera bay sau lưng, hơi lệch vai phải, không xuyên tường
    hand.visible=false;
    const tx=sl?bedPos(up).x:L.x,tz=sl?bedPos(up).z:L.z,hy=sl?1:1.3+(L.y||0)*.85+(L.fl||0)+(myVeh?.45:0);
    const p=sl?.85:CAM.pitch,yaw=sl?CAM.yaw:CAM.yaw,cp=Math.cos(p),bx=Math.sin(yaw)*cp,by=Math.sin(p),bz=Math.cos(yaw)*cp;
    const rx=Math.cos(yaw)*.45,rz=-Math.sin(yaw)*.45,maxD=sl?3:SET.camDist;let d=.4;
    while(d<maxD){const nd=d+.1;if(camBlocked(tx+rx+bx*nd,hy+by*nd,tz+rz+bz*nd,up))break;d=nd}
    d=Math.max(.4,d-.12);
    camera.position.set(tx+rx+bx*d,hy+by*d,tz+rz+bz*d);
    camHit.set(tx+rx*.6-Math.sin(yaw)*1.2,hy+.1-(p>.6?.4:0),tz+rz*.6-Math.cos(yaw)*1.2);camera.lookAt(camHit);
  }else if(sl){const bp=bedPos(up);camera.position.set(bp.x,.95,bp.z-.55);camera.rotation.set(1.2,0,0);hand.visible=false}
  else{
    L.yaw=CAM.yaw;L.bob+=moving?dt*moving*1.6:0;
    camera.position.set(L.x,1.38+(L.y||0)+(L.fl||0)+(myVeh?.45:0)+(moving?Math.sin(L.bob)*.04:0),L.z);camera.rotation.set(-CAM.pitch,CAM.yaw,0);
    const sw=swingT>0?Math.sin((1-swingT/.3)*Math.PI):0,us=useT>0?Math.sin((1-useT/.45)*Math.PI):0,bob=moving?Math.sin(L.bob*2)*.008:0;
    const VMI={7:8,90:9,8:10,9:11,10:12},VMR={8:7,10:8,11:9,12:10};const vmI=toolSel>=100?VMSEED:VMI[toolSel]??toolSel;vmTools.forEach((m,i)=>{if(!m)return;m.visible=i===vmI&&(i===VMSEED||i===9||owns(VMR[i]??i));if(!m.visible)return;const v=VM[i];
      let rx=v.r[0],ry=v.r[1],rz=v.r[2],px=v.p[0],py=v.p[1]+bob,pz=v.p[2];
      if(i===1){rx-=us*1.3;py+=us*.12}
      if(i===5){pz-=us*.18;py+=us*.08;rx-=us*.6}  // tung hạt
      if(i===2){rx-=us*.9;py+=us*.06}            // nghiêng bình tưới
      if(i===3){ry+=us*1.4;px-=us*.15}           // cắt bằng liềm
      if(i===4){rx-=us*1;rz+=us*.5}              // đổ thức ăn
      rx-=sw*.3;ry+=sw*.6;px-=sw*.1;
      m.rotation.set(rx,ry,rz);m.position.set(px,py,pz)});
    hand.visible=V.s===1;
  }
  camera.updateMatrixWorld();
  sun.position.set(L.x+16,30,L.z+10);sun.target.position.set(L.x,0,L.z);
}
function flyover(t){
  camera.position.set(Math.sin(t*.07)*30-3,12,-6+Math.cos(t*.07)*30);camera.lookAt(-3,0,-6);
  sun.position.set(camera.position.x+16,30,camera.position.z+10);sun.target.position.set(-3,0,-6);hand.visible=false;
}
let lastFrame=0,fpsN=0,fpsT=0;
function loop(now){
  requestAnimationFrame(loop);
  if(SET.fps&&now-lastFrame<1000/SET.fps-2)return;
  lastFrame=now;fpsN++;if(now-fpsT>=1000){if(SET.showFps){const b=$('#fpsBox');b.style.display='block';b.textContent=fpsN+' FPS'}fpsN=0;fpsT=now}
  const dt=Math.min(.06,clock.getDelta()),t=clock.elapsedTime;
  const fp=V&&V.s>=1;
  if(V){const moving=fp?moveLocal(dt):0;if(isHost)hostTick();syncWorld(dt,t);updLife(dt,t);updExtra(dt,t);if(fp)updCamera(dt,moving);
    hudT-=dt;if(hudT<=0){hudT=.12;updateHud();if(fp)drawMini()}}
  if(!V)updLife(dt,t);
  if(!fp)flyover(t);
  // bóng đổ chỉ cập nhật 2 khung hình 1 lần (mặt trời đi rất chậm)
  renderer.shadowMap.autoUpdate=false;if((++PERF.f)%2===0)renderer.shadowMap.needsUpdate=true;
  // tự giảm độ phân giải khi máy chạy không nổi, tự tăng lại khi máy rảnh
  if(PERF.r==null)PERF.r=Math.min(2,(SET.res||1)*(devicePixelRatio||1));PERF.acc+=dt;PERF.n++;if(PERF.acc>=2.5){const fps=PERF.n/PERF.acc,tg=SET.fps||60;PERF.acc=0;PERF.n=0;const base=Math.min(2,(SET.res||1)*(devicePixelRatio||1));
    if(fps<tg*.6&&PERF.r>base*.8){PERF.r=Math.max(base*.8,PERF.r-.1);renderer.setPixelRatio(PERF.r)}else if(fps>tg*.95&&PERF.r<base){PERF.r=Math.min(base,PERF.r+.05);renderer.setPixelRatio(PERF.r)}}
  renderer.render(scene,camera);
}
const PERF={f:0,acc:0,n:0,r:null};

/* ================== SỨC SỐNG CHO TRANG TRẠI ================== */
/* gió: cỏ, lá cây trồng đung đưa (tính trong shader nên gần như không tốn máy) */
const windU={value:0};
function addSway(mat,amp){
  if(!mat||mat.userData.sway)return;mat.userData.sway=1;
  mat.onBeforeCompile=sh=>{sh.uniforms.uWind=windU;
    sh.vertexShader='uniform float uWind;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
  vec3 wp0=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;
#else
  vec3 wp0=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;
#endif
  float hh=max(position.y,0.);
  transformed.x+=sin(uWind*1.7+wp0.x*.6+wp0.z*.4)*hh*${amp.toFixed(3)};
  transformed.z+=cos(uWind*1.3+wp0.z*.5+wp0.x*.2)*hh*${(amp*.6).toFixed(3)};`)};
  mat.customProgramCacheKey=()=>'sway'+amp;mat.needsUpdate=true;
}
[leafMat,leafDark,lightLeaf,stemMat].forEach(m=>addSway(m,.12));
if(window.__grassMat)addSway(window.__grassMat,.22);
const goldMat=new THREE.MeshStandardMaterial({color:0xffd23f,metalness:.85,roughness:.25,emissive:0x8a5a00,emissiveIntensity:.5});

/* hoa dại nhiều màu khắp nơi */
{
  const mk=(petal,center)=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
    g.strokeStyle='#4f8a3a';g.lineWidth=3;g.beginPath();g.moveTo(32,64);g.lineTo(32,30);g.stroke();
    g.fillStyle=petal;for(let i=0;i<6;i++){const a=i*1.047;g.beginPath();g.ellipse(32+Math.cos(a)*9,22+Math.sin(a)*9,7,5,a,0,6.28);g.fill()}
    g.fillStyle=center;g.beginPath();g.arc(32,22,5,0,6.28);g.fill();const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
  const p1=new THREE.PlaneGeometry(.45,.45);p1.translate(0,.22,0);const p2=p1.clone();p2.rotateY(Math.PI/2);const geo=mergeGeometries([p1,p2]);
  const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),sc=new THREE.Vector3();
  [['#ff7fb0','#ffd23f'],['#ffe25a','#e08a1c'],['#ffffff','#ffd23f'],['#a98bff','#fff2a8'],['#ff6a4a','#5a3d26']].forEach(([pc,cc],k)=>{
    const mat=new THREE.MeshStandardMaterial({map:mk(pc,cc),alphaTest:.45,side:THREE.DoubleSide,roughness:.9});addSway(mat,.25);
    const N=[150,190,240][SET.gfx]||190,im=new THREE.InstancedMesh(geo,mat,N);let n=0;
    for(let i=0;i<N*8&&n<N;i++){ // mọc thành từng đám
      const cx=WB.x1-6+Math.random()*(WB.x2-WB.x1+12),cz=WB.z1-6+Math.random()*(WB.z2-WB.z1+12);
      for(let j=0;j<6&&n<N;j++){const x=cx+(Math.random()-.5)*2.2,z=cz+(Math.random()-.5)*2.2;
        if(PLOTS.some(p=>Math.abs(x-p.x)<1.3&&Math.abs(z-p.z)<1.3)||(x>HOUSES[3].x1-.5&&x<HOUSES[3].x2+.5&&z>HOUSES[3].z1-.5&&z<HOUSES[3].z2+3)||onPath(x,z)||dist(x,z,POND.x,POND.z)<POND.r+.4||dist(x,z,LAKE.x,LAKE.z)<LAKE.r+1.2||OTREES.some(([a,b])=>dist(x,z,a,b)<1.2)||(x>BARN.x-3.6&&x<BARN.x+3.6&&z>BARN.z-2.8&&z<BARN.z+3.4)||BOXES.slice(0,4).some(b=>x>b.x1-.6&&x<b.x2+.6&&z>b.z1-.6&&z<b.z2+.6))continue;
        e.set(0,Math.random()*6.28,0);q.setFromEuler(e);const s=.7+Math.random()*.6;sc.set(s,s,s);v.set(x,0,z);m4.compose(v,q,sc);im.setMatrixAt(n++,m4)}}
    im.count=n;im.frustumCulled=false;scene.add(im)});
}
/* cổng chào, dây cờ màu, đèn lồng, cối xay gió */
const lanternMats=[];
if(0){
  const g=new THREE.Group();g.position.set(0,0,WB.z2);scene.add(g);
  for(const s of[-1,1]){mesh(new THREE.BoxGeometry(.35,4,.35),plankDark,s*2,2,0,g);mesh(new THREE.BoxGeometry(.5,.25,.5),plankDark,s*2,4.1,0,g)}
  mesh(new THREE.BoxGeometry(4.9,.3,.4),plankDark,0,3.75,0,g);
  const t=textCanvas(1024,200,(c,W,H)=>{c.fillStyle='#f4e3b5';c.fillRect(0,0,W,H);c.strokeStyle='#6b4a2f';c.lineWidth=16;c.strokeRect(8,8,W-16,H-16);
    c.fillStyle='#4f9a3a';c.font='800 96px "Baloo 2",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('TRANG TRẠI BẠN THÂN',W/2,H/2+6,W-60)});
  const sb=mesh(new THREE.BoxGeometry(4.4,.86,.08),[plankDark,plankDark,plankDark,plankDark,M(0xffffff,{map:t}),M(0xffffff,{map:t})],0,3.2,.0,g);sb.rotation.y=Math.PI;
  for(let i=0;i<6;i++){const a=i/5;const f=mesh(new THREE.SphereGeometry(.12,8,6),M([0xff7fb0,0xffd23f,0xffffff][i%3]),-2+a*4,3.95,-.22,g)}
  shadowAll(g);
}
function bunting(x1,y1,z1,x2,y2,z2,n){
  const cols=[0xe2553d,0xffd23f,0x4f9a3a,0x3b8fd9,0xe86fa6,0xf2a93b];const tri=new THREE.BufferGeometry();
  tri.setAttribute('position',new THREE.Float32BufferAttribute([-.14,0,0,.14,0,0,0,-.3,0],3));tri.computeVertexNormals();
  const line=[];for(let i=0;i<=n;i++){const a=i/n;line.push(new THREE.Vector3(x1+(x2-x1)*a,y1+(y2-y1)*a-Math.sin(a*Math.PI)*.5,z1+(z2-z1)*a))}
  const curve=new THREE.CatmullRomCurve3(line);mesh(new THREE.TubeGeometry(curve,24,.012,4),M(0xf2f2f2),0,0,0);
  const ry=-Math.atan2(z2-z1,x2-x1);
  for(let i=1;i<n;i++){const p=curve.getPoint(i/n);const f=mesh(tri,new THREE.MeshStandardMaterial({color:cols[i%cols.length],side:THREE.DoubleSide,roughness:.8}),p.x,p.y,p.z);f.rotation.y=ry;f.userData.flag=i}
}
bunting(-3.8,2.3,7.1,1.4,2.3,6.8,14);bunting(-2.3,3.4,WB.z2-.5,-6.2,2.3,7.1,12);bunting(2.3,3.4,WB.z2-.5,3,2.3,6.8,12);
{
  const postG=new THREE.CylinderGeometry(.05,.06,2,6);postG.translate(0,1,0);
  for(const[x,z]of[[1.3,11],[-1.3,9],[1.3,5.2],[-9,5.2],[-7.9,.2],[8.2,5.2],[6.5,-2],[6.5,-11],[-13,5.2],[12.6,.5]]){
    mesh(postG,plankDark,x,0,z).castShadow=true;const lm=new THREE.MeshStandardMaterial({color:0xffe2a8,emissive:0xffa040,emissiveIntensity:0,roughness:.5});lanternMats.push(lm);
    mesh(new THREE.BoxGeometry(.22,.3,.22),lm,x,2.05,z);mesh(new THREE.BoxGeometry(.3,.05,.3),plankDark,x,2.23,z)}
}
const windmill=new THREE.Group();
{ windmill.position.set(-33,0,-15);scene.add(windmill);
  mesh(new THREE.CylinderGeometry(1.1,1.8,9,10),M(0xf4ecd8,{roughness:.9}),0,4.5,0,windmill);mesh(new THREE.ConeGeometry(1.5,1.8,10),roofMat,0,9.9,0,windmill);
  mesh(new THREE.BoxGeometry(.8,1.6,.1),plankDark,0,.8,-1.75,windmill).rotation.x=-.08;
  const hub=new THREE.Group();hub.position.set(0,8.6,-1.5);windmill.add(hub);mesh(new THREE.CylinderGeometry(.25,.25,.5,10),plankDark,0,0,0,hub).rotation.x=Math.PI/2;
  for(let i=0;i<4;i++){const b=new THREE.Group();b.rotation.z=i*Math.PI/2;hub.add(b);mesh(new THREE.BoxGeometry(.18,4.2,.08),plankDark,0,2.2,0,b);mesh(new THREE.BoxGeometry(.9,3.2,.04),M(0xf4ecd8,{roughness:1}),.45,2.5,-.05,b)}
  windmill.userData.hub=hub;windmill.rotation.y=-.9;shadowAll(windmill);
}
/* bướm, đom đóm, chim */
const glowTex=textCanvas(64,64,(g)=>{const gr=g.createRadialGradient(32,32,1,32,32,30);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.3,'rgba(255,255,220,.6)');gr.addColorStop(1,'rgba(255,255,200,0)');g.fillStyle=gr;g.fillRect(0,0,64,64)});
const bflies=[];
{const wingG=new THREE.PlaneGeometry(.17,.13);wingG.rotateX(-Math.PI/2);wingG.translate(.085,0,0);
 for(let i=0;i<28;i++){const g=new THREE.Group();const m=new THREE.MeshBasicMaterial({color:[0xffd23f,0xff7fb0,0x8fd0ff,0xffffff,0xf2a93b][i%5],side:THREE.DoubleSide});
  const l=new THREE.Mesh(wingG,m),r=new THREE.Mesh(wingG,m);r.scale.x=-1;g.add(l,r);scene.add(g);
  const p=PLOTS[(i*5)%12];g.userData={l,r,cx:i<12?p.x:WB.x1+Math.random()*(WB.x2-WB.x1),cz:i<12?p.z:WB.z1+Math.random()*(WB.z2-WB.z1),ph:Math.random()*6.28,rad:1.5+Math.random()*3,sp:.25+Math.random()*.35,h:.7+Math.random()*1.2};bflies.push(g)}}
const FF=100,ffPos=new Float32Array(FF*3),ffSeed=[];
for(let i=0;i<FF;i++){ffSeed.push([WB.x1+Math.random()*(WB.x2-WB.x1),WB.z1+Math.random()*(WB.z2-WB.z1),Math.random()*6.28]);ffPos[i*3+1]=1}
const ffGeo=new THREE.BufferGeometry();ffGeo.setAttribute('position',new THREE.BufferAttribute(ffPos,3));
const ffMat=new THREE.PointsMaterial({size:.35,map:glowTex,color:0xdfff7a,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
const fireflies=new THREE.Points(ffGeo,ffMat);fireflies.frustumCulled=false;scene.add(fireflies);
const birds=[];let flockT=8;
{const wg=new THREE.BoxGeometry(.7,.03,.22),bm=M(0x2a2a30);for(let i=0;i<7;i++){const g=new THREE.Group();const l=new THREE.Group(),r=new THREE.Group();g.add(l,r);
  mesh(wg,bm,-.35,0,0,l);mesh(wg,bm,.35,0,0,r);mesh(new THREE.SphereGeometry(.12,8,6),bm,0,0,0,g).scale.set(1,1,2);g.userData={l,r,ox:(i%2?1:-1)*Math.ceil(i/2)*1.6,oz:Math.ceil(i/2)*1.4};g.visible=false;scene.add(g);birds.push(g)}}
let flock=null;
/* mưa & cầu vồng */
const RAIN=[400,700,900][SET.gfx]||700;
const rainMesh=new THREE.InstancedMesh(new THREE.BoxGeometry(.012,.5,.012),new THREE.MeshBasicMaterial({color:0xcfe4ff,transparent:true,opacity:.45,depthWrite:false}),RAIN);
rainMesh.frustumCulled=false;rainMesh.visible=false;scene.add(rainMesh);
const drops=[];for(let i=0;i<RAIN;i++)drops.push([(Math.random()-.5)*36,Math.random()*16,(Math.random()-.5)*36]);
const rainbow=new THREE.Group();
{[0xff4a4a,0xff9a2a,0xffe14a,0x5ad45a,0x4aa8ff,0x5a5aff,0xb04aff].forEach((c,i)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(70-i*1.6,.85,6,64,Math.PI),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0,depthWrite:false,fog:false}));rainbow.add(m)});
 rainbow.position.set(-5,-8,-110);rainbow.visible=false;scene.add(rainbow)}
/* chú chó giữ vườn */
let dog=null;
function makeDog(){
  const g=new THREE.Group();g.userData.dyn=1;const fur=M(0xc8894a,{roughness:.9}),fur2=M(0xf4e3c8,{roughness:.9});
  const body=mesh(new THREE.CapsuleGeometry(.18,.38,4,10),fur,0,.38,0,g);body.rotation.x=Math.PI/2;
  const head=new THREE.Group();head.position.set(0,.6,-.32);g.add(head);mesh(new THREE.SphereGeometry(.17,14,10),fur,0,0,0,head);mesh(new THREE.SphereGeometry(.09,10,8),fur2,0,-.05,-.14,head).scale.set(1,.8,1.1);
  mesh(new THREE.SphereGeometry(.035,8,6),blackMat,0,-.02,-.24,head);for(const s of[-1,1]){mesh(new THREE.SphereGeometry(.03,8,6),blackMat,s*.07,.05,-.14,head);const e=mesh(new THREE.SphereGeometry(.07,8,6),M(0x8a5a2b),s*.13,.07,0,head);e.scale.set(.6,1.4,.9);e.rotation.z=s*.5}
  const legs=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([sx,sz])=>{const p=new THREE.Group();p.position.set(sx*.1,.28,sz*.2);g.add(p);mesh(new THREE.CapsuleGeometry(.04,.14,3,6),fur,0,-.12,0,p);return p});
  const tail=new THREE.Group();tail.position.set(0,.45,.3);g.add(tail);mesh(new THREE.CapsuleGeometry(.03,.18,3,6),fur,0,.1,.03,tail).rotation.x=-.6;
  mesh(new THREE.TorusGeometry(.12,.02,6,14),M(0xd8392b),0,.5,-.24,g).rotation.x=Math.PI/2.3;
  shadowAll(g);scene.add(g);g.userData={legs,tail,head,ph:0};return g;
}
/* chữ nổi bay lên khi có thưởng */
const pops=[];
function popText(x,y,z,text,color='#2a2118',big){const s=textSprite(text,{fg:color,bg:'rgba(255,251,240,.92)',px:big?52:40,h:big?.5:.36,border:color});s.position.set(x,y,z);scene.add(s);pops.push({s,t:0,y})}
function lifeEv(e){
  if(typeof extraEv==='function')extraEv(e);
  if(typeof decoEv==='function')decoEv(e);
  if(typeof mktEv==='function')mktEv(e);
  if(typeof mktFunEv==='function')mktFunEv(e);
  if(typeof w2Ev==='function')w2Ev(e);
  if(typeof kEv==='function')kEv(e);
  if(typeof lEv==='function')lEv(e);
  if(typeof oEv==='function')oEv(e);
  if(typeof pEv==='function')pEv(e);
  if(e.k==='harvest'&&e.n)popText(e.x,1.3,e.z,'+'+e.n+' '+CROPS[e.ty].e);
  if(e.k==='egg')popText(e.x,.9,e.z,'+1 🥚');
  if(e.k==='deliver'&&e.coins)popText(e.x,2.2,e.z,'+'+e.coins+' xu','#a8740a');
  if(e.k==='order')popText(SHIPBOX.x,2.8,SHIPBOX.z,'+'+e.reward+' xu thưởng đơn!','#2f7a1f',1);
  if(e.k==='golden'){popText(e.x,1.8,e.z,'✨ Cây vàng! +'+e.b+' xu','#b8801a',1);burst(e.x,e.z,0xffd23f,26,.8);SFX.win()}
  if(e.k==='goldgrow'){burst(e.x,e.z,0xffd23f,18,.8);toast('✨ Một cây '+CROPS[e.ty].n.toLowerCase()+' vàng vừa chín! Thu hoạch được thưởng lớn!',3500)}
  if(e.k==='spdone'){popText(SHIPBOX.x,3,SHIPBOX.z,'+'+e.r+' xu từ '+e.n,'#2f7a1f',1);banner('Khách đặc biệt rất vui!',2400);SFX.order()}
  if(e.k==='bark'){popText(e.x,1.2,e.z,'Gâu gâu!','#6b4a2f');tone(520,.08,'square',.06,300);tone(480,.1,'square',.06,280,.14)}
  if(e.k==='eat'&&e.id===myId)popText(L.x,2.1,L.z,'+'+e.g+' sức lực','#c06a10');
  if(e.k==='weather'){if(e.w==='rain'){toast('🌧️ Trời mưa rồi! Mưa sẽ tự tưới cây giúp cả đội.',3500)}else if(e.w==='cloud')toast('⛅ Trời nhiều mây',1800);else toast('☀️ Trời nắng đẹp',1800)}
  if(e.k==='special'){toast('🔔 '+e.n+' đặt hàng gấp! Xem khung khách đặc biệt.',4000);SFX.ping();setTimeout(SFX.ping,200)}
  if(e.k==='spfail')toast('⌛ '+e.n+' chờ lâu quá nên đã đi rồi…',3000);
}
/* âm thanh môi trường: chim hót, dế kêu, tiếng mưa */
let ambT=3,rainSrc=null,rainGain=null;
function chirp(v){const a=AC;if(!a)return;const f=2200+Math.random()*1600;for(let i=0;i<2+(Math.random()*3|0);i++)tone(f+Math.random()*400,.07,'sine',.025*v,f*1.4,i*.11)}
function cricket(v){for(let i=0;i<4;i++)tone(4600,.02,'square',.008*v,0,i*.045)}
function rainSound(level){
  const a=AC;if(!a||!sfxGain)return;
  if(!rainSrc&&level>.02){const b=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    rainSrc=a.createBufferSource();rainSrc.buffer=b;rainSrc.loop=true;const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=1400;rainGain=a.createGain();rainGain.gain.value=0;rainSrc.connect(f);f.connect(rainGain);rainGain.connect(sfxGain);rainSrc.start()}
  if(rainGain)rainGain.gain.value=level*.16;
}
/* cập nhật mỗi khung hình */
let rainF=0,cloudF=0,rbF=0,spT2=0;const _m4=new THREE.Matrix4();
function updLife(dt,t){
  windU.value=t;
  const hr=V&&V.s>=1?V.hr:11,df=dayF(hr),wx=V&&V.s>=1?V.wx:'sun';
  rainF+=((wx==='rain'?1:0)-rainF)*Math.min(1,dt*.6);cloudF+=((wx==='cloud'?1:wx==='rain'?1:0)-cloudF)*Math.min(1,dt*.5);rbF+=((V&&V.rb?1:0)-rbF)*Math.min(1,dt*.4);
  // ánh sáng theo thời tiết
  sun.intensity*=1-.65*cloudF;hemi.intensity*=1-.2*rainF;renderer.toneMappingExposure*=1-.18*rainF-.06*cloudF;
  scene.fog.far=SET.far*(1-.5*rainF);scene.fog.near=scene.fog.far*.3;scene.backgroundIntensity*=1-.4*rainF;
  // mưa
  rainMesh.visible=rainF>.03;
  if(rainMesh.visible){rainMesh.material.opacity=.45*rainF;const cx=camera.position.x,cz=camera.position.z;
    for(let i=0;i<RAIN;i++){const d=drops[i];d[1]-=dt*16;if(d[1]<0){d[1]+=16;d[0]=(Math.random()-.5)*36;d[2]=(Math.random()-.5)*36}_m4.makeTranslation(cx+d[0],d[1],cz+d[2]);rainMesh.setMatrixAt(i,_m4)}
    rainMesh.instanceMatrix.needsUpdate=true}
  rainSound(rainF*(V&&V.s>=1?1:0));
  // cầu vồng
  rainbow.visible=rbF>.02&&df>.3;if(rainbow.visible)rainbow.children.forEach(m=>m.material.opacity=.32*rbF);
  // cối xay gió, cờ, đèn lồng
  windmill.userData.hub.rotation.z+=dt*(.5+rainF*.6);
  const night=1-df;for(const m of lanternMats)m.emissiveIntensity=night*2.2;
  // bướm ban ngày
  const bv=df>.5&&rainF<.3;
  for(const b of bflies){b.visible=bv&&!(b.userData.cT>0);if(!b.visible)continue;const u=b.userData,a=t*u.sp+u.ph;
    const x=u.cx+Math.cos(a)*u.rad,z=u.cz+Math.sin(a*1.3)*u.rad,y=u.h+Math.sin(t*2.3+u.ph)*.35;
    b.rotation.y=Math.atan2(-(x-b.position.x),-(z-b.position.z))||0;b.position.set(x,y,z);const f=Math.sin(t*22+u.ph)*1.1;u.l.rotation.z=f;u.r.rotation.z=-f}
  // đom đóm ban đêm
  ffMat.opacity=Math.max(0,night-.3)*1.2*(1-rainF);fireflies.visible=ffMat.opacity>.02;
  if(fireflies.visible){for(let i=0;i<FF;i++){const s=ffSeed[i];ffPos[i*3]=s[0]+Math.sin(t*.4+s[2])*1.5;ffPos[i*3+1]=.6+Math.sin(t*.9+s[2]*2)*.5+.4;ffPos[i*3+2]=s[1]+Math.cos(t*.3+s[2])*1.5}ffGeo.attributes.position.needsUpdate=true}
  // đàn chim bay ngang trời
  flockT-=dt;if(!flock&&flockT<=0&&df>.5&&rainF<.5){const w=Math.random()<.5?-1:1;flock={x:-70*w,z:-40+Math.random()*50,dir:w,y:18+Math.random()*6};flockT=35+Math.random()*30}
  if(flock){flock.x+=flock.dir*dt*9;for(const b of birds){const u=b.userData;b.visible=true;b.position.set(flock.x-flock.dir*u.oz,flock.y+Math.sin(t*2+u.ox)*.3,flock.z+u.ox);b.rotation.y=flock.dir>0?-Math.PI/2:Math.PI/2;const f=Math.sin(t*9+u.ox)*.6;u.l.rotation.z=f;u.r.rotation.z=-f}
    if(Math.abs(flock.x)>75){flock=null;birds.forEach(b=>b.visible=false)}}
  // chó
  const dv=V&&V.dog;
  if(dv){if(!dog)dog=makeDog();dog.visible=true;const ox=dog.position.x,oz=dog.position.z;lerpObj(dog,dv[0],dv[1],isHost?1-Math.exp(-dt*14):1-Math.exp(-dt*10));
    let dy=dv[2]-dog.rotation.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));dog.rotation.y+=dy*Math.min(1,dt*10);
    const u=dog.userData,sp=dv[3];u.ph+=dt*(sp===2?14:sp?8:0);u.legs.forEach((l,i)=>l.rotation.x=sp?Math.sin(u.ph+(i%2?Math.PI:0))*.7:0);u.tail.rotation.z=Math.sin(t*(sp?14:6))*.6;u.head.rotation.x=sp?0:Math.sin(t*1.5)*.1}
  else if(dog)dog.visible=false;
  // chữ nổi
  for(let i=pops.length-1;i>=0;i--){const p=pops[i];p.t+=dt;p.s.position.y=p.y+p.t*.9;p.s.material.opacity=Math.min(1,2.2-p.t*1.4);if(p.t>1.6){disposeSprite(p.s);pops.splice(i,1)}}
  // âm thanh môi trường
  ambT-=dt;if(ambT<=0&&V&&V.s>=1){ambT=2+Math.random()*4;if(rainF<.4){if(df>.6)chirp(df);else if(night>.6)cricket(night)}}
  // khung khách đặc biệt
  spT2-=dt;if(spT2<=0){spT2=.25;const c=$('#spCard'),sp=V&&V.s===1?V.sp:null;
    if(!sp)c.style.display='none';else{c.style.display='';const items=sp.q.map((q,k)=>q?ITE[k]+' '+sp.d[k]+'/'+q:'').filter(Boolean).join('  ');
      c.textContent='';const h=document.createElement('b');h.textContent='🔔 '+sp.n;const s=document.createElement('span');s.textContent=items;const f=document.createElement('span');f.className='spt';f.textContent='⏱ '+Math.floor(sp.t/60)+':'+String(sp.t%60).padStart(2,'0')+' · thưởng '+sp.r+' xu';
      c.append(h,s,f);c.classList.toggle('hurry',sp.t<25)}}
}

/* ================== KHU MỚI: HỒ CÂU CÁ, VƯỜN TRÁI CÂY, ĐỒNG CỎ NUÔI BÒ ================== */
/* ---- hồ lớn: mặt nước, bờ cát, cầu gỗ, lau sậy, lá súng ---- */
const lakeWater=(()=>{
  const sand=M(0xd9c28e,{roughness:1}),shore=mesh(new THREE.CircleGeometry(LAKE.r+1.3,48),sand,LAKE.x,.02,LAKE.z);shore.rotation.x=-Math.PI/2;shore.receiveShadow=true;
  const wm=new THREE.MeshStandardMaterial({color:0x3f8fb0,roughness:.12,metalness:.1,transparent:true,opacity:.86});
  const w=mesh(new THREE.CircleGeometry(LAKE.r,48),wm,LAKE.x,.06,LAKE.z);w.rotation.x=-Math.PI/2;
  const deep=mesh(new THREE.CircleGeometry(LAKE.r*.55,32),M(0x245f7e,{roughness:.2,transparent:true,opacity:.5}),LAKE.x+1,.07,LAKE.z+.5);deep.rotation.x=-Math.PI/2;
  // cầu gỗ chìa ra hồ
  const dk=new THREE.Group();dk.position.set(LAKE.x-LAKE.r+.6,0,LAKE.z+1);scene.add(dk);
  for(let i=0;i<7;i++)mesh(new THREE.BoxGeometry(.5,.08,1.6),woodMat,i*.52,.32,0,dk);
  for(const[x,z]of[[0,-.75],[0,.75],[3.1,-.75],[3.1,.75]])mesh(new THREE.CylinderGeometry(.07,.07,.8,6),woodMat,x,.1,z,dk);
  shadowAll(dk);
  // lau sậy và lá súng
  const stem=M(0x5f8a3a,{roughness:.9}),pad=M(0x4f9a3a,{roughness:.7,side:THREE.DoubleSide}),pink=M(0xff9ec4);
  for(let i=0;i<34;i++){const a=Math.random()*6.28;if(Math.abs(a-Math.PI)<.5)continue;const r=LAKE.r-.2+Math.random()*.6;const h=.9+Math.random()*.7;
    mesh(new THREE.CylinderGeometry(.015,.025,h,4),stem,LAKE.x+Math.cos(a)*r,h/2,LAKE.z+Math.sin(a)*r);if(i%3===0)mesh(new THREE.CapsuleGeometry(.04,.16,3,6),M(0x7a4a2a),LAKE.x+Math.cos(a)*r,h,LAKE.z+Math.sin(a)*r)}
  for(let i=0;i<12;i++){const a=Math.random()*6.28,r=2+Math.random()*(LAKE.r-3);const l=mesh(new THREE.CircleGeometry(.32+Math.random()*.2,12,0,5.6),pad,LAKE.x+Math.cos(a)*r,.08,LAKE.z+Math.sin(a)*r);l.rotation.set(-Math.PI/2,0,Math.random()*6);
    if(i%4===0)mesh(new THREE.ConeGeometry(.1,.14,6),pink,l.position.x,.15,l.position.z)}
  const sign=signBoard('HỒ CÂU CÁ',1.3,LAKE.x-LAKE.r-1.4,1.3,LAKE.z+3.2);sign.rotation.y=Math.PI/2;scene.add(sign);
  return w;
})();
/* ---- vườn cây ăn trái: thân, tán lá, trái treo theo số lượng thật ---- */
const FRUITC=[0xf2b632,0xf28a1c,0xd8392b];
const orchard=OTREES.map(([x,z,ty],i)=>{
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=i*1.3;scene.add(g);
  const bark=M(0x6b4a2f,{roughness:.95}),leaf=M([0x4f8f2f,0x5a9a32,0x3f7f2a][ty],{roughness:.85});
  const tr=mesh(new THREE.CylinderGeometry(.16,.24,2,8),bark,0,1,0,g);
  for(const[a,b,c,r]of[[0,2.6,0,1.25],[.7,2.3,.3,.9],[-.6,2.4,-.4,.95],[.1,3.2,-.2,.85]]){const f=mesh(new THREE.IcosahedronGeometry(r,1),leaf,a,b,c,g);f.scale.y=.85}
  const fm=M(FRUITC[ty],{roughness:.4}),fruits=[];
  for(let k=0;k<4;k++){const an=k*1.57+.4;const f=mesh(ty===0?new THREE.SphereGeometry(.13,10,8):new THREE.SphereGeometry(.12,10,8),fm,Math.cos(an)*1.05,2.05+(k%2)*.35,Math.sin(an)*1.05,g);if(ty===0)f.scale.set(.8,1.2,.8);fruits.push(f)}
  shadowAll(g);return{g,fruits,ty};
});
{const s=signBoard('VƯỜN TRÁI CÂY',1.4,24.5,1.3,9);scene.add(s)}
/* ---- chuồng bò: nhà kho đỏ mái dốc ---- */
{
  const g=new THREE.Group();g.position.set(BARN.x,0,BARN.z);scene.add(g);
  const red=M(0xb5402f,{roughness:.85}),wh=M(0xf2ede2,{roughness:.8}),roofM=M(0x5a4a42,{roughness:.9});
  mesh(new THREE.BoxGeometry(6,3,4.4),red,0,1.5,0,g);
  const roof=new THREE.Shape();roof.moveTo(-3.3,0);roof.lineTo(0,1.9);roof.lineTo(3.3,0);roof.lineTo(-3.3,0);
  const rg=new THREE.ExtrudeGeometry(roof,{depth:4.8,bevelEnabled:false});rg.translate(0,0,-2.4);mesh(rg,roofM,0,3,0,g);
  const gab=new THREE.Shape();gab.moveTo(-3,0);gab.lineTo(0,1.7);gab.lineTo(3,0);gab.lineTo(-3,0);const gg=new THREE.ShapeGeometry(gab);
  for(const s of[-1,1]){const m=mesh(gg,red,0,3,s*2.21,g);if(s<0)m.rotation.y=Math.PI}
  // cửa lớn hướng về phía Đông, có chữ X trắng
  const door=new THREE.Group();door.position.set(3.02,1.15,0);door.rotation.y=Math.PI/2;g.add(door);
  mesh(new THREE.BoxGeometry(2.2,2.3,.06),M(0x8f2f22,{roughness:.9}),0,0,0,door);mesh(new THREE.BoxGeometry(2.3,.14,.08),wh,0,1.12,0,door);mesh(new THREE.BoxGeometry(.14,2.3,.08),wh,-1.1,0,0,door);mesh(new THREE.BoxGeometry(.14,2.3,.08),wh,1.1,0,0,door);
  for(const r of[.81,-.81])mesh(new THREE.BoxGeometry(3,.12,.08),wh,0,0,.02,door).rotation.z=r;
  mesh(new THREE.BoxGeometry(.9,.9,.08),wh,0,0,0,door).position.set(0,3.6,0);
  // máng cỏ khô
  for(let i=0;i<3;i++)mesh(new THREE.BoxGeometry(.9,.6,.6),M(0xe6cf6f,{roughness:1}),4.2,.3+(i===2?.6:0),-1.6+i*.7-(i===2?.35:0),g);
  shadowAll(g);
}
/* ---- bò sữa: lông trắng đốm đen, sừng, mõm hồng ---- */
function makeCow(){
  const g=new THREE.Group();g.userData.dyn=1;const wh=M(0xf4f1ea,{roughness:.9}),bk=M(0x2a2622,{roughness:.9}),pk=M(0xf0a6a6,{roughness:.7}),hn=M(0xe6dcc0);
  const body=mesh(new THREE.CapsuleGeometry(.42,.9,6,12),wh,0,.95,0,g);body.rotation.x=Math.PI/2;
  for(const[x,y,z,r]of[[.3,1.15,.2,.22],[-.28,1.05,-.25,.2],[.05,1.32,.45,.17],[-.3,.85,.4,.16]]){const sp=mesh(new THREE.SphereGeometry(r,10,8),bk,x,y,z,g);sp.scale.set(.5,1,1)}
  const head=new THREE.Group();head.position.set(0,1.2,-.85);g.add(head);
  mesh(new THREE.BoxGeometry(.42,.42,.48),wh,0,0,0,head);mesh(new THREE.BoxGeometry(.44,.24,.2),pk,0,-.12,-.3,head);
  for(const s of[-1,1]){mesh(new THREE.SphereGeometry(.045,8,6),blackMat,s*.13,.08,-.25,head);mesh(new THREE.ConeGeometry(.05,.18,6),hn,s*.15,.28,0,head).rotation.z=-s*.4;
    const e=mesh(new THREE.SphereGeometry(.09,8,6),wh,s*.28,.1,.05,head);e.scale.set(1.4,.6,.8)}
  const legs=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([sx,sz])=>{const p=new THREE.Group();p.position.set(sx*.24,.62,sz*.45);g.add(p);mesh(new THREE.CylinderGeometry(.08,.07,.56,8),wh,0,-.28,0,p);mesh(new THREE.CylinderGeometry(.085,.085,.08,8),bk,0,-.56,0,p);return p});
  mesh(new THREE.SphereGeometry(.15,10,8),pk,0,.55,.25,g);
  const tail=new THREE.Group();tail.position.set(0,1.2,.88);g.add(tail);mesh(new THREE.CylinderGeometry(.02,.02,.6,4),wh,0,-.3,0,tail);mesh(new THREE.SphereGeometry(.06,6,4),bk,0,-.62,0,tail);
  const bell=mesh(new THREE.SphereGeometry(.07,8,6),M(0xf2b632,{metalness:.6,roughness:.3}),0,.85,-.95,g);
  shadowAll(g);g.userData={legs,tail,head,ph:Math.random()*6};return g;
}
const COWS=[];
/* ---- câu cá: quăng cần, chờ phao chìm, click kịp để kéo ---- */
const bobber=new THREE.Group();{mesh(new THREE.SphereGeometry(.09,10,8),M(0xd8392b),0,0,0,bobber);mesh(new THREE.SphereGeometry(.091,10,6,0,6.28,0,1.4),M(0xffffff),0,.005,0,bobber);bobber.visible=false;scene.add(bobber)}
const ripple=mesh(new THREE.RingGeometry(.15,.22,20),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6,depthWrite:false}),0,.09,0);ripple.rotation.x=-Math.PI/2;ripple.visible=false;
const FISH={st:0,T:0,rt:0};
const nearLake=()=>curUp().F&&dist(L.x,L.z,LAKE.x,LAKE.z)<LAKE.r+3.5;
function fishClick(){
  if(toolSel!==5||!nearLake())return false;
  if(!owns(5)){toast('Cần Cần câu (mua ở Cửa hàng → Dụng cụ)',1800);return true}
  if(myDur(5)<=0){toast('Cần câu đã hỏng, ra Cửa hàng sửa',1800);return true}
  if(FISH.st===0){const d=dist(L.x,L.z,LAKE.x,LAKE.z)||1,k=Math.max(0,(d-(LAKE.r-2.2))/d);
    bobber.position.set(L.x+(LAKE.x-L.x)*k,.1,L.z+(LAKE.z-L.z)*k);bobber.visible=true;FISH.st=1;FISH.T=2+Math.random()*4;swingT=.35;
    L.yaw=Math.atan2(-(LAKE.x-L.x),-(LAKE.z-L.z));noise(.25,.08,3000);tone(500,.15,'sine',.04,300,.2);return true}
  if(FISH.st===1){FISH.st=0;bobber.visible=false;toast('Giật sớm quá, cá chưa cắn câu!',1500);return true}
  if(FISH.st===2){FISH.st=0;bobber.visible=false;swingT=.35;sendHost({t:'fish'});noise(.3,.15,2000);return true}
  return true;
}
function updFish(dt,t){
  if(FISH.st&&(!nearLake()||toolSel!==5)){FISH.st=0;bobber.visible=false}
  if(FISH.st===1){FISH.T-=dt;bobber.position.y=.1+Math.sin(t*3)*.02;if(FISH.T<=0){FISH.st=2;FISH.T=1.3;noise(.2,.18,1500);tone(900,.1,'square',.05,600);toast('Cá cắn câu! Click nhanh!',1100)}}
  else if(FISH.st===2){FISH.T-=dt;bobber.position.y=.02+Math.sin(t*30)*.03;if(FISH.T<=0){FISH.st=0;bobber.visible=false;toast('Cá sổng mất rồi…',1400)}}
  if(bobber.visible){FISH.rt=(FISH.rt+dt*.8)%1;ripple.visible=true;ripple.position.x=bobber.position.x;ripple.position.z=bobber.position.z;const s=1+FISH.rt*4;ripple.scale.set(s,s,s);ripple.material.opacity=.6*(1-FISH.rt)}else ripple.visible=false;
}
/* ---- gợi ý khi nhìn vào cây, bò, hồ ---- */
function cliTree(){return OTREES.findIndex(([x,z])=>dist(L.x,L.z,x,z)<2.4)}
function cliCow(){let b=-1,bd=2.3;(V.CW||[]).forEach((c,i)=>{const d=dist(L.x,L.z,c[0],c[1]);if(d<bd){bd=d;b=i}});return b}
function extraLook(){
  const up=curUp();
  if(up.G){const ci=cliCow();if(ci>=0){const c=V.CW[ci];return{t:c[3]?(toolHint(6,'vắt sữa')||'Click: Vắt sữa bò 🥛'):'Bò đang ăn cỏ, chưa có sữa. Lát quay lại nhé'}}}
  if(up.E&&toolSel===10&&cliTree()>=0)return{t:toolHint(10,'tỉa cành')||'Click: Tỉa cành ✂️ (cây ra trái nhanh và nhiều hơn)'};
  if(up.E){const ti=cliTree();if(ti>=0){const n=(V.TR||[])[ti]||0,it=FRUIT0+OTREES[ti][2];return{t:n?'Click: Lắc cây hái '+ITE[it]+' '+ITN[it]+' ('+n+' trái)':'Cây '+ITN[it]+' đang ra trái…'}}}
  if(nearLake()){if(toolSel!==5)return{t:toolHint(5,'câu cá')||'Cầm Cần câu ('+keyOf(5)+') để câu cá'};
    const h=toolHint(5,'câu cá');if(h)return{t:h};
    return{t:FISH.st===0?'Click: Quăng cần câu':FISH.st===1?'Chờ phao chìm rồi click…':'CÁ CẮN CÂU! Click ngay!'}}
  return null;
}
/* ---- sự kiện: hái trái, vắt sữa, câu cá ---- */
function extraEv(e){
  if(e.k==='shake'){popText(e.x,3,e.z,'+'+e.n+' '+ITE[e.i]);const T=orchard[e.ti];if(T)T.shake=.6;if(dist(e.x,e.z,L.x,L.z)<20){noise(.5,.12,2500);SFX.harvest()}}
  if(e.k==='milk'){popText(e.x,1.9,e.z,'+1 🥛');if(dist(e.x,e.z,L.x,L.z)<20)moo()}
  if(e.k==='fish'){const koi=e.i===FISH0+4;popText(e.x,2.2,e.z,'+1 '+ITE[e.i]+(koi?' HIẾM!':''),koi?'#c8860a':'#2a2118',koi);if(e.id===myId){toast('Câu được '+ITN[e.i]+'!'+(koi?' Cá koi vàng bán tới '+PRICE[e.i]+' xu!':''),2200);SFX.harvest()}if(koi)burst(e.x,e.z,0xffe14a,14,1.5)}
}
function moo(){tone(150,.9,'sawtooth',.05,110);tone(152,.9,'triangle',.06,118)}
/* ---- cập nhật mỗi khung hình ---- */
let mooT=8;
function updExtra(dt,t){
  if(!V)return;const up=curUp();
  lakeWater.material.color.setHSL(.55,.45,.35+Math.sin(t*.5)*.02);
  orchard.forEach((T,i)=>{const n=up.E?((V.TR||[])[i]||0):2;T.fruits.forEach((f,k)=>f.visible=k<n);
    if(T.shake>0){T.shake-=dt;T.g.rotation.z=Math.sin(T.shake*40)*.04*T.shake}else T.g.rotation.z=0});
  const CW=V.CW||[];
  while(COWS.length<CW.length){const c=makeCow();scene.add(c);const mk=textSprite('🥛',{bg:'rgba(255,255,255,.92)',px:40,h:.36,pad:8});mk.position.y=2.1;mk.visible=false;c.add(mk);c.userData.mk=mk;COWS.push(c)}
  while(COWS.length>CW.length)scene.remove(COWS.pop());
  const k=isHost?1-Math.exp(-dt*14):1-Math.exp(-dt*8);
  CW.forEach((c,i)=>{const m=COWS[i],ox=m.position.x,oz=m.position.z;lerpObj(m,c[0],c[1],k);let d=c[2]-m.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));m.rotation.y+=d*Math.min(1,dt*5);
    const mv=Math.hypot(m.position.x-ox,m.position.z-oz)/Math.max(dt,.001),u=m.userData;u.ph+=dt*(mv>.1?6:0);
    u.legs.forEach((l,j)=>l.rotation.x=mv>.1?Math.sin(u.ph+(j%2?Math.PI:0))*.4:0);u.tail.rotation.z=Math.sin(t*2+i)*.3;u.head.rotation.x=mv>.1?0:.35+Math.sin(t*.8+i)*.1;
    u.mk.visible=!!c[3];if(c[3])u.mk.position.y=2.1+Math.sin(t*3+i)*.08});
  mooT-=dt;if(mooT<=0){mooT=15+Math.random()*20;if(CW.length&&CW.some(c=>dist(c[0],c[1],L.x,L.z)<18))moo()}
  updFish(dt,t);danceBeat(dt);danceTip(dt);updDeco(dt,t);updMarket(dt,t);updMarketFun(dt,t);updWorld2(dt,t);updK(dt,t);updBugs(dt,t);updNight(dt,t);updTraffic(dt,t);updRide2(dt,t);updPark(dt,t);vehCheck(dt,performance.now()-(L.lastMove||0)<120);updJump(dt);updScenery(dt,t);emoteFP();
  if($('#shopOv').style.display!=='none')pvUpdate(dt,t);
}
/* ---- bản đồ nhỏ: thêm hồ, vườn, chuồng bò ---- */
function miniExtra(sx,sz,W){
  const up=curUp(),sc=W/(WB.x2-WB.x1);
  mc.fillStyle='#e2cf98';mc.beginPath();mc.arc(sx(LAKE.x),sz(LAKE.z),(LAKE.r+1.3)*sc,0,6.28);mc.fill();
  mc.fillStyle='#3a8fb5';mc.beginPath();mc.arc(sx(LAKE.x),sz(LAKE.z),LAKE.r*sc,0,6.28);mc.fill();
  mc.fillStyle='#b5402f';mc.fillRect(sx(BARN.x-3),sz(BARN.z-2.2),6*sc,4.4*sc);
  OTREES.forEach(([x,z,ty])=>{mc.fillStyle='#3f7f2a';mc.beginPath();mc.arc(sx(x),sz(z),1.3*sc,0,6.28);mc.fill();mc.fillStyle='#'+FRUITC[ty].toString(16).padStart(6,'0');mc.beginPath();mc.arc(sx(x),sz(z),.5*sc,0,6.28);mc.fill()});
  mc.fillStyle='#fff';mc.strokeStyle='#111';mc.lineWidth=1;for(const c of V.CW||[]){mc.beginPath();mc.arc(sx(c[0]),sz(c[1]),3.5,0,6.28);mc.fill();mc.stroke()}
}

/* ================== KHUNG XEM TRƯỚC TRONG CỬA HÀNG ================== */
// Mỗi món trong cửa hàng có mô hình 3D xoay được; trang phục thì mặc thử lên chính nhân vật của bạn.
const PV={r:null,sc:null,cam:null,obj:null,key:'',yaw:.7,drag:0,lx:0,hold:0,zoom:1,R:1,H:1,sel:null,cache:new Map(),chibi:null};
function pvInit(){
  if(PV.sc)return true;const c=$('#pvCanvas');if(!c)return false;PV.ctx=c.getContext('2d');
  PV.sc=new THREE.Scene();PV.cam=new THREE.PerspectiveCamera(32,1,.05,400);
  PV.sc.add(new THREE.HemisphereLight(0xfff4dc,0x6f8f55,1.5));const d=new THREE.DirectionalLight(0xfff2dd,2.4);d.position.set(4,7,5);PV.sc.add(d);
  const d2=new THREE.DirectionalLight(0xbfd8ff,.8);d2.position.set(-5,3,-4);PV.sc.add(d2);
  PV.gr=new THREE.Mesh(new THREE.CylinderGeometry(1,1.05,.08,48),M(0x8fc46a,{roughness:1}));PV.gr.position.y=-.04;PV.sc.add(PV.gr);
  c.addEventListener('pointerdown',e=>{PV.drag=1;PV.lx=e.clientX;try{c.setPointerCapture(e.pointerId)}catch(_){}});
  c.addEventListener('pointermove',e=>{if(!PV.drag)return;PV.yaw+=(e.clientX-PV.lx)*.012;PV.lx=e.clientX;PV.hold=2.5});
  const up=()=>PV.drag=0;c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
  c.addEventListener('wheel',e=>{e.preventDefault();PV.zoom=clamp(PV.zoom*(e.deltaY>0?1.1:.9),.55,1.7)},{passive:false});
  return true;
}
function pvBuild(pv){
  const[k,a,b]=pv;
  if(k==='tool'){const m=toolModel(a);if(a===6)m.scale.setScalar(1.3);return m}
  if(k==='seed'){const g=new THREE.Group();const c=cropModel(a,3);c.position.x=-.25;g.add(c);const s=toolModel(100+a);s.scale.setScalar(1.5);s.position.set(.45,0,.2);g.add(s);return g}
  if(k==='cos'){const m=meta[myId]||{};const c=buildChibi({color:m.color||me.color,hair:m.hair||me.hair},b);PV.chibi=c;return c.g}
  if(k==='house'){const S=HSTY.find(s=>s.k===a);return makeHouseModel(S?S.lv:1,S||null)}
  if(k==='house1')return makeHouseModel(1,null);
  if(k==='furn'){const f=FURNG[a];if(!f)return new THREE.Group();const c=f.clone(true);c.visible=true;c.position.set(0,0,0);c.rotation.set(0,0,0);c.traverse(o=>{o.visible=true});return c}
  if(k==='veh'){const m=VEHMODEL[a]();return m}
  if(k==='liv'){return a==='pig'?makePig():a==='sheep'?makeSheep():a==='cow'?makeCow():makeChicken()}
  if(k==='mk'){return MKMODEL[a]?MKMODEL[a]():new THREE.Group()}
  if(k==='deco'){const m=DECOB[a]?DECOB[a]():new THREE.Group();return m}
  if(k==='paint'){const up=curUp(),pt=(V.pt||['','','']).slice();pt[{w:0,r:1,d:2}[a]]=b;return makeHouseModel(houseLv(up),houseStyle(up),pt)}
  if(k==='upg'){const g=new THREE.Group();
    if(a==='cow'){const c1=makeCow(),c2=makeCow();c1.position.x=-.7;c2.position.set(.8,0,.4);c2.rotation.y=.8;g.add(c1,c2)}
    if(a==='dog')g.add(makeDog());
    if(a==='chick'){const c1=makeChicken(),c2=makeChicken();c1.position.x=-.25;c2.position.set(.25,0,.15);c2.rotation.y=1;g.add(c1,c2)}
    if(a==='scare'){const s=scarecrow.clone(true);s.visible=true;s.position.set(0,0,0);g.add(s)}
    if(a==='bigcan'){const c=toolModel(2);c.scale.setScalar(1.7);g.add(c)}
    return g}
  return new THREE.Group();
}
function pvSelect(pv,name,desc){
  PV.sel=pv;$('#pvName').textContent=name||'';$('#pvDesc').textContent=desc||'';
  document.querySelectorAll('#shopList .upg').forEach(d=>d.classList.toggle('pick',d.dataset.pv===JSON.stringify(pv)));
  const isMap=pv&&pv[0]==='zone';$('#pvCanvas').style.display=isMap?'none':'block';$('#pvMap').style.display=isMap?'block':'none';
  $('#pvHint').textContent=isMap?'Vùng vàng là khu đất sẽ mở':pv&&pv[0]==='cos'?'Bạn đang mặc thử · kéo chuột để xoay':'Kéo chuột để xoay · lăn chuột để phóng to';
  if(isMap){pvMap(pv[1]);return}
  if(!pv||!pvInit())return;
  const key=JSON.stringify(pv);if(key===PV.key)return;PV.key=key;PV.chibi=null;
  if(PV.obj)PV.sc.remove(PV.obj);
  let g=PV.cache.get(key);
  if(!g){const o=pvBuild(pv);g=new THREE.Group();g.add(o);
    const box=new THREE.Box3().setFromObject(o),c=box.getCenter(new THREE.Vector3()),s=box.getSize(new THREE.Vector3());
    o.position.x-=c.x;o.position.z-=c.z;o.position.y-=box.min.y;g.userData={R:Math.max(.15,Math.hypot(s.x,s.z)*.5),H:Math.max(.15,s.y),chibi:PV.chibi};
    if(PV.cache.size>40){const f=PV.cache.keys().next().value;PV.cache.delete(f)}PV.cache.set(key,g)}
  PV.chibi=g.userData.chibi;PV.obj=g;PV.sc.add(g);PV.R=g.userData.R;PV.H=g.userData.H;PV.zoom=1;
  PV.gr.scale.set(PV.R*1.25,1,PV.R*1.25);
}
function pvMap(k){
  const c=$('#pvMap'),g=c.getContext('2d');if(!g)return;const W=c.width,H=c.height,pad=10,sc=Math.min((W-pad*2)/(WB.x2-WB.x1),(H-pad*2)/(WB.z2-WB.z1));
  const ox=(W-(WB.x2-WB.x1)*sc)/2,oz=(H-(WB.z2-WB.z1)*sc)/2,sx=x=>ox+(x-WB.x1)*sc,sz=z=>oz+(z-WB.z1)*sc,up=curUp();
  g.clearRect(0,0,W,H);g.fillStyle='#86b35a';g.fillRect(sx(WB.x1),sz(WB.z1),(WB.x2-WB.x1)*sc,(WB.z2-WB.z1)*sc);
  const all=['A',...ZK];
  for(const z of all){const Z=ZONES[z],open=zoneOpen(z,up),me2=z===k;g.fillStyle=me2?'rgba(255,214,60,.75)':open?'rgba(120,190,80,.0)':'rgba(30,30,30,.45)';g.fillRect(sx(Z.x1),sz(Z.z1),(Z.x2-Z.x1)*sc,(Z.z2-Z.z1)*sc);
    g.strokeStyle=me2?'#c8860a':'rgba(42,33,24,.6)';g.lineWidth=me2?4:1.5;g.strokeRect(sx(Z.x1),sz(Z.z1),(Z.x2-Z.x1)*sc,(Z.z2-Z.z1)*sc);
    g.fillStyle=me2?'#2a2118':'#fff';g.font='bold '+(me2?15:12)+'px sans-serif';g.textAlign='center';g.fillText(z==='A'?'Nhà bạn':Z.n,sx((Z.x1+Z.x2)/2),sz((Z.z1+Z.z2)/2)+(z==='A'?0:5))}
  g.fillStyle='#3a8fb5';g.beginPath();g.arc(sx(LAKE.x),sz(LAKE.z),LAKE.r*sc,0,6.28);g.fill();
  g.fillStyle='#3a7f9a';g.beginPath();g.arc(sx(POND.x),sz(POND.z),POND.r*sc,0,6.28);g.fill();
  const HR=houseRect(up);g.fillStyle='#b5543a';g.fillRect(sx(HR.x1),sz(HR.z1),(HR.x2-HR.x1)*sc,(HR.z2-HR.z1)*sc);
  g.fillStyle='#b5402f';g.fillRect(sx(BARN.x-3),sz(BARN.z-2.2),6*sc,4.4*sc);
  for(const[x,z]of OTREES){g.fillStyle='#3f7f2a';g.beginPath();g.arc(sx(x),sz(z),1.3*sc,0,6.28);g.fill()}
  g.fillStyle='rgba(255,255,255,.75)';for(const p of PLOTS){if(p.zone===k||zoneOpen(p.zone,up))g.fillRect(sx(p.x-.9),sz(p.z-.9),1.8*sc,1.8*sc)}
}
// vẽ khung xem trước bằng chính renderer của game (vẽ vào góc rồi chép sang ô xem trước) để máy yếu không phải mở thêm 1 WebGL
const pvTmpC=new THREE.Color();
function pvUpdate(dt,t){
  if(!PV.sc||!PV.obj||!PV.ctx||$('#pvCanvas').style.display==='none')return;
  const c=$('#pvCanvas'),w=c.clientWidth|0,h=c.clientHeight|0;if(!w||!h)return;
  const pr=renderer.getPixelRatio(),dom=renderer.domElement,bw=Math.min(Math.round(w*pr),dom.width),bh=Math.min(Math.round(h*pr),dom.height);if(bw<8||bh<8)return;
  if(c.width!==bw||c.height!==bh){c.width=bw;c.height=bh}
  if(!PV.drag){PV.hold-=dt;if(PV.hold<=0)PV.yaw+=dt*.5}
  PV.obj.rotation.y=PV.yaw;
  if(PV.chibi){const u=PV.chibi;u.pivot.position.y=Math.abs(Math.sin(t*2.2))*.04;u.arms[0].rotation.z=-.15-Math.sin(t*2.2)*.12;u.arms[1].rotation.z=.15+Math.sin(t*2.2)*.12}
  const R=PV.R,H=PV.H,dd=Math.max(R*2.5,H*1.9,.7)*PV.zoom;
  PV.cam.aspect=w/h;PV.cam.updateProjectionMatrix();PV.cam.position.set(0,H*.55+dd*.32,dd);PV.cam.lookAt(0,H*.45,0);
  PV.sc.environment=scene.environment||null;
  try{
    renderer.getClearColor(pvTmpC);const ca=renderer.getClearAlpha();
    renderer.setViewport(0,0,bw/pr,bh/pr);renderer.setScissor(0,0,bw/pr,bh/pr);renderer.setScissorTest(true);renderer.setClearColor(0xf4efe0,1);
    renderer.render(PV.sc,PV.cam);
    PV.ctx.drawImage(dom,0,dom.height-bh,bw,bh,0,0,bw,bh);
    renderer.setScissorTest(false);renderer.setViewport(0,0,dom.width/pr,dom.height/pr);renderer.setClearColor(pvTmpC,ca);
  }catch(e){try{renderer.setScissorTest(false);renderer.setViewport(0,0,renderer.domElement.width/pr,renderer.domElement.height/pr)}catch(_){}}
}

/* ================== NHẢY MÚA: 10 điệu dễ thương và bựa ================== */
const DANCES=[null,{n:'Lắc lư',e:'💃'},{n:'Điệu gà con',e:'🐔'},{n:'Xoay vòng vòng',e:'🌀'},{n:'Người máy',e:'🤖'},{n:'Ếch nhảy',e:'🐸'},
  {n:'Disco chỉ trời',e:'🕺'},{n:'Lắc mông',e:'🍑'},{n:'Vịt bầu lạch bạch',e:'🦆'},{n:'Cưỡi ngựa',e:'🐎'},{n:'Nằm ăn vạ',e:'😭'}];
let myDance=0,danceFP=false,beatT=0,beatN=0;
const dOv=document.createElement('div');dOv.id='danceOv';dOv.className='card';dOv.style.display='none';
dOv.innerHTML='<div class="dh"><b>Nhảy múa</b><span>bấm phím số · đi lại hoặc click để dừng · J để đóng</span></div><div class="dg"></div>';
document.body.appendChild(dOv);
{const st=document.createElement('style');st.textContent=`#danceOv{position:fixed;left:50%;bottom:120px;transform:translateX(-50%);z-index:6;padding:10px 14px;background:rgba(255,251,240,.95);max-width:min(96vw,760px)}
#danceOv .dh{display:flex;gap:10px;align-items:baseline;justify-content:center;margin-bottom:8px}#danceOv .dh span{font-size:12px;opacity:.7}
#danceOv .dg{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}#danceOv button{display:flex;flex-direction:column;align-items:center;padding:6px 4px;font-size:13px;line-height:1.15}
#danceOv button i{font-style:normal;font-size:26px}#danceOv button small{opacity:.6;font-size:11px}#danceOv button.on{background:#9be07a}`;document.head.appendChild(st)}
{const h=document.createElement('div');h.className='dh';h.style.marginTop='10px';h.innerHTML='<b>Biểu cảm</b><span>có động tác kèm theo</span>';dOv.appendChild(h);const eg=document.createElement('div');eg.className='dg';eg.style.gridTemplateColumns='repeat(8,1fr)';dOv.appendChild(eg);
  const EK=['Z','X','C','B','T','Y','U','I'];EMOTES.forEach((em,i)=>{const b=document.createElement('button');b.innerHTML='<i>'+em+'</i><small>phím '+EK[i]+'</small>';b.onclick=()=>{sendHost({t:'emo',e:i});hideDanceMenu();lockMouse()};eg.appendChild(b)})}
DANCES.forEach((D,i)=>{if(!D)return;const b=document.createElement('button');b.innerHTML='<i>'+D.e+'</i>'+D.n+'<small>phím '+(i%10)+'</small>';b.onclick=()=>{startDance(i);lockMouse()};dOv.querySelector('.dg').appendChild(b)});
function showDanceMenu(){if(!V||V.s<1||sleeping())return;dOv.style.display='block';dOv.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('on',i+1===myDance));try{document.exitPointerLock()}catch(e){}}
function hideDanceMenu(){dOv.style.display='none'}
function danceKey(e){
  if(e.code==='KeyF'){if(!e.repeat)toggleVeh();return true}
  if(e.code==='KeyO'){if(!e.repeat)toggleQuest();return true}
  if(e.code==='Space'){e.preventDefault();if(!e.repeat)doJump();return true}
  if(e.code==='KeyJ'){if(!e.repeat){if(dOv.style.display==='none')showDanceMenu();else{hideDanceMenu();lockMouse()}}return true}
  if(dOv.style.display!=='none'){const n=['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9','Digit0'].indexOf(e.code);
    if(n>=0){if(!e.repeat){startDance(n+1);lockMouse()}return true}if(e.key==='Escape'){hideDanceMenu();return true}}
  return false;
}
function startDance(i){
  if(!V||sleeping())return;danceTipDone=true;hideDanceMenu();myDance=i;beatN=0;beatT=0;
  if(SET.view==='fp'){danceFP=true;SET.view='tp';CAM.pitch=.3}
  toast(DANCES[i].e+' '+DANCES[i].n+'! (đi lại hoặc click để dừng)',1800);
}
function stopDance(){if(!myDance)return;myDance=0;if(danceFP){danceFP=false;SET.view='fp';CAM.pitch=.1}}
const NOTES=[523,587,659,784,880,1046];
function danceBeat(dt){
  if(!myDance)return;if(sleeping()){stopDance();return}if(myDance>10)return;
  beatT-=dt;if(beatT>0)return;
  if(myDance===10){beatT=.9;tone(620,.5,'sawtooth',.02,380);return}
  beatT=myDance===4?.3:.22;const n=beatN++;
  if(n%4===0)tone(95,.14,'sine',.09,50);if(n%4===2)noise(.06,.05,5000);
  tone(NOTES[(n*myDance+Math.floor(n/4))%NOTES.length]*(myDance===4?.5:1),.16,myDance===4?'square':'triangle',.025);
}
const sn=Math.sin;
function danceAnim(a,d,t){
  const P=a.pivot,A=a.arms,Lg=a.legs,Hd=a.head;
  if(!d&&emoteAnim(a,t)){if(a.note)a.note.visible=false;a.wasDance=-1;return}
  if(!d&&!a.wasDance)return;
  P.rotation.y=0;P.rotation.z=0;P.position.x=0;P.position.z=0;P.scale.set(1,1,1);if(Hd)Hd.rotation.set(0,0,0);
  for(const x of A){x.rotation.z=0;x.rotation.y=0}for(const x of Lg)x.rotation.z=0;
  if(!d){a.wasDance=0;if(a.note)a.note.visible=false;return}
  if(a.wasDance!==d&&d>10){a.wasDance=d;a.dT0=t;disposeSprite(a.note);a.note=null}
  if(a.wasDance!==d){a.wasDance=d;a.dT0=t;disposeSprite(a.note);a.note=textSprite(d===10?'😭 Hu hu!':DANCES[d].e+' ♪',{bg:'rgba(255,240,250,.92)',border:'#ff7fb0',px:38,h:.34,pad:12});a.note.position.y=2.35;a.g.add(a.note)}
  if(a.note){a.note.visible=true;a.note.position.y=2.35+Math.abs(sn(t*4))*.1}
  const up=(th)=>{A[0].rotation.z=-th;A[1].rotation.z=th},H=Hd||{rotation:new THREE.Euler()};
  A[0].rotation.x=A[1].rotation.x=0;Lg[0].rotation.x=Lg[1].rotation.x=0;
  switch(d){
    case 1:{const w=sn(t*4);P.rotation.z=w*.15;P.position.x=w*.08;P.position.y=Math.abs(sn(t*8))*.05;A[0].rotation.z=-(2.5+sn(t*8)*.35);A[1].rotation.z=2.5-sn(t*8)*.35;H.rotation.z=-w*.2;break}
    case 2:{const f=sn(t*12);up(.9+f*.5);H.rotation.x=sn(t*6)>0?.45:-.1;P.rotation.x=-.18;P.position.y=Math.abs(sn(t*6))*.05;Lg[0].rotation.x=sn(t*6)*.3;Lg[1].rotation.x=-sn(t*6)*.3;P.rotation.y=Math.floor(t/1.5)%2?.6:-.6;break}
    case 3:{const air=Math.abs(sn(t*4.5));P.rotation.y=t*9;up(1.55);P.position.y=air*.28;Lg[0].rotation.z=-.3*air;Lg[1].rotation.z=.3*air;break}
    case 4:{const q=Math.floor(t*3)%4;A[0].rotation.x=[-1.57,0,-1.57,-.8][q];A[1].rotation.x=[0,-1.57,-1.57,-.8][q];H.rotation.y=[.6,-.6,0,.6][q];P.rotation.y=[0,.5,0,-.5][Math.floor(t*1.5)%4];P.position.y=q%2?.03:0;if(q===3)up(.6);break}
    case 5:{const ph=(t*1.4)%1,w=sn(ph*6.283),j=Math.max(0,w),sq=Math.min(0,w);P.position.y=j*.55;P.scale.y=1+sq*.22;P.scale.x=P.scale.z=1-sq*.12;Lg[0].rotation.z=-(.15-sq*.4);Lg[1].rotation.z=.15-sq*.4;up(.6+j*2);H.rotation.x=-j*.3;break}
    case 6:{const q=Math.floor(t*2)%2;A[1].rotation.z=q?2.6:-.3;A[1].rotation.x=q?-.2:-.7;A[0].rotation.z=-.6;A[0].rotation.x=-.4;P.rotation.y=sn(t*4)*.35;P.position.y=Math.abs(sn(t*8))*.06;Lg[0].rotation.x=sn(t*8)*.25;Lg[1].rotation.x=-sn(t*8)*.25;H.rotation.z=q?.2:-.2;break}
    case 7:{P.rotation.x=-.5;P.rotation.y=sn(t*14)*.32;P.position.x=sn(t*14)*.05;A[0].rotation.x=A[1].rotation.x=-.55;H.rotation.x=.45;H.rotation.y=sn(t*2)*.8;Lg[0].rotation.x=.25;Lg[1].rotation.x=.25;break}
    case 8:{P.rotation.z=sn(t*6)*.25;P.rotation.y=sn(t*3)*.5;A[0].rotation.x=A[1].rotation.x=.7;up(.5+sn(t*16)*.25);H.rotation.x=sn(t*12)*.25;Lg[0].rotation.x=sn(t*6)*.4;Lg[1].rotation.x=-sn(t*6)*.4;P.position.y=Math.abs(sn(t*6))*.04;P.scale.y=.92;break}
    case 9:{A[0].rotation.x=A[1].rotation.x=-1.25;A[0].rotation.z=.3;A[1].rotation.z=-.3;P.position.y=Math.abs(sn(t*7))*.14;Lg[0].rotation.x=sn(t*7)*.5;Lg[1].rotation.x=sn(t*7+1.2)*.5;P.position.x=sn(t*1.75)*.25;H.rotation.x=-.15;H.rotation.z=sn(t*7)*.1;break}
    case 11:{const w=sn(t*1.7);Lg[0].rotation.x=Lg[1].rotation.x=-1.45+w*.25;P.position.y=.1;P.position.z=0;P.rotation.x=0;A[0].rotation.x=A[1].rotation.x=-2.6;up(.15);H.rotation.x=-w*.15;break}
    case 12:{Lg[0].rotation.x=Lg[1].rotation.x=-1.45;P.position.y=.08;A[0].rotation.x=A[1].rotation.x=-.45;H.rotation.z=sn(t*.7)*.06;break}
    case 10:{const k=Math.min(1,(t-(a.dT0||t))*3);P.rotation.x=Math.PI/2*k;P.position.y=.3*k;Lg[0].rotation.x=sn(t*16)*.9*k;Lg[1].rotation.x=-sn(t*16)*.9*k;A[0].rotation.z=-(1.3+sn(t*13)*.9);A[1].rotation.z=1.3+sn(t*13+1)*.9;H.rotation.y=sn(t*9)*.5;break}
  }
}
// nút Nhảy luôn hiện trên màn hình + nhắc một lần khi mới vào game
let danceTipT=12,danceTipDone=false;
function danceTip(dt){if(danceTipDone||!V||V.s<1)return;danceTipT-=dt;if(danceTipT<=0){danceTipDone=true;if(!myDance){toast('💃 Mẹo: nhấn J để nhảy múa, Z X C B để biểu cảm, Space để nhảy cao!',4500)}}}
/* ================== ĐỒ TRANG TRÍ, NHẢY CAO, BIỂU CẢM, PHONG CẢNH ================== */
/* ---- mô hình đồ trang trí (dùng chung cho thế giới và khung xem trước) ---- */
const ironM=M(0x2f3a33,{roughness:.5,metalness:.5}),lampGlass=new THREE.MeshStandardMaterial({color:0xfff1c4,emissive:0xffc860,emissiveIntensity:0,roughness:.3});
const lampGlowTex=textCanvas(64,64,(g,W,H)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,220,140,1)');r.addColorStop(.4,'rgba(255,190,90,.45)');r.addColorStop(1,'rgba(255,170,60,0)');g.fillStyle=r;g.fillRect(0,0,64,64)});
const lampGlowMat=new THREE.SpriteMaterial({map:lampGlowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0});
const DECOB={
  lamps(){const g=new THREE.Group();mesh(new THREE.CylinderGeometry(.06,.09,2.6,8),ironM,0,1.3,0,g);mesh(new THREE.CylinderGeometry(.18,.22,.15,8),ironM,0,.07,0,g);
    mesh(new THREE.TorusGeometry(.2,.03,6,10,Math.PI),ironM,.2,2.6,0,g);mesh(new THREE.BoxGeometry(.24,.32,.24),lampGlass,.4,2.42,0,g);mesh(new THREE.ConeGeometry(.22,.18,4),ironM,.4,2.67,0,g).rotation.y=Math.PI/4;
    const s=new THREE.Sprite(lampGlowMat);s.scale.set(1.6,1.6,1);s.position.set(.4,2.42,0);g.add(s);return g},
  bench(){const g=new THREE.Group(),w=M(0xa8743f,{roughness:.8});for(let i=0;i<3;i++)mesh(new THREE.BoxGeometry(2,.06,.13),w,0,.46,-.15+i*.15,g);for(let i=0;i<2;i++)mesh(new THREE.BoxGeometry(2,.13,.05),w,0,.72+i*.2,.3,g).rotation.x=-.12;
    for(const x of[-.85,.85]){mesh(new THREE.BoxGeometry(.06,.46,.5),ironM,x,.23,0,g);mesh(new THREE.BoxGeometry(.06,.55,.06),ironM,x,.75,.3,g);mesh(new THREE.BoxGeometry(.06,.06,.45),ironM,x,.64,-.02,g)}return g},
  swing(){const g=new THREE.Group(),w=M(0x8a5a32,{roughness:.85}),wl=M(0xc98a4a,{roughness:.8}),ch=M(0xb8bec4,{metalness:.6,roughness:.35});
    // khung chữ A hai bên, xà ngang, mái vải sọc
    for(const x of[-1.25,1.25])for(const z of[-.42,.42]){const l=mesh(new THREE.CylinderGeometry(.07,.08,2.65,8),w,x,1.3,z*1.25,g);l.rotation.x=z>0?-.27:.27}
    for(const x of[-1.25,1.25])mesh(new THREE.BoxGeometry(.08,.08,1.5),w,x,.55,0,g);mesh(new THREE.CylinderGeometry(.08,.08,2.75,8),w,0,2.55,0,g).rotation.z=Math.PI/2;
    const rt=textCanvas(256,32,(c,W,H)=>{for(let i=0;i<8;i++){c.fillStyle=i%2?'#ffffff':'#3f9a6a';c.fillRect(i*32,0,32,H)}});
    for(const s of[-1,1]){const r=mesh(new THREE.BoxGeometry(2.9,.05,.95),new THREE.MeshStandardMaterial({map:rt,roughness:.8}),0,2.88,s*.36,g);r.rotation.x=s*.5}
    for(let i=0;i<9;i++)for(const s of[-1,1]){const v=mesh(new THREE.ConeGeometry(.08,.14,4),M(i%2?0xffffff:0x3f9a6a),-1.4+i*.35,2.6,s*.76,g);v.rotation.x=Math.PI}
    // ghế đôi treo bằng xích, có tựa lưng và đệm
    const seat=new THREE.Group();seat.position.y=2.5;g.add(seat);for(const x of[-.85,.85])for(const z of[-.12,.18])mesh(new THREE.CylinderGeometry(.012,.012,1.9,4),ch,x,-.95,z,seat);
    mesh(new THREE.BoxGeometry(1.9,.07,.5),wl,0,-1.92,0,seat);mesh(new THREE.BoxGeometry(1.9,.5,.06),wl,0,-1.64,.24,seat);for(const x of[-.92,.92])mesh(new THREE.BoxGeometry(.06,.3,.5),wl,x,-1.75,0,seat);
    for(const x of[-.42,.42]){mesh(new THREE.BoxGeometry(.8,.07,.42),M(0xd8392b,{roughness:.7}),x,-1.86,0,seat);mesh(new THREE.BoxGeometry(.32,.3,.08),M(0xffd23f,{roughness:.8}),x*1.1,-1.62,.18,seat).rotation.z=.1}
    // góc vườn: đá lót, chậu hoa, đèn lồng nhỏ
    for(let i=0;i<4;i++)mesh(new THREE.CylinderGeometry(.28,.3,.05,8),M(0xd9d4ca),-.75+i*.5,.03,-1.25-(i%2)*.15,g);
    for(const x of[-1.75,1.75]){mesh(new THREE.CylinderGeometry(.24,.18,.36,10),M(0xb5603a),x,.18,-.4,g);for(let k=0;k<5;k++)mesh(new THREE.SphereGeometry(.09,7,5),M([0xff7fb0,0xffd23f,0xffffff,0xe2553d,0xa98bff][k]),x-.12+(k%3)*.12,.42+Math.floor(k/3)*.08,-.4+(k%2)*.1-.05,g)}
    const lt=M(0xffc87a,{emissive:0xffa040,emissiveIntensity:.7});mesh(new THREE.CylinderGeometry(.01,.01,.25,4),ch,1.25,2.35,-.62,g);mesh(new THREE.SphereGeometry(.1,10,8),lt,1.25,2.18,-.62,g);
    g.userData.seat=seat;return g},
  picnic(){const g=new THREE.Group(),w=M(0xb5844a,{roughness:.8});mesh(new THREE.BoxGeometry(1.6,.07,.8),w,0,.75,0,g);for(const z of[-.8,.8])mesh(new THREE.BoxGeometry(1.6,.06,.3),w,0,.45,z,g);
    for(const x of[-.6,.6]){const a=mesh(new THREE.BoxGeometry(.07,.8,1.9),w,x,.38,0,g);a.scale.z=.95}mesh(new THREE.CylinderGeometry(.03,.03,2.4,6),M(0xeeeeee),0,1.2,0,g);
    const um=new THREE.Group();um.position.y=2.35;g.add(um);for(let i=0;i<8;i++){const c=mesh(new THREE.ConeGeometry(1.2,.45,3,1,true,i*Math.PI/4,Math.PI/4),M(i%2?0xffffff:0xe2553d,{side:THREE.DoubleSide,roughness:.7}),0,0,0,um)}return g},
  campfire(){const g=new THREE.Group(),st=M(0x8d8a84,{roughness:.9});for(let i=0;i<9;i++){const a=i/9*6.28;mesh(new THREE.DodecahedronGeometry(.16,0),st,Math.cos(a)*.5,.1,Math.sin(a)*.5,g)}
    const lg=M(0x5a3a22,{roughness:.9});for(let i=0;i<4;i++){const l=mesh(new THREE.CylinderGeometry(.06,.07,.8,6),lg,0,.18,0,g);l.rotation.set(Math.PI/2.6,i*Math.PI/4*2+.4,0)}
    const fl=[];for(const[c,r,h,x,z]of[[0xff8a1c,.22,.7,0,0],[0xffd23f,.14,.5,.08,.05],[0xff5a1c,.16,.55,-.08,-.04]]){const f=mesh(new THREE.ConeGeometry(r,h,7),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.9}),x,.2+h/2,z,g);fl.push(f)}
    for(const[x,z,ry]of[[0,-1.2,0],[1.2,0,Math.PI/2],[-1.2,0,Math.PI/2]]){const s=mesh(new THREE.CylinderGeometry(.18,.18,1,10),lg,x,.18,z,g);s.rotation.set(0,ry,Math.PI/2)}
    g.userData.fl=fl;return g},
  tramp(){const g=new THREE.Group();const fr=mesh(new THREE.TorusGeometry(1,.07,8,28),M(0x3f8fd8,{roughness:.5}),0,.5,0,g);fr.rotation.x=Math.PI/2;const mat=mesh(new THREE.CircleGeometry(.9,28),M(0x222428,{roughness:.9}),0,.49,0,g);mat.rotation.x=-Math.PI/2;
    for(let i=0;i<6;i++){const a=i/6*6.28;mesh(new THREE.CylinderGeometry(.04,.04,.5,6),ironM,Math.cos(a)*.95,.25,Math.sin(a)*.95,g)}for(let i=0;i<16;i++){const a=i/16*6.28;mesh(new THREE.CylinderGeometry(.015,.015,.14,4),M(0xcccccc),Math.cos(a)*.93,.5,Math.sin(a)*.93,g).rotation.z=Math.PI/2}g.userData.mat=mat;return g},
  hive(){const g=new THREE.Group(),w=M(0x8a5a32);mesh(new THREE.BoxGeometry(.9,.5,.7),w,0,.25,0,g);const hm=M(0xd9a441,{roughness:.8});for(let i=0;i<4;i++)mesh(new THREE.TorusGeometry(.32-i*.06,.09,8,16),hm,0,.6+i*.15,0,g).rotation.x=Math.PI/2;
    mesh(new THREE.SphereGeometry(.12,8,6),hm,0,1.18,0,g);mesh(new THREE.CircleGeometry(.07,10),M(0x2a1a0a),0,.62,-.36,g).rotation.y=Math.PI;
    const jars=[];for(let i=0;i<3;i++){const j=new THREE.Group();j.position.set(-.3+i*.3,.5,-.25);g.add(j);mesh(new THREE.CylinderGeometry(.08,.08,.16,10),M(0xf2a81c,{roughness:.2,transparent:true,opacity:.9}),0,.08,0,j);mesh(new THREE.CylinderGeometry(.085,.085,.04,10),M(0xd8392b),0,.18,0,j);jars.push(j)}
    const bees=[];const bm=M(0xffd23f),bk=M(0x2a2a2a);for(let i=0;i<6;i++){const b=new THREE.Group();g.add(b);mesh(new THREE.SphereGeometry(.04,6,4),bm,0,0,0,b).scale.set(1,.8,1.4);mesh(new THREE.BoxGeometry(.085,.02,.02),bk,0,0,0,b);bees.push(b)}
    g.userData={jars,bees};return g},
  fountain(){const g=new THREE.Group(),st=M(0xd8d2c4,{roughness:.7});const rim=mesh(new THREE.TorusGeometry(1.2,.16,8,28),st,0,.42,0,g);rim.rotation.x=Math.PI/2;mesh(new THREE.CylinderGeometry(1.25,1.3,.42,28,1,true),st,0,.21,0,g);
    const w=mesh(new THREE.CircleGeometry(1.15,28),M(0x6ab8d8,{roughness:.1,transparent:true,opacity:.85}),0,.36,0,g);w.rotation.x=-Math.PI/2;mesh(new THREE.CylinderGeometry(.14,.2,1.3,10),st,0,.9,0,g);
    mesh(new THREE.CylinderGeometry(.55,.2,.22,18),st,0,1.55,0,g);mesh(new THREE.SphereGeometry(.12,10,8),st,0,1.75,0,g);
    const N=70,pos=new Float32Array(N*3),geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
    const pts=new THREE.Points(geo,new THREE.PointsMaterial({color:0xcfeeff,size:.09,transparent:true,opacity:.85,depthWrite:false}));pts.frustumCulled=false;g.add(pts);
    g.userData.sp={pos,geo,ph:Array.from({length:N},()=>[Math.random(),Math.random()*6.28,.6+Math.random()*.5])};return g},
  arch(){const g=new THREE.Group(),wm=M(0xf2efe6),lf=M(0x4f8f2f,{roughness:.85});for(const x of[-1.15,1.15]){mesh(new THREE.BoxGeometry(.12,2.3,.12),wm,x,1.15,0,g);for(let y=.4;y<2.3;y+=.35)mesh(new THREE.SphereGeometry(.15,8,6),lf,x+(Math.random()-.5)*.1,y,0,g)}
    const a=mesh(new THREE.TorusGeometry(1.15,.07,6,22,Math.PI),wm,0,2.3,0,g);for(let i=0;i<=14;i++){const t=i/14*Math.PI,x=Math.cos(t)*1.15,y=2.3+Math.sin(t)*1.15;mesh(new THREE.SphereGeometry(.17,8,6),lf,x,y,0,g);mesh(new THREE.SphereGeometry(.08,8,6),M([0xe23a5a,0xff8fb0,0xffffff][i%3],{roughness:.5}),x+.05,y+.05,-.12,g)}return g},
  gnome(){const g=new THREE.Group();mesh(new THREE.ConeGeometry(.22,.45,12),M(0x3f6fb5),0,.32,0,g);mesh(new THREE.SphereGeometry(.13,12,10),skinMat,0,.62,0,g);const b=mesh(new THREE.ConeGeometry(.12,.28,10),M(0xffffff),0,.46,-.07,g);b.rotation.x=Math.PI;
    mesh(new THREE.ConeGeometry(.15,.42,12),M(0xd8392b),0,.88,0,g).rotation.x=.15;mesh(new THREE.SphereGeometry(.04,8,6),M(0xff9e8a),0,.62,-.13,g);for(const x of[-.08,.08])mesh(new THREE.BoxGeometry(.09,.07,.14),M(0x5a3a22),x,.04,-.03,g);return g},
  mailbox(){const g=new THREE.Group();mesh(new THREE.BoxGeometry(.1,1.1,.1),M(0x6b4a2f),0,.55,0,g);const rd=M(0xd8392b,{roughness:.4,metalness:.2});mesh(new THREE.BoxGeometry(.32,.3,.5),rd,0,1.2,0,g);
    const t=mesh(new THREE.CylinderGeometry(.16,.16,.5,14,1,false,0,Math.PI),rd,0,1.35,0,g);t.rotation.set(Math.PI/2,0,Math.PI/2);const f=new THREE.Group();f.position.set(.17,1.2,.1);g.add(f);mesh(new THREE.BoxGeometry(.02,.3,.03),M(0xffd23f),0,.15,0,f);mesh(new THREE.BoxGeometry(.02,.1,.14),M(0xffd23f),0,.28,.07,f);g.userData.flag=f;return g},
  cat(){const g=new THREE.Group(),o=M(0xe89a3c,{roughness:.9}),wh=M(0xfff4e0);const body=mesh(new THREE.CapsuleGeometry(.12,.28,4,8),o,0,.2,0,g);body.rotation.x=Math.PI/2;mesh(new THREE.SphereGeometry(.09,8,6),wh,0,.16,-.12,g).scale.set(1,.8,1.3);
    const head=new THREE.Group();head.position.set(0,.33,-.25);g.add(head);mesh(new THREE.SphereGeometry(.12,12,10),o,0,0,0,head);mesh(new THREE.SphereGeometry(.06,8,6),wh,0,-.03,-.08,head).scale.set(1.2,.8,.8);
    for(const s of[-1,1]){mesh(new THREE.ConeGeometry(.045,.09,4),o,s*.07,.11,0,head);mesh(new THREE.SphereGeometry(.018,6,4),M(0x2f8f3a),s*.05,.02,-.105,head)}mesh(new THREE.SphereGeometry(.015,6,4),M(0xff8fa0),0,-.01,-.125,head);
    for(let i=0;i<3;i++)mesh(new THREE.BoxGeometry(.25,.02,.06),M(0xb86a1c),0,.31,-.1+i*.1,g);
    const legs=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z])=>{const p=new THREE.Group();p.position.set(x*.07,.12,z*.12);g.add(p);mesh(new THREE.CapsuleGeometry(.03,.07,3,5),o,0,-.06,0,p);return p});
    const tail=new THREE.Group();tail.position.set(0,.24,.22);g.add(tail);mesh(new THREE.CapsuleGeometry(.025,.26,3,6),o,0,.13,.04,tail).rotation.x=-.3;g.userData={head,legs,tail,body};return g}
};
/* ---- đặt đồ trang trí vào thế giới ---- */
const DECOW={};
for(const d of DECO){const P=DECOP[d.k];const grp=new THREE.Group();grp.visible=false;scene.add(grp);
  if(d.k==='lamps')for(const[x,z]of P){const l=DECOB.lamps();l.position.set(x,0,z);l.rotation.y=x<0?0:Math.PI;grp.add(l)}
  else{const m=DECOB[d.k]();m.position.set(P[0],0,P[1]);m.rotation.y=P[2]||0;grp.add(m);grp.userData.m=m}
  shadowAll(grp);DECOW[d.k]=grp}
const fireLight2=new THREE.PointLight(0xff9a40,0,9,1.6);fireLight2.position.set(5.3,1.1,11.8);scene.add(fireLight2);
const CAT={x:2,z:4,tx:2,tz:4,yaw:0,st:0,t:3,pet:0};
function catStep(dt,t){
  const m=DECOW.cat.userData.m,u=m.userData;CAT.t-=dt;
  if(CAT.t<=0){const r=Math.random();if(r<.45){CAT.st=1;CAT.tx=clamp(L.x+(Math.random()-.5)*8,-11,7);CAT.tz=clamp(L.z+(Math.random()-.5)*8,0,13);if(Math.random()<.4){CAT.tx=-11+Math.random()*18;CAT.tz=1+Math.random()*12}CAT.t=4+Math.random()*4}else if(r<.75){CAT.st=0;CAT.t=3+Math.random()*4}else{CAT.st=2;CAT.t=8+Math.random()*10}}
  const d=dist(CAT.x,CAT.z,CAT.tx,CAT.tz);
  if(CAT.st===1&&d>.3){const sp=Math.min(1.3*dt,d);CAT.x+=(CAT.tx-CAT.x)/d*sp;CAT.z+=(CAT.tz-CAT.z)/d*sp;CAT.yaw=Math.atan2(-(CAT.tx-CAT.x),-(CAT.tz-CAT.z));const e={x:CAT.x,z:CAT.z};collide(e,.25,curUp());CAT.x=e.x;CAT.z=e.z}
  else if(CAT.st===1)CAT.st=0;
  m.position.set(CAT.x,0,CAT.z);let dy=CAT.yaw-m.rotation.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));m.rotation.y+=dy*Math.min(1,dt*6);
  const walk=CAT.st===1&&d>.3;u.legs.forEach((l,i)=>l.rotation.x=walk?Math.sin(t*12+(i%2?Math.PI:0)+(i>1?1:0))*.5:0);
  u.tail.rotation.z=Math.sin(t*(CAT.st===2?.8:3))*.5;u.head.rotation.x=CAT.st===2?.5:0;m.scale.y=CAT.st===2?.8:1;
  if(CAT.pet>0){CAT.pet-=dt;u.head.rotation.z=Math.sin(t*10)*.2}
}
function updDeco(dt,t){
  const up=curUp(),night=1-dayF(V&&V.s>=1?V.hr:12);
  for(const k in DECOW)DECOW[k].visible=!!up[k];
  if(up.lamps){lampGlass.emissiveIntensity=night*2.2;lampGlowMat.opacity=night*.9}
  if(up.campfire){const u=DECOW.campfire.userData.m.userData;u.fl.forEach((f,i)=>{f.scale.set(1,.8+Math.sin(t*9+i*2)*.15+Math.random()*.15,1);f.rotation.y=t*(i+1)});fireLight2.intensity=(.6+night*3)*(.85+Math.random()*.3)}else fireLight2.intensity=0;
  if(up.swing){const s=DECOW.swing.userData.m.userData.seat,sx=DECOP.swing[0],sz=DECOP.swing[1],on=(V.P||[]).some(p=>(p[0]===myId?myDance:p[15])===11&&dist(p[0]===myId?SWB.x:p[1],p[0]===myId?SWB.z:p[2],sx,sz)<1.8);
    SWB.a=on?Math.sin(t*1.7)*.38:SWB.a*.95;s.rotation.x=SWB.a;
    // người ngồi đu đưa theo ghế (bạn bè cũng thấy)
    if(myDance===11){if(!SWB.on){SWB.on=1;SWB.x=L.x;SWB.z=L.z}L.x=SWB.x;L.z=SWB.z-Math.sin(SWB.a)*1.9;L.y=1.9*(1-Math.cos(SWB.a));L.vy=0}else if(SWB.on){SWB.on=0}
    // bạn bè đang ngồi xích đu: vẽ đúng trên ghế theo nhịp đu của máy mình
    for(const p of V.P||[]){if(p[0]===myId||p[15]!==11)continue;const av=AV[p[0]];if(!av||dist(p[1],p[2],sx,sz)>1.8)continue;const seatX=p[1]<sx?sx-.42:sx+.42;av.g.position.set(seatX,1.9*(1-Math.cos(SWB.a)),sz-.05-Math.sin(SWB.a)*1.9)}}
  if(up.hive){const u=DECOW.hive.userData.m.userData;u.jars.forEach((j,i)=>j.visible=i<(V.hv||0));u.bees.forEach((b,i)=>{const a=t*(1.5+i*.3)+i*1.1;b.position.set(Math.cos(a)*(.5+.2*Math.sin(t+i)),.9+Math.sin(t*3+i)*.25,Math.sin(a)*(.5+.2*Math.cos(t*1.3+i)));b.rotation.y=-a})}
  if(up.fountain){const sp=DECOW.fountain.userData.m.userData.sp;sp.ph.forEach((q,i)=>{q[0]+=dt*.9;if(q[0]>1)q[0]-=1;const T=q[0],r=T*q[2];sp.pos[i*3]=Math.cos(q[1])*r;sp.pos[i*3+1]=1.8+T*1.4-T*T*2.9;sp.pos[i*3+2]=Math.sin(q[1])*r});sp.geo.attributes.position.needsUpdate=true}
  if(up.mailbox){DECOW.mailbox.userData.m.userData.flag.rotation.z=mailFlag>0?0:-Math.PI/2;mailFlag=Math.max(0,mailFlag-dt)}
  if(up.tramp){const mt=DECOW.tramp.userData.m.userData.mat;mt.position.y=.49-trampSag;trampSag*=.85}
  if(up.cat)catStep(dt,t);
}
let mailFlag=0,trampSag=0;const SWB={a:0,on:0,x:0,z:0};
/* ---- ngồi: ghế, xích đu, bàn picnic, lửa trại (phím E) ---- */
function seatTaken(s){return (V&&V.P||[]).some(p=>p[0]!==myId&&(p[15]===11||p[15]===12)&&dist(p[1],p[2],s[0],s[1])<.45)}
function nearSit(){if(L.fl>0)return null;const up=curUp();let best=null,bd=2.2,full=null;for(const k in SITS){if(!up[k]&&k!=='sakura')continue;for(const s of SITS[k]){const d=dist(L.x,L.z,s[0],s[1]);if(d>=bd)continue;if(seatTaken(s)){if(d<1.7)full={k,full:1};continue}bd=d;best={k,s}}}return best||full}
function decoE(){
  if(myDance)return false;const n=nearSit();if(!n)return false;if(n.full){toast('Chỗ này hết chỗ ngồi rồi, đợi bạn đứng dậy nhé!',1600);return true}
  const D=DECO.find(d=>d.k===n.k);L.x=n.s[0];L.z=n.s[1];L.yaw=n.s[2];CAM.yaw=L.yaw;myDance=D?D.sit:12;
  if(SET.view==='fp'){danceFP=true;SET.view='tp';CAM.pitch=.3}
  toast((n.k==='swing'?'Đu đưa thôi! ':'Ngồi nghỉ chút… ')+'Sức lực hồi nhanh gấp 5. Đi lại để đứng dậy.',2200);return true;
}
/* ---- nhảy cao (Space) và bạt nhún ---- */
L.y=0;L.vy=0;let flipT=0,airT=0;
function doJump(){if(sleeping())return;if(myDance)stopDance();if(L.y<.02){L.vy=5.2;SFX.swing();airT=0}}
function updJump(dt){
  if(RIDE.on||FRIDE.on||RIDE2.on||BUMP.on||myDance===11||PAS.d)return;
  const up=curUp();airT+=dt;
  if(inBox(L.x,L.z,BOUNCE)&&bounceOk()&&L.y<.7&&L.vy<=0&&!sleeping()){L.y=Math.max(L.y,.6);L.vy=7.5+Math.random()*2;if(Math.random()<.35)flipT=1.15;tone(220,.2,'sine',.07,420);if(Math.random()<.2)toast('Nhà phao êm quá! 🏰',900)}
  if(up.tramp&&L.y<.6&&dist(L.x,L.z,6.3,2.8)<.95&&L.vy<=0&&!sleeping()){L.y=Math.max(L.y,.5);L.vy=10.5;flipT=1.15;trampSag=.25;tone(180,.25,'sine',.09,520);noise(.1,.08,900);if(Math.random()<.3)toast('Wheee! 🤸',900)}
  if(L.y>0||L.vy>0){L.vy-=16*dt;L.y+=L.vy*dt;const floor=inBox(L.x,L.z,BOUNCE)&&bounceOk()?.6:up.tramp&&dist(L.x,L.z,6.3,2.8)<.95?.5:0;if(L.y<=floor){L.y=floor;if(floor===0)L.vy=0;else L.vy=Math.min(L.vy,0)}}
  flipT=Math.max(0,flipT-dt);
}
/* ---- biểu cảm: hiện trên đầu cả nhân vật của mình, kèm động tác ---- */
function ownBubble(a,now){
  const bb=bubbles[myId];
  if(bb&&now-bb.t<4500){if(a.bubT!==bb.t){disposeSprite(a.bub);a.bub=textSprite(bb.m.length>40?bb.m.slice(0,39)+'…':bb.m,{px:bb.big?64:38,h:bb.big?.5:.3});a.bub.position.y=bb.big?2.65:2.45;a.g.add(a.bub);a.bubT=bb.t}
    if(bb.big&&a.bub)a.bub.position.y=2.65+Math.sin(now/180)*.06}
  else if(a.bub){disposeSprite(a.bub);a.bub=null;a.bubT=0}
}
let lastEmoFP=0;
function emoteFP(){const bb=bubbles[myId];if(bb&&bb.big&&bb.t!==lastEmoFP&&SET.view==='fp'){lastEmoFP=bb.t;toast(bb.m,1200)}}
function emoteAnim(a,t){
  const bb=bubbles[a.id];if(!bb||!bb.big)return false;const age=(performance.now()-bb.t)/1000;if(age>1.8)return false;
  const e=EMOTES.indexOf(bb.m);if(e<0)return false;
  const P=a.pivot,A=a.arms,Lg=a.legs,H=a.head,up=th=>{A[0].rotation.z=-th;A[1].rotation.z=th};a.wasEmo=1;
  P.rotation.set(0,0,0);P.position.set(0,0,0);P.scale.set(1,1,1);H.rotation.set(0,0,0);for(const x of A)x.rotation.set(0,0,0);for(const x of Lg)x.rotation.set(0,0,0);
  switch(e){
    case 0:A[1].rotation.x=-2.7;A[1].rotation.z=.2;H.rotation.z=-.15;P.position.y=Math.abs(Math.sin(t*6))*.04;break;                 // 👍
    case 1:P.rotation.z=Math.sin(t*28)*.07;H.rotation.x=-.35+Math.sin(t*20)*.1;A[0].rotation.x=A[1].rotation.x=-.5;up(.4);P.rotation.x=.12;break; // 😂
    case 2:up(2.75);A[0].rotation.x=A[1].rotation.x=-.25;P.position.y=Math.abs(Math.sin(t*5))*.05;H.rotation.z=Math.sin(t*3)*.15;break;           // ❤️
    case 3:up(2.4+Math.sin(t*14)*.5);P.position.y=Math.abs(Math.sin(t*7))*.12;break;                                                 // 🆘
    case 4:up(2.8);P.position.y=Math.max(0,Math.sin(age*Math.PI*2.2))*.45;Lg[0].rotation.z=-.3;Lg[1].rotation.z=.3;break;          // 🎉
    case 5:A[0].rotation.x=A[1].rotation.x=.3;up(.35);Lg[age*8%2<1?0:1].rotation.x=-.8;P.rotation.x=-.12;P.position.x=Math.sin(t*40)*.02;H.rotation.x=.2;break; // 😡
    case 6:A[0].rotation.x=A[1].rotation.x=-2.3;A[0].rotation.z=.55;A[1].rotation.z=-.55;H.rotation.x=.35;H.rotation.y=Math.sin(t*12)*.25;P.rotation.x=-.15;break; // 😭
    case 7:P.rotation.z=Math.sin(t*9)*.3;H.rotation.z=-Math.sin(t*9)*.4;up(1.2+Math.sin(t*18)*.9);Lg[0].rotation.x=Math.sin(t*18)*.6;Lg[1].rotation.x=-Math.sin(t*18)*.6;break; // 🤡
  }
  return true;
}
/* ---- phong cảnh: núi xa, mây trôi, khinh khí cầu, vịt dưới ao, thỏ, đá và nấm ---- */
{
  const mts=new THREE.Group();scene.add(mts);
  for(let i=0;i<34;i++){const a=i/34*6.283+Math.random()*.08,r=255+Math.random()*45,h=55+Math.random()*65,col=new THREE.Color().setHSL(.36+Math.random()*.08,.22,.42+Math.random()*.08);
    const m=new THREE.Mesh(new THREE.ConeGeometry(40+Math.random()*30,h,7),new THREE.MeshStandardMaterial({color:col,roughness:1,flatShading:true,fog:false}));m.position.set(5+Math.cos(a)*r,h/2-3,78+Math.sin(a)*r);m.rotation.y=Math.random()*6;mts.add(m);
    if(h>95){const c=new THREE.Mesh(new THREE.ConeGeometry(11,18,7),new THREE.MeshStandardMaterial({color:0xf4f7fa,roughness:.8,flatShading:true,fog:false}));c.position.set(m.position.x,h-3-9+.5,m.position.z);c.rotation.y=m.rotation.y;c.scale.setScalar(1);mts.add(c)}}
  mts.userData.tint=1;window.__mts=mts;
}
const clouds=[];{const cm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,emissive:0xffffff,emissiveIntensity:.25,fog:false,transparent:true,opacity:.95});
  for(let i=0;i<20;i++){const g=new THREE.Group();for(let j=0;j<5;j++){const s=mesh(new THREE.SphereGeometry(2.5+Math.random()*2,10,8),cm,j*2.8-5.6,Math.random()*1.2,(Math.random()-.5)*2,g);s.scale.y=.6}
    g.position.set(-300+Math.random()*600,55+Math.random()*20,-150+Math.random()*420);g.userData.v=1+Math.random()*1.6;scene.add(g);clouds.push(g)}}
const balloon=new THREE.Group();{const cols=[0xe2553d,0xffd23f,0x3f8fd8,0x6fbf4a];for(let i=0;i<8;i++){const s=mesh(new THREE.SphereGeometry(3,8,12,i*Math.PI/4,Math.PI/4),M(cols[i%4],{roughness:.6,side:THREE.DoubleSide}),0,4,0,balloon);s.scale.y=1.2}
  mesh(new THREE.BoxGeometry(1.2,.9,1.2),M(0x8a5a32),0,-.4,0,balloon);for(const[x,z]of[[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]])mesh(new THREE.CylinderGeometry(.02,.02,1.9,4),M(0x444444),x,.9,z,balloon);balloon.position.set(-80,34,-40);scene.add(balloon)}
const ducks=[];{for(let i=0;i<3;i++){const g=new THREE.Group();mesh(new THREE.SphereGeometry(.2,10,8),M(0xffffff,{roughness:.6}),0,.12,0,g).scale.set(1,.75,1.4);const h=mesh(new THREE.SphereGeometry(.11,8,6),M(i?0xffffff:0x2f7a3a),0,.32,-.18,g);
  const b=mesh(new THREE.ConeGeometry(.04,.12,6),M(0xf2a81c),0,.3,-.3,g);b.rotation.x=-Math.PI/2;g.userData.ph=i*2.1;scene.add(g);ducks.push(g)}}
const rabbits=[];{for(let i=0;i<5;i++){const g=new THREE.Group(),f=M(i%2?0xf2efe8:0xb8a080,{roughness:.9});mesh(new THREE.SphereGeometry(.16,10,8),f,0,.16,0,g).scale.set(1,.9,1.3);mesh(new THREE.SphereGeometry(.11,10,8),f,0,.3,-.16,g);
  for(const s of[-1,1]){const e=mesh(new THREE.CapsuleGeometry(.03,.16,3,6),f,s*.045,.47,-.14,g);e.rotation.z=s*.15}mesh(new THREE.SphereGeometry(.06,6,4),M(0xffffff),0,.2,.2,g);
  const a=Math.random()*6.28;g.position.set(WB.x1+Math.random()*(WB.x2-WB.x1),0,WB.z1+Math.random()*(WB.z2-WB.z1));g.userData={hop:0,t:Math.random()*3,dir:a};scene.add(g);rabbits.push(g)}}
{ // đá và nấm rải rác
  const rk=new THREE.DodecahedronGeometry(.3,0),rm=M(0x9a978f,{roughness:.95,flatShading:true}),N=60,im=new THREE.InstancedMesh(rk,rm,N),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),sc=new THREE.Vector3();
  const ok=(x,z)=>!(PLOTS.some(p=>Math.abs(x-p.x)<1.4&&Math.abs(z-p.z)<1.4)||onPath(x,z)||dist(x,z,LAKE.x,LAKE.z)<LAKE.r+1.5||dist(x,z,POND.x,POND.z)<POND.r+1||(x>-13&&x<0&&z>-11&&z<1)||(x>-13&&x<8&&z>7&&z<14.5)||(x>PEN.x1-1&&x<PEN.x2+1&&z>PEN.z1-1&&z<PEN.z2+1));
  let n=0;for(let i=0;i<500&&n<N;i++){const x=WB.x1+Math.random()*(WB.x2-WB.x1),z=WB.z1+Math.random()*(WB.z2-WB.z1);if(!ok(x,z))continue;e.set(Math.random()*3,Math.random()*3,0);q.setFromEuler(e);const s=.5+Math.random()*1.3;sc.set(s,s*.7,s);v.set(x,.05,z);m4.compose(v,q,sc);im.setMatrixAt(n++,m4)}
  im.count=n;im.castShadow=true;im.receiveShadow=true;scene.add(im);
  const cap=M(0xd8392b,{roughness:.6}),stem=M(0xf4ecd8),dot=M(0xffffff);for(let i=0,k=0;i<300&&k<24;i++){const x=WB.x1+Math.random()*(WB.x2-WB.x1),z=WB.z1+Math.random()*(WB.z2-WB.z1);if(!ok(x,z))continue;k++;
    const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);for(let j=0;j<1+(k%3);j++){const ox=(Math.random()-.5)*.4,oz=(Math.random()-.5)*.4,s=.6+Math.random()*.6;mesh(new THREE.CylinderGeometry(.04*s,.05*s,.18*s,6),stem,ox,.09*s,oz,g);const c=mesh(new THREE.SphereGeometry(.12*s,10,6,0,6.28,0,Math.PI/2),cap,ox,.17*s,oz,g);mesh(new THREE.SphereGeometry(.02*s,4,3),dot,ox+.05*s,.25*s,oz,g)}}
}
function updScenery(dt,t){
  for(const c of clouds){c.position.x+=c.userData.v*dt;if(c.position.x>300)c.position.x=-300}
  balloon.position.x+=dt*1.6;balloon.position.y=34+Math.sin(t*.25)*3;balloon.position.z=-40+Math.sin(t*.05)*30;if(balloon.position.x>140)balloon.position.x=-140;
  // vịt bơi lang thang tự nhiên: chọn điểm ngẫu nhiên trong ao, quay đầu từ từ rồi bơi tới, thỉnh thoảng dừng lại rỉa lông
  ducks.forEach((d,i)=>{const u=d.userData;if(u.x===undefined){const a=i*2.1;u.x=POND.x+Math.cos(a)*1.3;u.z=POND.z+Math.sin(a)*1.3;u.yaw=Math.random()*6;u.tx=u.x;u.tz=u.z;u.w=Math.random()*2}
    const dd=dist(u.x,u.z,u.tx,u.tz);if(dd<.2&&u.w<=0){u.w=1+Math.random()*4;const a=Math.random()*6.28,r=Math.sqrt(Math.random())*(POND.r-1);u.tx=POND.x+Math.cos(a)*r;u.tz=POND.z+Math.sin(a)*r}
    if(u.w>0){u.w-=dt;u.yaw+=Math.sin(t*.7+i)*dt*.3}else{const want=Math.atan2(-(u.tx-u.x),-(u.tz-u.z));let df=want-u.yaw;df=Math.atan2(Math.sin(df),Math.cos(df));u.yaw+=clamp(df,-dt*1.8,dt*1.8);const sp=.4*Math.max(0,Math.cos(df));u.x-=Math.sin(u.yaw)*sp*dt;u.z-=Math.cos(u.yaw)*sp*dt}
    for(const o of ducks){if(o===d)continue;const v=o.userData;if(v.x===undefined)continue;const ox=u.x-v.x,oz=u.z-v.z,od=Math.hypot(ox,oz);if(od<.55&&od>0){u.x+=ox/od*(.55-od)*.5;u.z+=oz/od*(.55-od)*.5}}
    const rx=u.x-POND.x,rz=u.z-POND.z,rr=Math.hypot(rx,rz),lim=POND.r-.75;if(rr>lim){u.x=POND.x+rx/rr*lim;u.z=POND.z+rz/rr*lim;u.w=0;u.tx=POND.x;u.tz=POND.z}
    d.position.set(u.x,.02+Math.sin(t*3+i)*.012,u.z);d.rotation.y=u.yaw;d.rotation.z=u.w>0?Math.sin(t*6+i)*.06:0});
  rabbits.forEach(r=>{const u=r.userData;u.t-=dt;if(u.t<=0&&u.hop<=0){u.hop=.45;u.dir+=(Math.random()-.5)*1.6;u.t=1+Math.random()*3}
    if(u.hop>0){u.hop-=dt;const nx=r.position.x-Math.sin(u.dir)*dt*2.4,nz=r.position.z-Math.cos(u.dir)*dt*2.4;if(nx>WB.x1+1&&nx<WB.x2-1&&nz>WB.z1+1&&nz<WB.z2-1&&!PLOTS.some(p=>Math.abs(nx-p.x)<1&&Math.abs(nz-p.z)<1)){r.position.x=nx;r.position.z=nz}else u.dir+=Math.PI;r.position.y=Math.sin(Math.max(0,u.hop)/.45*Math.PI)*.25;r.rotation.y=u.dir}else r.position.y=0});
}
/* ---- click vào mèo để vuốt ve ---- */
function decoClick(){const up=curUp();if(up.cat&&dist(L.x,L.z,CAT.x,CAT.z)<1.6){CAT.pet=1.2;CAT.st=0;CAT.t=3;popText(CAT.x,.9,CAT.z,'❤️');tone(700,.25,'triangle',.05,1100);tone(1000,.2,'sine',.04,700,.2);return true}return false}
function decoLook(){
  const up=curUp(),n=nearSit();
  if(n&&n.full&&!myDance)return{t:'Hết chỗ ngồi'};
  if(n&&!myDance)return{t:'E: '+({bench:'Ngồi ghế nghỉ',swing:'Ngồi xích đu',picnic:'Ngồi bàn picnic',campfire:'Ngồi sưởi lửa trại',sakura:'Ngồi hóng mát dưới gốc hoa anh đào'})[n.k]+' (hồi sức nhanh)'};
  if(up.hive&&dist(L.x,L.z,-11.2,9)<1.9)return{t:V.hv?'Click: Lấy mật ong 🍯 ('+V.hv+' hũ)':'Ong đang làm mật… 🐝'};
  if(up.cat&&dist(L.x,L.z,CAT.x,CAT.z)<1.6)return{t:'Click: Vuốt ve mèo 🐱'};
  if(up.tramp&&dist(L.x,L.z,6.3,2.8)<2.2)return{t:'Bước lên bạt nhún để bật tung! (Space: nhảy)'};
  return null;
}
function decoEv(e){
  if(e.k==='honey'){popText(e.x,1.6,e.z,'+'+e.n+' 🍯');SFX.harvest()}
  if(e.k==='mail'){mailFlag=6;toast('📬 '+e.m,3500);addLog('Hộp thư','#d8392b',e.m);SFX.deliver()}
}
/* ---- phương tiện: xe đạp, xe máy, máy cày ---- */
const VEHMODEL=[null,
  ()=>{const g=new THREE.Group(),fr=M(0x2f8fd8,{roughness:.4,metalness:.3}),tire=M(0x1e1e1e,{roughness:.9}),wh=[];
    for(const z of[-.55,.55]){const w=new THREE.Group();w.position.set(0,.36,z);g.add(w);const t=mesh(new THREE.TorusGeometry(.33,.04,6,18),tire,0,0,0,w);t.rotation.y=Math.PI/2;for(let i=0;i<4;i++){const sp=mesh(new THREE.CylinderGeometry(.008,.008,.64,3),M(0xcccccc),0,0,0,w);sp.rotation.x=i*Math.PI/4}wh.push(w)}
    const bar=(a,b)=>{const v=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)),m=mesh(new THREE.CylinderGeometry(.025,.025,v.length(),6),fr,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,g);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize());return m};
    bar([0,.36,.55],[0,.72,.05]);bar([0,.36,.55],[0,.4,0]);bar([0,.4,0],[0,.72,.05]);bar([0,.72,.05],[0,.8,-.42]);bar([0,.4,0],[0,.82,-.42]);bar([0,.82,-.42],[0,.36,-.55]);
    mesh(new THREE.BoxGeometry(.14,.05,.26),M(0x2a2a2a),0,.76,.08,g);mesh(new THREE.CylinderGeometry(.02,.02,.5,6),M(0x2a2a2a),0,.9,-.45,g).rotation.z=Math.PI/2;mesh(new THREE.BoxGeometry(.24,.12,.18),M(0xc8a060),0,.86,-.62,g);
    g.userData={wh,seat:.78};return g},
  ()=>{const g=new THREE.Group(),bd=M(0xd8392b,{roughness:.35,metalness:.3}),tire=M(0x1e1e1e,{roughness:.9}),wh=[];
    for(const z of[-.6,.6]){const w=new THREE.Group();w.position.set(0,.3,z);g.add(w);const t=mesh(new THREE.TorusGeometry(.26,.08,8,18),tire,0,0,0,w);t.rotation.y=Math.PI/2;mesh(new THREE.CylinderGeometry(.16,.16,.1,12),M(0xbbbbbb,{metalness:.6}),0,0,0,w).rotation.z=Math.PI/2;wh.push(w)}
    mesh(new THREE.BoxGeometry(.36,.3,.9),bd,0,.55,.15,g);mesh(new THREE.BoxGeometry(.3,.12,.55),M(0x2a2a2a),0,.76,.25,g);const fr=mesh(new THREE.BoxGeometry(.32,.55,.16),bd,0,.65,-.42,g);fr.rotation.x=.25;
    mesh(new THREE.BoxGeometry(.3,.12,.3),bd,0,.35,-.05,g);mesh(new THREE.CylinderGeometry(.025,.025,.6,6),M(0x2a2a2a),0,1.02,-.5,g).rotation.z=Math.PI/2;
    mesh(new THREE.SphereGeometry(.08,10,8),new THREE.MeshStandardMaterial({color:0xfffbe0,emissive:0xfff0b0,emissiveIntensity:.8}),0,.86,-.58,g);mesh(new THREE.BoxGeometry(.32,.06,.4),M(0x555555),0,.62,.75,g);
    g.userData={wh,seat:.82};return g},
  ()=>{const g=new THREE.Group(),red=M(0xc8302a,{roughness:.45,metalness:.2}),bl=M(0x1e1e1e,{roughness:.9}),wh=[];
    mesh(new THREE.BoxGeometry(.7,.5,1.2),red,0,.7,-.35,g);mesh(new THREE.BoxGeometry(.1,.3,.1),ironM,.2,1.05,-.75,g);mesh(new THREE.BoxGeometry(.5,.12,.4),M(0x2a2a2a),0,.98,.25,g);
    for(const s of[-1,1]){const w=new THREE.Group();w.position.set(s*.5,.5,.3);g.add(w);mesh(new THREE.CylinderGeometry(.5,.5,.3,16),bl,0,0,0,w).rotation.z=Math.PI/2;mesh(new THREE.CylinderGeometry(.24,.24,.32,12),M(0xffd23f),0,0,0,w).rotation.z=Math.PI/2;wh.push(w);
      const f=new THREE.Group();f.position.set(s*.42,.28,-.75);g.add(f);mesh(new THREE.CylinderGeometry(.28,.28,.2,14),bl,0,0,0,f).rotation.z=Math.PI/2;wh.push(f)}
    mesh(new THREE.CylinderGeometry(.03,.03,.4,6),M(0x2a2a2a),0,1.15,-.2,g).rotation.x=.4;const tr=mesh(new THREE.BoxGeometry(1.1,.45,.9),M(0x8a5a32,{roughness:.9}),0,.6,1.05,g);mesh(new THREE.BoxGeometry(1.15,.08,.95),M(0x6b4a2f),0,.36,1.05,g);
    g.userData={wh,seat:1.02};return g}];
/* ================== CHỢ LÀNG, TRẠI HEO & CỪU, KHU SAU NHÀ ================== */
const MP=(m,o)=>M(m,o);
/* ---- con vật mới ---- */
function makePig(){
  const g=new THREE.Group();g.userData.dyn=1;const pk=M(0xf4a6b0,{roughness:.75}),dk=M(0xd97a8a,{roughness:.7});
  const b=mesh(new THREE.CapsuleGeometry(.3,.5,6,12),pk,0,.45,0,g);b.rotation.x=Math.PI/2;b.scale.set(1.05,1,1);
  const head=new THREE.Group();head.position.set(0,.55,-.55);g.add(head);mesh(new THREE.SphereGeometry(.26,14,10),pk,0,0,0,head);
  const sn=mesh(new THREE.CylinderGeometry(.11,.12,.1,12),dk,0,-.04,-.25,head);sn.rotation.x=Math.PI/2;for(const s of[-1,1]){mesh(new THREE.SphereGeometry(.022,6,4),M(0x5a2a2a),s*.04,-.04,-.31,head);
    mesh(new THREE.SphereGeometry(.03,6,4),blackMat,s*.1,.08,-.21,head);const e=mesh(new THREE.ConeGeometry(.08,.14,4),pk,s*.15,.22,-.02,head);e.rotation.set(-.4,0,s*.5)}
  const legs=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z])=>{const p=new THREE.Group();p.position.set(x*.16,.3,z*.28);g.add(p);mesh(new THREE.CylinderGeometry(.07,.06,.3,8),pk,0,-.15,0,p);mesh(new THREE.CylinderGeometry(.065,.065,.05,8),M(0x6a4a3a),0,-.29,0,p);return p});
  const tail=mesh(new THREE.TorusGeometry(.06,.018,6,12,Math.PI*1.6),pk,0,.6,.58,g);
  mesh(new THREE.SphereGeometry(.12,8,6),M(0x8a5a3a,{roughness:1}),.18,.62,.1,g).scale.set(1,.4,1.3);   // vết bùn
  shadowAll(g);g.userData={legs,head,tail,ph:Math.random()*6};return g;
}
const woolMat=M(0xf6f4ee,{roughness:1}),sheepFace=M(0x2e2a28,{roughness:.8});
function makeSheep(){
  const g=new THREE.Group(),fluff=new THREE.Group();g.userData.dyn=1;g.add(fluff);
  for(const[x,y,z,r]of[[0,.62,0,.34],[.18,.68,.2,.26],[-.18,.68,.2,.26],[.18,.68,-.2,.26],[-.18,.68,-.2,.26],[0,.82,0,.26],[0,.7,.34,.24],[0,.72,-.3,.24]])mesh(new THREE.SphereGeometry(r,10,8),woolMat,x,y,z,fluff);
  const shorn=mesh(new THREE.CapsuleGeometry(.24,.45,6,10),M(0xf0e2d8,{roughness:.9}),0,.62,0,g);shorn.rotation.x=Math.PI/2;
  const head=new THREE.Group();head.position.set(0,.8,-.5);g.add(head);mesh(new THREE.SphereGeometry(.17,12,10),sheepFace,0,0,0,head).scale.set(.85,1,1.15);
  mesh(new THREE.SphereGeometry(.13,10,8),woolMat,0,.14,.02,head);for(const s of[-1,1]){mesh(new THREE.SphereGeometry(.03,6,4),M(0xffffff),s*.08,.04,-.15,head);const e=mesh(new THREE.SphereGeometry(.07,8,6),sheepFace,s*.19,.02,0,head);e.scale.set(1.5,.5,.8)}
  const legs=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z])=>{const p=new THREE.Group();p.position.set(x*.13,.42,z*.24);g.add(p);mesh(new THREE.CylinderGeometry(.05,.045,.42,6),sheepFace,0,-.21,0,p);return p});
  shadowAll(g);g.userData={legs,head,fluff,shorn,ph:Math.random()*6};return g;
}
function makePigeon(){const g=new THREE.Group(),gr=M(0x9aa3ad,{roughness:.7});mesh(new THREE.SphereGeometry(.13,10,8),gr,0,0,0,g).scale.set(1,.85,1.5);mesh(new THREE.SphereGeometry(.08,8,6),M(0x6f7f8a),0,.09,-.16,g);
  const bk=mesh(new THREE.ConeGeometry(.02,.07,5),M(0xe2a03a),0,.08,-.26,g);bk.rotation.x=-Math.PI/2;const w=[-1,1].map(s=>{const p=new THREE.Group();p.position.set(s*.1,.03,0);g.add(p);mesh(new THREE.BoxGeometry(.26,.02,.16),gr,s*.13,0,0,p);return p});g.userData.w=w;return g}
/* ---- trại heo & bãi cừu (khu B) ---- */
{
  const fm=M(0x9a6a3a,{roughness:.9});
  fenceSet([[PIGPEN.x1,PIGPEN.z1,PIGPEN.x2,PIGPEN.z1],[PIGPEN.x1,PIGPEN.z1,PIGPEN.x1,PIGPEN.z2],[PIGPEN.x2,PIGPEN.z1,PIGPEN.x2,PIGPEN.z2],[PIGPEN.x1,PIGPEN.z2,-24.1,PIGPEN.z2],[-21.9,PIGPEN.z2,PIGPEN.x2,PIGPEN.z2]],fm,scene,.9);
  const mud=mesh(new THREE.CircleGeometry(1.8,20),M(0x5a3f2a,{roughness:.35,metalness:.05}),-24.5,.025,-5.8);mud.rotation.x=-Math.PI/2;mud.scale.set(1.3,1,.85);
  const sh=new THREE.Group();sh.position.set(-25.5,0,-8.2);scene.add(sh);mesh(new THREE.BoxGeometry(2.6,1.3,1.2),M(0xb5503a),0,.65,0,sh);const r=mesh(new THREE.BoxGeometry(3,.1,1.7),M(0x6b5a4a),0,1.45,.1,sh);r.rotation.x=-.2;mesh(new THREE.BoxGeometry(.9,.9,.05),M(0x2a1a12),0,.45,.62,sh);shadowAll(sh);
  const tr=new THREE.Group();tr.position.set(PIGTR.x,0,PIGTR.z);scene.add(tr);mesh(new THREE.BoxGeometry(1.4,.35,.55),M(0x7a5a3a),0,.18,0,tr);window.__pigFeed=mesh(new THREE.BoxGeometry(1.25,.05,.42),M(0xd8b86a),0,.34,0,tr);shadowAll(tr);
  const sgP=signBoard('TRẠI HEO',1.2,PIGPEN.x2+.1,1.4,PIGPEN.z2-1);sgP.rotation.y=Math.PI/2;scene.add(sgP);
  fenceSet([[SHEEPF.x1,SHEEPF.z1,SHEEPF.x2,SHEEPF.z1],[SHEEPF.x1,SHEEPF.z1,SHEEPF.x1,5.3],[SHEEPF.x1,7.7,SHEEPF.x1,SHEEPF.z2],[SHEEPF.x2,SHEEPF.z1,SHEEPF.x2,5.3],[SHEEPF.x2,7.7,SHEEPF.x2,SHEEPF.z2],[SHEEPF.x1,SHEEPF.z2,SHEEPF.x2,SHEEPF.z2]],M(0xf2efe6,{roughness:.8}),scene,1);
  const shl=new THREE.Group();shl.position.set(-25.6,0,11.6);scene.add(shl);for(const[x,z]of[[-1.2,-.7],[1.2,-.7],[-1.2,.7],[1.2,.7]])mesh(new THREE.CylinderGeometry(.07,.07,1.8,6),fm,x,.9,z,shl);const rf=mesh(new THREE.BoxGeometry(2.8,.1,1.8),M(0xc9a24a),0,1.85,0,shl);rf.rotation.x=.15;shadowAll(shl);
  for(const[x,z]of[[-17,11.5],[-16,12]]){const b=mesh(new THREE.CylinderGeometry(.5,.5,.9,14),M(0xe6c86a,{roughness:1}),x,.45,z);b.rotation.z=Math.PI/2;b.castShadow=true}
  const sgS=signBoard('BÃI CỪU',1.2,SHEEPF.x2+.1,1.4,SHEEPF.z1+1.2);sgS.rotation.y=Math.PI/2;scene.add(sgS);
}
const PIGS=[],SHEEPS=[];
/* ---- khu sau nhà (khu D): mê cung bắp, nhà kính, tháp nước, máy kéo, hướng dương, bí ngô, chuồng bồ câu ---- */
{
  // mê cung bắp: các thân bắp xếp theo vách
  const st=[];for(const w of MAZEW){const lx=w.x2-w.x1,lz=w.z2-w.z1,along=lx>lz,L=Math.max(lx,lz),n=Math.max(2,Math.round(L/.42));
    for(let i=0;i<=n;i++)for(const off of[-.12,.12]){const t=i/n;st.push([along?w.x1+t*lx:(w.x1+w.x2)/2+off,along?(w.z1+w.z2)/2+off:w.z1+t*lz])}}
  const stem=new THREE.CylinderGeometry(.035,.05,2.5,5);stem.translate(0,1.25,0);const leaf=new THREE.ConeGeometry(.22,1.1,4);leaf.translate(0,1.2,0);const tas=new THREE.ConeGeometry(.05,.3,4);tas.translate(0,2.6,0);
  const ims=[[stem,M(0x6f9a3a,{roughness:.9})],[leaf,M(0x5f8f2f,{roughness:.9})],[tas,M(0xe6c86a)]].map(([g,m])=>{const im=new THREE.InstancedMesh(g,m,st.length);im.castShadow=true;scene.add(im);return im});
  const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),sc=new THREE.Vector3();
  st.forEach(([x,z],i)=>{e.set((Math.random()-.5)*.1,Math.random()*6,(Math.random()-.5)*.1);q.setFromEuler(e);const s=.85+Math.random()*.3;sc.set(1,s,1);v.set(x,0,z);m4.compose(v,q,sc);for(const im of ims)im.setMatrixAt(i,m4)});
  const sgM=signBoard('MÊ CUNG BẮP',1.6,MZ.x+3.5*MZ.c,1.4,MZ.z+MZ.n*MZ.c+.6);scene.add(sgM);
  // rương báu ở giữa
  const ch=new THREE.Group();ch.position.set(MAZECH.x,0,MAZECH.z);scene.add(ch);mesh(new THREE.BoxGeometry(.8,.45,.55),M(0x8a5a32),0,.23,0,ch);const lid=mesh(new THREE.CylinderGeometry(.28,.28,.8,12,1,false,0,Math.PI),M(0x9a6a3a),0,.45,0,ch);lid.rotation.set(0,0,Math.PI/2);lid.rotation.order='ZXY';
  for(const x of[-.3,.3])mesh(new THREE.BoxGeometry(.06,.75,.58),M(0xd9a520,{metalness:.6,roughness:.3}),x,.4,0,ch);const sp=new THREE.Sprite(lampGlowMat.clone());sp.material.opacity=.8;sp.scale.set(1.8,1.8,1);sp.position.y=.7;ch.add(sp);shadowAll(ch);window.__chestGlow=sp;
  // nhà kính
  const gh=new THREE.Group();gh.position.set((GHOUSE.x1+GHOUSE.x2)/2,0,(GHOUSE.z1+GHOUSE.z2)/2);scene.add(gh);const W=GHOUSE.x2-GHOUSE.x1,D=GHOUSE.z2-GHOUSE.z1;
  const gl=new THREE.MeshStandardMaterial({color:0xdff4ff,transparent:true,opacity:.28,roughness:.05,depthWrite:false}),fr=M(0xf6f6f2);
  for(const[w,h,d,x,y,z]of[[W,2.2,.04,0,1.1,-D/2],[W,2.2,.04,0,1.1,D/2],[.04,2.2,D,-W/2,1.1,0],[.04,2.2,D,W/2,1.1,0]])mesh(new THREE.BoxGeometry(w,h,d),gl,x,y,z,gh);
  for(const s of[-1,1]){const r=mesh(new THREE.BoxGeometry(W/2/Math.cos(.55)+.1,.04,D),gl,s*W/4,2.2+W/4*Math.tan(.55),0,gh);r.rotation.z=-s*.55}
  for(let x=-W/2;x<=W/2+.01;x+=W/6)for(const z of[-D/2,D/2])mesh(new THREE.BoxGeometry(.07,2.2,.07),fr,x,1.1,z,gh);mesh(new THREE.BoxGeometry(W,.07,.07),fr,0,2.2,-D/2,gh);mesh(new THREE.BoxGeometry(W,.07,.07),fr,0,2.2,D/2,gh);mesh(new THREE.BoxGeometry(W,.08,.08),fr,0,2.2+W/2*Math.tan(.55),0,gh);
  const fcol=[0xe2553d,0xffd23f,0xff7fb0,0xa98bff,0xffffff,0xff8a3a];for(let i=0;i<5;i++)for(const z of[-1.2,0,1.2]){const x=-W/2+.9+i*(W-1.8)/4;mesh(new THREE.CylinderGeometry(.18,.13,.28,10),M(0xb5603a),x,.14,z,gh);mesh(new THREE.SphereGeometry(.2,8,6),M(0x4f8f2f),x,.4,z,gh);for(let k=0;k<4;k++)mesh(new THREE.SphereGeometry(.07,6,4),M(fcol[(i+k)%6]),x+Math.cos(k*1.6)*.15,.55,z+Math.sin(k*1.6)*.15,gh)}
  shadowAll(gh);const sgG=signBoard('NHÀ KÍNH HOA',1.4,gh.position.x,2.4,GHOUSE.z2+.1);scene.add(sgG);
  // tháp nước
  const wt=new THREE.Group();wt.position.set(WTOWER.x,0,WTOWER.z);scene.add(wt);const wd=M(0x8a5a32,{roughness:.9});for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const l=mesh(new THREE.CylinderGeometry(.09,.11,5,6),wd,x*.9,2.5,z*.9,wt);l.rotation.set(z*.06,0,-x*.06)}
  mesh(new THREE.CylinderGeometry(1.4,1.4,2.2,18),M(0xb5844a,{roughness:.85}),0,6,0,wt);for(const y of[5.2,6.8])mesh(new THREE.TorusGeometry(1.42,.05,6,20),ironM,0,y,0,wt).rotation.x=Math.PI/2;mesh(new THREE.ConeGeometry(1.6,1.1,18),M(0x5a4a42),0,7.65,0,wt);shadowAll(wt);
  // máy kéo + rơm cuộn
  const tc=new THREE.Group();tc.position.set(TRACTOR.x,0,TRACTOR.z);tc.rotation.y=.4;scene.add(tc);const red=M(0xc8302a,{roughness:.45,metalness:.2}),bl=M(0x1e1e1e,{roughness:.9});
  mesh(new THREE.BoxGeometry(1,.8,2.2),red,0,.95,-.2,tc);mesh(new THREE.BoxGeometry(1.1,1.1,1),red,0,1.5,.5,tc);mesh(new THREE.BoxGeometry(1,.05,1),M(0x333333),0,2.3,.5,tc);for(const[x,z]of[[-.5,.2],[.5,.2],[-.5,.8],[.5,.8]])mesh(new THREE.CylinderGeometry(.03,.03,.3,4),ironM,x,2.15,z,tc);
  for(const s of[-1,1]){const w=mesh(new THREE.CylinderGeometry(.75,.75,.4,18),bl,s*.75,.75,.6,tc);w.rotation.z=Math.PI/2;mesh(new THREE.CylinderGeometry(.35,.35,.42,12),M(0xffd23f),s*.75,.75,.6,tc).rotation.z=Math.PI/2;const f=mesh(new THREE.CylinderGeometry(.4,.4,.3,14),bl,s*.6,.4,-1,tc);f.rotation.z=Math.PI/2}
  mesh(new THREE.CylinderGeometry(.06,.06,.8,8),ironM,.3,1.6,-.9,tc);shadowAll(tc);
  for(const[x,z,r]of[[-6,-25.5,0],[-5,-26.2,.6],[-12,-24.5,1.2],[-4.5,-30,.2],[14,-26,1]]){const b=mesh(new THREE.CylinderGeometry(.6,.6,1,16),M(0xe6c86a,{roughness:1}),x,.6,z);b.rotation.set(0,r,Math.PI/2);b.castShadow=true}
  // ruộng hướng dương
  const sf=[];for(let x=3;x<=20;x+=.9)for(let z=-38;z<=-32;z+=1.1)if(dist(x,z,WTOWER.x,WTOWER.z)>2.6)sf.push([x+(Math.random()-.5)*.3,z+(Math.random()-.5)*.3]);
  const sStem=new THREE.CylinderGeometry(.03,.04,1.8,5);sStem.translate(0,.9,0);const sHead=new THREE.CylinderGeometry(.26,.26,.06,12);sHead.rotateX(Math.PI/2-.35);sHead.translate(0,1.85,.05);const sCen=new THREE.CylinderGeometry(.13,.13,.08,10);sCen.rotateX(Math.PI/2-.35);sCen.translate(0,1.86,.07);
  const sims=[[sStem,M(0x5f8f2f)],[sHead,M(0xffc81e,{roughness:.6})],[sCen,M(0x5a3a1a)]].map(([g,m])=>{const im=new THREE.InstancedMesh(g,m,sf.length);scene.add(im);return im});
  sf.forEach(([x,z],i)=>{e.set(0,(Math.random()-.5)*.4,0);q.setFromEuler(e);const s=.85+Math.random()*.35;sc.set(s,s,s);v.set(x,0,z);m4.compose(v,q,sc);for(const im of sims)im.setMatrixAt(i,m4)});
  // bí ngô khổng lồ
  for(const[x,z,s]of[[-8,-34,1.5],[-5.6,-35.2,1],[-3.4,-33.6,1.25],[-6.5,-37,.8],[-2,-36.2,1.1]]){const p=new THREE.Group();p.position.set(x,0,z);scene.add(p);for(let k=0;k<8;k++){const a=k/8*6.28;mesh(new THREE.SphereGeometry(.32*s,10,8),M(0xe8822a,{roughness:.6}),Math.cos(a)*.18*s,.34*s,Math.sin(a)*.18*s,p).scale.set(.7,1,.7)}mesh(new THREE.CylinderGeometry(.05*s,.07*s,.2*s,6),M(0x5a7a2a),0,.72*s,0,p);shadowAll(p)}
  // chuồng bồ câu
  const dv=new THREE.Group();dv.position.set(DOVE.x,0,DOVE.z);scene.add(dv);mesh(new THREE.CylinderGeometry(.08,.1,2.6,8),M(0xf2efe6),0,1.3,0,dv);mesh(new THREE.BoxGeometry(1,.8,.8),M(0xf2efe6),0,2.9,0,dv);const dr=mesh(new THREE.ConeGeometry(.85,.6,4),M(0x3f6fb5),0,3.6,0,dv);dr.rotation.y=Math.PI/4;
  for(const x of[-.25,.25])mesh(new THREE.CircleGeometry(.13,12),M(0x2a2a2a),x,2.9,.41,dv);shadowAll(dv);window.__dove=dv;
}
const PIGEONS=[];for(let i=0;i<4;i++){const p=makePigeon();p.visible=false;scene.add(p);p.userData.ph=i*1.57;PIGEONS.push(p)}
let pigeonFly=null,MKSTALL=null,MKBOX=null;
/* ---- Chợ Làng ---- */
const MKTV=[];   // người dân đi dạo
{
  const tile=textCanvas(256,256,(g,W,H)=>{g.fillStyle='#c9b79a';g.fillRect(0,0,W,H);for(let y=0;y<8;y++)for(let x=0;x<8;x++){const o=(y%2)*16;g.fillStyle=`hsl(${32+Math.random()*10},${18+Math.random()*10}%,${62+Math.random()*12}%)`;g.fillRect(x*32+o+1,y*32+1,30,30)}});
  tile.wrapS=tile.wrapT=THREE.RepeatWrapping;tile.repeat.set(15,10);
  const pz=mesh(new THREE.PlaneGeometry(MKT.x2-MKT.x1,MKT.z2-MKT.z1),new THREE.MeshStandardMaterial({map:tile,roughness:.9}),0,.03,(MKT.z1+MKT.z2)/2);pz.rotation.x=-Math.PI/2;pz.receiveShadow=true;
  // tường gạch thấp bao quanh, chừa cổng
  const br=M(0xb5603a,{roughness:.85}),cap=M(0xe8dcc4);
  for(const[x1,z1,x2,z2]of[[MKT.x1,MKT.z1,-3.2,MKT.z1],[3.2,MKT.z1,MKT.x2,MKT.z1],[MKT.x1,MKT.z2,MKT.x2,MKT.z2],[MKT.x1,MKT.z1,MKT.x1,MKT.z2],[MKT.x2,MKT.z1,MKT.x2,LIVC.z1],[MKT.x2,LIVC.z2,MKT.x2,MKT.z2]]){const L=Math.hypot(x2-x1,z2-z1),a=Math.atan2(x2-x1,z2-z1);
    const w=mesh(new THREE.BoxGeometry(.4,.9,L),br,(x1+x2)/2,.45,(z1+z2)/2);w.rotation.y=a;const c=mesh(new THREE.BoxGeometry(.5,.1,L),cap,(x1+x2)/2,.95,(z1+z2)/2);c.rotation.y=a;w.castShadow=true}
  // cây hai bên đường
  for(let z=18;z<56;z+=6)for(const s of[-1,1]){if(z>24&&z<40)continue;const t=new THREE.Group();t.position.set(s*(4.2+Math.random()),0,z+Math.random()*2);scene.add(t);mesh(new THREE.CylinderGeometry(.14,.2,2.2,7),M(0x6b4a2f),0,1.1,0,t);
    for(const[x,y,zz,r]of[[0,2.6,0,1.1],[.5,2.3,.2,.7],[-.4,2.4,-.3,.75]])mesh(new THREE.IcosahedronGeometry(r,1),M(0x4f8f2f,{roughness:.85}),x,y,zz,t);shadowAll(t)}
  // đài phun nước ở gần cổng chợ
  const fo=DECOB.fountain();fo.position.set(MFOUNT.x,0,MFOUNT.z);fo.scale.setScalar(1.15);scene.add(fo);shadowAll(fo);window.__mktFountain=fo;
  // dây đèn lồng giăng ngang chợ
  const lc=[0xe2553d,0xffd23f,0xff7fb0,0x3f8fd8,0x6fbf4a];for(const z of[62,70,86]){for(let i=0;i<14;i++){const x=-13+i*2,y=4.2-Math.sin(i/13*Math.PI)*.8;const l=mesh(new THREE.SphereGeometry(.22,10,8),new THREE.MeshStandardMaterial({color:lc[i%5],emissive:lc[i%5],emissiveIntensity:.25,roughness:.5}),x,y,z);l.scale.y=1.25;l.userData.lan=1;window.__mktLan=(window.__mktLan||[]).concat(l)}}
  // quầy hàng
  const stallCols={sell:[0x4f9a3a,0xffffff],gro:[0xe2553d,0xffffff],trade:[0x3f6fb5,0xffd23f],lux:[0x8a4ab5,0xffd23f]};
  function stall(x,z,f,title,cols,vendor,goods){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=f>0?Math.PI/2:-Math.PI/2;scene.add(g);const wd=M(0x9a6a3a,{roughness:.85});
    mesh(new THREE.BoxGeometry(4.2,1,.7),wd,0,.5,1.2,g);mesh(new THREE.BoxGeometry(4.4,.08,.9),M(0xc9a26a),0,1.04,1.2,g);mesh(new THREE.BoxGeometry(4.2,1.6,.5),wd,0,.8,-1.4,g);
    for(const[px,pz]of[[-2.1,1.5],[2.1,1.5],[-2.1,-1.5],[2.1,-1.5]])mesh(new THREE.CylinderGeometry(.07,.07,3,8),wd,px,1.5,pz,g);
    for(let i=0;i<8;i++){const a=mesh(new THREE.BoxGeometry(.56,.06,3.6),M(cols[i%2],{roughness:.7}),-1.96+i*.56,3.05,.1,g);a.rotation.x=.18}
    for(let i=0;i<8;i++)mesh(new THREE.ConeGeometry(.28,.3,3),M(cols[i%2]),-1.96+i*.56,2.72,1.95,g).rotation.x=Math.PI;
    if(goods)goods(g);
    const v=buildChibi({color:'#'+new THREE.Color(cols[0]).getHexString(),hair:['#2a1a12','#5a3a22','#e0c070','#3a2418'][Math.random()*4|0]},vendor[1]);v.g.position.set(0,0,.1);v.g.rotation.y=Math.PI;g.add(v.g);MKTV.push({v,vendor:1,t:Math.random()*6});
    const lb=textSprite(vendor[0],{border:'#'+new THREE.Color(cols[0]).getHexString(),px:36,h:.3});lb.position.set(0,2.1,.1);g.add(lb);
    shadowAll(g);const s=signBoard(title,2.6,0,0,0);s.position.set(0,2.4,1.58);g.add(s);return g}
  const box=(g,x,col,n=6)=>{mesh(new THREE.BoxGeometry(.8,.25,.55),M(0x8a5a32),x,1.2,1.2,g);for(let i=0;i<n;i++)mesh(new THREE.SphereGeometry(.11,8,6),M(col),x-.25+(i%3)*.25,1.38,1.08+Math.floor(i/3)*.22,g)};
  MKSTALL=stall;MKBOX=box;
  const SDEF={
    sell:['THU MUA NÔNG SẢN',[0x4f9a3a,0xffffff],['Chú Năm (thu mua)','straw,baba,none_a'],g=>{box(g,-1.4,0xe8822a);box(g,-.4,0x6fbf4a);box(g,.6,0xd8392b);box(g,1.5,0xffd23f)}],
    gro:['TẠP HÓA CÔ TƯ',[0xe2553d,0xffffff],['Cô Tư (tạp hóa)','flower,dress,none_a'],g=>{for(let i=0;i<5;i++)mesh(new THREE.BoxGeometry(.32,.4,.25),M([0xe2553d,0x3f8fd8,0xffd23f,0x6fbf4a,0xffffff][i]),-1.6+i*.8,1.28,1.2,g)}],
    trade:['ĐỔI ĐỒ ÔNG BA',[0x3f6fb5,0xffd23f],['Ông Ba (đổi đồ)','cap,overall,glasses'],g=>{mesh(new THREE.TorusGeometry(.25,.1,8,14),M(0xd8392b),-1.2,1.25,1.2,g);mesh(new THREE.CylinderGeometry(.28,.3,.3,14),M(0xfff4e0),0,1.2,1.2,g);mesh(new THREE.CylinderGeometry(.09,.12,.5,10),M(0x2f6f3a,{roughness:.2}),1.2,1.33,1.2,g)}],
    lux:['ĐỒ QUÝ BÀ SÁU',[0x8a4ab5,0xffd23f],['Bà Sáu (đồ quý)','bow,dress,glasses'],g=>{mesh(new THREE.SphereGeometry(.2,12,10),M(0xd9a520,{metalness:.7,roughness:.25}),-1.2,1.3,1.2,g);const vs=mesh(new THREE.SphereGeometry(.2,12,10),M(0x3f6fb5,{roughness:.2}),0,1.3,1.2,g);vs.scale.y=1.4}],
    fish:['SẠP CÁ DÌ BẢY',[0x2f8fb5,0xffffff],['Dì Bảy (cá tươi)','nonla,tee,none_a'],g=>{for(let i=0;i<6;i++){const f=mesh(new THREE.SphereGeometry(.12,8,6),M(0x8aa0b0),-1.6+i*.6,1.15,1.2,g);f.scale.set(2,.6,.8)}}],
    flower:['SẠP HOA CHỊ HAI',[0xff7fb0,0xffffff],['Chị Hai (hoa)','flower,dress,none_a'],g=>{for(let i=0;i<8;i++)mesh(new THREE.SphereGeometry(.13,8,6),M([0xe2553d,0xffd23f,0xff7fb0,0xffffff][i%4]),-1.7+i*.48,1.25,1.2,g)}],
    bakery:['TIỆM BÁNH BÀ TƯ',[0xd9822a,0xfff4e0],['Bà Tư (bánh)','beanie,baba,none_a'],g=>{for(let i=0;i<4;i++){const b=mesh(new THREE.CapsuleGeometry(.09,.35,4,8),M(0xd8a050),-1.4+i*.8,1.15,1.2,g);b.rotation.z=Math.PI/2}for(let i=0;i<3;i++)mesh(new THREE.SphereGeometry(.13,10,8),M(0xfff4e0),-1+i*.9,1.2,1.4,g)}],
    smith:['LÒ RÈN CHÚ SÁU',[0x5a5a5a,0xd9822a],['Chú Sáu (thợ rèn)','cap,overall,none_a'],g=>{mesh(new THREE.BoxGeometry(.8,.4,.4),ironM,-1,1.25,1.2,g);mesh(new THREE.CylinderGeometry(.25,.3,.25,12),M(0xff6a1c,{emissive:0xff4a10,emissiveIntensity:.8}),1,1.2,1.2,g);mesh(new THREE.BoxGeometry(.05,.5,.05),M(0x6b4a2f),.2,1.3,1.2,g)}],
    veg:['VỰA RAU CỦ',[0x6fbf4a,0xffffff],['Anh Tư (vựa rau)','straw,tee,none_a'],g=>{box(g,-1.4,0xe8822a);box(g,-.4,0x6fbf4a);box(g,.6,0x8a4ab5);box(g,1.5,0xd8392b)}],
    fruit:['SẠP TRÁI CÂY',[0xffd23f,0xffffff],['Cô Ba (trái cây)','flower,baba,none_a'],g=>{box(g,-1.2,0xf2b632);box(g,0,0xf28a1c);box(g,1.2,0xd8392b)}],
    drink:['QUÁN NƯỚC CÔ ÚT',[0x2fae8f,0xffffff],['Cô Út (quán nước)','flower,tee,none_a'],g=>{for(let i=0;i<5;i++){const c=mesh(new THREE.CylinderGeometry(.12,.1,.32,10),new THREE.MeshStandardMaterial({color:[0xc98a3a,0x9ed96a,0x5a3a22,0x9ad86a,0xf4f0e0][i],transparent:true,opacity:.85}),-1.6+i*.8,1.24,1.2,g);mesh(new THREE.CylinderGeometry(.015,.015,.3,4),M(0xe2553d),-1.55+i*.8,1.45,1.2,g)}mesh(new THREE.SphereGeometry(.2,10,8),M(0x7a9a3a),1.75,1.25,1.4,g);for(let i=0;i<3;i++){const m2=mesh(new THREE.CylinderGeometry(.04,.04,1.4,6),M(0x8aa04a),-1.9+i*.12,1.7,.9,g);m2.rotation.z=.2}}],
    xe:['TIỆM XE HAI LÚA',[0x2a2a2a,0xffd23f],['Hai Lúa (bán xe)','cap,hoodie,glasses'],g=>{const b=VEHMODEL[1]();b.scale.setScalar(.8);b.position.set(-.9,1.05,1.2);b.rotation.y=Math.PI/2;g.add(b);const m=VEHMODEL[2]();m.scale.setScalar(.6);m.position.set(1,1.05,1.2);m.rotation.y=Math.PI/2;g.add(m)}],
    dairy:['SỮA & TRỨNG',[0x8cc4ea,0xffffff],['Cô Năm (sữa, trứng)','bow,overall,none_a'],g=>{for(let i=0;i<3;i++)mesh(new THREE.CylinderGeometry(.13,.13,.4,12),M(0xffffff),-1.2+i*.5,1.25,1.2,g);for(let i=0;i<6;i++)mesh(new THREE.SphereGeometry(.07,8,6),M(0xf4ead6),.5+(i%3)*.2,1.12,1.1+Math.floor(i/3)*.2,g)}],
    wool:['LEN · NẤM · MẬT',[0xc9a24a,0xffffff],['Chú Bảy (len, nấm)','beanie,hoodie,scarf'],g=>{for(let i=0;i<4;i++)mesh(new THREE.SphereGeometry(.18,10,8),M(0xf6f4ee,{roughness:1}),-1.5+i*.4,1.25,1.2,g);for(let i=0;i<3;i++)mesh(new THREE.CylinderGeometry(.1,.1,.2,10),M(0xf2a81c),.7+i*.3,1.15,1.2,g)}],
    liv:['LÁI BUÔN GIA SÚC',[0x8a5a32,0xf2e3c4],['Ông Bảy (lái buôn)','straw,overall,none_a'],g=>{mesh(new THREE.BoxGeometry(.7,.5,.5),M(0xe6c86a,{roughness:1}),-1,1.3,1.2,g);mesh(new THREE.CylinderGeometry(.04,.04,.6,6),ironM,1,1.35,1.2,g);mesh(new THREE.BoxGeometry(.5,.05,.4),ironM,1,1.65,1.2,g)}]};
  for(const k in STALL){const S=STALL[k],D=SDEF[k];if(D)stall(S.x,S.z,S.f,D[0],D[1],D[2],D[3])}
  const sgL=signBoard('→ CHỢ GIA SÚC',2,MKT.x2-.4,2.2,(LIVC.z1+LIVC.z2)/2-4.4);sgL.rotation.y=-Math.PI/2;scene.add(sgL);
  // người dân đi dạo
  const outs=['straw,tee,none_a','cap,hoodie,backpack','bow,dress,none_a','beanie,overall,scarf','nonla,baba,none_a','flower,tee,glasses','bunny,hoodie,none_a'];
  for(let i=0;i<7;i++){const v=buildChibi({color:['#e2553d','#3f8fd8','#ffd23f','#6fbf4a','#ff7fb0','#a98bff','#ffffff'][i],hair:['#2a1a12','#5a3a22','#e0c070','#3a2418'][i%4]},outs[i]);v.g.position.set(-8+Math.random()*16,0,64+Math.random()*30);scene.add(v.g);MKTV.push({v,x:v.g.position.x,z:v.g.position.z,tx:0,tz:80,t:0,ph:Math.random()*6})}
}
/* ---- mô hình món hàng ở chợ (khung xem trước) ---- */
const MKMODEL={
  fert(){const g=new THREE.Group();mesh(new THREE.BoxGeometry(.4,.5,.18),M(0x6fbf4a,{roughness:.9}),0,.25,0,g);mesh(new THREE.BoxGeometry(.3,.18,.01),M(0xffd23f),0,.28,-.1,g);for(let i=0;i<6;i++)mesh(new THREE.OctahedronGeometry(.04),M(0xfff6a0,{emissive:0xffe060,emissiveIntensity:.8}),Math.cos(i)*.3,.5+Math.sin(i*2)*.15,Math.sin(i)*.3,g);return g},
  fert3(){const g=new THREE.Group();for(let i=0;i<3;i++){const b=MKMODEL.fert();b.position.x=(i-1)*.45;b.rotation.y=(i-1)*.3;g.add(b)}return g},
  bread(){const g=new THREE.Group();const b=mesh(new THREE.CapsuleGeometry(.12,.55,6,12),M(0xd8a050,{roughness:.8}),0,.14,0,g);b.rotation.z=Math.PI/2;for(let i=0;i<4;i++)mesh(new THREE.BoxGeometry(.03,.02,.16),M(0xf2d8a0),-.2+i*.13,.26,0,g).rotation.y=.6;return g},
  myst(){const g=new THREE.Group();mesh(new THREE.BoxGeometry(.5,.45,.5),M(0xa98bff,{roughness:.5}),0,.23,0,g);mesh(new THREE.BoxGeometry(.52,.08,.12),M(0xffd23f),0,.24,0,g);mesh(new THREE.BoxGeometry(.12,.47,.52),M(0xffd23f),0,.24,0,g);for(const s of[-1,1])mesh(new THREE.TorusGeometry(.09,.03,6,10),M(0xffd23f),s*.08,.52,0,g).rotation.y=Math.PI/2;return g},
  scarf(){const g=new THREE.Group();const t=mesh(new THREE.TorusGeometry(.25,.08,10,20),M(0xd8392b,{roughness:1}),0,.3,0,g);t.rotation.x=Math.PI/2.3;mesh(new THREE.BoxGeometry(.14,.4,.05),M(0xd8392b,{roughness:1}),.15,.15,.22,g);for(let i=0;i<3;i++)mesh(new THREE.TorusGeometry(.252,.015,4,20),M(0xffffff),0,.3,0,g).rotation.set(Math.PI/2.3,0,i);return g},
  cake(){const g=new THREE.Group();mesh(new THREE.CylinderGeometry(.35,.35,.25,20),M(0xfff4e0),0,.13,0,g);mesh(new THREE.CylinderGeometry(.25,.25,.2,20),M(0xffc8d8),0,.35,0,g);for(let i=0;i<8;i++){const a=i/8*6.28;mesh(new THREE.SphereGeometry(.05,8,6),M(0xd8392b),Math.cos(a)*.28,.27,Math.sin(a)*.28,g)}mesh(new THREE.CylinderGeometry(.02,.02,.15,6),M(0x3f8fd8),0,.52,0,g);mesh(new THREE.SphereGeometry(.03,6,4),M(0xffd23f,{emissive:0xffa020,emissiveIntensity:1}),0,.62,0,g);return g},
  cider(){const g=new THREE.Group();mesh(new THREE.CylinderGeometry(.13,.15,.5,14),M(0x2f6f3a,{roughness:.15,transparent:true,opacity:.85}),0,.25,0,g);mesh(new THREE.CylinderGeometry(.05,.11,.18,12),M(0x2f6f3a,{roughness:.15}),0,.58,0,g);mesh(new THREE.CylinderGeometry(.055,.055,.06,10),M(0xd9a520),0,.69,0,g);mesh(new THREE.BoxGeometry(.2,.16,.01),M(0xf2e3c4),0,.27,-.15,g);return g},
  god(){const g=new THREE.Group(),gd=M(0xd9a520,{metalness:.75,roughness:.25});mesh(new THREE.CylinderGeometry(.5,.55,.3,16),M(0x8a2a22),0,.15,0,g);mesh(new THREE.SphereGeometry(.42,16,12),gd,0,.65,0,g).scale.set(1,.9,.85);mesh(new THREE.SphereGeometry(.28,14,10),gd,0,1.22,0,g);
    mesh(new THREE.CylinderGeometry(.2,.22,.18,12),gd,0,1.5,0,g);for(const s of[-1,1])mesh(new THREE.SphereGeometry(.12,8,6),gd,s*.33,.75,-.25,g);mesh(new THREE.TorusGeometry(.12,.04,6,12),gd,0,.75,-.38,g);return g},
  vase(){const g=new THREE.Group(),bl=M(0xf4f6fa,{roughness:.2}),bu=M(0x2f5fb5,{roughness:.2});for(const s of[-1,1]){const v=mesh(new THREE.SphereGeometry(.3,14,12),bl,s*.45,.4,0,g);v.scale.y=1.35;mesh(new THREE.CylinderGeometry(.1,.16,.3,12),bl,s*.45,.88,0,g);mesh(new THREE.TorusGeometry(.3,.03,6,16),bu,s*.45,.45,0,g).rotation.x=Math.PI/2;mesh(new THREE.TorusGeometry(.22,.02,6,16),bu,s*.45,.7,0,g).rotation.x=Math.PI/2}return g},
  hlant(){const g=new THREE.Group();mesh(new THREE.CylinderGeometry(.01,.01,2.6,4),M(0x333333),0,1.2,0,g).rotation.z=Math.PI/2;const c=[0xe2553d,0xffd23f,0x3f8fd8,0x6fbf4a,0xff7fb0];for(let i=0;i<5;i++){const l=mesh(new THREE.SphereGeometry(.18,10,8),M(c[i],{emissive:c[i],emissiveIntensity:.4}),-1+i*.5,.95,0,g);l.scale.y=1.3}return g}
};
/* ---- đồ quý đặt ở nông trại ---- */
const LUXW={god:MKMODEL.god(),vase:MKMODEL.vase(),hlant:new THREE.Group()};
LUXW.god.position.set(-3.2,0,3.4);LUXW.god.rotation.y=Math.PI;scene.add(LUXW.god);shadowAll(LUXW.god);
scene.add(LUXW.vase);
{const g=LUXW.hlant;scene.add(g);for(const x of[-11.6,-1])mesh(new THREE.CylinderGeometry(.07,.08,3,8),M(0x6b4a2f),x,1.5,5.2,g);mesh(new THREE.CylinderGeometry(.012,.012,10.6,4),M(0x333333),-6.3,2.85,5.2,g).rotation.z=Math.PI/2;
  const c=[0xe2553d,0xffd23f,0x3f8fd8,0x6fbf4a,0xff7fb0,0xa98bff];g.userData.l=[];for(let i=0;i<12;i++){const x=-11+i*.86,y=2.6-Math.sin(i/11*Math.PI)*.35;const l=mesh(new THREE.SphereGeometry(.2,10,8),new THREE.MeshStandardMaterial({color:c[i%6],emissive:c[i%6],emissiveIntensity:.2,roughness:.5}),x,y,5.2,g);l.scale.y=1.3;mesh(new THREE.CylinderGeometry(.09,.09,.05,8),M(0xd9a520),x,y+.27,5.2,g);g.userData.l.push(l)}}
/* ---- cập nhật mỗi khung hình ---- */
function animBody(m,mv,t,dt,speed=8){const u=m.userData;u.ph+=dt*(mv?speed:0);u.legs.forEach((l,j)=>l.rotation.x=mv?Math.sin(u.ph+(j%2?Math.PI:0)+(j>1?Math.PI/2:0))*.45:0);if(u.head)u.head.rotation.x=mv?0:.3+Math.sin(t*.8+u.ph)*.1}
function syncHerd(arr,list,make,k,dt,t){
  while(arr.length<list.length){const m=make();scene.add(m);arr.push(m)}while(arr.length>list.length)scene.remove(arr.pop());
  list.forEach((c,i)=>{const m=arr[i],ox=m.position.x,oz=m.position.z;lerpObj(m,c[0],c[1],k);let d=c[2]-m.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));m.rotation.y+=d*Math.min(1,dt*5);animBody(m,Math.hypot(m.position.x-ox,m.position.z-oz)>.003,t,dt);
    if(m.userData.fluff){m.userData.fluff.visible=!!c[3];m.userData.shorn.visible=!c[3]}if(m.userData.tail)m.userData.tail.rotation.z=Math.sin(t*6+i)*.4})}
function updMarket(dt,t){
  if(!V)return;const up=curUp(),k=isHost?1-Math.exp(-dt*14):1-Math.exp(-dt*8),night=1-dayF(V.s>=1?V.hr:12);
  syncHerd(PIGS,V.PG||[],makePig,k,dt,t);syncHerd(SHEEPS,V.SH||[],makeSheep,k,dt,t);
  if(window.__pigFeed){window.__pigFeed.visible=(V.pfd||0)>0;window.__pigFeed.scale.set(1,1,Math.max(.15,(V.pfd||0)/20))}
  if(window.__chestGlow)window.__chestGlow.material.opacity=.5+Math.sin(t*3)*.3;
  // bồ câu bay vòng trên trang trại
  window.__dove.visible=!!up.pigeon;PIGEONS.forEach((p,i)=>{p.visible=!!up.pigeon;if(!p.visible)return;let x,y,z;
    if(pigeonFly&&i===0){pigeonFly.t+=dt/2.2;const f=Math.min(1,pigeonFly.t),a=f<.5?f*2:2-f*2;x=DOVE.x+(pigeonFly.x-DOVE.x)*a;z=DOVE.z+(pigeonFly.z-DOVE.z)*a;y=3+Math.sin(a*Math.PI)*4;if(f>=1)pigeonFly=null}
    else{const a=t*.6+p.userData.ph;x=DOVE.x+Math.cos(a)*7;z=DOVE.z+Math.sin(a)*7-4;y=9+Math.sin(t+i)*1.2}
    const ox=p.position.x,oz=p.position.z;p.position.set(x,y,z);p.rotation.y=Math.atan2(-(x-ox),-(z-oz))||0;const f=Math.sin(t*20+i)*.8;p.userData.w[0].rotation.z=f;p.userData.w[1].rotation.z=-f});
  // đồ quý
  LUXW.god.visible=!!up.god;LUXW.vase.visible=!!up.vase;LUXW.hlant.visible=!!up.hlant;
  if(up.vase){const h=houseRect(up);LUXW.vase.position.set(-7,0,h.z2+.55);LUXW.vase.children.forEach((c,j)=>{c.position.x=(c.position.x<0?-1.35:1.35)})}
  if(up.hlant)LUXW.hlant.userData.l.forEach((l,i)=>l.material.emissiveIntensity=.2+night*1.4*(.85+Math.sin(t*2+i)*.15));
  if(window.__mktLan)for(const l of window.__mktLan)l.material.emissiveIntensity=.25+night*1.3;
  // đài phun ở chợ
  {const sp=window.__mktFountain.userData.sp;sp.ph.forEach((q,i)=>{q[0]+=dt*.9;if(q[0]>1)q[0]-=1;const T=q[0],r=T*q[2];sp.pos[i*3]=Math.cos(q[1])*r;sp.pos[i*3+1]=1.8+T*1.4-T*T*2.9;sp.pos[i*3+2]=Math.sin(q[1])*r});sp.geo.attributes.position.needsUpdate=true}
  // người bán và người dân
  if(L.z>40&&L.x<CITY.x1-10)for(const m of MKTV){const v=m.v;if(m.vendor){m.t+=dt;v.arms[1].rotation.x=Math.sin(m.t*1.3)>.7?-1.6+Math.sin(m.t*8)*.3:0;v.head.rotation.y=Math.sin(m.t*.5)*.4;continue}
    m.t-=dt;if(m.t<=0){m.t=3+Math.random()*5;if(m.area==='liv'){m.tx=38+Math.random()*26;m.tz=78+Math.random()*5}else{const ln=Math.random();m.tx=ln<.6?-9+Math.random()*18:(ln<.8?-19:19)+Math.random()*3-1.5;m.tz=61+Math.random()*33}}
    const d=dist(m.x,m.z,m.tx,m.tz),mv=d>.3;if(mv){const s=Math.min(1.3*dt,d);m.x+=(m.tx-m.x)/d*s;m.z+=(m.tz-m.z)/d*s;const e={x:m.x,z:m.z};collide(e,.35,up);m.x=e.x;m.z=e.z;v.g.rotation.y=Math.atan2(-(m.tx-m.x),-(m.tz-m.z))}
    v.g.position.set(m.x,0,m.z);m.ph+=dt*(mv?7:0);const sA=mv?Math.sin(m.ph)*.6:0;v.legs[0].rotation.x=sA;v.legs[1].rotation.x=-sA;v.arms[0].rotation.x=-sA;v.arms[1].rotation.x=sA}
}
/* ---- gợi ý khi đứng gần ---- */
function mktLook(){
  const up=curUp(),w=nearWhat(L.x,L.z),p=myP();
  if(typeof parkLook==='function'){const pl=parkLook(w);if(pl)return pl}
  if(w==='sell')return{t:p&&sum(p[6])?'E: Giao hàng & bán ('+sum(p[6])+' món trong giỏ)':'Sạp thu mua: mang nông sản tới đây để giao đơn và bán'};
  if(w==='gro')return{t:'E: Mua ở Tiệm tạp hóa (phân bón, bánh mì, hạt bí ẩn)'};
  if(w==='trade')return{t:'E: Đổi đồ với Ông Ba (len → khăn, sữa + trứng → bánh kem…)'};
  if(w==='lux')return{t:'E: Xem đồ quý mang về nông trại'};
  if(w==='garage')return{t:'E: Mua xe & đổ xăng ở Gara Ba Tèo (xe đạp, xe máy, máy cày)'};
  if(MKTAB[w]&&!['gro','trade','lux','fish','flower'].includes(w))return{t:'E: '+STALL[w].n+({veg:' (mua rau củ giá gấp 1,25)',fruit:' (mua trái cây giá gấp rưỡi)',dairy:' (mua sữa, trứng giá gấp rưỡi)',wool:' (mua len, nấm, mật giá gấp 1,4)',bakery:' (bánh bao, bánh xèo, bánh mì)',drink:' (trà đá, nước mía, cà phê, sinh tố: hồi sức lực)',smith:' (sửa đồ, nâng giỏ)',xe:' (xe đạp, xe máy, máy cày)',liv:' (mua, bán, đổi gia súc)'}[w]||'')};
  if(w&&w.startsWith('ride:'))return{t:myDance?'Đang chơi… đi lại để xuống':'E: Chơi '+RIDEA[w.slice(5)].n+' 🎢 (miễn phí)'};
  if(GAMEB[w])return{t:'E: Chơi '+GAMEB[w].n+' ('+GAMEB[w].c+' xu)'};
  if(w==='chest')return{t:'E: Mở rương chung (cất đồ, lấy đồ cho cả đội)'};
  if(w==='ferris')return{t:myDance?'Đang ngồi đu quay… đi lại để xuống':'E: Lên đu quay lớn 🎡'};
  if(w==='gas'){const v=p&&p[21]>>2&1;return{t:v?'E: Đổ đầy xăng xe máy (5 xu) · xăng còn '+p[22]+'%':'Cây xăng (dành cho xe máy)'}}
  if(w&&w.startsWith('door:')){const hi=+w.slice(5),H=CITYH[hi],j=(V.JB||[]).find(j=>j[1]===hi);if(!j)return{t:'Nhà số '+H.n+' · '+H.st+' (không đặt hàng)'};const ok=j[2].every(([i,n])=>p[6][i]>=n);return{t:(ok?'E: Giao hàng cho ':'Nhà số ')+(ok?'Nhà số '+H.n:H.n+' cần')+' '+j[2].map(([i,n])=>n+ITE[i]).join(' ')+(ok?' (+'+j[4]+' xu)':' · bạn chưa đủ hàng')}}
  if(w==='fish')return{t:'E: Sạp cá Dì Bảy (bán cá giá gấp rưỡi, mua mồi câu thơm)'};
  if(w==='flower')return{t:'E: Sạp hoa Chị Hai (hoa trang trí nông trại, bó hoa tặng bạn)'};
  if(w==='wheel')return{t:p&&p[0]!==undefined&&myWheelFree()?'E: Quay vòng quay may mắn (hôm nay MIỄN PHÍ!)':'E: Quay vòng quay may mắn (10 xu)'};
  if(w==='toss')return{t:'E: Ném vòng trúng chai (5 xu một lần, trúng có quà)'};
  if(w==='che')return{t:'E: Mua ly chè ba màu 12 xu (+30 sức lực, chạy nhanh hơn 45 giây)'};
  if(w==='balloon')return{t:'E: Mua bong bóng bay 10 xu (buộc theo người, mua lại để đổi màu)'};
  if(w==='carousel')return{t:myDance?'Đang cưỡi ngựa gỗ… đi lại để xuống':'E: Cưỡi vòng quay ngựa gỗ!'};
  if(w==='pigtr')return{t:toolHint(4,'cho heo ăn')||('Click: Đổ cám cho heo (máng '+(V.pfd||0)+'/20). Heo ăn no sẽ đào nấm truffle 🍄')};
  if(up.B){const si=(V.SH||[]).findIndex(c=>dist(L.x,L.z,c[0],c[1])<1.8);if(si>=0)return{t:V.SH[si][3]?(toolHint(7,'cắt lông cừu')||'Click: Cắt lông cừu 🧶'):'Cừu mới cắt lông, chờ lông mọc lại nhé'}}
  if(up.D&&dist(L.x,L.z,MAZECH.x,MAZECH.z)<1.6)return{t:'Click: Mở rương báu (mỗi ngày 1 lần)'};
  return null;
}
const MKTAB={garage:'mkxe',gro:'mkgro',trade:'mktrade',lux:'mklux',fish:'mkfish',flower:'mkflower',veg:'mksellx',fruit:'mksellx',dairy:'mksellx',wool:'mksellx',bakery:'mkbake',drink:'mkdrink',smith:'mksmith',xe:'mkxe',liv:'mkliv'};
let MKSTALLK='';
function mktE(){const w=nearWhat(L.x,L.z);if(typeof parkE==='function'&&parkE(w))return true;if(w==='chest'){MKSTALLK='';shopTab='chest';$('#shopOv').classList.add('market');$('#shopTitle').textContent='📦 Rương chung của cả đội';openShop('chest');return true}if(w==='ferris'&&!myDance){startFerris();return true}if(w&&w.startsWith('ride:')&&!myDance){startRide2(w.slice(5));return true}if(GAMEB[w]){if(MG.style.display!=='flex')sendHost({t:'buy',cat:'game',k:w});return true}if(MKTAB[w]){MKSTALLK=w;openMarket(MKTAB[w]);return true}if(FUN[w]){if(w==='wheel'&&WHEEL.spin)return true;sendHost({t:'buy',cat:'fun',k:w});return true}if(w==='carousel'&&!myDance){startRide();return true}return false}
function openMarket(tab){shopTab=tab;$('#shopOv').classList.add('market');$('#shopTitle').textContent=MKSTALLK==='garage'?'🛠️ Gara xe Ba Tèo':(MKSTALLK==='liv'?'Chợ gia súc · ':'Chợ Làng · ')+STALL[MKSTALLK].n;openShop(tab)}
/* ---- sự kiện ---- */
function mktEv(e){
  if(e.k==='egg'&&e.i&&e.i!==EGGI)popText(e.x,1.1,e.z,'+1 '+ITE[e.i]);
  if(e.k==='truffle'&&dist(e.x,e.z,L.x,L.z)<20){popText(e.x,1.2,e.z,'🍄!');tone(260,.2,'square',.04,200);tone(300,.2,'square',.04,220,.2)}
  if(e.k==='shear'){popText(e.x,1.4,e.z,'+1 🧶');noise(.3,.08,3500)}
  if(e.k==='fert'){popText(e.x,1.4,e.z,'✨ Lớn vọt!','#4f9a3a');burst(e.x,e.z,0xfff6a0,10,1.2);tone(880,.15,'triangle',.06,1320)}
  if(e.k==='maze'){popText(MAZECH.x,1.5,MAZECH.z,'+'+e.v+' xu · +3 '+CROPS[e.ty].e+' · +1 ✨','#c8860a',true);if(e.id===myId){toast('🎁 Rương báu: '+e.v+' xu (quỹ chung), 3 hạt '+CROPS[e.ty].n+' và 1 phân bón thần kỳ!',3500);SFX.order()}}
  if(e.k==='pigeon'){if(e.id===myId){toast('🕊️ Bồ câu tha về tặng bạn 3 hạt '+CROPS[e.ty].n+'!',3000);SFX.egg()}const p=(V.P||[]).find(q=>q[0]===e.id);if(p)pigeonFly={x:p[1],z:p[2],t:0}}
  if(e.k==='myst'&&e.id===myId){toast('🎁 Túi bí ẩn: 5 hạt '+CROPS[e.ty].e+' '+CROPS[e.ty].n+(cropUnlocked(e.ty,V.oi)?'':' (loại chưa mở khóa!)'),3000);SFX.buy()}
  if(e.k==='trade'){if(e.id===myId){toast('Đổi thành công: '+e.n+' '+e.o,2000);SFX.buy()}}
}
/* ---- bản đồ nhỏ khi ở ngoài chợ ---- */
function drawMiniMarket(){
  if(L.z>CITY.z1-8){drawMiniCity();return}if(L.x>MKT.x2-1){drawMiniLiv();return}
  const W=mm.width,H=mm.height,sx=x=>(x-MKT.x1)/(MKT.x2-MKT.x1)*W,sz=z=>(z-(ROAD.z1+8))/(MKT.z2-ROAD.z1-8)*H;
  mc.setTransform(1,0,0,1,0,0);mc.fillStyle='#86b35a';mc.fillRect(0,0,W,H);mc.fillStyle='#d8c8a8';mc.fillRect(sx(-2.5),0,sx(2.5)-sx(-2.5),sz(MKT.z1));mc.fillStyle='#cdb999';mc.fillRect(0,sz(MKT.z1),W,H-sz(MKT.z1));
  mc.font='bold 18px sans-serif';mc.textAlign='center';
  for(const k in STALL){const s=STALL[k];mc.fillStyle={sell:'#4f9a3a',gro:'#e2553d',trade:'#3f6fb5',lux:'#8a4ab5'}[k];mc.fillRect(sx(s.x-1.6),sz(s.z-2.2),sx(3.2)-sx(0),sz(s.z+2.2)-sz(s.z-2.2));mc.fillStyle='#2a2118';mc.fillText(s.n.replace('Sạp ','').replace('Tiệm ',''),sx(s.x),sz(s.z)-14)}
  mc.fillStyle='#3a8fb5';mc.beginPath();mc.arc(sx(0),sz(78),6,0,6.28);mc.fill();mc.fillStyle='#2a2118';mc.fillText('↑ Nông trại',W/2,18);
  for(const p of V.P){if(p[0]===myId)continue;mc.fillStyle=(meta[p[0]]||{}).color||'#fff';mc.beginPath();mc.arc(sx(p[1]),sz(p[2]),5,0,6.28);mc.fill()}
  mc.save();mc.translate(sx(L.x),sz(L.z));mc.rotate(-L.yaw);mc.fillStyle=me.color;mc.strokeStyle='#111';mc.lineWidth=2;mc.beginPath();mc.moveTo(0,-10);mc.lineTo(7,7);mc.lineTo(0,3);mc.lineTo(-7,7);mc.closePath();mc.fill();mc.stroke();mc.restore();
}
const truffleMat=M(0x5a3a26,{roughness:.95}),deggMat=M(0xd8ecdf,{roughness:.5});
function eggMesh(i){if(i===TRUFI){const g=new THREE.Group();for(let k=0;k<3;k++){const s=mesh(new THREE.DodecahedronGeometry(.07+k*.01,0),truffleMat,(k-1)*.06,.02,(k%2)*.05,g)}g.userData.tr=1;return g}
  const e=new THREE.Mesh(eggGeo,i===DEGGI?deggMat:eggMat);if(i===DEGGI)e.scale.setScalar(1.2);return e}

/* ================== CHỢ LÀNG VUI HƠN: HOA ANH ĐÀO, VÒNG QUAY NGỰA GỖ, VÒNG QUAY MAY MẮN, NÉM VÒNG, XE CHÈ, BONG BÓNG ================== */
/* ---- cây hoa anh đào cổ thụ giữa chợ: tán hồng rợp bóng, cánh hoa rơi, ghế tròn quanh gốc ---- */
const SAK={};
{
  const g=new THREE.Group();g.position.set(SAKURA.x,0,SAKURA.z);scene.add(g);const bark=M(0x5a4038,{roughness:.95});
  mesh(new THREE.CylinderGeometry(.85,1.3,5.6,14),bark,0,2.8,0,g);mesh(new THREE.CylinderGeometry(1.35,1.45,.4,16),bark,0,.2,0,g);
  // rễ nổi quanh gốc
  for(let i=0;i<7;i++){const a=i/7*6.28+.3,r=mesh(new THREE.CylinderGeometry(.12,.3,1.6,6),bark,Math.cos(a)*1.1,.25,Math.sin(a)*1.1,g);r.rotation.set(Math.sin(a)*1.2,0,-Math.cos(a)*1.2)}
  // cành lớn vươn ra mọi hướng
  const bpts=[];for(let i=0;i<11;i++){const a=i/11*6.28+Math.random()*.3,L2=4+Math.random()*2.5,el=.45+Math.random()*.35,y0=4.4+Math.random()*1.4;
    const ex=Math.cos(a)*Math.cos(el)*L2,ey=y0+Math.sin(el)*L2,ez=Math.sin(a)*Math.cos(el)*L2,v=new THREE.Vector3(ex,ey-y0,ez),b=mesh(new THREE.CylinderGeometry(.14,.42,L2,8),bark,ex/2,y0+(ey-y0)/2,ez/2,g);b.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());bpts.push([ex,ey,ez])}
  const pinks=[0xffb7d0,0xf8a5c2,0xffc8dc,0xfde0ea,0xf497b8];const blob=new THREE.IcosahedronGeometry(1,1),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),pv=new THREE.Vector3(),sc=new THREE.Vector3();
  pinks.forEach((c,ci)=>{const N=30,im=new THREE.InstancedMesh(blob,M(c,{roughness:.8}),N);let n=0;
    for(let i=0;i<N;i++){let x,y,z;if(i%3===0){const P=bpts[(i+ci*7)%bpts.length];x=P[0]+(Math.random()-.5)*2.4;y=P[1]+(Math.random()-.3)*1.6;z=P[2]+(Math.random()-.5)*2.4}else{const a=Math.random()*6.28,r=Math.sqrt(Math.random())*8.2;x=Math.cos(a)*r;z=Math.sin(a)*r;y=8.6+Math.random()*3-r*r*.045}
      const s=1.3+Math.random()*1.3;q.setFromAxisAngle(new THREE.Vector3(0,1,0),Math.random()*6);sc.set(s,s*.7,s);pv.set(x,y,z);m4.compose(pv,q,sc);im.setMatrixAt(n++,m4)}
    im.castShadow=true;im.frustumCulled=false;g.add(im)});
  // thảm cánh hoa rụng dưới gốc
  const pt=textCanvas(256,256,(c,W,H)=>{c.clearRect(0,0,W,H);for(let i=0;i<700;i++){const r=Math.sqrt(Math.random())*124,a=Math.random()*6.28;c.fillStyle=`rgba(${240+Math.random()*15|0},${150+Math.random()*50|0},${180+Math.random()*40|0},${.5+Math.random()*.5})`;c.beginPath();c.ellipse(128+Math.cos(a)*r,128+Math.sin(a)*r,3,1.8,Math.random()*3,0,6.28);c.fill()}});
  const carpet=mesh(new THREE.CircleGeometry(9.5,40),new THREE.MeshStandardMaterial({map:pt,transparent:true,depthWrite:false,roughness:1}),0,.04,0,g);carpet.rotation.x=-Math.PI/2;
  // bồn đá và ghế tròn quanh gốc
  mesh(new THREE.CylinderGeometry(1.45,1.5,.45,24,1,true),M(0xbab4a8),0,.22,0,g);const soil=mesh(new THREE.CircleGeometry(1.45,24),M(0x6b4a30),0,.42,0,g);soil.rotation.x=-Math.PI/2;
  const wd=M(0xb5844a,{roughness:.8});for(let i=0;i<8;i++){const a=(i+.5)/8*6.28,b=new THREE.Group();b.position.set(Math.cos(a)*2.05,0,Math.sin(a)*2.05);b.rotation.y=-a+Math.PI/2;g.add(b);
    mesh(new THREE.BoxGeometry(1.55,.1,.5),wd,0,.45,0,b);for(const s of[-.6,.6])mesh(new THREE.BoxGeometry(.1,.42,.4),M(0x7a6a58),s,.21,0,b)}
  shadowAll(g);
  // cánh hoa rơi
  const N=220,pos=new Float32Array(N*3),geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const ptsM=new THREE.PointsMaterial({color:0xffb0cc,size:.12,transparent:true,opacity:.95,depthWrite:false});const pts=new THREE.Points(geo,ptsM);pts.frustumCulled=false;g.add(pts);
  const ph=Array.from({length:N},()=>[Math.random()*6.28,Math.random()*6,Math.random()*6,Math.random()*6.28]);
  Object.assign(SAK,{g,pos,geo,ph});
  const sg=signBoard('CÂY ANH ĐÀO TRĂM TUỔI',2.4,SAKURA.x,1.05,SAKURA.z+1.62);scene.add(sg);
}
/* ---- vòng quay ngựa gỗ ---- */
const CARO={};
{
  const g=new THREE.Group();g.position.set(CAROUSEL.x,0,CAROUSEL.z);scene.add(g);
  mesh(new THREE.CylinderGeometry(CAROUSEL.r,CAROUSEL.r+.1,.3,32),M(0xd8392b,{roughness:.6}),0,.15,0,g);mesh(new THREE.CylinderGeometry(CAROUSEL.r-.1,CAROUSEL.r-.1,.04,32),M(0xf6e7c8),0,.31,0,g);
  mesh(new THREE.CylinderGeometry(.35,.35,4.2,14),M(0xffd23f,{metalness:.5,roughness:.3}),0,2.2,0,g);
  const roof=new THREE.Group();roof.position.y=4.35;g.add(roof);const rc=[0xe2553d,0xffffff,0x3f8fd8,0xffffff,0xffd23f,0xffffff,0x6fbf4a,0xffffff];
  for(let i=0;i<8;i++)mesh(new THREE.ConeGeometry(CAROUSEL.r+.5,1.6,3,1,true,i*Math.PI/4,Math.PI/4),M(rc[i],{side:THREE.DoubleSide,roughness:.6}),0,.8,0,roof);
  for(let i=0;i<16;i++){const a=i/16*6.28;mesh(new THREE.SphereGeometry(.09,8,6),new THREE.MeshStandardMaterial({color:0xfff1c4,emissive:0xffc860,emissiveIntensity:.8}),Math.cos(a)*(CAROUSEL.r+.45),0,Math.sin(a)*(CAROUSEL.r+.45),roof)}
  mesh(new THREE.SphereGeometry(.3,12,10),M(0xffd23f,{metalness:.6,roughness:.3}),0,1.75,0,roof);
  const rot=new THREE.Group();g.add(rot);const horses=[];const hc=[0xffffff,0xf2c49a,0xffffff,0x9ac8f0,0xffffff,0xf4a6c8];
  for(let i=0;i<6;i++){const a=i/6*6.28,h=new THREE.Group();h.position.set(Math.cos(a)*2.4,0,Math.sin(a)*2.4);h.rotation.y=-a;rot.add(h);
    mesh(new THREE.CylinderGeometry(.04,.04,4,6),M(0xffd23f,{metalness:.6,roughness:.3}),0,2.2,0,h);const b=new THREE.Group();h.add(b);const hm=M(hc[i],{roughness:.5});
    const bd=mesh(new THREE.CapsuleGeometry(.22,.6,6,10),hm,0,1.05,0,b);bd.rotation.x=Math.PI/2;const nk=mesh(new THREE.CylinderGeometry(.1,.14,.5,8),hm,0,1.35,-.42,b);nk.rotation.x=-.6;
    mesh(new THREE.BoxGeometry(.2,.2,.42),hm,0,1.55,-.62,b);mesh(new THREE.BoxGeometry(.06,.28,.3),M(0x5a3a22),0,1.55,-.45,b);
    mesh(new THREE.BoxGeometry(.32,.08,.4),M(0xd8392b),0,1.3,0,b);for(const[x,z]of[[-.12,-.25],[.12,-.25],[-.12,.25],[.12,.25]]){const l=mesh(new THREE.CylinderGeometry(.05,.04,.5,6),hm,x,.72,z,b);l.rotation.x=z<0?-.5:.5}
    horses.push({h,b,a})}
  shadowAll(g);Object.assign(CARO,{g,rot,horses,ang:0});
  const sg=signBoard('NGỰA GỖ',1.4,CAROUSEL.x,.9,CAROUSEL.z-CAROUSEL.r-.35);sg.rotation.y=Math.PI;scene.add(sg);
}
const RIDE={on:false,slot:0};
function startRide(){let best=0,bd=1e9;CARO.horses.forEach((H,i)=>{const a=CARO.ang-H.a,x=CAROUSEL.x+Math.cos(a)*2.4,z=CAROUSEL.z-Math.sin(a)*2.4;const d=dist(L.x,L.z,x,z);if(d<bd){bd=d;best=i}});
  RIDE.on=true;RIDE.slot=best;myDance=12;if(SET.view==='fp'){danceFP=true;SET.view='tp';CAM.pitch=.3}toast('Yee-haw! 🎠 Đi lại để xuống ngựa.',1800);tone(660,.2,'triangle',.05,880)}
/* ---- vòng quay may mắn ---- */
const WHEEL={spin:0,rot:0,from:0,to:0,t:0,res:null};
{
  const g=new THREE.Group();g.position.set(FUN.wheel.x,0,FUN.wheel.z);g.rotation.y=Math.PI;scene.add(g);const wd=M(0x8a5a32);
  for(const s of[-1,1])mesh(new THREE.BoxGeometry(.18,3.4,.18),wd,s*1.5,1.7,-.4,g);mesh(new THREE.BoxGeometry(3.6,.2,1.4),M(0xd8392b),0,3.5,-.2,g);
  mesh(new THREE.BoxGeometry(2.2,.9,.6),wd,0,.45,.6,g);
  const lab=['10 xu','30 xu','3 ✨','🎁','2 🍞','100 xu','😅'],cols=['#e2553d','#ffd23f','#6fbf4a','#a98bff','#f2a93b','#ff7fb0','#8cc4ea'];
  const tx=textCanvas(512,512,(c,W,H)=>{const n=7;for(let i=0;i<n;i++){c.fillStyle=cols[i];c.beginPath();c.moveTo(256,256);c.arc(256,256,250,(i/n)*6.283-Math.PI/2,((i+1)/n)*6.283-Math.PI/2);c.closePath();c.fill();
      c.save();c.translate(256,256);c.rotate((i+.5)/n*6.283);c.fillStyle='#2a2118';c.font='bold 40px sans-serif';c.textAlign='center';c.fillText(lab[i],0,-160);c.restore()}
    c.lineWidth=10;c.strokeStyle='#fff';c.beginPath();c.arc(256,256,250,0,6.283);c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(256,256,28,0,6.283);c.fill()});
  const disc=mesh(new THREE.CircleGeometry(1.3,48),new THREE.MeshStandardMaterial({map:tx,roughness:.5}),0,1.95,-.28,g);
  mesh(new THREE.ConeGeometry(.14,.35,4),M(0xffffff),0,3.35,-.25,g).rotation.z=Math.PI;
  for(let i=0;i<12;i++){const a=i/12*6.28;mesh(new THREE.SphereGeometry(.07,6,4),new THREE.MeshStandardMaterial({color:0xfff1c4,emissive:0xffc860,emissiveIntensity:.8}),Math.cos(a)*1.42,1.95+Math.sin(a)*1.42,-.3,g)}
  shadowAll(g);WHEEL.disc=disc;const sg=signBoard('VÒNG QUAY MAY MẮN',2.2,0,0,0);sg.position.set(0,3.5,.52);g.add(sg);
}
function myWheelFree(){return WHEEL.free!==V.day}
/* ---- ném vòng ---- */
const TOSS={rings:[]};
{
  const g=new THREE.Group();g.position.set(FUN.toss.x,0,FUN.toss.z+.6);g.rotation.y=Math.PI;scene.add(g);const wd=M(0x8a5a32);
  mesh(new THREE.BoxGeometry(3.4,2.6,.15),M(0x3f6fb5),0,1.3,-1.4,g);mesh(new THREE.BoxGeometry(3,.9,.7),wd,0,.45,.6,g);
  for(let r=0;r<3;r++)mesh(new THREE.BoxGeometry(2.8,.08,.6),wd,0,.6+r*.65,-1.05,g);
  const bt=[0x2f8f3a,0x8a3a2a,0x3f6fb5];const bottles=[];for(let r=0;r<3;r++)for(let c=0;c<6;c++){const b=mesh(new THREE.CylinderGeometry(.07,.09,.32,10),M(bt[(r+c)%3],{roughness:.15,transparent:true,opacity:.9}),-1.1+c*.44,.8+r*.65,-1.05,g);mesh(new THREE.CylinderGeometry(.03,.04,.12,8),M(bt[(r+c)%3],{roughness:.15}),-1.1+c*.44,1.02+r*.65,-1.05,g);bottles.push(b)}
  for(let i=0;i<5;i++){const t=mesh(new THREE.TorusGeometry(.12,.025,6,14),M([0xe2553d,0xffd23f,0x6fbf4a,0xff7fb0,0xffffff][i]),-1+i*.5,.93,.7,g);t.rotation.x=Math.PI/2}
  shadowAll(g);TOSS.g=g;TOSS.bottles=bottles;const sg=signBoard('NÉM VÒNG TRÚNG CHAI',2.2,0,0,0);sg.position.set(0,2.85,-1.3);g.add(sg);
}
/* ---- xe chè và người bán bong bóng ---- */
{
  const g=new THREE.Group();g.position.set(FUN.che.x,0,FUN.che.z);g.rotation.y=Math.PI;scene.add(g);
  mesh(new THREE.BoxGeometry(1.8,.8,.9),M(0x3f8fd8,{roughness:.5}),0,.75,0,g);mesh(new THREE.BoxGeometry(1.9,.06,1),M(0xffffff),0,1.17,0,g);
  for(const s of[-1,1]){const w=mesh(new THREE.CylinderGeometry(.32,.32,.08,16),M(0x2a2a2a),s*.6,.32,.48,g);w.rotation.x=Math.PI/2}
  const cc=[0xd8392b,0x6fbf4a,0xf2d98a,0x8a5a32];for(let i=0;i<4;i++){mesh(new THREE.CylinderGeometry(.13,.13,.3,12),M(0xeef8ff,{transparent:true,opacity:.5,roughness:.05}),-.6+i*.4,1.35,-.1,g);mesh(new THREE.CylinderGeometry(.115,.115,.2,12),M(cc[i]),-.6+i*.4,1.3,-.1,g)}
  mesh(new THREE.CylinderGeometry(.03,.03,1.6,6),M(0xdddddd),.75,1.9,.3,g);const um=new THREE.Group();um.position.set(.75,2.7,.3);g.add(um);for(let i=0;i<8;i++)mesh(new THREE.ConeGeometry(1,.4,3,1,true,i*Math.PI/4,Math.PI/4),M(i%2?0xffffff:0xffd23f,{side:THREE.DoubleSide}),0,0,0,um);
  const v=buildChibi({color:'#ffd23f',hair:'#2a1a12'},'nonla,baba,none_a');v.g.position.set(0,0,-.9);g.add(v.g);MKTV.push({v,vendor:1,t:1});const lb=textSprite('Cô Út (chè ba màu)',{border:'#3f8fd8',px:34,h:.28});lb.position.set(0,2.1,-.9);g.add(lb);shadowAll(g);
  const sg=signBoard('CHÈ BA MÀU',1.4,0,0,0);sg.position.set(0,1.45,.47);sg.rotation.y=0;g.add(sg);
  // người bán bong bóng
  const b=new THREE.Group();b.position.set(FUN.balloon.x-.9,0,FUN.balloon.z);scene.add(b);const bv=buildChibi({color:'#ff7fb0',hair:'#5a3a22'},'cap,overall,none_a');bv.g.rotation.y=Math.PI;b.add(bv.g);MKTV.push({v:bv,vendor:1,t:2});
  const bc=[0xe2553d,0xffd23f,0x3f8fd8,0x6fbf4a,0xff7fb0,0xa98bff];window.__bvBal=[];for(let i=0;i<7;i++){const a=i/7*6.28,x=.35+Math.cos(a)*.35,z=Math.sin(a)*.35,y=2.6+Math.random()*.5;mesh(new THREE.CylinderGeometry(.006,.006,y-.9,3),M(0xffffff),(x+.3)/2,(y+.9)/2,z/2,b);
    const ba=mesh(new THREE.SphereGeometry(.22,12,10),M(bc[i%6],{roughness:.25}),x,y,z,b);ba.scale.y=1.2;window.__bvBal.push(ba)}
  const lb2=textSprite('Chú Tám (bong bóng)',{border:'#ff7fb0',px:34,h:.28});lb2.position.set(0,2.05,0);b.add(lb2);shadowAll(b);
}
/* ---- nghệ sĩ đường phố dưới gốc anh đào ---- */
const MUSIC={t:0,n:0};
{const v=buildChibi({color:'#a98bff',hair:'#2a1a12'},'beanie,hoodie,scarf');v.g.position.set(-3.4,0,81.9);v.g.rotation.y=Math.PI*.75;scene.add(v.g);
  const gt=new THREE.Group();gt.position.set(.1,.62,-.22);v.pivot.add(gt);mesh(new THREE.SphereGeometry(.15,12,8),M(0xb5603a),0,0,0,gt).scale.set(1,1.25,.4);mesh(new THREE.BoxGeometry(.05,.5,.04),M(0x3a2418),.0,.3,0,gt).rotation.z=-.2;gt.rotation.z=1.1;
  MUSIC.v=v;const hat=mesh(new THREE.CylinderGeometry(.18,.13,.12,12,1,true),M(0x2a2a2a,{side:THREE.DoubleSide}),-2.8,.06,81.3);
  const lb=textSprite('Anh Ba hát rong 🎸',{border:'#a98bff',px:34,h:.28});lb.position.set(0,2.05,0);v.g.add(lb);shadowAll(v.g)}
const MELODY=[523,587,659,784,659,587,523,440,392,440,523,587,659,659,587,523];
/* ---- bong bóng buộc theo người chơi ---- */
const BALC=[0,0xe2553d,0xffd23f,0x3f8fd8,0x6fbf4a,0xff7fb0,0xa98bff];
function syncBalloons(t){for(const p of V.P||[]){const a=AV[p[0]];if(!a)continue;const b=p[18]||0;
  if(a.balC!==b){if(a.balG){a.g.remove(a.balG);a.balG=null}a.balC=b;if(b){const g=new THREE.Group();mesh(new THREE.CylinderGeometry(.006,.006,1.3,3),M(0xffffff),0,.65,0,g);const s=mesh(new THREE.SphereGeometry(.26,14,12),M(BALC[b],{roughness:.2}),0,1.45,0,g);s.scale.y=1.2;mesh(new THREE.ConeGeometry(.05,.08,6),M(BALC[b]),0,1.13,0,g);g.position.set(.32,1.05,.1);a.g.add(g);a.balG=g}}
  if(a.balG){a.balG.rotation.z=Math.sin(t*1.3+p[1])*.12;a.balG.rotation.x=Math.cos(t*1.1+p[2])*.1}}}
/* ---- hoa trang trí mua ở Sạp hoa ---- */
const FLOWW={fpots:new THREE.Group(),tulip:new THREE.Group(),bougain:new THREE.Group()};
{const fc=[0xe2553d,0xffd23f,0xff7fb0,0xa98bff,0xffffff,0xff8a3a];
  for(let i=0;i<10;i++){const p=new THREE.Group();p.userData.i=i;FLOWW.fpots.add(p);mesh(new THREE.CylinderGeometry(.2,.15,.3,10),M(0xb5603a),0,.15,0,p);mesh(new THREE.SphereGeometry(.2,8,6),M(0x4f8f2f),0,.38,0,p);for(let k=0;k<5;k++)mesh(new THREE.SphereGeometry(.07,6,4),M(fc[(i+k)%6]),Math.cos(k*1.3)*.15,.5,Math.sin(k*1.3)*.15,p)}
  for(let i=0;i<40;i++){const a=i/40*6.28,r=1.3+(i%2)*.25,x=WELL.x+Math.cos(a)*r,z=WELL.z+Math.sin(a)*r;mesh(new THREE.CylinderGeometry(.012,.012,.35,4),M(0x4f8f2f),x,.17,z,FLOWW.tulip);const h=mesh(new THREE.CapsuleGeometry(.05,.07,3,6),M([0xe2553d,0xffd23f,0xff7fb0,0xffffff][i%4]),x,.4,z,FLOWW.tulip)}
  const bg=FLOWW.bougain;for(const s of[-1,1])mesh(new THREE.BoxGeometry(.14,3,.14),M(0x6b4a2f),s*2.2,1.5,WB.z2+.8,bg);for(let i=0;i<=18;i++){const t=i/18*Math.PI,x=Math.cos(t)*2.2,y=3+Math.sin(t)*1.1;mesh(new THREE.SphereGeometry(.28,8,6),M(0x3f7f2a),x,y,WB.z2+.8,bg);mesh(new THREE.SphereGeometry(.2,8,6),M([0xe0368a,0xf25aa5,0xff8fc8][i%3]),x+.1,y+.1,WB.z2+.6,bg)}
  for(let y=.4;y<3;y+=.4)for(const s of[-1,1]){mesh(new THREE.SphereGeometry(.2,8,6),M(0x3f7f2a),s*2.2,y,WB.z2+.8,bg);mesh(new THREE.SphereGeometry(.13,8,6),M(0xe0368a),s*2.2+.08,y+.12,WB.z2+.62,bg)}
  for(const k in FLOWW){FLOWW[k].visible=false;scene.add(FLOWW[k]);shadowAll(FLOWW[k])}}
Object.assign(MKMODEL,{
  fishbox(){const g=new THREE.Group();mesh(new THREE.BoxGeometry(.9,.25,.6),M(0x8a5a32),0,.13,0,g);for(let i=0;i<5;i++){const f=mesh(new THREE.SphereGeometry(.1,8,6),M([0x8aa0b0,0xd9822a,0xc8c0b0,0xd8392b,0xffc83a][i]),-.32+i*.16,.3,0,g);f.scale.set(2.2,.6,.8);f.rotation.y=.3*i}return g},
  bait(){const g=new THREE.Group();mesh(new THREE.CylinderGeometry(.2,.18,.3,14),M(0x6b4a2f),0,.15,0,g);for(let i=0;i<6;i++){const w=mesh(new THREE.TorusGeometry(.06,.02,5,10,Math.PI*1.4),M(0xe88a9a),Math.cos(i)*.1,.32,Math.sin(i)*.1,g);w.rotation.set(Math.random()*3,Math.random()*3,0)}return g},
  bouquet(){const g=new THREE.Group();const c=mesh(new THREE.ConeGeometry(.22,.6,10,1,true),M(0xf2e3c4,{side:THREE.DoubleSide}),0,.3,0,g);c.rotation.x=Math.PI;for(let i=0;i<9;i++)mesh(new THREE.SphereGeometry(.09,8,6),M([0xe2553d,0xff7fb0,0xffffff][i%3]),Math.cos(i*.7)*.15,.62+Math.sin(i*1.9)*.06,Math.sin(i*.7)*.15,g);return g},
  fpots(){const g=new THREE.Group();FLOWW.fpots.children.slice(0,4).forEach((p,i)=>{const c=p.clone();c.position.set(i*.6-.9,0,0);g.add(c)});return g},
  tulip(){const g=new THREE.Group();for(let i=0;i<16;i++){const a=i/16*6.28,x=Math.cos(a)*.7,z=Math.sin(a)*.7;mesh(new THREE.CylinderGeometry(.012,.012,.35,4),M(0x4f8f2f),x,.17,z,g);mesh(new THREE.CapsuleGeometry(.05,.07,3,6),M([0xe2553d,0xffd23f,0xff7fb0,0xffffff][i%4]),x,.4,z,g)}return g},
  bougain(){const c=FLOWW.bougain.clone();c.visible=true;c.position.z=-(WB.z2+.8);return c}
});
/* ---- cập nhật ---- */
function updMarketFun(dt,t){
  if(!V)return;const up=curUp();
  syncBalloons(t);
  for(const k in FLOWW)FLOWW[k].visible=!!up[k];
  if(up.fpots){const h=houseRect(up);FLOWW.fpots.children.forEach((p,i)=>{const L1=i<5,x=L1?h.x1+.5+i*((-8.3-h.x1-.5)/4):-5.7+(i-5)*((h.x2-.5+5.7)/4);p.position.set(x,0,h.z2+.32)})}
  if(L.z<40&&!RIDE.on)return;
  // anh đào: cánh hoa rơi
  for(let i=0;i<SAK.ph.length;i++){const q=SAK.ph[i];q[1]-=dt*.75;if(q[1]<.05){q[1]=6+Math.random()*4.5;q[0]=Math.random()*6.28;q[2]=Math.random()*8.5}const sw=Math.sin(t*1.5+q[3])*.4;SAK.pos[i*3]=Math.cos(q[0])*q[2]+sw;SAK.pos[i*3+1]=q[1];SAK.pos[i*3+2]=Math.sin(q[0])*q[2]+Math.cos(t+q[3])*.3}
  SAK.geo.attributes.position.needsUpdate=true;
  // vòng quay ngựa gỗ
  CARO.ang+=dt*.45;CARO.rot.rotation.y=CARO.ang;CARO.horses.forEach((H,i)=>H.b.position.y=Math.sin(t*2+i*1.3)*.22);
  if(RIDE.on){if(myDance!==12){RIDE.on=false;L.y=0;const a=CARO.ang-CARO.horses[RIDE.slot].a;L.x=CAROUSEL.x+Math.cos(a)*(CAROUSEL.r+.7);L.z=CAROUSEL.z-Math.sin(a)*(CAROUSEL.r+.7)}
    else{const H=CARO.horses[RIDE.slot],a=CARO.ang-H.a;L.x=CAROUSEL.x+Math.cos(a)*2.4;L.z=CAROUSEL.z-Math.sin(a)*2.4;L.y=.62+H.b.position.y;L.vy=0;L.yaw=a;}}
  // vòng quay may mắn
  if(WHEEL.spin){WHEEL.t+=dt/2.6;const k=Math.min(1,WHEEL.t),e=1-Math.pow(1-k,3);WHEEL.disc.rotation.z=WHEEL.from+(WHEEL.to-WHEEL.from)*e;if(Math.floor(e*28)!==WHEEL.tick){WHEEL.tick=Math.floor(e*28);tone(1200,.03,'square',.02)}
    if(k>=1){WHEEL.spin=0;if(WHEEL.res){toast(WHEEL.res,3200);WHEEL.res.includes('may mắn lần sau')?tone(200,.4,'sawtooth',.04,120):SFX.order();WHEEL.res=null}}}
  // ném vòng: vòng bay
  for(const r of TOSS.rings){r.t+=dt/.8;const k=Math.min(1,r.t);r.m.position.set(r.x0+(r.x1-r.x0)*k,r.y0+(r.y1-r.y0)*k+Math.sin(k*Math.PI)*1.6,r.z0+(r.z1-r.z0)*k);r.m.rotation.x=Math.PI/2+k*8;
    if(k>=1&&!r.done){r.done=1;r.m.rotation.x=Math.PI/2;if(r.win){tone(880,.15,'triangle',.06,1320);burst(r.x1,r.z1,0xffd23f,10,r.y1)}else tone(300,.12,'square',.03,200)}if(r.t>3){scene.remove(r.m);r.dead=1}}
  TOSS.rings=TOSS.rings.filter(r=>!r.dead);
  // bong bóng người bán đung đưa
  window.__bvBal.forEach((b,i)=>b.position.y+=Math.sin(t*1.5+i)*.002);
  // nhạc của anh hát rong
  const md=dist(L.x,L.z,-3.4,81.9);MUSIC.v.arms[1].rotation.x=-.9+Math.sin(t*10)*.25;MUSIC.v.arms[0].rotation.x=-1.2;MUSIC.v.head.rotation.z=Math.sin(t*2)*.12;MUSIC.v.pivot.position.y=Math.abs(Math.sin(t*2))*.03;
  if(md<12){MUSIC.t-=dt;if(MUSIC.t<=0){MUSIC.t=.42;const f=MELODY[MUSIC.n++%MELODY.length],vol=.035*(1-md/12);tone(f,.38,'triangle',vol);if(MUSIC.n%4===1)tone(f/2,.6,'sine',vol*.8)}}
}
function mktFunEv(e){
  if(e.k==='wheel'){if(e.id===myId&&e.free)WHEEL.free=V.day;const n=7,target=((e.pi+.5)/n)*Math.PI*2;WHEEL.from=WHEEL.disc.rotation.z;let to=target;while(to>WHEEL.from-Math.PI*8)to-=Math.PI*2;WHEEL.to=to;WHEEL.t=0;WHEEL.spin=1;WHEEL.tick=-1;
    const nm=(meta[e.id]||{}).name||'Ai đó';WHEEL.res=(e.id===myId?'🎡 Bạn quay trúng: ':'🎡 '+nm+' quay trúng: ')+WHEELP[e.pi].n+(e.pi===6?' 😅':'!');}
  if(e.k==='toss'){const p=(V.P||[]).find(q=>q[0]===e.id);if(p){const m=mesh(new THREE.TorusGeometry(.16,.03,6,14),M([0xe2553d,0xffd23f,0x6fbf4a,0xff7fb0][Math.random()*4|0]),p[1],1.3,p[2]);const B=TOSS.bottles[Math.random()*TOSS.bottles.length|0],wp=new THREE.Vector3();B.getWorldPosition(wp);
      TOSS.rings.push({m,x0:p[1],y0:1.3,z0:p[2],x1:e.win?wp.x:wp.x+(Math.random()-.5)*1.2,y1:e.win?wp.y-.1:.5,z1:e.win?wp.z:wp.z+(Math.random()-.5)*1.2,t:0,win:e.win})}
    if(e.id===myId)setTimeout(()=>toast(e.win?'🎯 Trúng rồi! Nhận '+e.n+'!':'Trượt mất rồi… thử lại nhé!',2200),800)}
  if(e.k==='che'){popText(e.x,2,e.z,'🍧 +30 sức · chạy nhanh!','#3f8fd8');if(e.id===myId)toast('Chè ba màu mát lạnh! Chạy nhanh hơn trong 45 giây 🏃',2200)}
  if(e.k==='balloon'&&e.id===myId){toast('🎈 Bong bóng mới buộc theo bạn rồi!',1800);tone(700,.15,'sine',.05,1000)}
  if(e.k==='sellfish'){if(e.id===myId){toast('Dì Bảy mua '+e.n+' con cá giá cao: +'+e.c+' xu vào quỹ!',2500);SFX.deliver()}}
  if(e.k==='bouquet'){popText(e.x,2.2,e.z,'💐 ❤️','#e0368a',true);burst(e.x,e.z,0xff7fb0,14,1.5);if(e.id===myId)toast(e.n?'Bạn tặng hoa cho '+e.n+' người bạn: ai cũng được +15 sức lực 💐':'Bạn tự tặng hoa cho mình (+5 sức). Đứng gần bạn bè để tặng nhé!',2500)}
}
/* ================== CHỢ GIA SÚC · PHỐ THỊ · XE CỘ · LÊN LẦU ================== */
/* ---- chợ gia súc ---- */
const LIVSHOW=[];
{
  const dirt=M(0xb89a6a,{roughness:1});const gp=mesh(new THREE.PlaneGeometry(LIV.x2-LIV.x1,LIV.z2-LIV.z1),dirt,(LIV.x1+LIV.x2)/2,.03,(LIV.z1+LIV.z2)/2);gp.rotation.x=-Math.PI/2;gp.receiveShadow=true;
  const cp=mesh(new THREE.PlaneGeometry(LIVC.x2-LIVC.x1+1,LIVC.z2-LIVC.z1),dirt,(LIVC.x1+LIVC.x2)/2,.035,(LIVC.z1+LIVC.z2)/2);cp.rotation.x=-Math.PI/2;
  const fw=M(0x8a5a32,{roughness:.9});
  fenceSet([[LIV.x1,LIV.z1,LIV.x2,LIV.z1],[LIV.x1,LIV.z2,LIV.x2,LIV.z2],[LIV.x2,LIV.z1,LIV.x2,LIV.z2],[LIV.x1,LIV.z1,LIV.x1,LIVC.z1],[LIV.x1,LIVC.z2,LIV.x1,LIV.z2]],fw,scene,1.1);
  for(const k in LIVPEN){const P=LIVPEN[k];fenceSet([[P.x1,P.z1,P.x2,P.z1],[P.x1,P.z1,P.x1,P.z2],[P.x2,P.z1,P.x2,P.z2],[P.x1,P.z2,(P.x1+P.x2)/2-1,P.z2],[(P.x1+P.x2)/2+1,P.z2,P.x2,P.z2]],M(0xf2efe6),scene,1);
    const lab={pig:'HEO',sheep:'CỪU',cow:'BÒ SỮA',chick:'GÀ'}[k];const sg=signBoard(lab+' GIỐNG',1.4,(P.x1+P.x2)/2,1.4,P.z2+.12);scene.add(sg);
    const tr=mesh(new THREE.BoxGeometry(1.6,.35,.5),M(0x7a5a3a),P.x1+1.4,.18,P.z1+.8);tr.castShadow=true;
    for(let i=0;i<(k==='chick'?5:k==='cow'?2:3);i++){const m=k==='pig'?makePig():k==='sheep'?makeSheep():k==='cow'?makeCow():makeChicken();scene.remove(m);scene.add(m);const x=P.x1+1.5+Math.random()*(P.x2-P.x1-3),z=P.z1+1.5+Math.random()*(P.z2-P.z1-3);m.position.set(x,0,z);LIVSHOW.push({m,P,x,z,tx:x,tz:z,t:Math.random()*4,yaw:0})}}
  for(const[x,z]of[[38,80],[40,81],[62,80],[64,81.5]]){const b=mesh(new THREE.CylinderGeometry(.55,.55,1,14),M(0xe6c86a,{roughness:1}),x,.6,z);b.rotation.z=Math.PI/2;b.castShadow=true}
  // cổng chợ gia súc
  const gt=new THREE.Group();gt.position.set(LIV.x1,0,(LIVC.z1+LIVC.z2)/2);scene.add(gt);for(const s of[-1,1])mesh(new THREE.BoxGeometry(.35,3.6,.35),fw,0,1.8,s*3.6,gt);mesh(new THREE.BoxGeometry(.4,.35,7.6),fw,0,3.6,0,gt);shadowAll(gt);
  const sg=signBoard('CHỢ GIA SÚC',2.4,LIV.x1-.25,3.15,(LIVC.z1+LIVC.z2)/2);sg.rotation.y=-Math.PI/2;scene.add(sg);
  // người đi chợ gia súc
  for(let i=0;i<3;i++){const v=buildChibi({color:['#b5603a','#6fbf4a','#3f8fd8'][i],hair:'#2a1a12'},['straw,overall,none_a','nonla,baba,none_a','cap,tee,none_a'][i]);v.g.position.set(40+i*6,0,80);scene.add(v.g);MKTV.push({v,x:40+i*6,z:80,tx:44,tz:80,t:0,ph:0,area:'liv'})}
}
function updLiv(dt,t){
  if(L.x<MKT.x2-8)return;
  for(const a of LIVSHOW){a.t-=dt;if(a.t<=0){a.t=2+Math.random()*4;a.tx=a.P.x1+1.2+Math.random()*(a.P.x2-a.P.x1-2.4);a.tz=a.P.z1+1.2+Math.random()*(a.P.z2-a.P.z1-2.4)}
    const d=dist(a.x,a.z,a.tx,a.tz),mv=d>.2&&a.t<2.5;if(mv){const s=Math.min(.6*dt,d);a.x+=(a.tx-a.x)/d*s;a.z+=(a.tz-a.z)/d*s;a.yaw=Math.atan2(-(a.tx-a.x),-(a.tz-a.z))}
    a.m.position.set(a.x,0,a.z);let dy=a.yaw-a.m.rotation.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));a.m.rotation.y+=dy*Math.min(1,dt*5);if(a.m.userData.legs)animBody(a.m,mv,t,dt)}
}
/* ---- Phố thị ---- */
const CITYV={markers:[],peds:[]};
{
  const asph=M(0x4a4d52,{roughness:.95}),side=M(0xbdb8ae,{roughness:.9}),line=M(0xf4f0e0,{roughness:.6});
  const plane=(w,d,m,x,z,y=.04)=>{const p=mesh(new THREE.PlaneGeometry(w,d),m,x,y,z);p.rotation.x=-Math.PI/2;p.receiveShadow=true;return p};
  plane(8,CITY.z2-CITY.z1,asph,CX,(CITY.z1+CITY.z2)/2);for(const x of[-28,28])plane(6,CITY.z2-CITY.z1-6,asph,CX+x,(CITY.z1+CITY.z2)/2+3);
  for(const S of STREETS){plane(CITY.x2-CITY.x1,8,asph,CX,S.z,.045);plane(CITY.x2-CITY.x1,1.6,side,CX,S.z-4.8,.05);plane(CITY.x2-CITY.x1,1.6,side,CX,S.z+4.8,.05)}
  plane(1.6,CITY.z2-CITY.z1,side,CX-4.8,(CITY.z1+CITY.z2)/2,.05);plane(1.6,CITY.z2-CITY.z1,side,CX+4.8,(CITY.z1+CITY.z2)/2,.05);
  // vạch kẻ đường
  const dashes=[];for(let z=CITY.z1;z<CITY.z2;z+=4)dashes.push([CX,z,0]);for(const S of STREETS)for(let x=CITY.x1;x<CITY.x2;x+=4)if(Math.abs(x-CX)>5)dashes.push([x,S.z,1]);
  const dg=new THREE.PlaneGeometry(.18,1.8);dg.rotateX(-Math.PI/2);const di=new THREE.InstancedMesh(dg,line,dashes.length),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),sc=new THREE.Vector3(1,1,1),e=new THREE.Euler();
  dashes.forEach(([x,z,r],i)=>{e.set(0,r?Math.PI/2:0,0);q.setFromEuler(e);v.set(x,.06,z);m4.compose(v,q,sc);di.setMatrixAt(i,m4)});scene.add(di);
  const glass=M(0x3d5f7a,{roughness:.1,metalness:.3}),wh=M(0xf6f3ea);
  // cây xăng
  const gs=new THREE.Group();gs.position.set(GAS.x,0,GAS.z);scene.add(gs);for(const[x,z]of[[-2.5,-1.5],[2.5,-1.5],[-2.5,1.5],[2.5,1.5]])mesh(new THREE.BoxGeometry(.25,3.4,.25),wh,x,1.7,z,gs);
  mesh(new THREE.BoxGeometry(6,.35,4),M(0xd8392b),0,3.5,0,gs);for(const x of[-1,1]){mesh(new THREE.BoxGeometry(.6,1.3,.45),M(0xffd23f),x,.65,0,gs);mesh(new THREE.BoxGeometry(.4,.3,.05),M(0x1a1a1a),x,1,-.24,gs)}
  mesh(new THREE.BoxGeometry(3,2.6,2.4),M(0xf2efe6),0,1.3,-3.4,gs);mesh(new THREE.BoxGeometry(1.2,.9,.05),glass,0,1.5,-2.18,gs);shadowAll(gs);const gsg=signBoard('CÂY XĂNG',1.8,GAS.x,3.5,GAS.z+2.05);scene.add(gsg);
  // công viên nhỏ
  for(const[x,z]of[[-18,116],[-12,118],[-8,115],[-22,119]].map(([a,b])=>[a+CX,b+CZ])){const t=new THREE.Group();t.position.set(x,0,z);scene.add(t);mesh(new THREE.CylinderGeometry(.16,.22,2,7),M(0x6b4a2f),0,1,0,t);for(const[a,b,c,r]of[[0,2.6,0,1.2],[.5,2.3,.3,.8]])mesh(new THREE.IcosahedronGeometry(r,1),M(0x4f8f2f),a,b,c,t);shadowAll(t)}
  {const st=new THREE.Group();st.position.set(CX-15,0,116.5+CZ);scene.add(st);mesh(new THREE.CylinderGeometry(.9,1,.5,16),M(0xbab4a8),0,.25,0,st);mesh(new THREE.SphereGeometry(.55,14,10),M(0xd9a520,{metalness:.6,roughness:.3}),0,1.05,0,st);shadowAll(st)}
  // đèn đường
  const lampPos=[];for(let z=CITY.z1+4;z<CITY.z2;z+=12)for(const x of[-5.4,5.4])lampPos.push([x+CX,z]);for(const S of STREETS)for(let x=-40;x<=40;x+=16)if(Math.abs(x)>8)lampPos.push([x+CX,S.z-5.4]);
  for(const[x,z]of lampPos){const l=DECOB.lamps();l.position.set(x,0,z);l.rotation.y=x<CX?0:Math.PI;scene.add(l)}
  // người đi bộ trên vỉa hè
  const outs=['cap,tee,backpack','bow,dress,none_a','beanie,hoodie,none_a','straw,overall,none_a','flower,tee,glasses'];
  for(let i=0;i<5;i++){const v=buildChibi({color:['#3f8fd8','#ff7fb0','#6fbf4a','#ffd23f','#a98bff'][i],hair:['#2a1a12','#5a3a22','#e0c070'][i%3]},outs[i]);scene.add(v.g);const S=STREETS[i%3];CITYV.peds.push({v,x:CX-30+i*14,z:S.z-4.8,dir:i%2?1:-1,S,ph:0})}
}
function updCity(dt,t){
  if(!V)return;const jb=V.JB||[];CITYV.markers.forEach((m,i)=>{const on=jb.some(j=>j[1]===i);m.mk.visible=on;m.ring.visible=on;if(on){m.mk.position.y=(m.mk.userData.y0||5.8)+Math.sin(t*3+i)*.25;m.ring.material.opacity=.5+Math.sin(t*4)*.3}});
  if(L.x<CITY.x1-30)return;
  for(const p of CITYV.peds){p.x+=p.dir*dt*1.1;if(p.x>CX+40||p.x<CX-40)p.dir*=-1;p.v.g.position.set(p.x,0,p.z);p.v.g.rotation.y=p.dir>0?-Math.PI/2:Math.PI/2;p.ph+=dt*7;const s=Math.sin(p.ph)*.6;p.v.legs[0].rotation.x=s;p.v.legs[1].rotation.x=-s;p.v.arms[0].rotation.x=-s;p.v.arms[1].rotation.x=s}
}
/* ---- bảng "Giao tận nhà" ---- */
const jobBox=document.createElement('div');jobBox.id='jobBox';jobBox.className='qcard';
{const st=document.createElement('style');st.textContent=`#jobBox{font-size:13px;display:none}
#jobBox b{font-size:14px}#jobBox .jl{margin-top:4px;line-height:1.35}#jobBox .ok{color:#2f7a2f;font-weight:700}#jobBox .fu{margin-top:6px;font-weight:700}
body.hud-none #jobBox{display:none!important}`;document.head.appendChild(st)}
let jobKey='';
function updJobBox(){
  if(!V||V.s<1){jobBox.style.display='none';return}const p=myP();if(!p)return;const jb=V.JB||[],bag=p[6];
  const vh=myVeh,fuel=p[22];const key=JSON.stringify(jb)+'|'+bag.join()+'|'+vh+'|'+fuel;if(key===jobKey)return;jobKey=key;
  if(!jb.length){jobBox.style.display='none';return}jobBox.style.display='block';
  let h='';if(jb.length){h+='<b>📦 Giao tận nhà ở Phố thị</b>';for(const[id,hi,q,tl,r]of jb){const H=CITYH[hi],ok=q.every(([i,n])=>bag[i]>=n);
    h+=`<div class="jl${ok?' ok':''}">${ok?'✓ ':''}Nhà số ${H.n} · ${H.st}<br>${q.map(([i,n])=>n+ITE[i]).join(' ')} · ${r} xu · còn ${Math.floor(tl/60)}:${String(tl%60).padStart(2,'0')}</div>`}}
  jobBox.innerHTML=h;
}
/* ---- xe cộ ---- */
let myVeh=0,vehWarnT=0,engT=0;
function inHouse(x,z){const h=houseRect(curUp());return x>h.x1&&x<h.x2&&z>h.z1&&z<h.z2}
function onRoadAt(x,z){if(onPath(x,z)||inBox(x,z,ROAD)||ROADS.some(B=>inBox(x,z,B))||inBox(x,z,MKT)||inBox(x,z,LIV)||inBox(x,z,LIVC)||inBox(x,z,FP))return true;
  if(inBox(x,z,CITY))return Math.abs(x-CX)<5.6||Math.abs(Math.abs(x-CX)-28)<3.2||STREETS.some(S=>Math.abs(z-S.z)<5.6);return false}
function toggleVeh(){vehF()}
function toggleVehOld(){const p=myP();if(!p)return;const own=p[21]||0,list=[0,1,2,3].filter(v=>v===0||own>>v&1);
  if(list.length===1){toast('Bạn chưa có xe. Mua ở Gara xe Ba Tèo ngay ngã tư (xe đạp, xe máy, máy cày).',2600);return}
  if(!myVeh&&(inHouse(L.x,L.z)||L.fl>0)){toast('Không lái xe trong nhà được!',1500);return}if(myDance)stopDance();
  myVeh=list[(list.indexOf(myVeh)+1)%list.length];
  if(myVeh){const V2=VEH[myVeh];toast(V2.e+' Lên '+V2.n+': '+(myVeh===2?'chạy nhanh trên đường, nhớ đổ xăng':myVeh===3?'thùng xe chứa thêm 15 món':'chạy được mọi nơi')+' · F để đổi/xuống xe',2400);tone(myVeh===1?1400:120,.15,myVeh===1?'sine':'sawtooth',.05,myVeh===1?1700:160)}
  else toast('Đã xuống xe',1000)}
function vehFactor(){if(!myVeh)return 1;const p=myP();const V2=VEH[myVeh];
  if(myVeh===2){const road=onRoadAt(L.x,L.z),fuel=p?p[22]:0;if(fuel<=0){warnV('Xe máy hết xăng! Dắt bộ tới cây xăng ngoài Phố thị để đổ (5 xu).');return .8}if(!road){warnV('Xe máy chỉ chạy nhanh trên đường. Vào ruộng thì chạy chậm.');return 1}return V2.sp}
  if(myVeh===3){if(inBox(L.x,L.z,MKT)||inBox(L.x,L.z,CITY)||inBox(L.x,L.z,FP)){warnV('Máy cày vào chợ, phố, khu vui chơi thì phải chạy chậm.');return 1}return V2.sp}
  return V2.sp}
function warnV(m){const n=performance.now();if(n-vehWarnT>6000){vehWarnT=n;toast(m,2200)}}
function vehCheck(dt,moving){if(myVeh&&(inHouse(L.x,L.z)||L.fl>0||sleeping()||!(myP()&&(myP()[21]>>myVeh&1)))){vehOff(true)}else if(myVeh)VLAST.x=L.x,VLAST.z=L.z,VLAST.y=L.yaw;
  if(myVeh&&moving&&myVeh!==1){engT-=dt;if(engT<=0){engT=.11;tone(myVeh===2?95:60,.12,'sawtooth',.018,myVeh===2?110:70)}}}
function vehPose(a,v,t,dt){
  {const gx=a.g.position.x,gz=a.g.position.z;a.vehMv=Math.min(12,Math.hypot(gx-(a._vx??gx),gz-(a._vz??gz))/Math.max(dt,1e-3));a._vx=gx;a._vz=gz}
  if(a.vehC!==v){if(a.vehG){a.g.remove(a.vehG);a.vehG=null}a.vehC=v;if(v){a.vehG=VEHMODEL[v]();shadowAll(a.vehG);a.g.add(a.vehG)}}
  if(!v)return;const u=a.vehG.userData,P=a.pivot,mv=a.vehMv||0;P.position.y=u.seat-.42;P.position.z=v===3?.2:.05;P.rotation.x=v===1?-.18:-.08;
  a.legs[0].rotation.x=a.legs[1].rotation.x=v===1?-1.1+Math.sin(t*9)*.5*Math.min(1,mv):-1.3;if(v===1&&mv>.1){a.legs[0].rotation.x=-1.1+Math.sin(t*9)*.5;a.legs[1].rotation.x=-1.1-Math.sin(t*9)*.5}
  a.arms[0].rotation.x=a.arms[1].rotation.x=-1.25;a.arms[0].rotation.z=.15;a.arms[1].rotation.z=-.15;
  for(const w of u.wh)w.rotation.x-=mv*dt*3}
/* ---- lên lầu ---- */
L.fl=0;
const STAIR={H2gach:{x:-2.95,z:-6.6,ex:-4.15},H3bt:{x:-2.05,z:-7.3,ex:-3.25}};
const UPF=()=>{const st=houseStyle(curUp());return st&&STAIR[st.k]?st.k:null};
const floorH=()=>houseRect(curUp()).h+.135;
const UPBALC={H2gach:{x1:-8.3,x2:-5.7,dz:1.05},H3bt:{x1:-9.5,x2:-4.5,dz:1.95}};
const UPSITS={H2gach:[[-9.6,-4.6,Math.PI,'Ngồi ghế lười'],[-5.6,-8.35,0,'Ngồi bàn học']],H3bt:[[-9.2,-6.55,0,'Ngồi sofa xem TV'],[-7.8,-6.55,0,'Ngồi sofa xem TV']]};
function nearStair(){const k=UPF();if(!k||!inHouse(L.x,L.z))return null;const S=STAIR[k];return dist(L.x,L.z,S.x,S.z)<1.5?S:null}
function upAllowed(x,z){const k=UPF();if(!k)return false;const h=houseRect(curUp()),B=UPBALC[k];if(x>h.x1+.3&&x<h.x2-.3&&z>h.z1+.3&&z<h.z2-.25)return true;return x>B.x1&&x<B.x2&&z>=h.z2-.3&&z<h.z2+B.dz}
function stairE(){const S=nearStair();if(!S)return false;if(myVeh){vehOff(true)}if(myDance)stopDance();
  if(L.fl>0){L.fl=0;L.x=S.ex;L.z=S.z;toast('Xuống tầng trệt',900)}else{L.fl=floorH();L.x=S.ex;L.z=S.z;toast('Lên lầu! Ra cửa trước là tới ban công 🌇',1600)}
  for(let i=0;i<6;i++)setTimeout(()=>SFX.step(),i*90);return true}
function upLook(){if(nearStair())return{t:'E: Xuống cầu thang'};const k=UPF();if(!k)return null;
  for(const s of UPSITS[k])if(dist(L.x,L.z,s[0],s[1])<1.3&&!myDance)return{t:'E: '+s[3]};
  if(k==='H3bt'){if(dist(L.x,L.z,-3.6,-8.6)<1.4)return{t:'E: Chơi máy game điện tử 🕹️'};if(dist(L.x,L.z,-4.6,-6.2)<1.9)return{t:'E: Đánh một cơ bi-a 🎱'};if(dist(L.x,L.z,-8.8,houseRect(curUp()).z2+.9)<1.3)return{t:'E: Ngắm cảnh bằng kính thiên văn 🔭'}}
  if(k==='H2gach'&&dist(L.x,L.z,-9.8,-8.2)<1.6)return{t:'Giường phòng trên lầu, êm quá!'};
  return{t:'Đang ở trên lầu · ra cửa trước để đứng ngoài ban công'}}
function upE(){const k=UPF();if(!k)return false;
  for(const s of UPSITS[k])if(dist(L.x,L.z,s[0],s[1])<1.3&&!myDance){L.x=s[0];L.z=s[1];L.yaw=s[2];CAM.yaw=s[2];myDance=12;if(SET.view==='fp'){danceFP=true;SET.view='tp';CAM.pitch=.3}toast('Ngồi nghỉ chút… (hồi sức nhanh)',1400);return true}
  if(k==='H3bt'){if(dist(L.x,L.z,-3.6,-8.6)<1.4){const sc=Math.floor(Math.random()*9000)+1000;toast('🕹️ Bạn chơi game xếp hình được '+sc+' điểm!'+(sc>9000?' KỶ LỤC!':''),2200);for(let i=0;i<5;i++)tone(400+i*120,.08,'square',.03,600+i*120,i*.09);return true}
    if(dist(L.x,L.z,-4.6,-6.2)<1.9){const r=Math.random();toast(r<.4?'🎱 Cú đánh đẹp! Bi lọt lỗ!':r<.8?'🎱 Trượt rồi, bi lăn lòng vòng…':'🎱 Ăn ba bi một lúc! Siêu đỉnh!',1800);noise(.08,.1,3000);return true}
    if(dist(L.x,L.z,-8.8,houseRect(curUp()).z2+.9)<1.3){const n=isNightH(V.hr);toast(n?'🔭 Bầu trời đầy sao, thấy cả Sao Hôm lấp lánh!':'🔭 Nhìn thấy tận Chợ Làng và cây anh đào hồng phía xa!',2400);return true}}
  return false}
function upMove(ox,oz){if(L.fl>0&&!upAllowed(L.x,L.z)){L.x=ox;L.z=oz}if(L.fl>0&&!UPF())L.fl=0}
/* ---- bản đồ nhỏ: phố thị và chợ gia súc ---- */
function drawMiniCity(){
  const W=mm.width,H=mm.height,x1=CITY.x1,x2=CITY.x2,z1=ROAD2.z1,z2=CITY.z2,sx=x=>(x-x1)/(x2-x1)*W,sz=z=>(z-z1)/(z2-z1)*H;
  mc.setTransform(1,0,0,1,0,0);mc.fillStyle='#86b35a';mc.fillRect(0,0,W,H);mc.fillStyle='#55585e';mc.fillRect(sx(-4),0,sx(4)-sx(-4),H);for(const x of[-28,28])mc.fillRect(sx(x-3),sz(CITY.z1),sx(3)-sx(0)+sx(3)-sx(0),H);for(const S of STREETS)mc.fillRect(0,sz(S.z-4),W,sz(S.z+4)-sz(S.z-4));
  const jb=V.JB||[];mc.font='bold 14px sans-serif';mc.textAlign='center';
  CITYH.forEach((Hh,i)=>{const on=jb.some(j=>j[1]===i);mc.fillStyle=on?'#ffc83a':Hh.c;mc.fillRect(sx(Hh.x-3),sz(Hh.z-2.5),sx(6)-sx(0),sz(5)-sz(0)+0);mc.fillStyle='#2a2118';mc.fillText(Hh.n,sx(Hh.x),sz(Hh.z)+5)});
  mc.fillStyle='#d8392b';mc.fillRect(sx(GAS.x-2.5),sz(GAS.z-1.5),sx(5)-sx(0),sz(3)-sz(0));mc.fillStyle='#2a2118';mc.fillText('⛽',sx(GAS.x),sz(GAS.z)+5);mc.fillText('↑ Chợ Làng',W/2,16);
  for(const p of V.P){if(p[0]===myId)continue;mc.fillStyle=(meta[p[0]]||{}).color||'#fff';mc.beginPath();mc.arc(sx(p[1]),sz(p[2]),5,0,6.28);mc.fill()}
  mc.save();mc.translate(sx(L.x),sz(L.z));mc.rotate(-L.yaw);mc.fillStyle=me.color;mc.strokeStyle='#111';mc.lineWidth=2;mc.beginPath();mc.moveTo(0,-10);mc.lineTo(7,7);mc.lineTo(0,3);mc.lineTo(-7,7);mc.closePath();mc.fill();mc.stroke();mc.restore();
}
function drawMiniLiv(){
  const W=mm.width,H=mm.height,x1=MKT.x2-4,x2=LIV.x2+1,z1=LIV.z1-2,z2=LIV.z2+2,sx=x=>(x-x1)/(x2-x1)*W,sz=z=>(z-z1)/(z2-z1)*H;
  mc.setTransform(1,0,0,1,0,0);mc.fillStyle='#86b35a';mc.fillRect(0,0,W,H);mc.fillStyle='#c9ad7a';mc.fillRect(sx(LIV.x1),sz(LIV.z1),sx(LIV.x2)-sx(LIV.x1),sz(LIV.z2)-sz(LIV.z1));mc.fillRect(sx(LIVC.x1),sz(LIVC.z1),sx(LIVC.x2)-sx(LIVC.x1),sz(LIVC.z2)-sz(LIVC.z1));
  mc.font='bold 13px sans-serif';mc.textAlign='center';for(const k in LIVPEN){const P=LIVPEN[k];mc.strokeStyle='#fff';mc.lineWidth=2;mc.strokeRect(sx(P.x1),sz(P.z1),sx(P.x2)-sx(P.x1),sz(P.z2)-sz(P.z1));mc.fillStyle='#2a2118';mc.fillText({pig:'🐷',sheep:'🐑',cow:'🐄',chick:'🐔'}[k],sx((P.x1+P.x2)/2),sz((P.z1+P.z2)/2)+5)}
  mc.fillStyle='#8a5a32';const s=STALL.liv;mc.fillRect(sx(s.x-1.6),sz(s.z-2.2),sx(3.2)-sx(0),sz(4.4)-sz(0));mc.fillStyle='#2a2118';mc.fillText('Lái buôn',sx(s.x),sz(s.z)-12);mc.fillText('← Chợ Làng',40,16);
  mc.save();mc.translate(sx(L.x),sz(L.z));mc.rotate(-L.yaw);mc.fillStyle=me.color;mc.strokeStyle='#111';mc.lineWidth=2;mc.beginPath();mc.moveTo(0,-10);mc.lineTo(7,7);mc.lineTo(0,3);mc.lineTo(-7,7);mc.closePath();mc.fill();mc.stroke();mc.restore();
}
/* ---- sự kiện ---- */
function w2Ev(e){
  if(e.k==='hdeliv'){popText(e.x,2.4,e.z,'+'+e.c+' xu'+(e.tip?' (tip '+e.tip+')':''),'#c8860a',true);if(e.id===myId){toast('📦 Giao tận nhà thành công: +'+e.c+' xu'+(e.tip?' · khách vui quá boa thêm '+e.tip+' xu!':''),2800);SFX.order()}else SFX.deliver()}
  if(e.k==='hfail'){addLog('Phố thị','#d8392b','Nhà số '+CITYH[e.h].n+' chờ lâu quá nên đã hủy đơn giao tận nhà.')}
  if(e.k==='veh'&&e.id===myId){toast(VEH[e.v].e+' Đã mua '+VEH[e.v].n+'! Xe đang đậu ở BÃI ĐỖ XE cạnh gara. Lại gần nhấn E (hoặc F) để lên xe.',3800);SFX.buy()}
  if(e.k==='gas'&&e.id===myId){toast('⛽ Đổ đầy bình xăng!',1500);tone(300,.4,'sine',.04,500)}
  if(e.k==='liv'){addLog((meta[e.id]||{}).name||'Ai đó',(meta[e.id]||{}).color||'#fff','đã '+e.m);if(e.id===myId){toast('Ông Bảy: "Xong! Đã '+e.m+'."',2200);SFX.buy()}}
  if(e.k==='sellx'&&e.id===myId){toast(e.s+' mua '+e.n+' món giá cao: +'+e.c+' xu vào quỹ!',2400);SFX.deliver()}
}
function updWorld2(dt,t){updLiv(dt,t);updCity(dt,t);updJobBox()}
/* ================== KHU VUI CHƠI · RƯƠNG CHUNG · LA BÀN · BẢN ĐỒ ================== */
/* ---- khu vui chơi (tách khỏi chợ) ---- */
const FRIDE={on:false,slot:0};const FW={};
{
  const g0=mesh(new THREE.PlaneGeometry(FP.x2-FP.x1,FP.z2-FP.z1),new THREE.MeshStandardMaterial({color:0xe6d6ae,roughness:1}),(FP.x1+FP.x2)/2,.03,(FP.z1+FP.z2)/2);g0.rotation.x=-Math.PI/2;g0.receiveShadow=true;
  // lối đi lát gạch màu
  const tile=textCanvas(128,128,(c,W,H)=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++){c.fillStyle=['#f4b6c8','#f2d98a','#9ed9c0','#8cc4ea'][(x+y)%4];c.fillRect(x*32+1,y*32+1,30,30)}});tile.wrapS=tile.wrapT=THREE.RepeatWrapping;tile.repeat.set(2,12);
  const pw=mesh(new THREE.PlaneGeometry(5,FP.z2-FP.z1-2),new THREE.MeshStandardMaterial({map:tile,roughness:.9}),FPX,.04,(FP.z1+FP.z2)/2);pw.rotation.x=-Math.PI/2;
  fenceSet([[FP.x1,FP.z1,FPX-3.2,FP.z1],[FPX+3.2,FP.z1,FP.x2,FP.z1],[FP.x1,FP.z2,FP.x2,FP.z2],[FP.x1,FP.z1,FP.x1,FP.z2],[FP.x2,FP.z1,FP.x2,FP.z2]],M(0xff7fb0),scene,1);
  // cổng khu vui chơi
  const gt=new THREE.Group();gt.position.set(FPX,0,FP.z1);scene.add(gt);const pc=[0xe2553d,0xffd23f,0x3f8fd8,0x6fbf4a];
  for(const s of[-1,1]){mesh(new THREE.CylinderGeometry(.35,.4,5,12),M(s<0?0xe2553d:0x3f8fd8),s*3.4,2.5,0,gt);const b=mesh(new THREE.SphereGeometry(.6,14,10),M(0xffd23f),s*3.4,5.3,0,gt)}
  const arch=mesh(new THREE.TorusGeometry(3.4,.3,10,24,Math.PI),M(0xff7fb0),0,4.8,0,gt);for(let i=0;i<9;i++){const a=i/8*Math.PI;mesh(new THREE.SphereGeometry(.22,10,8),new THREE.MeshStandardMaterial({color:pc[i%4],emissive:pc[i%4],emissiveIntensity:.3}),Math.cos(a)*3.4,4.8+Math.sin(a)*3.4,.3,gt)}shadowAll(gt);
  const sg=signBoard('KHU VUI CHƠI',2.6,FPX,4.1,FP.z1-.4);sg.rotation.y=Math.PI;scene.add(sg);const sg2=signBoard('KHU VUI CHƠI',2.6,FPX,4.1,FP.z1+.4);scene.add(sg2);
  // đu quay lớn
  const fg=new THREE.Group();fg.position.set(FERRIS.x,0,FERRIS.z);scene.add(fg);const wm=M(0xf2efe6,{metalness:.3,roughness:.4});
  for(const s of[-1,1]){const l1=mesh(new THREE.CylinderGeometry(.18,.25,FERRIS.h+.6,8),wm,s*2.4,(FERRIS.h)/2,-.4,fg);l1.rotation.z=s*.28;const l2=mesh(new THREE.CylinderGeometry(.18,.25,FERRIS.h+.6,8),wm,s*2.4,(FERRIS.h)/2,.4,fg);l2.rotation.z=s*.28}
  const wheel=new THREE.Group();wheel.position.y=FERRIS.h;fg.add(wheel);for(const z of[-.35,.35]){const r=mesh(new THREE.TorusGeometry(FERRIS.r,.1,8,40),M(0xe2553d),0,0,z,wheel)}
  for(let i=0;i<16;i++){const a=i/16*Math.PI*2,sp=mesh(new THREE.CylinderGeometry(.05,.05,FERRIS.r,4),wm,Math.cos(a)*FERRIS.r/2,Math.sin(a)*FERRIS.r/2,0,wheel);sp.rotation.z=a-Math.PI/2}
  mesh(new THREE.CylinderGeometry(.5,.5,1.2,14),M(0xffd23f),0,0,0,wheel).rotation.x=Math.PI/2;
  const cabs=[];const cc=[0xe2553d,0xffd23f,0x3f8fd8,0x6fbf4a,0xff7fb0,0xa98bff,0xff8a3a,0x9ed9c0];
  for(let i=0;i<8;i++){const c=new THREE.Group();fg.add(c);mesh(new THREE.BoxGeometry(1.3,1.1,1.1),M(cc[i],{roughness:.5}),0,-.75,0,c);mesh(new THREE.BoxGeometry(1.4,.12,1.2),M(0xffffff),0,-.15,0,c);mesh(new THREE.CylinderGeometry(.03,.03,.5,4),wm,0,0,0,c);cabs.push(c)}
  for(let i=0;i<24;i++){const a=i/24*Math.PI*2;mesh(new THREE.SphereGeometry(.12,6,4),new THREE.MeshStandardMaterial({color:0xfff1c4,emissive:0xffc860,emissiveIntensity:1}),Math.cos(a)*(FERRIS.r+.15),Math.sin(a)*(FERRIS.r+.15),.4,wheel)}
  mesh(new THREE.BoxGeometry(3,.3,2.6),M(0xbab4a8),0,.15,1.6,fg);shadowAll(fg);Object.assign(FW,{wheel,cabs,ang:0});
  const sgF=signBoard('ĐU QUAY',1.3,FERRIS.x,.9,FERRIS.z+2.95);scene.add(sgF);
  // nhà phao
  const bc=new THREE.Group();bc.position.set((BOUNCE.x1+BOUNCE.x2)/2,0,(BOUNCE.z1+BOUNCE.z2)/2);scene.add(bc);const W=BOUNCE.x2-BOUNCE.x1;
  mesh(new THREE.BoxGeometry(W,.6,W),M(0x3f8fd8,{roughness:.6}),0,.3,0,bc);for(const[x,z,w,d]of[[0,-W/2,W,.5],[-W/2,0,.5,W],[W/2,0,.5,W]])mesh(new THREE.BoxGeometry(w,1.6,d),M(0xffd23f,{roughness:.6}),x,1.1,z,bc);
  for(const[x,z]of[[-W/2,-W/2],[W/2,-W/2],[-W/2,W/2],[W/2,W/2]]){mesh(new THREE.CylinderGeometry(.45,.45,2.8,12),M(0xe2553d,{roughness:.6}),x,1.4,z,bc);mesh(new THREE.ConeGeometry(.55,1,12),M(0x6fbf4a),x,3.3,z,bc)}
  shadowAll(bc);FW.bounce=bc;const sgB=signBoard('NHÀ PHAO',1.3,bc.position.x,3,BOUNCE.z1-.3);sgB.rotation.y=Math.PI;scene.add(sgB);FW.bsg=sgB;
  // cây, đèn, ghế
  for(const[x,z]of[[-92,70],[-48,88],[-66,90],[-75,90],[-112,90],[-84,59],[-117,60],[-100,62]]){const t=new THREE.Group();t.position.set(x,0,z);scene.add(t);mesh(new THREE.CylinderGeometry(.15,.2,2,7),M(0x6b4a2f),0,1,0,t);mesh(new THREE.IcosahedronGeometry(1.2,1),M(0xff9ec4),0,2.6,0,t);shadowAll(t)}
  for(const z of[52,62,72,82])for(const s of[-1,1]){const l=DECOB.lamps();l.position.set(FPX+s*3.2,0,z);l.rotation.y=s<0?0:Math.PI;scene.add(l)}
  // trẻ con chơi trong khu vui chơi
  for(let i=0;i<4;i++){const v=buildChibi({color:['#ff7fb0','#ffd23f','#6fbf4a','#8cc4ea'][i],hair:['#2a1a12','#e0c070'][i%2]},['bunny,tee,none_a','cap,overall,backpack','bow,dress,none_a','frog,hoodie,none_a'][i]);v.g.position.set(FPX-6+i*4,0,60);scene.add(v.g);MKTV.push({v,x:FPX-6+i*4,z:60,tx:FPX,tz:70,t:0,ph:0,area:'fp'})}
}
function ferrisCab(i){const a=FW.ang+i/8*Math.PI*2;return{x:FERRIS.x+Math.cos(a)*FERRIS.r,y:FERRIS.h+Math.sin(a)*FERRIS.r}}
function startFerris(){let best=0,by=1e9;for(let i=0;i<8;i++){const c=ferrisCab(i);if(c.y<by){by=c.y;best=i}}FRIDE.on=true;FRIDE.slot=best;myDance=12;if(SET.view==='fp'){danceFP=true;SET.view='tp';CAM.pitch=.3}toast('🎡 Lên đu quay! Ngắm toàn cảnh từ trên cao. Đi lại để xuống.',2400)}
function updFun(dt,t){
  if(L.x>FP.x2+40&&!FRIDE.on)return;
  FW.ang+=dt*.12;FW.wheel.rotation.z=FW.ang;FW.cabs.forEach((c,i)=>{const p=ferrisCab(i);c.position.set(p.x-FERRIS.x,p.y,0)});
  FW.bounce.scale.y=1+Math.sin(t*3)*.02;
  if(FRIDE.on){if(myDance!==12){FRIDE.on=false;L.y=0;L.x=FERRIS.x;L.z=FERRIS.z+2.4}else{const c=ferrisCab(FRIDE.slot);L.x=c.x;L.z=FERRIS.z;L.y=c.y-1.35;L.vy=0;L.yaw=Math.PI}}
  for(const m of MKTV){if(m.area!=='fp')continue;const v=m.v;m.t-=dt;if(m.t<=0){m.t=2+Math.random()*4;m.tx=FP.x1+4+Math.random()*(FP.x2-FP.x1-8);m.tz=FP.z1+4+Math.random()*(FP.z2-FP.z1-8)}
    const d=dist(m.x,m.z,m.tx,m.tz),mv=d>.3;if(mv){const s=Math.min(2*dt,d);m.x+=(m.tx-m.x)/d*s;m.z+=(m.tz-m.z)/d*s;const e={x:m.x,z:m.z};collide(e,.3,curUp());m.x=e.x;m.z=e.z;v.g.rotation.y=Math.atan2(-(m.tx-m.x),-(m.tz-m.z))}
    const inB=inBox(m.x,m.z,BOUNCE);v.g.position.set(m.x,inB?.6+Math.abs(Math.sin(t*5+m.x))*1.2:0,m.z);m.ph+=dt*(mv?9:0);const sA=mv?Math.sin(m.ph)*.7:0;v.legs[0].rotation.x=sA;v.legs[1].rotation.x=-sA;v.arms[0].rotation.x=-sA;v.arms[1].rotation.x=sA}
}
/* ---- rương chung ---- */
const chestG=new THREE.Group();{chestG.position.set(CHEST.x,0,CHEST.z);chestG.rotation.y=-.4;scene.add(chestG);const wd=M(0x8a5a32,{roughness:.8}),gd=M(0xd9a520,{metalness:.6,roughness:.3});
  mesh(new THREE.BoxGeometry(1,.55,.65),wd,0,.28,0,chestG);const lid=new THREE.Group();lid.position.set(0,.55,-.32);chestG.add(lid);const lm=mesh(new THREE.CylinderGeometry(.32,.32,1,14,1,false,0,Math.PI),wd,0,0,.32,lid);lm.rotation.set(0,0,Math.PI/2);lm.rotation.order='ZXY';
  for(const x of[-.38,.38])mesh(new THREE.BoxGeometry(.07,.88,.68),gd,x,.42,0,chestG);mesh(new THREE.BoxGeometry(.16,.18,.05),gd,0,.5,.34,chestG);shadowAll(chestG);chestG.userData.lid=lid;
  const sp=textSprite('Rương chung',{px:30,h:.26,border:'#8a5a32'});sp.position.y=1.35;chestG.add(sp)}
function updChest(dt){const near=dist(L.x,L.z,CHEST.x,CHEST.z)<2.2||(V&&(V.P||[]).some(p=>dist(p[1],p[2],CHEST.x,CHEST.z)<2));const l=chestG.userData.lid;l.rotation.x+=((near?-1.1:0)-l.rotation.x)*Math.min(1,dt*6)}
function renderChest(Ls){
  const p=myP();if(!p)return;const ch=V.CH||[],cs=V.CS||[],bag=p[6],seeds=p[12]||[];
  const note=document.createElement('p');note.className='shopNote';note.textContent='Rương dùng chung cả đội: cất đồ vào để bạn bè lấy dùng, hoặc lấy đồ người khác để lại. Đang chứa '+sum(ch)+'/'+CHESTCAP+' món.';Ls.appendChild(note);
  const sec=(title,list,emptyTxt)=>{const h=document.createElement('h3');h.className='shopHd';h.textContent=title;Ls.appendChild(h);if(!list.length){const e=document.createElement('p');e.className='shopNote';e.textContent=emptyTxt;Ls.appendChild(e);return}
    const gr=document.createElement('div');gr.className='chestGrid';Ls.appendChild(gr);for(const it of list){const d=document.createElement('div');d.className='chestIt';d.innerHTML='<span class="ce">'+it.e+'</span><span class="cn">'+it.n+'</span><b>×'+it.c+'</b>';
      for(const[lb,k]of it.b){const b=document.createElement('button');b.textContent=lb;b.onclick=()=>{sendHost({t:'buy',cat:'chest',k});setTimeout(renderShop,200)};d.appendChild(b)}gr.appendChild(d)}};
  const B=[],C=[];bag.forEach((n,i)=>{if(n)B.push({e:ITE[i],n:ITN[i],c:n,b:[['Cất 1','put:item:'+i+':1'],['Cất hết','put:item:'+i+':all']]})});seeds.forEach((n,i)=>{if(n)B.push({e:CROPS[i].e,n:'Hạt '+CROPS[i].n,c:n,b:[['Cất 1','put:seed:'+i+':1'],['Cất hết','put:seed:'+i+':all']]})});
  ch.forEach((n,i)=>{if(n)C.push({e:ITE[i],n:ITN[i],c:n,b:[['Lấy 1','take:item:'+i+':1'],['Lấy hết','take:item:'+i+':all']]})});cs.forEach((n,i)=>{if(n)C.push({e:CROPS[i].e,n:'Hạt '+CROPS[i].n,c:n,b:[['Lấy 1','take:seed:'+i+':1'],['Lấy hết','take:seed:'+i+':all']]})});
  sec('📦 Trong rương',C,'Rương đang trống.');sec('🧺 Giỏ & hạt giống của bạn',B,'Bạn chưa có gì để cất.');
}
/* ---- cột nhiệm vụ bên phải + la bàn trên cùng ---- */
const qCol=document.createElement('div');qCol.id='questCol';document.body.appendChild(qCol);
const compass=document.createElement('div');compass.id='compass';compass.className='hud';compass.innerHTML='<canvas id="cmpC" width="640" height="56"></canvas><div id="cmpT"></div>';document.body.appendChild(compass);
const ordBan=document.createElement('div');ordBan.id='ordBan';document.body.appendChild(ordBan);
{const st=document.createElement('style');st.textContent=`
#order#order,#spCard#spCard{display:none!important}
#questCol{position:fixed;right:12px;top:290px;width:300px;display:none;flex-direction:column;gap:8px;z-index:5;pointer-events:none}
body.inworld #questCol{display:flex}body.hud-none:not(.paused) #questCol{display:none!important}body.hud-compact #questCol{top:200px;width:270px}body.nomini #questCol{top:12px}
#questCol .qcard{background:rgba(255,251,240,.9);border:2px solid rgba(42,33,24,.25);border-radius:14px;padding:8px 10px;font-size:13px;box-shadow:0 4px 14px rgba(0,0,0,.18)}
#questCol .qh{font-weight:800;font-size:14px;margin-bottom:3px}#questCol .qi{display:flex;flex-wrap:wrap;gap:6px;margin:3px 0}#questCol .qi span{background:#f3ead6;border-radius:8px;padding:1px 6px;font-weight:700}#questCol .qi span.ok{background:#c9ecb0;color:#2f6a1f}
#questCol .qf{font-size:12px;opacity:.75}
#qBtn{pointer-events:auto;align-self:flex-end;display:flex;align-items:center;gap:6px;padding:7px 14px;border-radius:999px;font-weight:800;font-size:15px;background:rgba(255,251,240,.92);border:2px solid rgba(42,33,24,.3);box-shadow:0 4px 14px rgba(0,0,0,.2);cursor:pointer;position:relative}
#qBtn kbd{font-size:11px;background:#fff;border:1px solid #bbb;border-radius:5px;padding:0 5px}
#qBadge{position:absolute;top:-8px;right:-8px;min-width:22px;height:22px;border-radius:11px;background:#e2553d;color:#fff;font-size:13px;font-weight:900;display:none;align-items:center;justify-content:center;padding:0 5px;border:2px solid #fff}
#qBtn.new{animation:qPulse 1s ease-in-out infinite}@keyframes qPulse{50%{box-shadow:0 0 0 7px rgba(226,85,61,.45);background:#fff1d6}}
#qBody{display:none;flex-direction:column;gap:8px}#questCol.open #qBody{display:flex}#questCol .sp{border-color:#e0a83a;background:rgba(255,244,214,.93)}
#compass{top:10px;left:50%;transform:translateX(-50%);display:none;flex-direction:column;align-items:center;pointer-events:none}
body.inworld #compass{display:flex}body.hud-none:not(.paused) #compass{display:none!important}
#cmpC{width:min(560px,60vw);height:auto;background:transparent}
#cmpT{margin-top:0;font-size:13px;font-weight:800;color:#fff;text-shadow:0 1px 3px #000,0 0 6px rgba(0,0,0,.8)}
#ordBan{position:fixed;top:104px;left:50%;transform:translate(-50%,-20px);opacity:0;transition:.35s;z-index:7;pointer-events:none;background:linear-gradient(#fff6d6,#ffe7a8);border:2.5px solid #e0a83a;border-radius:16px;padding:10px 20px;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.25)}
#ordBan.show{opacity:1;transform:translate(-50%,0)}#ordBan b{font-size:17px}#ordBan div{font-size:14px;margin-top:3px}
.chestGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px;margin-bottom:10px}
.chestIt{background:#fff;border:2px solid rgba(42,33,24,.18);border-radius:10px;padding:5px 6px;display:flex;flex-wrap:wrap;align-items:center;gap:4px;font-size:13px}
.chestIt .ce{font-size:20px}.chestIt .cn{flex:1;min-width:60px}.chestIt button{font-size:11px;padding:2px 6px}
#bigMap{position:fixed;inset:0;z-index:9;background:rgba(20,26,20,.72);display:none;align-items:center;justify-content:center;flex-direction:column;gap:6px}
#bigMap canvas{width:min(94vw,1400px);height:min(84vh,860px);border-radius:16px;border:3px solid #f3ead6;box-shadow:0 10px 40px rgba(0,0,0,.5);cursor:grab;background:#86b35a}
#bigMap .bh{color:#fff;font-weight:700;font-size:14px;text-shadow:0 1px 3px #000}`;document.head.appendChild(st)}
const qBtn=document.createElement('button');qBtn.id='qBtn';qBtn.innerHTML='📋 Đơn hàng <kbd>O</kbd><span id="qBadge"></span>';const qBody=document.createElement('div');qBody.id='qBody';
const qOrder=document.createElement('div');qOrder.className='qcard';const qSp=document.createElement('div');qSp.className='qcard sp';qBody.append(qOrder,qSp,jobBox);qCol.append(qBtn,qBody);
let qSeen=new Set(),qNew=0;qBtn.onclick=()=>toggleQuest();
function toggleQuest(){qCol.classList.toggle('open');if(qCol.classList.contains('open')){qNew=0;qBtn.classList.remove('new');qSeen=new Set(qIds())}}
function qIds(){const ids=[];if(V&&V.ord&&V.ord[V.oi])ids.push('o'+V.oi);if(V&&V.sp)ids.push('s'+V.sp.n+V.sp.reward);for(const j of (V&&V.JB)||[])ids.push('j'+j[0]);return ids}
let qKey='',lastOi=-1,banT=0;
function updQuest(dt){
  if(!V||V.s<1)return;const o=V.ord&&V.ord[V.oi];const p=myP();
  {const ids=qIds();if(lastOi<0){qSeen=new Set(ids);lastOi=0}const fresh=ids.filter(i=>!qSeen.has(i));if(qCol.classList.contains('open')){for(const i of fresh)qSeen.add(i)}else if(fresh.length){for(const i of fresh)qSeen.add(i);qNew+=fresh.length;qBtn.classList.add('new');tone(880,.12,'triangle',.05);tone(1320,.18,'triangle',.05,1320,.13)}
   const b=$('#qBadge');b.textContent=ids.length;b.style.display=ids.length?'flex':'none'}
  const sp=V.sp,key=JSON.stringify([V.oi,V.od,sp,V.s,p&&p[6]]);if(key===qKey)return;qKey=key;
  if(o){qOrder.style.display='block';qOrder.innerHTML='<div class="qh">📋 Đơn chợ làng: '+o.n+'</div><div class="qi">'+o.q.map((q,k)=>q?'<span class="'+(V.od[k]>=q?'ok':'')+'">'+ITE[k]+' '+V.od[k]+'/'+q+'</span>':'').join('')+'</div><div class="qf">Đơn '+(V.oi+1)+'/'+V.ord.length+' · giao ở Sạp thu mua trong Chợ Làng</div>'}
  else{qOrder.style.display=V.s===2?'block':'none';qOrder.innerHTML='<div class="qh">🎉 Mùa vụ hoàn thành!</div>'}
  if(sp){qSp.style.display='block';qSp.innerHTML='<div class="qh">🔔 '+sp.n+'</div><div class="qi">'+sp.q.map((q,k)=>q?'<span class="'+(sp.d[k]>=q?'ok':'')+'">'+ITE[k]+' '+sp.d[k]+'/'+q+'</span>':'').join('')+'</div><div class="qf">⏱ '+Math.floor(sp.t/60)+':'+String(Math.floor(sp.t%60)).padStart(2,'0')+' · thưởng '+sp.reward+' xu · giao ở Sạp thu mua</div>'}else qSp.style.display='none';
}
const cmpC=$('#cmpC'),cmx=cmpC.getContext('2d');let cmpT=0;
const PLACES=[{n:'Nhà',e:'🏠',x:-7,z:-1},{n:'Rương',e:'📦',x:CHEST.x,z:CHEST.z},{n:'Chợ Làng',e:'🏪',x:0,z:MKT.z1},{n:'Khu vui chơi',e:'🎡',x:FPX,z:FP.z1},{n:'Phố thị',e:'🏘️',x:CX,z:CITY.z1},{n:'Chợ gia súc',e:'🐄',x:LIV.x1,z:(LIVC.z1+LIVC.z2)/2}];
function updCompass(dt){
  cmpT-=dt;if(cmpT>0||!V||V.s<1)return;cmpT=.05;const W=cmpC.width,H=cmpC.height,yaw=CAM.yaw,fov=Math.PI*.75,sx=a=>W/2-a/(fov/2)*(W/2-20);
  cmx.clearRect(0,0,W,H);cmx.shadowColor='rgba(0,0,0,.85)';cmx.shadowBlur=4;const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  cmx.strokeStyle='rgba(255,255,255,.9)';cmx.lineWidth=2;for(let d=0;d<360;d+=15){const a=wrap(-d*Math.PI/180-yaw);if(Math.abs(a)>fov/2)continue;const x=sx(a);cmx.beginPath();cmx.moveTo(x,H-6);cmx.lineTo(x,H-(d%45?12:18));cmx.stroke()}
  const card=[['B',0],['Đông',-Math.PI/2],['N',Math.PI],['Tây',Math.PI/2],['ĐB',-Math.PI/4],['ĐN',-Math.PI*.75],['TN',Math.PI*.75],['TB',Math.PI/4]];
  cmx.textAlign='center';for(const[n,b]of card){const a=wrap(b-yaw);if(Math.abs(a)>fov/2)continue;cmx.font=(n.length===1||n==='Đông'||n==='Tây')?'bold 22px sans-serif':'bold 14px sans-serif';cmx.fillStyle=n==='B'?'#ff5a4a':'#ffffff';cmx.fillText(n==='B'?'Bắc':n==='N'?'Nam':n,sx(a),n.length<=2&&n!=='B'&&n!=='N'?26:28)}
  const tg=[];
  cmx.font='20px sans-serif';for(const P of tg){const d=dist(L.x,L.z,P.x,P.z);if(d<6&&!P.job)continue;const b=Math.atan2(-(P.x-L.x),-(P.z-L.z)),a=wrap(b-yaw);if(Math.abs(a)>fov/2)continue;const x=sx(a);
    cmx.fillText(P.e,x,48);if(Math.abs(a)<.12){cmx.font='bold 12px sans-serif';cmx.fillStyle=P.job?'#c8860a':'#2a2118';cmx.fillText(P.n+' · '+Math.round(d)+'m',x,H-2+0);cmx.font='20px sans-serif'}}
  cmx.fillStyle='#d8392b';cmx.beginPath();cmx.moveTo(W/2-7,0);cmx.lineTo(W/2+7,0);cmx.lineTo(W/2,9);cmx.closePath();cmx.fill();
  {const p=myP();$('#cmpT').textContent=(V.wx==='rain'?'🌧️':V.wx==='cloud'?'⛅':isNightH(V.hr)?'🌙':'☀️')+' Ngày '+V.day+' · '+hhmm(V.hr)+(myVeh&&p?'  ·  '+VEH[myVeh].e+' '+VEH[myVeh].n+(myVeh===2?' · xăng '+p[22]+'%':'')+' (F xuống xe)':'')}
}
/* ---- bản đồ thế giới (vẽ sẵn một lần, dùng cho bản đồ lớn và bản đồ nhỏ khi ra khỏi nông trại) ---- */
const WMB={x1:FP.x1-6,x2:CITY.x2+6,z1:WB.z1-6,z2:MKT.z2+8},WS=4;
const wmC=document.createElement('canvas');wmC.width=Math.ceil((WMB.x2-WMB.x1)*WS);wmC.height=Math.ceil((WMB.z2-WMB.z1)*WS);const wmx=wmC.getContext('2d');let wmKey='';
const wx=x=>(x-WMB.x1)*WS,wz=z=>(z-WMB.z1)*WS;
function wRect(B,c){wmx.fillStyle=c;wmx.fillRect(wx(B.x1),wz(B.z1),(B.x2-B.x1)*WS,(B.z2-B.z1)*WS)}
function wText(t,x,z,sz=16,c='#2a2118'){wmx.font='bold '+sz+'px sans-serif';wmx.textAlign='center';wmx.lineWidth=4;wmx.strokeStyle='rgba(255,255,255,.85)';wmx.strokeText(t,wx(x),wz(z));wmx.fillStyle=c;wmx.fillText(t,wx(x),wz(z))}
function buildWorldMap(){
  const up=curUp(),jb=(V&&V.JB||[]).map(j=>j[1]),key=JSON.stringify([up,jb,houseLv(up)]);if(key===wmKey)return;wmKey=key;
  wmx.fillStyle='#86b35a';wmx.fillRect(0,0,wmC.width,wmC.height);
  // nông trại
  for(const k of['A',...ZK]){const Z=ZONES[k],open=zoneOpen(k,up);wRect(Z,open?'#9cc86a':'#6f8f50');if(!open)wText('🔒 '+Z.n,(Z.x1+Z.x2)/2,(Z.z1+Z.z2)/2,13,'#f3ead6')}
  wmx.strokeStyle='rgba(255,255,255,.6)';wmx.lineWidth=2;wmx.strokeRect(wx(WB.x1),wz(WB.z1),(WB.x2-WB.x1)*WS,(WB.z2-WB.z1)*WS);
  for(const[x1,z1,x2,z2]of PATHS){wmx.strokeStyle='#e6d2a2';wmx.lineWidth=2.6*WS;wmx.beginPath();wmx.moveTo(wx(x1),wz(z1));wmx.lineTo(wx(x2),wz(z2));wmx.stroke()}
  for(const R of ROADS)wRect(R,'#e6d2a2');wRect(ROAD,'#e6d2a2');
  for(const p of PLOTS){wmx.fillStyle=zoneOpen(p.zone,up)?'#8a6a3f':'#6a5a3a';wmx.fillRect(wx(p.x-.95),wz(p.z-.95),1.9*WS,1.9*WS)}
  const HR=houseRect(up);wRect(HR,'#b5543a');wText('Nhà',(HR.x1+HR.x2)/2,(HR.z1+HR.z2)/2+1,14,'#fff');
  wmx.fillStyle='#3a8fb5';wmx.beginPath();wmx.arc(wx(LAKE.x),wz(LAKE.z),LAKE.r*WS,0,6.28);wmx.fill();wmx.beginPath();wmx.arc(wx(POND.x),wz(POND.z),POND.r*WS,0,6.28);wmx.fill();
  wRect({x1:BARN.x-3,x2:BARN.x+3,z1:BARN.z-2.2,z2:BARN.z+2.2},'#b5402f');for(const[x,z]of OTREES){wmx.fillStyle='#3f7f2a';wmx.beginPath();wmx.arc(wx(x),wz(z),1.3*WS,0,6.28);wmx.fill()}
  wmx.strokeStyle='#4f7f2a';wmx.lineWidth=2;for(const w of MAZEW)wmx.strokeRect(wx(w.x1),wz(w.z1),(w.x2-w.x1)*WS,(w.z2-w.z1)*WS);
  wRect(GHOUSE,'#cfe8f0');wRect(PIGPEN,'rgba(244,166,176,.6)');wRect(SHEEPF,'rgba(255,255,255,.35)');
  wText('🏪 Cửa hàng',SHOP.x,SHOP.z+1,12);wText('📦 Rương',CHEST.x,CHEST.z+3,12);wText('🐷🐑',(PIGPEN.x1+PIGPEN.x2)/2,(PIGPEN.z1+PIGPEN.z2)/2+8,13);wText('🌽 Mê cung',MAZECH.x,MAZECH.z,12);wText('🎣 Hồ',LAKE.x,LAKE.z,13,'#fff');
  wText('NÔNG TRẠI',(WB.x1+WB.x2)/2-20,WB.z1+8,26,'#2a5a1a');
  // chợ làng
  wRect(MKT,'#d8c8a8');for(const k in STALL){if(k==='liv')continue;const s=STALL[k];wRect({x1:s.x-1.6,x2:s.x+1.6,z1:s.z-2.2,z2:s.z+2.2},'#b5844a')}
  wmx.fillStyle='#ff9ec4';wmx.beginPath();wmx.arc(wx(SAKURA.x),wz(SAKURA.z),5*WS,0,6.28);wmx.fill();wText('🌸',SAKURA.x,SAKURA.z+1.5,18);
  for(const k in STALL){if(k==='liv')continue;const s=STALL[k];wText(s.n.replace(/^(Sạp|Tiệm) /,''),s.x+s.f*.2,s.z+.6,10)}wText('CHỢ LÀNG',0,MKT.z1+4.5,24,'#7a3a1a');
  // chợ gia súc
  wRect(LIV,'#c9ad7a');wRect(LIVC,'#c9ad7a');for(const k in LIVPEN){const P=LIVPEN[k];wmx.strokeStyle='#fff';wmx.lineWidth=2;wmx.strokeRect(wx(P.x1),wz(P.z1),(P.x2-P.x1)*WS,(P.z2-P.z1)*WS);wText({pig:'🐷',sheep:'🐑',cow:'🐄',chick:'🐔'}[k],(P.x1+P.x2)/2,(P.z1+P.z2)/2+1.5,20)}
  wText('CHỢ GIA SÚC',(LIV.x1+LIV.x2)/2,LIV.z1+12,20,'#6a3a1a');
  // khu vui chơi
  wRect(FP,'#efe0b8');wmx.fillStyle='#e2553d';wmx.beginPath();wmx.arc(wx(CAROUSEL.x),wz(CAROUSEL.z),CAROUSEL.r*WS,0,6.28);wmx.fill();wText('🎠',CAROUSEL.x,CAROUSEL.z+1.5,22);
  wText('🎡',FERRIS.x,FERRIS.z+1.5,30);wRect(BOUNCE,'#3f8fd8');wText('🏰',(BOUNCE.x1+BOUNCE.x2)/2,(BOUNCE.z1+BOUNCE.z2)/2+1.5,20);wText('🎯',FUN.toss.x,FUN.toss.z,18);wText('🎰',FUN.wheel.x,FUN.wheel.z,18);for(const[k,e]of[['coaster','🎢'],['chairs','🪂'],['drop','🗼'],['pirate','🏴‍☠️'],['cups','☕'],['bumper','🚗'],['train','🚂'],['slide','🛝'],['haunt','👻']]){const A=RIDEA[k];wText(e,A.x,A.z-2,20)}wRect(PETP,'rgba(200,236,170,.85)');wRect(VPARK,'#5a5e66');wText('🅿️',(VPARK.x1+VPARK.x2)/2,(VPARK.z1+VPARK.z2)/2,14);for(const q of myParked())wText('🔑'+VEH[q.v].e,q.x,q.z-2,15);wText('🐕 Công viên thú cưng',(PETP.x1+PETP.x2)/2,(PETP.z1+PETP.z2)/2,13);for(const k in GAMEB)wText({mole:'🔨',darts:'🎈',duck:'🦆'}[k],GAMEB[k].x,GAMEB[k].z+1,16);wText('KHU VUI CHƠI',FPX,FP.z2-4,22,'#a8235a');
  // phố thị
  wRect(CITY,'#a9c98a');wRect({x1:CX-4,x2:CX+4,z1:CITY.z1,z2:CITY.z2},'#5a5d62');for(const x of[-28,28])wRect({x1:CX+x-3,x2:CX+x+3,z1:CITY.z1+6,z2:CITY.z2},'#5a5d62');for(const S of STREETS)wRect({x1:CITY.x1,x2:CITY.x2,z1:S.z-4,z2:S.z+4},'#5a5d62');
  CITYH.forEach((H,i)=>{const on=jb.includes(i);wRect({x1:H.x-3,x2:H.x+3,z1:H.z-2.5,z2:H.z+2.5},on?'#ffc83a':H.c);wText(String(H.n),H.x,H.z+1.6,13)});
  for(const S of STREETS)wText(S.n,CX-15,S.z+1.2,11,'#fff');wText('⛽',GAS.x,GAS.z+1.5,18);wText('PHỐ THỊ',CX,CITY.z1+6.5,24,'#2a3a5a');
  wText('✚',JUNC.x,JUNC.z+1.5,18,'#7a5a3a');wRect(GARAGE,'#3f6fb5');wText('🛠️ Gara xe',(GARAGE.x1+GARAGE.x2)/2,(GARAGE.z1+GARAGE.z2)/2+1.5,13,'#fff');
}
function drawPlayersOn(ctx,tx,tz,s,arrow){
  for(const p of V.P){if(p[0]===myId)continue;const x=tx(p[1]),y=tz(p[2]);ctx.fillStyle=(meta[p[0]]||{}).color||'#fff';ctx.strokeStyle='#111';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,6,0,6.28);ctx.fill();ctx.stroke();
    if(arrow){ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText((meta[p[0]]||{}).name||'',x,y-10)}}
  ctx.save();ctx.translate(tx(L.x),tz(L.z));ctx.rotate(-L.yaw);ctx.fillStyle=me.color;ctx.strokeStyle='#111';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(8,8);ctx.lineTo(0,3);ctx.lineTo(-8,8);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
}
function drawWorldMini(){
  buildWorldMap();const W=mm.width,H=mm.height,s=WS*.9;mc.setTransform(1,0,0,1,0,0);mc.fillStyle='#86b35a';mc.fillRect(0,0,W,H);
  const sw=W/s*WS,sh=H/s*WS,sx=wx(L.x)-sw/2,sy=wz(L.z)-sh/2;mc.drawImage(wmC,sx,sy,sw,sh,0,0,W,H);
  drawPlayersOn(mc,x=>W/2+(x-L.x)*s,z=>H/2+(z-L.z)*s,s,false);
}
/* bản đồ lớn: phím M hoặc bấm vào bản đồ nhỏ; kéo để di chuyển, lăn chuột để phóng to */
const BM={el:null,c:null,x:0,z:30,s:1,drag:0};
{const d=document.createElement('div');d.id='bigMap';d.innerHTML='<canvas width="1400" height="860"></canvas><div class="bh">🗺️ Bản đồ · kéo chuột để di chuyển · lăn chuột để phóng to · M hoặc Esc để đóng</div>';document.body.appendChild(d);BM.el=d;BM.c=d.querySelector('canvas');
  BM.c.addEventListener('pointerdown',e=>{BM.drag=1;BM.lx=e.clientX;BM.ly=e.clientY});addEventListener('pointerup',()=>BM.drag=0);
  BM.c.addEventListener('pointermove',e=>{if(!BM.drag)return;const k=BM.c.width/BM.c.clientWidth;BM.x-=(e.clientX-BM.lx)*k/(BM.s*WS);BM.z-=(e.clientY-BM.ly)*k/(BM.s*WS);BM.lx=e.clientX;BM.ly=e.clientY});
  BM.c.addEventListener('wheel',e=>{e.preventDefault();BM.s=clamp(BM.s*(e.deltaY>0?.88:1.14),.5,6)},{passive:false});
  d.addEventListener('click',e=>{if(e.target===d)toggleMap()});$('#mini').style.cursor='pointer';$('#mini').style.pointerEvents='auto';$('#mini').addEventListener('click',()=>toggleMap())}
function toggleMap(){const on=BM.el.style.display!=='flex';if(on){if(!V||V.s<1)return;BM.el.style.display='flex';BM.x=(WMB.x1+WMB.x2)/2;BM.z=(WMB.z1+WMB.z2)/2;BM.s=Math.min(BM.c.width/wmC.width,BM.c.height/wmC.height)*1.02;try{document.exitPointerLock()}catch(e){}}else{BM.el.style.display='none';lockMouse()}}
function drawBigMap(){if(BM.el.style.display!=='flex'||!V)return;buildWorldMap();const c=BM.c,x=c.getContext('2d'),W=c.width,H=c.height,s=BM.s;
  x.fillStyle='#86b35a';x.fillRect(0,0,W,H);const sw=W/s,sh=H/s;x.drawImage(wmC,wx(BM.x)-sw/2,wz(BM.z)-sh/2,sw,sh,0,0,W,H);
  drawPlayersOn(x,X=>W/2+(X-BM.x)*s*WS,Z=>H/2+(Z-BM.z)*s*WS,s,true);
  x.fillStyle='rgba(255,251,240,.9)';x.fillRect(12,12,270,148);x.fillStyle='#2a2118';x.font='bold 15px sans-serif';x.textAlign='left';
  ['🛠️ Gara xe (ngay ngã tư)','🏠 Nhà & 📦 Rương chung','🏪 Chợ Làng (đi thẳng xuống Nam)','🎡 Khu vui chơi (rẽ Tây ở ngã tư)','🏘️ Phố thị (rẽ Đông ở ngã tư)','🐄 Chợ gia súc (cạnh Đông chợ)','🟨 Nhà đang chờ giao hàng'].forEach((t,i)=>x.fillText(t,22,34+i*19))}
/* ---- sự kiện ---- */
function kEv(e){if(e.k==='chest'){addLog((meta[e.id]||{}).name||'Ai đó',(meta[e.id]||{}).color||'#fff','đã '+e.m);if(e.id===myId)tone(500,.08,'triangle',.04,700)}}
function updK(dt,t){updFun(dt,t);updChest(dt);updQuest(dt);updCompass(dt);drawBigMap()}
/* ================== SÂU BỆNH, CÔN TRÙNG, GARA XE ================== */
/* ---- sâu trên ruộng ---- */
const pestMat=M(0x7fbf3a,{roughness:.6}),pestHead=M(0x3a5a1a);
function pestModel(){const g=new THREE.Group();for(let k=0;k<4;k++){const w=new THREE.Group();w.position.set((Math.random()-.5)*1.3,.18,(Math.random()-.5)*1.3);w.rotation.y=Math.random()*6;g.add(w);
  for(let s=0;s<5;s++)mesh(new THREE.SphereGeometry(.045,6,4),pestMat,0,.02*Math.sin(s),s*.07,w);mesh(new THREE.SphereGeometry(.05,6,4),pestHead,0,.02,-.06,w)}
  const sp=textSprite('🐛',{px:44,h:.4,bg:'rgba(255,240,200,.9)',border:'#c8860a'});sp.position.y=1.5;g.add(sp);g.userData.sp=sp;return g}
function syncPests(P,f,t){if(f.pest){if(!P.pestG){P.pestG=pestModel();P.g.add(P.pestG)}P.pestG.visible=true;P.pestG.userData.sp.position.y=1.5+Math.sin(t*3+P.g.position.x)*.1;P.pestG.children.forEach((w,k)=>{if(k<4)w.position.x+=Math.sin(t*2+k)*.002})}else if(P.pestG)P.pestG.visible=false}
/* ---- côn trùng để bắt bằng vợt: bướm (đã có), bọ rùa trên hoa, bọ hung dưới gốc cây ---- */
const CRAWL=[];
{const lady=()=>{const g=new THREE.Group();const b=mesh(new THREE.SphereGeometry(.07,10,8),M(0xd8292b,{roughness:.3}),0,.05,0,g);b.scale.y=.6;mesh(new THREE.SphereGeometry(.035,8,6),M(0x1a1a1a),0,.05,-.07,g);for(const[x,z]of[[.03,.02],[-.03,.02],[0,-.02]])mesh(new THREE.SphereGeometry(.015,5,4),M(0x111111),x,.085,z,g);return g};
 const beetle=()=>{const g=new THREE.Group();const b=mesh(new THREE.SphereGeometry(.09,10,8),M(0x2a5a3a,{roughness:.2,metalness:.5}),0,.06,0,g);b.scale.set(.9,.6,1.3);mesh(new THREE.ConeGeometry(.025,.1,5),M(0x1a1a1a),0,.1,-.14,g).rotation.x=-1;return g};
 const spot=k=>{for(let i=0;i<60;i++){let x,z;if(k==='beetle'){const T=OTREES[Math.floor(Math.random()*OTREES.length)];x=T[0]+(Math.random()-.5)*3;z=T[1]+(Math.random()-.5)*3}else{x=-10+Math.random()*18;z=1+Math.random()*12;if(Math.random()<.4){x=WB.x1+5+Math.random()*(WB.x2-WB.x1-10);z=WB.z1+5+Math.random()*(WB.z2-WB.z1-10)}}
   if(!PLOTS.some(p=>Math.abs(x-p.x)<1&&Math.abs(z-p.z)<1)&&!onPath(x,z))return[x,z]}return[0,10]};
 for(let i=0;i<14;i++){const m=lady();scene.add(m);const[x,z]=spot('lady');m.position.set(x,0,z);CRAWL.push({m,k:'lady',x,z,a:Math.random()*6,cT:0})}
 for(let i=0;i<6;i++){const m=beetle();scene.add(m);const[x,z]=spot('beetle');m.position.set(x,0,z);CRAWL.push({m,k:'beetle',x,z,a:Math.random()*6,cT:0,spot})}
 CRAWL.forEach(c=>c.spot=spot)}
function updBugs(dt,t){
  const up=curUp(),day=!(V&&V.s>=1&&isNightH(V.hr));
  for(const c of CRAWL){if(c.cT>0){c.cT-=dt;c.m.visible=false;if(c.cT<=0){const[x,z]=c.spot(c.k);c.x=x;c.z=z}continue}const vis=day&&(c.k!=='beetle'||up.E);c.m.visible=vis;if(!vis)continue;
    c.a+=(Math.random()-.5)*dt*3;c.x+=Math.sin(c.a)*dt*.12;c.z+=Math.cos(c.a)*dt*.12;c.m.position.set(c.x,0,c.z);c.m.rotation.y=c.a+Math.PI}
  for(const b of bflies){const u=b.userData;if(u.cT>0){u.cT-=dt;b.visible=false;if(u.cT<=0){u.cx=WB.x1+5+Math.random()*(WB.x2-WB.x1-10);u.cz=WB.z1+5+Math.random()*(WB.z2-WB.z1-10)}}}
}
function nearBug(){const fx=-Math.sin(CAM.yaw),fz=-Math.cos(CAM.yaw);let best=null,bd=2.6;
  const test=(x,z,o)=>{const dx=x-L.x,dz=z-L.z,d=Math.hypot(dx,dz);if(d<bd&&(d<.9||(dx*fx+dz*fz)/d>.2)){bd=d;best=o}};
  for(const b of bflies)if(b.visible&&!(b.userData.cT>0))test(b.position.x,b.position.z,{k:'butter',o:b,n:'🦋 Bướm'});
  for(const c of CRAWL)if(c.m.visible)test(c.x,c.z,{k:c.k,o:c,n:c.k==='lady'?'🐞 Bọ rùa':'🪲 Bọ hung'});return best}
function bugClick(){if(toolSel!==9||!owns(9))return false;const b=nearBug();if(!b)return false;if(myDur(9)<=0){toast('Vợt đã rách, ra Cửa hàng sửa nhé',1600);return true}
  swingT=.35;if(b.k==='butter')b.o.userData.cT=25+Math.random()*20;else b.o.cT=30+Math.random()*30;sendHost({t:'bug',k:b.k});return true}
function bugLook(){if(toolSel!==9)return null;const b=nearBug();return b?{t:'Click: Bắt '+b.n}:null}
/* (gara/showroom mới nằm trong s_garage.js) */
/* ---- sự kiện ---- */
function lEv(e){
  if(e.k==='pest'&&e.first&&dist(e.x,e.z,L.x,L.z)<60){addLog('Ruộng','#4f9a3a','Có sâu bò vào ruộng 🐛! Cây sẽ ngừng lớn. Dùng Máy phun thuốc hoặc Vợt để diệt.');tone(300,.2,'square',.03,220)}
  if(e.k==='spray'){burst(e.x,e.z,0xd8ffd8,22,1);noise(.5,.12,4000);popText(e.x,1.5,e.z,e.n?'Diệt '+e.n+' ổ sâu!':'Đã phun phòng sâu 🛡️','#2f7a2f')}
  if(e.k==='catchpest'){popText(e.x,1.4,e.z,'+1 🐛','#4f9a3a');tone(900,.08,'triangle',.04,1300)}
  if(e.k==='prune'){popText(e.x,2.6,e.z,'✂️ Tỉa xong! Cây sẽ ra nhiều trái hơn','#4f9a3a');noise(.2,.08,3000)}
  if(e.k==='bug'){popText(e.x,1.8,e.z,'+1 '+{butter:'🦋',lady:'🐞',beetle:'🪲'}[e.b],'#a8235a');if(e.id===myId){tone(1200,.1,'sine',.05,1700);tone(1500,.1,'sine',.04,2000,.1)}}
}
/* ================== LÀM ĐẸP: CỔNG CHỢ LÀNG, PHỐ THỊ, BIỂN CHỈ ĐƯỜNG, ĐÈN BAN ĐÊM ================== */
// Vật liệu "đèn": ban ngày tắt, tối mới sáng. Mọi đèn đăng ký vào đây thay vì sáng suốt ngày.
const NLIGHT=[];
function lightMat(color,base=1.2){const m=new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:0,roughness:.4});m.userData.bulb=base;NLIGHT.push({m,base});return m}
const roadGlass=lightMat(0xfff1c4,2.2);
const winMatN=lightMat(0xffd98a,.9);
/* ---- biển chỉ đường dạng mũi tên, đọc được cả hai mặt ---- */
function arrowSign(text,len,ang,y,parent,bg='#f4e3b5'){
  const t=textCanvas(512,112,(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle='#6b4a2f';g.lineWidth=10;g.strokeRect(5,5,W-10,H-10);g.fillStyle='#3a2a18';g.font='800 58px "Baloo 2",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,W/2-14,H/2+4,W-70)});
  const tm=M(0xffffff,{map:t}),grp=new THREE.Group();grp.position.y=y;grp.rotation.y=ang;parent.add(grp);
  const b=mesh(new THREE.BoxGeometry(len,len*.22,.07),[plankDark,plankDark,plankDark,plankDark,tm,tm],len/2+.08,0,0,grp);
  const tip=new THREE.Shape();tip.moveTo(0,-len*.15);tip.lineTo(len*.2,0);tip.lineTo(0,len*.15);tip.closePath();const tg=new THREE.ExtrudeGeometry(tip,{depth:.07,bevelEnabled:false});tg.translate(0,0,-.035);
  mesh(tg,M(0xd8392b),len+.08,0,0,grp);return grp}
{
  // cột biển chỉ đường ở ngã tư: mỗi mũi tên chỉ đúng hướng thật
  const g=new THREE.Group();g.position.set(JUNC.x-3.6,0,JUNC.z-3.6);scene.add(g);
  mesh(new THREE.CylinderGeometry(.09,.11,3.6,8),M(0x6b4a2f),0,1.8,0,g);mesh(new THREE.ConeGeometry(.16,.3,8),M(0x6b4a2f),0,3.75,0,g);mesh(new THREE.CylinderGeometry(.4,.45,.2,10),stoneMat,0,.1,0,g);
  arrowSign('NÔNG TRẠI',2.2,Math.PI/2,3.3,g,'#d8f0c0');     // chỉ về phía Bắc (-z)
  arrowSign('PHỐ THỊ',2.2,0,2.85,g,'#d8e8f8');              // chỉ sang Đông (+x)
  arrowSign('CHỢ LÀNG',2.2,-Math.PI/2,2.4,g);               // chỉ về Nam (+z)
  arrowSign('KHU VUI CHƠI',2.4,Math.PI,1.95,g,'#f8d8e8');   // chỉ sang Tây (-x)
  arrowSign('GARA XE',1.8,-Math.PI/4,1.5,g,'#e8e8e8');      // chỉ Đông Nam
  shadowAll(g);
  // biển ngay cổng nông trại
  const f=new THREE.Group();f.position.set(-3,0,WB.z2+1.4);scene.add(f);mesh(new THREE.CylinderGeometry(.08,.1,2.4,8),M(0x6b4a2f),0,1.2,0,f);arrowSign('NGÃ TƯ · CHỢ · PHỐ',2.6,-Math.PI/2,2,f);shadowAll(f);
}
/* ---- cổng Chợ Làng kiểu cổng làng xưa: trụ gạch, mái ngói cong, bảng hiệu đỏ chữ vàng, đèn lồng ---- */
{
  const g=new THREE.Group();g.position.set(0,0,MKT.z1);scene.add(g);
  const brick=M(0xa8553a,{roughness:.9}),plaster=M(0xece2c8,{roughness:.85}),tile=M(0x7a3a2a,{roughness:.75}),red=M(0xa8231b,{roughness:.5}),gold=M(0xd9a520,{metalness:.6,roughness:.3});
  for(const s of[-1,1]){mesh(new THREE.BoxGeometry(1.3,4.6,1.3),brick,s*3.9,2.3,0,g);mesh(new THREE.BoxGeometry(1.55,.25,1.55),plaster,s*3.9,4.7,0,g);
    const cap=mesh(new THREE.ConeGeometry(1.15,.7,4),tile,s*3.9,5.15,0,g);cap.rotation.y=Math.PI/4;mesh(new THREE.SphereGeometry(.16,10,8),gold,s*3.9,5.6,0,g);
    mesh(new THREE.BoxGeometry(.8,2.8,.9),brick,s*5.6,1.4,0,g);const c2=mesh(new THREE.ConeGeometry(.75,.5,4),tile,s*5.6,3.05,0,g);c2.rotation.y=Math.PI/4;
    for(const z of[-.66,.66]){mesh(new THREE.BoxGeometry(.3,2.6,.04),red,s*3.9,2.2,z,g)}}
  // mái ngói cong vắt ngang
  for(const z of[-.55,.55]){const r=mesh(new THREE.BoxGeometry(8.6,.16,1.3),tile,0,5.25+(z>0?-.12:-.12),z*1.05,g);r.rotation.x=z>0?.35:-.35}
  mesh(new THREE.BoxGeometry(8.8,.22,.3),tile,0,5.5,0,g);for(const s of[-1,1]){const h=mesh(new THREE.TorusGeometry(.35,.09,8,12,Math.PI*1.1),tile,s*4.5,5.65,0,g);h.rotation.z=s>0?-.2:Math.PI+.2}
  mesh(new THREE.BoxGeometry(6.6,.35,.5),brick,0,4.4,0,g);
  // bảng hiệu hai mặt
  const tx=textCanvas(512,128,(c,W,H)=>{c.fillStyle='#a8231b';c.fillRect(0,0,W,H);c.strokeStyle='#d9a520';c.lineWidth=10;c.strokeRect(8,8,W-16,H-16);c.fillStyle='#ffd86a';c.font='800 70px "Baloo 2",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('CHỢ LÀNG',W/2,H/2+4)});
  const tm=M(0xffffff,{map:tx});mesh(new THREE.BoxGeometry(4,1,.12),[red,red,red,red,tm,tm],0,3.75,0,g);
  // đèn lồng đỏ treo hai bên (sáng về đêm)
  const lm=lightMat(0xd8292b,1.4);for(const s of[-1,1]){mesh(new THREE.CylinderGeometry(.01,.01,.5,4),M(0x333333),s*2.4,3.05,0,g);const l=mesh(new THREE.SphereGeometry(.28,12,10),lm,s*2.4,2.6,0,g);l.scale.y=1.25;mesh(new THREE.CylinderGeometry(.12,.12,.08,8),gold,s*2.4,2.95,0,g);mesh(new THREE.CylinderGeometry(.12,.12,.08,8),gold,s*2.4,2.25,0,g)}
  shadowAll(g);
}
/* ---- đèn đường dọc các con đường lớn, đèn ở chợ, chợ gia súc, gara ---- */
{
  const P=[];for(let z=18;z<56;z+=12)P.push([2.4*(z%24?1:-1)+(z%24?1.2:-1.2),z]);
  for(let x=10;x<CX-5;x+=16)P.push([x,28.4]);for(let x=-10;x>FPX+5;x-=16)P.push([x,28.4]);for(let z=38;z<CITY.z1;z+=10)P.push([CX+4,z]);for(let z=38;z<FP.z1;z+=8)P.push([FPX-4,z]);
  P.push([-28,60],[28,60],[-28,98],[28,98],[-6,74],[6,82],[40,63.5],[66,63.5],[40,94.5],[66,94.5],[5.6,36],[JUNC.x+4,JUNC.z+3.4]);
  for(const[x,z]of P){const l=DECOB.lamps();l.position.set(x,0,z);l.traverse(o=>{if(o.material===lampGlass)o.material=roadGlass;if(o.isSprite)o.parent&&o.visible&&(o.visible=false)});scene.add(l)}
}
/* ---- Phố thị làm lại: nhà phố 2-3 tầng, cửa hàng tầng trệt có mái hiên, ban công, vỉa hè có bó vỉa, vạch qua đường, đèn giao thông ---- */
function buildTown(){
  const glass=M(0x3d5f7a,{roughness:.15,metalness:.3}),wh=M(0xf6f3ea,{roughness:.8}),dark=M(0x3a3a3e),awnC=[0xe2553d,0x3f8fd8,0x6fbf4a,0xffd23f,0xff7fb0,0xa98bff];
  const shops=['Tiệm tạp hóa','Cà phê','Tiệm may','Hiệu thuốc','Tiệm sách','Tiệm bánh','Quán phở','Tiệm hoa','Tiệm tóc','Tiệm điện'];
  CITYH.forEach((H,i)=>{
    const g=new THREE.Group();g.position.set(H.x,0,H.z);const fz=Math.sign(H.door.z-H.z);g.rotation.y=fz>0?0:Math.PI;scene.add(g);
    const fl=2+(i*7%3===0?1:0),FH=2.9,col=M(H.c,{roughness:.85});
    mesh(new THREE.BoxGeometry(6,FH*fl,5),col,0,FH*fl/2,0,g);mesh(new THREE.BoxGeometry(6.2,.25,5.2),wh,0,FH*fl+.12,0,g);mesh(new THREE.BoxGeometry(6.2,.5,.15),wh,0,FH*fl+.4,2.55,g);
    // tầng trệt: cửa hàng hoặc nhà ở
    const isShop=i%3!==1;
    if(isShop){mesh(new THREE.BoxGeometry(4.6,2.1,.06),glass,0,1.15,2.52,g);for(const x of[-2.3,0,2.3])mesh(new THREE.BoxGeometry(.12,2.2,.12),wh,x,1.1,2.56,g);
      const aw=mesh(new THREE.BoxGeometry(5.8,.08,1.3),M(awnC[i%6],{roughness:.7}),0,2.6,3.1,g);aw.rotation.x=.25;for(let k=0;k<6;k++)mesh(new THREE.ConeGeometry(.5,.25,3),M(awnC[i%6]),-2.5+k,2.42,3.72,g).rotation.x=Math.PI;
      const sn=shops[i%shops.length];const sp=signBoard(sn.toUpperCase(),2.8,0,0,0,0,'#fff8e8');sp.position.set(0,2.95,2.6);g.add(sp);
      const lt=mesh(new THREE.BoxGeometry(4.4,1.9,.02),winMatN,0,1.15,2.48,g)}
    else{mesh(new THREE.BoxGeometry(1.1,2.1,.08),M(0x6b4a2f),-1.6,1.05,2.52,g);mesh(new THREE.BoxGeometry(1.8,1.1,.06),glass,1.2,1.5,2.52,g);mesh(new THREE.BoxGeometry(1.8,1.1,.02),winMatN,1.2,1.5,2.5,g);mesh(new THREE.BoxGeometry(2.2,.12,.4),wh,1.2,.9,2.7,g);
      for(let k=0;k<4;k++)mesh(new THREE.SphereGeometry(.14,8,6),M([0xe2553d,0xffd23f,0xff7fb0,0x6fbf4a][k]),.5+k*.45,1.03,2.72,g)}
    // các tầng trên: cửa sổ, ban công có lan can và chậu cây
    for(let f=1;f<fl;f++){const y=f*FH;mesh(new THREE.BoxGeometry(6,.12,.2),wh,0,y,2.55,g);
      for(const x of[-1.5,1.5]){mesh(new THREE.BoxGeometry(1.3,1.5,.06),glass,x,y+1.3,2.52,g);mesh(new THREE.BoxGeometry(1.2,1.4,.02),winMatN,x,y+1.3,2.49,g);mesh(new THREE.BoxGeometry(1.45,.1,.12),wh,x,y+.52,2.58,g)}
      mesh(new THREE.BoxGeometry(5.4,.1,.9),wh,0,y+.2,2.95,g);for(let k=0;k<12;k++)mesh(new THREE.BoxGeometry(.04,.75,.04),dark,-2.6+k*.47,y+.6,3.38,g);mesh(new THREE.BoxGeometry(5.4,.06,.06),dark,0,y+.98,3.38,g);
      for(const x of[-2.3,2.3])mesh(new THREE.SphereGeometry(.25,8,6),M(0x4f8f2f),x,y+.45,3.1,g)}
    // biển số nhà sáng (đọc được từ đường)
    const num=textSprite('Số '+H.n,{px:30,h:.28,border:'#2a2118'});num.position.set(isShop?2.4:-1.6,2.35,2.65);g.add(num);
    shadowAll(g);
    // dấu chờ giao hàng
    const mk=textSprite('📦',{px:64,h:.7,bg:'rgba(255,240,180,.95)',border:'#e2a03a'});mk.position.set(H.x,FH*fl+1.8,H.z);mk.visible=false;mk.userData.y0=FH*fl+1.8;scene.add(mk);
    const ring=mesh(new THREE.RingGeometry(.7,.95,24),new THREE.MeshBasicMaterial({color:0xffc83a,transparent:true,opacity:.8,depthWrite:false}),H.door.x,.09,H.door.z);ring.rotation.x=-Math.PI/2;ring.visible=false;
    CITYV.markers.push({mk,ring})});
  // bó vỉa vỉa hè, vạch qua đường, đèn giao thông, tên đường ở góc phố
  const curb=M(0xd8d2c4,{roughness:.9});
  for(const S of STREETS){for(const s of[-1,1]){const c=mesh(new THREE.BoxGeometry(CITY.x2-CITY.x1,.14,.25),curb,CX,.07,S.z+s*4.05);c.receiveShadow=true}
    for(const x of[CX-6.2,CX+6.2])for(let k=0;k<7;k++){const z=S.z-3.3+k*1.1;const zb=mesh(new THREE.PlaneGeometry(1.6,.55),M(0xf4f0e0),x,.055,z);zb.rotation.x=-Math.PI/2}
    const st=signBoard(S.n.toUpperCase(),2.2,0,0,0,0,'#2f6fb5');st.position.set(CX-5.6,2.6,S.z-5.4);st.rotation.y=Math.PI;scene.add(st);mesh(new THREE.CylinderGeometry(.05,.05,2.6,6),dark,CX-5.6,1.3,S.z-5.5)}
  for(const x of[-28,28])for(const s of[-1,1]){const c=mesh(new THREE.BoxGeometry(.25,.14,CITY.z2-CITY.z1-8),curb,CX+x+s*3.05,.07,(CITY.z1+CITY.z2)/2+4)}
  for(const s of[-1,1]){const c=mesh(new THREE.BoxGeometry(.25,.14,CITY.z2-CITY.z1),curb,CX+s*4.05,.07,(CITY.z1+CITY.z2)/2)}
  // cây trong bồn dọc vỉa hè
  for(const S of STREETS)for(let x=CITY.x1+6;x<CITY.x2-4;x+=10){if(Math.abs(x-CX)<9||Math.abs(Math.abs(x-CX)-28)<5)continue;for(const s of[-1,1]){const t=new THREE.Group();t.position.set(x,0,S.z+s*4.8);scene.add(t);mesh(new THREE.BoxGeometry(.9,.3,.9),curb,0,.15,0,t);mesh(new THREE.CylinderGeometry(.1,.13,1.8,6),M(0x6b4a2f),0,1,0,t);mesh(new THREE.IcosahedronGeometry(.85,1),M(0x4f8f2f),0,2.3,0,t);shadowAll(t)}}
  // cổng chào Phố thị: hai trụ, vòm thép, chữ sáng về đêm
  // (cổng chào Phố thị mới nằm trong p_park.js)
  // trạm xe buýt
  const bs=new THREE.Group();bs.position.set(CX-12,0,CITY.z1+4.5);scene.add(bs);for(const x of[-1.4,1.4])mesh(new THREE.BoxGeometry(.08,2.4,.08),dark,x,1.2,-.4,bs);mesh(new THREE.BoxGeometry(3.2,.1,1.3),M(0x3f8fd8),0,2.45,0,bs);mesh(new THREE.BoxGeometry(2.8,1.5,.05),glass,0,1.3,-.5,bs);mesh(new THREE.BoxGeometry(2.4,.1,.45),M(0xb5844a),0,.5,-.2,bs);
  const bsg=signBoard('TRẠM XE BUÝT',1.6,0,0,0,0,'#fffbe0');bsg.position.set(0,2.75,0);bs.add(bsg);shadowAll(bs);
}
buildTown();
/* ---- đèn thật ở các khu (tối mới bật): luôn chỉ 3 đèn, dời tới các khu gần người chơi để máy không bị nặng ---- */
const AREAL=[[0,1.5,MKT.z1+6],[0,6,78],[-14,6,90],[CX,6,CITY.z1+10],[CX,6,80],[CX,6,104],[FPX,6,60],[FERRIS.x,6,FERRIS.z+3],[(LIV.x1+LIV.x2)/2,6,80],[13,4,41],[JUNC.x,5,JUNC.z],[-7,5,4]];
const AREAPOOL=[];
let nlT=0;
function updNight(dt,t){
  nlT-=dt;if(nlT>0||!V)return;nlT=.25;const night=1-dayF(V.s>=1?V.hr:12);
  for(const n of NLIGHT)n.m.emissiveIntensity=n.base*Math.pow(night,1.2);
}
// Gom các bóng đèn trang trí sẵn có (đu quay, ngựa gỗ, vòng quay, cổng khu vui chơi...) vào nhóm "tối mới sáng"
function collectLights(){const seen=new Set(NLIGHT.map(n=>n.m));for(const l of window.__mktLan||[])seen.add(l.material);if(LUXW.hlant.userData.l)for(const l of LUXW.hlant.userData.l)seen.add(l.material);seen.add(lampGlass);if(typeof goldMat!=='undefined')seen.add(goldMat);
  scene.traverse(o=>{if(!o.isMesh)return;const mats=Array.isArray(o.material)?o.material:[o.material];for(const m of mats){if(!m||!m.isMeshStandardMaterial||seen.has(m)||!(m.emissiveIntensity>0)||m.emissiveMap)continue;
    const hsl={};m.color.getHSL(hsl);if(hsl.l<.2)continue;seen.add(m);NLIGHT.push({m,base:m.emissiveIntensity})}})}
setTimeout(collectLights,2500);setInterval(collectLights,10000);
/* ================== GIAO THÔNG PHỐ THỊ: VẠCH KẺ ĐƯỜNG, ĐÈN GIAO THÔNG, XE CỘ CHẠY THẬT ================== */
// Làn xe (đi bên phải): đại lộ dọc Bắc-Nam và 3 con đường ngang Đông-Tây. Xe dừng đèn đỏ, giữ khoảng cách, nhường người đi bộ.
const TR={cars:[],heads:[],phase:0,t:0};
{
  // vạch kẻ: tim đường đôi màu vàng, mép làn trắng, vạch dừng trước giao lộ
  const yel=M(0xf2c230,{roughness:.6}),whi=M(0xf4f0e0,{roughness:.6});
  const strip=(w,d,m,x,z)=>{const p=mesh(new THREE.PlaneGeometry(w,d),m,x,.058,z);p.rotation.x=-Math.PI/2;return p};
  const zs=[CITY.z1,...STREETS.flatMap(S=>[S.z-4,S.z+4]),CITY.z2];
  for(let k=0;k<zs.length;k+=2){const a=zs[k],b=zs[k+1],L2=b-a,m=(a+b)/2;if(L2<1)continue;for(const o of[-.12,.12])strip(.1,L2,yel,CX+o,m);for(const o of[-3.7,3.7])strip(.1,L2,whi,CX+o,m)}
  const xs=[CITY.x1,CX-4,CX+4,CITY.x2];
  for(const S of STREETS)for(let k=0;k<xs.length;k+=2){const a=xs[k],b=xs[k+1],m=(a+b)/2;for(const o of[-.12,.12])strip(b-a,.1,yel,m,S.z+o);for(const o of[-3.7,3.7])strip(b-a,.1,whi,m,S.z+o)}
  for(const S of STREETS){strip(3.6,.35,whi,CX-2,S.z-5);strip(3.6,.35,whi,CX+2,S.z+5);strip(.35,3.6,whi,CX-5,S.z+2);strip(.35,3.6,whi,CX+5,S.z-2)}
  // đèn giao thông ở 4 góc mỗi giao lộ; đầu đèn quay về phía xe đang tới
  const dark=M(0x2f2f33,{roughness:.6});
  for(const S of STREETS)for(const[cx,cz,face,axis]of[[CX+4.6,S.z-4.6,Math.PI,'ns'],[CX-4.6,S.z+4.6,0,'ns'],[CX-4.6,S.z-4.6,Math.PI/2,'ew'],[CX+4.6,S.z+4.6,-Math.PI/2,'ew']]){
    const g=new THREE.Group();g.position.set(cx,0,cz);scene.add(g);mesh(new THREE.CylinderGeometry(.08,.1,3.6,8),dark,0,1.8,0,g);
    const hd=new THREE.Group();hd.position.y=3.3;hd.rotation.y=face;g.add(hd);mesh(new THREE.BoxGeometry(.38,1,.3),dark,0,0,0,hd);mesh(new THREE.BoxGeometry(.5,1.12,.04),M(0x111111),0,0,-.16,hd);
    const lamps=[0xd8392b,0xffb21c,0x3fcf4a].map((c,k)=>{const m=new THREE.MeshStandardMaterial({color:0x1a1a1a,emissive:c,emissiveIntensity:0});mesh(new THREE.CylinderGeometry(.11,.11,.05,12),m,0,.3-k*.3,.17,hd).rotation.x=Math.PI/2;
      const v=mesh(new THREE.CylinderGeometry(.13,.13,.12,12,1,true,0,Math.PI),dark,0,.38-k*.3,.22,hd);v.rotation.set(Math.PI/2,0,0);return m});
    TR.heads.push({axis,lamps});shadowAll(g)}
  // xe: ô tô con, xe tải nhỏ và xe máy có người lái
  const carc=[0xd8392b,0x3f6fb5,0xf4f4f0,0xffd23f,0x2a2a2e,0x6fbf4a,0xff8a3a,0x9aa3ad];
  function carModel(i){const g=new THREE.Group(),c=M(carc[i%carc.length],{roughness:.3,metalness:.35}),gl=M(0x2c3e50,{roughness:.1,metalness:.5}),tire=M(0x1a1a1a);
    if(i%7===3){mesh(new THREE.BoxGeometry(1.9,1.1,1.6),c,0,1,-1.25,g);mesh(new THREE.BoxGeometry(1.95,1.7,2.6),M(0xeeeeee),0,1.3,.75,g);mesh(new THREE.BoxGeometry(1.7,.55,.05),gl,0,1.25,-2.06,g)}
    else{mesh(new THREE.BoxGeometry(1.75,.7,3.9),c,0,.62,0,g);mesh(new THREE.BoxGeometry(1.55,.62,2),c,0,1.25,.25,g);mesh(new THREE.BoxGeometry(1.57,.5,1.9),gl,0,1.27,.25,g)}
    for(const[x,z]of[[-.85,-1.25],[.85,-1.25],[-.85,1.25],[.85,1.25]])mesh(new THREE.CylinderGeometry(.33,.33,.24,12),tire,x,.33,z,g).rotation.z=Math.PI/2;
    const hl=lightMat(0xfff4c8,1.6);for(const x of[-.55,.55]){mesh(new THREE.BoxGeometry(.3,.15,.05),hl,x,.75,-1.96,g);mesh(new THREE.BoxGeometry(.3,.12,.05),M(0xd8392b,{emissive:0xd8392b,emissiveIntensity:.4}),x,.75,1.96,g)}
    shadowAll(g);return g}
  function bikeModel(i){const g=VEHMODEL[2]();const r=buildChibi({color:['#3f8fd8','#e2553d','#6fbf4a','#ffd23f'][i%4],hair:'#2a1a12'},['cap,tee,none_a','nonla,baba,none_a','beanie,hoodie,none_a','bow,dress,none_a'][i%4]);
    r.g.position.y=.82-.42;r.legs[0].rotation.x=r.legs[1].rotation.x=-1.3;r.arms[0].rotation.x=r.arms[1].rotation.x=-1.2;g.add(r.g);shadowAll(g);return g}
  // các làn: điểm đầu, hướng, độ dài
  const lanes=[{x:CX-2,z:CITY.z1-1,dx:0,dz:1,len:CITY.z2-CITY.z1+2,ax:'ns'},{x:CX+2,z:CITY.z2+1,dx:0,dz:-1,len:CITY.z2-CITY.z1+2,ax:'ns'}];
  for(const S of STREETS){lanes.push({x:CITY.x1-1,z:S.z+2,dx:1,dz:0,len:CITY.x2-CITY.x1+2,ax:'ew'});lanes.push({x:CITY.x2+1,z:S.z-2,dx:-1,dz:0,len:CITY.x2-CITY.x1+2,ax:'ew'})}
  TR.lanes=lanes;let id=0;
  lanes.forEach((ln,li)=>{const n=ln.ax==='ns'?4:3;for(let k=0;k<n;k++){const bike=(id%3===1);const m=bike?bikeModel(id):carModel(id);scene.add(m);TR.cars.push({m,ln,s:(k/n)*ln.len+Math.random()*4,v:0,vmax:bike?6.5:7.5+Math.random()*2,bike,len:bike?2:4.4,honk:0});id++}});
}
for(const c of TR.cars){const ln=c.ln;c.m.position.set(ln.x+ln.dx*c.s,0,ln.z+ln.dz*c.s);c.m.rotation.y=Math.atan2(-ln.dx,-ln.dz);c.m.visible=c.s>0}
function lightState(ax,t){const c=t%18;const ns=c<7?'g':c<9?'y':'r',ew=c<9?'r':c<16?'g':'y';return ax==='ns'?ns:ew}
function updTraffic(dt,t){
  if(L.x<CITY.x1-60)return;
  TR.heads.forEach(h=>{const st=lightState(h.axis,t);h.lamps[0].emissiveIntensity=st==='r'?2:0;h.lamps[1].emissiveIntensity=st==='y'?2:0;h.lamps[2].emissiveIntensity=st==='g'?2:0});
  // vị trí vạch dừng trên mỗi làn (tính theo quãng đường s)
  for(const c of TR.cars){const ln=c.ln;let lim=Infinity;
    // xe phía trước cùng làn
    for(const o of TR.cars)if(o!==c&&o.ln===ln&&o.s>c.s){const gap=o.s-c.s-(o.len+c.len)/2;if(gap<lim)lim=gap-1.2}
    // đèn đỏ ở các giao lộ phía trước
    const st=lightState(ln.ax,t);if(st!=='g')for(const S of STREETS){let stop;if(ln.ax==='ns'){const zl=ln.dz>0?S.z-5:S.z+5;stop=(zl-ln.z)*ln.dz}else{const xl=ln.dx>0?CX-5:CX+5;stop=(xl-ln.x)*ln.dx}
      const d=stop-c.s-c.len/2;if(d>-.5&&d<lim&&!(st==='y'&&d<3))lim=d}
    // nhường người đi bộ (người chơi) đứng trước mũi xe
    const px=ln.x+ln.dx*c.s,pz=ln.z+ln.dz*c.s,fx=L.x-px,fz=L.z-pz,ahead=fx*ln.dx+fz*ln.dz,side=Math.abs(fx*ln.dz-fz*ln.dx);
    if(ahead>0&&ahead<6&&side<1.6&&L.y<1){lim=Math.min(lim,ahead-c.len/2-1.5);c.honk-=dt;if(c.honk<=0&&dist(px,pz,L.x,L.z)<9){c.honk=2.5;tone(c.bike?520:330,.25,'square',.03,c.bike?560:310)}}
    for(const p of V&&V.P||[]){if(p[0]===myId)continue;const gx=p[1]-px,gz=p[2]-pz,a2=gx*ln.dx+gz*ln.dz;if(a2>0&&a2<6&&Math.abs(gx*ln.dz-gz*ln.dx)<1.6)lim=Math.min(lim,a2-c.len/2-1.5)}
    const want=lim<.3?0:Math.min(c.vmax,Math.max(0,lim)*1.4);c.v+=(want-c.v)*Math.min(1,dt*(want<c.v?4:1.2));c.s+=c.v*dt;
    if(c.s>ln.len){c.s=-Math.random()*20;}
    const x=ln.x+ln.dx*c.s,z=ln.z+ln.dz*c.s;c.m.position.set(x,0,z);c.m.rotation.y=Math.atan2(-ln.dx,-ln.dz);c.m.visible=c.s>0}
}
/* ================== KHU VUI CHƠI: HÀNG CHỤC TRÒ CHƠI ================== */
// Mỗi trò có mô hình, chuyển động riêng và chỗ ngồi; người chơi nhấn E ở điểm lên để ngồi, đi lại để xuống.
const RIDE2={on:false,k:'',seat:0,t:0};const RD={};
const bulbM=lightMat(0xfff1c4,1.8),redM=M(0xd8392b,{roughness:.5}),ylwM=M(0xffd23f,{roughness:.5}),bluM=M(0x3f8fd8,{roughness:.5}),whM=M(0xf6f3ea,{roughness:.6}),stl=M(0x9aa3ad,{metalness:.5,roughness:.35});
const bar3=(a,b,r,m,parent)=>{const v=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),o=mesh(new THREE.CylinderGeometry(r,r,v.length(),6),m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,parent);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return o};
const funSign=(t,x,z,y=2.6,ry=0)=>{const s=signBoard(t,2.2,x,y,z,ry,'#fff0f6');scene.add(s);return s};
/* 1. Tàu lượn siêu tốc */
{
  const pts=[[-102,1.3,79],[-102,1.3,72],[-105,3.5,68.5],[-111,9,68.5],[-117,12.5,70],[-123,11,72.5],[-127,6,77],[-125.5,2,82],[-121,5.5,87],[-115,9,89],[-109,5,88.5],[-104.5,2,86],[-102,1.3,82.5]].map(p=>new THREE.Vector3(...p));
  const cv=new THREE.CatmullRomCurve3(pts,true,'catmullrom',.4);const g=new THREE.Group();scene.add(g);
  for(const o of[-.45,.45]){const P2=cv.getSpacedPoints(240).map((p,i,a)=>{const t2=cv.getTangent(i/240);const n=new THREE.Vector3(-t2.z,0,t2.x).normalize();return p.clone().addScaledVector(n,o)});mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P2,true),300,.07,6,true),redM,0,0,0,g)}
  const N=120,ti=new THREE.InstancedMesh(new THREE.BoxGeometry(1.1,.06,.18),M(0x6b4a2f),N),sp=new THREE.InstancedMesh(new THREE.CylinderGeometry(.08,.1,1,6),whM,N/2),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),sc=new THREE.Vector3(1,1,1);
  for(let i=0;i<N;i++){const p=cv.getPointAt(i/N),t2=cv.getTangentAt(i/N);q.setFromUnitVectors(new THREE.Vector3(0,0,1),new THREE.Vector3(t2.x,0,t2.z).normalize());v.copy(p);v.y-=.05;m4.compose(v,q,sc);ti.setMatrixAt(i,m4);
    if(i%2===0){const h=p.y;if(h>1.2){sc.set(1,h,1);v.set(p.x,h/2,p.z);m4.compose(v,new THREE.Quaternion(),sc);sp.setMatrixAt(i/2,m4);sc.set(1,1,1)}else{sc.set(0,0,0);m4.compose(v,q,sc);sp.setMatrixAt(i/2,m4);sc.set(1,1,1)}}}
  g.add(ti,sp);const cars=[];for(let i=0;i<3;i++){const c=new THREE.Group();scene.add(c);mesh(new THREE.BoxGeometry(1.1,.5,1.5),[redM,ylwM,bluM][i],0,.35,0,c);mesh(new THREE.BoxGeometry(1.1,.6,.15),[redM,ylwM,bluM][i],0,.7,.7,c);mesh(new THREE.BoxGeometry(.9,.08,.9),M(0x2a2a2a),0,.62,-.05,c);cars.push(c);shadowAll(c)}
  const st=new THREE.Group();st.position.set(-100.4,0,79);scene.add(st);mesh(new THREE.BoxGeometry(1.6,.6,7),whM,0,.3,0,st);mesh(new THREE.BoxGeometry(2.4,.15,7.6),redM,-.6,3,0,st);for(const z of[-3.5,3.5])mesh(new THREE.CylinderGeometry(.08,.08,3,6),stl,.6,1.5,z,st);shadowAll(st);
  funSign('TÀU LƯỢN SIÊU TỐC',-99.4,75,2.4,-Math.PI/2);shadowAll(g);
  RD.coaster={cv,cars,u:0,seats:3,upd(dt){const y=cv.getPointAt(this.u).y;this.u=(this.u+dt*(.012+.0055*Math.max(0,13-y)))%1;cars.forEach((c,i)=>{const u=(this.u-i*.012+1)%1,p=cv.getPointAt(u),t2=cv.getTangentAt(u);c.position.copy(p);c.lookAt(p.x-t2.x,p.y-t2.y,p.z-t2.z);c.userData.yaw=Math.atan2(-t2.x,-t2.z)})},
    seat(i){const c=cars[i%3];return{x:c.position.x,y:c.position.y+.2,z:c.position.z,yaw:c.userData.yaw}},dur:26};
}
/* 2. Đu quay dây văng */
{
  const C={x:-108,z:62},g=new THREE.Group();g.position.set(C.x,0,C.z);scene.add(g);mesh(new THREE.CylinderGeometry(.35,.55,7,12),stl,0,3.5,0,g);
  const top=new THREE.Group();top.position.y=7;g.add(top);mesh(new THREE.CylinderGeometry(3.2,3.2,.3,24),ylwM,0,0,0,top);mesh(new THREE.ConeGeometry(3.4,1.4,24),redM,0,.85,0,top);for(let i=0;i<16;i++){const a=i/16*6.28;mesh(new THREE.SphereGeometry(.1,6,4),bulbM,Math.cos(a)*3.25,-.15,Math.sin(a)*3.25,top)}
  const chairs=[];for(let i=0;i<12;i++){const c=new THREE.Group();g.add(c);const ch=mesh(new THREE.CylinderGeometry(.01,.01,1,3),M(0x777777),0,0,0,c);mesh(new THREE.BoxGeometry(.5,.08,.45),[redM,bluM,ylwM][i%3],0,-.5,0,c);mesh(new THREE.BoxGeometry(.5,.4,.06),[redM,bluM,ylwM][i%3],0,-.32,.2,c);chairs.push(c)}
  shadowAll(g);funSign('ĐU QUAY DÂY VĂNG',-108,55.2,2.4);
  RD.chairs={chairs,top,a:0,seats:12,R:2.2,lift:0,upd(dt,t){const c=(t%30),sp=c<5?c/5:c<23?1:c<28?(28-c)/5:0;this.a+=dt*sp*1.6;this.R=2.4+sp*2.6;this.lift=sp;top.rotation.y=-this.a;
      chairs.forEach((ch,i)=>{const a=this.a+i/12*Math.PI*2;ch.position.set(Math.cos(a)*this.R,6.3-sp*.6-(1-sp)*3.2,Math.sin(a)*this.R);ch.rotation.set(0,-a,-sp*.75)})},
    seat(i){const ch=chairs[i],p=ch.getWorldPosition(new THREE.Vector3());const a=this.a+i/12*Math.PI*2;return{x:p.x,y:p.y-1.05,z:p.z,yaw:-a+Math.PI}}};
}
/* 3. Tháp rơi tự do */
{
  const C={x:-124,z:50},g=new THREE.Group();g.position.set(C.x,0,C.z);scene.add(g);mesh(new THREE.CylinderGeometry(.6,.9,21,12),stl,0,10.5,0,g);mesh(new THREE.CylinderGeometry(1,1,.6,12),redM,0,21.2,0,g);
  for(let y=2;y<21;y+=2)mesh(new THREE.SphereGeometry(.12,6,4),bulbM,0,y,.75,g);
  const ring=new THREE.Group();g.add(ring);mesh(new THREE.CylinderGeometry(1.7,1.7,.5,16),ylwM,0,0,0,ring);for(let i=0;i<8;i++){const a=i/8*6.28;mesh(new THREE.BoxGeometry(.5,.8,.4),redM,Math.cos(a)*1.9,.2,Math.sin(a)*1.9,ring).rotation.y=-a}
  shadowAll(g);funSign('THÁP RƠI TỰ DO',-124,53.6,2.4);
  RD.drop={ring,seats:8,h:.8,upd(dt,t){const c=t%22;let h;if(c<4)h=.8;else if(c<14)h=.8+(c-4)/10*16.2;else if(c<16)h=17;else if(c<17.1){const f=(c-16)/1.1;h=17-16.2*f*f}else if(c<19)h=.8+Math.abs(Math.sin((c-17.1)*5))*.6*(19-c)/1.9;else h=.8;this.h=h;ring.position.y=h},
    seat(i){const a=i/8*Math.PI*2;return{x:-124+Math.cos(a)*2.3,y:this.h-.6,z:50+Math.sin(a)*2.3,yaw:Math.atan2(-Math.cos(a),-Math.sin(a))}},cycle:22};
}
/* 4. Thuyền hải tặc */
{
  const C={x:-100,z:50},g=new THREE.Group();g.position.set(C.x,0,C.z);scene.add(g);for(const x of[-1.8,1.8])for(const z of[-1.6,1.6])bar3([x*1.6,0,z],[0,7,0],.14,M(0x6b4a2f),g);
  const piv=new THREE.Group();piv.position.y=7;g.add(piv);const ship=new THREE.Group();ship.position.y=-4.8;piv.add(ship);const wd=M(0x8a5a32,{roughness:.8});
  mesh(new THREE.BoxGeometry(8,1.2,2.4),wd,0,0,0,ship);for(const s of[-1,1]){const p=mesh(new THREE.ConeGeometry(1.2,2,4),wd,s*4.8,.2,0,ship);p.rotation.z=-s*Math.PI/2;p.scale.set(1,1,.8)}mesh(new THREE.BoxGeometry(7.6,.1,2),M(0xc9a26a),0,.62,0,ship);
  mesh(new THREE.CylinderGeometry(.08,.08,3,6),wd,0,2,0,ship);const sail=mesh(new THREE.PlaneGeometry(2,1.6),new THREE.MeshStandardMaterial({color:0x2a2a2a,side:THREE.DoubleSide}),0,2.4,.05,ship);
  const sk=textSprite('☠️',{px:60,h:.6,bg:'rgba(0,0,0,0)'});sk.position.set(0,2.4,.2);ship.add(sk);mesh(new THREE.TorusGeometry(.3,.05,6,12),stl,0,4.8,0,ship);
  shadowAll(g);funSign('THUYỀN HẢI TẶC',-100,45.6,2.4);
  RD.pirate={ship,piv,seats:6,a:0,upd(dt,t){const c=t%24,amp=c<3?c/3:c<19?1:c<23?(23-c)/4:0;this.a=Math.sin(t*1.15)*1.05*amp;piv.rotation.z=this.a},
    seat(i){const dx=-3+i*1.2,a=this.a;return{x:-100+dx*Math.cos(a)-(-4.15)*Math.sin(a),y:7+dx*Math.sin(a)+(-4.15)*Math.cos(a),z:50+(i%2?.5:-.5),yaw:Math.PI/2}}};
}
/* 5. Tách trà xoay */
{
  const C={x:-56,z:88},g=new THREE.Group();g.position.set(C.x,0,C.z);scene.add(g);mesh(new THREE.CylinderGeometry(4.6,4.7,.3,32),M(0xa98bff),0,.15,0,g);const plat=new THREE.Group();g.add(plat);
  const cups=[];for(let i=0;i<4;i++){const a=i/4*Math.PI*2,cp=new THREE.Group();cp.position.set(Math.cos(a)*2.6,.3,Math.sin(a)*2.6);plat.add(cp);const cm=M([0xff7fb0,0xffd23f,0x8cc4ea,0x9ed9c0][i],{roughness:.35});
    mesh(new THREE.CylinderGeometry(1,.75,1,20,1,true),cm,0,.5,0,cp);mesh(new THREE.CircleGeometry(.75,20),cm,0,.05,0,cp).rotation.x=-Math.PI/2;mesh(new THREE.TorusGeometry(.35,.08,8,12,Math.PI),cm,1.05,.5,0,cp).rotation.z=-Math.PI/2;cups.push(cp)}
  mesh(new THREE.CylinderGeometry(.4,.4,1.6,12),whM,0,.8,0,g);mesh(new THREE.SphereGeometry(.6,14,10),M(0xff7fb0),0,1.9,0,g);shadowAll(g);funSign('TÁCH TRÀ XOAY',-56,83.4,2.4,Math.PI);
  RD.cups={plat,cups,seats:4,upd(dt,t){plat.rotation.y=t*.5;cups.forEach((c,i)=>c.rotation.y=t*(1.6+i*.3)*(i%2?1:-1))},seat(i){const c=this.cups[i],p=c.getWorldPosition(new THREE.Vector3());const a=c.rotation.y+plat.rotation.y;return{x:p.x+Math.cos(a)*.35,y:.3,z:p.z-Math.sin(a)*.35,yaw:a}}};
}
/* 6. Tàu hỏa mini chạy quanh khu */
{
  const I=1.5,R={x1:FP.x1+I,x2:FP.x2-I,z1:FP.z1+I,z2:FP.z2-I},W=R.x2-R.x1,Hh=R.z2-R.z1,P=2*(W+Hh);
  const at=s=>{s=((s%P)+P)%P;if(s<W)return[R.x1+s,R.z1,0];s-=W;if(s<Hh)return[R.x2,R.z1+s,1];s-=Hh;if(s<W)return[R.x2-s,R.z2,2];s-=W;return[R.x1,R.z2-s,3]};
  const tieM=M(0x6b4a2f),railM=stl;for(const[x1,z1,x2,z2]of[[R.x1,R.z1,R.x2,R.z1],[R.x2,R.z1,R.x2,R.z2],[R.x1,R.z2,R.x2,R.z2],[R.x1,R.z1,R.x1,R.z2]]){const L2=Math.hypot(x2-x1,z2-z1),hz=x1===x2;
    for(const o of[-.4,.4])mesh(new THREE.BoxGeometry(hz?.06:L2,.06,hz?L2:.06),railM,(x1+x2)/2+(hz?o:0),.08,(z1+z2)/2+(hz?0:o))}
  const cars=[];const cc=[0xd8392b,0x3f8fd8,0xffd23f,0x6fbf4a];for(let i=0;i<4;i++){const c=new THREE.Group();scene.add(c);
    if(!i){mesh(new THREE.BoxGeometry(1,1,2),redM,0,.75,0,c);mesh(new THREE.CylinderGeometry(.45,.45,1.4,12),M(0x2a2a2a),0,.9,-.6,c).rotation.x=Math.PI/2;mesh(new THREE.CylinderGeometry(.15,.2,.6,8),M(0x2a2a2a),0,1.5,-1,c);mesh(new THREE.BoxGeometry(1,.8,.8),redM,0,1.4,.5,c)}
    else{mesh(new THREE.BoxGeometry(1,.5,1.8),M(cc[i]),0,.55,0,c);mesh(new THREE.BoxGeometry(.9,.06,1.6),M(0x2a2a2a),0,.82,0,c)}
    for(const z of[-.6,.6])for(const x of[-.5,.5])mesh(new THREE.CylinderGeometry(.22,.22,.1,10),M(0x1a1a1a),x,.25,z,c).rotation.z=Math.PI/2;shadowAll(c);cars.push(c)}
  const stn=new THREE.Group();stn.position.set(-66,0,47.6);scene.add(stn);mesh(new THREE.BoxGeometry(4,.3,1.4),whM,0,.15,0,stn);for(const x of[-1.8,1.8])mesh(new THREE.CylinderGeometry(.07,.07,2.6,6),stl,x,1.3,.4,stn);mesh(new THREE.BoxGeometry(4.4,.12,1.8),bluM,0,2.6,0,stn);shadowAll(stn);funSign('GA TÀU MINI',-66,48.3,2.9);
  RD.train={at,cars,s:0,seats:3,upd(dt){this.s+=dt*3.2;cars.forEach((c,i)=>{const[x,z]=at(this.s-i*2.3),[x2,z2]=at(this.s-i*2.3+.5);c.position.set(x,0,z);c.rotation.y=Math.atan2(-(x2-x),-(z2-z))})},
    seat(i){const c=cars[i+1];return{x:c.position.x,y:.45,z:c.position.z,yaw:c.rotation.y}}};
}
/* 7. Cầu trượt khổng lồ */
{
  const top=new THREE.Vector3(-128,6.2,60),cv=new THREE.CatmullRomCurve3([top,new THREE.Vector3(-126,5,60.5),new THREE.Vector3(-124,3.6,62.5),new THREE.Vector3(-123.5,2.4,65.5),new THREE.Vector3(-121.5,1,67),new THREE.Vector3(-119.5,.4,67.3)]);
  const g=new THREE.Group();scene.add(g);mesh(new THREE.TubeGeometry(cv,40,.6,10,false),new THREE.MeshStandardMaterial({color:0x3fbf8a,roughness:.3,side:THREE.DoubleSide,transparent:true,opacity:.85}),0,0,0,g);
  const tw=new THREE.Group();tw.position.set(-128,0,60);g.add(tw);for(const x of[-.8,.8])for(const z of[-.8,.8])mesh(new THREE.CylinderGeometry(.08,.08,6.4,6),ylwM,x,3.2,z,tw);mesh(new THREE.BoxGeometry(2,.15,2),redM,0,6,0,tw);mesh(new THREE.ConeGeometry(1.5,1.2,4),bluM,0,7.6,0,tw).rotation.y=Math.PI/4;
  for(let y=.4;y<6;y+=.45)mesh(new THREE.BoxGeometry(.9,.05,.08),whM,0,y,1,tw);shadowAll(g);funSign('CẦU TRƯỢT',-128,65.2,2.2);
  RD.slide={cv,seats:1,upd(){},seat(i,el){const f=Math.min(1,Math.max(0,(el-1.2)/2.4)),p=el<1.2?top:cv.getPointAt(f),t2=cv.getTangentAt(Math.min(.99,f));return{x:p.x,y:p.y-.1,z:p.z,yaw:Math.atan2(-t2.x,-t2.z)}},dur:4.2};
}
/* 8. Nhà ma */
{
  const g=new THREE.Group();g.position.set(-92,0,88);scene.add(g);const dk=M(0x3a2a3a,{roughness:.9});mesh(new THREE.BoxGeometry(6,4,5),dk,0,2,0,g);
  const sh=new THREE.Shape();sh.moveTo(-3.4,0);sh.lineTo(0,2.6);sh.lineTo(3.4,0);sh.closePath();const rg=new THREE.ExtrudeGeometry(sh,{depth:5.4,bevelEnabled:false});rg.translate(0,0,-2.7);mesh(rg,M(0x1e1a24),0,4,0,g);
  mesh(new THREE.BoxGeometry(1.3,2.2,.1),M(0x1a1010),0,1.1,-2.52,g);const eyeM=lightMat(0x9aff5a,2.2);for(const x of[-1.8,1.8]){mesh(new THREE.BoxGeometry(.9,.9,.06),eyeM,x,2.6,-2.52,g)}
  const gh=textSprite('👻',{px:80,h:.9,bg:'rgba(0,0,0,0)'});gh.position.set(2.2,4.8,-2.6);g.add(gh);for(let i=0;i<3;i++){const t=mesh(new THREE.ConeGeometry(.5,1.5,6),M(0x2a2a2a),-2.5+i*.4,.75,-3.2-i*.3,g)}
  shadowAll(g);window.__hsg=funSign('NHÀ MA 👻',-92,85.3,4.4,Math.PI);RD.haunt={g,gh,seats:1,upd(dt,t){gh.position.y=4.8+Math.sin(t*2)*.3}};
}
/* 9. Xe điện đụng */
const BUMP={on:false,x:0,z:0,vx:0,vz:0,yaw:0,npc:[]};
{
  const A={x1:-64,x2:-48,z1:60,z2:72};BUMP.A=A;const g=new THREE.Group();scene.add(g);
  const fl=mesh(new THREE.PlaneGeometry(A.x2-A.x1,A.z2-A.z1),M(0x5a5f68,{roughness:.4,metalness:.2}),(A.x1+A.x2)/2,.05,(A.z1+A.z2)/2,g);fl.rotation.x=-Math.PI/2;
  for(const[x1,z1,x2,z2]of[[A.x1,A.z1,A.x2,A.z1],[A.x1,A.z2,A.x2,A.z2],[A.x1,A.z1,A.x1,A.z2],[A.x2,A.z1,A.x2,A.z2]])mesh(new THREE.BoxGeometry(Math.abs(x2-x1)+.3,.6,Math.abs(z2-z1)+.3),ylwM,(x1+x2)/2,.3,(z1+z2)/2,g);
  for(const[x,z]of[[A.x1,A.z1],[A.x2,A.z1],[A.x1,A.z2],[A.x2,A.z2]])mesh(new THREE.CylinderGeometry(.12,.12,4,6),stl,x,2,z,g);const rf=mesh(new THREE.BoxGeometry(A.x2-A.x1+.4,.1,A.z2-A.z1+.4),new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.25}),(A.x1+A.x2)/2,4,(A.z1+A.z2)/2,g);
  for(let i=0;i<12;i++)mesh(new THREE.SphereGeometry(.12,6,4),bulbM,A.x1+i*(A.x2-A.x1)/11,3.9,A.z1,g);shadowAll(g);BUMP.g=g;BUMP.sg=funSign('XE ĐIỆN ĐỤNG',-56,59.6,4.4,Math.PI);
  const mk=c=>{const b=new THREE.Group();b.userData.dyn=1;mesh(new THREE.BoxGeometry(1.2,.4,1.6),M(c,{roughness:.3,metalness:.3}),0,.35,0,b);mesh(new THREE.TorusGeometry(.75,.12,6,16),M(0x1a1a1a),0,.25,0,b).rotation.x=Math.PI/2;mesh(new THREE.CylinderGeometry(.03,.03,3.4,4),stl,0,2,.5,b);mesh(new THREE.SphereGeometry(.1,6,4),bulbM,0,3.7,.5,b);shadowAll(b);return b};
  BUMP.mk=mk;for(let i=0;i<5;i++){const m=mk([0xe2553d,0x3f8fd8,0x6fbf4a,0xff7fb0,0xa98bff][i]);scene.add(m);BUMP.npc.push({m,x:A.x1+3+i*2.5,z:A.z1+3+(i%2)*5,vx:(Math.random()-.5)*5,vz:(Math.random()-.5)*5})}
  BUMP.me=mk(0xffd23f);BUMP.me.visible=false;scene.add(BUMP.me);
}
function updBump(dt){
  const A=BUMP.A,all=[...BUMP.npc];if(BUMP.on)all.push(BUMP);
  for(const c of BUMP.npc){if(Math.random()<dt*.5){c.vx+=(Math.random()-.5)*4;c.vz+=(Math.random()-.5)*4}const sp=Math.hypot(c.vx,c.vz);if(sp>5){c.vx*=5/sp;c.vz*=5/sp}if(sp<2){c.vx*=1.2;c.vz*=1.2}}
  if(BUMP.on){const f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),r=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);BUMP.yaw-=r*dt*2.4;BUMP.vx+=-Math.sin(BUMP.yaw)*f*dt*9;BUMP.vz+=-Math.cos(BUMP.yaw)*f*dt*9;BUMP.vx*=1-dt*1.5;BUMP.vz*=1-dt*1.5}
  for(const c of all){c.x+=c.vx*dt;c.z+=c.vz*dt;if(c.x<A.x1+.9){c.x=A.x1+.9;c.vx=Math.abs(c.vx)}if(c.x>A.x2-.9){c.x=A.x2-.9;c.vx=-Math.abs(c.vx)}if(c.z<A.z1+.9){c.z=A.z1+.9;c.vz=Math.abs(c.vz)}if(c.z>A.z2-.9){c.z=A.z2-.9;c.vz=-Math.abs(c.vz)}}
  for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d<1.6&&d>0){const nx=dx/d,nz=dz/d,p=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz;if(p>0){a.vx-=p*nx;a.vz-=p*nz;b.vx+=p*nx;b.vz+=p*nz;if((a===BUMP||b===BUMP)){tone(140,.15,'square',.06,90);noise(.1,.12,800)}}const o=(1.6-d)/2;a.x-=nx*o;a.z-=nz*o;b.x+=nx*o;b.z+=nz*o}}
  for(const c of BUMP.npc){c.m.position.set(c.x,0,c.z);c.m.rotation.y=Math.atan2(-c.vx,-c.vz)}
  BUMP.me.visible=BUMP.on;if(BUMP.on){L.x=BUMP.x;L.z=BUMP.z;L.yaw=BUMP.yaw;BUMP.me.position.set(BUMP.x,0,BUMP.z);BUMP.me.rotation.y=BUMP.yaw;myDance=12}
}
function startBump(){BUMP.on=true;BUMP.x=(BUMP.A.x1+BUMP.A.x2)/2;BUMP.z=BUMP.A.z1+1.5;BUMP.vx=BUMP.vz=0;BUMP.yaw=Math.PI;myDance=12;if(SET.view==='fp'){danceFP=true;SET.view='tp';CAM.pitch=.35}toast('🚗 Lái xe điện đụng: W/S chạy, A/D quẹo, đụng thoải mái! Nhấn E để ra.',3000)}
function stopBump(){BUMP.on=false;myDance=0;L.x=-56;L.z=58.4;if(danceFP){danceFP=false;SET.view='fp'}toast('Đã ra khỏi xe điện đụng',1200)}
/* ---- lên / xuống trò chơi ---- */
function startRide2(k){
  if(k==='bumper'){startBump();return}
  if(k==='haunt'){hauntRun();return}
  const R=RD[k];if(!R)return;RIDE2.on=true;RIDE2.k=k;RIDE2.seat=Math.floor(Math.random()*R.seats);RIDE2.t=0;RIDE2.c0=R.cycle?performance.now()/1000%R.cycle:0;myDance=12;
  if(SET.view==='fp'){danceFP=true;SET.view='tp';CAM.pitch=.3}toast('🎢 '+RIDEA[k].n+'! '+(R.dur?'Ngồi chắc nhé…':'Đi lại để xuống.'),2000);tone(660,.15,'triangle',.05,990)}
function endRide2(msg){const k=RIDE2.k;RIDE2.on=false;L.y=0;const A=RIDEA[k];L.x=A.x;L.z=A.z;if(myDance===12)myDance=0;if(danceFP){danceFP=false;SET.view='fp'}if(msg)toast(msg,2000)}
function updRide2(dt,t){
  if(L.x>FP.x2+50&&!RIDE2.on&&!BUMP.on)return;
  for(const k in RD)if(RD[k]&&typeof RD[k].upd==='function')RD[k].upd(dt,t);updBump(dt);
  if(!RIDE2.on)return;const R=RD[RIDE2.k];RIDE2.t+=dt;
  if(myDance!==12){endRide2();return}
  const p=R.seat(RIDE2.seat,RIDE2.t);L.x=p.x;L.z=p.z;L.y=Math.max(0,p.y);L.vy=0;if(p.yaw!==undefined)L.yaw=p.yaw;
  if(R.dur&&RIDE2.t>R.dur)endRide2(RIDE2.k==='slide'?'Wheee! Trượt xuống rồi 🛝':'Hết lượt! Vui quá phải không? 🎉');
  if(R.cycle&&RIDE2.t>R.cycle+1)endRide2('Hết lượt! Tim còn đập thình thịch không? 😆');
  if(RIDE2.k==='coaster'&&Math.random()<dt*.4&&L.y>6)tone(500+Math.random()*300,.3,'sawtooth',.02,300);
}
/* ---- nhà ma: tối thui, tiếng động rợn người, ma nhảy ra hù ---- */
const hauntOv=document.createElement('div');hauntOv.style.cssText='position:fixed;inset:0;background:#000;z-index:12;display:none;align-items:center;justify-content:center;flex-direction:column;color:#c8ffb0;font-size:22px;font-weight:800;text-align:center;transition:background .3s';document.body.appendChild(hauntOv);
function hauntRun(){if(hauntOv.style.display==='flex')return;hauntOv.style.display='flex';hauntOv.innerHTML='<div>🕯️ Bạn bước vào nhà ma… tối om…</div>';const scares=['👻','💀','🧟','🕷️','🧛','👹'];let i=0;
  const step=()=>{i++;if(i<6){const s=scares[Math.floor(Math.random()*scares.length)];hauntOv.innerHTML='<div style="font-size:'+(i%2?180:60)+'px">'+(i%2?s:'…')+'</div><div>'+['Có tiếng bước chân sau lưng…','Cửa tự đóng sầm lại!','Ai vừa thở vào gáy bạn?!','Tường đang chảy… máu?!','Sắp tới lối ra rồi!'][i-1]+'</div>';
      if(i%2){noise(.6,.25,400);tone(90,.8,'sawtooth',.06,60);hauntOv.style.background='#300'}else{tone(220,.6,'sine',.03,180);hauntOv.style.background='#000'}setTimeout(step,1300)}
    else{hauntOv.style.display='none';hauntOv.style.background='#000';toast('😮‍💨 Thoát khỏi nhà ma! Bạn dũng cảm lắm!',2400)}};setTimeout(step,1200)}
/* ---- quầy trò chơi: đập chuột, phi tiêu bóng bay, câu vịt ---- */
{
  const booth=(x,z,title,col,deco)=>{const g=new THREE.Group();g.position.set(x,0,z+1.5);scene.add(g);const c=M(col,{roughness:.6});mesh(new THREE.BoxGeometry(2.6,1,1),c,0,.5,0,g);for(const s of[-1,1])mesh(new THREE.CylinderGeometry(.06,.06,2.6,6),whM,s*1.25,1.3,.45,g);
    for(let i=0;i<5;i++)mesh(new THREE.BoxGeometry(.52,.06,1.2),M(i%2?0xffffff:col),-1.04+i*.52,2.62,.2,g).rotation.x=-.2;deco(g);shadowAll(g);const s=signBoard(title,2.2,0,0,0,0,'#fff0f6');s.position.set(0,2.9,.8);g.add(s)};
  booth(GAMEB.mole.x,GAMEB.mole.z,'ĐẬP CHUỘT',0x8a5a32,g=>{for(let i=0;i<9;i++){mesh(new THREE.CylinderGeometry(.13,.13,.02,10),M(0x2a1a0a),-.6+(i%3)*.6,1.01,-.3+Math.floor(i/3)*.3,g);if(i%4===0)mesh(new THREE.SphereGeometry(.12,8,6),M(0x9a8a7a),-.6+(i%3)*.6,1.08,-.3+Math.floor(i/3)*.3,g)}});
  booth(GAMEB.darts.x,GAMEB.darts.z,'PHI TIÊU BÓNG BAY',0x3f6fb5,g=>{mesh(new THREE.BoxGeometry(2.2,1.4,.08),M(0xf2e3c4),0,1.9,.95,g);for(let i=0;i<12;i++)mesh(new THREE.SphereGeometry(.13,8,6),M([0xe2553d,0xffd23f,0x3f8fd8,0x6fbf4a][i%4]),-.9+(i%6)*.36,1.6+Math.floor(i/6)*.5,.88,g)});
  booth(GAMEB.duck.x,GAMEB.duck.z,'CÂU VỊT MAY MẮN',0x2f8fb5,g=>{mesh(new THREE.BoxGeometry(2.2,.25,.8),M(0x6ab8d8,{transparent:true,opacity:.8}),0,1.05,0,g);for(let i=0;i<6;i++){const d=mesh(new THREE.SphereGeometry(.11,8,6),ylwM,-.8+i*.32,1.2,(i%2)*.2-.1,g);g.userData.ducks=(g.userData.ducks||[]).concat(d)}});
}
const MG=document.createElement('div');MG.id='miniGame';MG.style.cssText='position:fixed;inset:0;z-index:11;display:none;align-items:center;justify-content:center;background:rgba(20,26,20,.6)';document.body.appendChild(MG);
{const st=document.createElement('style');st.textContent=`#miniGame .box{background:#fff8e8;border:3px solid #8a5a32;border-radius:18px;padding:16px 20px;text-align:center;min-width:360px;box-shadow:0 10px 40px rgba(0,0,0,.4)}
#miniGame .grid{display:grid;grid-template-columns:repeat(3,90px);gap:12px;justify-content:center;margin:12px 0}#miniGame .hole{width:90px;height:90px;border-radius:50%;background:radial-gradient(#2a1a0a 55%,#6b4a2f 56%);font-size:56px;line-height:90px;cursor:pointer;user-select:none}
#miniGame .lane{position:relative;width:440px;height:200px;background:#f2e3c4;border-radius:12px;margin:10px auto;overflow:hidden;cursor:crosshair}#miniGame .bal{position:absolute;font-size:44px;user-select:none}`;document.head.appendChild(st)}
function moleGame(){try{document.exitPointerLock()}catch(e){}MG.style.display='flex';let sc=0,tl=15,up=-1;MG.innerHTML='<div class="box"><b style="font-size:22px">🔨 Đập chuột!</b><div>Đập càng nhiều càng nhiều xu (15 con trở lên được thêm phân bón)</div><div class="grid"></div><div><b id="mgS">Điểm: 0</b> · <span id="mgT">15</span>s</div></div>';
  const holes=[...Array(9)].map(()=>{const h=document.createElement('div');h.className='hole';MG.querySelector('.grid').appendChild(h);return h});
  holes.forEach((h,i)=>h.onclick=()=>{if(i===up&&h.textContent){sc++;h.textContent='💥';tone(900,.06,'square',.04,500);up=-1;$('#mgS').textContent='Điểm: '+sc}});
  const pop=setInterval(()=>{holes.forEach(h=>{if(h.textContent==='💥'||Math.random()<.5)h.textContent=''});up=Math.floor(Math.random()*9);holes[up].textContent='🐭'},Math.max(420,750-sc*12));
  const tick=setInterval(()=>{tl--;$('#mgT').textContent=tl;if(tl<=0){clearInterval(pop);clearInterval(tick);MG.style.display='none';sendHost({t:'buy',cat:'game',k:'mole:'+sc});lockMouse()}},1000)}
function dartGame(){try{document.exitPointerLock()}catch(e){}MG.style.display='flex';let hits=0,darts=5;MG.innerHTML='<div class="box"><b style="font-size:22px">🎯 Phi tiêu bóng bay</b><div>5 phi tiêu: click trúng bóng bay đang bay qua lại</div><div class="lane"></div><div><b id="mgS">Trúng: 0</b> · còn <span id="mgT">5</span> phi tiêu</div></div>';
  const lane=MG.querySelector('.lane'),bs=[...Array(6)].map((_,i)=>{const b=document.createElement('div');b.className='bal';b.textContent='🎈';b.style.top=(10+(i%3)*60)+'px';lane.appendChild(b);return{b,x:Math.random()*380,v:(Math.random()<.5?-1:1)*(60+Math.random()*90),alive:true}});
  let last=performance.now();const anim=()=>{if(MG.style.display==='none')return;const n=performance.now(),d=(n-last)/1000;last=n;for(const o of bs){o.x+=o.v*d;if(o.x<0||o.x>390)o.v*=-1;o.b.style.left=o.x+'px'}requestAnimationFrame(anim)};anim();
  lane.onclick=e=>{if(darts<=0)return;darts--;$('#mgT').textContent=darts;const r=lane.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let hit=false;for(const o of bs){if(!o.alive)continue;const bx=o.x+22,by=parseFloat(o.b.style.top)+26;if(Math.hypot(bx-x,by-y)<28){o.alive=false;o.b.textContent='💥';hit=true;hits++;setTimeout(()=>o.b.remove(),300);break}}
    tone(hit?1000:300,.08,hit?'square':'sine',.04,hit?600:200);$('#mgS').textContent='Trúng: '+hits;if(darts<=0)setTimeout(()=>{MG.style.display='none';sendHost({t:'buy',cat:'game',k:'darts:'+hits});lockMouse()},600)}}
function oEv(e){
  if(e.k==='gamepay'&&e.id===myId){if(e.g==='mole')moleGame();if(e.g==='darts')dartGame();if(e.g==='duck'){toast('🦆 Thả cần câu… vịt nào sẽ trúng?',1400);setTimeout(()=>sendHost({t:'buy',cat:'game',k:'duck:1'}),1400)}}
  if(e.k==='gameres'){const nm=(meta[e.id]||{}).name||'Ai đó';if(e.id===myId){toast('🎁 '+GAMEB[e.g].n+': bạn nhận '+e.n+'!',2600);SFX.buy()}else addLog(nm,(meta[e.id]||{}).color||'#fff','chơi '+GAMEB[e.g].n+' nhận '+e.n)}
}
window.__TST={TR,RIDEA,GAMEB,GAS,RIDE2,BUMP,hauntOv,MG,nearWhat};
/* ================== CỔNG NÔNG TRẠI & CỔNG PHỐ THỊ MỚI · CỬA CHUỒNG · CÔNG VIÊN THÚ CƯNG ================== */
const tileRed=M(0xb5503a,{roughness:.7}),plaster=M(0xf3ecdc,{roughness:.9}),brick=M(0x9a4a32,{roughness:.95}),dkWood=M(0x5a3a22,{roughness:.8}),ltWood=M(0x9a6a3a,{roughness:.85});
// mái ngói nhỏ có đầu đao cong (dùng cho cổng làng, chóp trụ)
function tileRoof(w,d,h,parent,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
  const sh=new THREE.Shape();sh.moveTo(-d/2-.15,0);sh.lineTo(0,h);sh.lineTo(d/2+.15,0);sh.closePath();const geo=new THREE.ExtrudeGeometry(sh,{depth:w,bevelEnabled:false});geo.translate(0,0,-w/2);
  const r=mesh(geo,tileRed,0,0,0,g);r.rotation.y=Math.PI/2;for(let i=0;i<=Math.round(w/.35);i++)mesh(new THREE.BoxGeometry(.05,.05,d+.4),M(0x8a3a28),-w/2+i*w/Math.round(w/.35),.03,0,g);
  mesh(new THREE.BoxGeometry(w+.3,.12,.16),M(0x8a3a28),0,h+.02,0,g);for(const s of[-1,1]){const e=mesh(new THREE.ConeGeometry(.09,.5,6),M(0x8a3a28),s*(w/2+.2),h+.15,0,g);e.rotation.z=-s*.9}return g}
/* ---------- 1. CỔNG NÔNG TRẠI: cổng làng mái ngói, trụ gạch, bảng gỗ khắc chữ, đèn lồng ---------- */
{
  const g=new THREE.Group();g.position.set(0,0,WB.z2);scene.add(g);
  for(const s of[-1,1]){const x=s*2.3;mesh(new THREE.BoxGeometry(1,.7,1),brick,x,.35,0,g);mesh(new THREE.BoxGeometry(.78,3,.78),plaster,x,2.2,0,g);
    for(let y=.9;y<3.6;y+=.55)mesh(new THREE.BoxGeometry(.8,.05,.8),M(0xe2d8c4),x,y,0,g);
    mesh(new THREE.BoxGeometry(1,.18,1),dkWood,x,3.78,0,g);const cap=mesh(new THREE.ConeGeometry(.78,.55,4),tileRed,x,4.14,0,g);cap.rotation.y=Math.PI/4;mesh(new THREE.SphereGeometry(.09,8,6),M(0xd9a520,{metalness:.6,roughness:.3}),x,4.48,0,g);
    // bồn hoa dưới chân trụ, phía ngoài
    const fb=mesh(new THREE.BoxGeometry(1.4,.4,.7),ltWood,s*3.6,.2,.9,g);for(let i=0;i<6;i++)mesh(new THREE.SphereGeometry(.13,8,6),M([0xe2553d,0xffd23f,0xff7fb0,0xffffff][i%4]),s*3.6-.5+(i%3)*.5,.5+Math.random()*.08,.75+Math.floor(i/3)*.3,g)}
  // xà ngang + mái ngói đầu cổng
  mesh(new THREE.BoxGeometry(5.8,.28,.42),dkWood,0,3.55,0,g);mesh(new THREE.BoxGeometry(5.2,.14,.3),dkWood,0,3.1,0,g);tileRoof(6,1.3,.75,g,0,3.72,0);
  for(const s of[-1,1]){const b=mesh(new THREE.BoxGeometry(.1,.7,.1),dkWood,s*1.3,3.2,0,g);b.rotation.z=s*.6}
  // bảng tên khắc gỗ, hai mặt
  const tx=textCanvas(1024,220,(c,W,H)=>{const gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#c98a4a');gr.addColorStop(1,'#a0693a');c.fillStyle=gr;c.fillRect(0,0,W,H);c.strokeStyle='#5a3a22';c.lineWidth=18;c.strokeRect(9,9,W-18,H-18);
    for(let i=0;i<14;i++){c.strokeStyle='rgba(90,58,34,.18)';c.lineWidth=2;c.beginPath();c.moveTo(0,20+i*14);c.bezierCurveTo(W*.3,10+i*14,W*.6,30+i*14,W,18+i*14);c.stroke()}
    c.font='800 96px "Baloo 2",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#3a2414';c.fillText('TRANG TRẠI BẠN THÂN',W/2+3,H/2-8+3,W-70);c.fillStyle='#fff4d6';c.fillText('TRANG TRẠI BẠN THÂN',W/2,H/2-8,W-70);
    c.font='700 34px "Baloo 2",Arial,sans-serif';c.fillStyle='#fff4d6';c.fillText('🌻  Chào bạn ghé chơi  🌻',W/2,H-34)});
  const tm=M(0xffffff,{map:tx});mesh(new THREE.BoxGeometry(4.2,.92,.1),[dkWood,dkWood,dkWood,dkWood,tm,tm],0,2.6,0,g);
  for(const s of[-1,1])mesh(new THREE.CylinderGeometry(.015,.015,.4,4),M(0x333333),s*1.8,3.05,0,g);
  // đèn lồng đỏ (sáng khi tối)
  const lm=lightMat(0xe2412b,2);for(const s of[-1,1]){mesh(new THREE.CylinderGeometry(.012,.012,.35,4),M(0x333333),s*2.75,3.25,.35,g);const l=mesh(new THREE.SphereGeometry(.22,12,10),lm,s*2.75,2.9,.35,g);l.scale.y=1.25;mesh(new THREE.CylinderGeometry(.1,.1,.06,10),M(0xd9a520),s*2.75,3.18,.35,g);mesh(new THREE.CylinderGeometry(.1,.1,.06,10),M(0xd9a520),s*2.75,2.62,.35,g)}
  // hai cánh cổng gỗ mở sẵn, áp sát hàng rào
  for(const s of[-1,1]){const lf=new THREE.Group();lf.position.set(s*1.75,0,-.05);lf.rotation.y=s>0?-Math.PI/2+.25:Math.PI/2-.25;g.add(lf);
    for(let i=0;i<5;i++)mesh(new THREE.BoxGeometry(.2,1.3,.06),ltWood,-s*(.15+i*.28),.85,0,lf);for(const y of[.45,1.25])mesh(new THREE.BoxGeometry(1.45,.1,.08),dkWood,-s*.72,y,.03,lf);const br=mesh(new THREE.BoxGeometry(1.6,.08,.08),dkWood,-s*.72,.85,.04,lf);br.rotation.z=s*.55}
  // bánh xe bò, kiện rơm, can sữa
  const wh=new THREE.Group();wh.position.set(-3.2,.62,.35);wh.rotation.set(0,.3,-.15);g.add(wh);mesh(new THREE.TorusGeometry(.55,.06,6,18),dkWood,0,0,0,wh);for(let i=0;i<6;i++){const sp=mesh(new THREE.BoxGeometry(.05,1.05,.05),ltWood,0,0,0,wh);sp.rotation.z=i/6*Math.PI}
  const hb=mesh(new THREE.BoxGeometry(1,.6,.7),M(0xe6c86a,{roughness:1}),3.4,.3,1.7,g);hb.rotation.y=.3;mesh(new THREE.CylinderGeometry(.18,.2,.55,12),M(0xc9ced4,{metalness:.5,roughness:.35}),3.9,.6,1.55,g);
  shadowAll(g);
}
/* ---------- 2. CỔNG CHÀO PHỐ THỊ: hai tháp kính, dầm thép, bảng LED, đồng hồ, cờ ---------- */
const TOWNCLK={};
{
  const g=new THREE.Group();g.position.set(CX,0,CITY.z1);scene.add(g);const stone=M(0xd9d4ca,{roughness:.7}),glass=new THREE.MeshStandardMaterial({color:0x6fa8d8,metalness:.5,roughness:.12,transparent:true,opacity:.9}),steel=M(0x3a4a5e,{metalness:.6,roughness:.35});
  for(const s of[-1,1]){const x=s*6.2;mesh(new THREE.BoxGeometry(1.9,.9,1.9),stone,x,.45,0,g);mesh(new THREE.BoxGeometry(1.5,6.6,1.5),glass,x,4.2,0,g);
    for(let y=1.4;y<7.5;y+=.8)mesh(new THREE.BoxGeometry(1.56,.07,1.56),steel,x,y,0,g);for(const c of[-1,1])for(const d of[-1,1])mesh(new THREE.BoxGeometry(.12,6.6,.12),steel,x+c*.75,4.2,d*.75,g);
    mesh(new THREE.BoxGeometry(1.8,.3,1.8),steel,x,7.65,0,g);mesh(new THREE.CylinderGeometry(.04,.04,2.2,6),M(0xdddddd),x,8.9,0,g);
    const fl=mesh(new THREE.PlaneGeometry(1.1,.7),new THREE.MeshStandardMaterial({color:s>0?0xd8392b:0xffd23f,side:THREE.DoubleSide}),x+.58,9.55,0,g);fl.userData.flag=1;
    const beacon=lightMat(0xfff1c4,2.2);mesh(new THREE.SphereGeometry(.16,8,6),beacon,x,7.95,0,g);
    // bồn hoa
    for(const d of[-1,1]){mesh(new THREE.BoxGeometry(1.6,.5,.9),stone,x,.25,d*1.6,g);for(let i=0;i<5;i++)mesh(new THREE.SphereGeometry(.14,8,6),M([0xff7fb0,0xffd23f,0xe2553d,0xffffff,0xa98bff][i]),x-.6+i*.3,.6,d*1.6,g)}}
  // dầm thép kiểu giàn
  for(const y of[6.4,7.5])mesh(new THREE.BoxGeometry(11.6,.16,.22),steel,0,y,0,g);
  for(let i=0;i<14;i++){const x=-5.4+i*.83,b=mesh(new THREE.BoxGeometry(.07,1.35,.07),steel,x,6.95,0,g);b.rotation.z=i%2?.55:-.55}
  // bảng LED hai mặt
  const tx=textCanvas(1024,200,(c,W,H)=>{const gr=c.createLinearGradient(0,0,W,0);gr.addColorStop(0,'#1f3f7a');gr.addColorStop(1,'#2f6fb5');c.fillStyle=gr;c.fillRect(0,0,W,H);c.strokeStyle='#ffd23f';c.lineWidth=10;c.strokeRect(5,5,W-10,H-10);
    c.fillStyle='#ffffff';c.font='800 104px "Baloo 2",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('PHỐ THỊ',W/2,H/2-18);c.font='700 38px "Baloo 2",Arial,sans-serif';c.fillStyle='#ffd23f';c.fillText('✦ Chào mừng quý khách ✦',W/2,H-34)});
  const tm=new THREE.MeshStandardMaterial({map:tx,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:0});NLIGHT.push({m:tm,base:.75});mesh(new THREE.BoxGeometry(7,1.4,.2),[steel,steel,steel,steel,tm,tm],0,5.55,0,g);
  // đồng hồ tròn giữa đỉnh cổng (kim chạy theo giờ trong game)
  const ck=new THREE.Group();ck.position.set(0,8.35,0);g.add(ck);mesh(new THREE.CylinderGeometry(.75,.75,.25,24),steel,0,0,0,ck).rotation.x=Math.PI/2;
  for(const s of[-1,1]){const face=mesh(new THREE.CircleGeometry(.62,24),lightMat(0xfffbea,1),0,0,s*.13,ck);if(s<0)face.rotation.y=Math.PI;
    const hh=new THREE.Group();hh.position.z=s*.15;ck.add(hh);mesh(new THREE.BoxGeometry(.06,.34,.02),M(0x222222),0,.15,0,hh);const mh=new THREE.Group();mh.position.z=s*.16;ck.add(mh);mesh(new THREE.BoxGeometry(.04,.5,.02),M(0x222222),0,.23,0,mh);
    (TOWNCLK.h=TOWNCLK.h||[]).push(hh);(TOWNCLK.m=TOWNCLK.m||[]).push(mh)}
  // dải bóng đèn dọc dầm
  const bl=lightMat(0xfff1c4,1.8);for(let i=0;i<16;i++)mesh(new THREE.SphereGeometry(.1,6,5),bl,-5.6+i*.75,6.25,.15,g);
  shadowAll(g);
}
/* ---------- 3. CỬA CHUỒNG: cánh cổng gỗ có bản lề, nhấn E để mở/đóng ---------- */
const DOORV=DOORS.map((d,i)=>{const base=new THREE.Group();base.position.set(d.ax==='x'?d.x-d.w/2:d.x,0,d.ax==='x'?d.z:d.z-d.w/2);base.rotation.y=d.ax==='x'?0:-Math.PI/2;scene.add(base);
  const piv=new THREE.Group();base.add(piv);const col=i>=4||i===2||i===3?M(0xf2efe6,{roughness:.8}):ltWood;const n=Math.max(3,Math.round(d.w/.3));
  for(let k=0;k<n;k++)mesh(new THREE.BoxGeometry(.12,.95,.06),col,.12+k*(d.w-.24)/(n-1),.55,0,piv);for(const y of[.3,.85])mesh(new THREE.BoxGeometry(d.w-.04,.1,.08),dkWood,d.w/2,y,.04,piv);
  const br=mesh(new THREE.BoxGeometry(Math.hypot(d.w-.2,.55),.08,.08),dkWood,d.w/2,.575,.05,piv);br.rotation.z=Math.atan2(.55,d.w-.2);
  mesh(new THREE.BoxGeometry(.1,.18,.1),M(0x2a2a2a,{metalness:.6}),d.w-.1,.62,.08,piv);for(const y of[.3,.85])mesh(new THREE.CylinderGeometry(.04,.04,.14,6),M(0x2a2a2a,{metalness:.6}),0,y,0,base);
  mesh(new THREE.BoxGeometry(.16,1.25,.16),dkWood,-.08,.62,0,base);mesh(new THREE.BoxGeometry(.16,1.25,.16),dkWood,d.w+.08,.62,0,base);shadowAll(base);return{piv,a:0}});
function updDoors(dt){const up=curUp();DOORV.forEach((v,i)=>{const tg=up['do'+i]?1.75:0;v.a+=clamp(tg-v.a,-dt*3,dt*3);v.piv.rotation.y=-v.a})}
/* ---------- 4. CÔNG VIÊN THÚ CƯNG ---------- */
{
  const P=PETP;
  const gr=mesh(new THREE.PlaneGeometry(P.x2-P.x1,P.z2-P.z1),M(0x8fcf6a,{roughness:1}),(P.x1+P.x2)/2,.012,(P.z1+P.z2)/2);gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;gr.renderOrder=-2;
  fenceSet([[P.x1,P.z1,P.x2,P.z1],[P.x1,P.z1,P.x1,P.z2],[P.x2,P.z1,P.x2,P.z2],[P.x1,P.z2,66,P.z2],[70,P.z2,P.x2,P.z2]],M(0xffffff,{roughness:.7}),scene,1);
  // cổng vòm có hình xương và dấu chân
  const ga=new THREE.Group();ga.position.set(68,0,P.z2);scene.add(ga);const pc=M(0x3f8fd8,{roughness:.5});for(const s of[-1,1]){mesh(new THREE.CylinderGeometry(.22,.26,3.4,10),pc,s*2.1,1.7,0,ga);mesh(new THREE.SphereGeometry(.32,10,8),M(0xffd23f),s*2.1,3.5,0,ga)}
  mesh(new THREE.TorusGeometry(2.1,.14,8,24,Math.PI),pc,0,3.4,0,ga);
  const bt=textCanvas(1024,240,(c,W,H)=>{c.fillStyle='#fff8e8';c.beginPath();c.ellipse(130,70,90,60,0,0,7);c.ellipse(130,170,90,60,0,0,7);c.ellipse(W-130,70,90,60,0,0,7);c.ellipse(W-130,170,90,60,0,0,7);c.fill();c.fillRect(130,40,W-260,160);
    c.strokeStyle='#3f8fd8';c.lineWidth=12;c.strokeRect(150,46,W-300,148);c.fillStyle='#3f6fb5';c.font='800 74px "Baloo 2",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('CÔNG VIÊN THÚ CƯNG',W/2,H/2-10,W-340);c.font='700 34px "Baloo 2",Arial,sans-serif';c.fillStyle='#e2553d';c.fillText('🐾 Dắt bé đi dạo · Nhớ dọn vệ sinh 🐾',W/2,H/2+52,W-340)});
  const btm=new THREE.MeshStandardMaterial({map:bt,transparent:true,alphaTest:.3,side:THREE.DoubleSide});const bs=mesh(new THREE.PlaneGeometry(4.6,1.08),btm,0,4.2,.05,ga);shadowAll(ga);
  {const sp=new THREE.Group();sp.position.set(70.4,0,27.6);scene.add(sp);mesh(new THREE.CylinderGeometry(.09,.11,3.2,8),M(0x6b4a2f),0,1.6,0,sp);mesh(new THREE.ConeGeometry(.16,.3,8),M(0x6b4a2f),0,3.35,0,sp);mesh(new THREE.CylinderGeometry(.4,.45,.2,10),stoneMat,0,.1,0,sp);
   arrowSign('CÔNG VIÊN THÚ CƯNG',2.8,Math.PI/2,2.85,sp,'#d8f0e8');arrowSign('PHỐ THỊ',2,0,2.25,sp,'#d8e8f8');arrowSign('NGÃ TƯ · GARA',2.2,Math.PI,1.7,sp,'#f4e3b5');const pw=textSprite('🐾',{px:60,h:.4,bg:'rgba(0,0,0,0)'});pw.position.set(0,3.75,0);sp.add(pw);shadowAll(sp)}
  // nhà thú cưng (nơi nhận và trả bé)
  const h=new THREE.Group();h.position.set(PHOUSE.x,0,PHOUSE.z);scene.add(h);const wl=M(0xfde3c8,{roughness:.9});
  mesh(new THREE.BoxGeometry(7,3,4.4),wl,0,1.5,0,h);mesh(new THREE.BoxGeometry(7.2,.3,4.6),M(0xc9a26a),0,.15,0,h);
  const rs=new THREE.Shape();rs.moveTo(-2.6,0);rs.lineTo(0,1.6);rs.lineTo(2.6,0);rs.closePath();const rg=new THREE.ExtrudeGeometry(rs,{depth:7.6,bevelEnabled:false});rg.translate(0,0,-3.8);const roof=mesh(rg,M(0x3f8fd8,{roughness:.6}),0,3,0,h);roof.rotation.y=Math.PI/2;
  for(const x of[-2.2,2.2]){mesh(new THREE.BoxGeometry(1.4,1,.06),new THREE.MeshStandardMaterial({color:0xbfe3ff,metalness:.3,roughness:.1}),x,1.7,2.23,h);mesh(new THREE.BoxGeometry(1.55,.1,.15),M(0xffffff),x,1.15,2.27,h)}
  mesh(new THREE.BoxGeometry(1.1,2,.06),M(0x8a5a32),0,1,2.23,h);
  const cnt=new THREE.Group();cnt.position.set(0,0,3.1);h.add(cnt);mesh(new THREE.BoxGeometry(3.2,1,.6),M(0xffffff),0,.5,-.3,cnt);mesh(new THREE.BoxGeometry(3.4,.08,.8),M(0x3f8fd8),0,1.04,-.3,cnt);
  for(let i=0;i<3;i++)mesh(new THREE.CylinderGeometry(.14,.12,.12,12),M([0xe2553d,0xffd23f,0x6fbf4a][i]),-1+i,1.14,-.3,cnt);
  const hs=signBoard('SPA THÚ CƯNG 🛁',2.6,0,0,0,0,'#e8f4ff');hs.position.set(0,3.4,2.3);h.add(hs);
  const v=buildChibi({color:'#3f8fd8',hair:'#3a2418'},'flower,overall,none_a');v.g.position.set(0,0,2.2);h.add(v.g);const vl=textSprite('Cô Mai (spa thú cưng)',{border:'#3f8fd8',px:36,h:.3});vl.position.set(0,2.2,2.2);h.add(vl);MKTV.push({v,vendor:1,t:2});
  shadowAll(h);
  // vòi nước & bát nước cho thú cưng ở giữa
  const f=new THREE.Group();f.position.set(PBOWL.x,0,PBOWL.z);scene.add(f);const st=M(0xd9d4ca,{roughness:.7});mesh(new THREE.CylinderGeometry(.9,1,.5,20),st,0,.25,0,f);const wtr=mesh(new THREE.CylinderGeometry(.78,.78,.05,20),new THREE.MeshStandardMaterial({color:0x5ab0d8,roughness:.05,metalness:.3}),0,.48,0,f);
  mesh(new THREE.CylinderGeometry(.12,.15,1.1,10),st,0,.9,0,f);mesh(new THREE.SphereGeometry(.18,10,8),M(0x3f8fd8),0,1.5,0,f);const spout=mesh(new THREE.CylinderGeometry(.03,.09,.6,8),new THREE.MeshStandardMaterial({color:0xbfe8ff,transparent:true,opacity:.6}),0,1.75,0,f);
  for(const a of[0,2.1,4.2])mesh(new THREE.CylinderGeometry(.28,.22,.12,14),M(0xe2553d),Math.cos(a)*1.4,.06,Math.sin(a)*1.4,f);shadowAll(f);f.userData.sp=spout;window.__pfount=f;
  // khu vệ sinh: bãi cát, biển báo, trụ túi và thùng rác
  const T=PTOI;const sand=mesh(new THREE.BoxGeometry(T.x2-T.x1,.12,T.z2-T.z1),M(0xe8d29a,{roughness:1}),(T.x1+T.x2)/2,.06,(T.z1+T.z2)/2);sand.receiveShadow=true;
  for(const[x1,z1,x2,z2]of[[T.x1,T.z1,T.x2,T.z1],[T.x1,T.z2,T.x2,T.z2],[T.x1,T.z1,T.x1,T.z2],[T.x2,T.z1,T.x2,T.z2]])mesh(new THREE.BoxGeometry(Math.abs(x2-x1)+.2,.25,Math.abs(z2-z1)+.2),M(0x9a6a3a),(x1+x2)/2,.12,(z1+z2)/2);
  const ts=signBoard('KHU VỆ SINH THÚ CƯNG 🚽',2.6,(T.x1+T.x2)/2,1.8,T.z2+.4,0,'#fff3d6');for(const x of[-1,1])mesh(new THREE.CylinderGeometry(.05,.05,1.8,6),dkWood,(T.x1+T.x2)/2+x*1.1,.9,T.z2+.4);
  const bin=new THREE.Group();bin.position.set(T.x1-1.2,0,T.z2+.3);scene.add(bin);mesh(new THREE.CylinderGeometry(.35,.3,.9,12),M(0x4f9a3a),0,.45,0,bin);mesh(new THREE.CylinderGeometry(.38,.38,.08,12),M(0x2f6a2a),0,.92,0,bin);
  mesh(new THREE.BoxGeometry(.08,1.4,.08),M(0x555555),.7,.7,0,bin);mesh(new THREE.BoxGeometry(.3,.4,.18),M(0xe2553d),.7,1.3,.05,bin);const bl2=textSprite('🗑️ Túi & thùng rác',{px:30,h:.24});bl2.position.set(.3,1.85,0);bin.add(bl2);shadowAll(bin);
  // sân tập vượt chướng ngại: vòng, cầu dốc, cột zíc zắc
  const ag=new THREE.Group();ag.position.set(63,0,-19);scene.add(ag);const ac=[0xe2553d,0xffd23f,0x3f8fd8];
  for(let i=0;i<2;i++){mesh(new THREE.TorusGeometry(.55,.05,8,20),M(ac[i]),-2+i*4,.85,0,ag);mesh(new THREE.BoxGeometry(.06,.35,.06),M(0x555555),-2+i*4,.15,0,ag)}
  const rp=mesh(new THREE.BoxGeometry(.8,.06,3),M(0x3f8fd8),0,.45,2.6,ag);rp.rotation.x=.3;for(let i=0;i<6;i++)mesh(new THREE.CylinderGeometry(.04,.04,1,6),M(ac[i%3]),-2.5+i*.9,.5,-3,ag);shadowAll(ag);
  // ghế đá, cây xanh, đèn công viên (sáng khi tối)
  const lmp=lightMat(0xfff1c4,1.8);
  for(const[x,z,ry]of[[63,6.4,Math.PI],[74,6.4,Math.PI],[56.2,-12,Math.PI/2],[79.8,-8,-Math.PI/2],[66,-27.8,0]]){const b=new THREE.Group();b.position.set(x,0,z);b.rotation.y=ry;scene.add(b);mesh(new THREE.BoxGeometry(1.8,.1,.5),ltWood,0,.5,0,b);mesh(new THREE.BoxGeometry(1.8,.4,.08),ltWood,0,.8,-.24,b);for(const s of[-1,1])mesh(new THREE.BoxGeometry(.1,.5,.5),M(0x555555),s*.8,.25,0,b);shadowAll(b)}
  for(const[x,z]of[[56,6],[80.5,6],[56,-28.5],[80.5,-28.5],[63,-9],[73,-13],[70,-2],[60,-24]]){const t=new THREE.Group();t.position.set(x,0,z);scene.add(t);mesh(new THREE.CylinderGeometry(.14,.2,1.8,7),M(0x6b4a2f),0,.9,0,t);mesh(new THREE.IcosahedronGeometry(1.1,1),M(0x5aa03a,{flatShading:true}),0,2.3,0,t);mesh(new THREE.IcosahedronGeometry(.8,1),M(0x6fbf4a,{flatShading:true}),.4,2.9,.2,t);shadowAll(t)}
  for(const[x,z]of[[59.6,5.6],[76.4,5.6],[76.4,-24.4],[59.6,-24.4],[61,6.9],[75.5,6.9]]){mesh(new THREE.CylinderGeometry(.06,.08,3,8),M(0x2f3a3f),x,1.5,z);mesh(new THREE.SphereGeometry(.22,10,8),lmp,x,3.1,z)}
  for(let i=0;i<40;i++){const x=P.x1+2+Math.random()*(P.x2-P.x1-4),z=P.z1+2+Math.random()*(P.z2-P.z1-4);if(onPath(x,z)||dist(x,z,PBOWL.x,PBOWL.z)<3||(x>57&&x<65&&z>-5&&z<2))continue;mesh(new THREE.SphereGeometry(.08,6,4),M([0xffffff,0xffd23f,0xff7fb0][i%3]),x,.08,z)}
  AREAL.push([68,6,-10],[68,5,4]);
}
/* ---------- 5. THÚ CƯNG: mô hình, đi theo chủ, dây dắt ---------- */
function petModel(t){const g=new THREE.Group(),u=g.userData;u.legs=[];u.t=t;
  const cat=t===4||t===5,rab=t===6,col=[0,0xe8a04a,0x2a2a2e,0xf4efe6,0xe8963a,0x232326,0xf6f4ee][t],fur=M(col,{roughness:.95}),wht=M(0xffffff,{roughness:.95}),blk=M(0x111111);
  const body=new THREE.Group();g.add(body);u.body=body;
  if(rab){const b=mesh(new THREE.SphereGeometry(.2,12,10),fur,0,.22,.02,body);b.scale.set(1,.95,1.2);const hd=mesh(new THREE.SphereGeometry(.14,12,10),fur,0,.4,-.18,body);for(const s of[-1,1]){const e=mesh(new THREE.CapsuleGeometry(.04,.22,4,8),fur,s*.06,.62,-.16,body);e.rotation.z=s*.15;mesh(new THREE.SphereGeometry(.025,6,4),blk,s*.07,.43,-.3,body)}
    mesh(new THREE.SphereGeometry(.07,8,6),wht,0,.26,.24,body);mesh(new THREE.SphereGeometry(.03,6,4),M(0xff9fb0),0,.38,-.32,body);for(const[x,z]of[[-.1,-.1],[.1,-.1],[-.1,.15],[.1,.15]]){const l=mesh(new THREE.SphereGeometry(.06,6,4),fur,x,.05,z,body);u.legs.push(l)}return g}
  const bl=cat?.3:t===1?.36:.32,bh=cat?.26:t===1?.22:.3,R=cat?.11:.14;
  const b=mesh(new THREE.CapsuleGeometry(R,bl,4,10),fur,0,bh,0,body);b.rotation.x=Math.PI/2;if(t===1){const be=mesh(new THREE.CapsuleGeometry(R*.8,bl*.8,4,8),wht,0,bh-.04,0,body);be.rotation.x=Math.PI/2}
  const head=new THREE.Group();head.position.set(0,bh+.14,-(bl/2+R*.7));body.add(head);u.head=head;mesh(new THREE.SphereGeometry(cat?.13:.15,12,10),fur,0,0,0,head);
  if(t===3){for(let i=0;i<6;i++)mesh(new THREE.SphereGeometry(.09,8,6),fur,(Math.random()-.5)*.18,.08+Math.random()*.05,(Math.random()-.5)*.12,head);for(let i=0;i<10;i++)mesh(new THREE.SphereGeometry(.09,8,6),fur,(Math.random()-.5)*.25,bh+(Math.random()-.5)*.1,(Math.random()-.5)*.4,body)}
  if(!cat){mesh(new THREE.BoxGeometry(.11,.09,.13),t===1?wht:fur,0,-.04,-.14,head);mesh(new THREE.SphereGeometry(.03,6,4),blk,0,-.01,-.21,head)}else{mesh(new THREE.SphereGeometry(.05,8,6),wht,0,-.05,-.1,head);mesh(new THREE.SphereGeometry(.018,6,4),M(0xff8aa0),0,-.03,-.135,head)}
  for(const s of[-1,1]){mesh(new THREE.SphereGeometry(.025,6,4),cat?M(0x8adf5a,{emissive:0x4a8a2a,emissiveIntensity:.3}):blk,s*.055,.03,-.12,head);
    const e=mesh(new THREE.ConeGeometry(cat?.05:t===2?.05:.06,cat?.11:.13,4),t===2?fur:t===3?fur:fur,s*.08,.13,0,head);if(t===2){e.rotation.z=s*2.4;e.position.y=.02;e.position.x=s*.12}else if(t===3){e.rotation.z=s*2.6;e.position.set(s*.13,-.02,0)}else e.rotation.z=-s*.25}
  if(t===4)for(let i=0;i<3;i++){const s=mesh(new THREE.TorusGeometry(R+.005,.012,4,12,Math.PI),M(0xb5682a),0,bh,-.1+i*.11,body);s.rotation.y=Math.PI/2}
  mesh(new THREE.TorusGeometry(.085,.02,6,12),M(0xe2412b),0,bh+.05,-(bl/2+R*.25),body).rotation.x=Math.PI/2;
  const tail=new THREE.Group();tail.position.set(0,bh+.05,bl/2+R*.6);body.add(tail);u.tail=tail;const tl=mesh(new THREE.CylinderGeometry(.025,.035,cat?.38:t===1?.12:.22,6),fur,0,cat?.17:.06,.02,tail);tl.rotation.x=cat?-.25:-.7;if(t===3)mesh(new THREE.SphereGeometry(.08,8,6),fur,0,.17,.08,tail);
  for(const[x,z]of[[-.08,-bl/2+.02],[.08,-bl/2+.02],[-.08,bl/2-.02],[.08,bl/2-.02]]){const l=new THREE.Group();l.position.set(x,bh-.02,z);body.add(l);mesh(new THREE.CylinderGeometry(.04,.035,bh-.02,6),t===1?wht:fur,0,-(bh-.02)/2,0,l);u.legs.push(l)}
  shadowAll(g);return g}
const PETV={},POOPS=[],PET={happy:50,poopT:50,want:0,wantMsg:0,petCd:0,bowlCd:0,cleanCd:0,hint:0};
const leashMat=new THREE.LineBasicMaterial({color:0xe2553d});
function petOwnerPos(p){if(p[0]===myId)return{x:L.x,z:L.z,y:(L.y||0),yaw:L.yaw};const a=AV[p[0]];if(!a)return null;return{x:a.g.position.x,z:a.g.position.z,y:a.g.position.y,yaw:p[3]}}
function updPets(dt,t){
  const seen={};
  for(const p of (V&&V.P)||[]){const ty=p[26]|0,id=p[0];if(!ty)continue;const o=petOwnerPos(p);if(!o)continue;seen[id]=1;let v=PETV[id];
    if(v&&v.t!==ty){scene.remove(v.m);scene.remove(v.ln);delete PETV[id];v=null}
    if(!v){const m=petModel(ty);scene.add(m);const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,0,0,0],3));const ln=new THREE.Line(lg,leashMat);scene.add(ln);
      v=PETV[id]={t:ty,m,ln,x:o.x+1,z:o.z+1,yaw:0,sp:0,ph:Math.random()*6,act:0,sit:0};}
    // điểm muốn tới: chếch phía sau bên phải chủ
    const bx=o.x+Math.sin(o.yaw)*1.3+Math.cos(o.yaw)*.6,bz=o.z+Math.cos(o.yaw)*1.3-Math.sin(o.yaw)*.6;let tx=bx,tz=bz;
    if(id===myId&&PET.toilet){tx=PET.toilet.x;tz=PET.toilet.z}
    const d=dist(v.x,v.z,tx,tz),od=dist(v.x,v.z,o.x,o.z);if(od>14){v.x=bx;v.z=bz}
    let sp=0;if(v.act>0){v.act-=dt}else if(d>.35){sp=Math.min(d*2.2,od>4?7.5:4.5);const ux=(tx-v.x)/d,uz=(tz-v.z)/d;v.x+=ux*sp*dt;v.z+=uz*sp*dt;let want=Math.atan2(-ux,-uz),df=Math.atan2(Math.sin(want-v.yaw),Math.cos(want-v.yaw));v.yaw+=clamp(df,-dt*8,dt*8)}
    else{let want=Math.atan2(-(o.x-v.x),-(o.z-v.z)),df=Math.atan2(Math.sin(want-v.yaw),Math.cos(want-v.yaw));v.yaw+=clamp(df,-dt*3,dt*3)}
    v.sp+=(sp-v.sp)*Math.min(1,dt*6);v.ph+=dt*(4+v.sp*3);
    const u=v.m.userData,rab=v.t===6,hop=rab?Math.abs(Math.sin(v.ph*.8))*Math.min(.25,v.sp*.08):0;
    v.m.position.set(v.x,(o.y>0.5&&od<2?0:0)+hop,v.z);v.m.rotation.y=v.yaw;
    if(!rab)u.legs.forEach((l,k)=>l.rotation.x=Math.sin(v.ph+(k%2?Math.PI:0)+(k>1?Math.PI/2:0))*Math.min(.8,v.sp*.25));
    if(u.tail)u.tail.rotation.z=Math.sin(t*(v.t>=4?2:12))*(v.t>=4?.25:.5);
    if(u.head)u.head.rotation.x=v.sit>0?-.3:Math.sin(t*1.3+v.ph)*.06;
    if(v.sit>0){v.sit-=dt;u.body.rotation.x=-.35;u.body.position.y=-.05}else{u.body.rotation.x=v.act>0?Math.sin(t*14)*.08:0;u.body.position.y=v.act>0?Math.abs(Math.sin(t*10))*.12:0}
    // dây dắt từ tay chủ tới vòng cổ
    const pa=v.ln.geometry.attributes.position,hx=o.x+Math.cos(o.yaw)*.25,hz=o.z-Math.sin(o.yaw)*.25,cx=v.x-Math.sin(v.yaw)*.22,cz=v.z-Math.cos(v.yaw)*.22;
    pa.setXYZ(0,hx,(o.y||0)+.72,hz);pa.setXYZ(1,cx,(v.t>=4?.33:.42)+hop,cz);pa.needsUpdate=true;v.ln.visible=od<6;
  }
  for(const id in PETV)if(!seen[id]){scene.remove(PETV[id].m);scene.remove(PETV[id].ln);delete PETV[id]}
}
function myPetT(){const p=myP();return p?p[26]|0:0}
const inR=(x,z,R,m=0)=>x>R.x1-m&&x<R.x2+m&&z>R.z1-m&&z<R.z2+m;
const poopGeo=new THREE.ConeGeometry(.12,.18,8),poopMat=M(0x6b4423,{roughness:.6});
function updMyPet(dt,t){
  const ty=myPetT(),v=PETV[myId];PET.petCd-=dt;PET.bowlCd-=dt;PET.cleanCd-=dt;
  if(!ty||!v){PET.toilet=null;if(PET.bub){scene.remove(PET.bub);PET.bub=null}return}
  const mvd=dist(L.x,L.z,PET.lx??L.x,PET.lz??L.z)/Math.max(dt,1e-3);PET.lx=L.x;PET.lz=L.z;const mv=mvd>.5||v.sp>.6;if(mv){PET.happy=Math.min(100,PET.happy+dt*.35);PET.poopT-=dt}else PET.poopT-=dt*.25;
  // bé buồn đi vệ sinh: hiện bong bóng 🚽, nếu ở gần bãi cát thì tự chạy vào
  if(PET.poopT<12&&!PET.bub){PET.bub=textSprite('🚽❓',{px:40,h:.3});scene.add(PET.bub);if(PET.wantMsg<=0){toast('🐾 '+PETS[ty].n+' muốn đi vệ sinh! Dẫn bé tới KHU VỆ SINH THÚ CƯNG trong công viên nhé.',3200);PET.wantMsg=1}}
  if(PET.bub)PET.bub.position.set(v.x,.95,v.z);
  if(PET.poopT<12&&inR(L.x,L.z,PTOI,4)&&!PET.toilet)PET.toilet={x:clamp(L.x,PTOI.x1+.8,PTOI.x2-.8),z:clamp(L.z,PTOI.z1+.8,PTOI.z2-.8)};
  if(PET.toilet&&dist(v.x,v.z,PET.toilet.x,PET.toilet.z)<.5){v.sit=2.2;v.act=2.2;PET.toilet=null;PET.poopT=60+Math.random()*30;PET.wantMsg=0;PET.happy=Math.min(100,PET.happy+15);if(PET.bub){scene.remove(PET.bub);PET.bub=null}
    setTimeout(()=>{popText(v.x,1.2,v.z,'Ngoan quá! ❤️','#e2553d');burst(v.x,v.z,0xff7fb0,10,.6);tone(880,.12,'sine',.05,1200)},1800)}
  if(PET.poopT<=0&&!PET.toilet){if(inR(L.x,L.z,WB,1)){PET.poopT=6;return}
    v.sit=2;v.act=2;PET.poopT=60+Math.random()*30;PET.wantMsg=0;PET.happy=Math.max(0,PET.happy-8);if(PET.bub){scene.remove(PET.bub);PET.bub=null}
    const x=v.x+Math.sin(v.yaw)*.3,z=v.z+Math.cos(v.yaw)*.3;setTimeout(()=>{const m=mesh(poopGeo,poopMat,x,.09,z);const fly=textSprite('💩',{px:40,h:.28,bg:'rgba(0,0,0,0)'});fly.position.set(x,.55,z);scene.add(fly);POOPS.push({m,fly,x,z,t:0});
      toast('💩 Ối! '+PETS[ty].n+' đi vệ sinh giữa đường rồi. Lại gần nhấn E để dọn sạch nhé (+2 xu).',3200);tone(200,.25,'triangle',.05,140)},1900)}
  for(const p of POOPS){p.t+=dt;p.fly.position.y=.5+Math.sin(t*3+p.x)*.05}
}
/* ---- bảng nhận / trả thú cưng ---- */
const PETOV=document.createElement('div');PETOV.style.cssText='position:fixed;inset:0;z-index:11;display:none;align-items:center;justify-content:center;background:rgba(20,26,20,.55)';document.body.appendChild(PETOV);
{const st=document.createElement('style');st.textContent=`.petBox{background:#fff8e8;border:3px solid #3f8fd8;border-radius:18px;padding:16px 20px;max-width:560px;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.4);font-family:"Baloo 2",Arial,sans-serif}
.petGrid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:12px 0}.petGrid button,.petBox .pb{border:2px solid #3f8fd8;background:#fff;border-radius:14px;padding:10px 6px;font:700 15px "Baloo 2",Arial;cursor:pointer}.petGrid button:hover,.petBox .pb:hover{background:#e8f4ff}
.petGrid b{display:block;font-size:34px;line-height:1.2}.petGrid button{display:flex;flex-direction:column;align-items:center;gap:6px;line-height:1.25}.petGrid button>br{display:none}.petBox .pb,.petGrid .pb{display:inline-block;margin-top:2px;padding:6px 12px;box-shadow:0 2px 0 #3f8fd8}.petGrid small{display:block;font-weight:600;opacity:.75}.petGrid i{display:inline-block;margin-top:2px}.hbar{height:12px;background:#eee;border-radius:8px;overflow:hidden;margin:8px auto;width:80%}.hbar i{display:block;height:100%;background:linear-gradient(90deg,#ff7fb0,#e2553d)}`;document.head.appendChild(st)}
function closePetOv(){PETOV.style.display='none';lockMouse()}
function openPetOv(mode){try{document.exitPointerLock()}catch(e){}const p=myP(),own=p?p[29]|0:0,cur=p?p[26]|0:0;PETOV.style.display='flex';
  const card=i=>{const P=PETS[i],has=own>>i&1;let btn;if(has)btn=cur===i?'<i>Đang dắt ✓</i>':'<span class="pb" data-w="'+i+'">Dắt theo</span>';else btn=mode==='shop'?'<span class="pb" data-b="'+i+'">Mua · '+P.c+' xu</span>':'<i style="opacity:.6">Chưa có</i>';
    return '<button><b>'+P.e+'</b>'+P.n+'<br>'+btn+'</button>'};
  PETOV.innerHTML='<div class="petBox"><b style="font-size:22px">'+(mode==='shop'?'🐾 Quầy thú cưng · Chợ gia súc':'🐾 Thú cưng của bạn (phím P)')+'</b><div>'+(mode==='shop'?'Mua bé về nuôi bằng quỹ chung. Bé là của riêng bạn, đi đâu cũng dắt theo được. Dẫn bé tới Công viên thú cưng để chơi, uống nước, tắm spa và đi vệ sinh đúng chỗ.':'Chọn bé muốn dắt theo, hoặc để các bé ở nhà. Muốn mua thêm bé thì tới Quầy thú cưng trong Chợ gia súc.')+'</div>'+
    (cur?'<div style="margin-top:6px">Độ vui của bé đang dắt</div><div class="hbar"><i style="width:'+Math.round(PET.happy)+'%"></i></div>':'')+'<div class="petGrid">'+PETS.map((P,i)=>P?card(i):'').join('')+'</div>'+
    (cur?'<button class="pb" id="petH">Để bé ở nhà</button> ':'')+'<button class="pb" id="petX">Đóng</button></div>';
  PETOV.querySelectorAll('[data-b]').forEach(b=>b.onclick=e=>{e.stopPropagation();sendHost({t:'buy',cat:'pet',k:'buy:'+b.dataset.b});closePetOv()});
  PETOV.querySelectorAll('[data-w]').forEach(b=>b.onclick=e=>{e.stopPropagation();sendHost({t:'buy',cat:'pet',k:'walk:'+b.dataset.w});PET.happy=50;PET.poopT=40+Math.random()*20;PET.wantMsg=0;closePetOv()});
  const hb=$('#petH');if(hb)hb.onclick=()=>{sendHost({t:'buy',cat:'pet',k:'walk:0'});closePetOv()};$('#petX').onclick=closePetOv}
addEventListener('keydown',e=>{if(e.code!=='KeyP'||!V||V.s<1)return;const t=e.target&&e.target.tagName;if(t==='INPUT'||t==='TEXTAREA')return;if($('#shopOv').style.display!=='none')return;if(PETOV.style.display==='flex')closePetOv();else openPetOv('mine')});
/* ---- phím E và gợi ý ---- */
function parkE(w){
  if(garE())return true;
  if(!w&&pasE())return true;
  if(tixE(w))return true;
  if(w&&w.startsWith('pdoor:')){sendHost({t:'pdoor',i:+w.slice(6)});return true}
  if(w==='petshop'){openPetOv('shop');return true}
  if(w==='pethouse'){if(!myPetT()){toast('Spa thú cưng: dắt bé của bạn tới đây để tắm (mua bé ở Quầy thú cưng trong Chợ gia súc).',2600);return true}sendHost({t:'buy',cat:'pet',k:'spa'});return true}
  const v=PETV[myId];
  if(w==='petbowl'){if(!v){toast('Dắt một bé thú cưng tới đây để cho bé uống nước nhé.',2000);return true}if(PET.bowlCd>0){toast('Bé vừa uống rồi, chút nữa nhé!',1400);return true}PET.bowlCd=20;PET.toilet={x:PBOWL.x+1.3,z:PBOWL.z};setTimeout(()=>{PET.toilet=null},1500);setTimeout(()=>{if(PETV[myId]){PETV[myId].act=2.5;PETV[myId].sit=2.5}PET.happy=Math.min(100,PET.happy+10);popText(PBOWL.x+1.3,1.1,PBOWL.z,'Ực ực 💧 +10 ❤️','#3f8fd8');noise(.6,.05,2500)},1300);return true}
  const pp=POOPS.findIndex(p=>dist(L.x,L.z,p.x,p.z)<1.5);
  if(pp>=0&&PET.cleanCd<=0){const p=POOPS[pp];scene.remove(p.m);scene.remove(p.fly);POOPS.splice(pp,1);PET.cleanCd=1;PET.happy=Math.min(100,PET.happy+5);sendHost({t:'buy',cat:'pet',k:'clean'});burst(p.x,p.z,0x6fbf4a,8,.4);popText(p.x,1,p.z,'Sạch sẽ! ✨','#4f9a3a');tone(700,.1,'triangle',.05,1000);return true}
  if(v&&!w&&inR(L.x,L.z,PETP)&&dist(L.x,L.z,v.x,v.z)<2.2&&PET.petCd<=0){PET.petCd=2.5;v.act=1.5;PET.happy=Math.min(100,PET.happy+4);popText(v.x,.9,v.z,'❤️','#e2553d');burst(v.x,v.z,0xff7fb0,6,.5);tone(v.t>=4?620:420,.15,'sine',.05,v.t>=4?900:300);return true}
  return false}
function parkLook(w){
  {const gl=garLook();if(gl)return gl}
  if(!w){const pl=pasLook();if(pl)return pl}
  {const tl=tixLook(w);if(tl)return tl}
  if(w&&w.startsWith('pdoor:')){const i=+w.slice(6),d=DOORS[i];return{t:'E: '+(curUp()['do'+i]?'Đóng':'Mở')+' cửa '+d.n}}
  if(w==='petshop')return{t:'E: Quầy thú cưng (mua chó, mèo, thỏ)'};
  if(w==='pethouse')return{t:myPetT()?'E: Tắm & chải lông cho bé (2 xu) 🛁':'Spa thú cưng · cần dắt bé theo (P: chọn bé)'};
  if(w==='petbowl')return{t:'E: Cho bé uống nước 💧'};
  if(POOPS.some(p=>dist(L.x,L.z,p.x,p.z)<1.5))return{t:'E: Dọn chất thải của bé (+2 xu) 🧻'};
  const v=PETV[myId];if(v&&!w&&inR(L.x,L.z,PETP)&&dist(L.x,L.z,v.x,v.z)<2.2)return{t:'E: Vuốt ve '+PETS[v.t].n+' ❤️'};
  return null}
function pEv(e){
  qEv(e);qEvC(e);pasEv(e);
  if(e.k==='pdoor'){const d=DOORS[e.i];if(d&&dist(L.x,L.z,d.x,d.z)<25){tone(e.o?260:200,.35,'sawtooth',.025,e.o?180:240);noise(.15,.05,600,.3)}if(e.id===myId)toast((e.o?'🚪 Đã mở cửa ':'🔒 Đã đóng cửa ')+d.n,1400)}
  if(e.k==='pet'){const nm=(meta[e.id]||{}).name||'Ai đó',P=PETS[e.n]||{n:'bé',e:'🐾'};
    if(e.a==='buy'){if(e.id===myId){toast(P.e+' Chúc mừng! Bạn đã mua '+P.n+'. Bé đang đi theo bạn. Nhấn P để chọn bé hoặc để bé ở nhà.',3600);PET.happy=60;PET.poopT=45}else addLog(nm,(meta[e.id]||{}).color||'#fff','vừa mua '+P.n+' '+P.e)}
    if(e.a==='walk'&&e.id===myId)toast(P.e+' Dắt '+P.n+' đi chơi nào!',1800);
    if(e.a==='home'&&e.id===myId){toast('🏠 Bé đã về nhà nghỉ ngơi.',1600);for(const q of POOPS){scene.remove(q.m);scene.remove(q.fly)}POOPS.length=0}
    if(e.a==='spa'&&e.id===myId){const v=PETV[myId];PET.happy=Math.min(100,PET.happy+25);toast('🛁 '+P.n+' được tắm thơm tho, chải lông mượt mà! +25 ❤️',2400);if(v){v.act=3;v.sit=3;for(let i=0;i<4;i++)setTimeout(()=>burst(v.x,v.z,0xbfe8ff,10,.6),i*500)}noise(1.2,.05,3000)}
    if(e.a==='clean'&&e.id===myId)toast('🧻 Đã dọn sạch, +2 xu. Cảm ơn bạn giữ công viên sạch đẹp!',1800)}
}
/* ---- thú cưng NPC chơi trong công viên + người dắt chó đi dạo quanh lối đi ---- */
const PNPC=[];
{for(let i=0;i<4;i++){const m=petModel([1,3,4,6][i]);scene.add(m);PNPC.push({m,x:60+i*4,z:-15+(i%2)*6,tx:0,tz:0,w:Math.random()*3,yaw:0,ph:0,sp:0})}
 const loop=[[58,4],[78,4],[78,-26],[58,-26]];for(let i=0;i<2;i++){const o=buildChibi({color:['#e2553d','#6fbf4a'][i],hair:'#2a1a12'},['cap,tee,none_a','bow,dress,none_a'][i]);scene.add(o.g);const d=petModel([2,5][i]);scene.add(d);const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,0,0,0],3));const ln=new THREE.Line(lg,leashMat);scene.add(ln);PNPC.push({walker:o,d,ln,s:i*45,loop})}}
function updParkNPC(dt,t){if(dist(L.x,L.z,68,-11)>70)return;
  for(const n of PNPC){
    if(n.walker){n.s+=dt*1.1;const per=2*(20+30);let s=n.s%per,x,z,yaw;const L2=[[58,4,78,4],[78,4,78,-26],[78,-26,58,-26],[58,-26,58,4]];for(const[a,b,c,d]of L2){const l=Math.hypot(c-a,d-b);if(s<=l){x=a+(c-a)*s/l;z=b+(d-b)*s/l;yaw=Math.atan2(-(c-a),-(d-b));break}s-=l}
      n.walker.g.position.set(x,0,z);n.walker.g.rotation.y=yaw;const sw=Math.sin(t*7+n.s);n.walker.legs[0].rotation.x=sw*.5;n.walker.legs[1].rotation.x=-sw*.5;n.walker.arms[0].rotation.x=-sw*.4;
      const dx=x+Math.sin(yaw)*-1.2+Math.cos(yaw)*.5,dz=z+Math.cos(yaw)*-1.2-Math.sin(yaw)*.5;n.d.position.set(dx,0,dz);n.d.rotation.y=yaw;const u=n.d.userData;u.legs.forEach((l,k)=>l.rotation.x=Math.sin(t*10+(k%2?Math.PI:0)+(k>1?1.5:0))*.6);if(u.tail)u.tail.rotation.z=Math.sin(t*12)*.5;
      const pa=n.ln.geometry.attributes.position;pa.setXYZ(0,x+Math.cos(yaw)*.25,.72,z-Math.sin(yaw)*.25);pa.setXYZ(1,dx-Math.sin(yaw)*.22,.4,dz-Math.cos(yaw)*.22);pa.needsUpdate=true;continue}
    const d=dist(n.x,n.z,n.tx,n.tz);if(n.w>0){n.w-=dt;n.sp*=.9}else if(d<.3||!n.tx){n.tx=PETP.x1+4+Math.random()*(PETP.x2-PETP.x1-8);n.tz=PETP.z1+4+Math.random()*(PETP.z2-PETP.z1-12);n.w=1+Math.random()*4}
    else{const s=n.m.userData.t===6?1.2:2.4;n.sp=s;n.x+=(n.tx-n.x)/d*s*dt;n.z+=(n.tz-n.z)/d*s*dt;const want=Math.atan2(-(n.tx-n.x),-(n.tz-n.z));n.yaw+=clamp(Math.atan2(Math.sin(want-n.yaw),Math.cos(want-n.yaw)),-dt*6,dt*6)}
    const e={x:n.x,z:n.z};collide(e,.3,curUp());n.x=e.x;n.z=e.z;n.ph+=dt*(3+n.sp*3);const u=n.m.userData,hop=u.t===6?Math.abs(Math.sin(n.ph*.8))*Math.min(.25,n.sp*.1):0;n.m.position.set(n.x,hop,n.z);n.m.rotation.y=n.yaw;
    if(u.t!==6)u.legs.forEach((l,k)=>l.rotation.x=Math.sin(n.ph+(k%2?Math.PI:0)+(k>1?1.5:0))*Math.min(.7,n.sp*.25));if(u.tail)u.tail.rotation.z=Math.sin(t*(u.t>=4?2:12))*.4}
}
function updPark(dt,t){updDoors(dt);updFun3(dt,t);updParkedVeh(dt,t);updLamps(dt,t);updCull(dt);updSave(dt);updQuestHost(dt);updPass(dt);updPets(dt,t);updMyPet(dt,t);updParkNPC(dt,t);
  if(TOWNCLK.h){const hr=(V&&V.hr)||8;TOWNCLK.h.forEach((h,i)=>h.rotation.z=(i?1:-1)*-(hr%12)/12*Math.PI*2);TOWNCLK.m.forEach((m,i)=>m.rotation.z=(i?1:-1)*-(hr%1)*Math.PI*2)}
  if(window.__pfount){const s=window.__pfount.userData.sp;s.scale.y=1+Math.sin(t*8)*.08}}

window.__TST2={collide,DOORS,PETV,PET,POOPS,PETOV,PNPC,TR,curUp,nearWhat,STALL};
/* ================== KHU VUI CHƠI: VÉ, NHÀ PHAO / XE ĐỤNG / NHÀ MA LÀM LẠI, LỐI ĐI, KIOSK · QUẦY THÚ CƯNG ================== */
const BNC={until:0,warn:0};
function bounceOk(){return performance.now()<BNC.until}
function myTix(){const p=myP();return p?{n:p[27]|0,pass:!!p[28]}:{n:0,pass:false}}
const stripeTx=(a,b,n=8,w=256,h=64)=>{const t=textCanvas(w,h,(c,W,H)=>{for(let i=0;i<n;i++){c.fillStyle=i%2?b:a;c.fillRect(i*W/n,0,W/n,H)}});return t};
const glowM=c=>lightMat(c,1.6);
// ---- ẩn mô hình cũ ----
if(FW.bounce)FW.bounce.visible=false;if(FW.bsg)FW.bsg.visible=false;if(BUMP.g)BUMP.g.visible=false;if(BUMP.sg)BUMP.sg.visible=false;if(RD.haunt&&RD.haunt.g)RD.haunt.g.visible=false;if(window.__hsg)window.__hsg.visible=false;
/* ---------- NHÀ PHAO: lâu đài bơm hơi nhiều màu ---------- */
{
  const B=BOUNCE,cx=(B.x1+B.x2)/2,cz=(B.z1+B.z2)/2,W=B.x2-B.x1,D=B.z2-B.z1,g=new THREE.Group();g.position.set(cx,0,cz);scene.add(g);
  const red=M(0xe8413a,{roughness:.35}),yel=M(0xffd23f,{roughness:.35}),blu=M(0x2f8fe0,{roughness:.35}),grn=M(0x5ac85a,{roughness:.35}),pur=M(0xa070e0,{roughness:.35});
  // nệm hơi + viền ống phồng
  mesh(new THREE.BoxGeometry(W,.55,D),blu,0,.28,0,g);const top=mesh(new THREE.PlaneGeometry(W-.4,D-.4),new THREE.MeshStandardMaterial({map:stripeTx('#3fa0f0','#2f80d0',10),roughness:.4}),0,.57,0,g);top.rotation.x=-Math.PI/2;
  for(const[x,z,l,ry]of[[0,-D/2,W,0],[0,D/2,W,0],[-W/2,0,D,Math.PI/2],[W/2,0,D,Math.PI/2]]){const c=mesh(new THREE.CapsuleGeometry(.3,l-.6,6,12),red,x,.55,z,g);c.rotation.set(0,ry,Math.PI/2)}
  // tường ống dựng đứng (sau, hai bên, hai bên lối vào)
  const tube=(x,z,h,m)=>{mesh(new THREE.CylinderGeometry(.27,.27,h,12),m,x,.55+h/2,z,g);mesh(new THREE.SphereGeometry(.27,12,8),m,x,.55+h,z,g)};
  for(let i=0;i<=9;i++){const x=-W/2+.3+i*(W-.6)/9;tube(x,D/2-.25,2.1,i%2?yel:red)}
  for(let i=1;i<9;i++){const z=-D/2+.3+i*(D-.6)/9;tube(-W/2+.25,z,1.8,i%2?yel:grn);tube(W/2-.25,z,1.8,i%2?yel:grn)}
  for(const s of[-1,1])for(let i=0;i<2;i++)tube(s*(1.45+i*.55),-D/2+.25,2.1,i%2?red:yel);
  // lưới che hai bên
  const net=textCanvas(64,64,(c,W2,H2)=>{c.clearRect(0,0,W2,H2);c.strokeStyle='rgba(30,30,30,.85)';c.lineWidth=3;for(let i=0;i<=64;i+=16){c.beginPath();c.moveTo(i,0);c.lineTo(i,64);c.stroke();c.beginPath();c.moveTo(0,i);c.lineTo(64,i);c.stroke()}});net.wrapS=net.wrapT=THREE.RepeatWrapping;net.repeat.set(10,3);
  const nm=new THREE.MeshStandardMaterial({map:net,transparent:true,side:THREE.DoubleSide,alphaTest:.3});for(const s of[-1,1]){const n=mesh(new THREE.PlaneGeometry(D-.6,1.2),nm,s*(W/2-.25),3.1,0,g);n.rotation.y=Math.PI/2}
  // 4 tháp góc sọc màu + mái nhọn + cờ
  for(const[x,z,k]of[[-W/2,-D/2,0],[W/2,-D/2,1],[-W/2,D/2,2],[W/2,D/2,3]]){for(let j=0;j<4;j++)mesh(new THREE.CylinderGeometry(.6,.62,.85,16),j%2?yel:[red,blu,grn,pur][k],x,.55+.43+j*.85,z,g);
    for(let j=0;j<8;j++){const a=j/8*6.28;mesh(new THREE.BoxGeometry(.22,.3,.22),j%2?red:yel,x+Math.cos(a)*.55,4.1,z+Math.sin(a)*.55,g)}
    mesh(new THREE.ConeGeometry(.72,1.3,16),[blu,red,pur,grn][k],x,4.9,z,g);mesh(new THREE.SphereGeometry(.13,8,6),yel,x,5.6,z,g);const f=mesh(new THREE.PlaneGeometry(.5,.3),new THREE.MeshStandardMaterial({color:[0xffd23f,0xe8413a,0x5ac85a,0x2f8fe0][k],side:THREE.DoubleSide}),x+.27,5.65,z,g)}
  // cổng vòm phía trước + huy hiệu tên
  const arch=mesh(new THREE.TorusGeometry(1.15,.32,12,24,Math.PI),yel,0,2.2,-D/2+.25,g);for(const s of[-1,1])mesh(new THREE.CylinderGeometry(.32,.32,1.65,12),red,s*1.15,1.37,-D/2+.25,g);
  const bt=textCanvas(512,256,(c,W2,H2)=>{c.fillStyle='#e8413a';c.beginPath();c.moveTo(20,20);c.lineTo(W2-20,20);c.lineTo(W2-20,150);c.quadraticCurveTo(W2/2,H2+20,20,150);c.closePath();c.fill();c.strokeStyle='#ffd23f';c.lineWidth=14;c.stroke();
    c.fillStyle='#fff';c.font='800 92px "Baloo 2",Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('NHÀ PHAO',W2/2,96);c.font='60px Arial';c.fillText('🏰',W2/2,180)});
  const btm=new THREE.MeshStandardMaterial({map:bt,transparent:true,alphaTest:.2,side:THREE.DoubleSide});const badge=mesh(new THREE.PlaneGeometry(2.4,1.2),btm,0,3.75,-D/2+.05,g);badge.rotation.y=Math.PI;
  // máy bơm hơi phía sau
  mesh(new THREE.BoxGeometry(.7,.6,.6),M(0x444a50),1.5,.3,D/2+1,g);const hs=mesh(new THREE.CylinderGeometry(.13,.13,1,8),red,1.5,.35,D/2+.5,g);hs.rotation.x=Math.PI/2;
  for(let i=0;i<10;i++)mesh(new THREE.SphereGeometry(.09,6,5),glowM([0xffd23f,0xff7fb0,0x8cc4ea][i%3]),Math.cos(i/9*Math.PI)*1.15,2.2+Math.sin(i/9*Math.PI)*1.15,-D/2-.1,g);
  shadowAll(g);
  FENCEB.push(...segBoxes([[B.x1,B.z2,B.x2,B.z2],[B.x1,B.z1,B.x1,B.z2],[B.x2,B.z1,B.x2,B.z2],[B.x1,B.z1,cx-.9,B.z1],[cx+.9,B.z1,B.x2,B.z1]],.3));
}
/* ---------- XE ĐIỆN ĐỤNG: nhà bạt sọc, trần lưới điện, vòng lốp chắn, bảng đèn ---------- */
{
  const A=BUMP.A,cx=(A.x1+A.x2)/2,cz=(A.z1+A.z2)/2,W=A.x2-A.x1,D=A.z2-A.z1,g=new THREE.Group();g.position.set(cx,0,cz);scene.add(g);
  const chk=textCanvas(256,256,(c,W2,H2)=>{for(let y=0;y<8;y++)for(let x=0;x<8;x++){c.fillStyle=(x+y)%2?'#2a3550':'#3e4e74';c.fillRect(x*32,y*32,32,32)}});chk.wrapS=chk.wrapT=THREE.RepeatWrapping;chk.repeat.set(W/4,D/4);
  const fl=mesh(new THREE.PlaneGeometry(W,D),new THREE.MeshStandardMaterial({map:chk,roughness:.25,metalness:.2}),0,.07,0,g);fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;
  const hz=textCanvas(256,32,(c,W2,H2)=>{for(let i=0;i<16;i++){c.fillStyle=i%2?'#1a1a1a':'#ffd23f';c.beginPath();c.moveTo(i*16,0);c.lineTo(i*16+16,0);c.lineTo(i*16+8,H2);c.lineTo(i*16-8,H2);c.fill()}});hz.wrapS=THREE.RepeatWrapping;
  for(const[x,z,l,ry]of[[0,-D/2,W,0],[0,D/2,W,0],[-W/2,0,D,Math.PI/2],[W/2,0,D,Math.PI/2]]){const t=hz.clone();t.needsUpdate=true;t.repeat.set(l/2,1);const wl=mesh(new THREE.BoxGeometry(l+.3,.7,.3),[M(0x222222),M(0x222222),M(0xffd23f),M(0xffd23f),new THREE.MeshStandardMaterial({map:t}),new THREE.MeshStandardMaterial({map:t})],x,.35,z,g);wl.rotation.y=ry}
  const tireG=new THREE.TorusGeometry(.32,.13,8,14),tireM=M(0x1a1a1a,{roughness:.9});let tn=0;
  const tireIM=new THREE.InstancedMesh(tireG,tireM,200),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),pv=new THREE.Vector3(),sc=new THREE.Vector3(1,1,1);
  for(const[x1,z1,x2,z2]of[[-W/2,-D/2,W/2,-D/2],[-W/2,D/2,W/2,D/2],[-W/2,-D/2,-W/2,D/2],[W/2,-D/2,W/2,D/2]]){const l=Math.hypot(x2-x1,z2-z1),n=Math.floor(l/.62),ry=x1===x2?Math.PI/2:0,inx=x1===x2?(x1<0?.3:-.3):0,inz=z1===z2?(z1<0?.3:-.3):0;
    q.setFromEuler(new THREE.Euler(0,ry,0));for(let i=0;i<n;i++){pv.set(x1+(x2-x1)*(i+.5)/n+inx,.35,z1+(z2-z1)*(i+.5)/n+inz);m4.compose(pv,q,sc);tireIM.setMatrixAt(tn++,m4)}}
  tireIM.count=tn;tireIM.userData.dyn=1;g.add(tireIM);
  // cột sơn sọc đỏ trắng
  const poleT=stripeTx('#e8413a','#ffffff',6,64,256);poleT.wrapS=poleT.wrapT=THREE.RepeatWrapping;const poleM=new THREE.MeshStandardMaterial({map:poleT,roughness:.5});
  for(const[x,z]of[[-W/2,-D/2],[0,-D/2],[W/2,-D/2],[-W/2,D/2],[0,D/2],[W/2,D/2],[-W/2,0],[W/2,0]])mesh(new THREE.CylinderGeometry(.18,.2,4.6,12),poleM,x*1.02,2.3,z*1.03,g);
  // mái bạt sọc hình chóp + diềm lượn sóng
  const rt=stripeTx('#e8413a','#fff6e0',16,512,64);const roof=mesh(new THREE.ConeGeometry(1,2.6,4,1,true),new THREE.MeshStandardMaterial({map:rt,side:THREE.DoubleSide,roughness:.7}),0,4.6+1.3,0,g);roof.rotation.y=Math.PI/4;roof.scale.set((W/2+.7)*Math.SQRT2,1,(D/2+.7)*Math.SQRT2);
  const vm=[M(0xe8413a),M(0xfff6e0)];for(const[x1,z1,x2,z2]of[[-W/2-.7,-D/2-.7,W/2+.7,-D/2-.7],[-W/2-.7,D/2+.7,W/2+.7,D/2+.7],[-W/2-.7,-D/2-.7,-W/2-.7,D/2+.7],[W/2+.7,-D/2-.7,W/2+.7,D/2+.7]]){const l=Math.hypot(x2-x1,z2-z1),n=Math.round(l/.7);for(let i=0;i<n;i++){const c=mesh(new THREE.CircleGeometry(.35,10,Math.PI,Math.PI),vm[i%2],x1+(x2-x1)*(i+.5)/n,4.62,z1+(z2-z1)*(i+.5)/n,g);c.rotation.y=x1===x2?Math.PI/2:0;c.material=c.material.clone();c.material.side=THREE.DoubleSide}}
  // trần lưới điện
  const grid=textCanvas(64,64,(c,W2,H2)=>{c.clearRect(0,0,W2,H2);c.strokeStyle='rgba(200,210,220,.9)';c.lineWidth=2;c.strokeRect(1,1,62,62)});grid.wrapS=grid.wrapT=THREE.RepeatWrapping;grid.repeat.set(W,D);
  const cg=mesh(new THREE.PlaneGeometry(W,D),new THREE.MeshStandardMaterial({map:grid,transparent:true,side:THREE.DoubleSide,alphaTest:.3,metalness:.6}),0,4.15,0,g);cg.rotation.x=Math.PI/2;
  const bl=glowM(0xfff1c4);for(let i=0;i<24;i++){const a=i/24;mesh(new THREE.SphereGeometry(.1,6,5),bl,-W/2-.7+a*(W+1.4),4.5,-D/2-.75,g);mesh(new THREE.SphereGeometry(.1,6,5),bl,-W/2-.7+a*(W+1.4),4.5,D/2+.75,g)}
  // bảng đèn trước cửa
  const tx=textCanvas(1024,200,(c,W2,H2)=>{c.fillStyle='#2a1a4a';c.fillRect(0,0,W2,H2);c.strokeStyle='#ffd23f';c.lineWidth=12;c.strokeRect(6,6,W2-12,H2-12);for(let i=0;i<30;i++){c.fillStyle=i%2?'#fff1c4':'#ff7fb0';c.beginPath();c.arc(20+i*33,18,7,0,7);c.fill();c.beginPath();c.arc(20+i*33,H2-18,7,0,7);c.fill()}
    c.font='800 108px "Baloo 2",Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffd23f';c.fillText('⚡ XE ĐIỆN ĐỤNG ⚡',W2/2,H2/2+4,W2-60)});
  const tm=new THREE.MeshStandardMaterial({map:tx,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:0});NLIGHT.push({m:tm,base:.8});mesh(new THREE.BoxGeometry(7,1.4,.15),[M(0x2a1a4a),M(0x2a1a4a),M(0x2a1a4a),M(0x2a1a4a),tm,tm],0,5.35,-D/2-.9,g);
  // quầy soát vé nhỏ ở lối vào
  const kb=new THREE.Group();kb.position.set(2.2,0,-D/2-1.4);g.add(kb);mesh(new THREE.BoxGeometry(1,1,.6),M(0x3f6fb5),0,.5,0,kb);mesh(new THREE.BoxGeometry(1.2,.08,.8),M(0xffd23f),0,1.04,0,kb);const tk=textSprite('🎟️ 1 vé / lượt',{px:30,h:.26});tk.position.set(0,1.5,0);kb.add(tk);
  shadowAll(g);
  FENCEB.push(...segBoxes([[A.x1,A.z1,A.x2,A.z1],[A.x1,A.z2,A.x2,A.z2],[A.x1,A.z1,A.x1,A.z2],[A.x2,A.z1,A.x2,A.z2]],.35));
}
/* ---------- NHÀ MA: biệt thự cổ u ám, tháp nhọn, cửa sổ phát sáng, nghĩa địa, bí ngô, dơi ---------- */
const HAUNT2={bats:[]};
{
  const g=new THREE.Group();g.position.set(-92,0,88.2);scene.add(g);
  const sid=textCanvas(128,128,(c,W,H)=>{c.fillStyle='#3d3346';c.fillRect(0,0,W,H);for(let x=0;x<W;x+=16){c.fillStyle=x%32?'#352c3e':'#43394e';c.fillRect(x,0,15,H);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(x+15,0,1,H)}for(let i=0;i<30;i++){c.fillStyle='rgba(20,40,20,.25)';c.fillRect(Math.random()*W,Math.random()*H,3,8)}});sid.wrapS=sid.wrapT=THREE.RepeatWrapping;
  const wallM=(rx,ry)=>{const t=sid.clone();t.needsUpdate=true;t.repeat.set(rx,ry);return new THREE.MeshStandardMaterial({map:t,roughness:.95})};
  const slate=M(0x24202a,{roughness:.8,flatShading:true}),stone=M(0x6a6670,{roughness:1}),trim=M(0x1a1620),winG=lightMat(0x9aff6a,1.4),winY=lightMat(0xffb84a,1.4);
  winG.emissiveIntensity=.35;winY.emissiveIntensity=.35;
  mesh(new THREE.BoxGeometry(7.6,.5,5.6),stone,0,.25,0,g);
  mesh(new THREE.BoxGeometry(7.2,3,5.2),wallM(3.6,1.5),0,2,0,g);
  const f2=mesh(new THREE.BoxGeometry(6.2,2.6,4.6),wallM(3,1.3),.2,4.8,0,g);f2.rotation.z=.025;
  for(const y of[3.5,6.1])mesh(new THREE.BoxGeometry(7.5,.18,5.5),trim,0,y,0,g);
  const roof=mesh(new THREE.ConeGeometry(4.6,2.6,4),slate,.2,7.4,0,g);roof.rotation.y=Math.PI/4;roof.scale.set(1,1,.78);
  // ống khói xiêu vẹo
  const ch=mesh(new THREE.BoxGeometry(.6,2.2,.6),stone,2.2,7.6,1,g);ch.rotation.z=-.08;
  // cửa sổ: khung chéo, cánh chớp xệ
  const win=(x,y,z,m,ry=0)=>{const w=new THREE.Group();w.position.set(x,y,z);w.rotation.y=ry;g.add(w);mesh(new THREE.BoxGeometry(.9,1.2,.06),m,0,0,0,w);mesh(new THREE.BoxGeometry(1.1,.1,.12),trim,0,.62,.02,w);mesh(new THREE.BoxGeometry(1.1,.1,.12),trim,0,-.62,.02,w);
    mesh(new THREE.BoxGeometry(.06,1.2,.1),trim,0,0,.04,w);mesh(new THREE.BoxGeometry(.9,.06,.1),trim,0,0,.04,w);const sh=mesh(new THREE.BoxGeometry(.4,1.2,.05),M(0x2a2a20),-.7,-.1,.06,w);sh.rotation.z=.35;
    for(let i=0;i<2;i++){const b=mesh(new THREE.BoxGeometry(1.1,.12,.05),M(0x5a4a3a),0,-.25+i*.45,.08,w);b.rotation.z=(i?-.3:.25)}};
  win(-2.3,2.2,-2.62,winG,Math.PI);win(2.3,2.2,-2.62,winY,Math.PI);win(-1.6,4.9,-2.33,winY,Math.PI);win(1.9,4.9,-2.33,winG,Math.PI);win(.15,4.9,-2.33,winG,Math.PI);win(3.62,2.2,0,winY,Math.PI/2);win(-3.62,2.2,.5,winG,-Math.PI/2);
  // cửa vòm đôi, cửa sổ tròn đỏ phía trên
  mesh(new THREE.BoxGeometry(1.5,2.2,.08),M(0x2a1410),0,1.6,-2.62,g);const ar=mesh(new THREE.CylinderGeometry(.75,.75,.08,16,1,false,0,Math.PI),M(0x2a1410),0,2.7,-2.62,g);ar.rotation.set(Math.PI/2,Math.PI/2,0);
  const rw=mesh(new THREE.CircleGeometry(.35,16),lightMat(0xff3020,2),0,3.05,-2.67,g);rw.rotation.y=Math.PI;
  // hiên trước: 4 cột mảnh, mái hiên, bậc thềm
  mesh(new THREE.BoxGeometry(4.4,.2,1.6),stone,0,.6,-3.4,g);for(let i=0;i<3;i++)mesh(new THREE.BoxGeometry(2,.18,.4),stone,0,.09+i*.17,-4.3+i*.25,g);
  for(const x of[-2,-.8,.8,2])mesh(new THREE.CylinderGeometry(.09,.11,2.5,8),M(0xd8d0c0),x,1.95,-4.05,g);const pr=mesh(new THREE.BoxGeometry(4.8,.15,1.9),slate,0,3.25,-3.45,g);pr.rotation.x=-.15;
  // tháp tròn góc trước trái, mái chóp nhọn + chong chóng
  const tw=new THREE.Group();tw.position.set(-3.5,0,-2.3);g.add(tw);mesh(new THREE.CylinderGeometry(1.05,1.15,8.2,14),wallM(3,3),0,4.1,0,tw);for(const y of[3.5,6.1,8.2])mesh(new THREE.CylinderGeometry(1.15,1.15,.18,14),trim,0,y,0,tw);
  mesh(new THREE.ConeGeometry(1.4,3.6,14),slate,0,10.1,0,tw);mesh(new THREE.CylinderGeometry(.03,.03,1,4),trim,0,12.3,0,tw);const vane=mesh(new THREE.BoxGeometry(.6,.05,.05),trim,0,12.6,0,tw);HAUNT2.vane=vane;
  for(const[y,a]of[[2.4,3.6],[5,3.3],[7.2,3.9]]){const w=mesh(new THREE.BoxGeometry(.55,.9,.1),y>6?winY:winG,Math.sin(a)*1.08,y,Math.cos(a)*1.08,tw);w.rotation.y=a}
  // hàng rào sắt nhọn, cổng vòm treo biển
  const iron=M(0x18161c,{metalness:.5,roughness:.5});for(let x=-4.6;x<=4.6;x+=.4){if(Math.abs(x)<1.3)continue;mesh(new THREE.CylinderGeometry(.03,.03,1.3,5),iron,x,.65,-5.2,g);mesh(new THREE.ConeGeometry(.06,.18,5),iron,x,1.38,-5.2,g)}
  for(const s of[-1,1])mesh(new THREE.BoxGeometry(4.6,.06,.06),iron,s*2.95,1.05,-5.2,g);for(const s of[-1,1]){mesh(new THREE.BoxGeometry(.22,2.6,.22),stone,s*1.35,1.3,-5.2,g);mesh(new THREE.SphereGeometry(.18,8,6),lightMat(0x9aff6a,1.5),s*1.35,2.75,-5.2,g)}
  mesh(new THREE.TorusGeometry(1.35,.05,6,20,Math.PI),iron,0,2.6,-5.2,g);
  const st=textCanvas(512,160,(c,W,H)=>{c.fillStyle='#120e16';c.fillRect(0,0,W,H);c.strokeStyle='#5a8a3a';c.lineWidth=8;c.strokeRect(4,4,W-8,H-8);c.font='800 86px "Baloo 2",Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#9aff6a';c.fillText('NHÀ MA 👻',W/2,H/2+4);
    for(let i=0;i<14;i++){c.fillStyle='#9aff6a';c.fillRect(40+i*31,H-14,5,6+Math.random()*14)}});
  const stm=new THREE.MeshStandardMaterial({map:st,emissive:0xffffff,emissiveMap:st,emissiveIntensity:0});NLIGHT.push({m:stm,base:.7});const sgn=mesh(new THREE.BoxGeometry(2.4,.75,.08),[iron,iron,iron,iron,stm,stm],0,3.35,-5.2,g);
  // nghĩa địa nhỏ hai bên, cây khô, bí ngô phát sáng
  const tombM=M(0x8a8690,{roughness:1});for(const[x,z,r]of[[-4.7,-3.6,.15],[-5,-1.6,-.2],[4.6,-3.8,-.1],[5,-1.8,.25],[4.8,.3,0]]){const t=new THREE.Group();t.position.set(x,0,z);t.rotation.set(r*.4,Math.PI+r,r*.3);g.add(t);mesh(new THREE.BoxGeometry(.6,.75,.15),tombM,0,.38,0,t);mesh(new THREE.CylinderGeometry(.3,.3,.15,12,1,false,0,Math.PI),tombM,0,.75,0,t).rotation.set(Math.PI/2,Math.PI/2,0);
    const tt=textSprite('R.I.P',{px:28,h:.14,bg:'rgba(0,0,0,0)',fg:'#3a3a3a'});tt.position.set(0,.45,-.1);t.add(tt)}
  const dw=M(0x2a2220,{roughness:1});for(const[x,z]of[[-5.4,1.4],[5.6,2.2]]){const t=new THREE.Group();t.position.set(x,0,z);g.add(t);mesh(new THREE.CylinderGeometry(.12,.25,3.2,6),dw,0,1.6,0,t);
    for(let i=0;i<5;i++){const b=mesh(new THREE.CylinderGeometry(.03,.08,1.4,5),dw,0,2+i*.3,0,t);b.rotation.set(Math.random()-.5,i*1.3,(i%2?1:-1)*(.8+Math.random()*.4));b.position.x=(i%2?.4:-.4);b.position.z=Math.random()-.5}}
  for(const[x,z]of[[-1.6,-4.6],[1.6,-4.6],[-2.6,-5.7],[2.8,-5.8]]){const p=mesh(new THREE.SphereGeometry(.28,12,8),M(0xe8822a,{roughness:.6,emissive:0xff6a00,emissiveIntensity:.15}),x,.25,z,g);p.scale.y=.8;mesh(new THREE.CylinderGeometry(.03,.04,.12,5),M(0x3a5a2a),x,.48,z,g);
    const face=textSprite('▴▴\n▾',{px:26,h:.18,bg:'rgba(0,0,0,0)',fg:'#ffe070'});face.position.set(x,.28,z-.29);g.add(face)}
  // sương mù sát đất
  const fogT=textCanvas(128,128,(c,W,H)=>{const r=c.createRadialGradient(64,64,4,64,64,64);r.addColorStop(0,'rgba(210,230,220,.55)');r.addColorStop(1,'rgba(210,230,220,0)');c.fillStyle=r;c.fillRect(0,0,W,H)});
  const fogM=new THREE.MeshBasicMaterial({map:fogT,transparent:true,depthWrite:false});for(let i=0;i<9;i++){const f=mesh(new THREE.PlaneGeometry(3,3),fogM,-5+i*1.25,.25+(i%3)*.05,-5.4+Math.sin(i)*.8,g);f.rotation.x=-Math.PI/2}
  // dơi bay quanh tháp
  const batM=M(0x111111);for(let i=0;i<6;i++){const b=new THREE.Group();b.userData.dyn=1;g.add(b);mesh(new THREE.SphereGeometry(.09,6,5),batM,0,0,0,b);const wl=new THREE.Group(),wr=new THREE.Group();b.add(wl,wr);const wg=new THREE.ConeGeometry(.2,.4,3);
    mesh(wg,batM,-.2,0,0,wl).rotation.z=Math.PI/2;mesh(wg,batM,.2,0,0,wr).rotation.z=-Math.PI/2;HAUNT2.bats.push({b,wl,wr,ph:i*1.05,r:2+i%3*.6,h:8+i%2*2})}
  shadowAll(g);
  FENCEB.push({x1:-95.9,x2:-88.1,z1:85.4,z2:91},{x1:-94.3,x2:-89.7,z1:83.8,z2:85.4});
}
/* ---------- QUẦY BÁN VÉ ở cổng khu vui chơi ---------- */
{
  const g=new THREE.Group();g.position.set(TIXB.x,0,TIXB.z);g.rotation.y=Math.PI/2;scene.add(g);const wl=M(0xfff3e0),pk=M(0xff7fb0),bl=M(0x3f8fd8);
  mesh(new THREE.BoxGeometry(2.6,2.4,2.2),wl,0,1.2,0,g);mesh(new THREE.BoxGeometry(2.8,.25,2.4),pk,0,2.5,0,g);const rf=mesh(new THREE.ConeGeometry(1.95,1.2,4),bl,0,3.2,0,g);rf.rotation.y=Math.PI/4;mesh(new THREE.SphereGeometry(.2,8,6),M(0xffd23f),0,3.9,0,g);
  mesh(new THREE.BoxGeometry(1.6,.9,.05),new THREE.MeshStandardMaterial({color:0xbfe3ff,transparent:true,opacity:.6}),0,1.55,1.12,g);mesh(new THREE.BoxGeometry(1.9,.1,.4),pk,0,1.05,1.25,g);
  for(let i=0;i<6;i++){const a=mesh(new THREE.BoxGeometry(.48,.05,.9),i%2?pk:wl,-1.2+i*.48,2.25,1.45,g);a.rotation.x=.35}
  const s=signBoard('QUẦY BÁN VÉ 🎟️',2.2,0,0,0,0,'#fff0f6');s.position.set(0,2.85,1.22);g.add(s);
  const pb=textCanvas(256,256,(c,W,H)=>{c.fillStyle='#2a3a5a';c.fillRect(0,0,W,H);c.strokeStyle='#ffd23f';c.lineWidth=8;c.strokeRect(4,4,W-8,H-8);c.fillStyle='#ffd23f';c.font='800 30px "Baloo 2",Arial';c.textAlign='center';c.fillText('BẢNG GIÁ VÉ',W/2,40);c.font='600 24px "Baloo 2",Arial';c.fillStyle='#fff';
    TIX.forEach((t,i)=>{c.textAlign='left';c.fillText(t.n.replace(/[🎟️🌟×0-9]+$/u,'').trim(),18,88+i*42);c.textAlign='right';c.fillText(t.c+' xu',W-18,88+i*42)})});
  const pbm=M(0xffffff,{map:pb});mesh(new THREE.BoxGeometry(1.1,1.1,.06),[M(0x2a3a5a),M(0x2a3a5a),M(0x2a3a5a),M(0x2a3a5a),pbm,pbm],1.75,1.2,.9,g).rotation.y=-.3;mesh(new THREE.CylinderGeometry(.04,.04,.9,6),M(0x555555),1.75,.45,.9,g);
  const v=buildChibi({color:'#ff7fb0',hair:'#5a3a22'},'cap,tee,none_a');v.g.position.set(0,0,.4);g.add(v.g);MKTV.push({v,vendor:1,t:1});const lb=textSprite('Bé Na (bán vé)',{border:'#ff7fb0',px:34,h:.28});lb.position.set(0,2,.4);g.add(lb);
  shadowAll(g);
}
/* ---------- lối đi lát gạch màu tới từng trò, bồn hoa, kiosk kem / bắp rang / kẹo bông, người bán bóng bay ---------- */
{
  const tile=textCanvas(128,128,(c,W,H)=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++){c.fillStyle=['#f2d98a','#f4b6c8','#8cc4ea','#9ed9c0'][(x+y*2)%4];c.fillRect(x*32+1,y*32+1,30,30)}});tile.wrapS=tile.wrapT=THREE.RepeatWrapping;
  const walk=(x1,z1,x2,z2,w=3,y=.045)=>{const L2=Math.hypot(x2-x1,z2-z1),t=tile.clone();t.needsUpdate=true;t.repeat.set(w/2.5,L2/2.5);const p=mesh(new THREE.PlaneGeometry(w,L2),new THREE.MeshStandardMaterial({map:t,roughness:.9}),(x1+x2)/2,y,(z1+z2)/2);p.rotation.set(-Math.PI/2,0,Math.atan2(x2-x1,z2-z1));p.receiveShadow=true};
  walk(-129,56,-46,56);walk(-99,74.5,-46,74.5);walk(-92,74.5,-92,83,2.6,.048);walk(-50,74.5,-50,86.5,2.6,.048);walk(-128,56,-128,63,2.6,.048);walk(-88.8,50.5,-88.8,56,2.6,.048);walk(-50,50.5,-50,56,2.6,.048);walk(-108,56,-108,57.5,2.6,.048);walk(-100,47.5,-100,56,2.6,.048);walk(-124,53.5,-124,56,2.6,.048);walk(-100,74.5,-100,79,2.6,.048);
  // bồn hoa thấp dọc đại lộ
  const fl=[0xe2553d,0xffd23f,0xff7fb0,0xffffff,0xa98bff];for(const z of[49,78.5,87])for(const s of[-1,1]){const x=FPX+s*4.4;mesh(new THREE.BoxGeometry(1.2,.3,3.2),M(0xd9d4ca),x,.15,z);for(let i=0;i<12;i++)mesh(new THREE.SphereGeometry(.12,7,5),M(fl[i%5]),x-.35+(i%3)*.35,.38,z-1.3+Math.floor(i/3)*.85)}
  const kiosk=(x,z,ry,col,title,deco)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);mesh(new THREE.BoxGeometry(1.8,1.1,1.2),M(col),0,.55,0,g);mesh(new THREE.BoxGeometry(2,.08,1.4),M(0xffffff),0,1.14,0,g);
    for(const[a,b]of[[-.85,-.55],[.85,-.55],[-.85,.55],[.85,.55]])mesh(new THREE.CylinderGeometry(.04,.04,1.3,6),M(0xdddddd),a,1.8,b,g);const um=stripeTx('#ffffff','#'+new THREE.Color(col).getHexString(),8,256,32);const u=mesh(new THREE.ConeGeometry(1.5,.7,8,1,true),new THREE.MeshStandardMaterial({map:um,side:THREE.DoubleSide}),0,2.75,0,g);
    for(const w of[-.6,.6])mesh(new THREE.CylinderGeometry(.25,.25,.08,12),M(0x2a2a2a),w,.25,.62,g).rotation.x=Math.PI/2;deco(g);const s=signBoard(title,1.4,0,0,0,0,'#fffbe8');s.position.set(0,1.5,.62);g.add(s);shadowAll(g)};
  kiosk(-77,64,Math.PI/2,0x8cc4ea,'KEM MÁT 🍦',g=>{for(let i=0;i<4;i++){mesh(new THREE.ConeGeometry(.08,.22,8),M(0xd8a050),-.5+i*.33,1.3,0,g).rotation.x=Math.PI;mesh(new THREE.SphereGeometry(.1,8,6),M([0xff9fc0,0xfff4e0,0x9a5a3a,0x9ed96a][i]),-.5+i*.33,1.45,0,g)}});
  kiosk(-63,80,-Math.PI/2,0xffd23f,'BẮP RANG 🍿',g=>{mesh(new THREE.BoxGeometry(.7,.6,.5),new THREE.MeshStandardMaterial({color:0xfff8e0,transparent:true,opacity:.5}),0,1.5,0,g);for(let i=0;i<10;i++)mesh(new THREE.SphereGeometry(.06,6,4),M(0xfff4c8),-.2+Math.random()*.4,1.3+Math.random()*.3,-.1+Math.random()*.2,g)});
  kiosk(-77,51,Math.PI/2,0xff7fb0,'KẸO BÔNG 🍭',g=>{for(let i=0;i<3;i++){mesh(new THREE.CylinderGeometry(.015,.015,.4,4),M(0xffffff),-.4+i*.4,1.35,0,g);mesh(new THREE.SphereGeometry(.18,10,8),M([0xffb7d0,0xbfe3ff,0xfff1a0][i]),-.4+i*.4,1.65,0,g)}});
  // người bán bóng bay
  const bv=buildChibi({color:'#6fbf4a',hair:'#2a1a12'},'cap,overall,none_a');bv.g.position.set(-74.6,0,58);bv.g.rotation.y=-Math.PI/2;scene.add(bv.g);MKTV.push({v:bv,vendor:1,t:3});
  const bb=new THREE.Group();bb.position.set(-74.3,0,58.3);scene.add(bb);const bc=[0xe2553d,0xffd23f,0x3f8fd8,0x6fbf4a,0xff7fb0,0xa98bff,0xff8a3a];for(let i=0;i<9;i++){const a=i/9*6.28,x=Math.cos(a)*.35,z=Math.sin(a)*.35,y=2.4+Math.random()*.6;mesh(new THREE.SphereGeometry(.22,10,8),M(bc[i%7],{roughness:.3}),x,y,z,bb).scale.y=1.2;bar3([0,1,0],[x,y-.25,z],.006,M(0xffffff),bb)}
  // ghế đá dọc lối đi
  for(const[x,z]of[[-118,58.3],[-96,58.3],[-84,53.7],[-56,53.7],[-80,72.2],[-64,76.8]]){const b=new THREE.Group();b.position.set(x,0,z);b.rotation.y=z>56&&z<60||z>76?Math.PI:0;scene.add(b);mesh(new THREE.BoxGeometry(1.8,.1,.5),M(0xb5844a),0,.48,0,b);mesh(new THREE.BoxGeometry(1.8,.4,.08),M(0xb5844a),0,.78,.24,b);for(const s of[-1,1])mesh(new THREE.BoxGeometry(.1,.48,.5),M(0x3a3a3a),s*.8,.24,0,b);shadowAll(b)}
}
/* ---------- QUẦY THÚ CƯNG trong Chợ gia súc ---------- */
{
  const g=new THREE.Group();g.position.set(PETSHOP.x,0,PETSHOP.z);g.rotation.y=Math.PI;scene.add(g);const wd=M(0xc98a4a,{roughness:.85}),bl=M(0x3f8fd8);
  mesh(new THREE.BoxGeometry(5,2.6,2.6),M(0xfdf0dc),0,1.3,-.3,g);const rf=mesh(new THREE.BoxGeometry(5.6,.2,3.6),bl,0,2.75,.1,g);rf.rotation.x=.12;
  mesh(new THREE.BoxGeometry(3.2,1,.6),wd,0,.5,1.3,g);mesh(new THREE.BoxGeometry(3.4,.08,.8),M(0xffffff),0,1.04,1.3,g);
  for(let i=0;i<8;i++){const a=mesh(new THREE.BoxGeometry(.7,.05,1),i%2?bl:M(0xffffff),-2.45+i*.7,2.55,1.45,g);a.rotation.x=.4}
  const s=signBoard('THÚ CƯNG 🐾',2.2,0,0,0,0,'#e8f4ff');s.position.set(0,3.1,1.25);g.add(s);
  const v=buildChibi({color:'#3f8fd8',hair:'#e0c070'},'bow,overall,none_a');v.g.position.set(0,0,.5);g.add(v.g);MKTV.push({v,vendor:1,t:0});const lb=textSprite('Chị Thảo (bán thú cưng)',{border:'#3f8fd8',px:34,h:.28});lb.position.set(0,2.1,.5);g.add(lb);
  // lồng trưng bày các bé hai bên
  [1,4,6,3,5,2].forEach((t,i)=>{const s2=i<3?-1:1,k=i%3,cx=s2*(3.3+k*.05),cz=-1+k*1.1;const cg=new THREE.Group();cg.position.set(cx,0,cz);g.add(cg);mesh(new THREE.BoxGeometry(1,.1,.9),wd,0,.05,0,cg);
    for(const[x,z]of[[-.45,-.4],[.45,-.4],[-.45,.4],[.45,.4]])mesh(new THREE.CylinderGeometry(.02,.02,.8,4),M(0xcccccc),x,.45,z,cg);mesh(new THREE.BoxGeometry(1,.05,.9),M(0xcccccc),0,.85,0,cg);
    const pm=petModel(t);pm.userData.dyn=1;pm.position.set(0,.1,0);pm.rotation.y=Math.PI*(s2>0?.5:-.5)+Math.PI;cg.add(pm)});
  shadowAll(g);FENCEB.push({x1:PETSHOP.x-2.6,x2:PETSHOP.x+2.6,z1:PETSHOP.z-.9,z2:PETSHOP.z+1.7},{x1:PETSHOP.x-1.7,x2:PETSHOP.x+1.7,z1:PETSHOP.z-1.7,z2:PETSHOP.z-.9});
}
/* ---------- hộp thoại mua vé ---------- */
function openTixOv(){try{document.exitPointerLock()}catch(e){}const T=myTix();PETOV.style.display='flex';
  PETOV.innerHTML='<div class="petBox" style="border-color:#ff7fb0"><b style="font-size:22px">🎟️ Quầy bán vé Khu vui chơi</b><div>Mỗi lượt chơi tàu lượn, đu quay, ngựa gỗ, nhà phao, xe điện đụng, nhà ma… tốn 1 vé. Vé trọn ngày chơi thoải mái tới hết ngày. Trả bằng quỹ chung, vé là của riêng bạn.</div>'+
    '<div style="margin:8px 0;font-weight:800">Bạn đang có: '+(T.pass?'🌟 Vé trọn ngày':T.n+' vé')+'</div><div class="petGrid">'+TIX.map(t=>'<button data-k="'+t.k+'"><b>'+(t.day?'🌟':'🎟️')+'</b>'+t.n+'<br><span class="pb">'+t.c+' xu</span><br><small>'+t.d+'</small></button>').join('')+'</div><button class="pb" id="petX">Đóng</button></div>';
  PETOV.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{sendHost({t:'buy',cat:'tix',k:b.dataset.k});tone(880,.1,'triangle',.05,1200);setTimeout(()=>{if(PETOV.style.display==='flex')openTixOv()},500)});$('#petX').onclick=closePetOv}
const RIDEN={ferris:'Đu quay lớn',carousel:'Ngựa gỗ',bounce:'Nhà phao'};
function rideName(k){return RIDEN[k]||(RIDEA[k]&&RIDEA[k].n)||k}
function rideKey(w){if(!w)return null;if(w.startsWith('ride:'))return w.slice(5);if(RIDEN[w])return w;return null}
function tixE(w){
  if(w==='tixbooth'){openTixOv();return true}
  const k=rideKey(w);if(!k)return false;if(myDance||BUMP.on)return true;if(k==='bounce'&&bounceOk()){toast('Bạn vẫn còn lượt nhà phao, vào nhảy đi!',1500);return true}
  const T=myTix();if(!T.pass&&T.n<1){toast('🎟️ Cần vé để chơi '+rideName(k)+'! Mua vé ở Quầy bán vé cạnh cổng Khu vui chơi.',2600);return true}
  sendHost({t:'ride',k});return true}
function tixLook(w){
  if(w==='tixbooth'){const T=myTix();return{t:'E: Mua vé khu vui chơi (bạn có '+(T.pass?'vé trọn ngày':T.n+' vé')+')'}}
  const k=rideKey(w);if(!k)return null;if(myDance)return{t:'Đang chơi… đi lại để xuống'};const T=myTix();
  return{t:(T.pass||T.n>0?'E: Chơi '+rideName(k)+' · 🎟️ '+(T.pass?'vé trọn ngày':'1 vé (còn '+T.n+')'):rideName(k)+' · cần 🎟️ vé (mua ở quầy vé cổng khu vui chơi)')}}
function startRideK(k){if(k==='ferris')startFerris();else if(k==='carousel')startRide();else if(k==='bounce'){BNC.until=performance.now()+90000;toast('🏰 Vào nhà phao nhảy thỏa thích trong 90 giây!',2200)}else startRide2(k)}
function qEv(e){if(e.k==='rideok'&&e.id===myId){tone(1000,.08,'square',.04,1400);if(!myDance)startRideK(e.r)}}
function updFun3(dt,t){
  if(L.x>FP.x2+40)return;
  // không có vé mà vào nhà phao: đẩy ra lối vào
  if(inBox(L.x,L.z,BOUNCE)&&!bounceOk()&&!myDance){L.z=BOUNCE.z1-1;L.x=(BOUNCE.x1+BOUNCE.x2)/2;L.y=0;if(performance.now()>BNC.warn){BNC.warn=performance.now()+4000;toast('🎟️ Nhà phao cần 1 vé: đứng ở lối vào nhấn E.',2200)}}
  if(bounceOk()&&performance.now()>BNC.until-1000&&inBox(L.x,L.z,BOUNCE))toast('⏰ Hết giờ nhà phao rồi!',1500);
  for(const b of HAUNT2.bats){b.ph+=dt*1.2;b.b.position.set(-3.5+Math.cos(b.ph)*b.r,b.h+Math.sin(b.ph*2.3)*.6,-2.3+Math.sin(b.ph)*b.r);b.b.rotation.y=-b.ph;const f=Math.sin(t*18+b.ph)*.7;b.wl.rotation.z=f;b.wr.rotation.z=-f}
  if(HAUNT2.vane)HAUNT2.vane.rotation.y=Math.sin(t*.4)*1.5;
}
/* ================== SHOWROOM XE BA TÈO + BÃI ĐỖ XE + XE ĐẬU THẬT ================== */
const GSR={tt:[]};
{
  const G2=GARAGE,W=G2.x2-G2.x1,D=G2.z2-G2.z1,cx=(G2.x1+G2.x2)/2,cz=(G2.z1+G2.z2)/2,g=new THREE.Group();scene.add(g);
  const white=M(0xf7f7f5,{roughness:.35}),dark=M(0x2b2f36,{roughness:.5,metalness:.3}),chrome=M(0xd8dde2,{metalness:.85,roughness:.18}),red=M(0xd8292b,{roughness:.4}),accent=M(0x1f5fb5,{roughness:.4});
  // sàn gạch bóng
  const ft=textCanvas(256,256,(c,W2,H2)=>{c.fillStyle='#eceef0';c.fillRect(0,0,W2,H2);c.strokeStyle='#c9ced4';c.lineWidth=3;for(let i=0;i<=256;i+=64){c.beginPath();c.moveTo(i,0);c.lineTo(i,256);c.stroke();c.beginPath();c.moveTo(0,i);c.lineTo(256,i);c.stroke()}});ft.wrapS=ft.wrapT=THREE.RepeatWrapping;ft.repeat.set(W/2.4,D/2.4);
  const fl=mesh(new THREE.PlaneGeometry(W-.6,D-.6),new THREE.MeshStandardMaterial({map:ft,roughness:.12,metalness:.15}),cx,.05,cz,g);fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;
  // tường sau và hai bên: chân tường xám đậm, phía trên trắng
  for(const[x,z,w,d]of[[cx,G2.z2-.45,W-.8,.3],[G2.x1+.55,cz+.35,.3,D-1.3],[G2.x2-.55,cz+.35,.3,D-1.3]]){mesh(new THREE.BoxGeometry(w,1.1,d),dark,x,.55,z,g);mesh(new THREE.BoxGeometry(w,3.1,d),white,x,2.65,z,g)}
  // mặt tiền kính sát đất, khung đen mảnh, cửa kính giữa
  const glass=new THREE.MeshStandardMaterial({color:0xbfe0f4,transparent:true,opacity:.28,roughness:.05,metalness:.4,depthWrite:false});
  for(const[x1,x2]of[[G2.x1+.4,cx-2],[cx+2,G2.x2-.4]]){mesh(new THREE.BoxGeometry(x2-x1,3.9,.05),glass,(x1+x2)/2,2,G2.z1+.3,g);for(let x=x1;x<=x2+.01;x+=(x2-x1)/3)mesh(new THREE.BoxGeometry(.08,3.9,.12),dark,x,2,G2.z1+.3,g);mesh(new THREE.BoxGeometry(x2-x1,.1,.14),dark,(x1+x2)/2,.05,G2.z1+.3,g)}
  for(const s of[-1,1]){const d2=mesh(new THREE.BoxGeometry(1.2,2.7,.04),glass,cx+s*1.55,1.4,G2.z1+.32,g);d2.position.x=cx+s*1.95;mesh(new THREE.BoxGeometry(.06,2.7,.1),dark,cx+s*1.35,1.4,G2.z1+.32,g)}
  mesh(new THREE.BoxGeometry(4.2,.12,.16),dark,cx,2.8,G2.z1+.3,g);mesh(new THREE.BoxGeometry(4.2,1.1,.06),glass,cx,3.4,G2.z1+.3,g);
  // mái phẳng + mái che vươn ra trước, bảng tên phát sáng
  mesh(new THREE.BoxGeometry(W+.6,.35,D+.2),white,cx,4.15,cz,g);mesh(new THREE.BoxGeometry(W+.6,.12,2.2),dark,cx,4.05,G2.z1-.8,g);
  const st=textCanvas(1024,160,(c,W2,H2)=>{c.fillStyle='#14233f';c.fillRect(0,0,W2,H2);c.fillStyle='#d8292b';c.fillRect(0,H2-14,W2,14);c.font='800 92px "Baloo 2",Arial';c.textAlign='left';c.textBaseline='middle';c.fillStyle='#ffffff';c.fillText('BA TÈO',40,H2/2-4);
    c.fillStyle='#ffd23f';c.fillText('MOTORS',355,H2/2-4);c.font='700 40px "Baloo 2",Arial';c.fillStyle='#bcd2f0';c.textAlign='right';c.fillText('SHOWROOM XE · BẢO DƯỠNG',W2-36,H2/2)});
  const stm=new THREE.MeshStandardMaterial({map:st,emissive:0xffffff,emissiveMap:st,emissiveIntensity:0});NLIGHT.push({m:stm,base:.75});mesh(new THREE.BoxGeometry(W+.6,1.1,.12),[dark,dark,dark,dark,stm,stm],cx,4.75,G2.z1-.15,g);
  // màn hình quảng cáo trên tường sau
  const ad=textCanvas(512,256,(c,W2,H2)=>{const gr=c.createLinearGradient(0,0,W2,H2);gr.addColorStop(0,'#1f5fb5');gr.addColorStop(1,'#14233f');c.fillStyle=gr;c.fillRect(0,0,W2,H2);c.font='120px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('🛵',150,130);
    c.font='800 46px "Baloo 2",Arial';c.fillStyle='#ffd23f';c.textAlign='left';c.fillText('XE MỚI VỀ!',250,90);c.font='600 30px "Baloo 2",Arial';c.fillStyle='#fff';c.fillText('Trả 1 lần · Đi cả đời',250,145);c.fillText('Bảo hành trọn đời 😎',250,190)});
  const adm=new THREE.MeshStandardMaterial({map:ad,emissive:0xffffff,emissiveMap:ad,emissiveIntensity:.35});mesh(new THREE.BoxGeometry(5,2.5,.08),[dark,dark,dark,dark,adm,adm],cx,2.6,G2.z2-.62,g);mesh(new THREE.BoxGeometry(5.3,2.8,.06),dark,cx,2.6,G2.z2-.58,g);
  // bàn tiếp khách cong màu trắng, logo, máy tính
  const cnt=new THREE.Group();cnt.position.set(GCOUNT.x,0,GCOUNT.z+1.25);g.add(cnt);mesh(new THREE.BoxGeometry(3.2,1.05,.7),white,0,.52,0,cnt);mesh(new THREE.BoxGeometry(3.4,.08,.85),dark,0,1.08,0,cnt);mesh(new THREE.BoxGeometry(3.2,.18,.72),accent,0,.12,0,cnt);
  const lg=textCanvas(256,64,(c,W2,H2)=>{c.fillStyle='#ffffff';c.fillRect(0,0,W2,H2);c.font='800 40px "Baloo 2",Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#1f5fb5';c.fillText('BA TÈO',W2/2,H2/2)});const lgm=M(0xffffff,{map:lg});
  const lgp=mesh(new THREE.PlaneGeometry(1.4,.35),lgm,0,.6,-.36,cnt);lgp.rotation.y=Math.PI;mesh(new THREE.BoxGeometry(.5,.32,.04),dark,.8,1.3,.15,cnt);mesh(new THREE.BoxGeometry(.06,.14,.06),dark,.8,1.15,.15,cnt);
  const v=buildChibi({color:'#1f5fb5',hair:'#2a1a12'},'cap,overall,none_a');v.g.position.set(GCOUNT.x,0,GCOUNT.z+2.1);v.g.rotation.y=Math.PI;g.add(v.g);MKTV.push({v,vendor:1,t:0});
  const lb=textSprite('Ba Tèo (chủ showroom)',{px:32,h:.28,border:'#1f5fb5'});lb.position.set(GCOUNT.x,2.15,GCOUNT.z+2.1);g.add(lb);
  // bục xoay trưng bày từng xe: vòng LED, trụ chắn dây nhung, bảng giá
  const ring=lightMat(0x8cc4ff,1.6);
  for(const[vv,x,z,r]of[[1,8.9,38.6,1.5],[2,17.1,38.6,1.6],[3,8.9,43.3,1.8]]){
    const base=new THREE.Group();base.position.set(x,0,z);g.add(base);mesh(new THREE.CylinderGeometry(r,r+.08,.22,32),white,0,.11,0,base);mesh(new THREE.TorusGeometry(r+.02,.04,6,40),ring,0,.2,0,base).rotation.x=Math.PI/2;
    const tt=new THREE.Group();tt.position.y=.22;tt.userData.dyn=1;base.add(tt);mesh(new THREE.CylinderGeometry(r-.15,r-.15,.04,32),M(0xdfe3e8,{metalness:.5,roughness:.2}),0,.02,0,tt);const vm=VEHMODEL[vv]();vm.userData.dyn=1;vm.position.y=.04;tt.add(vm);GSR.tt.push(tt);
    const n=6;for(let i=0;i<n;i++){const a=Math.PI*.25+i/(n-1)*Math.PI*1.5,px=Math.cos(a)*(r+.55),pz=Math.sin(a)*(r+.55);mesh(new THREE.CylinderGeometry(.04,.05,.85,8),chrome,px,.43,pz,base);mesh(new THREE.SphereGeometry(.06,8,6),chrome,px,.88,pz,base);mesh(new THREE.CylinderGeometry(.13,.15,.04,10),chrome,px,.02,pz,base)
      if(i<n-1){const a2=Math.PI*.25+(i+1)/(n-1)*Math.PI*1.5;bar3([px,.8,pz],[(px+Math.cos(a2)*(r+.55))/2,.68,(pz+Math.sin(a2)*(r+.55))/2],.025,M(0xa01c2a),base);bar3([(px+Math.cos(a2)*(r+.55))/2,.68,(pz+Math.sin(a2)*(r+.55))/2],[Math.cos(a2)*(r+.55),.8,Math.sin(a2)*(r+.55)],.025,M(0xa01c2a),base)}}
    const pd=new THREE.Group();pd.position.set(r*.75,0,-(r+.5));base.add(pd);mesh(new THREE.BoxGeometry(.5,1,.3),dark,0,.5,0,pd);
    const pt=textCanvas(256,160,(c,W2,H2)=>{c.fillStyle='#ffffff';c.fillRect(0,0,W2,H2);c.fillStyle='#1f5fb5';c.fillRect(0,0,W2,46);c.font='800 30px "Baloo 2",Arial';c.textAlign='center';c.fillStyle='#fff';c.fillText(VEH[vv].n.toUpperCase(),W2/2,33);
      c.fillStyle='#d8292b';c.font='800 50px "Baloo 2",Arial';c.fillText(VEH[vv].c+' xu',W2/2,105);c.fillStyle='#555';c.font='600 22px "Baloo 2",Arial';c.fillText(vv===1?'Đi mọi nơi · không tốn xăng':vv===2?'Nhanh nhất trên đường':'Chở thêm 15 món đồ',W2/2,142)});
    const ptm=M(0xffffff,{map:pt});const pp=mesh(new THREE.BoxGeometry(.75,.48,.04),[dark,dark,dark,dark,ptm,ptm],0,1.2,0,pd);pp.rotation.set(-.3,Math.PI,0);
    // đèn rọi trên trần
    for(const a of[0,2.1,4.2]){const sx=Math.cos(a)*r*.6,sz=Math.sin(a)*r*.6;mesh(new THREE.CylinderGeometry(.12,.16,.25,10),dark,sx,3.8,sz,base);mesh(new THREE.CircleGeometry(.11,12),lightMat(0xfff4dc,2.2),sx,3.66,sz,base).rotation.x=Math.PI/2}}
  // góc chờ: sofa, bàn trà, chậu cây, kệ catalogue
  const lounge=new THREE.Group();lounge.position.set(17.3,0,43.6);g.add(lounge);const sofa=M(0x3a4a6a,{roughness:.9});
  mesh(new THREE.BoxGeometry(2.4,.45,.85),sofa,0,.32,.4,lounge);mesh(new THREE.BoxGeometry(2.4,.6,.2),sofa,0,.75,.8,lounge);for(const s of[-1,1])mesh(new THREE.BoxGeometry(.2,.55,.85),sofa,s*1.2,.45,.4,lounge);
  mesh(new THREE.CylinderGeometry(.45,.45,.05,20),M(0xffffff,{roughness:.2}),0,.45,-.7,lounge);mesh(new THREE.CylinderGeometry(.05,.05,.42,8),chrome,0,.22,-.7,lounge);for(let i=0;i<3;i++)mesh(new THREE.BoxGeometry(.25,.02,.32),M([0xd8292b,0x1f5fb5,0xffd23f][i]),-.15+i*.12,.49,-.7,lounge).rotation.y=i*.3;
  for(const[x,z]of[[-1.65,.8],[1.65,.8]]){mesh(new THREE.CylinderGeometry(.22,.17,.45,12),white,x,.22,z,lounge);for(let i=0;i<5;i++)mesh(new THREE.SphereGeometry(.22,8,6),M(0x3f9a4a,{flatShading:true}),x+(Math.random()-.5)*.3,.6+i*.14,z+(Math.random()-.5)*.3,lounge)}
  const rack=new THREE.Group();rack.position.set(G2.x2-1,0,G2.z1+1.2);g.add(rack);mesh(new THREE.BoxGeometry(.5,1.3,.3),dark,0,.65,0,rack);for(let i=0;i<3;i++)mesh(new THREE.BoxGeometry(.4,.28,.02),M([0x1f5fb5,0xd8292b,0xffd23f][i]),0,.5+i*.32,-.16,rack);
  // cờ phướn trước cửa + bồn cây
  for(const[x,c]of[[G2.x1-.4,0xd8292b],[G2.x2+.4,0x1f5fb5]]){mesh(new THREE.CylinderGeometry(.04,.04,3.4,6),chrome,x,1.7,G2.z1-.6,g);const fg=mesh(new THREE.PlaneGeometry(.6,2.2),new THREE.MeshStandardMaterial({color:c,side:THREE.DoubleSide}),x+.32,2.2,G2.z1-.6,g);
    mesh(new THREE.CylinderGeometry(.3,.3,.1,10),dark,x,.05,G2.z1-.6,g)}
  for(const x of[cx-3,cx+3]){mesh(new THREE.BoxGeometry(.8,.5,.8),dark,x,.25,G2.z1-1.1,g);mesh(new THREE.SphereGeometry(.45,10,8),M(0x4f9a3a,{flatShading:true}),x,.85,G2.z1-1.1,g)}
  shadowAll(g);
  FENCEB.push(...segBoxes([[G2.x1+.4,G2.z1+.3,cx-2,G2.z1+.3],[cx+2,G2.z1+.3,G2.x2-.4,G2.z1+.3]],.15),{x1:15.9,x2:18.7,z1:43.8,z2:44.7});
}
/* ---------- bãi đỗ xe cạnh showroom ---------- */
{
  const P=VPARK,g=new THREE.Group();scene.add(g);const asp=mesh(new THREE.PlaneGeometry(P.x2-P.x1,P.z2-P.z1),M(0x4a4e55,{roughness:.95}),(P.x1+P.x2)/2,.03,(P.z1+P.z2)/2,g);asp.rotation.x=-Math.PI/2;asp.receiveShadow=true;
  const lm=M(0xf4f4f0,{roughness:.6});for(const s of VSLOTS){for(const d of[-1.2,1.2]){const l=mesh(new THREE.PlaneGeometry(.1,4.2),lm,s[0]+d,.04,s[1],g);l.rotation.x=-Math.PI/2}const e=mesh(new THREE.PlaneGeometry(2.4,.1),lm,s[0],.04,s[1]+(s[2]?-2.1:2.1),g);e.rotation.x=-Math.PI/2}
  for(const[x1,z1,x2,z2]of[[P.x1,P.z2,P.x2,P.z2],[P.x2,P.z1,P.x2,P.z2]])mesh(new THREE.BoxGeometry(Math.abs(x2-x1)+.2,.18,Math.abs(z2-z1)+.2),M(0xc9c4b8),(x1+x2)/2,.09,(z1+z2)/2,g);
  const ps=new THREE.Group();ps.position.set(P.x1+.6,0,P.z1+.2);scene.add(ps);mesh(new THREE.CylinderGeometry(.05,.05,2.6,6),M(0x8a8f96),0,1.3,0,ps);
  const pt=textCanvas(256,256,(c,W,H)=>{c.fillStyle='#1f5fb5';c.fillRect(0,0,W,H);c.strokeStyle='#fff';c.lineWidth=12;c.strokeRect(10,10,W-20,H-20);c.fillStyle='#fff';c.font='800 150px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('P',W/2,110);c.font='800 34px "Baloo 2",Arial';c.fillText('BÃI ĐỖ XE',W/2,212)});
  const ptm=M(0xffffff,{map:pt});mesh(new THREE.BoxGeometry(.8,.8,.05),[M(0x1f5fb5),M(0x1f5fb5),M(0x1f5fb5),M(0x1f5fb5),ptm,ptm],0,2.5,0,ps).rotation.y=Math.PI;shadowAll(g);shadowAll(ps);
}
/* ---------- xe đậu thật ngoài thế giới (của mọi người chơi) ---------- */
const PVM={},VLAST={x:0,z:0,y:0};
function parseVP(s){const o=[];if(!s)return o;for(const it of String(s).split(';')){const a=it.split(':');if(a.length===4)o.push({v:+a[0],x:+a[1],z:+a[2],y:+a[3]})}return o}
function myParked(){const p=myP();return p?parseVP(p[30]).filter(q=>!(myVeh===q.v)):[]}
function nearMyParked(r){let best=null,bd=r;for(const q of myParked()){const d=dist(L.x,L.z,q.x,q.z);if(d<bd){bd=d;best=q}}return best}
function updParkedVeh(dt,t){
  for(const tt of GSR.tt)tt.rotation.y+=dt*.35;
  if(!V||!V.P)return;const seen={};
  for(const p of V.P){const riding=p[0]===myId?myVeh:(p[23]|0);for(const q of parseVP(p[30])){if(q.v===riding)continue;const k=p[0]+'_'+q.v;seen[k]=1;let m=PVM[k];
    if(!m){m=VEHMODEL[q.v]();m.userData.dyn=1;scene.add(m);shadowAll(m);PVM[k]=m;const nm=(meta[p[0]]||{}).name||'';const tg=textSprite((p[0]===myId?'🔑 Xe của bạn':'Xe của '+nm),{px:28,h:.22,border:(meta[p[0]]||{}).color||'#1f5fb5'});tg.position.y=1.7;m.add(tg);m.userData.tag=tg}
    m.position.set(q.x,0,q.z);m.rotation.y=q.y;if(m.userData.tag)m.userData.tag.visible=dist(L.x,L.z,q.x,q.z)<10}}
  for(const k in PVM)if(!seen[k]){scene.remove(PVM[k]);delete PVM[k]}
}
function vehOn(q){if(inHouse(L.x,L.z)||L.fl>0){toast('Không lái xe trong nhà được!',1500);return}if(myDance)stopDance();myVeh=q.v;L.x=q.x;L.z=q.z;L.yaw=q.y;VLAST.x=q.x;VLAST.z=q.z;VLAST.y=q.y;const V2=VEH[myVeh];
  toast(V2.e+' Lên '+V2.n+': '+(myVeh===2?'chạy nhanh trên đường, nhớ đổ xăng':myVeh===3?'thùng xe chứa thêm 15 món':'chạy được mọi nơi')+' · F để xuống xe (xe sẽ đậu lại chỗ đó)',2600);tone(myVeh===1?1400:120,.15,myVeh===1?'sine':'sawtooth',.05,myVeh===1?1700:160)}
function vehOff(auto){if(!myVeh)return;const x=auto?VLAST.x:L.x,z=auto?VLAST.z:L.z,y=auto?VLAST.y:L.yaw;sendHost({t:'vpark',v:myVeh,x,z,y});const n=VEH[myVeh].n;myVeh=0;toast('🅿️ Đã xuống xe, '+n+' đậu lại ở đây.',1600)}
function vehF(){if(myVeh){vehOff(false);return}const p=myP();if(!p)return;const own=p[21]||0;if(!own){toast('Bạn chưa có xe. Mua ở Showroom Ba Tèo ngay ngã tư (xe đạp, xe máy, máy cày).',2600);return}
  const q=nearMyParked(3.2);if(q){vehOn(q);return}const all=myParked();if(!all.length)return;const c=all.sort((a,b)=>dist(L.x,L.z,a.x,a.z)-dist(L.x,L.z,b.x,b.z))[0];
  toast(VEH[c.v].e+' Xe của bạn đang đậu cách đây khoảng '+Math.round(dist(L.x,L.z,c.x,c.z))+' m'+(inBox(c.x,c.z,VPARK)?' (bãi đỗ cạnh showroom)':'')+'. Mở bản đồ (M) để xem 🔑.',3000)}
function garE(){if(myVeh)return false;const q=nearMyParked(2);if(q){vehOn(q);return true}return false}
function garLook(){if(myVeh)return null;const q=nearMyParked(2);return q?{t:'E: Lên '+VEH[q.v].e+' '+VEH[q.v].n+' của bạn'}:null}
window.__TST3={myParked,PVM,get myVeh(){return myVeh},VPARK,GCOUNT,VSLOTS};
/* ================== VA CHẠM VỚI MỌI VẬT THỂ ĐỨNG YÊN: cột đèn, thân cây, biển báo, ghế, quầy, thùng... ==================
   Khi thế giới dựng xong, quét toàn bộ mô hình (khối hộp và trụ) chạm đất để tạo vật cản: trụ mảnh/thân cây thành vòng tròn,
   khối nhỏ thành hộp. Bỏ qua: vật đang chuyển động (xe, thú, người, trò chơi quay), vật treo trên cao, nền phẳng, công trình lớn
   (đã có vật cản riêng), trong nhà (đồ đạc có vật cản riêng) và vật nằm giữa lối đi. Lưu theo lưới ô 4m để kiểm tra nhanh. */
var SOLIDG=null,SOLIDN=0;
const SCELL=4,skey=(i,j)=>i*100003+j;
function solidPushBox(e,r,b){const cx=clamp(e.x,b.x1,b.x2),cz=clamp(e.z,b.z1,b.z2),dx=e.x-cx,dz=e.z-cz,d=Math.hypot(dx,dz);
  if(d<r){if(d>1e-4){e.x=cx+dx/d*r;e.z=cz+dz/d*r}else{const L1=e.x-b.x1,R1=b.x2-e.x,T1=e.z-b.z1,B1=b.z2-e.z,m=Math.min(L1,R1,T1,B1);if(m===L1)e.x=b.x1-r;else if(m===R1)e.x=b.x2+r;else if(m===T1)e.z=b.z1-r;else e.z=b.z2+r}}}
function solidCollide(e,r){if(!SOLIDG)return;if((e.y||0)>1.4||(e.jy||0)>1.4)return;const A=SOLIDG.get(skey(Math.floor(e.x/SCELL),Math.floor(e.z/SCELL)));if(!A)return;
  for(const c of A){if(c.r!==undefined)pushCircle(e,r,c.x,c.z,c.r);else solidPushBox(e,r,c)}}
function nearPathMid(x,z,d){for(const[x1,z1,x2,z2]of PATHS){const dx=x2-x1,dz=z2-z1,l2=dx*dx+dz*dz||1,t=clamp(((x-x1)*dx+(z-z1)*dz)/l2,0,1);if(dist(x,z,x1+dx*t,z1+dz*t)<d)return true}return false}
function scanSolids(){
  const G=new Map();let n=0;const skip=new Set(),mk=o=>{if(o)skip.add(o)};
  try{TR.cars.forEach(c=>mk(c.m));RD.coaster.cars.forEach(mk);RD.chairs.chairs.forEach(mk);mk(RD.chairs.top);mk(RD.drop.ring);mk(RD.pirate.piv);mk(RD.cups.plat);RD.train.cars.forEach(mk);
    BUMP.npc.forEach(c=>mk(c.m));mk(BUMP.me);PNPC.forEach(p=>{mk(p.m);mk(p.walker&&p.walker.g);mk(p.d)});DOORV.forEach(d=>mk(d.piv));mk(FW.wheel);(FW.cabs||[]).forEach(mk);mk(CARO.rot);
    ducks.forEach(mk);MKTV.forEach(m=>mk(m.v&&m.v.g));LIVSHOW.forEach(a=>mk(a.m));CITYV.peds.forEach(p=>mk(p.v&&p.v.g));if(DECOW.cat)mk(DECOW.cat);clouds.forEach(mk);mk(balloon);HAUNT2.bats.forEach(b=>mk(b.b))}catch(e){}
  const v=new THREE.Vector3(),m4=new THREE.Matrix4(),im=new THREE.Matrix4();
  const add=c=>{const x1=(c.r!==undefined?c.x-c.r:c.x1)-.6,x2=(c.r!==undefined?c.x+c.r:c.x2)+.6,z1=(c.r!==undefined?c.z-c.r:c.z1)-.6,z2=(c.r!==undefined?c.z+c.r:c.z2)+.6;
    for(let i=Math.floor(x1/SCELL);i<=Math.floor(x2/SCELL);i++)for(let j=Math.floor(z1/SCELL);j<=Math.floor(z2/SCELL);j++){const k=skey(i,j);let A=G.get(k);if(!A)G.set(k,A=[]);A.push(c)}n++};
  const judge=(B,mw,cyl)=>{let x1=1e9,x2=-1e9,y1=1e9,y2=-1e9,z1=1e9,z2=-1e9;
    for(let k=0;k<8;k++){v.set(k&1?B.max.x:B.min.x,k&2?B.max.y:B.min.y,k&4?B.max.z:B.min.z).applyMatrix4(mw);if(!isFinite(v.x)||!isFinite(v.y)||!isFinite(v.z))return;
      if(v.x<x1)x1=v.x;if(v.x>x2)x2=v.x;if(v.y<y1)y1=v.y;if(v.y>y2)y2=v.y;if(v.z<z1)z1=v.z;if(v.z>z2)z2=v.z}
    const h=y2-y1,dx=x2-x1,dz=z2-z1,big=Math.max(dx,dz);
    if(y1>.35||y2<.5||h<.4)return;                          // treo trên cao hoặc quá thấp
    if(dx>6||dz>6||dx*dz>12||big<.06)return;                 // công trình lớn hoặc quá mảnh
    if(h<.75&&dx*dz>2)return;                                 // bục/sàn thấp: đi lên được
    const cx=(x1+x2)/2,cz=(z1+z2)/2;
    if(cx>-13.5&&cx<.5&&cz>-11.5&&cz<.8)return;               // trong nhà chính (đồ đạc có vật cản riêng)
    if(big<1.6&&nearPathMid(cx,cz,.5))return;                // không chắn giữa lối đi
    if(cyl&&Math.abs(dx-dz)<.25*big+.05||big<=.7)add({x:cx,z:cz,r:Math.max(.08,big/2)});else add({x1,x2,z1,z2})};
  const walk=o=>{if(!o.visible||skip.has(o)||(o.userData&&o.userData.dyn)||o.isSprite||o.isPoints||o.isLine||o.isLight)return;
    if(o.isMesh&&o.geometry){const ty=o.geometry.type;if(ty==='BoxGeometry'||ty==='CylinderGeometry'){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const B=o.geometry.boundingBox;
      if(B&&B.max){const cyl=ty==='CylinderGeometry';if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,im);m4.multiplyMatrices(o.matrixWorld,im);judge(B,m4,cyl)}}else judge(B,o.matrixWorld,cyl)}}}
    for(const c of o.children)walk(c)};
  try{scene.updateMatrixWorld(true);walk(scene)}catch(e){console.warn('scanSolids',e)}
  SOLIDG=G;SOLIDN=n;
}
scanSolids();
window.__SOL=()=>SOLIDN;
window.__SOLT={solidCollide,PATHS,RIDEA,GAMEB,TIXB,PETSHOP,CITYH,STALL,stallFront,GCOUNT,SHOP,SHIPBOX,WELL,DOORS,PHOUSE,PBOWL,FERRIS,CAROUSEL,BOUNCE,FUN,CHEST,JUNC,G:()=>SOLIDG,N:()=>SOLIDN};
/* ================== ÁNH SÁNG ĐÊM THEO TỪNG NGỌN ĐÈN ==================
   Đêm xuống thì cả thế giới tối. Chỉ những BÓNG ĐÈN THẬT đang bật mới sáng: mỗi bóng có một quầng sáng tròn trên mặt đất ngay
   dưới nó và một vầng sáng quanh bóng. Mọi ngọn đèn sáng đều như nhau, ở gần hay ở xa cũng vậy (không có đèn "đi theo người").
   Đèn nào chưa bật (ví dụ đèn trang trí chưa mua) thì không có quầng sáng. Tất cả vẽ chung 2 lần nên rất nhẹ cho máy. */
const LAMPS=[];let poolIM=null,haloPts=null,lampT=0,lampColT=0;
function scanLamps(){
  const isBulb=m=>m&&(m.userData&&m.userData.bulb||m===lampGlass);
  const skip=o=>{for(let p=o;p;p=p.parent)if(p.userData&&p.userData.dyn||p.visible===false)return true;return false};
  const pts=[],v=new THREE.Vector3();scene.updateMatrixWorld(true);
  scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;const ms=Array.isArray(o.material)?o.material:[o.material];const m=ms.find(isBulb);if(!m)return;
    const g=o.geometry;if(!g)return;if(g.boundingSphere===null&&g.computeBoundingSphere)g.computeBoundingSphere();const R=(g.boundingSphere&&g.boundingSphere.radius||0)*Math.max(o.scale.x,o.scale.y,o.scale.z);if(!(R<=.75))return;
    if(skip(o))return;o.getWorldPosition(v);if(!isFinite(v.x)||v.y<1.4||v.y>9)return;pts.push({x:v.x,y:v.y,z:v.z,m})});
  const out=[];for(const p of pts){const q=out.find(q=>Math.hypot(q.x/q.n-p.x,q.z/q.n-p.z)<2.2&&Math.abs(q.y/q.n-p.y)<2);if(q){q.x+=p.x;q.y+=p.y;q.z+=p.z;q.n++}else out.push({x:p.x,y:p.y,z:p.z,n:1,m:p.m})}
  LAMPS.length=0;for(const q of out){const c=q.m.color;LAMPS.push({x:q.x/q.n,y:q.y/q.n,z:q.z/q.n,n:q.n,m:q.m,base:q.m===lampGlass?2.2:(q.m.userData.bulb||1.2),r:c.r,g:c.g,b:c.b})}
  if(poolIM)scene.remove(poolIM);if(haloPts)scene.remove(haloPts);
  const tx=textCanvas(128,128,(c,W,H)=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.3,'rgba(255,255,255,.5)');g.addColorStop(.7,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,W,H)});
  const mat=new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0,toneMapped:false});
  const geo=new THREE.PlaneGeometry(1,1);geo.rotateX(-Math.PI/2);const N=Math.max(1,LAMPS.length);poolIM=new THREE.InstancedMesh(geo,mat,N);poolIM.userData.dyn=1;poolIM.frustumCulled=false;poolIM.renderOrder=2;poolIM.visible=false;
  const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),pv=new THREE.Vector3(),sc=new THREE.Vector3(),col=new THREE.Color(0,0,0);
  LAMPS.forEach((L2,i)=>{const R=clamp(L2.y*1.15+L2.n*.15,2.2,6);pv.set(L2.x,.06,L2.z);sc.set(R*2,1,R*2);m4.compose(pv,q,sc);poolIM.setMatrixAt(i,m4);poolIM.setColorAt(i,col)});
  poolIM.count=LAMPS.length;scene.add(poolIM);
  // vầng sáng quanh bóng đèn: một đám điểm sáng duy nhất
  const hg=new THREE.BufferGeometry(),pos=new Float32Array(N*3),cl=new Float32Array(N*3);LAMPS.forEach((L2,i)=>{pos[i*3]=L2.x;pos[i*3+1]=L2.y;pos[i*3+2]=L2.z});
  hg.setAttribute('position',new THREE.BufferAttribute(pos,3));hg.setAttribute('color',new THREE.BufferAttribute(cl,3));
  haloPts=new THREE.Points(hg,new THREE.PointsMaterial({size:2.2,map:tx,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true,toneMapped:false,opacity:.8}));haloPts.userData.dyn=1;haloPts.frustumCulled=false;haloPts.visible=false;scene.add(haloPts);
  lampColT=0;
}
setTimeout(scanLamps,3200);setTimeout(scanLamps,12000);
function updLamps(dt,t){
  lampT-=dt;if(lampT>0||!V||!poolIM)return;lampT=.25;const night=1-dayF(V.s>=1?V.hr:12),on=night>.1;
  poolIM.visible=on;if(haloPts)haloPts.visible=on;if(!on)return;
  poolIM.material.opacity=Math.min(.42,night*.5);
  // màu từng quầng theo đúng độ sáng thật của bóng đèn (đèn tắt thì quầng tắt)
  lampColT-=.25;if(lampColT>0)return;lampColT=1;const col=new THREE.Color(),cl=haloPts&&haloPts.geometry.attributes.color;
  LAMPS.forEach((L2,i)=>{const f=clamp((L2.m.emissiveIntensity||0)/(L2.base*Math.max(.3,night)),0,1);col.setRGB(f*Math.min(1,L2.r*.75+.3),f*Math.min(1,L2.g*.75+.27),f*Math.min(1,L2.b*.6+.2));poolIM.setColorAt(i,col);if(cl){cl.array[i*3]=col.r;cl.array[i*3+1]=col.g;cl.array[i*3+2]=col.b}});
  if(poolIM.instanceColor)poolIM.instanceColor.needsUpdate=true;if(cl)cl.needsUpdate=true;
}
/* ================== KHÔNG VẼ NHỮNG KHU Ở QUÁ XA ==================
   Bản đồ giờ rất nhiều vật thể. Chia thế giới thành ô 24m; ô nào xa hơn tầm nhìn (theo cài đặt đồ họa) thì tạm không vẽ
   (cả bóng đổ), giúp máy chạy mát và êm hơn. Vật chuyển động, mặt đất, cỏ và vật rất lớn luôn được vẽ. */
const CULL={cells:new Map(),t:0,ready:false};
function buildCull(){
  const skip=new Set(),mk=o=>{if(o)skip.add(o)};
  try{TR.cars.forEach(c=>mk(c.m));RD.coaster.cars.forEach(mk);RD.chairs.chairs.forEach(mk);mk(RD.chairs.top);mk(RD.drop.ring);mk(RD.pirate.piv);mk(RD.cups.plat);RD.train.cars.forEach(mk);
    BUMP.npc.forEach(c=>mk(c.m));mk(BUMP.me);PNPC.forEach(p=>{mk(p.m);mk(p.walker&&p.walker.g);mk(p.d)});mk(FW.wheel);(FW.cabs||[]).forEach(mk);mk(CARO.rot);ducks.forEach(mk);
    MKTV.forEach(m=>{if(!m.vendor)mk(m.v&&m.v.g)});LIVSHOW.forEach(a=>mk(a.m));CITYV.peds.forEach(p=>mk(p.v&&p.v.g));clouds.forEach(mk);mk(balloon);mk(poolIM);mk(haloPts);HAUNT2.bats.forEach(b=>mk(b.b))}catch(e){}
  const v=new THREE.Vector3();scene.updateMatrixWorld(true);
  const walk=o=>{if(skip.has(o)||(o.userData&&o.userData.dyn)||o.isLight===true||o.isCamera===true)return;
    if((o.isMesh||o.isSprite||o.isPoints)&&!o.isInstancedMesh){const g=o.geometry;let R=0;if(g&&g.boundingSphere===null&&g.computeBoundingSphere)g.computeBoundingSphere();if(g&&g.boundingSphere)R=g.boundingSphere.radius*Math.max(o.scale.x,o.scale.y,o.scale.z);
      if(!(R>20)){o.getWorldPosition(v);if(isFinite(v.x)&&isFinite(v.z)){const k=Math.floor(v.x/24)+':'+Math.floor(v.z/24);let c=CULL.cells.get(k);if(!c){c={x:(Math.floor(v.x/24)+.5)*24,z:(Math.floor(v.z/24)+.5)*24,m:[],on:true};CULL.cells.set(k,c)}c.m.push(o)}}}
    for(const c of o.children)walk(c)};
  for(const c of scene.children)walk(c);CULL.ready=true;
}
setTimeout(buildCull,4000);
function updCull(dt){if(!CULL.ready)return;CULL.t-=dt;if(CULL.t>0)return;CULL.t=.4;const far=(SET.far||120)+20,cx=camera.position.x,cz=camera.position.z;
  for(const c of CULL.cells.values()){const on=Math.hypot(c.x-cx,c.z-cz)<far;if(on!==c.on){c.on=on;for(const o of c.m)o.layers.mask=on?1:0}}}
window.__CULLN=()=>CULL.cells.size;
window.__LAMPN=()=>LAMPS.length;
/* ================== LƯU GAME / CHƠI TIẾP ==================
   Chủ phòng lưu toàn bộ nông trại (ruộng, vật nuôi, nâng cấp, quỹ chung, đơn hàng, ngày giờ...) và đồ đạc của từng người chơi
   (theo TÊN: túi đồ, dụng cụ, hạt giống, xe, thú cưng, vé, vị trí...) vào trình duyệt của máy chủ phòng.
   Tự lưu mỗi phút và khi đóng trang. Lần sau vào phòng, chủ phòng bấm "Chơi tiếp" để tải lại; bạn bè vào đúng tên cũ là có lại đồ. */
const SAVEKEY='ttbt-save-v1';let SAVEDP=null,saveT=60;
const PSKIP=new Set(['pas','_svT','id','cd','sw','lastA','lastS','_ox','_oz','_lx','_lz','sleep','idle']);
function readSave(){try{const s=localStorage.getItem(SAVEKEY);return s?JSON.parse(s):null}catch(e){return null}}
function buildSave(){const g={};for(const k in G)if(k!=='P')g[k]=G[k];const P={};const old=readSave();if(old&&old.P)Object.assign(P,old.P);
  for(const id in G.P){const nm=meta[id]&&meta[id].name;if(!nm)continue;const p=G.P[id],r={};for(const k in p)if(!PSKIP.has(k))r[k]=p[k];P[nm]=r}
  return{v:1,at:Date.now(),G:g,P,names:Object.values(meta).map(m=>m.name)}}
function storeSave(d,manual){try{localStorage.setItem(SAVEKEY,JSON.stringify(d));if(manual)toast('💾 Đã lưu game vào máy bạn! Lần sau vào phòng (kể cả chơi một mình) bấm "▶ Chơi tiếp" để chơi tiếp từ đây.',3000);return true}
  catch(e){if(manual)toast('Không lưu được: bộ nhớ trình duyệt bị đầy hoặc bị chặn.',2600);return false}}
let saveManualWait=false;
// Ai cũng lưu được: chủ phòng lưu thẳng; người vào phòng thì xin chủ phòng gửi bản sao toàn bộ nông trại về máy mình
function saveGame(manual){
  if(!V||G.stage!==1&&!(V.s===1)){if(manual)toast('Phải đang chơi mùa vụ mới lưu được.',2000);return false}
  if(isHost){if(G.stage!==1)return false;return storeSave(buildSave(),manual)}
  saveManualWait=manual;sendHost({t:'savereq'});if(manual)toast('💾 Đang lưu…',1200);return true}
function gotSave(d){if(!d||!d.G)return;storeSave(d,saveManualWait);saveManualWait=false}
function restorePlayer(p,id){if(!SAVEDP||!meta[id])return;const r=SAVEDP[meta[id].name];if(!r)return;for(const k in r)p[k]=r[k];p.sleep=0;p.idle=0}
function loadGame(){
  const d=readSave();if(!d||!d.G){toast('Chưa có bản lưu nào.',1800);return}
  const ids=Object.keys(meta);if(!ids.every(id=>id===hostId||meta[id].ready)){toast('Còn người chưa sẵn sàng');return}
  try{ac()}catch(e){}
  for(const k in d.G)G[k]=d.G[k];SAVEDP=d.P||{};G.stage=1;
  G.tpSeq=(G.tpSeq||1)+1;const pos={};Object.keys(G.P).forEach((id,i)=>{const p=G.P[id];const sp=spawnPos(i);p.x=sp[0];p.z=sp[1];p.yaw=sp[2];restorePlayer(p,id);if(!isFinite(p.x)){p.x=sp[0];p.z=sp[1]}pos[id]=[p.x,p.z,p.yaw||0]});
  bcast({t:'tp',s:G.tpSeq,pos});bcast({t:'ev',k:'stage',s:1,coins:G.coins});
  bcast({t:'sys',m:'💾 Đã tải bản lưu: Ngày '+G.day+' · '+G.coins+' xu. Chơi tiếp thôi!'});saveT=60}
function updSave(dt){if(!V||V.s!==1)return;saveT-=dt;if(saveT<=0){saveT=isHost?60:90;saveGame(false)}}
addEventListener('beforeunload',()=>saveGame(false));document.addEventListener('visibilitychange',()=>{if(document.hidden)saveGame(false)});
// nút "Chơi tiếp" trong phòng chờ + nút "Lưu game" trong Cài đặt
{
  const lb=document.createElement('button');lb.id='lobLoad';lb.className='big';lb.style.cssText='display:none;margin-left:10px;background:#bfe3a0';$('#lobStart').after(lb);lb.onclick=()=>{if(isHost&&G.stage===0)loadGame()};
  const fmt=t=>{const d=new Date(t);return d.toLocaleDateString('vi-VN')+' '+d.toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})};
  setInterval(()=>{const d=isHost&&G.stage===0?readSave():null;if(d&&d.G){lb.style.display='';lb.innerHTML='▶ Chơi tiếp<br><small style="font-size:12px;font-weight:600">Ngày '+d.G.day+' · '+d.G.coins+' xu · lưu '+fmt(d.at)+'</small>'}else lb.style.display='none'},1000);
  const ref=$('#sShowFps');const row=ref&&ref.closest('.tg');if(row){const r=document.createElement('div');r.className='tg';r.innerHTML='<b>Lưu game</b><button id="sSaveNow">💾 Lưu ngay</button><small style="margin-left:8px;opacity:.75">Ai cũng lưu được · tự lưu định kỳ</small>';row.after(r);
    const r2=document.createElement('div');r2.className='tg';r2.innerHTML='<b>Bản lưu</b><button id="sSaveDel">🗑️ Xóa bản lưu</button>';r.after(r2);
    const r3=document.createElement('div');r3.className='tg';r3.innerHTML='<b>Sao lưu ra file</b><button id="sSaveExp">⬇️ Tải về máy</button> <button id="sSaveImp">⬆️ Mở file lưu</button>';r2.after(r3);
    const fi=document.createElement('input');fi.type='file';fi.accept='.json,application/json';fi.style.display='none';document.body.appendChild(fi);
    $('#sSaveExp').onclick=()=>{if(isHost&&G.stage===1)saveGame(false);const d=readSave();if(!d){toast('Chưa có bản lưu nào.',1500);return}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/json'}));a.download='Trang Trai Ban Than - Ngay '+d.G.day+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);toast('⬇️ Đã tải file lưu về máy. Giữ file này để chơi tiếp ở máy khác.',2600)};
    $('#sSaveImp').onclick=()=>fi.click();fi.onchange=()=>{const f=fi.files[0];if(!f)return;f.text().then(t=>{try{const d=JSON.parse(t);if(!d||!d.G)throw 0;localStorage.setItem(SAVEKEY,JSON.stringify(d));toast('✅ Đã mở file lưu (Ngày '+d.G.day+'). Vào phòng chờ bấm ▶ Chơi tiếp.',3000)}catch(e){toast('File này không phải bản lưu của game.',2200)}fi.value=''})};
    $('#sSaveNow').onclick=()=>saveGame(true);$('#sSaveDel').onclick=()=>{if(!readSave()){toast('Chưa có bản lưu nào.',1500);return}if($('#sSaveDel').dataset.c==='1'){try{localStorage.removeItem(SAVEKEY)}catch(e){}$('#sSaveDel').dataset.c='';$('#sSaveDel').textContent='🗑️ Xóa bản lưu';toast('Đã xóa bản lưu.',1500)}else{$('#sSaveDel').dataset.c='1';$('#sSaveDel').textContent='Bấm lần nữa để xóa';setTimeout(()=>{$('#sSaveDel').dataset.c='';$('#sSaveDel').textContent='🗑️ Xóa bản lưu'},3000)}}}
}
// bỏ hẳn cây 3D chân thật, chỉ dùng cây hoạt hình đồng bộ với game
{SET.trees=false;PRESETS.forEach(p=>p.trees=false);try{saveSet()}catch(e){}try{setTrees(false)}catch(e){}const tr=$('#sTrees');if(tr&&tr.closest('.tg'))tr.closest('.tg').style.display='none'}

/* ================== MENU ESC: Tiếp tục / Cài đặt / Lưu game / Rời phòng ==================
   Đang chơi mà bấm Esc (trình duyệt nhả chuột) thì hiện menu này thay vì phải bấm nút Cài đặt. */
{
  const ov=document.createElement('div');ov.id='pauseOv';ov.className='ov';ov.style.display='none';
  ov.innerHTML='<div class="panel card" style="min-width:320px;text-align:center"><h2 style="margin:0 0 4px">⏸️ Menu</h2><div id="pauseSub" style="opacity:.75;margin-bottom:12px;font-size:14px"></div>'+
    '<div style="display:flex;flex-direction:column;gap:10px"><button id="pResume" class="big">▶ Tiếp tục chơi</button><button id="pSet" class="big">⚙️ Cài đặt</button><button id="pSave" class="big">💾 Lưu game</button><button id="pLeave" class="big" style="background:#ffd6d0">🚪 Rời phòng</button></div>'+
    '<div style="margin-top:10px;font-size:13px;opacity:.7">Nhấn Esc hoặc ▶ để chơi tiếp</div></div>';
  document.body.appendChild(ov);
  const others=()=>['#helpOv','#endOv','#setOv','#shopOv','#sleepOv','#questOv','#photoOv'].some(x=>{const e=$(x);return e&&e.style.display!=='none'})||(typeof BM!=='undefined'&&BM.el.style.display==='flex')||PETOV.style.display==='flex'||MG.style.display==='flex'||hauntOv.style.display==='flex'||document.activeElement===$('#chatIn')||!!(document.querySelector('#danceMenu')&&document.querySelector('#danceMenu').style.display==='block');
  const inGame=()=>V&&V.s>=1&&$('#lobby')&&$('#lobby').style.display==='none'||V&&V.s>=1&&!$('#lobby');
  window.openPause=()=>{if(ov.style.display==='flex')return;const solo=Object.keys(meta).length<=1;$('#pauseSub').textContent=(isHost?'Game tự lưu vào máy bạn mỗi phút':'Game tự lưu bản sao vào máy bạn mỗi 1,5 phút')+(solo?'':' · bạn bè vẫn đang chơi');$('#pLeave').textContent='🚪 Rời phòng';$('#pLeave').dataset.c='';ov.style.display='flex'};
  const closePause=resume=>{ov.style.display='none';if(resume)lockMouse()};
  $('#pResume').onclick=()=>closePause(true);
  $('#pSet').onclick=()=>{closePause(false);openSet()};
  $('#pSave').onclick=()=>{saveGame(true)};
  $('#pLeave').onclick=()=>{const b=$('#pLeave');if(b.dataset.c!=='1'){b.dataset.c='1';b.textContent='Bấm lần nữa: lưu & rời phòng';return}saveGame(false);setTimeout(()=>{try{peer&&peer.destroy()}catch(e){}location.reload()},isHost?0:700)};
  document.addEventListener('pointerlockchange',()=>{if(locked())return;setTimeout(()=>{if(!locked()&&inGame()&&!others())openPause()},80)});
  addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(ov.style.display==='flex'){e.preventDefault();e.stopImmediatePropagation();closePause(true);return}if(!locked()&&inGame()&&!others()){e.preventDefault();e.stopImmediatePropagation();openPause()}},true);
}
/* ================== TẠO NHÂN VẬT: xem trước 3D + chỉnh ngoại hình trước khi vào game ==================
   Miễn phí: khuôn mặt (mắt, miệng), kiểu tóc, màu tóc, màu da, kiểu áo, màu áo, màu quần.
   Mũ và phụ kiện phải mua trong game (Tủ đồ/cửa hàng); đã mua thì giữ mãi nếu còn bản lưu. */
HAIRS.push('#f4f1e8','#e86fa6','#3b8fd9');
try{const sv=JSON.parse(localStorage.getItem('ttbt-me')||'null');if(sv&&sv.look&&validLook(sv.look))me.look=sv.look;if(sv&&HAIRS.includes(sv.hair))me.hair=sv.hair}catch(e){}
if(!me.look)me.look='0.0.0.1.0.0.0';
const PVW={r:null,sc:null,cam:null,obj:null,rot:Math.PI,drag:null,t:0};
function lkGet(){return parseLook(me.look)}
function lkSet(k,v){const L2=lkGet();L2[k]=v;me.look=[L2.hs,L2.eye,L2.mo,L2.skin,L2.pants,L2.top,L2.sex].join('.');try{readMe()}catch(e){}ccBuild();buildLookUI()}
{
  const st=document.createElement('style');st.textContent=`#profile .panel{width:min(1120px,96vw);max-width:none;max-height:95vh;overflow:auto}
#profWrap{display:flex;gap:22px;align-items:flex-start}#profLeft{flex:none;width:300px;text-align:center;position:sticky;top:0}
#pvCan{width:300px;height:380px;border-radius:18px;background:radial-gradient(circle at 50% 35%,#fffbe8,#d8edc4);border:2px solid var(--ink,#3a2a18);cursor:grab;display:block}
#profRight{flex:1;min-width:0}.lkRow{display:flex;align-items:center;gap:10px;margin:6px 0;flex-wrap:wrap}.lkRow>label{width:92px;flex:none;font-weight:800}
.lkChip{padding:3px 10px;font-size:14px;border-radius:999px;box-shadow:0 2px 0 var(--ink,#3a2a18)}.lkChip.sel{background:#ffd23f}
.lkSw{width:30px;height:30px;border-radius:50%;padding:0;box-shadow:0 2px 0 var(--ink,#3a2a18)}.lkSw.sel{outline:3px solid #4f9a3a;outline-offset:2px}
.lkNote{font-size:13px;opacity:.75;margin:4px 0 8px}@media (max-width:760px){#profWrap{flex-direction:column;align-items:center}#profLeft{position:static}}`;document.head.appendChild(st);
  const panel=$('#profile .panel'),h1=panel.querySelector('h1'),sub=panel.querySelector('.sub');
  sub.textContent='Tạo nhân vật của bạn rồi tạo phòng hoặc vào phòng bạn bè. Mũ và phụ kiện mua trong game (còn bản lưu thì giữ mãi).';
  const wrap=document.createElement('div');wrap.id='profWrap';const left=document.createElement('div');left.id='profLeft';const right=document.createElement('div');right.id='profRight';
  left.innerHTML='<canvas id="pvCan" width="300" height="380"></canvas><div class="lkNote">Kéo chuột để xoay nhân vật</div><button id="pvRand" class="lkChip">🎲 Ngẫu nhiên</button>';
  const kids=[...panel.children].filter(e=>e!==h1&&e!==sub);for(const k of kids)right.appendChild(k);wrap.append(left,right);panel.appendChild(wrap);
  const box=document.createElement('div');box.id='lookBox';const hairRow=$('#hairSw').closest('.row');hairRow.after(box);
}
function chipRow(label,names,cur,on){const r=document.createElement('div');r.className='lkRow';r.innerHTML='<label>'+label+'</label>';names.forEach((n,i)=>{const b=document.createElement('button');b.className='lkChip'+(i===cur?' sel':'');b.textContent=n;b.onclick=()=>on(i);r.appendChild(b)});return r}
function swRow(label,cols,cur,on){const r=document.createElement('div');r.className='lkRow';r.innerHTML='<label>'+label+'</label>';cols.forEach((c,i)=>{const b=document.createElement('button');b.className='lkSw'+(i===cur?' sel':'');b.style.background=c;b.onclick=()=>on(i);r.appendChild(b)});return r}
function gRow(label,key,cur,names){const sx=lkGet().sex,ids=LKG[key][sx];const r=document.createElement('div');r.className='lkRow';r.innerHTML='<label>'+label+'</label>';ids.forEach(id=>{const b=document.createElement('button');b.className='lkChip'+(id===cur?' sel':'');b.textContent=names[id];b.onclick=()=>lkSet(key==='mo'?'mo':key,id);r.appendChild(b)});return r}
function lkGender(v){const L3=lkGet();if(L3.sex===v)return;L3.sex=v;L3.hs=LKG.hs[v][0];L3.eye=LKG.eye[v][0];L3.mo=LKG.mo[v][0];L3.top=LKG.top[v][0];L3.pants=0;me.look=[L3.hs,L3.eye,L3.mo,L3.skin,L3.pants,L3.top,L3.sex].join('.');try{readMe()}catch(e){}ccBuild();buildLookUI()}
function lkFix(){const L3=lkGet(),sx=L3.sex;let ch=false;for(const k of['hs','eye','mo','top'])if(!LKG[k][sx].includes(L3[k])){L3[k]=LKG[k][sx][0];ch=true}if(ch)me.look=[L3.hs,L3.eye,L3.mo,L3.skin,L3.pants,L3.top,L3.sex].join('.')}
function buildLookUI(){const box=$('#lookBox');if(!box)return;lkFix();const L2=lkGet();box.innerHTML='';
  box.append(chipRow('Giới tính',['👦 Nam','👧 Nữ'],L2.sex,lkGender),gRow('Kiểu tóc','hs',L2.hs,LK_HSN),gRow('Mắt','eye',L2.eye,LK_EYEN),gRow('Miệng','mo',L2.mo,LK_MON),
    swRow('Màu da',LK_SKIN,L2.skin,v=>lkSet('skin',v)),gRow('Trang phục','top',L2.top,LK_TOPN),swRow(L2.sex?'Màu váy':'Màu quần',LK_PANTS,L2.pants,v=>lkSet('pants',v)))}
// hàng màu áo / màu tóc có sẵn: vẽ lại để có thêm màu tóc mới và cập nhật xem trước khi bấm
{const orig=buildPickers;window.__bp=orig}
function refreshPickers(){buildPickers();for(const b of document.querySelectorAll('#swatches .sw,#hairSw .sw')){const f=b.onclick;b.onclick=()=>{f&&f();try{readMe()}catch(e){}refreshPickers();ccBuild()}}}
refreshPickers();buildLookUI();
function ccInit(){if(PVW.r)return;const cv2=$('#pvCan');try{PVW.r=new THREE.WebGLRenderer({canvas:cv2,antialias:true,alpha:true});PVW.r.setPixelRatio(Math.min(devicePixelRatio||1,1.5));PVW.r.setSize(300,380,false);PVW.r.outputColorSpace=THREE.SRGBColorSpace}catch(e){PVW.r=null;return}
  PVW.sc=new THREE.Scene();PVW.sc.add(new THREE.HemisphereLight(0xffffff,0xb8d8a0,1.6));const dl=new THREE.DirectionalLight(0xfff4e0,1.6);dl.position.set(-2,4,-3);PVW.sc.add(dl);
  const gd=new THREE.Mesh(new THREE.CylinderGeometry(.9,.95,.08,32),M(0x8fcf6a,{roughness:1}));gd.position.y=-.04;PVW.sc.add(gd);
  PVW.cam=new THREE.PerspectiveCamera(30,300/380,.1,50);PVW.cam.position.set(0,1.05,-4.3);PVW.cam.lookAt(0,.82,0);
  cv2.addEventListener('pointerdown',e=>{PVW.drag=e.clientX;cv2.setPointerCapture(e.pointerId);cv2.style.cursor='grabbing'});cv2.addEventListener('pointerup',()=>{PVW.drag=null;cv2.style.cursor='grab'});
  cv2.addEventListener('pointermove',e=>{if(PVW.drag==null)return;PVW.rot+=(e.clientX-PVW.drag)*.012;PVW.drag=e.clientX});
  $('#pvRand').onclick=()=>{const r=n=>Math.random()*n|0;{const sx=r(2),pk=a=>a[r(a.length)];me.look=[pk(LKG.hs[sx]),pk(LKG.eye[sx]),pk(LKG.mo[sx]),r(LK_SKIN.length),r(LK_PANTS.length),pk(LKG.top[sx]),sx].join('.')}me.color=COLORS[r(COLORS.length)];me.hair=HAIRS[r(HAIRS.length)];try{readMe()}catch(e){}refreshPickers();buildLookUI();ccBuild()};
  ccBuild();ccLoop()}
function ccBuild(){if(!PVW.sc)return;if(PVW.obj)PVW.sc.remove(PVW.obj.g);const L2=lkGet();PVW.obj=buildChibi({color:me.color,look:me.look,hair:me.hair},'none_h,'+LK_TOP[L2.top]+',none_a');PVW.sc.add(PVW.obj.g)}
function ccLoop(){if(!PVW.r)return;if($('#profile').style.display==='none'){PVW.loop=false;return}PVW.loop=true;requestAnimationFrame(ccLoop);const key=me.color+'|'+me.hair+'|'+me.look;if(key!==PVW.key){PVW.key=key;ccBuild()}PVW.t+=.016;if(PVW.drag==null)PVW.rot+=.006;
  const o=PVW.obj;if(o){o.g.rotation.y=PVW.rot;const s=Math.sin(PVW.t*2);o.arms[0].rotation.z=-.12-s*.06;o.arms[1].rotation.z=.12+s*.06;o.head.rotation.z=Math.sin(PVW.t*1.3)*.06;o.pivot.position.y=Math.abs(Math.sin(PVW.t*2))*.02}
  PVW.r.render(PVW.sc,PVW.cam)}
// mở màn hình tạo nhân vật thì bật xem trước
new MutationObserver(()=>{if($('#profile').style.display!=='none'){ccInit();if(PVW.r&&!PVW.loop)ccLoop()}}).observe($('#profile'),{attributes:true,attributeFilter:['style']});
if($('#profile').style.display!=='none')ccInit();
/* ================== NHIỆM VỤ DÀI HƠI: hằng ngày · tuần · câu chuyện làng · thành tựu · cấp nông dân ==================
   Game không có "phá đảo": luôn có việc mới để làm. Mỗi người chơi có tiến độ riêng (lưu cùng bản lưu).
   - Hằng ngày: 3 việc mới mỗi sáng (đổi được 1 việc/ngày), làm hết được rương thưởng.
   - Thử thách tuần: 3 việc lớn, đổi mỗi 7 ngày.
   - Câu chuyện làng: chuỗi 30 chương có lời dẫn, xong thì sang "Mùa mới" khó hơn, cứ thế mãi.
   - Thành tựu: mỗi hoạt động có bậc sao không giới hạn (mốc tăng dần).
   - Cấp nông dân: mọi phần thưởng cho kinh nghiệm, lên cấp có quà và danh hiệu mới. */
var QACT=null;
const QN={harvest:['Thu hoạch nông sản','🌾',10],plant:['Gieo hạt','🌱',10],till:['Cuốc đất','⛏️',10],water:['Tưới cây','💧',20],fish:['Câu cá','🎣',3],egg:['Nhặt trứng','🥚',5],milk:['Vắt sữa bò','🥛',3],
  wool:['Xén lông cừu','🐑',3],feed:['Cho vật nuôi ăn','🌽',5],deliver:['Bán ở sạp thu mua','🧺',3],hdeliv:['Giao hàng tận nhà','📦',2],earn:['Kiếm xu','🪙',100],special:['Đơn hàng đặc biệt','⭐',1],
  bug:['Bắt sâu bọ, côn trùng','🐛',5],spray:['Phun thuốc trừ sâu','🧴',3],prune:['Tỉa cây','✂️',3],shake:['Rung cây hái quả','🍎',5],ride:['Chơi trò khu vui chơi','🎢',2],game:['Quầy trò chơi có thưởng','🎯',2],
  clean:['Dọn vệ sinh cho thú cưng','🧻',2],spa:['Spa thú cưng','🛁',1],sellx:['Bán hàng ở chợ','🏪',3],trade:['Đổi hàng','🔄',2],fill:['Múc nước giếng','🪣',5],golden:['Nông sản vàng','✨',1],
  days:['Ngày làm nông','📅',3],cos:['Sắm đồ, phụ kiện','🎀',1],sellfish:['Bán cá','🐟',3],pigeon:['Thư bồ câu','🕊️',1],bouquet:['Tặng hoa','💐',1]};
const QDAILY=[['harvest',8],['plant',8],['water',12],['till',6],['deliver',2],['earn',60],['fill',3],['feed',2],['fish',2],['egg',2],['bug',3],['shake',2],['sellx',2],['hdeliv',1],['ride',1],['milk',1],['wool',1],['game',1],['clean',1],['spray',2],['prune',1],['sellfish',1]];
const QBASIC=['harvest','plant','water','till','deliver','earn','fill'];
const QSTORY=[
 ['Ngày đầu ra đồng','Ông Bảy dặn: "Đất tốt phải chăm. Cuốc lên vài luống đi con!"','till',6],
 ['Gieo hy vọng','Hạt giống nhỏ xíu, nhưng mùa vàng bắt đầu từ đây.','plant',6],
 ['Nước mát cho cây','Trưa nắng, mấy luống rau khát nước rồi.','water',10],
 ['Mùa đầu tiên','Rau đã lớn! Thu hoạch thôi nào.','harvest',8],
 ['Phiên chợ đầu','Cô Ba ở sạp thu mua đang chờ hàng tươi.','deliver',2],
 ['Có vốn làm ăn','Gom góp chút vốn để mở rộng trang trại.','earn',60],
 ['Trứng gà buổi sáng','Bầy gà đẻ rồi, ra chuồng nhặt trứng nhé.','egg',3],
 ['Bạn của bầy gà','Vật nuôi no bụng thì mới khỏe.','feed',3],
 ['Giếng làng trong veo','Múc nước giếng mát lạnh để tưới cây.','fill',5],
 ['Buổi chiều câu cá','Ra ao ngồi thả câu, nghe gió thổi.','fish',3],
 ['Bảo vệ mùa màng','Sâu bọ kéo tới! Bắt chúng trước khi phá rau.','bug',3],
 ['Vườn cây trĩu quả','Cây ăn trái đã chín, rung nhẹ là rụng.','shake',4],
 ['Đơn hàng phố thị','Người trên phố muốn nông sản tươi giao tận nhà.','hdeliv',2],
 ['Đi chợ phiên','Ra Chợ Làng bán hàng, trò chuyện với bà con.','sellx',3],
 ['Một ngày xả hơi','Làm việc chăm rồi, đi khu vui chơi một chuyến!','ride',2],
 ['Bàn tay vàng','Cả làng khen bạn trồng rau khéo.','harvest',30],
 ['Chủ vườn chăm chỉ','Tưới đều mỗi ngày, cây xanh mơn mởn.','water',50],
 ['Thương lái tin cậy','Cô Ba muốn nhập hàng của bạn thường xuyên.','deliver',10],
 ['Đơn hàng đặc biệt','Có khách sộp đặt hàng gấp, đừng để lỡ!','special',1],
 ['Ngư dân của làng','Cá ở ao nhiều lắm, câu thêm đi.','fish',12],
 ['Áo len cho mùa lạnh','Lông cừu dày rồi, xén về đan áo.','wool',3],
 ['Sữa tươi mỗi sáng','Bò sữa đang chờ bạn đó.','milk',3],
 ['Người bạn bốn chân','Có thú cưng thì phải biết dọn dẹp cho bé.','clean',2],
 ['Ánh vàng trên ruộng','Nghe nói thỉnh thoảng có nông sản vàng óng…','golden',1],
 ['Tay buôn có tiếng','Làm ăn phát đạt, tiếng lành đồn xa.','earn',500],
 ['Bưu tá phố thị','Cả phố đều biết tên bạn rồi.','hdeliv',10],
 ['Người làng quen mặt','Ngày nào cũng thấy bạn ra đồng.','days',10],
 ['Vua thu hoạch','Kho lúc nào cũng đầy ắp.','harvest',200],
 ['Thợ săn côn trùng','Không con sâu nào thoát khỏi tay bạn.','bug',25],
 ['Đại điền chủ','Trang trại của bạn là niềm tự hào của cả làng!','earn',3000]];
const QTITLE=['Nông dân tập sự','Nông dân chăm chỉ','Nhà nông khéo tay','Lão nông tri điền','Chủ trang trại','Đại điền chủ','Huyền thoại đồng quê'];
function qTitle(lv){const i=Math.floor((lv-1)/5);return i<QTITLE.length?QTITLE[i]:'Huyền thoại đồng quê ★'+(i-QTITLE.length+2)}
function qNeedXP(lv){return 100+50*(lv-1)}
function qTierTarget(k,t){return Math.ceil(QN[k][2]*Math.pow(2.2,t))}
/* ---------------- phía chủ phòng ---------------- */
function qInit(p){if(!p.q||typeof p.q!=='object')p.q={};const q=p.q;q.xp=q.xp||0;q.lv=q.lv||1;q.st=q.st||{};q.d=q.d||{day:-1,l:[],bonus:0,rr:-1};q.w=q.w||{wk:-1,l:[]};q.s=q.s||{i:0,ch:0,base:0};q.t=q.t||{};return q}
function qVal(q,k){return q.st[k]||0}
function qMkTask(q,k,base,mul){const lvM=1+(q.lv-1)*.06;const need=Math.max(1,Math.round(base*mul*lvM)),r=need/(base*mul)*Math.pow(mul,.8);return{k,need,base:qVal(q,k),xp:Math.round(35*r),c:Math.round(15*r),cl:0}}
function qPick(q,n,mul,avoid){const ok=QDAILY.filter(([k])=>(QBASIC.includes(k)||qVal(q,k)>0)&&!avoid.includes(k));const out=[];const pool=ok.slice();while(out.length<n&&pool.length){const i=Math.floor(Math.random()*pool.length);const [k,b]=pool.splice(i,1)[0];out.push(qMkTask(q,k,b,mul))}return out}
function qEnsure(p){const q=qInit(p);const day=G.day||1,wk=Math.floor((day-1)/7);
  if(q.d.day!==day){q.d={day,l:qPick(q,3,1,[]),bonus:0,rr:q.d.rr===day?day:-1}}
  if(q.w.wk!==wk){q.w={wk,l:qPick(q,3,5,[])}}
  if(q.s.base===undefined)q.s.base=qVal(q,QSTORY[q.s.i%QSTORY.length][2]);return q}
const QDIRTY=new Set(),QSENT=new Set();
function qAdd(p,k,n){if(!p||!QN[k])return;const q=qEnsure(p);const before=qDone(q);q.st[k]=(q.st[k]||0)+(n||1);QDIRTY.add(p.id);const after=qDone(q);if(after>before)sendTo(p.id,{t:'ev',k:'qdone'})}
function qDone(q){let n=0;for(const t of q.d.l)if(!t.cl&&qVal(q,t.k)-t.base>=t.need)n++;for(const t of q.w.l)if(!t.cl&&qVal(q,t.k)-t.base>=t.need)n++;const S=qStoryStep(q);if(qVal(q,S.k)-q.s.base>=S.need)n++;
  for(const k in QN){const t=q.t[k]||0;if(qVal(q,k)>=qTierTarget(k,t))n++}if(!q.d.bonus&&q.d.l.length&&q.d.l.every(t=>t.cl))n++;return n}
function qStoryStep(q){const S=QSTORY[q.s.i%QSTORY.length],ch=q.s.ch||0;return{n:S[0],d:S[1],k:S[2],need:Math.ceil(S[3]*(1+ch*.6)),i:q.s.i}}
function qReward(p,xp,c,why){const q=p.q;G.coins+=c;q.xp+=xp;let up=0;while(q.xp>=qNeedXP(q.lv)){q.xp-=qNeedXP(q.lv);q.lv++;up++;const bonus=Math.min(150,10*q.lv);G.coins+=bonus;if(q.lv%5===0){p.fert=(p.fert||0)+3}
    bcast({t:'ev',k:'qlv',id:p.id,lv:q.lv,c:bonus,title:qTitle(q.lv),fert:q.lv%5===0})}
  sendTo(p.id,{t:'ev',k:'qrew',xp,c,why});QDIRTY.add(p.id)}
function qClaim(p,o){const q=qEnsure(p),kind=String(o.kind),i=o.i|0;
  if(kind==='d'||kind==='w'){const L2=(kind==='d'?q.d:q.w).l,t=L2[i];if(!t||t.cl||qVal(q,t.k)-t.base<t.need)return;t.cl=1;qReward(p,t.xp,t.c,(kind==='d'?'Việc hằng ngày: ':'Thử thách tuần: ')+QN[t.k][0])}
  else if(kind==='db'){if(q.d.bonus||!q.d.l.length||!q.d.l.every(t=>t.cl))return;q.d.bonus=1;qReward(p,60+q.lv*4,30+q.lv*3,'Rương hằng ngày')}
  else if(kind==='s'){const S=qStoryStep(q);if(qVal(q,S.k)-q.s.base<S.need)return;const ch=q.s.ch||0;q.s.i++;if(q.s.i%QSTORY.length===0)q.s.ch=ch+1;const N=qStoryStep(q);q.s.base=qVal(q,N.k);qReward(p,Math.round((50+S.i%QSTORY.length*8)*(1+ch*.5)),Math.round((20+S.i%QSTORY.length*4)*(1+ch*.5)),'Câu chuyện: '+S.n)}
  else if(kind==='sk'){const N0=qStoryStep(q);q.s.i++;if(q.s.i%QSTORY.length===0)q.s.ch=(q.s.ch||0)+1;q.s.base=qVal(q,qStoryStep(q).k);QDIRTY.add(p.id)}
  else if(kind==='t'){const k=String(o.k);if(!QN[k])return;const t=q.t[k]||0;if(qVal(q,k)<qTierTarget(k,t))return;q.t[k]=t+1;qReward(p,20*(t+1),10*(t+1),'Thành tựu '+QN[k][0]+' ★'+(t+1))}}
function qReroll(p,i){const q=qEnsure(p);if(q.d.rr===q.d.day)return;const t=q.d.l[i|0];if(!t||t.cl)return;const nt=qPick(q,1,1,q.d.l.map(x=>x.k))[0];if(!nt)return;q.d.l[i|0]=nt;q.d.rr=q.d.day;QDIRTY.add(p.id)}
function qOnEv(o){if(!isHost||!o||o.t!=='ev'||G.stage!==1)return;const id=o.id||QACT,p=id&&G.P[id];
  switch(o.k){
    case'harvest':qAdd(p,'harvest',o.n||1);break;case'golden':qAdd(p,'golden');qAdd(p,'harvest');break;case'plant':qAdd(p,'plant');break;case'till':qAdd(p,'till');break;case'water':qAdd(p,'water');break;
    case'fish':qAdd(p,'fish');break;case'egg':qAdd(p,'egg');break;case'milk':qAdd(p,'milk');break;case'shear':qAdd(p,'wool');break;case'feed':qAdd(p,'feed');break;case'fill':qAdd(p,'fill');break;
    case'deliver':qAdd(p,'deliver');qAdd(p,'earn',o.coins||0);break;case'hdeliv':qAdd(p,'hdeliv');qAdd(p,'earn',(o.c||0)+(o.tip||0));break;case'sellx':qAdd(p,'sellx');qAdd(p,'earn',o.c||0);break;
    case'sellfish':qAdd(p,'sellfish');qAdd(p,'earn',o.c||0);break;case'spdone':qAdd(p,'special');break;case'bug':case'catchpest':qAdd(p,'bug');break;case'spray':qAdd(p,'spray');break;case'prune':qAdd(p,'prune');break;
    case'shake':qAdd(p,'shake');break;case'rideok':qAdd(p,'ride');break;case'gameres':case'toss':qAdd(p,'game');break;case'trade':qAdd(p,'trade');break;case'pigeon':qAdd(p,'pigeon');break;case'bouquet':qAdd(p,'bouquet');break;
    case'pet':if(o.a==='clean')qAdd(p,'clean');if(o.a==='spa')qAdd(p,'spa');break;case'buy':if(o.cat==='cos')qAdd(p,'cos');break;
    case'morning':for(const q of Object.values(G.P)){qAdd(q,'days');qEnsure(q);QDIRTY.add(q.id)}break}}
{const _bc=bcast;bcast=function(o){try{qOnEv(o)}catch(e){}return _bc(o)}}
let qFlushT=0;
function updQuestHost(dt){if(!isHost||G.stage!==1)return;qFlushT-=dt;if(qFlushT>0)return;qFlushT=.5;
  for(const id in G.P){const p=G.P[id];if(!p.q||!p.q.d||p.q.d.day!==G.day||!QSENT.has(id)){qEnsure(p);QDIRTY.add(id);QSENT.add(id)}}
  for(const id in G.P){const p=G.P[id];if(!p.q)continue;const js=JSON.stringify(p.q);if(QLAST[id]!==js){QLAST[id]=js;sendTo(id,{t:'qs',q:JSON.parse(js)})}}QDIRTY.clear()}
const QLAST={};
/* ---------------- phía người chơi: bảng Nhiệm vụ (phím L) ---------------- */
let MYQ=null,qTab='d',qPage=0;
function gotQ(q){const prev=MYQ;MYQ=q;if(prev&&q.lv>prev.lv){}qHud();if(QOV.style.display==='flex')qRender()}
const QOV=document.createElement('div');QOV.id='questOv';QOV.className='ov';QOV.style.display='none';document.body.appendChild(QOV);
{const st=document.createElement('style');st.textContent=`#questOv .qPanel{width:min(940px,94vw);background:#fff8e8;border:3px solid #3a2a18;border-radius:20px;padding:16px 20px;box-shadow:0 12px 40px rgba(0,0,0,.4);font-family:"Baloo 2",Arial,sans-serif}
#questOv .qHead{display:flex;align-items:center;gap:14px}#questOv .qLv{font-size:30px;font-weight:800;background:#ffd23f;border:3px solid #3a2a18;border-radius:16px;padding:2px 12px}#questOv .qXp{flex:1}#questOv .qBar{height:14px;background:#eee;border-radius:9px;overflow:hidden;border:2px solid #3a2a18}#questOv .qBar i{display:block;height:100%;background:linear-gradient(90deg,#9be07a,#4f9a3a)}
#questOv .qTabs{display:flex;gap:8px;margin:12px 0 10px;flex-wrap:wrap}#questOv .qTabs button{padding:5px 14px;border-radius:999px;font-weight:800;position:relative}#questOv .qTabs button.sel{background:#ffd23f}#questOv .qTabs b{position:absolute;top:-6px;right:-6px;background:#e2553d;color:#fff;border-radius:99px;font-size:11px;padding:0 6px}
#questOv .qList{display:grid;gap:10px}#questOv .qItem{display:flex;align-items:center;gap:12px;background:#fff;border:2px solid #3a2a18;border-radius:14px;padding:8px 12px}#questOv .qItem.done{background:#eaf8df}#questOv .qItem.cl{opacity:.55}
#questOv .qIco{font-size:30px;width:40px;text-align:center}#questOv .qTxt{flex:1;min-width:0}#questOv .qTxt small{opacity:.75}#questOv .qPg{height:9px;background:#eee;border-radius:6px;overflow:hidden;margin-top:4px}#questOv .qPg i{display:block;height:100%;background:#4f9a3a}
#questOv .qRew{font-size:13px;font-weight:700;text-align:right;white-space:nowrap}#questOv .qBtn2{padding:5px 12px;border-radius:999px;font-weight:800;background:#9be07a}#questOv .qBtn2[disabled]{background:#eee;opacity:.6}
#questOv .qGrid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}#questOv .qA{background:#fff;border:2px solid #3a2a18;border-radius:12px;padding:6px 8px;font-size:13px}#questOv .qA.done{background:#fff1c4}#questOv .qA b{font-size:14px}
#questOv .qFoot{display:flex;justify-content:space-between;align-items:center;margin-top:12px;gap:10px}#questOv .qStory{background:#fff;border:2px solid #3a2a18;border-radius:16px;padding:14px 16px}#questOv .qStory h3{margin:0 0 4px}
#mBtn{pointer-events:auto;align-self:flex-end;display:flex;align-items:center;gap:6px;padding:7px 14px;border-radius:999px;font-weight:800;font-size:15px;background:rgba(255,251,240,.92);border:2px solid #3a2a18;margin-bottom:6px;position:relative}#mBtn kbd{font-size:11px;background:#fff;border:1px solid #bbb;border-radius:5px;padding:0 5px}
#mBtn .mb{position:absolute;top:-7px;right:-7px;background:#e2553d;color:#fff;border-radius:99px;font-size:12px;padding:0 6px;display:none}#mBtn.new{animation:qPulse 1s ease-in-out infinite}`;document.head.appendChild(st)}
const mBtn=document.createElement('button');mBtn.id='mBtn';mBtn.innerHTML='📜 Nhiệm vụ <kbd>L</kbd><span class="mb"></span>';qCol.insertBefore(mBtn,qCol.firstChild);mBtn.onclick=()=>openQuest();
function qVal2(k){return MYQ&&MYQ.st[k]||0}
function qCounts(){const q=MYQ;if(!q)return{d:0,w:0,s:0,t:0,all:0};const dn=t=>!t.cl&&qVal2(t.k)-t.base>=t.need;let d=q.d.l.filter(dn).length+(!q.d.bonus&&q.d.l.length&&q.d.l.every(t=>t.cl)?1:0),w=q.w.l.filter(dn).length;
  const S=qStoryStep(q),s=qVal2(S.k)-q.s.base>=S.need?1:0;let t=0;for(const k in QN)if(qVal2(k)>=qTierTarget(k,q.t[k]||0))t++;return{d,w,s,t,all:d+w+s+t}}
function qHud(){const c=qCounts(),b=mBtn.querySelector('.mb');b.style.display=c.all?'':'none';b.textContent=c.all;mBtn.classList.toggle('new',c.all>0)}
function openQuest(){if(!MYQ){toast('Nhiệm vụ đang tải, chờ chút nhé…',1400);return}try{document.exitPointerLock()}catch(e){}QOV.style.display='flex';qRender()}
function closeQuest(){QOV.style.display='none';lockMouse()}
function qTaskItem(t,kind,i,reroll){const v=Math.min(t.need,qVal2(t.k)-t.base),dn=v>=t.need,N=QN[t.k];
  return '<div class="qItem'+(t.cl?' cl':dn?' done':'')+'"><div class="qIco">'+N[1]+'</div><div class="qTxt"><b>'+N[0]+' '+t.need+(t.k==='earn'?' xu':' lần')+'</b><br><small>'+v+' / '+t.need+'</small><div class="qPg"><i style="width:'+Math.round(v/t.need*100)+'%"></i></div></div>'+
    '<div class="qRew">+'+t.xp+' KN<br>+'+t.c+' xu</div>'+(t.cl?'<i>Đã nhận ✓</i>':dn?'<button class="qBtn2" data-k="'+kind+'" data-i="'+i+'">Nhận</button>':reroll?'<button class="qBtn2" style="background:#fff" data-rr="'+i+'" title="Đổi việc khác (1 lần/ngày)">🔄</button>':'')+'</div>'}
function qRender(){const q=MYQ,c=qCounts(),need=qNeedXP(q.lv),tab=(k,n)=>'<button data-tab="'+k+'" class="'+(qTab===k?'sel':'')+'">'+n+(c[k]?'<b>'+c[k]+'</b>':'')+'</button>';let body='';
  if(qTab==='d'){const all=q.d.l.length&&q.d.l.every(t=>t.cl);body='<div class="qList">'+q.d.l.map((t,i)=>qTaskItem(t,'d',i,q.d.rr!==q.d.day)).join('')+
      '<div class="qItem'+(q.d.bonus?' cl':all?' done':'')+'"><div class="qIco">🎁</div><div class="qTxt"><b>Rương hằng ngày</b><br><small>Làm xong cả 3 việc hôm nay để mở</small></div><div class="qRew">+'+(60+q.lv*4)+' KN<br>+'+(30+q.lv*3)+' xu</div>'+(q.d.bonus?'<i>Đã nhận ✓</i>':all?'<button class="qBtn2" data-k="db" data-i="0">Mở rương</button>':'')+'</div></div><div class="qFoot"><small>Việc mới mỗi sáng (Ngày '+q.d.day+'). Bấm 🔄 để đổi 1 việc mỗi ngày.</small></div>'}
  if(qTab==='w')body='<div class="qList">'+q.w.l.map((t,i)=>qTaskItem(t,'w',i,false)).join('')+'</div><div class="qFoot"><small>Thử thách đổi mỗi 7 ngày (tuần '+(q.w.wk+1)+'). Phần thưởng lớn!</small></div>';
  if(qTab==='s'){const S=qStoryStep(q),v=Math.min(S.need,qVal2(S.k)-q.s.base),dn=v>=S.need,ch=q.s.ch||0,idx=S.i%QSTORY.length,N=QN[S.k];
    body='<div class="qStory"><small>'+(ch?'Mùa '+(ch+1)+' · ':'')+'Chương '+(idx+1)+' / '+QSTORY.length+'</small><h3>'+N[1]+' '+S.n+'</h3><div style="font-style:italic;margin-bottom:8px">'+S.d+'</div><b>'+N[0]+' '+S.need+(S.k==='earn'?' xu':' lần')+'</b> · '+v+' / '+S.need+
      '<div class="qPg" style="height:12px"><i style="width:'+Math.round(v/S.need*100)+'%"></i></div><div class="qFoot"><span>Thưởng: +'+Math.round((50+idx*8)*(1+ch*.5))+' KN, +'+Math.round((20+idx*4)*(1+ch*.5))+' xu</span>'+
      (dn?'<button class="qBtn2" data-k="s" data-i="0">Hoàn thành chương</button>':'<button class="qBtn2" style="background:#fff" data-k="sk" data-i="0" title="Bỏ qua chương này (không nhận thưởng)">Bỏ qua ›</button>')+'</div></div>'+
      '<div class="qFoot"><small>Xong 30 chương sẽ sang mùa mới, khó hơn và thưởng nhiều hơn. Câu chuyện không bao giờ kết thúc!</small></div>'}
  if(qTab==='t'){const keys=Object.keys(QN).sort((a,b)=>{const da=qVal2(a)>=qTierTarget(a,q.t[a]||0)?0:1,db=qVal2(b)>=qTierTarget(b,q.t[b]||0)?0:1;return da-db}),per=12,pages=Math.ceil(keys.length/per);qPage=Math.min(qPage,pages-1);
    body='<div class="qGrid">'+keys.slice(qPage*per,qPage*per+per).map(k=>{const t=q.t[k]||0,tg=qTierTarget(k,t),v=qVal2(k),dn=v>=tg,N=QN[k];return '<div class="qA'+(dn?' done':'')+'"><b>'+N[1]+' '+N[0]+'</b><br>'+'★'.repeat(Math.min(t,5))+(t>5?' ×'+t:'')+(t?'':'<span style="opacity:.5">chưa có sao</span>')+'<br><small>'+Math.min(v,tg)+' / '+tg+'</small><div class="qPg"><i style="width:'+Math.round(Math.min(1,v/tg)*100)+'%"></i></div>'+(dn?'<button class="qBtn2" style="margin-top:4px" data-k="t" data-a="'+k+'">Nhận ★'+(t+1)+'</button>':'')+'</div>'}).join('')+'</div>'+
      '<div class="qFoot"><small>Mỗi hoạt động có bậc sao không giới hạn. Mốc sau cao hơn mốc trước.</small><span>'+(pages>1?'<button data-pg="-1">‹</button> '+(qPage+1)+'/'+pages+' <button data-pg="1">›</button>':'')+'</span></div>'}
  QOV.innerHTML='<div class="qPanel"><div class="qHead"><div class="qLv">Cấp '+q.lv+'</div><div class="qXp"><b>'+qTitle(q.lv)+'</b> · '+q.xp+' / '+need+' KN<div class="qBar"><i style="width:'+Math.round(q.xp/need*100)+'%"></i></div></div><button id="qClose">Đóng ✕</button></div>'+
    '<div class="qTabs">'+tab('d','☀️ Hằng ngày')+tab('w','📅 Thử thách tuần')+tab('s','📖 Câu chuyện làng')+tab('t','🏆 Thành tựu')+'</div>'+body+'</div>';
  QOV.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{qTab=b.dataset.tab;qPage=0;qRender()});$('#qClose').onclick=closeQuest;
  QOV.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{sendHost({t:'qclaim',kind:b.dataset.k,i:+b.dataset.i||0,k:b.dataset.a});tone(880,.1,'triangle',.05,1320)});
  QOV.querySelectorAll('[data-rr]').forEach(b=>b.onclick=()=>sendHost({t:'qreroll',i:+b.dataset.rr}));QOV.querySelectorAll('[data-pg]').forEach(b=>b.onclick=()=>{qPage=Math.max(0,qPage+(+b.dataset.pg));qRender()});fitAll()}
function qEvC(e){if(e.k==='qdone'){toast('✅ Có nhiệm vụ đã xong! Nhấn L để nhận thưởng.',2200);tone(1046,.12,'triangle',.05,1568)}
  if(e.k==='qrew'){toast('🎁 '+e.why+': +'+e.xp+' KN, +'+e.c+' xu',2200)}
  if(e.k==='qlv'){if(e.id===myId){toast('🎉 Lên cấp '+e.lv+'! Danh hiệu: '+e.title+' · thưởng '+e.c+' xu'+(e.fert?' + 3 phân bón':''),3600);burst(L.x,L.z,0xffd23f,24,1.2);tone(784,.15,'triangle',.06,1568)}else{const m=meta[e.id]||{};addLog(m.name||'Ai đó',m.color||'#fff','lên cấp '+e.lv+' · '+e.title+' 🎉')}}}
addEventListener('keydown',e=>{if(e.code!=='KeyL'||!V||V.s<1)return;const t=e.target&&e.target.tagName;if(t==='INPUT'||t==='TEXTAREA')return;if(QOV.style.display==='flex')closeQuest();else if($('#shopOv').style.display==='none')openQuest()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&QOV.style.display==='flex'){e.preventDefault();e.stopImmediatePropagation();closeQuest()}},true);
/* ================== KHÔNG CÓ THANH CUỘN: bảng nào to quá thì tự thu nhỏ cho vừa màn hình ================== */
{const st=document.createElement('style');st.textContent=`*{scrollbar-width:none!important}*::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}html,body{overflow:hidden}.ov{overflow:hidden!important}
#profile .panel{max-height:none!important;overflow:visible!important}`;document.head.appendChild(st)}
const FITSEL=['#profile .panel','#lobby .lobbyBox','#setOv .panel','#helpOv .panel','#questOv .qPanel','#pauseOv .panel','#endOv .panel','#shopOv .panel','#shopOv .shopBox'];
function fitEl(el){if(!el||!el.offsetParent&&el.style.display!=='block')return;el.style.transform='';el.style.transformOrigin='center center';const w=el.offsetWidth,h=el.scrollHeight;if(!w||!h)return;const s=Math.min(1,innerWidth*.96/w,innerHeight*.95/h);if(s<.999){el.style.transform='scale('+s.toFixed(3)+')'}}
function fitAll(){for(const sel of FITSEL)for(const el of document.querySelectorAll(sel))fitEl(el)}
addEventListener('resize',fitAll);setInterval(fitAll,700);setTimeout(fitAll,300);
window.__Q={qAdd:(id,k,n)=>qAdd(G.P[id],k,n),G:()=>G,my:()=>MYQ,QOV};
/* ================== NGỒI SAU XE (xe đạp, xe máy chở 2) + CHỤP ẢNH (phím I) ================== */
const PAS={d:null,warn:0};
// thêm yên sau cho xe đạp và xe máy
for(const v of[1,2]){const f=VEHMODEL[v];VEHMODEL[v]=()=>{const g=f();const u=g.userData,y=(u.seat||.85)-.06;const cush=new THREE.Mesh(new THREE.BoxGeometry(.28,.07,.34),M(v===1?0x6b4a2f:0x2a2a2a,{roughness:.7}));cush.position.set(0,y,.4);g.add(cush);
  const rk=new THREE.Mesh(new THREE.BoxGeometry(.3,.03,.38),M(0x9aa3ad,{metalness:.6,roughness:.3}));rk.position.set(0,y-.06,.4);g.add(rk);return g}}
function passOf(pid){const p=(V&&V.P||[]).find(q=>q[0]===pid);return p?p[31]||'':''}
function riderFree(did){return !(V&&V.P||[]).some(q=>q[31]===did)}
function nearDriver(){if(myVeh||PAS.d||myDance)return null;let best=null,bd=2.4;for(const p of (V&&V.P)||[]){if(p[0]===myId)continue;const v=p[23]|0;if(v!==1&&v!==2)continue;if(!riderFree(p[0]))continue;const a=AV[p[0]];if(!a)continue;const d=dist(L.x,L.z,a.g.position.x,a.g.position.z);if(d<bd){bd=d;best=p}}return best}
function pasE(){const p=nearDriver();if(!p)return false;sendHost({t:'pass',d:p[0]});return true}
function pasLook(){const p=nearDriver();if(!p)return null;const nm=(meta[p[0]]||{}).name||'bạn';return{t:'E: Ngồi sau '+VEH[p[23]].n.toLowerCase()+' của '+nm+' 🚲'}}
function pasLeave(msg){if(!PAS.d)return;PAS.d=null;sendHost({t:'pass',d:0});if(myDance===12)myDance=0;L.y=0;if(danceFP){danceFP=false;SET.view='fp'}if(msg)toast(msg,1600)}
function updPass(dt){
  if(!PAS.d)return;const p=(V&&V.P||[]).find(q=>q[0]===PAS.d),a=AV[PAS.d];
  if(!p||!a||!(p[23]===1||p[23]===2)){pasLeave('Người lái đã xuống xe.');return}
  if(myDance!==12){pasLeave('Đã xuống xe.');return}
  const yaw=p[3]||0,gp=a.g.position;L.x=gp.x+Math.sin(yaw)*.5;L.z=gp.z+Math.cos(yaw)*.5;L.yaw=yaw;L.y=p[23]===2?.42:.34;L.vy=0}
function pasEv(e){
  if(e.k==='pass'){const nm=(meta[e.id]||{}).name||'Ai đó',dn=(meta[e.d]||{}).name||'bạn';
    if(e.id===myId&&e.d){PAS.d=e.d;if(myDance)stopDance();myDance=12;if(SET.view==='fp'){danceFP=true;SET.view='tp';CAM.pitch=.3}toast('🚲 Đã ngồi sau xe của '+dn+'! Đi lại (WASD) để xuống xe.',2400)}
    else if(e.d===myId&&e.id!==myId)toast('🚲 '+nm+' đã ngồi sau xe của bạn. Chở bạn đi chơi nào!',2400)
    else if(e.id===myId&&!e.d)PAS.d=null}}
/* ---------------- chụp ảnh ---------------- */
const PHOTOS=[];
const PHOV=document.createElement('div');PHOV.id='photoOv';PHOV.className='ov';PHOV.style.display='none';document.body.appendChild(PHOV);
const FLASH=document.createElement('div');FLASH.style.cssText='position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:40;transition:opacity .35s';document.body.appendChild(FLASH);
{const st=document.createElement('style');st.textContent=`#photoOv .phBox{background:#fff8e8;border:3px solid #3a2a18;border-radius:20px;padding:14px 16px;width:min(980px,94vw);text-align:center;font-family:"Baloo 2",Arial,sans-serif}
#photoOv .phImg{width:100%;border-radius:12px;border:6px solid #fff;box-shadow:0 6px 20px rgba(0,0,0,.3);display:block}#photoOv .phRow{display:flex;gap:10px;justify-content:center;margin-top:10px;flex-wrap:wrap}
#photoOv .phThumbs{display:flex;gap:6px;justify-content:center;margin-top:8px}#photoOv .phThumbs img{width:72px;height:44px;object-fit:cover;border-radius:6px;border:2px solid #3a2a18;cursor:pointer;opacity:.7}#photoOv .phThumbs img.sel{opacity:1;outline:3px solid #ffd23f}
#camBtn{pointer-events:auto;align-self:flex-end;margin-bottom:6px;padding:8px 12px;border-radius:999px;font-weight:800;font-size:15px;background:rgba(255,251,240,.92);border:2px solid #3a2a18;display:none}#camBtn kbd{font-size:13px;font-weight:800;background:#fff;border:1px solid #bbb;border-radius:5px;padding:0 5px}`;document.head.appendChild(st)}
const camBtn=document.createElement('button');camBtn.id='camBtn';camBtn.innerHTML='📷 Chụp ảnh <kbd>I</kbd>';qCol.insertBefore(camBtn,qCol.firstChild);camBtn.onclick=e=>{e.stopPropagation();takePhoto()};
camBtn.style.display='flex';camBtn.style.alignItems='center';camBtn.style.gap='6px';
function photoName(){const d=new Date(),z=n=>String(n).padStart(2,'0');return 'Trang Trai Ban Than '+d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())+' '+z(d.getHours())+'-'+z(d.getMinutes())+'-'+z(d.getSeconds())+'.png'}
function takePhoto(){
  if(!V||V.s<1)return;let url;
  try{renderer.render(scene,camera);const src=renderer.domElement,W=src.width,H=src.height,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(src,0,0);
    // khung chữ nhỏ góc dưới: tên game, ngày giờ trong game, người chụp
    const s=Math.max(1,H/720);x.font='800 '+Math.round(22*s)+'px "Baloo 2",Arial';const hr=V.hr||8,hh=Math.floor(hr),mm=Math.floor((hr-hh)*60);
    const t1='🌻 Trang Trại Bạn Thân',t2='Ngày '+(V.day||1)+' · '+String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')+' · '+((meta[myId]||{}).name||'');
    const w=Math.max(x.measureText(t1).width,(x.font='600 '+Math.round(17*s)+'px "Baloo 2",Arial',x.measureText(t2).width))+28*s;x.fillStyle='rgba(255,248,232,.85)';const bx=W-w-16*s,by=H-70*s;x.beginPath();x.roundRect?x.roundRect(bx,by,w,56*s,12*s):x.rect(bx,by,w,56*s);x.fill();
    x.fillStyle='#3a2a18';x.font='800 '+Math.round(20*s)+'px "Baloo 2",Arial';x.fillText(t1,bx+14*s,by+24*s);x.font='600 '+Math.round(15*s)+'px "Baloo 2",Arial';x.fillText(t2,bx+14*s,by+46*s);url=c.toDataURL('image/png')}
  catch(e){toast('Không chụp được ảnh trên máy này.',1800);return}
  finishPhoto(url)}
function finishPhoto(url){
  if(!url||url.length<2000){toast('Không chụp được ảnh, thử lại nhé.',1600);return}
  FLASH.style.transition='none';FLASH.style.opacity='.9';requestAnimationFrame(()=>{FLASH.style.transition='opacity .45s';FLASH.style.opacity='0'});noise(.08,.12,4000);tone(1800,.04,'square',.03,1200);
  PHOTOS.unshift({url,name:photoName()});if(PHOTOS.length>8)PHOTOS.pop();showPhoto(0)}
function showPhoto(i){try{document.exitPointerLock()}catch(e){}const P=PHOTOS[i];if(!P)return;PHOV.style.display='flex';
  PHOV.innerHTML='<div class="phBox"><b style="font-size:20px">📸 Khoảnh khắc đáng nhớ</b><img class="phImg" src="'+P.url+'"><div class="phThumbs">'+PHOTOS.map((q,k)=>'<img src="'+q.url+'" data-i="'+k+'" class="'+(k===i?'sel':'')+'">').join('')+'</div>'+
    '<div class="phRow"><button id="phSave" class="big" style="background:#9be07a">💾 Lưu về máy</button><button id="phAgain" class="big">📷 Chụp tiếp</button><button id="phClose" class="big">Đóng</button></div><small style="opacity:.7">Ảnh lưu vào thư mục Tải xuống (Downloads) của máy. Ảnh trong phiên chơi này giữ tối đa 8 tấm.</small></div>';
  PHOV.querySelectorAll('.phThumbs img').forEach(m=>m.onclick=()=>showPhoto(+m.dataset.i));
  $('#phSave').onclick=()=>{const a=document.createElement('a');a.href=P.url;a.download=P.name;document.body.appendChild(a);a.click();a.remove();toast('💾 Đã lưu ảnh: '+P.name,2400)};
  $('#phAgain').onclick=()=>{PHOV.style.display='none';lockMouse();setTimeout(takePhoto,350)};$('#phClose').onclick=()=>{PHOV.style.display='none';lockMouse()};fitAll()}
addEventListener('keydown',e=>{if(e.code!=='KeyI'||!V||V.s<1)return;const t=e.target&&e.target.tagName;if(t==='INPUT'||t==='TEXTAREA')return;if(PHOV.style.display==='flex'){PHOV.style.display='none';lockMouse();return}takePhoto()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&PHOV.style.display==='flex'){e.preventDefault();e.stopImmediatePropagation();PHOV.style.display='none';lockMouse()}},true);
FITSEL.push('#photoOv .phBox');
window.__X={PAS,PHOV,PHOTOS,finishPhoto};
window.__SW={DECOW,SWB,get dance(){return myDance}};
/* ================== GỘP VẬT THỂ ĐỨNG YÊN ĐỂ GIẢM TẢI ==================
   Thế giới có hàng nghìn khối nhỏ (cột, hàng rào, mái, biển, cây...). Mỗi khối là 1 lệnh vẽ, làm máy nóng và giật.
   Khi game đã dựng xong, gộp các khối đứng yên cùng chất liệu trong cùng một ô 24m thành 1 khối duy nhất.
   Không gộp: vật chuyển động (xe, người, thú, trò chơi quay...), vật bật/tắt theo nâng cấp, mọi thứ trong nông trại (nhà, đồ trang trí đổi theo nâng cấp). */
const MERGE={done:false,before:0,after:0};
function mergeStatic(){
  if(MERGE.done)return;MERGE.done=true;
  const skip=new Set(),mk=o=>{if(o)skip.add(o)};
  try{TR.cars.forEach(c=>mk(c.m));RD.coaster.cars.forEach(mk);RD.chairs.chairs.forEach(mk);mk(RD.chairs.top);mk(RD.drop.ring);mk(RD.pirate.piv);mk(RD.cups.plat);RD.train.cars.forEach(mk);
    BUMP.npc.forEach(c=>mk(c.m));mk(BUMP.me);PNPC.forEach(p=>{mk(p.m);mk(p.walker&&p.walker.g);mk(p.d)});DOORV.forEach(d=>mk(d.piv));mk(FW.wheel);(FW.cabs||[]).forEach(mk);mk(CARO.rot);ducks.forEach(mk);
    MKTV.forEach(m=>mk(m.v&&m.v.g));LIVSHOW.forEach(a=>mk(a.m));CITYV.peds.forEach(p=>mk(p.v&&p.v.g));CITYV.markers.forEach(m=>{mk(m.mk);mk(m.ring)});clouds.forEach(mk);mk(balloon);mk(poolIM);mk(haloPts);
    HAUNT2.bats.forEach(b=>mk(b.b));mk(HAUNT2.vane);if(window.__pfount)mk(window.__pfount.userData.sp);GSR.tt.forEach(mk);for(const k in PVM)mk(PVM[k]);for(const k in PETV){mk(PETV[k].m);mk(PETV[k].ln)}}catch(e){}
  try{mk(window.__pigFeed);mk(window.__dove);PIGEONS.forEach(mk);mk(LUXW.god);mk(LUXW.vase);mk(LUXW.hlant);for(const k in FLOWW)mk(FLOWW[k]);CRAWL.forEach(c=>mk(c.m));bflies.forEach(mk);mk(window.__mktFoun);(window.__bvBal||[]).forEach(mk);for(const k in DECOW)mk(DECOW[k])}catch(e){}
  const inFarm=(x,z)=>x>WB.x1-3&&x<WB.x2+3&&z>WB.z1-3&&z<WB.z2+3;
  scene.updateMatrixWorld(true);const v=new THREE.Vector3(),B=new Map();let total=0;
  const walk=o=>{if(!o.visible||skip.has(o)||(o.userData&&o.userData.dyn)||o.isLight===true||o.isCamera===true||o.isSprite||o.isPoints||o.isLine)return;
    if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&o.material&&!Array.isArray(o.material)&&!o.material.vertexColors&&!o.material.isShaderMaterial&&o.children.length===0){const g=o.geometry,pa=g&&g.attributes&&g.attributes.position;
      if(pa&&pa.array instanceof Float32Array&&g.attributes.normal&&!(g.morphAttributes&&g.morphAttributes.position)&&(!g.groups||g.groups.length<=1)&&pa.count<6000){o.getWorldPosition(v);
        if(isFinite(v.x)&&!inFarm(v.x,v.z)){total++;const cx=Math.floor(v.x/24),cz=Math.floor(v.z/24),k=cx+':'+cz+'|'+o.material.uuid+'|'+(o.castShadow?1:0)+(o.receiveShadow?1:0)+'|'+(g.attributes.uv?1:0)+'|'+o.renderOrder;
          let b=B.get(k);if(!b){b={cx,cz,mat:o.material,cs:o.castShadow,rs:o.receiveShadow,ro:o.renderOrder,list:[]};B.set(k,b)}b.list.push(o)}}}
    for(const c of o.children)walk(c)};
  for(const c of scene.children.slice())walk(c);
  let made=0,hidden=0;
  for(const b of B.values()){if(b.list.length<2)continue;let geo=null;try{geo=mergeGeoms(b.list.map(o=>({g:o.geometry,m:o.matrixWorld})))}catch(e){geo=null}if(!geo)continue;
    const m=new THREE.Mesh(geo,b.mat);m.castShadow=b.cs;m.receiveShadow=b.rs;m.renderOrder=b.ro;m.userData.merged=1;m.matrixAutoUpdate=false;scene.add(m);made++;
    for(const o of b.list){o.visible=false;hidden++}
    if(typeof CULL!=='undefined'&&CULL.cells){const key=b.cx+':'+b.cz;let c=CULL.cells.get(key);if(!c){c={x:(b.cx+.5)*24,z:(b.cz+.5)*24,m:[],on:true};CULL.cells.set(key,c)}c.m.push(m);if(!c.on)m.layers.mask=0}}
  MERGE.before=hidden;MERGE.after=made;
  // vật đứng yên không cần tính lại vị trí mỗi khung hình
  scene.traverse(o=>{if(o.userData&&o.userData.merged)o.updateMatrix()});
}
setTimeout(()=>{try{mergeStatic()}catch(e){console.warn('merge',e)}},13500);
window.__MERGE=()=>MERGE;
/* ================== MENU ================== */
try{const sv=JSON.parse(localStorage.getItem('ttbt-me')||'null');if(sv){me.name=sv.name||'';if(COLORS.includes(sv.color))me.color=sv.color;if(HAIRS.includes(sv.hair))me.hair=sv.hair}}catch(e){}
$('#nameIn').value=me.name;
function buildPickers(){const sw=$('#swatches');sw.innerHTML='';COLORS.forEach(c=>{const b=document.createElement('button');b.className='sw'+(c===me.color?' sel':'');b.style.background=c;b.title='Chọn màu';b.onclick=()=>{me.color=c;buildPickers()};sw.appendChild(b)});const hs=$('#hairSw');hs.innerHTML='';HAIRS.forEach(c=>{const b=document.createElement('button');b.className='sw'+(c===me.hair?' sel':'');b.style.background=c;b.title='Chọn màu tóc';b.onclick=()=>{me.hair=c;buildPickers()};hs.appendChild(b)})}
buildPickers();
if(/^#[A-Za-z0-9]{5}$/.test(location.hash))$('#codeIn').value=location.hash.slice(1).toUpperCase();
const show=(id,on)=>$(id).style.display=on?'flex':'none';
$('#playBtn').onclick=()=>{show('#title',0);show('#profile',1);$('#nameIn').focus()};
$('#backBtn').onclick=()=>{if(busy)return;show('#profile',0);show('#title',1)};
$('#howBtn').onclick=()=>show('#helpOv',1);
$('#aboutBtn').onclick=()=>show('#aboutOv',1);$('#aboutClose').onclick=()=>show('#aboutOv',0);
function openSet(){try{document.exitPointerLock()}catch(e){}updSetOut();show('#setOv',1)}
const onoff=v=>v?'Bật':'Tắt';
function updSetOut(){
  const sv=(id,v,o)=>{$('#s'+id).value=v;$('#o'+id).textContent=o};
  sv('Music',Math.round(SET.music*100),Math.round(SET.music*100));sv('Sfx',Math.round(SET.sfx*100),Math.round(SET.sfx*100));sv('Sens',Math.round(SET.sens*100),SET.sens.toFixed(1));
  sv('Res',Math.round(SET.res*100),Math.round(SET.res*100)+'%');sv('Grass',SET.grass,SET.grass);sv('Far',SET.far,SET.far+'m');sv('Fov',SET.fov,SET.fov+'°');sv('Bright',SET.bright,SET.bright+'%');
  $('#sShadow').textContent=['Tắt','Thấp','Cao'][SET.shadow];$('#sTrees').textContent=onoff(SET.trees);$('#sSky').textContent=onoff(SET.sky2k);
  $('#sFpsLim').textContent=SET.fps?SET.fps+' FPS':'Không giới hạn';$('#sShowFps').textContent=onoff(SET.showFps);
  $('#sHud').textContent=HUDN[SET.hud];$('#sMini').textContent=onoff(SET.mini);$('#sView').textContent=SET.view==='fp'?'Thứ nhất':'Thứ ba';$('#sCam').value=Math.round(SET.camDist*10);$('#oCam').textContent=SET.camDist.toFixed(1)+'m';
  const match=PRESETS.findIndex(p=>Object.keys(p).every(k=>k==='gfx'||SET[k]===p[k]));
  document.querySelectorAll('.presets button').forEach(b=>b.classList.toggle('sel',+b.dataset.pre===match));
}
function setVal(k,v,gfx){SET[k]=v;saveSet();updSetOut();if(gfx)applyGfx()}
$('#setBtn').onclick=openSet;$('#lobSet').onclick=openSet;$('#toolSet').onclick=openSet;
$('#sMusic').oninput=e=>{setVal('music',e.target.value/100);musicLevel()};
$('#sSfx').oninput=e=>{setVal('sfx',e.target.value/100);if(sfxGain)sfxGain.gain.value=SET.sfx};
$('#sSens').oninput=e=>setVal('sens',e.target.value/100);
$('#sRes').oninput=e=>setVal('res',e.target.value/100,1);
$('#sGrass').onchange=e=>setVal('grass',+e.target.value,1);$('#sGrass').oninput=e=>{$('#oGrass').textContent=e.target.value};
$('#sFar').oninput=e=>setVal('far',+e.target.value,1);
$('#sFov').oninput=e=>setVal('fov',+e.target.value,1);
$('#sBright').oninput=e=>setVal('bright',+e.target.value,1);
$('#sShadow').onclick=()=>setVal('shadow',(SET.shadow+1)%3,1);
$('#sTrees').onclick=()=>setVal('trees',!SET.trees,1);
$('#sSky').onclick=()=>setVal('sky2k',!SET.sky2k,1);
$('#sFpsLim').onclick=()=>{setVal('fps',SET.fps===30?60:SET.fps===60?0:30)};
$('#sShowFps').onclick=()=>{setVal('showFps',!SET.showFps);if(!SET.showFps)$('#fpsBox').style.display='none'};
$('#sHud').onclick=()=>{setVal('hud',SET.hud==='compact'?'full':SET.hud==='full'?'none':'compact');applyHud()};
$('#sMini').onclick=()=>{setVal('mini',!SET.mini);applyHud()};
$('#sView').onclick=()=>{setVal('view',SET.view==='fp'?'tp':'fp');CAM.pitch=SET.view==='fp'?.1:.38};
$('#sCam').oninput=e=>setVal('camDist',e.target.value/10);
document.querySelectorAll('.presets button').forEach(b=>b.onclick=()=>{Object.assign(SET,PRESETS[+b.dataset.pre]);saveSet();updSetOut();applyGfx()});
$('#setClose').onclick=()=>{show('#setOv',0);lockMouse()};
$('#musicQuick').onclick=()=>{ac();SET.music=SET.music>0?0:.6;saveSet();musicLevel()};
$('#hostBtn').onclick=()=>createRoom();$('#joinBtn').onclick=joinRoom;$('#soloBtn').onclick=playSolo;
$('#codeIn').addEventListener('keydown',e=>{if(e.key==='Enter')joinRoom()});
function enterRoom(){busy=false;status('');show('#title',0);show('#profile',0);$('#lobCode').textContent=roomCode;$('#roomCode').textContent=roomCode;if(isHost&&!V)V=snap();lastScr='';syncScreens();renderRoster()}
const copyCode=()=>{const t=roomCode;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('Đã chép mã phòng '+t)).catch(()=>toast('Mã phòng: '+t))};
$('#copyBtn').onclick=copyCode;$('#lobCopy').onclick=copyCode;
$('#lobLeave').onclick=()=>{try{peer&&peer.destroy()}catch(e){}location.reload()};
$('#readyBtn').onclick=()=>{const m=meta[myId];if(m)sendHost({t:'ready',on:!m.ready})};
$('#lobStart').onclick=()=>{if(!isHost||G.stage!==0)return;const ids=Object.keys(meta);if(!ids.every(id=>id===hostId||meta[id].ready)){toast('Còn người chưa sẵn sàng');return}ac();setStage(1)};
$('#micBtn').onclick=toggleMic;$('#micBtn2').onclick=toggleMic;$('#spkBtn').onclick=toggleDeaf;
$('#helpBtn').onclick=()=>{try{document.exitPointerLock()}catch(e){}show('#helpOv',1)};
$('#helpClose').onclick=()=>{show('#helpOv',0);lockMouse()};
$('#shopClose').onclick=closeShop;
$('#startBtn').onclick=()=>{if(!isHost)return;show('#endOv',0);setStage(0)};
$('#againBtn').onclick=()=>{show('#endOv',0);setStage(0)};
$('#endClose').onclick=()=>show('#endOv',0);
addEventListener('beforeunload',()=>{try{peer&&peer.destroy()}catch(e){}});
applyGfx();applyHud();updSetOut();
requestAnimationFrame(loop);
window.__farmReady=true;window.__G=G;window.__dbg={setStage:n=>isHost&&setStage(n),get V(){return V},get L(){return L},set seed(v){seedSel=v},set tool(v){toolSel=v},click:()=>doClick(),get CAM(){return CAM}};
