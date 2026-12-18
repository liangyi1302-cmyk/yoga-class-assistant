import {poses,poseById} from './poses.js';
import {createPoseAsset} from './assets.js';
const $=id=>document.getElementById(id), KEY='yoga-class-assistant-v1-courses';
const PHASES=['准备','热身','主题','整合','放松'];
const uid=()=>globalThis.crypto?.randomUUID?.()||`id-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const fresh=()=>({id:uid(),title:'未命名课程',targetMinutes:60,level:'初级',format:'私教',goal:'',equipment:'徒手',notes:'',items:[],createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()});
let current=fresh(),saved=loadSaved(),classIndex=0,remaining=0,running=false,timer=null,toastTimer,previewTime=0,previewPlaying=false,previewTimer=null,previewAnchor=0,classEndAt=0;
function loadSaved(){try{const a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a.filter(validCourse):[]}catch{return []}}
function validCourse(c){return c&&typeof c.id==='string'&&typeof c.title==='string'&&Array.isArray(c.items)&&c.items.length<=300&&c.items.every(i=>i&&typeof i.poseId==='string'&&Number.isInteger(i.seconds)&&i.seconds>=1&&i.seconds<=36000)}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(saved));return true}catch{notify('存储失败：请检查浏览器存储空间或隐私模式');return false}}
function notify(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2800)}
const fmt=s=>`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
const total=()=>current.items.reduce((a,b)=>a+b.seconds,0);
function syncForm(){current.title=$('courseTitle').value.trim()||'未命名课程';current.targetMinutes=Math.max(1,Math.min(600,Number($('targetMinutes').value)||60));current.level=$('courseLevel').value;current.notes=$('courseNotes').value;current.format=$('courseFormat').value;current.goal=$('courseGoal').value;current.equipment=$('courseEquipment').value}
function renderForm(){$('courseTitle').value=current.title;$('targetMinutes').value=current.targetMinutes;$('courseLevel').value=current.level;$('courseNotes').value=current.notes;$('courseFormat').value=current.format||'私教';$('courseGoal').value=current.goal||'';$('courseEquipment').value=current.equipment||'徒手';renderSequence()}
function renderSequence(){const s=total(),delta=current.targetMinutes*60-s;$('stats').textContent=`已编排 ${current.items.length} 个动作 · ${fmt(s)} / 目标 ${fmt(current.targetMinutes*60)} · ${delta===0?'恰好达到目标':delta>0?`还差 ${fmt(delta)}`:`超出 ${fmt(-delta)}`}`;const box=$('sequence');box.replaceChildren();if(!current.items.length){const el=document.createElement('div');el.className='empty';el.textContent='还没有体式，点击「添加体式」开始编排';box.append(el);return}current.items.forEach((item,i)=>{const p=poseById(item.poseId),el=document.createElement('div');el.className='seq-item';const info=document.createElement('div');const h=document.createElement('h3');h.textContent=`${i+1}. ${p?.name||'未知体式（已保留）'}`;const sm=document.createElement('small');sm.textContent=p?`${p.sanskrit} · ${p.category}`:item.poseId;const art=document.createElement("div");art.className="sequence-asset";createPoseAsset(p,art);info.append(art,h,sm);const phase=document.createElement('select');phase.setAttribute('aria-label','课程阶段');for(const name of PHASES){const o=document.createElement('option');o.textContent=name;phase.append(o)}phase.value=item.phase||'主题';phase.addEventListener('change',()=>{item.phase=phase.value;renderSequence()});info.append(phase);const ctrl=document.createElement('div');ctrl.className='seq-controls';const secs=document.createElement('input');secs.type='number';secs.min='1';secs.max='600';secs.value=String(Math.ceil(item.seconds/60));secs.title='动作时长（分钟）';secs.setAttribute('aria-label',`${p?.name||'体式'}时长（分钟）`);secs.addEventListener('change',()=>{const v=Number(secs.value);if(!Number.isInteger(v)||v<1||v>600){notify('动作时长必须为1–600分钟');secs.value=String(Math.ceil(item.seconds/60));return}item.seconds=v*60;renderSequence()});const btn=(label,fn,disabled=false)=>{const b=document.createElement('button');b.textContent=label;b.disabled=disabled;b.addEventListener('click',fn);ctrl.append(b)};ctrl.append(secs);btn('↑',()=>move(i,-1),i===0);btn('↓',()=>move(i,1),i===current.items.length-1);btn('删除',()=>{current.items.splice(i,1);renderSequence()});const note=document.createElement('div');note.className='seq-note';const inp=document.createElement('input');inp.placeholder='该体式教学备注（可选）';inp.value=item.note||'';inp.maxLength=500;inp.addEventListener('input',()=>item.note=inp.value);note.append(inp);el.append(info,ctrl,note);box.append(el)})}
function move(i,d){const j=i+d;if(j<0||j>=current.items.length)return;[current.items[i],current.items[j]]=[current.items[j],current.items[i]];renderSequence()}
function addPose(id){const p=poseById(id);if(!p)return;current.items.push({id:uid(),poseId:id,seconds:p.defaultSeconds,note:'',phase:'主题'});renderSequence();notify(`已添加：${p.name}`)}
function showTab(name){document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('hidden',x.id!==name));document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('active',x.dataset.tab===name));if(name==='saved')renderSaved();if(name==='library')renderLibrary()}
document.querySelectorAll('nav button').forEach(b=>b.addEventListener('click',()=>showTab(b.dataset.tab)));
const categories=[...new Set(poses.map(p=>p.category))];categories.forEach(c=>{const op=document.createElement('option');op.value=c;op.textContent=c;$('filterCategory').append(op)});
function match(p,q,c=''){q=q.trim().toLowerCase();return (!c||p.category===c)&&[p.name,p.sanskrit,p.english].some(v=>v.toLowerCase().includes(q))}
function renderLibrary(){const box=$('poseGrid');box.replaceChildren();const arr=poses.filter(p=>match(p,$('searchPose').value,$('filterCategory').value));for(const p of arr){const el=document.createElement('div');el.className='pose-card';const name=document.createElement('strong');name.textContent=p.name;const desc=document.createElement('small');desc.textContent=`${p.sanskrit} · ${p.category} · ${p.level}`;const tag=document.createElement('div');tag.className=`tag ${p.linyStatus==='approved'?'':'unreviewed'}`;tag.textContent=p.linyStatus==='approved'?'Liny V3.2 体式已验收':'Liny 素材未审核';const b=document.createElement('button');b.textContent='添加到当前课程';b.addEventListener('click',()=>{syncForm();addPose(p.id)});const art=document.createElement("div");art.className="library-asset";createPoseAsset(p,art);el.append(art,name,desc,tag,b);box.append(el)}if(!arr.length){box.textContent='没有匹配的体式'}}
$('searchPose').addEventListener('input',renderLibrary);$('filterCategory').addEventListener('change',renderLibrary);
function renderPicker(){const box=$('pickerList');box.replaceChildren();poses.filter(p=>match(p,$('pickerSearch').value)).forEach(p=>{const row=document.createElement('div');row.className='picker-item';const label=document.createElement('div');const strong=document.createElement('strong');strong.textContent=p.name;const sm=document.createElement('small');sm.textContent=`${p.sanskrit} · 默认${fmt(p.defaultSeconds)}`;label.append(strong,sm);const b=document.createElement('button');b.textContent='添加';b.addEventListener('click',()=>addPose(p.id));row.append(label,b);box.append(row)})}
$('addPose').addEventListener('click',()=>{$('pickerSearch').value='';renderPicker();$('poseDialog').showModal()});$('pickerSearch').addEventListener('input',renderPicker);$('closePoseDialog').addEventListener('click',()=>$('poseDialog').close());
for(const id of ['courseTitle','targetMinutes','courseLevel','courseNotes','courseFormat','courseGoal','courseEquipment'])$(id).addEventListener('input',()=>{syncForm();renderSequence()});
function save(){syncForm();current.updatedAt=new Date().toISOString();const i=saved.findIndex(x=>x.id===current.id);const snapshot=structuredClone(current);if(i<0)saved.unshift(snapshot);else saved[i]=snapshot;if(persist())notify('课程已保存到本浏览器')}
$('saveCourse').addEventListener('click',save);
function duplicate(){syncForm();current={...structuredClone(current),id:uid(),title:`${current.title}（副本）`,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),items:current.items.map(i=>({...i,id:uid()}))};renderForm();save();showTab('editor')}
$('duplicateCurrent').addEventListener('click',duplicate);
$('newCourse').addEventListener('click',()=>{if(current.items.length&&!confirm('新建课程将清空当前编辑区，未保存的修改会丢失。继续吗？'))return;current=fresh();renderForm();notify('已新建空白课程')});
function renderSaved(){const box=$('savedList');box.replaceChildren();if(!saved.length){const el=document.createElement('div');el.className='empty';el.textContent='尚无已保存课程';box.append(el);return}saved.forEach(c=>{const row=document.createElement('div');row.className='saved-item';const info=document.createElement('div');const strong=document.createElement('strong');strong.textContent=c.title;const sm=document.createElement('small');sm.textContent=`${c.items.length}个体式 · ${fmt(c.items.reduce((s,i)=>s+i.seconds,0))} · ${new Date(c.updatedAt).toLocaleString('zh-CN')}`;info.append(strong,sm);const actions=document.createElement('div');actions.className='actions';const mk=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.addEventListener('click',fn);actions.append(b)};mk('打开',()=>{current=structuredClone(c);renderForm();showTab('editor')});mk('复制',()=>{current=structuredClone(c);duplicate()});mk('删除',()=>{if(!confirm(`确定删除「${c.title}」吗？`))return;saved=saved.filter(x=>x.id!==c.id);if(persist()){renderSaved();notify('已删除课程')}});row.append(info,actions);box.append(row)})}
$('exportData').addEventListener('click',()=>{const blob=new Blob([JSON.stringify({format:'yoga-class-assistant',version:1,courses:saved},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='瑜伽课堂助手-课程备份.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
$('importData').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>5_000_000)throw Error('备份文件超过5MB');const data=JSON.parse(await file.text());if(data.format!=='yoga-class-assistant'||data.version!==1||!Array.isArray(data.courses)||data.courses.length>1000||!data.courses.every(validCourse))throw Error('文件格式或课程数据无效');if(!confirm(`导入${data.courses.length}套课程？相同ID的课程将被覆盖。`))return;const map=new Map(saved.map(c=>[c.id,c]));data.courses.forEach(c=>map.set(c.id,c));const next=[...map.values()];const old=saved;saved=next;if(!persist()){saved=old;return}renderSaved();notify('导入完成')}catch(err){notify(`导入失败：${err.message}`)}finally{e.target.value=''}});
// V1.1-B classroom player: preserve the V1 course data format.
const classTotal=()=>current.items.reduce((n,item)=>n+item.seconds,0);
function classElapsed(){return current.items.slice(0,classIndex).reduce((n,item)=>n+item.seconds,0)+Math.max(0,current.items[classIndex].seconds-remaining)}
function renderClassProgress(){
 const sum=classTotal(),elapsed=Math.min(sum,Math.max(0,classElapsed()));
 const pct=sum?Math.round(elapsed/sum*100):0;
 $('classProgress').textContent=`第 ${classIndex+1} / ${current.items.length} 个体式 · 已完成 ${pct}%`;
 $('classTotalProgress').textContent=`课程已进行 ${fmt(Math.floor(elapsed))} / ${fmt(sum)}`;
 $('classProgressFill').style.width=`${pct}%`;
 $('classProgressTrack').setAttribute('aria-valuenow',String(pct));
}
function stopTimer(){running=false;clearInterval(timer);timer=null;classIcon('classToggle','play','继续');clearTimeout(hideTimer)}
function loadClassPose(){
 stopTimer();const item=current.items[classIndex],p=poseById(item.poseId);
 remaining=item.seconds;$('classToggle').disabled=false;classIcon('classToggle','play','开始');
 $('classPoseName').textContent=p?.name||'未知体式';
 $('classPoseInfo').textContent=`${p?.sanskrit||item.poseId} · ${item.note||'暂无教学备注'}`;
 $('classClock').textContent=fmt(remaining);
 $('classNext').textContent=classIndex===current.items.length-1?'即将结束':`下一式：${poseById(current.items[classIndex+1]?.poseId)?.name||'未知体式'}`;
 createPoseAsset(p,$('classAsset'));
 $('classPrev').disabled=classIndex===0;
 $('classNextBtn').disabled=classIndex===current.items.length-1;
 renderClassProgress();
}
$('startClass').addEventListener('click',()=>{
 syncForm();if(!current.items.length){notify('请先添加至少一个体式');return}
 classIndex=0;$('classCourseTitle').textContent=current.title;
 loadClassPose();$('classDialog').showModal();
});
function completeClass(){
 stopTimer();remaining=0;$('classClock').textContent='00:00';
 $('classProgress').textContent='课程已完成 · 所有体式已结束';$('classNext').textContent='课程已结束';
 $('classTotalProgress').textContent=`课程已进行 ${fmt(classTotal())} / ${fmt(classTotal())}`;
 $('classProgressFill').style.width='100%';$('classProgressTrack').setAttribute('aria-valuenow','100');
 $('classToggle').disabled=true;classIcon('classToggle','check','已结束');setControlsVisible(true);
 notify('课程已完成，辛苦啦！');
}
function updateClassClock(){
 if(!running)return;
 remaining=Math.max(0,Math.ceil((classEndAt-Date.now())/1000));
 $('classClock').textContent=fmt(remaining);renderClassProgress();
 if(remaining<=0){
  stopTimer();
  if(classIndex<current.items.length-1){classIndex++;loadClassPose();beginClassTimer()}
  else completeClass();
 }
}
function beginClassTimer(){
 if(remaining<=0)return;
 clearInterval(timer);running=true;classEndAt=Date.now()+remaining*1000;
 classIcon('classToggle','pause','暂停');scheduleHide();timer=setInterval(updateClassClock,200);updateClassClock();
}
$('classToggle').addEventListener('click',()=>{
 if(running){updateClassClock();if(running)stopTimer();return}
 if(remaining<=0)remaining=current.items[classIndex].seconds;
 beginClassTimer();
});
$('classExtend').addEventListener('click',()=>{
 if($('classToggle').disabled)return;
 remaining+=30;if(running)classEndAt+=30000;
 $('classClock').textContent=fmt(remaining);renderClassProgress();notify('当前体式已延长30秒');
});
function jumpClass(direction){
 const next=classIndex+direction;if(next<0||next>=current.items.length)return;
 const wasRunning=running;classIndex=next;loadClassPose();if(wasRunning)beginClassTimer();
}
$('classPrev').addEventListener('click',()=>jumpClass(-1));
$('classNextBtn').addEventListener('click',()=>jumpClass(1));
$('classReset').addEventListener('click',()=>{const wasRunning=running;loadClassPose();if(wasRunning)beginClassTimer()});
$('closeClass').addEventListener('click',()=>{$('classDialog').close()});
// Alpha 3: immersive layout independent of native fullscreen support.
const classDialog=$('classDialog');
let fullscreenPending=false, immersiveSession=0, hideTimer;
const glyphs={play:'<path d="M8 5l12 7-12 7z"/>',pause:'<path d="M9 5v14M15 5v14"/>',prev:'<path d="M5 5v14M19 5l-11 7 11 7z"/>',next:'<path d="M19 5v14M5 5l11 7-11 7z"/>',reset:'<path d="M3 11a9 9 0 1 1 3 8M3 4v7h7"/>',extend:'<text x="12" y="16" text-anchor="middle" font-size="11" stroke="none" fill="currentColor">+30</text>',expand:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',shrink:'<path d="M3 8h5V3m13 5h-5V3M8 21v-5H3m13 5v-5h5"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',hide:'<path d="m3 3 18 18M10 5h2c6 0 10 7 10 7l-3 4M6 6l-4 6s4 7 10 7l3-1"/>',check:'<path d="m5 12 4 4 10-10"/>'};
function classIcon(id,key,label){const b=$(id);b.innerHTML=`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[key]}</svg>`;b.title=label;b.setAttribute('aria-label',label);}
for(const [id,key,label] of [['classPrev','prev','上一式'],['classNextBtn','next','下一式'],['classReset','reset','重置'],['classExtend','extend','增加30秒'],['classFullscreen','expand','全屏'],['closeClass','close','退出课堂'],['classReveal','eye','显示控制'],['classToggle','play','开始']])classIcon(id,key,label);
function scheduleHide(){clearTimeout(hideTimer);if(running&&classDialog.classList.contains('immersive')&&classDialog.classList.contains('controls-visible'))hideTimer=setTimeout(()=>{if(running)setControlsVisible(false)},5000);}
// Preserve hidden state across automatic pose changes; reserve space only when controls are visible.
function layoutClass(){const a=$('classAsset'),img=a.querySelector('img');const w=classDialog.clientWidth,h=classDialog.clientHeight;const ratio=img?.naturalWidth&&img?.naturalHeight?img.naturalWidth/img.naturalHeight:1.5;classDialog.classList.toggle('side-controls',w-h*ratio>=150&&w>=480);}
// Alpha 3.2: sample only the outer image edges; never alter the source asset.
let ambientKey='', ambientSlot=0;
function updateAmbient(){
 const asset=$('classAsset'), img=asset.querySelector('img');
 if(!img?.naturalWidth){if(asset.textContent.includes('正在加载'))return;}
 const key=img?.naturalWidth?img.src:'fallback';if(key===ambientKey)return;ambientKey=key;
 let colors=['#f3f5f0','#e9eee8','#f3f5f0','#e9eee8'];
 if(img?.naturalWidth){try{
  const c=document.createElement('canvas');c.width=c.height=32;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,32,32);
  const data=ctx.getImageData(0,0,32,32).data;
  const sample=(x,y)=>{let r=0,g=0,b=0;for(let j=y;j<y+4;j++)for(let i=x;i<x+4;i++){const k=(j*32+i)*4;r+=data[k];g+=data[k+1];b+=data[k+2];}return `rgb(${Math.round(r/16)},${Math.round(g/16)},${Math.round(b/16)})`};
  colors=[sample(0,0),sample(28,0),sample(0,28),sample(28,28)];
 }catch{/* neutral fallback */}}
 const layers=classDialog.querySelectorAll('.class-ambient > div');const next=1-ambientSlot;
 // Use a smooth four-corner field, not a blurred duplicate of the character.
 layers[next].style.background=`radial-gradient(ellipse at top right,${colors[1]},transparent 65%),radial-gradient(ellipse at bottom left,${colors[2]},transparent 65%),linear-gradient(145deg,${colors[0]},${colors[3]})`;
 layers[next].classList.add('active');layers[ambientSlot].classList.remove('active');ambientSlot=next;
}
new ResizeObserver(layoutClass).observe(classDialog);
$('classAsset').addEventListener('load',()=>{layoutClass();updateAmbient()},true);
new MutationObserver(()=>{layoutClass();updateAmbient()}).observe($('classAsset'),{childList:true,subtree:true,characterData:true});
$('classAsset').addEventListener('click',()=>{if(classDialog.classList.contains('immersive'))setControlsVisible(true)});
classDialog.addEventListener('click',e=>{if(e.target.closest('button'))scheduleHide()});
classDialog.addEventListener('keydown',scheduleHide);

function setControlsVisible(visible){
 classDialog.classList.toggle('controls-visible',visible);
 classIcon('classReveal',visible?'hide':'eye',visible?'隐藏控制':'显示控制');scheduleHide();
 $('classReveal').setAttribute('aria-expanded',String(visible));$('classControls').inert=classDialog.classList.contains('immersive')&&!visible;
}
function setImmersive(on){
 classDialog.classList.toggle('immersive',on);
 classIcon('classFullscreen',on?'shrink':'expand',on?'退出全屏':'全屏显示');
 setControlsVisible(on);
}
$('classReveal').addEventListener('click',()=>setControlsVisible(!classDialog.classList.contains('controls-visible')));
$('classDialog').addEventListener('close',()=>{
 stopTimer(); immersiveSession++; setImmersive(false);
 if(document.fullscreenElement===classDialog)document.exitFullscreen().catch(()=>{});
});
$('classFullscreen').addEventListener('click',async()=>{
 if(fullscreenPending)return;
 if(classDialog.classList.contains('immersive')){
  immersiveSession++; setImmersive(false);
  if(document.fullscreenElement===classDialog)try{await document.exitFullscreen()}catch{}
  return;
 }
 setImmersive(true); const session=++immersiveSession;
 if(!classDialog.requestFullscreen)return;
 fullscreenPending=true;
 try{await classDialog.requestFullscreen();
  if((!classDialog.open||session!==immersiveSession)&&document.fullscreenElement===classDialog)await document.exitFullscreen();
 }catch{/* CSS immersive mode remains available. */}
 finally{fullscreenPending=false;}
});
document.addEventListener('fullscreenchange',()=>{
 if(document.fullscreenElement===classDialog&&classDialog.open){
  if(!classDialog.classList.contains('immersive'))setImmersive(true);
 }else if(!fullscreenPending){setImmersive(false);}
});

// V1.1-A preview: timeline is derived from ordered clips, no video encoding.
const clipStart=i=>current.items.slice(0,i).reduce((n,x)=>n+x.seconds,0);
function previewIndex(t){let at=0;for(let i=0;i<current.items.length;i++){at+=current.items[i].seconds;if(t<at)return i}return Math.max(0,current.items.length-1)}
function stopPreview(){previewPlaying=false;clearInterval(previewTimer);previewTimer=null;$('previewToggle').textContent='▶ 播放'}
function renderPreview(){const sum=total(),t=Math.max(0,Math.min(previewTime,sum));previewTime=t;const idx=previewIndex(Math.min(t,Math.max(0,sum-0.001))),item=current.items[idx],pose=poseById(item?.poseId);$('previewName').textContent=pose?.name||'未知体式';$('previewMeta').textContent=`${item?.phase||'主题'} · ${idx+1}/${current.items.length} · ${item?.note||'暂无备注'}`;$('previewPosition').textContent=fmt(Math.floor(t));$('previewTotal').textContent=fmt(sum);$('previewSeek').max=String(sum);$('previewSeek').value=String(t);createPoseAsset(pose,$('previewAsset'));const frames=$('previewFrames');frames.replaceChildren();current.items.forEach((x,i)=>{const b=document.createElement('button');b.className='preview-frame'+(i===idx?' selected':'');b.style.flex=String(Math.max(x.seconds,30));b.textContent=poseById(x.poseId)?.name||'未知体式';b.title=`${x.phase||'主题'} · ${fmt(x.seconds)}`;b.addEventListener('click',()=>{stopPreview();previewTime=clipStart(i);renderPreview()});frames.append(b)});$('previewPrev').disabled=idx===0;$('previewNext').disabled=idx===current.items.length-1}
$('openPreview').addEventListener('click',()=>{syncForm();if(!current.items.length){notify('请先添加体式');return}previewTime=0;stopPreview();renderPreview();$('previewDialog').showModal()});
$('closePreview').addEventListener('click',()=>$('previewDialog').close());$('previewDialog').addEventListener('close',stopPreview);
$('previewSeek').addEventListener('input',e=>{stopPreview();previewTime=Number(e.target.value);renderPreview()});
$('previewPrev').addEventListener('click',()=>{stopPreview();previewTime=clipStart(Math.max(0,previewIndex(previewTime)-1));renderPreview()});
$('previewNext').addEventListener('click',()=>{stopPreview();previewTime=clipStart(Math.min(current.items.length-1,previewIndex(previewTime)+1));renderPreview()});
$('previewSpeed').addEventListener('change',()=>{if(previewPlaying)previewAnchor=performance.now()-previewTime*1000/Number($('previewSpeed').value)});
$('previewToggle').addEventListener('click',()=>{if(previewPlaying){stopPreview();return}if(previewTime>=total())previewTime=0;previewPlaying=true;$('previewToggle').textContent='暂停';previewAnchor=performance.now()-previewTime*1000/Number($('previewSpeed').value);previewTimer=setInterval(()=>{previewTime=Math.min(total(),(performance.now()-previewAnchor)*Number($('previewSpeed').value)/1000);renderPreview();if(previewTime>=total()){stopPreview();notify('预览结束')}},150)});

renderForm();renderLibrary();
