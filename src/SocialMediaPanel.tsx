import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, ImageIcon, LoaderCircle, Send, Sparkles, Upload, X } from 'lucide-react'
import { FaFacebookF } from 'react-icons/fa'
import './social-upload.css'

type Post = { id:string; prompt:string; caption:string; status:'GENERATING'|'GENERATED'|'REVIEWED'|'PUBLISHING'|'PUBLISHED'|'FAILED'; errorMessage?:string; facebookPostId?:string; imageReady:boolean }
type Mode = 'upload'|'ai'
type Props = { variant?: 'social'|'ai' }

async function api<T>(url:string, options:RequestInit={}):Promise<T>{
  const form=options.body instanceof FormData
  const response=await fetch(url,{...options,credentials:'include',headers:{...(form?{}:{'Content-Type':'application/json'}),...(options.headers||{})}})
  const body=await response.json().catch(()=>({}))
  if(!response.ok) throw new Error((body as {error?:string}).error||'The request could not be completed')
  return body as T
}

export default function SocialMediaPanel({variant='social'}:Props){
  const aiOnly=variant==='ai'
  const [mode,setMode]=useState<Mode>(aiOnly?'ai':'upload')
  const [prompt,setPrompt]=useState(''),[caption,setCaption]=useState(''),[file,setFile]=useState<File|null>(null),[references,setReferences]=useState<File[]>([])
  const [post,setPost]=useState<Post|null>(null),[busy,setBusy]=useState(false),[message,setMessage]=useState('')
  const fileRef=useRef<HTMLInputElement>(null);const referenceRef=useRef<HTMLInputElement>(null)
  useEffect(()=>{if(!post||!['GENERATING','PUBLISHING'].includes(post.status))return;const timer=window.setInterval(()=>api<Post>(`/api/v1/social/images/${post.id}`).then(setPost).catch(e=>setMessage(e.message)),1800);return()=>clearInterval(timer)},[post?.id,post?.status])
  const selectMode=(next:Mode)=>{setMode(next);setPost(null);setMessage('');if(next==='ai')setFile(null);else setReferences([])}
  const validateFile=(next:File)=>{if(!['image/jpeg','image/png','image/webp'].includes(next.type))return 'Choose a JPEG, PNG or WebP image.';if(next.size>5*1024*1024)return 'Each image must be 5 MB or smaller.';return ''}
  const selectFile=(next:File|null)=>{setPost(null);setMessage('');if(!next){setFile(null);return}const error=validateFile(next);if(error){setFile(null);setMessage(error);return}setFile(next)}
  const selectReferences=(list:FileList|null)=>{setPost(null);setMessage('');const next=Array.from(list||[]);if(next.length>4){setMessage('Choose up to 4 reference images.');return}for(const item of next){const error=validateFile(item);if(error){setMessage(error);return}}setReferences(next)}
  const create=async()=>{setBusy(true);setMessage('');try{
    if(aiOnly){if(!prompt.trim()&&references.length===0)throw new Error('Add an image description or at least one reference image.');const body=new FormData();body.append('prompt',prompt);body.append('caption',caption);references.forEach(item=>body.append('references',item));setPost(await api('/api/v1/social/images',{method:'POST',body}));setMessage('Your request is queued. Review the generated image before publishing.')}
    else if(mode==='upload'){if(!file)throw new Error('Choose an image to upload.');const body=new FormData();body.append('image',file);body.append('caption',caption);setPost(await api('/api/v1/social/images/upload',{method:'POST',body}));setMessage('Image uploaded. Review it before publishing.')}
    else {if(prompt.trim().length<10)throw new Error('Describe the image in at least 10 characters.');setPost(await api('/api/v1/social/images',{method:'POST',body:JSON.stringify({prompt,caption})}))}
  }catch(e){setMessage((e as Error).message)}finally{setBusy(false)}}
  const review=async()=>{if(!post)return;setBusy(true);try{setPost(await api(`/api/v1/social/images/${post.id}/review`,{method:'POST'}));setMessage('Image approved for publishing.')}catch(e){setMessage((e as Error).message)}finally{setBusy(false)}}
  const publish=async()=>{if(!post)return;setBusy(true);setMessage('Publishing to your Facebook Page…');try{setPost(await api(`/api/v1/social/images/${post.id}/publish`,{method:'POST',body:JSON.stringify({caption})}));setMessage('Published successfully to Facebook.')}catch(e){setMessage((e as Error).message)}finally{setBusy(false)}}
  const working=busy||post?.status==='GENERATING'||post?.status==='PUBLISHING'
  const canCreate=aiOnly?(prompt.trim().length>=10||references.length>0):mode==='upload'?!!file:prompt.trim().length>=10
  return <section className="social-studio">
    <header><span>{aiOnly?'GENERATE AI IMAGES':'SOCIAL MEDIA STUDIO'}</span><h2>{aiOnly?'Create a campaign image.':'Create. Review. Publish.'}</h2><p>{aiOnly?'Describe the creative, use commands such as /photoshoot or /festival, and optionally add reference images. The result stays private until you review it and choose Post to Facebook.':'Upload a finished creative now, or generate one from a written brief. Every image must be reviewed before it can be posted to the connected Indus Trend Facebook Page.'}</p></header>
    <div className="social-workspace"><div className="social-composer">
      {!aiOnly&&<div className="social-source-tabs" role="tablist" aria-label="Image source"><button type="button" className={mode==='upload'?'active':''} onClick={()=>selectMode('upload')}><Upload/>Upload image</button><button type="button" className={mode==='ai'?'active':''} onClick={()=>selectMode('ai')}><Sparkles/>Create with AI</button></div>}
      {(aiOnly||mode==='ai')&&<label>Image description<textarea rows={8} maxLength={2000} value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Describe the image, or use /photoshoot /festival…"/><small>{prompt.length}/2000 · Your description and uploaded references are combined. Visible lettering is generated in Indian English only.</small></label>}
      {(aiOnly||mode==='ai')&&<div className={`social-dropzone ${references.length?'has-file':''}`} onClick={()=>referenceRef.current?.click()}><input ref={referenceRef} type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={e=>selectReferences(e.target.files)}/><Upload/><strong>{references.length?`${references.length} reference image${references.length===1?'':'s'} selected`:'Add reference images (optional)'}</strong><span>JPEG, PNG or WebP · maximum 5 MB per image · up to 4 images</span></div>}
      {!aiOnly&&mode==='upload'&&<div className={`social-dropzone ${file?'has-file':''}`} onClick={()=>fileRef.current?.click()}><input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>selectFile(e.target.files?.[0]||null)}/><Upload/><strong>{file?file.name:'Choose an image'}</strong><span>{file?`${(file.size/1048576).toFixed(2)} MB`:'JPEG, PNG or WebP · maximum 5 MB'}</span></div>}
      {aiOnly&&references.length>0&&<div className="social-file-list">{references.map(file=><span key={file.name+file.size}>{file.name}<button type="button" onClick={()=>setReferences(current=>current.filter(item=>item!==file))} aria-label={`Remove ${file.name}`}><X/></button></span>)}</div>}
      <label>Facebook caption<textarea rows={5} value={caption} onChange={e=>setCaption(e.target.value)} placeholder="Write the caption customers will see on Facebook…"/></label>
      <button onClick={create} disabled={working||!canCreate}>{aiOnly||mode==='ai'?<Sparkles/>:<Upload/>}{working?(aiOnly||mode==='ai'?'Creating image…':'Uploading…'):(aiOnly||mode==='ai'?'Generate Image':'Upload for Review')}</button><p className="social-safety">Nothing is posted automatically. Every image requires explicit review and a separate Post button.</p>
    </div><div className="social-preview">
      {!post&&<div className="social-empty"><ImageIcon/><h3>{aiOnly||mode==='ai'?'Your generated image will appear here':'Your uploaded image will appear here'}</h3><p>{aiOnly?'Generation combines your description with all selected references using fal.ai FLUX.2 Flash at HD quality.':'Upload a finished creative, review it and then publish it to Facebook.'}</p></div>}
      {post?.status==='GENERATING'&&<div className="social-progress"><LoaderCircle/><h3>Creating your image</h3><p>fal.ai is generating the creative. This page will wait for completion.</p><i><span/></i></div>}
      {post?.imageReady&&<><img src={`/api/v1/social/images/${post.id}/content`} alt="Social media creative ready for review"/><div className="social-preview-meta"><span>{post.status}</span>{post.facebookPostId&&<small>Facebook ID: {post.facebookPostId}</small>}</div><div className="social-actions"><button className="review" onClick={review} disabled={working||post.status==='PUBLISHED'}><CheckCircle2/>{post.status==='REVIEWED'||post.status==='PUBLISHED'?'Reviewed':'Review & Approve'}</button><button className="publish" onClick={publish} disabled={working||post.status!=='REVIEWED'}><FaFacebookF/>{post.status==='PUBLISHED'?'Posted':'Post to Facebook'}<Send/></button></div></>}
      {post?.status==='FAILED'&&<div className="social-empty error"><ImageIcon/><h3>Generation could not finish</h3><p>{post.errorMessage}</p></div>}
    </div></div>{message&&<p className="admin-message social-message">{message}</p>}
  </section>
}
