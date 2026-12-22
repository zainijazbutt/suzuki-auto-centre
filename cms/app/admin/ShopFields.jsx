'use client'
import {useField} from '@payloadcms/ui'
import {useEffect,useState} from 'react'

export function Photo({path,readOnly}){
 const {value,setValue,errorMessage}=useField({path})
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 async function upload(e){
  const file=e.target.files[0]
  e.target.value=''
  if(!file)return
  if(file.size>8388608)return setError('Choose a file under 8 MB.')
  setBusy(true)
  setError('')
  try{
   const res=await fetch('/shop-photo',{method:'POST',body:file})
   if(!res.ok)throw Error()
   setValue((await res.json()).name)
  }catch{setError('Upload failed. Check your login and choose a JPEG, PNG or WebP under 8 MB.')}
  finally{setBusy(false)}
 }
 return <div className="field-type" style={{marginBottom:24}}>
 <label>Photo · JPEG, PNG or WebP up to 8 MB
 <input style={{display:'block',margin:'12px 0'}} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy||readOnly} onChange={upload}/></label>
 {busy && <p role="status">Uploading… Wait before saving.</p>}
 {value && <div style={{display:'flex',alignItems:'center',gap:16}}>
 <img src={value.startsWith('upload-')?'/shop-photo?name='+value:'http://127.0.0.1:3002/design-preview/assets/'+value} alt="Current photo" style={{width:150,height:110,objectFit:'contain'}}/>
 <button type="button" disabled={busy||readOnly} onClick={()=>setValue('')}>Remove photo</button></div>}
 {(error||errorMessage)&&<p role="alert">{error||errorMessage}</p>}</div>
}
export function Category({path,readOnly}){
 const {value,setValue,errorMessage}=useField({path})
 const [rows,setRows]=useState([])
 const [failed,setFailed]=useState(false)
 useEffect(()=>{fetch('/api/departments?limit=500&sort=label').then(r=>r.json()).then(d=>{if(!d.docs)throw Error();setRows(d.docs)}).catch(()=>setFailed(true))},[])
 return <div className="field-type" style={{marginBottom:24}}><label>Category *
 <select disabled={readOnly} value={value||''} onChange={e=>setValue(e.target.value)} style={{display:'block',width:'100%',padding:12,marginTop:6,background:'var(--theme-input-bg)',color:'inherit'}}>
 <option value="">Select category</option>
 {value&&!rows.some(r=>r.name===value)&&<option>{value}</option>}
 {rows.map(r=><option key={r.id} value={r.name}>{r.label}</option>)}</select></label>
 {failed?'Unable to load categories. Reload this page.':errorMessage}</div>
}
const cards=[
 ['New orders','orders','status','equals','New'],
 ['Low stock (0–4)','products','stock','less_than','5'],
 ['Awaiting approval','products','verified','equals','false'],
 ['New enquiries','inquiries','status','equals','New']
]
export function Dashboard(){
 const [counts,setCounts]=useState({})
 useEffect(()=>{cards.forEach(async ([label,collection,key,op,val])=>{
  try{
   const r=await fetch('/api/'+collection+'?limit=1&depth=0&where['+key+']['+op+']='+val)
   if(r.ok){const data=await r.json();setCounts(prev=>({...prev,[label]:data.totalDocs}))}
  }catch{}
 })},[])
 return <section style={{marginBottom:32}}>
 <div style={{display:'flex',gap:16,alignItems:'center',flexWrap:'wrap',marginBottom:18}}>
 <h2 style={{margin:0,marginRight:'auto'}}>Suzuki Auto Centre</h2>
 <a href="/admin/collections/orders">Orders</a>
 <a href="/admin/collections/products">Inventory</a>
 <a style={{background:'#ffbf32',color:'#151b24',padding:'12px 20px',fontWeight:650,textDecoration:'none',borderRadius:5}} href="/admin/collections/products/create">+ New product</a></div>
 <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:12}}>
 {cards.map(([label,c,k,op,v])=><a key={label} style={{padding:18,border:'1px solid var(--theme-elevation-150)',borderRadius:6,textDecoration:'none'}} href={'/admin/collections/'+c+'?where[and][0]['+k+']['+op+']='+v}>{label}<strong style={{display:'block',fontSize:30,marginTop:8}}>{counts[label]??'–'}</strong></a>)}</div></section>
}
