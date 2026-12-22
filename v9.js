COL.splice(0,8,'#0072B2','#E69F00','#CC79A7','#56B4E9','#D55E00','#0B2A4A','#F0C808','#8A8D93');
I.movimientos='M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6';I.presupuesto='M5 20v-9M12 20V4M19 20v-6';
const BRAND={banc:['#FDDA24','#0E0F0C'],nu:['#820AD1','#fff'],rap:['#FF441F','#fff'],tc:['#FF441F','#fff'],glo:['#0B3BD1','#fff'],uala:['#FF3B6B','#fff'],usd:['#56B4E9','#fff'],inv:['#0E0F0C','#fff'],efe:['#9FE870','#0B2A4A']};
V.inicio=()=>{const tot=S.acc.reduce((s,a)=>s+(a.type=='credito'?Math.min(bal(a),0):bal(a))*(a.cur=='USD'?S.rate:1),0),o=debts().reduce((s,x)=>s+x.total,0),
inn=month().filter(m=>m.t=='ingreso'&&m.tag=='ingreso').reduce((s,m)=>s+cop(m),0),C=cats().map(c=>({...c,g:spent(c.n)})),out=C.reduce((s,c)=>s+c.g,0),
q=(t,n,p)=>`<button onclick="window.form({t:'${t}'})"><svg viewBox="0 0 24 24"><path d="${p}"/></svg>${n}</button>`;
return `<div class="hero"><span>Disponible, descontando tarjetas</span><b data-n="${tot}">${money(tot)}</b></div>
<div class="quick">${q('gasto','Gasto','M7 17L17 7M9 7h8v8')}${q('ingreso','Ingreso','M17 7L7 17M15 17H7V9')}${q('transf','Transferir','M4 8h15l-4-4M20 16H5l4 4')}</div>
<div class="split"><div><small>Entró este mes</small><b>${money(inn)}</b></div><div><small>Gastaste este mes</small><b>${money(out)}</b></div></div>
<h2>Mis cuentas</h2>${S.acc.map(a=>{const [bg,fg]=BRAND[a.id]||['#F1F2EC','#0B2A4A'],c=a.type=='credito';return `<div class="line" onclick="editAcc('${a.id}')"><span class="ic" style="background:${bg};color:${fg}">${esc(a.n[0])}</span><div class="g">${esc(a.n)}${c?'<small>Debes</small>':''}</div><b>${money(c?Math.max(-bal(a),0):bal(a),a.cur)}</b></div>`}).join('')}<p><button onclick="editAcc()">Agregar cuenta</button></p>
<h2>En qué se va</h2>${out?`<div class="stack">${C.filter(c=>c.g>0).map(c=>`<i style="--c:${c.c};flex:${c.g}"></i>`).join('')}</div>${C.filter(c=>c.g>0).map(c=>`<div class="line"><span class="dot" style="--c:${c.c}"></span><div class="g">${esc(c.n)}</div><b>${money(c.g)}</b></div>`).join('')}`:'<p>Registra un gasto y aquí verás cómo se reparte.</p>'}
<div class="line" onclick="go('deudas')"><div class="g">Te deben</div><b>${money(o)}</b></div><div class="line" onclick="go('renta')"><div class="g">Topes de renta ${year}</div><b>Ver</b></div>`};
