// All messages stay in this browser tab. No network requests, AI or real lead submission.
import data from './demo-data.mjs';
import {demoReply} from './demo-core.mjs';
let windowStart=0,count=0;
const response=(status,body)=>({ok:status>=200&&status<300,status,json:async()=>structuredClone(body)});
export async function demoRequest(url,options={}){
 if(url==='/api/config'){
   const {company,welcome,theme,quickReplies,actions,mode}=data;
   return response(200,{company,welcome,theme,quickReplies,actions,mode});
 }
 if(url!=='/api/chat')return response(404,{error:'Не найдено.'});
 const now=Date.now();if(now-windowStart>60000){windowStart=now;count=0;}
 if(++count>20)return response(429,{error:'Слишком много сообщений. Подождите минуту.'});
 let body;try{body=JSON.parse(options.body);}catch{return response(400,{error:'Некорректный JSON.'});}
 if(typeof body.message!=='string'||!body.message.trim()||body.message.length>2000)return response(400,{error:'Введите сообщение от 1 до 2000 символов.'});
 return response(200,demoReply(body.message,data));
}
