// Local publisher for the signed-in maintainer. No server dependencies.
import { createServer } from 'node:http';
import { randomBytes, createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { execFile, spawn } from 'node:child_process';
import { setTimeout as pause } from 'node:timers/promises';

const host = '127.0.0.1', port = 41739;
const origin = 'http://' + host + ':' + port;
const repo = 'repos/WEB-0/ht', limit = 768 * 1024;
const base = 'https://web-0.github.io/ht/';
const secret = randomBytes(32).toString('hex');
const app = readFileSync(new URL('./index.html', import.meta.url),'utf8')
  .replace('content="LOCAL_PUBLISHER_ONLY"', 'content="' + secret + '"');
const author = {name:'WEB-0',email:'67332835+WEB-0@users.noreply.github.com'};
let pending=false;
function gh(args,body='') {
  return new Promise((resolve,reject)=>{
    const proc=execFile('gh',['api','--hostname','github.com',...args],
      {timeout:35000, maxBuffer:4*1024*1024,env:{...process.env,GH_PROMPT_DISABLED:'1'}},
      (error,out,err)=>{
        if(!error) return resolve(out);
        const code=Number(/HTTP (\d{3})/.exec(err)?.[1]);
        reject(Object.assign(new Error('GitHub request failed'),{code}));
      });
    proc.stdin.on('error',()=>{});
    proc.stdin.end(body);
  });
}
async function publish(text){
  const id=createHash('sha256').update(text,'utf8').digest('base64url').slice(0,10);
  const path=repo+'/contents/p/'+id+'.txt';
  const get=async()=>{
    try{
      const old=await gh(['-H','Accept: application/vnd.github.raw+json',path+'?ref=links']);
      if(old!==text) throw Object.assign(new Error('ID collision'),{code:409});
      return true;
    }catch(e){ if(e.code===404)return false; throw e; }
  };
  if(await get())return {id,link:base+'?id='+id,existing:true};
  const json=JSON.stringify({
    message:'Publish HTML '+id,branch:'links',author,committer:author,
    content:Buffer.from(text).toString('base64')
  });
  // No "sha" parameter. Existing documents cannot be overwritten.
  try{await gh(['-X','PUT',path,'--input','-','--silent'],json)}
  catch(e){
    if(![409,422].includes(e.code))throw e;
    await pause(1200);
    if(!await get())throw e;
  }
  return {id,link:base+'?id='+id,existing:false};
}
const server=createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Frame-Options','DENY');
  res.setHeader('Content-Security-Policy',"frame-ancestors 'none'");
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  const send=(code,obj)=>{
    res.writeHead(code,{'Content-Type':'application/json; charset=utf-8'});
    res.end(JSON.stringify(obj));
  };
  if(req.headers.host!==host+':'+port)return send(403,{});
  if(req.method==='GET' && req.url==='/health')return send(200,{app:'linkdrop-v2'});
  if(req.method==='GET' && ['/','/handoff'].includes(req.url)){
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(app);return;
  }
  if(req.method!=='POST'||req.url!=='/publish')return send(404,{});
  if(req.headers.origin!==origin || req.headers['x-linkdrop-key']!==secret ||
      req.headers['content-type']!=='text/plain;charset=UTF-8' ||
      (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site']!=='same-origin'))
    return send(403,{error:'편집기 페이지를 새로 열어 주세요.'});
  if(pending)return send(429,{error:'이전 저장이 끝난 후 다시 시도하세요.'});
  pending=true;
  try{
    const chunks=[];let bytes=0;
    for await(const chunk of req){
      bytes+=chunk.length;
      if(bytes>limit)return send(413,{error:'768 KiB 이하의 파일을 선택하세요.'});
      chunks.push(chunk);
    }
    const text=new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks));
    if(!text.trim())return send(400,{error:'내용이 비어 있어요.'});
    const result=await publish(text);
    send(200,result);
  }catch(e){
    const reason=e.code===409?'같은 ID에 다른 문서가 있어요. 내용을 약간 바꿔서 다시 시도하세요.':
      [401,403,404].includes(e.code)?'GitHub CLI 로그인과 WEB-0/ht 쓰기 권한을 확인하세요.':
      'GitHub 저장을 확인하지 못했어요. 연결을 확인하고 다시 시도하세요.';
    send(502,{error:reason});
  }finally{pending=false}
});
function launch(){
  console.log('Linkdrop  '+origin+'/');
  if(process.argv.includes('--open'))spawn('open',[origin+'/'],{stdio:'ignore',detached:true}).unref();
}
server.on('error',async e=>{
  if(e.code==='EADDRINUSE'){
    try{
      const response=await fetch(origin+'/health',{redirect:'error',signal:AbortSignal.timeout(1200)});
      if((await response.json()).app==='linkdrop-v2'){launch();return}
    }catch{}
  }
  console.error('편집기를 시작하지 못했습니다. 41739 포트가 사용 중인지 확인하세요.');
  process.exitCode=1;
});
server.listen(port,host,()=>{
  launch();
  console.log('창을 닫거나 Control+C를 누르면 편집기가 종료됩니다. 이미 발급된 링크는 계속 열립니다.');
});
