const json=(b,status=200)=>Response.json(b,{status,headers:{'Cache-Control':'no-store'}});
export default{async fetch(req,env){
  if(new URL(req.url).pathname!=='/api/sync')return env.ASSETS.fetch(req);
  if(!env.SYNC_KEY||env.SYNC_KEY.length<16)return json({error:'На сервере не задан SYNC_KEY (минимум 16 символов)'},503);
  if(req.headers.get('Authorization')!=='Bearer '+encodeURIComponent(env.SYNC_KEY))return json({error:'Неверный ключ'},401);
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS store(id INTEGER PRIMARY KEY,rev INTEGER NOT NULL,data TEXT NOT NULL)').run();
  const read=()=>env.DB.prepare('SELECT rev,data FROM store WHERE id=1').first();
  if(req.method==='GET'){const r=await read();return json(r?{rev:r.rev,data:JSON.parse(r.data)}:{rev:0})}
  if(req.method!=='PUT')return json({error:'Метод не поддерживается'},405);
  let body;try{body=await req.json()}catch(e){return json({error:'Неверный JSON'},400)}
  const data=JSON.stringify(body.data);
  if(!data||!Array.isArray(body.data.work)||!Number.isInteger(body.base))return json({error:'Неверные данные'},400);
  if(new TextEncoder().encode(data).length>1900000)return json({error:'Данные больше 1,9 МБ'},413);
  const q=body.base===0?env.DB.prepare('INSERT OR IGNORE INTO store VALUES(1,1,?1)').bind(data):env.DB.prepare('UPDATE store SET rev=rev+1,data=?1 WHERE id=1 AND rev=?2').bind(data,body.base);
  const res=await q.run();
  return res.meta.changes?json({rev:body.base+1}):json({error:'conflict'},409);
}};
