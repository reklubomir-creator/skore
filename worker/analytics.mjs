const ORIGIN='https://skore.lubarek.cz';
const FIELDS=['opens','engaged','visible','active','score','draw','games'];
const CAPS=[1,1,120,120,300,100,100];
function response(body,status=200,extra={}){return new Response(body,{status,headers:{'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Cache-Control':'no-store','Content-Type':'text/plain; charset=utf-8',...extra}})}
export function validate(data){
 if(!data||Array.isArray(data)||typeof data!=='object'||Object.keys(data).length!==FIELDS.length)return null;
 const n=FIELDS.map((key,i)=>Number.isInteger(data[key])&&data[key]>=0&&data[key]<=CAPS[i]?data[key]:NaN);
 return n.every(Number.isFinite)&&n.some(Boolean)&&n[3]<=n[2]&&n[6]<=n[4]?n:null;
}
export default {async fetch(request,env){
 const path=new URL(request.url).pathname;
 if(path==='/health'&&request.method==='GET')return response(env.ANALYTICS?'ready':'not configured',env.ANALYTICS?200:503);
 if(path!=='/usage')return response('not found',404);
 if(request.headers.get('Origin')!==ORIGIN)return response('forbidden',403);
 if(request.method==='OPTIONS')return response(null,204);
 if(request.method!=='POST')return response('method not allowed',405);
 if(!request.headers.get('Content-Type')?.startsWith('text/plain'))return response('content type',415);
 try{
  const reader=request.body?.getReader();if(!reader)return response('bad request',400);
  const chunks=[];let size=0;
  while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>512){await reader.cancel();return response('too large',413)}chunks.push(value)}
  const all=new Uint8Array(size);let offset=0;for(const c of chunks){all.set(c,offset);offset+=c.byteLength}
  const values=validate(JSON.parse(new TextDecoder().decode(all)));if(!values)return response('invalid counts',400);
  if(!env.ANALYTICS)return response('not configured',503);
  env.ANALYTICS.writeDataPoint({indexes:['counter'],blobs:['v1'],doubles:values});
  return response(null,204);
 }catch{return response('invalid request',400)}
}};
