import {digest,error,json,sourceKey,takeLimit} from './contact.mjs';
const sessionKey='__Host-bizarre-session', bindingKey='__Host-bizarre-oauth', week=604800;
const encode=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const random=()=>encode(crypto.getRandomValues(new Uint8Array(32)));
const valid=value=>/^[A-Za-z0-9_-]{43}$/.test(value);
const cookie=(key,value,age)=>`${key}=${value}; Max-Age=${age}; Path=/; Secure; HttpOnly; SameSite=Lax`;
function read(req,key){return req.headers.get('Cookie')?.split(';').map(s=>s.trim()).find(s=>s.startsWith(key+'='))?.slice(key.length+1) ?? '';}
function redirect(location,cookies=[],extra={}){
  const headers=new Headers({Location:location,'Cache-Control':'no-store',...extra});
  for(const value of cookies) headers.append('Set-Cookie',value);
  return new Response(null,{status:302,headers});
}
export async function auth(req,env,path){
  const action=path.slice('/api/auth/'.length), method=action==='logout'?'POST':'GET';
  if(req.method!==method) return error(405,'method_not_allowed',{Allow:method});
  const ready=Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
  if(action==='config') return json(200,{sign_in_ready:ready});
  const db=env.DB,url=new URL(req.url),now=Math.floor(Date.now()/1000),session=read(req,sessionKey);
  const fail=(status,code,extra)=>req.headers.get('Accept')?.includes('text/html')?redirect('/?sign_in='+code,[],extra):error(status,code,extra);
  const limit=async max=>{
    const wait=await takeLimit(db,action,await sourceKey(db,req,now,600),600,max,now);
    return wait?{'Retry-After':String(wait)}:null;
  };
  try{
    if(action==='me'){
      const row=valid(session)?await db.prepare('SELECT google_sub FROM auth_sessions WHERE token_hash=? AND expires_at>?').bind(await digest(session),now).first():null;
      return json(200,{user:row?{id:row.google_sub}:null});
    }
    if(action==='logout'){
      if(req.headers.get('Origin')!==url.origin) return error(403,'origin_not_allowed');
      const retry=await limit(30);
      if(retry) return error(429,'rate_limited',retry);
      if(valid(session)) await db.prepare('DELETE FROM auth_sessions WHERE token_hash=?').bind(await digest(session)).run();
      return json(200,{ok:true},{'Set-Cookie':cookie(sessionKey,'',0)});
    }
    const callback=action==='google/callback';
    const state=url.searchParams.get('state')??'';
    if(callback&&!valid(state)) return fail(400,'invalid_oauth_state');
    if(!ready) return fail(409,'google_auth_not_configured');
    const retry=await limit(callback?20:10);
    if(retry) return fail(429,'rate_limited',retry);
    const redirectUri=new URL('/api/auth/google/callback',env.NEXT_PUBLIC_SITE_URL).href;
    if(!callback){
      const state=random(),binding=random(),verifier=random();
      await db.prepare('INSERT INTO auth_oauth_states VALUES (?,?,?,?)').bind(await digest(state),await digest(binding),verifier,now+600).run();
      const challenge=encode(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier)));
      const target=new URL('https://accounts.google.com/o/oauth2/v2/auth');
      target.search=new URLSearchParams({client_id:env.GOOGLE_CLIENT_ID,redirect_uri:redirectUri,response_type:'code',scope:'openid',state,code_challenge:challenge,code_challenge_method:'S256'});
      return redirect(target.href,[cookie(bindingKey,binding,600)]);
    }
    const binding=read(req,bindingKey);
    if(!valid(binding)) return fail(400,'invalid_oauth_state');
    const row=await db.prepare('DELETE FROM auth_oauth_states WHERE state_hash=? AND browser_binding_hash=? AND expires_at>? RETURNING code_verifier').bind(await digest(state),await digest(binding),now).first();
    if(!row) return fail(400,'invalid_oauth_state');
    const code=url.searchParams.get('code');
    if(!code||url.searchParams.has('error')) return fail(502,'google_sign_in_failed');
    const exchange=await fetch('https://oauth2.googleapis.com/token',{method:'POST',redirect:'manual',signal:AbortSignal.timeout(8000),body:new URLSearchParams({code,client_id:env.GOOGLE_CLIENT_ID,client_secret:env.GOOGLE_CLIENT_SECRET,redirect_uri:redirectUri,grant_type:'authorization_code',code_verifier:row.code_verifier})});
    if(!exchange.ok) return fail(502,'google_sign_in_failed');
    const {access_token}=await exchange.json();
    if(typeof access_token!=='string'||!access_token) return fail(502,'google_sign_in_failed');
    const identity=await fetch('https://openidconnect.googleapis.com/v1/userinfo',{redirect:'manual',signal:AbortSignal.timeout(8000),headers:{Authorization:`Bearer ${access_token}`}});
    if(!identity.ok) return fail(502,'google_sign_in_failed');
    const {sub}=await identity.json();
    if(typeof sub!=='string'||!sub) return fail(502,'google_sign_in_failed');
    const newSession=random();
    await db.prepare('INSERT INTO auth_sessions VALUES (?,?,?)').bind(await digest(newSession),sub,now+week).run();
    return redirect('/',[cookie(sessionKey,newSession,week),cookie(bindingKey,'',0)]);
  }catch{
    return action.startsWith('google/')?fail(502,'google_sign_in_failed'):error(500,'auth_unavailable');
  }
}
