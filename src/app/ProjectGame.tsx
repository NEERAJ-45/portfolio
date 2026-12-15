'use client';

import {useEffect, useEffectEvent, useState} from 'react';

const currencies = ['INR','USD','EUR'];
const skills = ['Java','Kafka','Redis'];
const pick = (count:number) => Math.floor(Math.random()*count);

export default function ProjectGame({id}:{id:string}) {
  const memory = id==='prodigyos';
  const payment = id==='revpay';
  const name = memory?'Memory Grid':payment?'Transaction Rush':'Match Engine';
  const rules = memory?'Watch the tiles light up. Repeat the sequence.':payment?
    'Steer each falling payment to its matching currency gate.':'Catch Java, Kafka or Redis. Dodge the other skills.';
  const [phase,setPhase] = useState<'idle'|'playing'|'paused'|'done'>('idle');
  const [score,setScore] = useState(0);
  const [feedback,setFeedback] = useState('');
  const [pattern,setPattern] = useState<number[]>([]);
  const [step,setStep] = useState(0);
  const [input,setInput] = useState(0);
  const [wave,setWave] = useState(0);
  const [lane,steer] = useState(1);
  const [target,setTarget] = useState(0);
  const playing = phase==='playing';
  const watching = step < pattern.length*2;
  const duration = 2500-wave*230;

  function start(){
    setScore(0); setFeedback(''); setPhase('playing');
    if(memory){
      setPattern(Array.from({length:3},()=>pick(9))); setStep(0); setInput(0);
    }else{
      setTarget(pick(3)); steer(1); setWave(0);
    }
  }

  // Read the latest lane at impact without restarting the clock on every move.
  const land = useEffectEvent(()=>{
    const hit = lane===target;
    if(hit) setScore(score+1);
    setFeedback(hit?(payment?'Routed +1':'Caught +1'):(payment?'Wrong gate':'Missed'));
    if(wave===5) setPhase('done');
    else {setWave(wave+1); setTarget((target+1+pick(2))%3);}
  });

  useEffect(()=>{
    if(!playing) return;
    if(memory){
      if(!watching) return;
      const timer=setTimeout(()=>setStep(s=>s+1),step%2?470-score*25:200);
      return ()=>clearTimeout(timer);
    }
    const timer=setTimeout(land,duration);
    return ()=>clearTimeout(timer);
  },[playing,memory,watching,step,score,duration]);

  function recall(tile:number){
    if(!playing || watching) return;
    if(tile!==pattern[input]){
      setFeedback(`Expected tile ${pattern[input]+1}`); setPhase('done');
    }else if(input+1<pattern.length) setInput(input+1);
    else {
      setScore(score+1);
      if(pattern.length===9){setFeedback('All seven rounds complete'); setPhase('done');}
      else {setPattern([...pattern,pick(9)]); setStep(0); setInput(0);}
    }
  }

  const drops=['CSS','Figma','HTML'];
  drops[target]=skills[wave%3];
  const active=playing || phase==='paused';
  return <div className="game" role="group" aria-label={name} onKeyDown={e=>{
    if(!playing) return;
    if(memory && /^[1-9]$/.test(e.key) && !e.repeat) recall(Number(e.key)-1);
    if(!memory && ['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault(); steer(Math.min(2,Math.max(0,lane+(e.key==='ArrowLeft'?-1:1))));
    }
  }}>
    <div className="row"><b>{name}</b><small>Score {score}</small></div>
    {!active ? <>
      <strong>{phase==='idle'?rules:feedback}</strong>
      <button onClick={start}>{phase==='idle'?'Play':'Replay'}</button>
      <small>{phase==='done'?`Final score: ${score}`:memory?'Tap tiles or use 1–9':'Tap, slide or use ← →'}</small>
    </> : <>
      <div className="row">
        <small role="status">{memory?(watching?(step%2?`Watch ${Math.ceil(step/2)} / ${pattern.length}`:'Watch…'):'Your turn'):`Wave ${wave+1} / 6`}</small>
        <button className="freeze" autoFocus onClick={()=>setPhase(playing?'paused':'playing')}>{playing?'Pause':'Resume'}</button>
      </div>
      {!playing ? <strong>Paused</strong> : memory ?
        <div className="keypad">{Array.from({length:9},(_,i)=>
          <button key={i} disabled={watching} className={step%2 && pattern[Math.floor(step/2)]===i?'lit':''} onClick={()=>recall(i)}>{i+1}</button>)}</div>
        : <div className="lanes" onPointerDown={e=>e.currentTarget.setPointerCapture(e.pointerId)} onPointerMove={e=>{
          const rect=e.currentTarget.getBoundingClientRect();
          steer(Math.max(0,Math.min(2,Math.floor((e.clientX-rect.left)*3/rect.width))));
        }}>
          {currencies.map((currency,i)=><button key={currency} aria-pressed={lane===i}
            aria-label={payment?currency:`Lane ${i+1}`} onPointerDown={()=>steer(i)} onClick={e=>{if(!e.detail) steer(i);}}>
            <b>{payment?currency:lane===i?'Catch':'·'}</b>
          </button>)}
          <div className="fall" key={wave} style={{animationDuration:`${duration}ms`}}>
            {payment?<b className="drop packet" style={{transform:`translateX(${lane*100}%)`}}>{currencies[target]}</b>:
              drops.map(label=><b key={label} className="drop">{label}</b>)}
          </div>
        </div>}
      <small aria-live="polite">{memory?(watching?'Watch the pattern':`${input} / ${pattern.length} tiles`):feedback || (payment?'Match the currency':'Catch Java, Kafka or Redis')}</small>
    </>}
  </div>;
}
