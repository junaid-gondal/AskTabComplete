const key=id=>"tab"+id;
async function origin(id){return (await chrome.storage.session.get(key(id)))[key(id)]}
async function off(id){
  await chrome.storage.session.remove(key(id));
  await chrome.action.setBadgeText({tabId:id,text:""}).catch(()=>{});
  await chrome.tabs.sendMessage(id,{action:"close"}).catch(()=>{});
}
async function open(id, url){
  if(!url || !/^https?:/.test(url) || await origin(id)!==new URL(url).origin)return off(id);
  try{
    await chrome.scripting.executeScript({target:{tabId:id},files:["widget.js"]});
    await chrome.action.setBadgeText({tabId:id,text:"ON"});
  }catch{
    await off(id);
    await chrome.action.setBadgeText({tabId:id,text:"!"}).catch(()=>{});
  }
}
chrome.action.onClicked.addListener(async tab=>{
  if(await origin(tab.id))return off(tab.id);
  if(!/^https?:/.test(tab.url||""))return chrome.action.setBadgeText({tabId:tab.id,text:"!"});
  await chrome.storage.session.set({[key(tab.id)]:new URL(tab.url).origin});
  await open(tab.id,tab.url);
});
chrome.tabs.onUpdated.addListener(async(id,change,tab)=>{
  if(change.status==="complete" && await origin(id))await open(id,tab.url);
});
chrome.tabs.onRemoved.addListener(id=>chrome.storage.session.remove(key(id)));
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
  if(!sender.tab || sender.frameId!==0)return;
  (async()=>{
    if(await origin(sender.tab.id)!==sender.origin)return {error:"Click AskTab to enable it."};
    if(msg.action==="check")return {enabled:true};
    const r=await fetch("http://127.0.0.1:8000/chat",{
      method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({context:msg.context,question:msg.question})
    });
    return r.ok?await r.json():{error:"Check the page length and try again."};
  })().then(reply).catch(()=>reply({error:"Start the local Python server and try again."}));
  return true;
});
