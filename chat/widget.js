import {demoRequest} from './demo-local.mjs';
const $ = id=>document.getElementById(id);
let config, busy=false, initialized=false, history=[], storageKey='', followLatest=true, hasSent=false;
const messages=$('messages');
const nearBottom=()=>messages.scrollHeight-messages.scrollTop-messages.clientHeight<=4;
let lastScrollTop=0;
function goLatest(){messages.scrollTop=messages.scrollHeight;lastScrollTop=messages.scrollTop;followLatest=true;$('latest').hidden=true;}
messages.addEventListener('scroll',()=>{
  const top=messages.scrollTop;
  if(nearBottom())followLatest=true;
  else if(top<lastScrollTop)followLatest=false;
  lastScrollTop=top;
  if(followLatest)$('latest').hidden=true;
});
$('latest').onclick=goLatest;
function toggle(open){$('chat').hidden=!open;$('launcher').hidden=open;$('launcher').setAttribute('aria-expanded',String(open));parent.postMessage({type:'studio:size',open},location.origin);if(open){if(followLatest)goLatest();if(window.matchMedia?.('(pointer: fine)').matches ?? true)$('input').focus();else $('close').focus();}else $('launcher').focus();}
$('launcher').onclick=()=>toggle(true);$('close').onclick=()=>toggle(false);
window.addEventListener('message',event=>{if(event.origin===location.origin && event.source===parent && event.data?.type==='apex:close')toggle(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape' && !$('chat').hidden)toggle(false);});
function renderMessage(item,role,text){
  if (role === 'bot' && text.includes('\n• ')) {
    text.split('\n\n').forEach((paragraph,index) => {
      const lines=paragraph.split('\n');
      const heading=document.createElement(index===0 ? 'strong' : 'p');
      heading.textContent=lines[0];
      item.append(heading);
      if (lines.slice(1).every(line=>line.startsWith('• ')) && lines.length>1) {
        const list=document.createElement('ul');
        lines.slice(1).forEach(line=>{const entry=document.createElement('li');entry.textContent=line.slice(2);list.append(entry);});
        item.append(list);
      } else if (lines.length>1) {
        const description=document.createElement('p');
        description.textContent=lines.slice(1).join('\n');
        item.append(description);
      }
    });
    return;
  }
  const lines=text.split('\n');
  if(role==='bot' && lines.length>1 && lines.every(line=>line.includes(' — '))){
    const list=document.createElement('dl');list.className='service-list';
    for(const line of lines){const split=line.indexOf(' — ');const row=document.createElement('div');row.className='service-row';const name=document.createElement('dt');name.textContent=line.slice(0,split);const price=document.createElement('dd');price.textContent=line.slice(split+3);row.append(name);row.append(price);list.append(row);}item.append(list);
  }else item.textContent=text;
}
function append(role,text,save=true){
  const follow=$('chat').hidden || followLatest;const top=messages.scrollTop;
  const item=document.createElement('div');item.className=`message ${role}`;renderMessage(item,role,text);messages.append(item);
  const beforeTrim=messages.scrollHeight;while(messages.children.length>80)messages.firstChild.remove();
  if(follow)goLatest();else{messages.scrollTop=Math.max(0,top-(beforeTrim-messages.scrollHeight));followLatest=false;$('latest').hidden=false;}
  if(save){history.push({role,text});history=history.slice(-80);try{sessionStorage.setItem(storageKey,JSON.stringify(history));}catch{}}
}
function sizeInput(){const input=$('input');input.style.height='auto';input.style.height=`${Math.min(input.scrollHeight+2,document.documentElement.clientHeight<480?68:100)}px`;if(followLatest)goLatest();}
$('input').addEventListener('input',sizeInput);
async function send(text){
  if(busy || !initialized || !text.trim())return;
  hasSent=true;$('suggestions').open=false;
  busy=true;$('send').disabled=true;$('quick').querySelectorAll('button').forEach(b=>b.disabled=true);$('input').value='';sizeInput();append('user',text);$('status').textContent='Помощник готовит ответ…';
  try{const res=await demoRequest('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:text}),signal:AbortSignal.timeout(25000)});const data=await res.json();if(!res.ok)throw new Error(data.error||'Не удалось получить ответ.');append('bot',data.text);$('status').textContent='';showAction(data.action,data.service);if(followLatest)goLatest();}
  catch(e){$('status').textContent=e.name==='TimeoutError'?'Ответ задерживается. Попробуйте ещё раз.':e.message==='Failed to fetch'?'Нет связи с сервером. Проверьте подключение.':e.message;}
  finally{busy=false;$('send').disabled=false;$('quick').querySelectorAll('button').forEach(b=>b.disabled=false);}
}
$('form').onsubmit=e=>{e.preventDefault();send($('input').value);};
$('send').type='button';$('send').onclick=()=>send($('input').value);
$('input').addEventListener('keydown',e=>{if(e.key==='Enter' && !e.shiftKey && !e.isComposing){e.preventDefault();send($('input').value);}});
let compact;
function adapt(){const next=document.documentElement.clientHeight<480;if(next!==compact){if(next)$('suggestions').open=false;else if(!hasSent)$('suggestions').open=true;compact=next;}sizeInput();}
window.addEventListener('resize',adapt);
if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{if(followLatest)goLatest();}).observe(messages);
function showAction(action,service) {
  const actions = $('actions');
  const label = config.actions[action];
  actions.replaceChildren();
  actions.hidden = !label;
  if (!label) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.onclick = () => {
    toggle(false);
    parent.postMessage({type: 'studio:action', action, service}, location.origin);
  };
  actions.append(button);
}
async function init(){try{
  const res=await demoRequest('/api/config');if(!res.ok)throw new Error();config=await res.json();$('company').textContent=config.company;$('mode').textContent=config.mode==='demo'?'Демо · заявки не отправляются':'ИИ · ответы могут содержать ошибки';
  for(const [key,css] of Object.entries({color:'accent',accentText:'accent-text',background:'background',surface:'surface',text:'text',muted:'muted',border:'border'})){if(config.theme[key])document.documentElement.style.setProperty(`--${css}`,config.theme[key]);}
  document.querySelector('.avatar').textContent=config.company.trim().slice(0,1);
  if(config.theme.logo){const img=document.createElement('img');img.src=config.theme.logo;img.alt='';document.querySelector('.avatar').replaceChildren(img);}
  storageKey=`studio:${config.company}:${config.mode}`;
  try{const saved=JSON.parse(sessionStorage.getItem(storageKey)||'[]');history=Array.isArray(saved)?saved.filter(m=>['user','bot'].includes(m.role)&&typeof m.text==='string'&&m.text.length<=6000).slice(-80):[];}catch{}
  if(history.length)history.forEach(m=>append(m.role,m.text,false));else append('bot',config.welcome);
  for(const q of config.quickReplies){const b=document.createElement('button');b.textContent=q;b.onclick=()=>send(q);$('quick').append(b);}
  initialized=true;adapt();
}catch{$('status').textContent='Не удалось загрузить помощника. Обновите страницу.';}}
init().finally(()=>document.getElementById('launcher').disabled=false);
