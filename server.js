// NEXUS AI local API proxy. Uses only Node's built-in modules; no npm dependencies.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');
const ROOT = __dirname;
const PORT = Number(process.env.PORT || 4173);
const MIME = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8', '.svg':'image/svg+xml' };
function send(res, status, data, type='application/json; charset=utf-8') { res.writeHead(status, {'Content-Type':type,'Cache-Control':'no-store'}); res.end(type.startsWith('application/json') ? JSON.stringify(data) : data); }
function readBody(req) { return new Promise((resolve,reject)=>{ let body=''; req.on('data',c=>{body+=c; if(body.length>12*1024*1024){reject(new Error('Request is too large'));req.destroy();}}); req.on('end',()=>{try{resolve(JSON.parse(body||'{}'));}catch{reject(new Error('Invalid JSON body'));}}); req.on('error',reject); }); }
function apiError(data, status) { const msg = data?.error?.message || data?.message || `Provider request failed (${status})`; return { error: msg }; }
async function providerFetch(url, key, payload) {
  const response = await fetch(url, { method:'POST', headers:{'Authorization':`Bearer ${key}`,'Content-Type':'application/json'}, body:JSON.stringify(payload) });
  const data = await response.json().catch(()=>({}));
  if(!response.ok) { const err = new Error(apiError(data,response.status).error); err.status=response.status; throw err; }
  return data;
}
const server = http.createServer(async (req,res)=>{
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if(req.method==='GET' && (url.pathname==='/' || url.pathname==='/index.html')) return send(res,200,fs.readFileSync(path.join(ROOT,'index.html'),'utf8'),'text/html; charset=utf-8');
  if(req.method==='GET' && ['/style.css','/script.js'].includes(url.pathname)) { const f=path.join(ROOT,url.pathname.slice(1)); return send(res,200,fs.readFileSync(f,'utf8'),MIME[path.extname(f)]); }
  if(req.method==='GET' && url.pathname==='/api/health') return send(res,200,{ok:true,proxy:'NEXUS local proxy'});
  if(req.method!=='POST' || !['/api/chat','/api/image'].includes(url.pathname)) return send(res,404,{error:'Not found'});
  const key = req.headers['x-openai-api-key'];
  if(!key || !/^sk-/.test(key)) return send(res,401,{error:'Add a valid API key in NEXUS Settings.'});
  try {
    const body = await readBody(req);
    if(url.pathname==='/api/chat') {
      if(typeof body.prompt!=='string' || !body.prompt.trim()) return send(res,400,{error:'A prompt is required.'});
      const payload = { model: body.model || 'gpt-6.1-sol', instructions: body.instructions || 'You are NEXUS AI, a helpful, clear, accurate assistant. Use concise explanations and format code in fenced code blocks. Do not claim to have performed actions you did not perform.', input: body.prompt, max_output_tokens: body.max_output_tokens || 3000 };
      if(body.webSearch) payload.tools=[{type:'web_search'}];
      const data = await providerFetch('https://api.openai.com/v1/responses',key,payload);
      let text = data.output_text || '';
      if(!text && Array.isArray(data.output)) text = data.output.flatMap(item=>item.content||[]).filter(c=>c.type==='output_text').map(c=>c.text).join('\n');
      return send(res,200,{text:text || 'The model returned no text.',id:data.id,usage:data.usage||null});
    }
    if(url.pathname==='/api/image') {
      if(typeof body.prompt!=='string' || !body.prompt.trim()) return send(res,400,{error:'Describe the image you want to create.'});
      const data = await providerFetch('https://api.openai.com/v1/images/generations',key,{model:body.model||'gpt-image-2',prompt:body.prompt,size:body.size||'1024x1024'});
      const item=data.data?.[0];
      if(!item) throw new Error('The image provider returned no image.');
      return send(res,200,{b64_json:item.b64_json||null,url:item.url||null,revised_prompt:item.revised_prompt||null});
    }
  } catch(error) { console.error('[NEXUS API]',error.message); return send(res,error.status||500,{error:error.message||'Unexpected server error'}); }
});
server.listen(PORT,'127.0.0.1',()=>console.log(`NEXUS AI is running at http://localhost:${PORT}`));
