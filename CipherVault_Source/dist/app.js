"use strict";
const $=id=>document.getElementById(id);
let mode="encrypt",selected=null,result=null,busy=false;
const pass=$("passphrase"),confirm=$("confirm"),input=$("file");
function size(n){return n<1024?n+" B":n<1024*1024?(n/1024).toFixed(1)+" KiB":(n/(1024*1024)).toFixed(2)+" MiB"}
function status(text,error=false){$("status").textContent=text;$("status").classList.toggle("error",error)}
function select(file){if(!file)return;if(file.size>(mode==="encrypt"?CipherVault.MAX:CipherVault.MAX+CipherVault.OVERHEAD)){status("The file is too large.",true);return}selected=file;$("file-info").hidden=false;$("drop-zone").hidden=true;$("file-name").textContent=file.name;$("file-size").textContent=size(file.size);status("")}
function unselect(){selected=null;input.value="";$("file-info").hidden=true;$("drop-zone").hidden=false}
function switchMode(next){if(busy)return;mode=next;unselect();pass.value="";confirm.value="";pass.type="password";$("visibility").textContent="Show";$("visibility").setAttribute("aria-pressed","false");status("");const encrypt=mode==="encrypt";
 for(const name of ["encrypt","decrypt"]){const active=mode===name;$("nav-"+name).classList.toggle("active",active);$(name+"-tab").classList.toggle("selected",active);$(name+"-tab").setAttribute("aria-pressed",String(active))}
 $("mode-title").textContent=encrypt?"Encrypt a file":"Decrypt a file";$("mode-description").textContent=encrypt?"Select a file and create a passphrase to protect it.":"Choose a CipherVault .cvault file and enter its original passphrase.";
 $("confirm-wrap").hidden=!encrypt;$("demo").hidden=!encrypt;$("process").textContent=encrypt?"Encrypt file":"Decrypt file";
 $("mode-warning").hidden=!encrypt;input.accept=encrypt?"":".cvault";
}
for(const n of ["encrypt","decrypt"]){$("nav-"+n).onclick=()=>switchMode(n);$(n+"-tab").onclick=()=>switchMode(n)}
input.onchange=()=>select(input.files[0]);
$("remove-file").onclick=()=>{if(!busy){unselect();status("")}};
$("drop-zone").ondragover=e=>{e.preventDefault();if(!busy)$("drop-zone").classList.add("drag")};
$("drop-zone").ondragleave=()=>$("drop-zone").classList.remove("drag");
$("drop-zone").ondrop=e=>{e.preventDefault();$("drop-zone").classList.remove("drag");if(!busy){if(e.dataTransfer.files.length!==1){status("Choose one file at a time.",true);return}select(e.dataTransfer.files[0])}};
$("demo").onclick=()=>{if(busy)return;select(new File(["CipherVault demonstration file.\nThis is sample data for an educational security project.\n"],"demo-notes.txt",{type:"text/plain"}));pass.value="";confirm.value="";status("Sample file loaded. Choose a demonstration passphrase.")};
$("visibility").onclick=()=>{const show=pass.type==="password";pass.type=show?"text":"password";$("visibility").textContent=show?"Hide":"Show";$("visibility").setAttribute("aria-pressed",String(show))};
function showResult(){const exists=!!result;$("empty-result").hidden=exists;$("result").hidden=!exists;if(!exists)return;$("result-heading").textContent=result.kind==="encrypted"?"File encrypted successfully":"Original file recovered";$("result-name").textContent=result.name;$("result-size").textContent=size(result.data.length);$("integrity").textContent=result.kind==="encrypted"?"Authentication tag added":"Authentication verified";$("download").textContent=result.kind==="encrypted"?"Download encrypted file":"Download recovered file";$("recover").hidden=result.kind!=="encrypted"}
$("clear-result").onclick=()=>{if(!busy){result=null;showResult();status("Output cleared.")}};
$("download").onclick=()=>{if(!result)return;const blob=new Blob([result.data],{type:"application/octet-stream"});const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=result.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),15000);status("Download requested.")};
$("recover").onclick=()=>{if(!result||result.kind!=="encrypted"||busy)return;const file=new File([result.data],result.name);switchMode("decrypt");select(file);status("Encrypted file selected. Enter the original passphrase.");pass.focus()};
function lock(state){busy=state;for(const id of ["process","nav-encrypt","nav-decrypt","encrypt-tab","decrypt-tab","remove-file","demo","file","passphrase","confirm","recover","clear-result"])$(id).disabled=state;$("process").textContent=state?"Processing…":mode==="encrypt"?"Encrypt file":"Decrypt file"}
$("process").onclick=async()=>{if(busy)return;if(!selected){status("Choose a file first.",true);return}if(!pass.value){status("Enter a passphrase.",true);return}if(mode==="encrypt"&&pass.value!==confirm.value){status("The passphrases do not match.",true);return}if(mode==="encrypt"&&Array.from(pass.value).length<12){status("Use at least 12 characters.",true);return}
 const current=selected,password=pass.value,operation=mode;lock(true);result=null;showResult();status("Processing locally. Please wait…");
 try{const data=new Uint8Array(await current.arrayBuffer());if(operation==="encrypt"){const cipher=await CipherVault.encrypt(data,current.name,password);result={kind:"encrypted",name:current.name+".cvault",data:cipher};status("Encryption complete. Download the protected file.")}else{const recovered=await CipherVault.decrypt(data,password);result={kind:"decrypted",...recovered};status("Decryption complete. Download the recovered file.")}showResult();pass.value="";confirm.value="";pass.type="password";$("visibility").textContent="Show";$("visibility").setAttribute("aria-pressed","false")}
 catch(e){status(e.message||"Operation failed.",true)}finally{lock(false)}};
if(!globalThis.crypto?.subtle)status("This browser does not offer Web Crypto here. Use HTTPS or localhost.",true);
