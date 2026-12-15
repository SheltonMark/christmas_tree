import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const midnight = Date.parse('2026-12-25T00:00:00+08:00');
const letter = {
  recipient: 'To:沈',
  lines: ['何其有幸，冬日相逢。','愿星光落满枝头，','美好向你奔赴而来，','圣诞快乐'],
  signature: 'From 马小布'
};
const files = new Map();
for (const name of ['index.html','winter.css','particles.js','winter.js','keepsake.js','scene.webp','greeting.webp']) {
  const types = {html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',webp:'image/webp'};
  files.set('/'+name, {type:types[name.split('.').pop()], data:readFileSync(new URL('./public/'+name,import.meta.url))});
}
files.set('/',files.get('/index.html'));

// The clock is injected only by local tests. No request parameter affects it.
export function createCard(clock=Date.now){
  return createServer((req,res)=>{
    const path=req.url.split('?')[0];
    const send=(code,type,data)=>{
      res.writeHead(code,{
        'Content-Type':type, 'Content-Length':Buffer.byteLength(data),
        'Cache-Control':type==='image/webp'?'private, max-age=86400':'private, no-store',
        'X-Robots-Tag':'noindex, nofollow, noarchive', 'X-Content-Type-Options':'nosniff',
        'Referrer-Policy':'no-referrer',
        'Content-Security-Policy':"default-src 'none'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'"
      });
      res.end(req.method==='HEAD'?undefined:data);
    };
    if(!['GET','HEAD'].includes(req.method))return send(405,'text/plain','');
    if(path==='/time'||path==='/letter'){
      const now=clock(), open=now>=midnight;
      const read=path==='/letter';
      const body=read&&open?letter:{now,midnight,open};
      return send(read&&!open?423:200,'application/json; charset=utf-8',JSON.stringify(body));
    }
    const item=files.get(path);
    if(!item)return send(404,'text/plain','');
    send(200,item.type,item.data);
  });
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const port=Number(process.env.PORT||42525);
  createCard().listen(port,'127.0.0.1',()=>console.log(`Christmas · http://127.0.0.1:${port}/`));
}
