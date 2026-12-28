const AVS = ['🏎️','👑','🔥','🦁','🤖','⚡','🦅','😎'];
const COLS = [{h:0xef4444,c:'#ef4444'},{h:0x3b82f6,c:'#3b82f6'},{h:0xfacc15,c:'#facc15'},{h:0x10b981,c:'#10b981'},{h:0xa855f7,c:'#a855f7'},{h:0xec4899,c:'#ec4899'},{h:0x1e293b,c:'#1e293b'},{h:0xf8fafc,c:'#f8fafc'}];
const CARS = [{n:'Turbo GT',t:'sport',s:1.0,p:0},{n:'Neon Viper',t:'coupe',s:1.1,p:200},{n:'Desert Monster',t:'truck',s:1.15,p:350},{n:'Formula F1',t:'formula',s:1.25,p:500},{n:'Shadow Muscle',t:'muscle',s:1.3,p:700},{n:'Cyber SUV',t:'truck',s:1.35,p:900},{n:'Hyper Apex',t:'formula',s:1.4,p:1200},{n:'Police Interceptor',t:'police',s:1.48,p:1500}];
let st = JSON.parse(localStorage.getItem('ts3d_v15')) || {u:{n:'Racer Pro',c:'Guest Account',a:'🏎️'},coins:500,sel:0,cc:[0,1,2,3,4,5,6,7],unl:[0],races:0,best:0,spin:'',rated:false};
let screen='menu', aMode='login', snd=true, weather='day', mode='highway', lane=0, score=0, rCoins=0, tLeft=0, nit=false, cam=0, tInt=null, sInt=null, lastRes={w:true,msg:''};
const AC = window.AudioContext || window.webkitAudioContext; let actx=null, eOsc=null, eGain=null;
function initA(){ try{ if(!actx) actx=new AC(); if(actx.state==='suspended') actx.resume(); }catch(e){} }
function toggleSnd(){ snd=!snd; if(!snd) stopEng(); renderUI(); }
function startEng(){ if(!snd) return; initA(); stopEng(); try{ eOsc=actx.createOscillator(); eGain=actx.createGain(); eOsc.type='sawtooth'; eOsc.frequency.value=55; eGain.gain.value=0.04; eOsc.connect(eGain); eGain.connect(actx.destination); eOsc.start(); }catch(e){} }
function stopEng(){ if(eOsc){ try{eOsc.stop();eOsc.disconnect();}catch(e){} eOsc=null; } }
function sfx(k){
  if(!snd) return; initA(); try{ const o=actx.createOscillator(), g=actx.createGain(), now=actx.currentTime;
  if(k==='coin'){ o.type='sine'; o.frequency.setValueAtTime(980,now); o.frequency.exponentialRampToValueAtTime(1450,now+0.12); g.gain.setValueAtTime(0.12,now); g.gain.exponentialRampToValueAtTime(0.001,now+0.14); }
  else if(k==='steer'){ o.type='triangle'; o.frequency.setValueAtTime(240,now); o.frequency.exponentialRampToValueAtTime(160,now+0.08); g.gain.setValueAtTime(0.08,now); g.gain.exponentialRampToValueAtTime(0.001,now+0.09); }
  else if(k==='nitro'){ o.type='sawtooth'; o.frequency.setValueAtTime(140,now); o.frequency.exponentialRampToValueAtTime(520,now+0.45); g.gain.setValueAtTime(0.14,now); g.gain.exponentialRampToValueAtTime(0.001,now+0.5); }
  else if(k==='crash'){ o.type='square'; o.frequency.setValueAtTime(110,now); o.frequency.exponentialRampToValueAtTime(32,now+0.45); g.gain.setValueAtTime(0.22,now); g.gain.exponentialRampToValueAtTime(0.001,now+0.48); }
  else { o.type='triangle'; o.frequency.setValueAtTime(523,now); o.frequency.setValueAtTime(784,now+0.2); g.gain.setValueAtTime(0.14,now); g.gain.exponentialRampToValueAtTime(0.001,now+0.4); }
  o.connect(g); g.connect(actx.destination); o.start(now); o.stop(now+0.5); }catch(e){}
}
let has3D = (typeof THREE !== 'undefined');
let scene, camera, renderer, amb, dir, gnd, rd, stripes=[], props=[], pCar, cop, rival, rain, obs=[], cns=[];
if(has3D){
  scene=new THREE.Scene(); scene.background=new THREE.Color(0x38bdf8); scene.fog=new THREE.Fog(0x38bdf8,25,115);
  camera=new THREE.PerspectiveCamera(62,window.innerWidth/window.innerHeight,0.1,160); camera.position.set(0,5,9.2);
  renderer=new THREE.WebGLRenderer({antialias:true}); renderer.setSize(window.innerWidth,window.innerHeight); renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
  document.getElementById('gameContainer').appendChild(renderer.domElement);
  amb=new THREE.AmbientLight(0xffffff,0.8); scene.add(amb); dir=new THREE.DirectionalLight(0xffffff,0.95); dir.position.set(12,24,14); scene.add(dir);
  gnd=new THREE.Mesh(new THREE.PlaneGeometry(220,320),new THREE.MeshLambertMaterial({color:0x16a34a})); gnd.rotation.x=-Math.PI/2; gnd.position.z=-60; scene.add(gnd);
  rd=new THREE.Mesh(new THREE.PlaneGeometry(11.4,320),new THREE.MeshLambertMaterial({color:0x1e293b})); rd.rotation.x=-Math.PI/2; rd.position.set(0,0.02,-60); scene.add(rd);
  [-5.8,5.8].forEach(x=>{ const c=new THREE.Mesh(new THREE.BoxGeometry(0.4,0.25,320),new THREE.MeshLambertMaterial({color:0xfacc15})); c.position.set(x,0.12,-60); scene.add(c); });
  for(let z=12;z>-140;z-=10){ [-1.85,1.85].forEach(x=>{ const s=new THREE.Mesh(new THREE.PlaneGeometry(0.25,4.2),new THREE.MeshBasicMaterial({color:0xffffff})); s.rotation.x=-Math.PI/2; s.position.set(x,0.04,z); scene.add(s); stripes.push(s); }); }
  for(let z=0;z>-140;z-=16){ [-9.5,9.5].forEach(x=>{ const h=4+Math.random()*8; const b=new THREE.Mesh(new THREE.BoxGeometry(3.6,h,3.6),new THREE.MeshLambertMaterial({color:Math.random()>0.5?0x334155:0x475569})); b.position.set(x,h/2,z); scene.add(b); props.push(b); }); }
}
function mkCar(hex,tp='sport'){
  if(!has3D) return {position:{set:()=>{},copy:()=>{},x:0,y:0,z:0},rotation:{y:0,z:0},visible:true};
  const g=new THREE.Group(), mb=new THREE.MeshPhongMaterial({color:hex,shininess:95}), md=new THREE.MeshPhongMaterial({color:0x0f172a,shininess:120});
  let bh=0.65,by=0.6,wr=0.4,wy=0.4; if(tp==='truck'){bh=0.9;by=0.85;wr=0.55;wy=0.55;} if(tp==='formula'){bh=0.42;by=0.45;}
  const b=new THREE.Mesh(new THREE.BoxGeometry(tp==='formula'?1.5:1.78,bh,3.5),mb); b.position.y=by; g.add(b);
  if(tp!=='formula'){ const cb=new THREE.Mesh(new THREE.BoxGeometry(1.4,tp==='truck'?0.65:0.52,tp==='truck'?2.2:1.8),md); cb.position.set(0,by+bh/2+0.25,-0.1); g.add(cb); }
  else { const wg=new THREE.Mesh(new THREE.BoxGeometry(1.95,0.1,0.4),mb); wg.position.set(0,0.4,-1.7); g.add(wg); }
  const sp=new THREE.Mesh(new THREE.BoxGeometry(1.7,0.12,0.35),md); sp.position.set(0,by+bh/2+0.15,1.58); g.add(sp);
  const wg=new THREE.CylinderGeometry(wr,wr,0.34,14), wm=new THREE.MeshLambertMaterial({color:0x090d16});
  [[-0.95,1.08],[0.95,1.08],[-0.95,-1.08],[0.95,-1.08]].forEach(p=>{ const w=new THREE.Mesh(wg,wm); w.rotation.z=Math.PI/2; w.position.set(p[0],wy,p[1]); g.add(w); });
  [-0.58,0.58].forEach(x=>{
    const hl=new THREE.Mesh(new THREE.BoxGeometry(0.36,0.2,0.1),new THREE.MeshBasicMaterial({color:0xfef08a})); hl.position.set(x,by+0.05,-1.76); g.add(hl);
    const tl=new THREE.Mesh(new THREE.BoxGeometry(0.36,0.2,0.1),new THREE.MeshBasicMaterial({color:0xef4444})); tl.position.set(x,by+0.05,1.76); g.add(tl);
  });
  if(tp==='police'){ const sr=new THREE.Mesh(new THREE.BoxGeometry(0.9,0.2,0.28),new THREE.MeshBasicMaterial({color:0xef4444})); sr.position.set(0,by+bh/2+0.58,-0.1); g.add(sr); }
  return g;
}
pCar=mkCar(COLS[st.cc[st.sel]].h,CARS[st.sel].t); pCar.position.set(0,0,2); if(has3D) scene.add(pCar);
cop=mkCar(0x1d4ed8,'police'); cop.visible=false; if(has3D) scene.add(cop); rival=mkCar(0xa855f7,'sport'); rival.visible=false; if(has3D) scene.add(rival);
if(has3D){ const rGeo=new THREE.BufferGeometry(), rV=[]; for(let i=0;i<450;i++) rV.push((Math.random()-0.5)*32,Math.random()*20,(Math.random()-0.5)*90); rGeo.setAttribute('position',new THREE.Float32BufferAttribute(rV,3)); rain=new THREE.Points(rGeo,new THREE.PointsMaterial({color:0x93c5fd,size:0.22})); rain.visible=false; scene.add(rain); }
function clr(){ if(!has3D) return; obs.forEach(o=>scene.remove(o)); cns.forEach(c=>scene.remove(c)); obs=[]; cns=[]; }
function spTr(){ if(!has3D) return; const l=[-3.3,0,3.3], lx=l[Math.floor(Math.random()*3)]; if(mode==='drag'&&lx===3.3) return; const e=mkCar(COLS[Math.floor(Math.random()*8)].h,'coupe'); e.position.set(lx,0,-115); scene.add(e); obs.push(e); }
function spCn(){ if(!has3D) return; const l=[-3.3,0,3.3], lx=l[Math.floor(Math.random()*3)]; const c=new THREE.Mesh(new THREE.CylinderGeometry(0.58,0.58,0.2,18),new THREE.MeshPhongMaterial({color:0xfbbf24,emissive:0xb45309})); c.rotation.x=Math.PI/2; c.position.set(lx,0.9,-115); scene.add(c); cns.push(c); }
function setW(w){
  weather=w; if(has3D){ rain.visible=false;
  if(w==='day'){scene.background.setHex(0x38bdf8);scene.fog.color.setHex(0x38bdf8);gnd.material.color.setHex(0x16a34a);amb.intensity=0.8;}
  else if(w==='night'){scene.background.setHex(0x060913);scene.fog.color.setHex(0x060913);gnd.material.color.setHex(0x0f172a);amb.intensity=0.35;}
  else if(w==='desert'){scene.background.setHex(0xf59e0b);scene.fog.color.setHex(0xf59e0b);gnd.material.color.setHex(0xd97706);amb.intensity=0.85;}
  else{scene.background.setHex(0x334155);scene.fog.color.setHex(0x334155);gnd.material.color.setHex(0x1e293b);amb.intensity=0.5;rain.visible=true;} }
  renderUI();
}
function nextCam(){ cam=(cam+1)%3; sfx('steer'); renderUI(); }
function nitro(){ if(screen!=='play'||nit) return; nit=true; sfx('nitro'); setTimeout(()=>{nit=false;},2200); }
function steer(d){ if(screen!=='play') return; lane=Math.max(-1,Math.min(1,lane+d)); sfx('steer'); }
function play(m){
  mode=m; screen='play'; lane=0; score=0; rCoins=0; nit=false; clr(); refCar(); pCar.position.set(0,0,2); pCar.rotation.y=0;
  cop.visible=(m==='police'); cop.position.set(0,0,6.2); rival.visible=(m==='drag'); rival.position.set(3.3,0,2); renderUI(); startEng();
  if(sInt) clearInterval(sInt);
  if(m==='police'){ let h=true; sInt=setInterval(()=>{ if(screen!=='play'||!snd) return; initA(); try{const o=actx.createOscillator(),g=actx.createGain(); o.frequency.value=h?760:560; g.gain.value=0.04; o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime+0.25);}catch(e){} h=!h; },350); }
  if(tInt) clearInterval(tInt); tLeft=m==='police'?40:(m==='rush'?60:(m==='drag'?25:0));
  tInt=setInterval(()=>{ if(screen!=='play') return; if(mode!=='highway'){ tLeft--; const el=document.getElementById('hTime'); if(el) el.innerText='⏱️ '+tLeft+'s'; if(tLeft<=0){ let bn=mode==='police'?150:(mode==='drag'?180:60); rCoins+=bn; stopGame(true,'Challenge Completed!\nBonus: +'+bn+' Coins!'); } } },1000);
}
function stopGame(w,msg){ screen='result'; nit=false; clearInterval(tInt); clearInterval(sInt); stopEng(); st.coins+=rCoins; st.races++; if(Math.floor(score)>st.best) st.best=Math.floor(score); sv(); lastRes={w,msg}; sfx(w?'win':'crash'); renderUI(); }
function refCar(){ if(!has3D) return; const op={x:pCar.position.x,y:pCar.position.y,z:pCar.position.z}; scene.remove(pCar); pCar=mkCar(COLS[st.cc[st.sel]].h,CARS[st.sel].t); pCar.position.set(op.x,op.y,op.z); scene.add(pCar); }
function setPnt(i){ st.cc[st.sel]=i; sv(); refCar(); renderUI(); sfx('coin'); }
function buyC(i){ if(st.coins>=CARS[i].p){ st.coins-=CARS[i].p; st.unl.push(i); st.sel=i; sv(); refCar(); renderUI(); sfx('win'); } else alert('Not enough coins!'); }
function selC(i){ st.sel=i; sv(); refCar(); renderUI(); sfx('coin'); }
function setAv(a){ st.u.a=a; sv(); renderUI(); sfx('coin'); }
function saveName(){ const v=document.getElementById('edName').value.trim(); if(v){ st.u.n=v; sv(); renderUI(); sfx('coin'); } }
function doAuth(){ const u=document.getElementById('inUser').value.trim(), p=document.getElementById('inPass').value.trim(), n=document.getElementById('inName').value.trim(); if(!u||!p){ alert('Enter Email/Mobile and Password!'); return; } st.u.c=u; if(aMode==='signup'&&n) st.u.n=n; else if(st.u.n==='Racer Pro') st.u.n=u.split('@')[0]; sv(); screen='menu'; sfx('win'); renderUI(); }
function spin(){ const d=new Date().toDateString(); if(st.spin===d){alert('Already claimed today!');return;} const p=[100,150,200,300][Math.floor(Math.random()*4)]; st.coins+=p; st.spin=d; sv(); renderUI(); sfx('win'); alert('Daily Spin: +'+p+' Coins!'); }
function doRate(){ if(!st.rated){st.rated=true;st.coins+=50;sv();sfx('win');alert('+50 Bonus Coins added!');} screen='menu'; renderUI(); }
function sv(){ localStorage.setItem('ts3d_v15',JSON.stringify(st)); }
function el(tag, css, txt, fn){ const e=document.createElement(tag); if(css) e.style.cssText=css; if(txt!==undefined) e.textContent=txt; if(fn) e.onclick=fn; return e; }
function renderUI(){
  const root=document.getElementById('uiRoot'); root.innerHTML='';
  const wrap=el('div','position:fixed;inset:0;display:flex;flex-direction:column;justify-content:space-between;padding:12px;background:radial-gradient(circle,rgba(11,15,25,0.45),rgba(5,8,17,0.95));overflow-y:auto;pointer-events:auto;');
  const bar=el('div','display:flex;justify-content:space-between;align-items:center;background:rgba(15,23,42,0.92);padding:9px 12px;border-radius:16px;border:1px solid #38bdf8;');
  const btnCss='border:none;padding:11px;border-radius:12px;font-size:13px;font-weight:800;color:#fff;cursor:pointer;';
  if(screen==='menu'){
    const pPill=el('div','display:flex;align-items:center;gap:8px;cursor:pointer;',undefined,()=>{screen='prof';renderUI();});
    pPill.appendChild(el('div','width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#2563eb,#9333ea);display:flex;align-items:center;justify-content:center;font-size:20px;border:2px solid #38bdf8;',st.u.a));
    const pTxt=el('div'); pTxt.appendChild(el('b','font-size:14px;display:block;',st.u.n)); pTxt.appendChild(el('small','font-size:10px;color:#38bdf8;',CARS[st.sel].n+' • Profile')); pPill.appendChild(pTxt); bar.appendChild(pPill);
    const rSide=el('div','display:flex;gap:6px;align-items:center;');
    rSide.appendChild(el('button','background:#1e293b;border:1px solid #64748b;color:#fff;padding:6px 9px;border-radius:10px;font-weight:700;',snd?'🔊 ON':'🔇 OFF',toggleSnd));
    rSide.appendChild(el('span','background:#d97706;padding:6px 12px;border-radius:20px;font-weight:900;font-size:14px;','🪙 '+st.coins));
    bar.appendChild(rSide); wrap.appendChild(bar);
    const ttl=el('div','text-align:center;margin:6px 0;'); ttl.appendChild(el('h1','font-size:26px;font-weight:900;color:#38bdf8;','TURBO STREET 3D')); ttl.appendChild(el('p','font-size:11px;color:#e2e8f0;','3D CARS • CUSTOM COLORS • THEATER SOUND & VIEWS')); wrap.appendChild(ttl);
    const mid=el('div'); const wBox=el('div','background:rgba(15,23,42,0.88);border:1px solid #334155;border-radius:16px;padding:10px;margin-bottom:8px;');
    wBox.appendChild(el('div','font-size:11px;color:#38bdf8;font-weight:800;margin-bottom:6px;','1. 3D ENVIRONMENT / వాతావరణం:'));
    const wGrid=el('div','display:grid;grid-template-columns:repeat(4,1fr);gap:6px;');
    ['day','night','desert','rain'].forEach(w=>{ wGrid.appendChild(el('button','padding:8px 4px;border-radius:10px;border:1px solid #334155;font-size:11px;font-weight:700;color:#fff;background:'+(weather===w?'#2563eb':'#1e293b'),w.toUpperCase(),()=>setW(w))); });
    wBox.appendChild(wGrid); mid.appendChild(wBox);
    const mBox=el('div','background:rgba(15,23,42,0.88);border:1px solid #334155;border-radius:16px;padding:10px;');
    mBox.appendChild(el('div','font-size:11px;color:#38bdf8;font-weight:800;margin-bottom:6px;','2. 3D GAME MODES / గేమ్ మోడ్స్:'));
    const mGrid=el('div','display:grid;grid-template-columns:1fr 1fr;gap:8px;');
    [{id:'highway',t:'🛣️ Highway Race',s:'ట్రాఫిక్ రేస్ & కాయిన్స్',c:'#38bdf8'},{id:'police',t:'🚓 Police Chase',s:'40s తప్పించుకోండి (+150)',c:'#ef4444'},{id:'drag',t:'🏁 1v1 Drag Race',s:'పక్క కారుతో పోటీ (+180)',c:'#a855f7'},{id:'rush',t:'⏱️ 60s Coin Rush',s:'60s కాయిన్స్ కలెక్ట్',c:'#10b981'}].forEach(m=>{
      const b=el('button','background:#1e293b;border:1px solid #334155;border-left:4px solid '+m.c+';border-radius:12px;padding:11px 9px;color:#fff;text-align:left;',undefined,()=>play(m.id));
      b.appendChild(el('b','display:block;font-size:14px;',m.t)); b.appendChild(el('small','color:#fbbf24;font-size:10px;',m.s)); mGrid.appendChild(b);
    });
    mBox.appendChild(mGrid); mid.appendChild(mBox); wrap.appendChild(mid);
    const act=el('div','display:grid;grid-template-columns:1fr 1fr;gap:8px;');
    act.appendChild(el('button',btnCss+'background:#059669;','🚘 8 Cars & Colors',()=>{screen='gar';pCar.position.set(0,0,3.2);renderUI();}));
    act.appendChild(el('button',btnCss+'background:#4f46e5;','👤 User Icon & Login',()=>{screen='prof';renderUI();}));
    act.appendChild(el('button',btnCss+'background:#ea580c;','🎡 Daily Spin (+Coins)',spin));
    act.appendChild(el('button',btnCss+'background:#db2777;','⭐ Rate App (+50)',()=>{screen='rate';renderUI();}));
    wrap.appendChild(act); root.appendChild(wrap);
  }
  else if(screen==='gar'){
    wrap.style.background='linear-gradient(180deg,rgba(5,8,17,0.8),rgba(5,8,17,0.2) 42%,rgba(5,8,17,0.96))';
    bar.appendChild(el('b',undefined,'🚘 3D CARS & PAINT SHOP')); bar.appendChild(el('span','background:#d97706;padding:6px 12px;border-radius:20px;font-weight:900;','🪙 '+st.coins)); wrap.appendChild(bar);
    const bot=el('div','margin-top:auto;'); bot.appendChild(el('div','text-align:center;font-size:11px;color:#fbbf24;font-weight:800;margin-bottom:4px;','🎨 SELECT CAR PAINT COLOR / కారు కలర్:'));
    const pBar=el('div','display:flex;justify-content:center;gap:8px;background:#0f172a;padding:8px;border-radius:12px;border:1px solid #334155;margin-bottom:8px;flex-wrap:wrap;');
    COLS.forEach((c,i)=>{ pBar.appendChild(el('div','width:28px;height:28px;border-radius:50%;cursor:pointer;background:'+c.c+';border:2px solid '+(st.cc[st.sel]===i?'#38bdf8':'#fff'),undefined,()=>setPnt(i))); });
    bot.appendChild(pBar); const cGrid=el('div','display:grid;grid-template-columns:1fr 1fr;gap:8px;max-height:42vh;overflow-y:auto;');
    CARS.forEach((c,i)=>{
      const ow=st.unl.includes(i), sl=st.sel===i;
      const it=el('div','background:#0f172a;border-radius:12px;padding:9px;text-align:center;border:'+(sl?'2px solid #38bdf8':'1px solid #334155'));
      it.appendChild(el('div','width:30px;height:14px;border-radius:4px;margin:0 auto 4px;border:1px solid #fff;background:'+COLS[st.cc[i]].c));
      it.appendChild(el('b','font-size:12px;display:block;',c.n)); it.appendChild(el('small','font-size:10px;color:#38bdf8;display:block;','Speed '+Math.round(c.s*100)+'%'));
      if(ow) it.appendChild(el('button','margin-top:5px;padding:6px;border-radius:8px;border:none;font-size:11px;font-weight:800;width:100%;background:#10b981;color:#fff;',sl?'✅ Equipped':'Select',()=>selC(i)));
      else it.appendChild(el('button','margin-top:5px;padding:6px;border-radius:8px;border:none;font-size:11px;font-weight:800;width:100%;background:#f59e0b;color:#000;','🪙 '+c.p+' Buy',()=>buyC(i)));
      cGrid.appendChild(it);
    });
    bot.appendChild(cGrid); bot.appendChild(el('button',btnCss+'background:#334155;width:100%;margin-top:8px;','⬅️ Back to Lobby / వెనుకకు',()=>{screen='menu';pCar.position.set(0,0,2);pCar.rotation.y=0;renderUI();}));
    wrap.appendChild(bot); root.appendChild(wrap);
  }
  else if(screen==='prof'){
    bar.appendChild(el('b',undefined,'👤 PLAYER PROFILE & ICON')); bar.appendChild(el('span','background:#d97706;padding:6px 12px;border-radius:20px;font-weight:900;','🪙 '+st.coins)); wrap.appendChild(bar);
    const card=el('div','background:#0f172a;border:1px solid #334155;border-radius:16px;padding:12px;text-align:center;');
    card.appendChild(el('div','width:60px;height:60px;border-radius:50%;background:linear-gradient(135deg,#2563eb,#9333ea);display:flex;align-items:center;justify-content:center;font-size:32px;border:2px solid #38bdf8;margin:0 auto 6px;',st.u.a));
    card.appendChild(el('b','font-size:18px;display:block;',st.u.n)); card.appendChild(el('small','color:#38bdf8;',st.u.c));
    const stats=el('div','display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0;');
    const s1=el('div','background:#1e293b;padding:8px;border-radius:10px;'); s1.appendChild(el('small','color:#94a3b8;font-size:10px;display:block;','RACES')); s1.appendChild(el('b',undefined,String(st.races)));
    const s2=el('div','background:#1e293b;padding:8px;border-radius:10px;'); s2.appendChild(el('small','color:#94a3b8;font-size:10px;display:block;','BEST SCORE')); s2.appendChild(el('b',undefined,String(st.best)));
    stats.appendChild(s1); stats.appendChild(s2); card.appendChild(stats);
    card.appendChild(el('div','font-size:11px;color:#38bdf8;font-weight:800;margin-bottom:6px;','SELECT USER ICON / అవతార్:'));
    const avG=el('div','display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:10px;');
    AVS.forEach(a=>{ avG.appendChild(el('div','background:#1e293b;border-radius:12px;padding:8px;font-size:22px;cursor:pointer;border:2px solid '+(st.u.a===a?'#fbbf24':'#334155'),a,()=>setAv(a))); });
    card.appendChild(avG);
    const nRow=el('div','display:flex;gap:6px;'); const inp=el('input','flex:1;padding:9px;border-radius:10px;border:1px solid #475569;background:#1e293b;color:#fff;'); inp.id='edName'; inp.value=st.u.n;
    nRow.appendChild(inp); nRow.appendChild(el('button',btnCss+'background:#059669;','Save',saveName)); card.appendChild(nRow); wrap.appendChild(card);
    const bot=el('div'); bot.appendChild(el('button',btnCss+'background:#4f46e5;width:100%;','🔐 Switch Account / Login & Signup',()=>{screen='auth';renderUI();}));
    bot.appendChild(el('button',btnCss+'background:#334155;width:100%;margin-top:8px;','⬅️ Back to Lobby / వెనుకకు',()=>{screen='menu';renderUI();}));
    wrap.appendChild(bot); root.appendChild(wrap);
  }
  else if(screen==='auth'){
    const f=el('div','background:#0f172a;border:1px solid #38bdf8;border-radius:18px;padding:18px;width:100%;max-width:360px;margin:auto;');
    f.appendChild(el('h2','color:#38bdf8;text-align:center;margin-bottom:10px;','LOGIN / SIGNUP'));
    const tabs=el('div','display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;');
    tabs.appendChild(el('button',btnCss+'background:'+(aMode==='login'?'#2563eb':'#1e293b'),'Login / లాగిన్',()=>{aMode='login';renderUI();}));
    tabs.appendChild(el('button',btnCss+'background:'+(aMode==='signup'?'#2563eb':'#1e293b'),'Signup / కొత్త ఖాతా',()=>{aMode='signup';renderUI();}));
    f.appendChild(tabs);
        if(aMode==='signup'){ const i1=el('input','width:100%;padding:10px;border-radius:10px;border:1px solid #475569;background:#1e293b;color:#fff;margin-bottom:10px;'); i1.id='inName'; i1.placeholder='Player Name / పేరు'; f.appendChild(i1); }
    const i2=el('input','width:100%;padding:10px;border-radius:10px;border:1px solid #475569;background:#1e293b;color:#fff;margin-bottom:10px;'); i2.id='inUser'; i2.placeholder='Email or Mobile / ఈమెయిల్'; f.appendChild(i2);
    const i3=el('input','width:100%;padding:10px;border-radius:10px;border:1px solid #475569;background:#1e293b;color:#fff;margin-bottom:12px;'); i3.id='inPass'; i3.type='password'; i3.placeholder='Password / పాస్‌వర్డ్'; f.appendChild(i3);
    f.appendChild(el('button',btnCss+'background:#059669;width:100%;','Continue to Game ▶',doAuth));
    f.appendChild(el('button',btnCss+'background:#334155;width:100%;margin-top:8px;','Play as Guest / గెస్ట్',()=>{screen='menu';renderUI();}));
    wrap.appendChild(f); root.appendChild(wrap);
  }
  else if(screen==='play'){
    const hud=el('div','position:fixed;inset:0;display:flex;flex-direction:column;justify-content:space-between;padding:12px;pointer-events:none;');
    const top=el('div','display:flex;justify-content:space-between;align-items:center;');
    const p1=el('span','background:rgba(15,23,42,0.85);border:1px solid #38bdf8;padding:7px 11px;border-radius:12px;font-weight:800;font-size:12px;','Score: 0 | 🪙 0'); p1.id='hScoreBox';
    const p2=el('span','background:rgba(15,23,42,0.85);border:1px solid #38bdf8;padding:7px 11px;border-radius:12px;font-weight:800;font-size:12px;',mode==='highway'?'🛣️ Highway':'⏱️ '+tLeft+'s'); p2.id='hTime';
    const rBtns=el('div','display:flex;gap:5px;pointer-events:auto;');
    rBtns.appendChild(el('button','border:none;background:#2563eb;color:#fff;padding:8px 10px;border-radius:10px;font-weight:800;','🎥 CAM',nextCam));
    rBtns.appendChild(el('button','border:none;background:#ef4444;color:#fff;padding:8px 10px;border-radius:10px;font-weight:800;','✖',()=>stopGame(false,'Race Exited')));
    top.appendChild(p1); top.appendChild(p2); top.appendChild(rBtns); hud.appendChild(top);
    const mid=el('div','display:flex;justify-content:space-between;align-items:center;');
    const spd=el('div','background:rgba(15,23,42,0.85);border:2px solid #38bdf8;border-radius:50%;width:64px;height:64px;display:flex;flex-direction:column;align-items:center;justify-content:center;');
    const sb=el('b','font-size:17px;color:#38bdf8;','140'); sb.id='spdVal'; spd.appendChild(sb); spd.appendChild(el('small','font-size:9px;','KM/H'));
    mid.appendChild(spd); mid.appendChild(el('span','background:rgba(15,23,42,0.85);border:1px solid #38bdf8;padding:6px 10px;border-radius:10px;font-size:11px;font-weight:700;',['View: Theater Chase','View: Cockpit Hood','View: Drone Aerial'][cam]));
    hud.appendChild(mid);
    const ctrls=el('div','display:grid;grid-template-columns:1fr 1.1fr 1fr;gap:10px;padding-bottom:10px;pointer-events:auto;');
    const bL=el('button','height:72px;background:rgba(255,255,255,0.16);border:2px solid rgba(255,255,255,0.4);border-radius:16px;color:#fff;font-size:18px;font-weight:900;','◀ LEFT',()=>steer(-1)); bL.ontouchstart=(e)=>{e.preventDefault();steer(-1);};
    const bN=el('button','height:72px;background:linear-gradient(135deg,#f43f5e,#ea580c);border:2px solid #fbbf24;border-radius:16px;color:#fff;font-size:14px;font-weight:900;','🔥 NITRO',nitro); bN.ontouchstart=(e)=>{e.preventDefault();nitro();};
    const bR=el('button','height:72px;background:rgba(255,255,255,0.16);border:2px solid rgba(255,255,255,0.4);border-radius:16px;color:#fff;font-size:18px;font-weight:900;','RIGHT ▶',()=>steer(1)); bR.ontouchstart=(e)=>{e.preventDefault();steer(1);};
    ctrls.appendChild(bL); ctrls.appendChild(bN); ctrls.appendChild(bR); hud.appendChild(ctrls); root.appendChild(hud);
  }
  else if(screen==='result'){
    const m=el('div','background:#1e293b;border:2px solid #38bdf8;border-radius:20px;padding:22px;width:100%;max-width:340px;margin:auto;text-align:center;');
    m.appendChild(el('h2','color:#fbbf24;margin-bottom:8px;',lastRes.w?'🏆 Victory!':'💥 Race Over'));
    m.appendChild(el('p','font-size:14px;margin-bottom:16px;white-space:pre-line;',lastRes.msg+'\nScore: '+Math.floor(score)+' | Earned: +'+rCoins+' Coins'));
    m.appendChild(el('button',btnCss+'background:#059669;width:100%;','Continue / కొనసాగండి',()=>{screen='menu';renderUI();}));
    wrap.appendChild(m); root.appendChild(wrap);
  }
  else if(screen==='rate'){
    const m=el('div','background:#1e293b;border:2px solid #38bdf8;border-radius:20px;padding:22px;width:100%;max-width:340px;margin:auto;text-align:center;');
    m.appendChild(el('h2','color:#fbbf24;','⭐ Rate Turbo Street 3D')); m.appendChild(el('p','font-size:13px;margin:8px 0;','మీ రేటింగ్ ఇచ్చి +50 కాయిన్స్ పొందండి!'));
    m.appendChild(el('div','font-size:28px;margin:12px 0;cursor:pointer;','⭐⭐⭐⭐⭐',doRate));
    m.appendChild(el('button',btnCss+'background:#334155;width:100%;','Close',()=>{screen='menu';renderUI();}));
    wrap.appendChild(m); root.appendChild(wrap);
  }
}
renderUI(); let tk=0;
function loop(){
  requestAnimationFrame(loop); const playing=(screen==='play'), gar=(screen==='gar');
  const sp=playing?(0.8*CARS[st.sel].s*(nit?1.65:1)):(gar?0:0.25);
  if(has3D){
    stripes.forEach(s=>{s.position.z+=sp;if(s.position.z>15)s.position.z-=150;}); props.forEach(p=>{p.position.z+=sp;if(p.position.z>15)p.position.z-=140;});
    if(rain.visible){rain.position.y-=0.7;if(rain.position.y<-10)rain.position.y=6;}
    if(gar){pCar.rotation.y+=0.025;camera.position.lerp(new THREE.Vector3(0,3.1,8),0.12);camera.lookAt(0,0.8,3.2);} else if(!playing){camera.position.lerp(new THREE.Vector3(0,5,9.2),0.1);camera.lookAt(0,1.2,-10);}
  }
  if(playing){
    score+=sp*0.6; const hBox=document.getElementById('hScoreBox'), svEl=document.getElementById('spdVal'); if(hBox) hBox.textContent='Score: '+Math.floor(score)+' | 🪙 '+rCoins; if(svEl) svEl.textContent=Math.round(135*CARS[st.sel].s*(nit?1.65:1));
    if(eOsc&&actx) try{eOsc.frequency.setTargetAtTime(nit?115:(62*CARS[st.sel].s),actx.currentTime,0.1);}catch(e){}
    if(has3D){
      const tx=lane*3.3, dx=tx-pCar.position.x; pCar.position.x+=dx*0.22; pCar.rotation.z=-dx*0.08;
      if(cam===0){camera.position.lerp(new THREE.Vector3(pCar.position.x*0.5,4.8,nit?10.5:9),0.12);camera.lookAt(pCar.position.x*0.4,1.2,-12);}
      else if(cam===1){camera.position.set(pCar.position.x,1.65,pCar.position.z-0.5);camera.lookAt(pCar.position.x,1.3,-25);}
      else{camera.position.lerp(new THREE.Vector3(0,14.5,11),0.12);camera.lookAt(0,0,-10);}
      if(mode==='police') cop.position.x+=(pCar.position.x-cop.position.x)*0.09; if(mode==='drag') rival.position.z=2+Math.sin(Date.now()*0.0035)*4;
      tk++; if(tk%42===0) spCn(); if(tk%68===0&&mode!=='rush') spTr();
      for(let i=cns.length-1;i>=0;i--){ const c=cns[i]; c.position.z+=sp; c.rotation.z+=0.1; if(Math.abs(c.position.z-pCar.position.z)<2.1&&Math.abs(c.position.x-pCar.position.x)<1.45){rCoins+=10;sfx('coin');scene.remove(c);cns.splice(i,1);} else if(c.position.z>14){scene.remove(c);cns.splice(i,1);} }
      for(let i=obs.length-1;i>=0;i--){ const o=obs[i]; o.position.z+=sp*0.62; if(Math.abs(o.position.z-pCar.position.z)<2.8&&Math.abs(o.position.x-pCar.position.x)<1.35){ if(nit){rCoins+=15;sfx('coin');scene.remove(o);obs.splice(i,1);} else{stopGame(false,'Crashed into highway traffic!');break;} } else if(o.position.z>15){scene.remove(o);obs.splice(i,1);} }
    }
  }
  if(has3D) renderer.render(scene,camera);
}
loop(); window.addEventListener('resize',()=>{if(!has3D)return;camera.aspect=window.innerWidth/window.innerHeight;camera.updateProjectionMatrix();renderer.setSize(window.innerWidth,window.innerHeight);});


