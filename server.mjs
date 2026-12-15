import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const midnight = Date.parse('2026-12-25T00:00:00+08:00');
const defaultLetter = JSON.parse(readFileSync(new URL('./letter.json', import.meta.url),'utf8'));
const types = {html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',webp:'image/webp',woff2:'font/woff2',mp3:'audio/mpeg'};
const files = new Map();
for (const name of ['index.html','winter.css','letter.css','particles.js','winter.js','keepsake.js','scene.webp','greeting.webp','wenkai.woff2','caveat.woff2','winter.mp3']) {
  files.set('/'+name, {type:types[name.split('.').pop()], data:readFileSync(new URL('./public/'+name,import.meta.url))});
}
files.set('/',files.get('/index.html'));

// The process chooses the clock and letter. Neither is controlled by URL parameters.
export function createCard(clock=Date.now,letter=defaultLetter){
  return createServer((req,res)=>{
    const path=req.url.split('?')[0];
    const send=(code,type,data)=>{
      res.writeHead(code,{
        'Content-Type':type, 'Content-Length':Buffer.byteLength(data),
        'Cache-Control':type.startsWith('image/')||type.startsWith('font/')||type==='audio/mpeg'?'private, max-age=86400':'private, no-store',
        'X-Robots-Tag':'noindex, nofollow, noarchive', 'X-Content-Type-Options':'nosniff',
        'Referrer-Policy':'no-referrer',
        'Content-Security-Policy':"default-src 'none'; img-src 'self' data:; font-src 'self'; media-src 'self'; style-src 'self'; script-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'"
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
    if(item.type==='audio/mpeg'){
      res.setHeader('Accept-Ranges','bytes');
      const range=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
      if(range && (range[1] || range[2])){
        const size=item.data.length;
        const start=range[1]?Number(range[1]):Math.max(0,size-Number(range[2]));
        const end=range[1]&&range[2]?Math.min(size-1,Number(range[2])):size-1;
        if(start>end){
          res.setHeader('Content-Range',`bytes */${size}`);
          return send(416,'text/plain','');
        }
        res.setHeader('Content-Range',`bytes ${start}-${end}/${size}`);
        return send(206,item.type,item.data.subarray(start,end+1));
      }
    }
    send(200,item.type,item.data);
  });
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const port=Number(process.env.PORT||42525);
  createCard().listen(port,'127.0.0.1',()=>console.log(`Christmas · http://127.0.0.1:${port}/`));
}
