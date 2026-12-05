import {useState,useEffect,useRef} from 'react'
import {P,M} from './data.js'

const L='ABCD',LIMIT=30*60,MAXV=3,REQUIRE_CAM=false
const ALL=[...P,...M.map(q=>({...q,k:'mc'}))]
const TAG={order:'Ordering',bug:'Bug hunt',fill:'Fill in',out:'Output',mc:'Multiple choice'}
const pad=n=>(n<10?'0':'')+n
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const isOk=(q,a)=>{
  if(q.k==='order')return a?.length===q.lines.length&&a.every((j,m)=>j===m)
  if(q.k==='fill')return q.a.every((v,m)=>+a?.[m]===v)
  if(q.k==='out')return (a||'').replace(/[\s,]/g,'')===q.a
  return a===q.a
}
const solution=q=>{
  if(q.k==='order')return '\n'+q.lines.join('\n')
  if(q.k==='bug')return q.lines[q.a].trim()
  if(q.k==='fill')return q.parts.filter(p=>typeof p!=='string').map((p,j)=>p[q.a[j]]).join(', ')
  if(q.k==='out')return q.a
  return L[q.a]+'. '+q.o[q.a]
}

function Order({q,pool,val=[],set}){
  return <>
    <div className="lbl">Available lines</div>
    <div className="chips">{pool.filter(j=>!val.includes(j)).map(j=>
      <button key={j} type="button" className="chip" onClick={()=>set([...val,j])}>{q.lines[j]}</button>)}</div>
    <div className="lbl">Your order</div>
    <div className="slot">{val.map(j=>
      <button key={j} type="button" className="chip" title="Remove" onClick={()=>set(val.filter(x=>x!==j))}>{q.lines[j]}</button>)}</div>
    <button type="button" className="btn sm" style={{marginTop:8}} onClick={()=>set([])}>Reset</button>
  </>
}
const Bug=({q,val,set})=><pre className="bugs">{q.lines.map((l,j)=>
  <span key={j} className={'ln'+(val===j?' sel':'')} onClick={()=>set(j)}>{l}</span>)}</pre>
function Fill({q,val=[],set}){
  let m=-1
  return <pre>{q.parts.map((p,i)=>{
    if(typeof p==='string')return p
    const k=++m
    return <select key={i} aria-label="Option" value={val[k]??-1} onChange={e=>{const v=[...val];v[k]=+e.target.value;set(v)}}>
      <option value={-1}>...</option>{p.map((o,x)=><option key={x} value={x}>{o}</option>)}</select>
  })}</pre>
}
const Out=({q,val='',set})=><><pre>{q.code}</pre>
  <input type="text" aria-label="Output" placeholder="Type the output" value={val} onChange={e=>set(e.target.value)}/></>
const MC=({q,i,val,set})=><>{q.c&&<pre>{q.c}</pre>}<p>{q.q}</p>
  <div>{q.o.map((o,m)=><label key={m} className="opt">
    <input type="radio" name={'m'+i} checked={val===m} onChange={()=>set(m)}/>{L[m]+'. '+o}</label>)}</div></>

function Card({n,q,done,ok,children}){
  return <div className="card">
    <div className="ch">{n}. {q.t}<span className="badge">{TAG[q.k]}</span></div>
    <div className="cb">
      {q.p&&<p>{q.p}</p>}{children}
      {done&&<div className={'fb '+(ok?'ok':'no')}>
        <b>{ok?'Correct':'Incorrect'}</b>
        {!ok&&<div style={{whiteSpace:'pre-wrap'}}>Correct answer: {solution(q)}</div>}
        <div>{q.e}</div></div>}
    </div>
  </div>
}

export default function App(){
  const [phase,setPhase]=useState('gate')
  const [name,setName]=useState(''),[gerr,setGerr]=useState(''),[busy,setBusy]=useState(false)
  const [ans,setAns]=useState({}),[left,setLeft]=useState(LIMIT)
  const [viol,setViol]=useState([]),[snaps,setSnaps]=useState([])
  const [cam,setCam]=useState('Camera not requested'),[reason,setReason]=useState(''),[used,setUsed]=useState(0)
  const [pools]=useState(()=>P.map(q=>q.k==='order'?shuf(q.lines.map((_,i)=>i)):null))
  const t0=useRef(0),done=useRef(false),stream=useRef(null),video=useRef(null),lastF=useRef(0),vr=useRef([]),fin=useRef()

  const finish=r=>{
    if(done.current)return
    done.current=true
    setReason(r);setUsed(Math.min(Math.ceil((Date.now()-t0.current)/60000),30));setPhase('done')
    stream.current?.getTracks().forEach(t=>t.stop())
    if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
    window.scrollTo(0,0)
  }
  fin.current=finish

  const snap=()=>{
    try{const c=document.createElement('canvas');c.width=160;c.height=120
      c.getContext('2d').drawImage(video.current,0,0,160,120)
      setSnaps(s=>[...s,c.toDataURL('image/jpeg',.6)])}catch{}
  }

  const start=async()=>{
    if(!name.trim()){setGerr('Enter your name first.');return}
    setGerr('');setBusy(true)
    try{
      stream.current=await navigator.mediaDevices.getUserMedia({video:true})
      video.current.srcObject=stream.current;await video.current.play()
      setCam('Camera on');await new Promise(r=>setTimeout(r,800));snap()
    }catch{
      setCam('Camera unavailable')
      if(REQUIRE_CAM){setGerr('Camera access is required to start.');setBusy(false);return}
    }
    try{await document.documentElement.requestFullscreen()}catch{}
    t0.current=Date.now();setPhase('exam')
  }

  useEffect(()=>{
    if(phase!=='exam')return
    const flag=m=>{
      if(done.current||Date.now()-lastF.current<2000)return
      lastF.current=Date.now()
      vr.current=[...vr.current,Math.floor((Date.now()-t0.current)/60000)+' min: '+m]
      setViol(vr.current)
      if(vr.current.length>=MAXV)fin.current('Too many warnings')
    }
    const tick=()=>{
      const l=Math.max(0,LIMIT-Math.floor((Date.now()-t0.current)/1000))
      setLeft(l);if(l<=0)fin.current('Time expired')
    }
    const onVis=()=>{if(document.hidden)flag('Switched tab or window')}
    const onBlur=()=>flag('Window lost focus')
    const onFs=()=>{if(!document.fullscreenElement)flag('Left full screen')}
    const block=e=>e.preventDefault()
    const ev=['copy','cut','paste','contextmenu']
    const t1=setInterval(tick,1000),t2=setInterval(()=>{if(!done.current&&stream.current)snap()},300000)
    document.addEventListener('visibilitychange',onVis);window.addEventListener('blur',onBlur)
    document.addEventListener('fullscreenchange',onFs);ev.forEach(e=>document.addEventListener(e,block))
    return()=>{clearInterval(t1);clearInterval(t2)
      document.removeEventListener('visibilitychange',onVis);window.removeEventListener('blur',onBlur)
      document.removeEventListener('fullscreenchange',onFs);ev.forEach(e=>document.removeEventListener(e,block))}
  },[phase])

  const put=i=>v=>setAns(a=>({...a,[i]:v}))
  const results=ALL.map((q,i)=>isOk(q,ans[i]))
  const score=results.filter(Boolean).length,s1=results.slice(0,P.length).filter(Boolean).length
  const isDone=phase==='done',exam=phase!=='gate'
  const body=(q,i)=>{
    const set=put(i),val=ans[i]
    if(q.k==='order')return <Order q={q} pool={pools[i]} val={val} set={set}/>
    if(q.k==='bug')return <Bug q={q} val={val} set={set}/>
    if(q.k==='fill')return <Fill q={q} val={val} set={set}/>
    if(q.k==='out')return <Out q={q} val={val} set={set}/>
    return <MC q={q} i={i} val={val} set={set}/>
  }
  const card=(q,i)=><Card key={i} n={i+1} q={q} done={isDone} ok={results[i]}>{body(q,i)}</Card>

  return <>
    <video ref={video} muted playsInline style={{display:'none'}}/>
    {phase==='exam'&&<div id="tbar" style={{display:'flex'}} className={left<=300?'low':''}>
      <span>Time left: <b>{pad(Math.floor(left/60))}:{pad(left%60)}</b></span>
      <span id="viol">{viol.length?`Warnings: ${viol.length} / ${MAXV}`:''}</span></div>}
    <div className="jumbo"><h1>.NET Framework Developer Assessment</h1><p>Engineer level · 10 questions · 1 point each</p></div>
    <div className="wrap">
      {phase==='gate'&&<div className="card" id="gate"><div className="ch">Before you start</div><div className="cb">
        <p>You have <b>30 minutes</b>. The timer cannot be paused, and the test is submitted automatically when time runs out.</p>
        <ul>
          <li>Your camera will be turned on and a few snapshots will be taken.</li>
          <li>The test opens in full screen. Do not leave it, switch tabs or switch windows.</li>
          <li>Every time you do, a warning is recorded. After 3 warnings the test is submitted automatically.</li>
          <li>Copy, paste and right-click are disabled.</li>
        </ul>
        <div className="form"><label htmlFor="nm"><b>Candidate name</b></label>
          <input type="text" id="nm" placeholder="First and last name" value={name} onChange={e=>setName(e.target.value)}/></div>
        <p style={{marginTop:16}}><button className="btn" disabled={busy} onClick={start}>Start assessment</button>
          <span className="err">{gerr}</span></p>
      </div></div>}

      {exam&&<div id="exam" className={isDone?'done':''}>
        {isDone&&<div id="res" style={{display:'block'}} role="status">
          <div>Results for {name.trim()}</div>
          <div className="big">{score} / 10</div>
          <div>Code puzzles: {s1} / 5 · Multiple choice: {score-s1} / 5</div>
          <div>{score>=8?'Solid engineer-level performance.':score>=6?'Intermediate level: probe deeper in the interview.':'Below the expected engineer level.'}</div>
          <div>{reason} · Time used: {used} min · {cam}</div>
          <div>Warnings: {viol.length?viol.join('; '):'none'}</div>
          {snaps.map((s,i)=><img key={i} src={s} alt="Camera snapshot" style={{margin:'8px 4px 0',borderRadius:4,border:'1px solid var(--line)'}}/>)}
        </div>}
        <h2>Part 1: Code Puzzles</h2>
        {P.map((q,i)=>card(q,i))}
        <h2>Part 2: Multiple Choice</h2>
        {M.map((q,i)=>card(ALL[P.length+i],P.length+i))}
        {!isDone&&<p><button className="btn" onClick={()=>finish('Submitted by candidate')}>Submit and Grade</button></p>}
      </div>}
    </div>
  </>
}
