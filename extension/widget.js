(()=>{
  if(globalThis.askTabActive)return;
  globalThis.askTabActive=true;
  const host=document.createElement("div");
  host.style.cssText="all:initial;position:fixed;right:14px;bottom:16px;z-index:2147483647";
  document.body.append(host);
  const root=host.attachShadow({mode:"closed"});
  root.innerHTML=`<style>
  *{box-sizing:border-box;font:14px/1.45 system-ui;color:#183735}
  section{width:min(350px,92vw);background:#fff;border-radius:18px;box-shadow:0 12px 45px #09272940;overflow:auto;max-height:88vh;border:1px solid #dce8e7}
  header,form{display:flex;align-items:center;gap:8px;padding:12px}
  header,button{background:#075951;color:white}
  strong{flex:1;font-weight:650;font-size:16px;color:white}
  button{cursor:pointer;border:none;padding:8px 13px;border-radius:22px}
  header button{background:#ffffff20;padding:4px 10px}
  button:disabled{opacity:.55}
  small{display:block;color:#486562;font-size:12px;padding:9px 14px;background:#eff6f4}
  article{overflow:auto;max-height:36vh;padding:0 12px}
  p{white-space:pre-wrap;overflow-wrap:anywhere;padding:10px 12px;background:#eff4f4;border-radius:12px;margin:10px 0}
  .me{margin-left:25px;background:#ddf6e8}
  input{flex:1;width:0;padding:9px;border-radius:10px;border:1px solid #b6ccc9;background:white}
  #tips{padding:14px 14px 0}
  #tips button{background:#edf5f2;color:#075951;font-size:13px;margin:0 6px 6px 0}
  #tips button:hover{background:#d6eae4}
  input:focus{outline:2px solid #098378}
  </style><section><header><strong>AskTab &nbsp;·&nbsp; Page chat</strong>
  <button id="refresh" title="Reload page text" aria-label="Reload page text">↻</button>
  <button id="hide" aria-label="Minimize">−</button></header>
  <small></small><div id="tips"><button>Summarize this page</button><button>List key facts</button></div><article aria-live="polite"></article>
  <form><input aria-label="Question" maxlength="800" placeholder="Ask a question…" required><button>Send</button></form>
  </section><button id="open" hidden>Ask this page</button>`;
  const el=s=>root.querySelector(s), log=el("article"), input=el("input"), status=el("small");
  let current, version=0, context="";
  const url=()=>location.href;
  function busy(value){el("form button").disabled=input.disabled=value}
  function line(text,cls=""){
    const p=document.createElement("p");p.textContent=text;p.className=cls;log.append(p);
    log.scrollTop=log.scrollHeight;return p;
  }
  async function send(data){
    try{return await chrome.runtime.sendMessage(data)}
    catch{return {error:"Refresh the browser tab and restart the local server."}}
  }
  function load(){
    current=url();version++;log.replaceChildren();el("#tips").hidden=false;input.value="";
    host.remove();
    context=document.body.innerText.trim();
    document.body.append(host);
    const warning=!context?"No readable text. Try ↻ after loading.":context.length>60000?"Page exceeds 60,000 characters. Open a shorter page.":"";
    busy(Boolean(warning));
    status.textContent=warning||"Local · "+location.hostname+" · "+context.length+" characters";
  }
  function contextFromPage(){
    // The closed shadow tree keeps the chat out of the page text.
    host.remove();
    context=document.body.innerText.trim();
    document.body.append(host);
    if(!context||context.length>60000)load();
    else status.textContent="Local · "+location.hostname+" · "+context.length+" characters";
  }
  el("form").onsubmit=async e=>{
    e.preventDefault();
    if(current!==url())return load();
    contextFromPage();
    const question=input.value.trim(),id=version;
    if(!question||!context||input.disabled)return;
    el("#tips").hidden=true;line(question,"me");input.value="";busy(true);
    const pending=line("Reading…");
    const result=await send({action:"ask",context,question});
    if(id!==version||current!==url())return;
    pending.textContent=result?.answer||result?.error||"No response. Please retry.";
    log.scrollTop=log.scrollHeight;busy(false);input.focus();
  };
  for(const button of root.querySelectorAll("#tips button")){
    button.onclick=()=>{if(!input.disabled){input.value=button.textContent;el("form").requestSubmit()}};
  }
  el("#refresh").onclick=load;
  el("#hide").onclick=()=>{el("section").hidden=true;el("#open").hidden=false};
  el("#open").onclick=()=>{el("section").hidden=false;el("#open").hidden=true;input.focus()};
  const timer=setInterval(()=>{if(current!==url())load()},300);
  function closePanel(){
    clearInterval(timer);version++;context="";host.remove();
    chrome.runtime.onMessage.removeListener(receive);
    removeEventListener("pageshow",restore);
    globalThis.askTabActive=false;
  }
  function receive(msg){if(msg.action==="close")closePanel()}
  async function restore(e){
    if(e.persisted){
      if((await send({action:"check"}))?.enabled)load();
      else closePanel();
    }
  }
  chrome.runtime.onMessage.addListener(receive);
  addEventListener("pageshow",restore);
  load();
})();
