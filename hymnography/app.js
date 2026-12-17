const $=s=>document.querySelector(s),app=$('#app');
const S=JSON.parse(localStorage.fh||'{}'),save=()=>localStorage.fh=JSON.stringify(S);
const clauses=g=>g.split(/(?<=[,·.;:])\s+/).filter(x=>x.trim());
const toks=c=>c.split(/\s+/).filter(Boolean);
const shuf=o=>{let a=[...o];for(let n=0;n<9&&a.length>1&&a.join(' ')==o.join(' ');n++)for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const bare=w=>w.normalize('NFD').replace(/[\u0300-\u036f\u0342\u0343\u0313\u0314\u0345]/g,'').toLowerCase().replace(/[^α-ως]/g,'');
// syllables
const V='αεηιουω',DI=['αι','ει','οι','υι','αυ','ευ','ηυ','ου'];
function syllables(word){
  const ch=[...word.normalize('NFD')];const L=[];// letters with marks
  for(const c of ch){if(/[\u0300-\u036f\u0342\u0343\u0313\u0314\u0345]/.test(c)&&L.length)L[L.length-1].m+=c;else L.push({c,m:''})}
  const isV=l=>V.includes(l.c.toLowerCase());const nuc=[];
  for(let i=0;i<L.length;i++){if(!isV(L[i]))continue;
    if(i+1<L.length&&isV(L[i+1])&&DI.includes((L[i].c+L[i+1].c).toLowerCase())&&!/\u0308/.test(L[i+1].m)&&!/[\u0301\u0300\u0342]/.test(L[i].m)){nuc.push([i,i+1]);i++}else nuc.push([i,i])}
  if(!nuc.length)return[{t:word,a:0}];
  const cut=[0];for(let k=1;k<nuc.length;k++){const gap=nuc[k][0]-nuc[k-1][1]-1;const st0=nuc[k-1][1]+1,c1=L[st0]?.c.toLowerCase(),c2=L[st0+1]?.c.toLowerCase();cut.push(st0+(gap>1&&(c1==c2||'λμνργ'.includes(c1))?1:0))}
  return nuc.map((n,k)=>{const a=cut[k],b=k+1<nuc.length?cut[k+1]:L.length;const seg=L.slice(a,b);
    const acc=L.slice(n[0],n[1]+1).some(l=>/[\u0301\u0300\u0342]/.test(l.m));return{t:seg.map(l=>l.c+l.m).join('').normalize('NFC'),a:acc?1:0}});
}
function meterDefault(word){const s=syllables(word);let seen=0;s.forEach(x=>{if(x.a){if(seen)x.a=.5;seen=1}});return s}
function home(){app.innerHTML=`<p class="mut">Unmetered (N/M) Orthros canon troparia from the GOA Digital Chant Stand, plus practice texts. Pick a hymn.</p>`+
 TEXTS.map((t,i)=>`<div class="card" data-i="${i}"><b>${t.title}</b><br><span class="gr">${t.gr.slice(0,70)}…</span><br><small>${t.date||''} ${t.mode||''} ${t.model?'· N/M to '+t.model:''} ${S[t.id]?.lit?'· literal done':''}</small></div>`).join('');
 app.querySelectorAll('.card').forEach(c=>c.onclick=()=>open(+c.dataset.i,'read'))}
let cur,tab;
function open(i,tb){cur=TEXTS[i];tab=tb;S[cur.id]=S[cur.id]||{};render()}
function render(){const t=cur,st=S[t.id];const T={read:'Read',literal:'Literal',unscramble:'Unscramble',meter:'Meter',gloss:'Word gloss'};
 app.innerHTML=`<h3>${t.title}</h3><div class="tabs">${Object.entries(T).map(([k,v])=>`<button data-t="${k}" class="${k==tab?'on':''}">${v}</button>`).join('')}</div><div id="body"></div>`;
 app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;render()});({read,literal,unscramble,meter,gloss})[tab](t,st,$('#body'))}
function read(t,st,b){b.innerHTML=`<p class="gr">${t.gr}</p><details><summary>DCS English</summary><p>${t.en}</p></details>
 ${t.heirmos?.[0]?`<details><summary>Heirmos (model melody)</summary><p class="gr">${t.heirmos[0]}</p><p>${t.heirmos[1]}</p></details>`:''}<p class="mut"><a href="${t.url}" target="_blank">Open on the Digital Chant Stand</a></p>`}
function literal(t,st,b){st.lit=st.lit||{};const cs=clauses(t.gr);
 b.innerHTML=`<p class="mut">Unmetered and literal: keep Greek word order where English allows, one gloss per word, no smoothing. Then compare.</p>`+cs.map((c,i)=>`<div class="line"><div class="gr">${c}</div><textarea data-i="${i}">${st.lit[i]||''}</textarea></div>`).join('')+
 `<p><button id="cmp">Compare with DCS</button></p><div id="cmpo"></div>`;
 b.querySelectorAll('textarea').forEach(x=>x.oninput=()=>{st.lit[x.dataset.i]=x.value;save()});
 $('#cmp').onclick=()=>$('#cmpo').innerHTML=`<p><b>Yours:</b> ${cs.map((_,i)=>st.lit[i]||'…').join(' ')}</p><p><b>DCS:</b> ${t.en}</p><p class="mut">Ask: which words did the DCS reorder, merge, or drop? Which of your choices is more literal, and which sings better?</p>`}
function unscramble(t,st,b){const modes={orig:'Restore the Greek order',from:'From the English'};if(t.prose)modes.prose='Prose order (key)';
 const m=st.um&&modes[st.um]?st.um:'orig';const cs=(m=='prose'?t.prose:clauses(t.gr));st.ui=Math.min(st.ui||0,cs.length-1);const i=st.ui;const target=toks(cs[i]);
 let pool=shuf(target),built=[];
 b.innerHTML=`<div class="tabs">${Object.entries(modes).map(([k,v])=>`<button data-m="${k}" class="${k==m?'on':''}">${v}</button>`).join('')}</div>
 <p class="mut">${m=='prose'?'Rebuild the clause in plain prose order: subject, verb, object, modifiers after their heads. The hymn version is shown.':m=='from'?'Read the whole English, then rebuild this Greek clause.':'Rebuild the clause exactly as the hymnographer wrote it.'}</p>
 ${m=='prose'?`<p class="gr mut">${t.gr}</p>`:m=='from'?`<p>${t.en}</p>`:''}<p class="mut">Clause ${i+1} of ${cs.length}</p>
 <div class="slot" id="built"></div><div id="pool"></div><p><button id="chk">Check</button> <button id="rst">Reset</button> <button id="nx">Next clause</button></p><div id="res"></div>`;
 b.querySelectorAll('[data-m]').forEach(x=>x.onclick=()=>{st.um=x.dataset.m;st.ui=0;save();render()});
 const draw=()=>{$('#built').innerHTML=built.map((w,k)=>`<span class="tok" data-b="${k}">${w}</span>`).join('');$('#pool').innerHTML=pool.map((w,k)=>`<span class="tok" data-p="${k}">${w}</span>`).join('');
  b.querySelectorAll('[data-p]').forEach(x=>x.onclick=()=>{built.push(pool.splice(+x.dataset.p,1)[0]);draw()});
  b.querySelectorAll('[data-b]').forEach(x=>x.onclick=()=>{pool.push(built.splice(+x.dataset.b,1)[0]);draw()})};draw();
 $('#rst').onclick=()=>render();$('#nx').onclick=()=>{st.ui=(i+1)%cs.length;save();render()};
 $('#chk').onclick=()=>{const ok=built.map(bare).join(' ')==target.map(bare).join(' ');$('#res').innerHTML=ok?'<p class="ok">Correct.</p>':`<p class="bad">Not yet.</p><details><summary>Show answer</summary><p class="gr">${cs[i]}</p></details>`}}
function meter(t,st,b){st.met=st.met||{};const cs=clauses(t.gr);
 b.innerHTML=`<p class="mut">Accented syllable 1, unaccented 0, half-accented 0.5. Defaults come from the written accents (a second accent from an enclitic starts at 0.5). Tap a syllable to cycle 1 → 0.5 → 0.</p>`+
 cs.map((c,ci)=>{const ws=toks(c);return `<div class="line">`+ws.map((w,wi)=>{const k=ci+'.'+wi;const sy=meterDefault(w);const vals=st.met[k]||sy.map(x=>x.a);
  return `<span class="word">`+sy.map((x,si)=>`<span class="syl s${String(vals[si]).replace('.','')}" data-k="${k}" data-s="${si}" data-n="${sy.length}" data-d="${sy.map(y=>y.a)}">${x.t}<span class="v">${vals[si]}</span></span>`).join('')+`</span>`}).join('')+
  `<div class="code" id="c${ci}"></div></div>`}).join('')+`<p><button id="csv">Copy chart</button></p>`;
 const code=()=>cs.forEach((c,ci)=>{$('#c'+ci).textContent=toks(c).map((w,wi)=>(st.met[ci+'.'+wi]||meterDefault(w).map(x=>x.a)).join(' ')).join(' | ')});code();
 b.querySelectorAll('.syl').forEach(x=>x.onclick=()=>{const k=x.dataset.k;const v=st.met[k]||x.dataset.d.split(',').map(Number);const s=+x.dataset.s;v[s]=v[s]==1?.5:v[s]==.5?0:1;st.met[k]=v;save();render()});
 $('#csv').onclick=()=>navigator.clipboard?.writeText(cs.map((c,ci)=>c+'\n'+$('#c'+ci).textContent).join('\n\n'))}
function gloss(t,st,b){st.gl=st.gl||{};const ws=toks(t.gr);
 b.innerHTML=`<p class="mut">Word-by-word: gloss each word and note its form (e.g. "ἄνοιξον — open! aor. imper. 2sg"). Mark the main verb of each clause with * to see how the syntax is held together.</p>`+
 ws.map((w,i)=>`<div style="display:flex;gap:8px;align-items:center;margin:4px 0"><span class="gr" style="min-width:140px">${w}</span><input data-i="${i}" value="${(st.gl[i]||'').replace(/"/g,'&quot;')}" style="flex:1;font:inherit;padding:4px;border:1px solid var(--line);border-radius:6px"></div>`).join('');
 b.querySelectorAll('input').forEach(x=>x.oninput=()=>{st.gl[x.dataset.i]=x.value;save()})}
$('#home').onclick=e=>{e.preventDefault();home()};home();
