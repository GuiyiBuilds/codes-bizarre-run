export const json = (status, body, extra) => Response.json(body, {status, headers:{'Cache-Control':'no-store', ...extra}});
export const error = (status, code, extra) => json(status, {error:code}, extra);
export async function digest(value) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2,'0')).join('');
}
export async function takeLimit(db, scope, subject, seconds, max, now) {
  const start = Math.floor(now / seconds) * seconds, end = start + seconds;
  const result = await db.prepare(`INSERT INTO site_rate_limits(scope,subject_hash,window_start,count,expires_at) VALUES (?,?,?,1,?) ON CONFLICT(scope,subject_hash,window_start) DO UPDATE SET count=count+1 WHERE count < ?`).bind(scope,subject,start,end,max).run();
  return result.meta.changes ? 0 : end - now;
}
export async function sourceKey(db, request, now, seconds) {
  await db.prepare('INSERT OR IGNORE INTO site_internal_settings(key,value) VALUES (?,?)').bind('rate_salt',crypto.randomUUID()).run();
  const {value} = await db.prepare('SELECT value FROM site_internal_settings WHERE key=?').bind('rate_salt').first();
  return digest(JSON.stringify([value,Math.floor(now/seconds),request.headers.get('CF-Connecting-IP') || 'unknown']));
}
export async function contact(request, env) {
  if(request.method!=='POST') return error(405,'method_not_allowed',{Allow:'POST'});
  if(request.headers.get('Origin')!==new URL(request.url).origin) return error(403,'origin_not_allowed');
  if(request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json') return error(415,'unsupported_media_type');
  try {
    const db = env.DB, now = Math.floor(Date.now()/1000), key = await sourceKey(db,request,now,900);
    const retry = await takeLimit(db,'contact-source',key,900,5,now) || await takeLimit(db,'contact-total','global',3600,60,now);
    if(retry) return error(429,'rate_limited',{'Retry-After':String(retry)});
    const reader = request.body?.getReader();
    if(!reader) return error(400,'invalid_contact');
    const bytes = new Uint8Array(16384); let offset = 0;
    while(true) {
      const {done,value} = await reader.read();
      if(done) break;
      if(offset + value.byteLength > bytes.length) { await reader.cancel().catch(()=>{}); return error(413,'payload_too_large'); }
      bytes.set(value,offset); offset += value.byteLength;
    }
    let input; try { input=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,offset))); } catch {return error(400,'invalid_contact');}
    const message = typeof input?.message==='string' ? input.message.trim() : '';
    const email = typeof input?.email==='string' ? input.email.trim() : '';
    if(!message || message.length>3000 || (input?.email!=null && typeof input.email!=='string') || email.length>254 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) return error(400,'invalid_contact');
    const hex = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join('');
    const path = typeof input?.path === 'string' && input.path.startsWith('/') ? input.path.slice(0, 200) : '/contact/';
    const payload = JSON.stringify({ email, message });
    await db.prepare('INSERT INTO shipsite_contact_messages (id,path,payload,created_at) VALUES (?,?,?,?)').bind('msg_' + hex, path, payload, new Date(now * 1000).toISOString()).run();
    return json(201,{ok:true});
  } catch {return error(500,'contact_unavailable');}
}
