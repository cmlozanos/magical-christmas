// Optional LAN relay. State stays on the screen; the relay holds one pending action.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {randomBytes}=require('node:crypto');
const host=process.env.HOST||'127.0.0.1';
const port=Number(process.env.PORT||4381);
const files={'index.html':'text/html','style.css':'text/css','app.js':'text/javascript','draw.js':'text/javascript','art.js':'text/javascript','messages.js':'text/javascript','playwrite-es.ttf':'font/ttf','remote.html':'text/html','remote.js':'text/javascript','OFL.txt':'text/plain'};
const token=randomBytes(24).toString('hex'),screen=randomBytes(24).toString('hex');
let pending=null,revision='',lastSeen=0,summary={};
const server=http.createServer((req,res)=>{
  res.setHeader('Cache-Control','no-store');res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('X-Frame-Options','DENY');
  function end(status,data=''){res.writeHead(status);res.end(data)}
  if(req.headers.host!==`${host}:${port}`)return end(403);
  const file=req.url==='/'?'index.html':req.url.slice(1);
  if(req.method==='GET'&&Object.hasOwn(files,file)){
    res.setHeader('Content-Type',files[file]+'; charset=utf-8');
    return end(200,fs.readFileSync(path.join(__dirname,'..',file)));
  }
  if(req.method!=='POST'||req.headers.origin!==`http://${host}:${port}`)return end(403);
  const auth=req.headers.authorization;
  if(file==='screen'&&auth===`Bearer ${screen}`){
    lastSeen=Date.now();
    revision=req.headers['x-step'];
    summary={turn:req.headers['x-turn'],paused:req.headers['x-paused']==='1',ready:req.headers['x-ready']==='1'};
    const action=pending?.revision===revision && Date.now()-pending.at<3000?pending.action:null;
    if(action)summary.ready=false;
    pending=null;
    return end(200,JSON.stringify({action}));
  }
  if(auth!==`Bearer ${token}`)return end(403);
  if(file==='status')return end(200,JSON.stringify({...summary,revision,online:Date.now()-lastSeen<3000}));
  if(!['next','pause','undo'].includes(file))return end(404);
  if(pending||!summary.ready||Date.now()-lastSeen>3000||req.headers['x-step']!==revision)return end(409);
  pending={action:file,revision,at:Date.now()};summary.ready=false;return end(202);
});
server.listen(port,host,()=>{
  console.log(`Pantalla: http://${host}:${port}/#screen=${screen}`);
  console.log(`Mando: http://${host}:${port}/remote.html#${token}`);
});
