const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws');
const html=fs.readFileSync(path.join(__dirname,'index.html'));
const srv=http.createServer((q,r)=>{if(q.url==='/health'){r.end('ok');return}r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});r.end(html)});
const wss=new WebSocketServer({server:srv,maxPayload:4096});
const SP=[[-25,-25],[25,25],[-25,25],[25,-25]];let waiting=null;
const vec=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)?a:null,fin=v=>Number.isFinite(v)?v:0;
setInterval(()=>wss.clients.forEach(c=>{if(c.alive===false)return c.terminate();c.alive=false;c.ping()}),25000);
setInterval(()=>wss.clients.forEach(c=>{c.n=0}),1000);
const send=(s,o)=>{if(s&&s.readyState===1)s.send(JSON.stringify(o))};
function newRound(r){if(r.p[0].room!==r||r.p[1].room!==r)return;const i=Math.random()*4|0,j=(i+2)%4;r.frozen=false;send(r.p[0],{t:'round',me:SP[i],opp:SP[j]});send(r.p[1],{t:'round',me:SP[j],opp:SP[i]})}
function start(a,b){const r={p:[a,b],s:[0,0],frozen:false};a.room=b.room=r;a.idx=0;b.idx=1;send(a,{t:'match',id:0});send(b,{t:'match',id:1});newRound(r)}
wss.on('connection',ws=>{
 ws.alive=true;ws.n=0;ws.on('pong',()=>{ws.alive=true});
 ws.on('message',raw=>{if(++ws.n>400)return;let m;try{m=JSON.parse(raw)}catch{return}if(!m||typeof m!=='object')return;
  if(m.t==='join'){if(ws.room||waiting===ws)return;if(waiting&&waiting.readyState===1){const a=waiting;waiting=null;start(a,ws)}else waiting=ws;return}
  const r=ws.room;if(!r)return;const o=r.p[1-ws.idx];
  if(m.t==='s')send(o,{t:'opp',x:fin(m.x),y:fin(m.y),z:fin(m.z),yaw:fin(m.yaw),p:fin(m.p),w:m.w|0});
  else if(m.t==='hit'&&!r.frozen&&Number.isFinite(m.d))send(o,{t:'hit',d:Math.min(200,Math.max(0,m.d))});
  else if(m.t==='shot'){const a=vec(m.a),b=vec(m.b);if(a&&b)send(o,{t:'shot',a,b,c:Number(m.c)|0})}
  else if(m.t==='pad'){const p=vec(m.p),n=vec(m.n);if(p&&n)send(o,{t:'pad',p,n})}
  else if(m.t==='dead'&&!r.frozen){r.frozen=true;const k=1-ws.idx;r.s[k]++;r.p.forEach(p=>send(p,{t:'score',s:r.s,k}));
   if(r.s[k]>=5){r.p.forEach(p=>{send(p,{t:'over',w:k});p.room=null})}else setTimeout(()=>newRound(r),1200)}
 });
 ws.on('close',()=>{if(waiting===ws)waiting=null;const r=ws.room;if(r){const o=r.p[1-ws.idx];send(o,{t:'left'});o.room=null;ws.room=null}});
});
srv.listen(process.env.PORT||3000,'0.0.0.0',()=>console.log('The X server up'));
