'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pretty=s=>s.replaceAll('_',' ').replace(/\b\w/g,c=>c.toUpperCase());
const seconds=n=>`${Number(n).toFixed(1)} s`;
let DATA,selectedSkill=2,selectedCase,preferredTask=null;
const initializedPanels=new Set(['skills']);
const titleMap={fold_clothes:'Cloth folding',organize_table:'Table organization',sweep_blocks:'Bimanual sweeping',fill_pen_holder:'Pen-holder organization',hang_mugs:'Mug hanging',match_and_pick_from_conveyor:'Conveyor matching'};
const taskTitle=t=>titleMap[t.slug]||pretty(t.slug);
const taskById=id=>DATA.tasks.find(t=>t.id===id);
const color=k=>DATA.modes[k].color;
const fact=(value,label)=>`<div><strong>${esc(value)}</strong><span>${esc(label)}</span></div>`;
function timeline(container,segments,total,fps,video){
 container.innerHTML=segments.map(([start,end,skill],i)=>`<button type="button" style="flex:${end-start};--color:${color(skill)}" data-index="${i}" data-skill="${skill}" title="Skill ${skill}: ${seconds(start/fps)} – ${seconds(end/fps)}" aria-label="Seek to Skill ${skill}, ${seconds(start/fps)} to ${seconds(end/fps)}">${(end-start)/total<.10?skill:`Skill ${skill}`}</button>`).join('');
 container.querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>{video.currentTime=segments[i][0]/fps;video.dispatchEvent(new Event('timeupdate'));}));
 return time=>{
  const frame=Math.max(0,Math.min(total-1,time*fps));
  const index=segments.findIndex(([a,b])=>a<=frame&&frame<b);
  container.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('active',i===index));
  return segments[Math.max(0,index)][2];
 };
}
function buildHero(){
 const cases=DATA.showcase.slice(0,3);
 $('heroVideos').innerHTML=cases.map((c,i)=>`<article class="demo-card"><div class="card-video"><video id="heroVideo${i}" controls muted playsinline loop preload="metadata" poster="${esc(c.poster)}" aria-label="Complete ${esc(taskTitle(taskById(c.task)))} demonstration"><source src="${esc(c.videos[0])}" type="video/mp4"></video><span class="video-caption">Complete demonstration</span></div><div class="card-body"><div class="card-topline"><h3>${esc(taskTitle(taskById(c.task)))}</h3><span class="current-skill" id="heroSkill${i}"></span></div><div class="skill-timeline" id="heroTimeline${i}"></div><div class="time-axis"><span>0 s</span><span>${seconds(c.length/DATA.fps)}</span></div></div></article>`).join('');
 cases.forEach((c,i)=>{
  const video=$(`heroVideo${i}`),label=$(`heroSkill${i}`);
  const update=timeline($(`heroTimeline${i}`),c.segments,c.length,DATA.fps,video);
  const sync=()=>{const k=update(video.currentTime);label.textContent=`Skill ${k}`;label.style.setProperty('--current-color',color(k));};
  video.addEventListener('timeupdate',sync);sync();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)video.play().catch(()=>{});else video.pause();}),{threshold:.65});observer.observe(video);
  }
 });
}
function drawTemplate(){
 const canvas=$('templateCanvas'),template=DATA.modes[selectedSkill].template;
 const width=canvas.clientWidth,height=145,ratio=Math.min(devicePixelRatio||1,2);
 if(!width)return;
 canvas.width=width*ratio;canvas.height=height*ratio;const ctx=canvas.getContext('2d');ctx.scale(ratio,ratio);ctx.clearRect(0,0,width,height);
 const rows=template[0].length,cols=template.length,left=27,top=3,plotWidth=width-left,plotHeight=height-6;
 const values=template.flat().map(Math.abs).sort((a,b)=>a-b),scale=values[Math.floor(values.length*.96)]||1;
 for(let x=0;x<cols;x++)for(let y=0;y<rows;y++){
  const value=template[x][y],magnitude=Math.min(1,Math.abs(value)/scale),base=value<0?[75,119,167]:[198,143,88];
  ctx.fillStyle=`rgb(${base.map(v=>Math.round(248+(v-248)*magnitude)).join(',')})`;
  ctx.fillRect(left+x*plotWidth/cols,top+y*plotHeight/rows,plotWidth/cols+.2,plotHeight/rows-.65);
 }
 ctx.strokeStyle='#c9d4dc';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(left-4,top+plotHeight/2);ctx.lineTo(width,top+plotHeight/2);ctx.stroke();
 ctx.fillStyle='#81909c';ctx.font='10px Arial';ctx.textAlign='center';ctx.save();ctx.translate(10,top+plotHeight/4);ctx.rotate(-Math.PI/2);ctx.fillText('Common',0,0);ctx.restore();ctx.save();ctx.translate(10,top+3*plotHeight/4);ctx.rotate(-Math.PI/2);ctx.fillText('Differential',0,0);ctx.restore();
}
function selectSkill(k,focusTask=null){
 selectedSkill=k;preferredTask=focusTask;
 const mode=DATA.modes[k];
 $('skillTabs').querySelectorAll('button').forEach(b=>b.setAttribute('aria-selected',String(Number(b.dataset.skill)===k)));
 $('skillTag').textContent=`Skill ${k}`;$('skillTag').style.setProperty('--color',mode.color);
 $('skillTitle').textContent=mode.title;$('skillDescription').textContent=mode.description;
 $('skillFacts').innerHTML=fact(mode.task_ids.length,'tasks covered')+fact(`${(mode.fraction*100).toFixed(1)}%`,'corpus frames')+fact(seconds(mode.duration_median),'median segment');
 drawTemplate();renderGallery();
}
function renderGallery(){
 const mode=DATA.modes[selectedSkill];
 const candidates=DATA.representatives.filter(r=>r.skill===selectedSkill);
 const priority=[preferredTask,9,17,34,1,12,27,8,4].filter(x=>x!==null);
 candidates.sort((a,b)=>{const ia=priority.indexOf(a.task),ib=priority.indexOf(b.task);return (ia<0?100+a.task:ia)-(ib<0?100+b.task:ib);});
 $('sharedGallery').innerHTML=candidates.slice(0,3).map(r=>`<article class="clip-card"><div class="card-video"><video controls muted playsinline loop preload="metadata" poster="${esc(r.poster)}" src="${esc(r.clip)}" aria-label="Skill ${selectedSkill} in ${esc(taskTitle(taskById(r.task)))}"></video><span class="clip-pill" style="--color:${mode.color}">Skill ${selectedSkill}</span></div><div class="clip-card-body"><h3>${esc(taskTitle(taskById(r.task)))}</h3><p>${seconds(r.seconds)} · complete motion segment</p></div></article>`).join('');
 $('galleryCaption').textContent=`The same learned skill appears across ${mode.task_ids.length} task${mode.task_ids.length===1?'':'s'}.`;
 $('moreTasks').innerHTML=mode.task_ids.filter(id=>!candidates.slice(0,3).some(r=>r.task===id)).map(id=>`<button class="task-chip" data-task="${id}">${esc(taskTitle(taskById(id)))}</button>`).join('');
 $('moreTasks').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{preferredTask=Number(b.dataset.task);renderGallery();}));
 $('playShared').textContent='Play together';
}
function buildSkills(){
 $('skillTabs').innerHTML=DATA.modes.map(m=>`<button type="button" role="tab" class="skill-tab" aria-selected="false" style="--color:${m.color}" data-skill="${m.id}"><span class="dot" aria-hidden="true"></span>Skill ${m.id}</button>`).join('');
 $('skillTabs').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>selectSkill(Number(b.dataset.skill))));
 $('playShared').addEventListener('click',()=>{
  const videos=[...document.querySelectorAll('#sharedGallery video')],playing=videos.some(v=>!v.paused);
  videos.forEach(v=>{if(playing)v.pause();else{v.currentTime=0;v.play().catch(()=>{});}});$('playShared').textContent=playing?'Play together':'Pause all';
 });selectSkill(2);
}
function selectEpisode(index){
 selectedCase=DATA.showcase[index];const c=selectedCase,video=$('episodeVideo'),task=taskById(c.task);
 $('taskTabs').querySelectorAll('button').forEach(b=>b.setAttribute('aria-selected',String(Number(b.dataset.index)===index)));
 $('episodeTitle').textContent=taskTitle(task);$('episodeInstruction').textContent=task.instruction;
 $('episodeFacts').innerHTML=fact(c.segments.length,'sustained segments')+fact(seconds(c.length/DATA.fps),'full duration')+fact('Held-out','demonstration');
 $('episodeFrames').innerHTML=c.keyframes.map((f,i)=>`<button class="frame-button" style="--color:${color(f.skill)}" data-phase="${i}" aria-label="Seek to Skill ${f.skill}"><img loading="lazy" src="${esc(f.image)}" alt="${esc(taskTitle(task))}, Skill ${f.skill}"><span>Skill ${f.skill}</span></button>`).join('');
 $('episodeFrames').querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>{video.currentTime=c.segments[i][0]/DATA.fps;video.dispatchEvent(new Event('timeupdate'));}));
 const update=timeline($('episodeTimeline'),c.segments,c.length,DATA.fps,video);
 $('episodeTicks').innerHTML=`<span>0 s</span><span>${seconds(c.length/DATA.fps)}</span>`;
 const sync=()=>{
  const k=update(video.currentTime);$('episodeSkill').textContent=`Skill ${k}`;$('episodeSkill').style.setProperty('--color',color(k));
  $('episodePlayhead').style.left=`${Math.min(100,video.currentTime*DATA.fps/c.length*100)}%`;
  $('episodeTime').textContent=`${seconds(video.currentTime)} / ${seconds(c.length/DATA.fps)}`;
  const index=c.segments.findIndex(([a,b])=>a<=video.currentTime*DATA.fps&&video.currentTime*DATA.fps<b);
  $('episodeFrames').querySelectorAll('button').forEach((b,i)=>b.classList.toggle('active',i===index));
 };
 video.ontimeupdate=sync;video.poster=c.poster;video.src=c.videos[Number($('episodeCamera').value)];video.load();sync();
}
function buildTemporal(){
 $('taskTabs').innerHTML=DATA.showcase.map((c,i)=>`<button role="tab" class="task-tab" aria-selected="false" data-index="${i}">${esc(taskTitle(taskById(c.task)))}</button>`).join('');
 $('taskTabs').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>selectEpisode(Number(b.dataset.index))));
 $('episodeCamera').addEventListener('change',()=>{const v=$('episodeVideo'),time=v.currentTime;v.src=selectedCase.videos[Number($('episodeCamera').value)];v.addEventListener('loadedmetadata',()=>{v.currentTime=Math.min(time,v.duration);},{once:true});v.load();});selectEpisode(0);
}
function drawProbabilities(canvas,c,time){
 const width=canvas.clientWidth,height=canvas.clientHeight,ratio=Math.min(devicePixelRatio||1,2);if(!width)return;
 canvas.width=width*ratio;canvas.height=height*ratio;const ctx=canvas.getContext('2d');ctx.scale(ratio,ratio);
 const left=24,right=6,top=6,bottom=17,w=width-left-right,h=height-top-bottom;
 ctx.strokeStyle='#e9edf0';ctx.lineWidth=1;ctx.fillStyle='#91a0ac';ctx.font='9px Arial';ctx.textAlign='right';
 [0,.5,1].forEach(y=>{const py=top+(1-y)*h;ctx.beginPath();ctx.moveTo(left,py);ctx.lineTo(left+w,py);ctx.stroke();ctx.fillText(y.toFixed(1),left-5,py+3);});
 for(let j=0;j<=4;j++){
  const x=left+j*w/4;ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x,top+h);ctx.stroke();
  if(j===0||j===4){ctx.textAlign=j===0?'left':'right';ctx.fillText(j===0?'0 s':seconds(c.seconds),x,height-2);}
 }
 for(let k=0;k<DATA.modes.length;k++){
  ctx.beginPath();ctx.strokeStyle=color(k);ctx.lineWidth=1.4;ctx.globalAlpha=.85;
  c.trace.forEach((t,i)=>{
   const x=left+t.step/c.control_steps*w,y=top+(1-t.probabilities[k])*h;
   if(i===0)ctx.moveTo(x,y);else{const previous=c.trace[i-1];ctx.lineTo(x,top+(1-previous.probabilities[k])*h);ctx.lineTo(x,y);}
  });
  if(c.trace.length){const last=c.trace[c.trace.length-1];ctx.lineTo(left+w,top+(1-last.probabilities[k])*h);}ctx.stroke();
 }
 ctx.globalAlpha=1;const x=left+Math.min(1,Math.max(0,time/c.seconds))*w;
 ctx.strokeStyle='#2d414f';ctx.lineWidth=1;ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x,top+h);ctx.stroke();ctx.setLineDash([]);
}
function buildExecution(){
 $('executionGrid').innerHTML=DATA.execution.map(c=>`<article class="execution-card" id="execution-${c.id}"><div class="card-video"><video controls muted playsinline preload="metadata" src="${esc(c.video)}" poster="${esc(c.poster)}" aria-label="Recorded successful ${esc(c.title)} simulation episode"></video><span class="video-caption">Closed-loop simulation</span></div><div class="execution-body"><h3>${esc(c.title)}</h3><p class="execution-metadata">Successful episode · ${c.switches} expert switches</p><div class="skill-timeline"></div><div class="probability-title"><span>Routing probabilities</span><span class="runtime-time">0.0 s</span></div><canvas role="img" aria-label="Five recorded routing probability traces"></canvas><div class="probability-legend">${DATA.modes.map(m=>`<span style="--color:${m.color}"><i></i>Skill ${m.id}</span>`).join('')}</div></div></article>`).join('');
 DATA.execution.forEach(c=>{
  const el=$(`execution-${c.id}`),video=el.querySelector('video'),canvas=el.querySelector('canvas');
  const update=timeline(el.querySelector('.skill-timeline'),c.segments,c.control_steps,c.control_fps,video);
  const sync=()=>{update(video.currentTime);el.querySelector('.runtime-time').textContent=seconds(video.currentTime);drawProbabilities(canvas,c,video.currentTime);};video.addEventListener('timeupdate',sync);sync();el.refresh=sync;
 });
}
function renderMatrix(){
 const query=$('matrixSearch').value.trim().toLowerCase();
 const tasks=DATA.tasks.filter(t=>`${taskTitle(t)} ${t.slug} ${t.instruction}`.toLowerCase().includes(query));
 $('coverageTable').innerHTML=`<thead><tr><th scope="col">Manipulation task</th>${DATA.modes.map(m=>`<th scope="col" style="color:${m.color}">Skill ${m.id}</th>`).join('')}</tr></thead><tbody>${tasks.map(t=>`<tr><td>${esc(taskTitle(t))}</td>${t.fractions.map((f,k)=>f>0?`<td class="matrix-cell"><button type="button" style="--color:${color(k)};--fraction:${f}" data-task="${t.id}" data-skill="${k}" aria-label="${esc(taskTitle(t))}, Skill ${k}: ${(100*f).toFixed(1)} percent. View a representative segment.">${(100*f).toFixed(1)}%</button></td>`:'<td class="matrix-cell zero">—</td>').join('')}</tr>`).join('')||'<tr><td colspan="6" class="empty-row">No matching tasks.</td></tr>'}</tbody>`;
 $('coverageTable').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{showExperimentPanel('skills');selectSkill(Number(b.dataset.skill),Number(b.dataset.task));$('robodojo-explorer').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}));
}
function showExperimentPanel(id,moveFocus=false){
 const valid=['skills','temporal','execution','coverage'];if(!valid.includes(id))return;
 for(const panelId of valid){
  const panel=$(panelId),active=panelId===id;panel.hidden=!active;
  if(!active)panel.querySelectorAll('video').forEach(v=>v.pause());
 }
 $('explorerTabs').querySelectorAll('button').forEach(b=>{
  const active=b.dataset.panel===id;b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;if(active&&moveFocus)b.focus();
 });
 if(!initializedPanels.has(id)){
  if(id==='temporal')buildTemporal();
  if(id==='execution')buildExecution();
  if(id==='coverage'){renderMatrix();$('matrixSearch').addEventListener('input',renderMatrix);}
  initializedPanels.add(id);
 }
 requestAnimationFrame(()=>{if(id==='skills')drawTemplate();if(id==='execution')DATA.execution.forEach(c=>$(`execution-${c.id}`)?.refresh?.());});
}
function buildExplorer(){
 const tabs=[...$('explorerTabs').querySelectorAll('button')];
 tabs.forEach((b,index)=>{
  b.addEventListener('click',()=>showExperimentPanel(b.dataset.panel));
  b.addEventListener('keydown',event=>{
   let next;if(event.key==='ArrowRight')next=(index+1)%tabs.length;else if(event.key==='ArrowLeft')next=(index+tabs.length-1)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else return;
   event.preventDefault();showExperimentPanel(tabs[next].dataset.panel,true);
  });
 });
 document.querySelectorAll('.mobile-nav a').forEach(a=>a.addEventListener('click',()=>a.closest('details').open=false));
}
async function init(){
 try{
  const response=await fetch('data/site.json');if(!response.ok)throw new Error(`Data request returned ${response.status}`);DATA=await response.json();
  const t=DATA.totals;$('dataStrip').innerHTML=fact(t.tasks,'training tasks')+fact(t.episodes.toLocaleString('en-US'),'demonstrations')+fact(t.skills,'learned skills')+fact('1.86M','frames');
  buildHero();buildSkills();buildExplorer();
  let resizeTimer;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{drawTemplate();if(initializedPanels.has('execution'))DATA.execution.forEach(c=>$(`execution-${c.id}`)?.refresh?.());},120);});
  document.addEventListener('error',event=>{const v=event.target;if(v.tagName!=='VIDEO')return;const card=v.closest('.card-video,.episode-video');if(card&&!card.querySelector('.video-error')){const msg=document.createElement('span');msg.className='video-error';msg.textContent='Unable to load this video. Please reload the page.';card.append(msg);}},true);
  $('pageStatus').textContent='';window.projectReady=true;
 }catch(error){console.error(error);$('pageStatus').textContent='The RoboDojo explorer could not be loaded. Please refresh the page.';window.projectError=String(error);}
}
init();
