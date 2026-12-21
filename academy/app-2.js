/* ---- herroepen ---- */
function wdP(ref){
 if(!AUTH.token){sessionStorage.setItem('dyz-back','#herroepen'+(ref?'/'+ref:''));return `<main class="legal"><h1>${LEGN.herroepen[LANG==='nl'?0:1]}</h1><p>${L('Log eerst in met het account waarmee je bestelde. Lukt dat niet? Mail ons dan op info@danyuzen.com met je naam, e-mailadres en bestelling. Dat telt ook als herroeping.','Log in first with the account you ordered with. Cannot do that? Email us at info@danyuzen.com with your name, email address and order. That also counts as a withdrawal.')}</p><p><a class="btn pri" href="#login">${L('Inloggen','Log in')}</a></p></main>`}
 const list=AUTH.orders.filter(o=>o.status==='paid'&&!o.withdrawal_at);
 const sel=list.find(o=>o.ref===ref)||(list.length===1?list[0]:null);
 if(!list.length)return `<main class="legal"><h1>${LEGN.herroepen[LANG==='nl'?0:1]}</h1><p>${L('Je hebt geen bestelling die je nog kan herroepen. Lees de <a href="#herroeping">uitleg</a> of mail ons op info@danyuzen.com.','You have no order you can still withdraw from. Read the <a href="#herroeping">explanation</a> or email us at info@danyuzen.com.')}</p></main>`;
 if(!sel)return `<main class="legal"><h1>${LEGN.herroepen[LANG==='nl'?0:1]}</h1><p>${L('Kies de bestelling die je wil herroepen.','Choose the order you want to withdraw from.')}</p>${list.map(o=>`<p><a class="btn" href="#herroepen/${o.ref}">${esc(o.invoice_no)} · ${esc(cTitle(o.course))}</a></p>`).join('')}</main>`;
 return `<main class="legal"><h1>${LEGN.herroepen[LANG==='nl'?0:1]}</h1>
 <p>${L('Je herroept de volgende bestelling. Je krijgt meteen een bevestiging per e-mail met datum en uur. Lees eerst de <a href="#herroeping">uitleg</a>.','You are withdrawing from the following order. You get an email confirmation with date and time straight away. Read the <a href="#herroeping">explanation</a> first.')}</p>
 <div class="sum"><div><span>${L('Bestelling','Order')}</span><span>${esc(sel.invoice_no)}</span></div><div><span>${L('Cursus','Course')}</span><span>${esc(cTitle(sel.course))}</span></div><div><span>${L('Bedrag','Amount')}</span><span>${money(sel.price_cents)}</span></div></div>
 <div class="fm" id="wd1"><button class="go" onclick="document.getElementById('wd1').hidden=true;document.getElementById('wd2').hidden=false">${L('Verder','Continue')}</button></div>
 <div class="fm" id="wd2" hidden><p><b>${L('Ben je zeker? Je kan dit niet ongedaan maken.','Are you sure? This cannot be undone.')}</b></p><button class="go" id="wdb" onclick="doWd('${sel.ref}')">${L('Herroeping nu bevestigen','Confirm withdrawal now')}</button></div><div id="wdr"></div></main>`;
}
async function doWd(ref){
 busy('wdb',true);const r=await api('POST','/api/orders/'+ref+'/withdraw',{confirm:true});const e=document.getElementById('wdr');
 if(r.status!==200){busy('wdb',false);e.innerHTML=`<p class="fmsg bad">${em(r.body.error)}</p>`;return}
 document.getElementById('wd2').hidden=true;await refreshMe();
 e.innerHTML=r.body.result==='refunded'?`<p class="fmsg ok">${L('Je herroeping is ontvangen. We betalen je binnen 14 dagen terug via dezelfde betaalmethode. Je toegang is gestopt. Een bevestiging is onderweg.','Your withdrawal was received. We refund you within 14 days by the same payment method. Your access has ended. A confirmation is on its way.')}</p>`:`<p class="fmsg ok">${L('We ontvingen je herroeping. Omdat je al een betaalde les opende, bekijken we je vraag persoonlijk en antwoorden we binnen 5 werkdagen. Een bevestiging is onderweg.','We received your withdrawal. Because you already opened a paid lesson, we will look at your request personally and reply within 5 working days. A confirmation is on its way.')}</p>`;
}

/* ---- voettekst ---- */
function ftHtml(){
 return `<div><b>DanYuZen CommV</b> · Tervantstraat 257, 3583 Paal (Beringen), ${L('België','Belgium')} · ${L('Ondernemingsnummer','Company no.')} BE 1019.352.907 · ${L('btw','VAT')} BE 1019.352.907 · <a href="mailto:info@danyuzen.com">info@danyuzen.com</a></div>
 <nav>${[...LEG,'herroepen'].map(k=>`<a href="#${k}">${LEGN[k][LANG==='nl'?0:1]}</a>`).join('')}<a href="#wachtlijst">${tt('wl')}</a>${vConsent()?`<a href="#" onclick="event.preventDefault();vSet(false);ftRefresh();toast(L('Toestemming voor video ingetrokken.','Video consent withdrawn.'))">${L('Videotoestemming intrekken','Withdraw video consent')}</a>`:''}</nav><div style="margin-top:8px">© 2026 DanYuZen CommV</div>`;
}

/* router */
function route(keep){
 const r=(location.hash||'#home').slice(1).split('/');
 document.documentElement.lang=LANG;
 document.querySelectorAll('.lang button').forEach(b=>b.classList.toggle('on',b.dataset.l===LANG));
 document.getElementById('nav').innerHTML=navHtml(r);
 document.getElementById('authlink').innerHTML=AUTH.token&&AUTH.user?`<a href="#account" class="${r[0]==='account'?'on':''}">👤 ${esc(AUTH.user.name||L('Account','Account'))}</a>`:`<a href="#login" class="${r[0]==='login'?'on':''}">${L('Inloggen','Log in')}</a>`;
 if(AUTH.token&&anyAccess()&&!LIB_LOADED&&!LIB_TRY)loadLib().then(()=>route(true));
 const pg=document.getElementById('pg'),sb=document.getElementById('sb'),wrap=document.getElementById('wrap');
 let side=null;
 if(LIB_BUSY&&(r[0]==='bb'||r[0]==='kk'||r[0]==='bib')){pg.innerHTML='<main><p class="hint">…</p></main>';return}
 if(r[0]==='bb'||r[0]==='kk'){
  const c=COURSES[r[0]];
  if(r[1]){const l=c.L.find(x=>x.id===r[1])||c.L[0];side=sidebar(c,l.id);pg.innerHTML=lessonP(c,l);
   if(!l.free&&hasAccess(c.key)&&!window._lo)api('POST','/api/lesson-open',{course:c.key,lesson:l.id});
   if(hasContent(l)){const ids=l.cards;if(TR.key!==r[0]+l.id||TR.lang!==LANG){TR={key:r[0]+l.id,lang:LANG,ids,idx:0,shown:false}};trDraw()}}
  else{side=sidebar(c,'');pg.innerHTML=overviewP(c)}
 } else if(r[0]==='bib'){if(['h1','k','j'].includes(r[1])&&!keep)LIB.deck=r[1];pg.innerHTML=libP();libList()}
 else if(r[0]==='voortgang')pg.innerHTML=progP();
 else if(LEG.includes(r[0]))pg.innerHTML=legalP(r[0]);
 else if(r[0]==='wachtlijst')pg.innerHTML=wlP();
 else if(r[0]==='wl-bevestig')pg.innerHTML=wlConfP(r[1]||'');
 else if(r[0]==='afmelden')pg.innerHTML=unsubP(r[1]||'');
 else if(r[0]==='login'){if(AUTH.token&&AUTH.user)location.hash='#account';else pg.innerHTML=loginP()}
 else if(r[0]==='verifieer')pg.innerHTML=verifyP(r[1]||'');
 else if(r[0]==='reset')pg.innerHTML=resetP(r[1]||'');
 else if(r[0]==='account')pg.innerHTML=accountP();
 else if(r[0]==='bestel'){pg.innerHTML=orderP(r[1]||'bb')}
 else if(r[0]==='bestelling')pg.innerHTML=orderStatusP(r[1]||'');
 else if(r[0]==='factuur')pg.innerHTML=invoiceP(r[1]||'');
 else if(r[0]==='herroepen')pg.innerHTML=wdP(r[1])
 else pg.innerHTML=homeP();
 document.getElementById('ft').innerHTML=ftHtml();
 wrap.className='wrap'+(side?' side':'');sb.hidden=!side;if(side)sb.innerHTML=side;
}
document.querySelectorAll('.lang button').forEach(b=>b.onclick=()=>{LANG=b.dataset.l;try{localStorage.setItem('dyz-lang',LANG)}catch(e){};TR.shown=false;route(true)});
window.addEventListener('hashchange',()=>{window.scrollTo(0,0);route()});(async()=>{document.getElementById('pg').innerHTML='<main><p class="hint">…</p></main>';await loadCatalog();if(AUTH.token){await refreshMe();if(AUTH.user)await pullProgress();await loadLib()}route()})();
