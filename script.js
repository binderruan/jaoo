(()=>{
const $=id=>document.getElementById(id),canvas=$('world'),ctx=canvas.getContext('2d');
const chapters=[
{name:'LOBOS',tag:'CAPÍTULO 01',sky:['#b9c8d0','#e7d8c1'],ground:'#6c5948',accent:'#d99b68',cover:'fotocas/LOBOS.png',story:'Na primeira noite, a cidade parece enorme. Encontre os fragmentos que mostram por onde tudo começou.'},
{name:'ANTI-HERÓI',tag:'CAPÍTULO 02',sky:['#b8c9d8','#e9d9d1'],ground:'#71636a',accent:'#c86c72',cover:'fotocas/ANTIHEROI.png',story:'Nem toda história é bonita. Atravesse o labirinto de lembranças e encare seus próprios fantasmas.'},
{name:'PIRATA',tag:'CAPÍTULO 03',sky:['#8fcbd0','#e5d6b7'],ground:'#785a42',accent:'#4b9b9a',cover:'fotocas/PIRATA.png',story:'O mar está agitado e o horizonte chama. Salte entre destroços e não perca o rumo.'},
{name:'SUPER',tag:'CAPÍTULO 04',sky:['#91c8e5','#f8c78e'],ground:'#987044',accent:'#d88b56',cover:'fotocas/SUPER.png',story:'Chegou a hora de encarar o maior palco. A última travessia depende de tudo que você aprendeu.'}
];
let level=0,player,platforms,shards,hazards,exit,cam=0,keys={},paused=false,started=false,muted=false,raf,last=0,shardCount=0;
const images=chapters.map(c=>{const i=new Image();i.src=c.cover;return i});
function begin(){level=0;shardCount=0;$('menu').hidden=true;$('ending').hidden=true;$('game').hidden=false;loadLevel(true)}
function loadLevel(first=false){const c=chapters[level];$('chapter').textContent=c.tag;$('level-name').textContent=c.name;shards=[];hazards=[];platforms=[{x:0,y:470,w:380,h:70},{x:430,y:415,w:170,h:22},{x:680,y:355,w:150,h:22},{x:900,y:420,w:170,h:22},{x:1160,y:365,w:160,h:22},{x:1400,y:300,w:160,h:22},{x:1650,y:420,w:230,h:70},{x:1950,y:360,w:180,h:22},{x:2220,y:420,w:400,h:70}];
player={x:65,y:410,vx:0,vy:0,w:28,h:48,ground:false,face:1};for(let i=0;i<5;i++){const p=platforms[[1,2,3,5,7][i]];shards.push({x:p.x+p.w/2,y:p.y-35,r:12,got:false,phase:i})}hazards=[{x:370,y:448,w:45,h:22},{x:850,y:398,w:45,h:22},{x:1320,y:448,w:55,h:22},{x:1860,y:448,w:55,h:22}];exit={x:2480,y:340,w:55,h:80};cam=0;paused=false;shardCount=0;updateHud();if(first)showMessage('COMEÇOU A JORNADA',c.story,'ENTRAR NA ERA',()=>{hideMessage();started=true;last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)});else{started=true;last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}}
function showMessage(title,body,button,action){const box=$('message');box.innerHTML='<span class="eyebrow">'+chapters[level].tag+'</span><h2>'+title+'</h2><p>'+body+'</p><button class="primary">'+button+' →</button>';box.hidden=false;box.querySelector('button').onclick=action}
function hideMessage(){$('message').hidden=true}
function updateHud(){$('score').textContent=shardCount+' / 5'}
function jump(){if(!started||paused||$('message').hidden===false)return;if(player.ground){player.vy=-630;player.ground=false}}
function togglePause(){if(!started&&!paused)return;if(!paused){paused=true;showMessage('PAUSA','Respire. A próxima lembrança espera por você.','CONTINUAR',()=>{hideMessage();paused=false;last=performance.now();raf=requestAnimationFrame(loop)})}else{paused=false;hideMessage();last=performance.now();raf=requestAnimationFrame(loop)}}
function loop(t){if(!started||paused)return;const dt=Math.min((t-last)/1000,.033);last=t;update(dt);draw();raf=requestAnimationFrame(loop)}
function update(dt){const left=keys.ArrowLeft||keys.a||keys.A,right=keys.ArrowRight||keys.d||keys.D;player.vx=left?-250:right?250:0;if(player.vx)player.face=player.vx>0?1:-1;player.x=Math.max(0,player.x+player.vx*dt);player.vy+=1450*dt;const oldY=player.y;player.y+=player.vy*dt;player.ground=false;for(const p of platforms){if(player.x+player.w>p.x&&player.x<p.x+p.w&&oldY+player.h<=p.y+5&&player.y+player.h>=p.y&&player.vy>=0){player.y=p.y-player.h;player.vy=0;player.ground=true}}if(player.y>620){player.x=Math.max(30,player.x-140);player.y=300;player.vy=0}for(const h of hazards){if(hit(player,h)){player.x=Math.max(30,player.x-180);player.y=300;player.vy=0}}for(const s of shards){if(!s.got&&Math.hypot(player.x+14-s.x,player.y+20-s.y)<30){s.got=true;shardCount++;updateHud();if(!muted){try{const ac=new(window.AudioContext||window.webkitAudioContext)(),o=ac.createOscillator(),g=ac.createGain();o.connect(g);g.connect(ac.destination);o.frequency.value=660;g.gain.setValueAtTime(.06,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.18);o.start();o.stop(ac.currentTime+.18)}catch(e){}}}}cam=Math.max(0,Math.min(player.x-300,1680));if(player.x+player.w>exit.x&&shardCount===5){started=false;if(level<3){showMessage('ERA CONCLUÍDA', 'Você encontrou os cinco fragmentos. '+chapters[level+1].story,'SEGUIR PARA '+chapters[level+1].name,()=>{hideMessage();level++;loadLevel()})}else{$('game').hidden=true;$('ending').hidden=false}}}
function hit(a,b){return a.x+a.w>b.x&&a.x<b.x+b.w&&a.y+a.h>b.y&&a.y<b.y+b.h}
function draw(){
const t=performance.now()/1000;
const palettes=[
{top:'#b9c8d0',bottom:'#e7d8c1',far:'#8b9a88',ground:'#6c5948',light:'#f6df9b'},
{top:'#b8c9d8',bottom:'#e9d9d1',far:'#a4a6ae',ground:'#71636a',light:'#f4c5bd'},
{top:'#8fcbd0',bottom:'#e5d6b7',far:'#4f9ca0',ground:'#785a42',light:'#fff0bb'},
{top:'#91c8e5',bottom:'#f8c78e',far:'#83a76e',ground:'#987044',light:'#ffe3a0'}];
const p=palettes[level],g=ctx.createLinearGradient(0,0,0,540);g.addColorStop(0,p.top);g.addColorStop(1,p.bottom);ctx.fillStyle=g;ctx.fillRect(0,0,960,540);
ctx.save();ctx.fillStyle=p.light;ctx.shadowColor=p.light;ctx.shadowBlur=35;ctx.beginPath();ctx.arc(760,105,58,0,Math.PI*2);ctx.fill();ctx.restore();
ctx.save();ctx.translate(-cam*.13,0);
for(let i=0;i<9;i++){let x=i*330-30,y=75+(i%3)*42;ctx.fillStyle='#ffffff77';ctx.beginPath();ctx.ellipse(x,y,65,17,0,0,Math.PI*2);ctx.ellipse(x+35,y-10,42,20,0,0,Math.PI*2);ctx.ellipse(x+70,y,58,15,0,0,Math.PI*2);ctx.fill()}
ctx.fillStyle=p.far;ctx.beginPath();ctx.moveTo(0,340);for(let x=0;x<=3000;x+=120)ctx.lineTo(x,275+Math.sin(x*.006+level)*35);ctx.lineTo(3000,540);ctx.lineTo(0,540);ctx.fill();
if(level===0){for(let i=0;i<34;i++){let x=i*95+25,h=80+(i*37)%110;ctx.fillStyle=i%2?'#49634f':'#64785d';ctx.fillRect(x,340-h*.45,12,h*.45);ctx.beginPath();ctx.moveTo(x-34,340-h*.3);ctx.lineTo(x+6,340-h);ctx.lineTo(x+46,340-h*.3);ctx.fill()}}
if(level===1){for(let i=0;i<8;i++){let x=i*360+80,y=235+(i%2)*40;ctx.fillStyle='#ffffff66';ctx.beginPath();ctx.ellipse(x,y,95,23,0,0,Math.PI*2);ctx.ellipse(x+45,y-12,60,25,0,0,Math.PI*2);ctx.fill()}}
if(level===2){for(let i=0;i<10;i++){let x=i*300;ctx.strokeStyle='#ffffff88';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x,330+(i%3)*18);ctx.quadraticCurveTo(x+65,310+(i%3)*18,x+130,330+(i%3)*18);ctx.stroke()}for(let i=0;i<5;i++){let x=i*570+190;ctx.strokeStyle='#594b3e';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(x,300);ctx.lineTo(x,190);ctx.stroke();ctx.fillStyle='#f7e8c6';ctx.beginPath();ctx.moveTo(x+4,198);ctx.lineTo(x+70,250);ctx.lineTo(x+4,250);ctx.fill()}}
if(level===3){for(let i=0;i<15;i++){let x=i*220;ctx.fillStyle='#6d915d';ctx.beginPath();ctx.ellipse(x+50,345,120,35,0,0,Math.PI*2);ctx.fill()}ctx.strokeStyle='#795b3e';ctx.lineWidth=5;for(let y of [300,325]){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(3000,y);ctx.stroke()}for(let x=40;x<3000;x+=180){ctx.fillStyle='#795b3e';ctx.fillRect(x,282,8,65)}}
ctx.restore();
ctx.save();ctx.translate(-cam,0);
platforms.forEach(pl=>{ctx.fillStyle=p.ground;ctx.fillRect(pl.x,pl.y,pl.w,pl.h);ctx.fillStyle=level===2?'#d8b77b':level===3?'#e7bd79':level===0?'#9aa47a':'#d9a3a0';ctx.fillRect(pl.x,pl.y,pl.w,7);ctx.fillStyle='#ffffff45';for(let x=pl.x+12;x<pl.x+pl.w-8;x+=28)ctx.fillRect(x,pl.y+13,12,3)});
hazards.forEach(h=>{ctx.fillStyle='#74515a';ctx.beginPath();ctx.moveTo(h.x,h.y+h.h);ctx.lineTo(h.x+h.w/2,h.y);ctx.lineTo(h.x+h.w,h.y+h.h);ctx.fill();ctx.strokeStyle='#fff2d0';ctx.lineWidth=2;ctx.stroke()});
shards.forEach(s=>{if(s.got)return;const bob=Math.sin(t*2+s.phase)*5;ctx.save();ctx.translate(s.x,s.y+bob);ctx.rotate(t*.8);ctx.fillStyle=p.light;ctx.shadowColor=p.light;ctx.shadowBlur=18;ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(11,0);ctx.lineTo(0,14);ctx.lineTo(-11,0);ctx.closePath();ctx.fill();ctx.restore()});
ctx.fillStyle='#fff8e8';ctx.fillRect(exit.x,exit.y,6,80);ctx.fillStyle=level===2?'#e85f55':level===3?'#df765e':'#c85c70';ctx.beginPath();ctx.moveTo(exit.x+6,exit.y);ctx.lineTo(exit.x+56,exit.y+16);ctx.lineTo(exit.x+6,exit.y+32);ctx.fill();drawPlayer(chapters[level]);ctx.restore();
ctx.fillStyle='#3b332c';ctx.font='700 12px DM Sans';ctx.fillText('ENCONTRE OS 5 FRAGMENTOS E ALCANCE A BANDEIRA',24,28);ctx.fillStyle='#ffffffbb';ctx.fillRect(24,40,150,5);ctx.fillStyle=p.far;ctx.fillRect(24,40,150*shardCount/5,5);
}
function drawPlayer(c){const x=player.x,y=player.y;ctx.save();ctx.translate(x+14,y);ctx.fillStyle='#17121b';ctx.beginPath();ctx.ellipse(0,45,14,4,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f1c5b5';ctx.beginPath();ctx.arc(0,-34,10,0,Math.PI*2);ctx.fill();ctx.fillStyle='#34202e';ctx.beginPath();ctx.arc(-1,-38,11,Math.PI,Math.PI*2);ctx.fill();ctx.fillStyle=c.accent;ctx.fillRect(-10,-22,20,27);ctx.fillStyle='#201827';ctx.fillRect(-9,4,7,12);ctx.fillRect(3,4,7,12);ctx.fillStyle='#f1c5b5';ctx.fillRect(player.face*5,-38,2,2);ctx.restore()}
function keyDown(e){if(['ArrowLeft','ArrowRight','ArrowUp',' '].includes(e.key))e.preventDefault();keys[e.key]=true;if(e.key===' '||e.key==='ArrowUp'||e.key==='w'||e.key==='W')jump();if(e.key==='Escape')togglePause()}
function keyUp(e){keys[e.key]=false}
document.addEventListener('keydown',keyDown);document.addEventListener('keyup',keyUp);
$('start').onclick=begin;$('again').onclick=begin;$('pause').onclick=togglePause;$('restart').onclick=()=>loadLevel();$('sound').onclick=()=>{muted=!muted;$('sound').textContent=muted?'♫ SOM: OFF':'♫ SOM: ON'};
document.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key==='left'?'ArrowLeft':b.dataset.key==='right'?'ArrowRight':'ArrowUp';b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true;if(k==='ArrowUp')jump()});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>keys[k]=false))});
})();