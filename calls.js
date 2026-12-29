(function(){
const s=document.createElement('script');
s.src='https://meet.jit.si/external_api.js';
document.head.appendChild(s);

const style=document.createElement('style');
style.textContent=`
#b4call{position:fixed;inset:0;background:#000;z-index:100001;display:none;flex-direction:column}
#b4call.open{display:flex}
#b4callBar{background:#1f2c34;color:#fff;padding:12px;display:flex;justify-content:space-between;align-items:center;font-family:system-ui}
#b4hang{background:#e53935;color:#fff;border:0;border-radius:24px;padding:10px 22px;font-size:16px;cursor:pointer}
#b4meet{flex:1}`;
document.head.appendChild(style);

const w=document.createElement('div');
w.innerHTML=`<div id="b4call">
<div id="b4callBar"><b id="b4callTitle">مكالمة 📞</b><button id="b4hang">إنهاء ✕</button></div>
<div id="b4meet"></div></div>`;
document.body.appendChild(w);

let api=null;
function hash(str){
  let h=0;
  for(let i=0;i<str.length;i++)h=(h<<5)-h+str.charCodeAt(i)|0;
  return 'B4CHAT'+Math.abs(h)+str.length;
}
function start(video){
  if(!window.b4Room){alert('افتح شات الأول');return;}
  if(typeof JitsiMeetExternalAPI==='undefined'){alert('استنى ثانية وحاول تاني');return;}
  document.getElementById('b4call').classList.add('open');
  document.getElementById('b4callTitle').textContent=video?'مكالمة فيديو 🎥':'مكالمة صوتية 📞';
  api=new JitsiMeetExternalAPI('meet.jit.si',{
    roomName:hash(window.b4Room),
    parentNode:document.getElementById('b4meet'),
    userInfo:{displayName:window.b4Name||'B4'},
    configOverwrite:{
      startWithVideoMuted:!video,
      prejoinPageEnabled:false,
      disableDeepLinking:true
    },
    interfaceConfigOverwrite:{
      TOOLBAR_BUTTONS:['microphone','camera','hangup','chat','tileview']
    }
  });
  api.addEventListener('readyToClose',end);
}
function end(){
  if(api){api.dispose();api=null;}
  document.getElementById('b4call').classList.remove('open');
}
document.getElementById('b4hang').onclick=end;

function bind(){
  const v=document.getElementById('voiceCall');
  const c=document.getElementById('videoCall');
  if(v)v.onclick=()=>start(false);
  if(c)c.onclick=()=>start(true);
}
bind();
setInterval(bind,2000);
})();
