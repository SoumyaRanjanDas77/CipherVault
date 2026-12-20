(function(root){
"use strict";
const enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true}), MAGIC=enc.encode("CVLT1"),SALT=16,IV=12,HEADER=5+SALT+IV,ITERATIONS=600000,MAX=20*1024*1024,OVERHEAD=8192;
const bytes=x=>x instanceof Uint8Array?x:new Uint8Array(x);
function join(...parts){const a=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let i=0;for(const p of parts){a.set(p,i);i+=p.length}return a}
function cleanName(name){return String(name||"recovered-file").split(/[\\/]/).pop().replace(/[\x00-\x1f\x7f]/g,"_").slice(0,200)||"recovered-file"}
function requireCrypto(provider){if(!provider?.subtle||!provider?.getRandomValues)throw Error("Web Crypto is unavailable. Open in a modern browser over HTTPS or localhost.");return provider}
async function keyFor(password,salt,usage,provider){const material=await provider.subtle.importKey("raw",enc.encode(password),"PBKDF2",false,["deriveKey"]);return provider.subtle.deriveKey({name:"PBKDF2",salt,iterations:ITERATIONS,hash:"SHA-256"},material,{name:"AES-GCM",length:256},false,[usage])}
async function encrypt(input,name,password,provider=root.crypto){
 provider=requireCrypto(provider);input=bytes(input);if(input.length>MAX)throw Error("The file exceeds the 20 MiB limit.");
 if(typeof password!=="string"||Array.from(password).length<12)throw Error("Use a passphrase of at least 12 characters.");
 const salt=provider.getRandomValues(new Uint8Array(SALT)),iv=provider.getRandomValues(new Uint8Array(IV));
 const header=join(MAGIC,salt,iv),meta=enc.encode(cleanName(name)),len=new Uint8Array(4);new DataView(len.buffer).setUint32(0,meta.length);
 const plain=join(len,meta,input),key=await keyFor(password,salt,"encrypt",provider);
 const cipher=await provider.subtle.encrypt({name:"AES-GCM",iv,additionalData:header,tagLength:128},key,plain);
 return join(header,new Uint8Array(cipher));
}
async function decrypt(input,password,provider=root.crypto){
 provider=requireCrypto(provider);input=bytes(input);
 if(input.length<HEADER+16+4||input.length>MAX+OVERHEAD||!MAGIC.every((v,i)=>input[i]===v))throw Error("Not a valid CipherVault v1 file.");
 if(typeof password!=="string"||!password.length)throw Error("Enter the original passphrase.");
 const header=input.slice(0,HEADER),salt=header.slice(5,5+SALT),iv=header.slice(5+SALT),key=await keyFor(password,salt,"decrypt",provider);
 let p;try{p=new Uint8Array(await provider.subtle.decrypt({name:"AES-GCM",iv,additionalData:header,tagLength:128},key,input.slice(HEADER)))}catch{throw Error("Decryption failed. The passphrase may be incorrect or the file may have been changed.")}
 if(p.length<4)throw Error("Invalid protected file contents.");
 const len=new DataView(p.buffer,p.byteOffset,p.byteLength).getUint32(0);
 if(len>1024||4+len>p.length||p.length-4-len>MAX)throw Error("Invalid protected file contents.");
 let name;try{name=cleanName(dec.decode(p.slice(4,4+len)))}catch{throw Error("Invalid protected file name.")}
 return {name,data:p.slice(4+len)};
}
const api={encrypt,decrypt,MAX,OVERHEAD,ITERATIONS};root.CipherVault=api;if(typeof module!=="undefined")module.exports=api;
})(globalThis);
