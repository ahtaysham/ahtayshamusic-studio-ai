import React,{useMemo,useState} from 'react';
import {AudioLines,Clapperboard,Download,Film,FolderOpen,ImagePlus,Layers3,Music2,Play,Upload,Sparkles,WandSparkles} from 'lucide-react';

const sample = `[Verse 1]
The city lights are fading slow
I follow where the rivers flow
A thousand dreams beneath the sky
I find my way, I learn to fly

[Chorus]
Stay with me through the night
We will turn the dark to light
Every heartbeat, every sound
When you're here I'm homeward bound

[Verse 2]
The morning paints the world anew
Every road leads back to you`;
const moods=['Auto detect','Romantic','Cinematic','Energetic','Melancholic','Hopeful','Dreamy','Dark'];
const ratios={'16:9':'1920×1080','9:16':'1080×1920','1:1':'1080×1080'};

export default function App(){
 const [lyrics,setLyrics]=useState(sample),[audio,setAudio]=useState(null),[audioUrl,setAudioUrl]=useState('');
 const [project,setProject]=useState('Untitled music video'),[mood,setMood]=useState('Auto detect');
 const [ratio,setRatio]=useState('16:9'),[quality,setQuality]=useState('1080p');
 const [scenes,setScenes]=useState([]),[active,setActive]=useState(0),[busy,setBusy]=useState(false);
 const [status,setStatus]=useState('Ready to create'),[renderUrl,setRenderUrl]=useState(''),[error,setError]=useState('');
 const words=useMemo(()=>lyrics.trim().split(/\s+/).filter(Boolean).length,[lyrics]);
 async function uploadAudio(file){
  if(!file)return;setAudio(file);setAudioUrl(URL.createObjectURL(file));setError('');
  const body=new FormData();body.append('audio',file);
  try{const r=await fetch('/api/upload',{method:'POST',body});const d=await r.json();if(!r.ok)throw Error(d.error||'Upload failed');setAudio({...file,serverPath:d.path});setStatus('Audio uploaded locally');}
  catch(e){setError(e.message);}
 }
 async function build(){
  setBusy(true);setError('');setStatus('Analysing lyrics and building scenes…');
  try{const r=await fetch('/api/storyboard',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({lyrics,mood,duration:180})});const d=await r.json();if(!r.ok)throw Error(d.error||'Storyboard failed');setScenes(d.scenes);setActive(0);setStatus('Storyboard created — add visuals to scenes');}
  catch(e){setError(e.message);setStatus('Storyboard failed');}finally{setBusy(false);}
 }
 function update(i,patch){setScenes(old=>old.map((s,n)=>n===i?{...s,...patch}:s));}
 function move(i,dir){const a=[...scenes],j=i+dir;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];setScenes(a);setActive(j);}
 async function render(){
  if(!audio?.serverPath){setError('Upload an audio file first.');return;}if(!scenes.length){setError('Build a storyboard first.');return;}
  setBusy(true);setError('');setStatus('Rendering with FFmpeg…');
  try{const r=await fetch('/api/render',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({audioPath:audio.serverPath,scenes,ratio,quality})});const d=await r.json();if(!r.ok)throw Error(d.error||'Render failed');setRenderUrl(d.url);setStatus('Render complete');}
  catch(e){setError(e.message);setStatus('Render failed');}finally{setBusy(false);}
 }
 return <div className="shell">
  <aside className="sidebar"><div className="brand"><div className="brandmark"><AudioLines size={21}/></div><div><b>AHTAYSHAMUSIC</b><span>STUDIO AI</span></div></div>
   <div className="navlabel">WORKSPACE</div><button className="nav active"><Clapperboard size={17}/>Studio</button>
   <button className="nav" onClick={()=>setStatus('Project library is planned for a later release.')}><FolderOpen size={17}/>Projects</button>
   <button className="nav" onClick={()=>setStatus('Asset library is planned for a later release.')}><Layers3 size={17}/>Asset library</button>
   <div className="sidebottom"><div className="local"><i/> LOCAL WORKSPACE</div><small>Your media stays on this machine.</small><a href="https://github.com/ahtaysham/ahtayshamusic-studio-ai" target="_blank" rel="noreferrer">GitHub repository ↗</a></div>
  </aside>
  <main className="main"><header className="topbar"><div><div className="eyebrow">VIDEO WORKSPACE / NEW PROJECT</div><input className="projectname" value={project} onChange={e=>setProject(e.target.value)} aria-label="Project name"/></div><div className="topactions"><span className="status"><i/> {status}</span><button className="primary" onClick={render} disabled={busy}><Film size={15}/>Render video</button></div></header>
   <section className="intro"><div><div className="eyebrow violet">YOUR MUSIC. YOUR VISUAL WORLD.</div><h1>Make the music <em>visible.</em></h1><p>Turn lyrics, emotion and rhythm into a cinematic music-video storyboard.</p></div><div className="introicon"><WandSparkles size={32}/></div></section>
   {error&&<div className="error">{error}</div>}
   <div className="columns">
    <section className="panel"><div className="panelhead"><div><b className="step">01</b><h2>Song & lyrics</h2></div><span className="tag">SOURCE</span></div>
     <label className="drop"><input type="file" accept="audio/*" onChange={e=>uploadAudio(e.target.files?.[0])}/><Upload size={20}/><b>{audio?.name||'Drop your song here'}</b><span>{audio?'Audio selected':'or browse audio files · MP3, WAV, M4A, FLAC'}</span></label>
     {audioUrl&&<audio className="player" controls src={audioUrl}/>}
     <div className="fieldhead"><label htmlFor="lyrics">LYRICS / SCRIPT</label><span>{words} words</span></div>
     <textarea id="lyrics" className="lyrics" value={lyrics} onChange={e=>setLyrics(e.target.value)} placeholder="Paste lyrics here…"/>
     <div className="sourcefoot"><span><Music2 size={13}/> Section tags help scene structure</span><button onClick={()=>setLyrics('')}>Clear lyrics</button></div>
     <div className="fieldhead"><label>OVERALL MOOD</label><span>Scene direction</span></div>
     <select className="mood" value={mood} onChange={e=>setMood(e.target.value)}>{moods.map(m=><option key={m}>{m}</option>)}</select>
     <button className="generate" onClick={build} disabled={busy||!lyrics.trim()}><Sparkles size={16}/>{busy?'Working…':'Build storyboard'}<b>→</b></button>
    </section>
    <section className="panel"><div className="panelhead"><div><b className="step">02</b><h2>Visual storyboard</h2></div><span className="tag">{scenes.length} SCENES</span></div>
     {!scenes.length?<div className="empty"><div className="emptyart"><Clapperboard size={32}/><Sparkles size={16}/></div><h3>Your story starts here</h3><p>Upload a song, add lyrics and build a storyboard. Each lyric section becomes an editable scene.</p><div className="steps"><span>01 Analyse lyrics</span><span>02 Shape the story</span><span>03 Add visuals</span></div></div>:
     <><div className="scenelist">{scenes.map((s,i)=><button key={s.id} className={'scene '+(active===i?'chosen':'')} onClick={()=>setActive(i)}><div className="thumb">{s.media?<span>MEDIA</span>:<ImagePlus size={18}/>}<small>{String(i+1).padStart(2,'0')}</small></div><div className="sceneinfo"><b>{s.title}</b><span>{s.text}</span><small>{s.start}s — {s.end}s · {s.visualType}</small></div><span className="chevron">›</span></button>)}</div>
      {scenes[active]&&<div className="editor"><div className="editortitle">SCENE EDITOR <span>SCENE {active+1} / {scenes.length}</span></div><input value={scenes[active].title} onChange={e=>update(active,{title:e.target.value})}/><textarea value={scenes[active].description||''} onChange={e=>update(active,{description:e.target.value})} placeholder="Describe this scene's visual…"/><input value={scenes[active].media||''} onChange={e=>update(active,{media:e.target.value})} placeholder="Server-local image/video file path"/><div className="editactions"><button onClick={()=>move(active,-1)}>↑ Move up</button><button onClick={()=>move(active,1)}>↓ Move down</button><button onClick={()=>update(active,{media:''})}>Clear visual</button></div><p className="hint">Add a local media path available to the server. AI visual generation and stock search are not yet connected.</p></div>}
     </>}
    </section>
   </div>
   <section className="panel export"><div className="panelhead"><div><b className="step">03</b><h2>Export settings</h2></div><span className="tag">OUTPUT</span></div>
    <div className="exportgrid"><div><label>ASPECT RATIO</label><div className="choices">{Object.keys(ratios).map(r=><button className={ratio===r?'choice active':'choice'} key={r} onClick={()=>setRatio(r)}>{r}<small>{r==='16:9'?'Landscape':r==='9:16'?'Portrait':'Square'}</small></button>)}</div></div>
     <div><label>RESOLUTION</label><div className="choices"><button className={quality==='1080p'?'choice active':'choice'} onClick={()=>setQuality('1080p')}>Full HD<small>1080p</small></button><button className={quality==='4K'?'choice active':'choice'} onClick={()=>setQuality('4K')}>Ultra HD<small>4K · Hardware dependent</small></button></div></div>
     <div className="outsummary"><span>OUTPUT SIZE</span><b>{quality==='4K'?(ratio==='16:9'?'3840×2160':ratio==='9:16'?'2160×3840':'2160×2160'):ratios[ratio]}</b><button className="primary" onClick={render} disabled={busy}><Play size={14}/>{busy?'Rendering…':'Render video'}</button></div>
    </div>{renderUrl&&<div className="success"><b>Render ready</b><a href={renderUrl} download><Download size={14}/>Download video</a></div>}
   </section>
   <footer>BUILT FOR INDEPENDENT CREATORS <span>·</span> OPEN SOURCE <span>·</span> LOCAL-FIRST PROCESSING</footer>
  </main>
 </div>;
}
