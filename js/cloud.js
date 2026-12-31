/* Синхронизация: локальные данные главные, чужую версию без спроса не затираем */
const cloud=(()=>{
  const K='moi-ritm-sync';let c={},busy=false,seq=0,timer,state='';
  try{c=JSON.parse(localStorage.getItem(K))||{}}catch(e){}
  const keep=()=>{try{localStorage.setItem(K,JSON.stringify(c))}catch(e){}};
  const hasData=()=>['work','payments','workouts','journal','fitness','yoga','calendarNotes','bodyMeasurements','recoveryChecks'].some(k=>s[k]?.length);
  const show=t=>{state=t;const el=$('cloudState');if(el)el.textContent=t;mark()};
  const mark=()=>{let b=null;try{b=localStorage.getItem('moi-ritm-last-backup')}catch(e){}const stale=!b||(Date.now()-new Date(b))/864e5>14;document.querySelector('header [data-act="settings"]').classList.toggle('dot',c.token?!!c.conflict:hasData()&&stale)};
  async function api(method,body){
    const r=await fetch('./api/sync',{method,cache:'no-store',headers:{Authorization:'Bearer '+encodeURIComponent(c.token),'Content-Type':'application/json'},body:body&&JSON.stringify(body)});
    const d=await r.json().catch(()=>({error:'Сервер синхронизации недоступен'}));
    if(!r.ok&&r.status!==409)throw Error(d.error);return{status:r.status,...d};
  }
  function apply(d){
    s=sanitize({...blank(),...d.data});
    for(const k of ['work','payments','fitness','yoga','journal','adjustments','programs','yogaPrograms','bodyMeasurements','calendarNotes','workouts','recoveryChecks'])if(!Array.isArray(s[k]))s[k]=[];
    s.bodyProfile||={height:'',goal:'Набор мышечной массы'};
    localStorage.setItem(key,JSON.stringify(s));c.rev=d.rev;c.dirty=false;c.conflict=false;keep();render();
  }
  async function sync(force){
    if(!c.token||busy)return;busy=true;
    try{
      show('Синхронизация…');
      const remote=await api('GET');
      const changed=remote.rev!==(c.rev??0),first=c.rev==null;
      if(force==='pull'){if(remote.rev)apply(remote)}
      else if(force!=='push'&&remote.rev&&changed&&(first?hasData():c.dirty)){c.conflict=true;keep();show('Данные на устройстве и в облаке различаются. Выберите, какие оставить.');return}
      else if(force!=='push'&&remote.rev&&changed){if($('modal').open&&!first){show('Обновлю после закрытия окна');return}apply(remote)}
      else if(force==='push'||c.dirty||!remote.rev){
        const n=seq,res=await api('PUT',{base:remote.rev,data:s});
        if(res.status===409){c.conflict=true;keep();show('Облако изменилось. Повторите синхронизацию.');return}
        c.rev=res.rev;c.dirty=n!==seq;c.conflict=false;keep();
      }
      show('Синхронизировано '+new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'}));
    }catch(e){show('Не синхронизировано: '+(navigator.onLine?e.message:'нет сети'))}
    finally{busy=false;if(c.dirty&&!c.conflict&&state.startsWith('Синхр'))later()}
  }
  // Автоматическая облачная синхронизация временно отключена: приложение работает локально.
  // changed() по-прежнему отмечает локальные изменения, но не запускает сетевые запросы.
  const later=()=>{};
  // addEventListener('online',()=>sync());
  // document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
  return{changed(){seq++;c.dirty=true;keep();later();mark()},sync,mark,
    connect(token){c={token,dirty:false};keep();return sync()},
    off(){c={};keep();show('Отключено')},
    info:()=>({on:!!c.token,state})};
})();
