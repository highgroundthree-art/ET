import {validCode,tooMany} from './_codes.js';
export async function POST(request){
  let b;try{b=await request.json()}catch{return new Response('',{status:400})}
  if(!b||!validCode(b.code))return new Response('',{status:401});
  if(tooMany('r'+b.code.toUpperCase(),3))return new Response('',{status:429});
  console.warn('student_report',JSON.stringify({code:b.code.toUpperCase(),module:String(b.module).slice(0,10),note:String(b.note).slice(0,1000)}));
  return new Response('ok');
}
