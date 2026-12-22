
const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'public');
const key=process.env.YOUTUBE_API_KEY;
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml'};
http.createServer(async(req,res)=>{
 const u=new URL(req.url,'http://localhost');
  const json=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
   if(u.pathname==='/api/search'){
     if(req.method!=='GET')return json(405,{error:'Method not allowed'});
       if(!key)return json(503,{error:'Search is not configured. Set YOUTUBE_API_KEY on the server.'});
         const q=(u.searchParams.get('q')||'').trim().slice(0,150);
           if(!q)return json(400,{error:'Enter a song name.'});
             try{
                const api=new URL('https://www.googleapis.com/youtube/v3/search');
                   api.search=new URLSearchParams({part:'snippet',type:'video',videoEmbeddable:'true',maxResults:'12',q,key});
                      const r=await fetch(api,{signal:AbortSignal.timeout(12000)});const d=await r.json();
                         if(!r.ok)return json(502,{error:'YouTube search unavailable. Check API key and quota.'});
                            return json(200,{items:(d.items||[]).filter(x=>x.id.videoId).map(x=>({id:x.id.videoId,title:x.snippet.title,artist:x.snippet.channelTitle,thumb:x.snippet.thumbnails.medium?.url||''}))});
                              }catch{return json(502,{error:'Search service unavailable. Try again.'});}
                               }
                                if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end();}
                                 let name=u.pathname==='/'?'index.html':u.pathname.slice(1);
                                  if(!['index.html','style.css','app.js','terms.html','privacy.html'].includes(name)){res.writeHead(302,{Location:'/'});return res.end();}
                                   fs.readFile(path.join(root,name),(err,data)=>{if(err){res.writeHead(500);return res.end('File missing');}res.writeHead(200,{'Content-Type':types[path.extname(name)],'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin'});res.end(req.method==='HEAD'?undefined:data);});
                                   }).listen(process.env.PORT||3000,'0.0.0.0',()=>console.log('Music web running'));
                                   