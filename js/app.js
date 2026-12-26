// The second tap of a double tap must not answer the next question or press what appears under the finger.
(function (options) {
  var last = null;
  document.addEventListener('click', function (e) {
    if (!e.isTrusted || !e.detail) return; // keyboard and scripts
    var quick = last && e.timeStamp - last.time < 400 && Math.abs(e.clientX - last.x) < 30 && Math.abs(e.clientY - last.y) < 30;
    if (quick && (e.target !== last.target || e.target.closest(options))) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    last = { time: e.timeStamp, x: e.clientX, y: e.clientY, target: e.target };
  }, true);
})('#options .option');
// Aura Color Studio: a disclosed, authored entertainment mapping.
(function(){
  'use strict';
  const ORDER=['ruby','ocean','golden','emerald','violet','crystal','nebula','obsidian'];
  const COLORS={ruby:'#e94255',ocean:'#3b82f6',golden:'#f5b82e',emerald:'#20b77a',violet:'#8b5cf6',crystal:'#cbd5e1',nebula:'#ec5aa7',obsidian:'#4b5563'};
  // Every color is the main color (3) of five answers and the side color (1) of five others.
  const QUESTIONS=[
    [['ruby',3],['obsidian',1],['ocean',3],['obsidian',1],['emerald',3],['golden',1],['nebula',3],['violet',1]],
    [['emerald',3],['nebula',1],['crystal',3],['ocean',1],['golden',3],['emerald',1],['obsidian',3],['crystal',1]],
    [['ruby',3],['obsidian',1],['crystal',3],['ocean',1],['golden',3],['nebula',1],['violet',3],['crystal',1]],
    [['golden',3],['ruby',1],['nebula',3],['ocean',1],['emerald',3],['crystal',1],['violet',3],['nebula',1]],
    [['ruby',3],['nebula',1],['ocean',3],['crystal',1],['violet',3],['emerald',1],['obsidian',3],['crystal',1]],
    [['nebula',3],['ruby',1],['ocean',3],['violet',1],['crystal',3],['emerald',1],['obsidian',3],['ruby',1]],
    [['emerald',3],['golden',1],['violet',3],['ocean',1],['golden',3],['ruby',1],['nebula',3],['violet',1]],
    [['obsidian',3],['ocean',1],['crystal',3],['emerald',1],['emerald',3],['golden',1],['golden',3],['ruby',1]],
    [['violet',3],['nebula',1],['ocean',3],['violet',1],['nebula',3],['golden',1],['ruby',3],['obsidian',1]],
    [['ruby',3],['golden',1],['ocean',3],['obsidian',1],['crystal',3],['emerald',1],['obsidian',3],['violet',1]]
  ];
  const TOTAL=40,LEAD=4;
  window.AuraStudioContract=Object.freeze({order:[...ORDER],questions:QUESTIONS.map(q=>q.map(x=>[...x])),points:[3,1],tieOrder:[...ORDER]});
  const scores=Object.fromEntries(ORDER.map(k=>[k,0])),emitted=new Set();let current=0,transitioning=false,completed=false,last=[],picks=[];
  const $=id=>document.getElementById(id),t=(key,fallback)=>window.i18n?.t?window.i18n.t(key,fallback):(fallback||key);
  function trackOnce(name){if(!emitted.has(name)){emitted.add(name);if(typeof gtag==='function')gtag('event',name)}}
  function show(id){document.querySelectorAll('.screen').forEach(x=>x.classList.remove('active'));$(id)?.classList.add('active');window.scrollTo({top:0,behavior:'smooth'})}
  function reset(){ORDER.forEach(k=>{scores[k]=0});current=0;transitioning=false;completed=false;last=[];picks=[]}
  function start(){reset();show('question-screen');render();trackOnce('aura_studio_start')}
  function render(){const n=current+1;$('progress-text').textContent=`${n} / ${QUESTIONS.length}`;$('progress-bar').style.width=`${current/QUESTIONS.length*100}%`;$('question-label').textContent=`${t('quiz.label','QUESTION')} ${n}`;$('question-text').textContent=t(`quiz.q${n}.text`,`Question ${n}`);const box=$('options');box.innerHTML='';for(let i=0;i<4;i++){const b=document.createElement('button');b.className='option';b.textContent=t(`quiz.q${n}.opt${i}`,`Option ${i+1}`);b.addEventListener('click',()=>answer(i,b));box.appendChild(b)}}
  function answer(index,selected){if(transitioning)return;transitioning=true;document.querySelectorAll('.option').forEach(b=>{b.disabled=true;b.classList.toggle('selected',b===selected)});const pairs=QUESTIONS[current].slice(index*2,index*2+2);picks.push(index);pairs.forEach(([key,value])=>{scores[key]+=value});setTimeout(()=>{current+=1;transitioning=false;if(current===5)trackOnce('aura_studio_halfway');if(current>=QUESTIONS.length)finish();else render()},220)}
  function rank(){return ORDER.map((key,index)=>({key,index,score:scores[key]})).sort((a,b)=>b.score-a.score||a.index-b.index)}
  function finish(){completed=true;last=rank();renderResult();show('result-screen');trackOnce('aura_studio_complete')}
  // Which of the ten answers are quoted, and which color never came up. Same answers, same reading.
  function read(){
    const answers=picks.map((option,q)=>({q,option,main:QUESTIONS[q][option*2][0],side:QUESTIONS[q][option*2+1][0]}));
    const top=last[0].key,runner=last[1].key,tied=last.filter(x=>x.score===last[0].score).map(x=>x.key);
    const first=(list,side)=>[...list].sort((a,b)=>(b.side===side)-(a.side===side)||a.q-b.q);
    const fromTop=first(answers.filter(x=>x.main===top),runner),fromRunner=first(answers.filter(x=>x.main===runner),top);
    const rest=answers.filter(x=>x.main!==top&&(x.side===top||x.side===runner));
    const evidence=[...new Set([...fromTop.slice(0,2),...fromRunner.slice(0,1),...fromTop.slice(2),...fromRunner.slice(1),...rest])].slice(0,3).sort((a,b)=>a.q-b.q);
    const off=answers.filter(x=>![x.main,x.side].some(c=>c===top||c===runner)).sort((a,b)=>scores[a.main]-scores[b.main]||a.q-b.q)[0];
    const never=last.filter(x=>x.key!==top&&x.key!==runner&&!answers.some(y=>y.main===x.key)).sort((a,b)=>a.score-b.score||a.index-b.index)[0];
    const gap=last[0].score-last[1].score,balance=tied.length>2?'many':tied.length===2?'tie':gap>=LEAD?'clear':'close';
    const pair=[last[0],last[1]].sort((a,b)=>a.index-b.index).map(x=>x.key).join('_');
    return{answers,top,runner,tied,evidence,off,never:never?.key,balance,pair};
  }
  const colorName=key=>t(`palette.${key}`,key);
  function make(tag,className,text){const el=document.createElement(tag);if(className)el.className=className;if(text)el.textContent=text;return el}
  function dot(key){const el=make('i','dot');el.style.background=COLORS[key];return el}
  // One picture for the page and the saved image: band area follows the points, small circles follow the answer order.
  function shapes(r){
    let sum=0;const bands=last.filter(x=>x.score).map(x=>{sum+=x.score;return{x:0,y:0,r:82*Math.sqrt(sum/TOTAL),fill:COLORS[x.key]}}).reverse();
    const beads=r.answers.map((x,i)=>{const angle=(i/r.answers.length-.25)*Math.PI*2;return{x:97*Math.cos(angle),y:97*Math.sin(angle),r:7,fill:COLORS[x.main]}});
    return[...bands,...beads];
  }
  function drawPalette(r){
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','-106 -106 212 212');
    shapes(r).forEach(s=>{const c=document.createElementNS(ns,'circle');c.setAttribute('cx',s.x.toFixed(2));c.setAttribute('cy',s.y.toFixed(2));c.setAttribute('r',s.r.toFixed(2));c.setAttribute('fill',s.fill);svg.appendChild(c)});
    $('palette-visual').replaceChildren(svg);
  }
  function answerItem(x){
    const li=make('li','answer'),quote=make('p','answer-pick'),tag=make('p','answer-tag');
    quote.appendChild(make('q','',t(`quiz.q${x.q+1}.opt${x.option}`)));
    [[x.main,3],[x.side,1]].forEach(([key,points])=>{const part=make('span');part.append(dot(key),`${colorName(key)} +${points}`);tag.appendChild(part)});
    li.append(make('p','answer-scene',t(`quiz.q${x.q+1}.text`)),quote,make('p','answer-note',t(`reading.answer.q${x.q+1}.opt${x.option}`)),tag);
    return li;
  }
  function renderResult(){
    if(!last.length){$('result-name').textContent='';$('result-summary').textContent='';$('result-balance').textContent='';['palette-visual','score-map','evidence-list','off-list'].forEach(id=>$(id).replaceChildren());['rare-text','today-top','today-runner','top-mean','runner-mean','top-score','runner-score'].forEach(id=>{$(id).textContent=''});return}
    const r=read();
    $('result-name').textContent=r.tied.length>1?r.tied.map(colorName).join(' · '):colorName(r.top);
    $('result-summary').textContent=t(`reading.pair.${r.pair}`);
    $('result-balance').textContent=t(`reading.balance.${r.balance}`);
    drawPalette(r);
    $('top-score').textContent=`${colorName(r.top)} · ${last[0].score}`;$('runner-score').textContent=`${colorName(r.runner)} · ${last[1].score}`;
    const place=r.tied.length>1?'result.top':'result.runner';$('runner-label').dataset.i18n=place;$('runner-label').textContent=t(place);
    $('top-mean').textContent=t(`reading.mean.${r.top}`);$('runner-mean').textContent=t(`reading.mean.${r.runner}`);
    $('score-map').replaceChildren(...last.map(x=>{const li=make('li'),bar=make('span','map-bar'),fill=make('i');fill.style.width=`${x.score/last[0].score*100}%`;fill.style.background=COLORS[x.key];bar.appendChild(fill);li.append(dot(x.key),make('span','map-name',colorName(x.key)),make('span','map-score',`${x.score} / ${TOTAL}`),bar);return li}));
    $('evidence-list').replaceChildren(...r.evidence.map(answerItem));
    $('off-list').replaceChildren(r.off?answerItem(r.off):make('li','answer',t('reading.offNone')));
    $('rare-text').textContent=t(`reading.rareText.${r.never||'none'}`);
    $('today-top').textContent=t(`reading.use.${r.top}`);$('today-runner').textContent=t(`reading.accent.${r.runner}`);
  }
  // Break into words where the language has spaces, and anywhere the browser would for Chinese and Japanese.
  function wrap(ctx,text,width){
    const lang=window.i18n?.currentLang||'en',lines=[];let line='';
    const parts=lang==='zh'||lang==='ja'?[...text]:text.split(/(?<= )/);
    parts.forEach(part=>{if(line&&ctx.measureText((line+part).trimEnd()).width>width&&!/^[、。，．：；！？」』）・ー]/.test(part)){lines.push(line.trimEnd());line=part}else line+=part});
    if(line)lines.push(line.trimEnd());return lines;
  }
  function fit(ctx,text,width,size,min,maxLines,font){for(;;size-=2){ctx.font=font(size);const lines=wrap(ctx,text,width);if(size<=min||(lines.length<=maxLines&&lines.every(l=>ctx.measureText(l).width<=width)))return{size,lines}}}
  function paintImage(){
    const r=read(),W=1080,H=1350,M=90,canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),css=getComputedStyle(document.documentElement),color=name=>css.getPropertyValue(name).trim();
    const head=getComputedStyle($('result-name')),body=getComputedStyle(document.body).fontFamily,headFont=s=>`${head.fontWeight} ${s}px ${head.fontFamily}`,bodyFont=s=>`500 ${s}px ${body}`;
    canvas.width=W;canvas.height=H;ctx.fillStyle=color('--t-bg');ctx.fillRect(0,0,W,H);
    ctx.strokeStyle=color('--x-rule');ctx.lineWidth=3;ctx.strokeRect(36,36,W-72,H-72);ctx.lineWidth=1;ctx.strokeRect(46,46,W-92,H-92);
    ctx.textAlign='center';ctx.textBaseline='alphabetic';
    const block=(text,y,size,min,lines,font,fill,gap)=>{const f=fit(ctx,text,W-M*2,size,min,lines,font);ctx.fillStyle=fill;f.lines.forEach(line=>{y+=f.size*gap;ctx.fillText(line,W/2,y)});return y};
    let y=block(t('result.kicker'),72,30,24,1,bodyFont,color('--t-accent-ink'),1.3);
    y=block($('result-name').textContent,y+12,76,44,2,headFont,color('--t-ink'),1.25);
    y=block($('result-summary').textContent,y+18,38,28,5,bodyFont,color('--t-body'),1.45);
    const shown=last.filter(x=>x.score),rows=Math.ceil(shown.length/2),legendTop=H-116-rows*46,space=legendTop-34-(y+34),scale=Math.min(space,600)/212,cy=y+34+space/2;
    shapes(r).forEach(s=>{ctx.beginPath();ctx.arc(W/2+s.x*scale,cy+s.y*scale,s.r*scale,0,Math.PI*2);ctx.fillStyle=s.fill;ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle=color('--t-ink');ctx.stroke()});
    ctx.textAlign='left';
    shown.forEach((x,i)=>{const left=i%2?W/2+20:M+10,top=legendTop+Math.floor(i/2)*46+22;ctx.beginPath();ctx.arc(left+12,top,12,0,Math.PI*2);ctx.fillStyle=COLORS[x.key];ctx.fill();ctx.lineWidth=2;ctx.stroke();const label=`${colorName(x.key)} · ${x.score}`,f=fit(ctx,label,W/2-M-80,29,20,1,bodyFont);ctx.fillStyle=color('--t-ink');ctx.fillText(label,left+38,top+f.size*.36)});
    ctx.textAlign='center';ctx.font=bodyFont(26);ctx.fillStyle=color('--t-muted');ctx.fillText('dopabrain.com/aura-reading',W/2,H-72);
    return canvas;
  }
  async function saveImage(){
    if(!last.length)return;
    try{
      if(document.fonts?.ready)await Promise.race([document.fonts.ready,new Promise(done=>setTimeout(done,1500))]); // a font server that never answers must not block saving
      const downloaded=SaveShare.download(SaveShare.png(paintImage()),'aura-color-studio.png');
      $('share-status').textContent=downloaded?t('image.saved'):'';trackOnce('aura_image_save');
    }catch(e){$('share-status').textContent=t('image.failed')}
  }
  async function share(){const data={title:t('app.title','Aura Color Studio'),text:t('share.text','Try this ten-scene color-palette game.'),url:'https://dopabrain.com/aura-reading/?lang='+document.documentElement.lang};try{if(navigator.share)await navigator.share(data);else if(await SaveShare.copy(`${data.text} ${data.url}`))$('share-status').textContent=t('share.success','Link copied.');else return;trackOnce('aura_share_success')}catch(e){if(e?.name!=='AbortError')$('share-status').textContent=t('share.unavailable','Sharing is unavailable.')}}
  function syncActions(){const l=window.i18n?.currentLang||'en';$('next-reflection')?.setAttribute('href',`/emotion-iceberg/?lang=${l}`);$('next-coffee')?.setAttribute('href',`/mbti-city/?lang=${l}`)}
  window.onLanguageChange=function(){window.i18n?.applyTranslations();syncActions();if($('question-screen')?.classList.contains('active')&&!transitioning)render();$('share-status').textContent='';renderResult()};
  function init(){$('start-btn')?.addEventListener('click',start);$('share-btn')?.addEventListener('click',share);$('image-btn')?.addEventListener('click',saveImage);$('lang-select')?.addEventListener('change',e=>window.i18n?.switchLang(e.target.value));$('next-reflection')?.addEventListener('click',()=>trackOnce('aura_reflection_click'));$('next-coffee')?.addEventListener('click',()=>trackOnce('aura_coffee_click'));$('retry-btn')?.addEventListener('click',()=>{if(!completed)return;reset();renderResult();$('share-status').textContent='';trackOnce('aura_studio_retry');show('start-screen')});const begun=Date.now(),wait=setInterval(()=>{if(window.i18n?.initialized||Date.now()-begun>2000){clearInterval(wait);syncActions();const loader=$('app-loader');if(loader){loader.classList.add('hidden');setTimeout(()=>{loader.style.display='none'},350)}document.body.dataset.auraStudioReady='true'}},50)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
