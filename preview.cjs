const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml'};
const server = http.createServer((req,res) => {
  let file;
  try { const url = new URL(req.url,'http://localhost'); file = path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname)); }
  catch { res.writeHead(400); return res.end('Bad request'); }
  if (!file.startsWith(root+path.sep)) {res.writeHead(403);return res.end('Forbidden');}
  fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);return res.end('Not found');}res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache'});res.end(data);});
});
server.on('error',err=>{console.error('Unable to start preview:',err.message);process.exitCode=1;});
server.listen(8766,'127.0.0.1',()=>console.log('Open http://localhost:8766 in your browser. Press Ctrl+C to stop.'));
