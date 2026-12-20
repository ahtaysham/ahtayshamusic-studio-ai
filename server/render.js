import {spawn} from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import {randomUUID} from 'node:crypto';
const sizes={'16:9':{'1080p':[1920,1080],'4K':[3840,2160]},'9:16':{'1080p':[1080,1920],'4K':[2160,3840]},'1:1':{'1080p':[1080,1080],'4K':[2160,2160]}};
function run(args){return new Promise((resolve,reject)=>{const p=spawn('ffmpeg',args,{stdio:['ignore','ignore','pipe']});let err='';p.stderr.on('data',d=>{err+=d.toString();if(err.length>12000)err=err.slice(-12000);});p.on('error',e=>reject(new Error('Cannot start FFmpeg. Install it and add it to PATH. '+e.message)));p.on('close',code=>code===0?resolve():reject(new Error('FFmpeg failed: '+err.slice(-1800))));});}
export async function renderVideo({audioPath,scenes,ratio,quality,outputDir}){
 const [w,h]=(sizes[ratio]||sizes['16:9'])[quality]||sizes['16:9']['1080p'];
 const temp=path.join(outputDir,'work-'+randomUUID());fs.mkdirSync(temp);
 const clips=[];
 try{
  for(let i=0;i<scenes.length;i++){const s=scenes[i];if(!s.media||!fs.existsSync(s.media))continue;
   const duration=Math.max(1,Number(s.end)-Number(s.start)),out=path.join(temp,String(i).padStart(3,'0')+'.mp4');
   const video=/\.(mp4|mov|mkv|webm)$/i.test(s.media),input=video?['-stream_loop','-1','-i',s.media]:['-loop','1','-i',s.media];
   const vf=`scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h},setsar=1,fps=30,format=yuv420p`;
   await run(['-y',...input,'-t',String(duration),'-vf',vf,'-an','-c:v','libx264','-preset','veryfast','-crf',quality==='4K'?'20':'22',out]);clips.push(out);
  }
  if(!clips.length)throw new Error('No scene media found. Add server-local image/video paths in the Scene Editor.');
  const list=path.join(temp,'clips.txt');fs.writeFileSync(list,clips.map(f=>`file '${f.replaceAll("'","'\\''")}'`).join('\n'));
  const output=path.join(outputDir,'studio-'+Date.now()+'.mp4');
  await run(['-y','-f','concat','-safe','0','-i',list,'-i',audioPath,'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',output]);
  return output;
 }finally{fs.rmSync(temp,{recursive:true,force:true});}
}
