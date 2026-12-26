const $=s=>document.querySelector(s), video=$('video'),msg=$('#status');
let key,id,blob,request;
function clearVideo(){
 video.pause();video.removeAttribute('src');video.load();
 if(blob)URL.revokeObjectURL(blob);
 blob=null;
}
async function show(mobile){
 request?.abort()
 const current=request=new AbortController()
 msg.textContent='Video wird geladen …'
 try{
 const res=await fetch('/vorschau/film/'+id+(mobile?'m':'')+'.bin',{signal:current.signal,cache:'no-store'})
 if(!res.ok||res.headers.get('Content-Type')?.includes('html'))throw new Error('missing')
 const data=new Uint8Array(await res.arrayBuffer())
 const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},key,data.slice(12))
 if(current.signal.aborted)return
 clearVideo()
 blob=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}))
 video.src=blob
 $('#gate').hidden=true
 $('#player').hidden=false
 $('#key').value=''
 $('#phone').setAttribute('aria-pressed',mobile)
 $('#wide').setAttribute('aria-pressed',!mobile)
 msg.textContent=''
 video.play().catch(()=>{})
 }catch(e){
 if(!current.signal.aborted)msg.textContent=e.name==='TypeError'?'Bitte prüfen Sie Ihre Internetverbindung.':'Vorschau nicht verfügbar. Bitte prüfen Sie den Code oder kontaktieren Sie mich.'
 }
}
$('form').onsubmit=async e=>{
 e.preventDefault()
 const code=$('#key').value.trim()
 if(!/^[a-zA-Z0-9_-]{22}$/.test(code)){msg.textContent='Bitte den vollständigen 22-stelligen Code einfügen.';return}
 const bytes=Uint8Array.from(atob(code.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
 $('form button').disabled=true
 try{
 key=await crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['decrypt'])
 id=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('')
 await show(matchMedia('(max-width:680px)').matches)
 }catch{msg.textContent='Bitte öffnen Sie die Seite in einem aktuellen Browser über HTTPS.'}
 finally{$('form button').disabled=false}
}
$('#wide').onclick=()=>show(false)
$('#phone').onclick=()=>show(true)
function closePreview(){
 request?.abort();clearVideo();key=id=null
 $('#player').hidden=true;$('#gate').hidden=false;$('#key').value='';msg.textContent=''
}
$('#leave').onclick=closePreview
window.addEventListener('pagehide',closePreview)
