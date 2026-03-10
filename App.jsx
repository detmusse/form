import { useState, useEffect, useRef, useCallback } from "react";

// ── STORAGE ──
const store = {
  async get(k) { try { const v = localStorage.getItem("form_"+k); return v ? JSON.parse(v) : null; } catch { return null; } },
  async set(k, v) { try { localStorage.setItem("form_"+k, JSON.stringify(v)); } catch {} }
};

// ── PPL PROGRAM — 5-dagars hypertrofi, mellannivå ──
// Struktur: Push A (Mån) · Pull A (Ons) · Legs A (Fre) · Överkropp B (Lör) · Underkropp B (Sön)
// Princip: 10–20 sets/muskel/vecka, RIR 1–2, progressiv överbelastning

const PPL = {
  monday: {
    name:"Push A", tag:"Obligatorisk", emoji:"💪",
    muscles:"Bröst · Axlar · Triceps",
    focus:"Horisontell press + Frontdelt volym",
    duration:"60–70 min",
    exercises:[
      {name:"Bänkpress",          sets:4, reps:"6–8",   note:"Håll bröstspänning hela vägen. Sänk 2 sek, explosivt upp.",  muscle:"Bröst",   intensity:"Tung"},
      {name:"Incline DB Press",   sets:3, reps:"10–12", note:"30–45° lutning. Styr armbågarna ut, känn bröstets övre del.", muscle:"Bröst",   intensity:"Medel"},
      {name:"Kabelfly (låg)",     sets:3, reps:"13–15", note:"Isolationsövning. Lätt böj i armbågen, fokus på kontraktion.", muscle:"Bröst",   intensity:"Lätt"},
      {name:"Militärpress",       sets:4, reps:"8–10",  note:"Stå. Core tight. Skjut stången strax bakom öronen upp.",      muscle:"Axlar",   intensity:"Tung"},
      {name:"Lateral Raises",     sets:4, reps:"15–20", note:"Lite framåtlutad, tumme nedåt. 4 sets med kort vila (45 sek).",muscle:"Axlar",   intensity:"Lätt"},
      {name:"Triceps Pushdown",   sets:3, reps:"12–15", note:"Stanna 1 sek längst ned. Armbågarna vid kroppen.",            muscle:"Triceps", intensity:"Medel"},
      {name:"Skull Crushers",     sets:3, reps:"10–12", note:"EZ-stång. Sänk till pannan, känn långhuvudet jobba.",         muscle:"Triceps", intensity:"Medel"},
    ]
  },
  wednesday: {
    name:"Pull A", tag:"Obligatorisk", emoji:"🔗",
    muscles:"Rygg · Biceps · Rear Delt",
    focus:"Vertikal drag + Tjock rygg",
    duration:"65–75 min",
    exercises:[
      {name:"Marklyft",           sets:4, reps:"5",     note:"Primär styrkeövning. Neutralt rygg, bar nära kroppen.", muscle:"Rygg",      intensity:"Tung"},
      {name:"Latsdrag Bred",      sets:4, reps:"8–10",  note:"Full stretch i toppen. Dra till överkroppen, inte hakan.", muscle:"Rygg",     intensity:"Medel"},
      {name:"Pendlay Row",        sets:3, reps:"8–10",  note:"Överkroppen parallell med golvet. Explosivt upp, kontrollerat ned.", muscle:"Rygg", intensity:"Tung"},
      {name:"Sittande Kabelrodd", sets:3, reps:"12–15", note:"Neutralt grepp. Fokus på att dra med armbågen, inte handen.", muscle:"Rygg",   intensity:"Medel"},
      {name:"Face Pulls",         sets:4, reps:"20–25", note:"Banden i ögonhöjd. Viktigt för skulderhälsa. Aldrig för tungt.", muscle:"Rear Delt", intensity:"Lätt"},
      {name:"Hammer Curl",        sets:3, reps:"10–12", note:"Neutralt grepp tränar brachialis och brachioradialis.", muscle:"Biceps",    intensity:"Medel"},
      {name:"Incline DB Curl",    sets:3, reps:"12–15", note:"Bänken 45°. Maximal stretch av biceps i bottenläget.",   muscle:"Biceps",    intensity:"Lätt"},
    ]
  },
  friday: {
    name:"Legs A", tag:"Obligatorisk", emoji:"🦵",
    muscles:"Quad · Hamstring · Glutes · Vader",
    focus:"Quad-dominans + Posterior chain",
    duration:"70–80 min",
    exercises:[
      {name:"Knäböj",              sets:4, reps:"6–8",   note:"Parallellt eller djupare. Knäna följer tårna. Vikt på hela foten.", muscle:"Quad",     intensity:"Tung"},
      {name:"Leg Press",           sets:3, reps:"10–12", note:"Fotsättning högt = mer glutes/hamstring. Lågt = mer quad.",        muscle:"Quad",     intensity:"Medel"},
      {name:"Hack Squat",          sets:3, reps:"12–15", note:"Fotsättning smal och låg för maximal quad-aktivering.",            muscle:"Quad",     intensity:"Medel"},
      {name:"Romanian Deadlift",   sets:3, reps:"10–12", note:"Känn stretchen i hamstring. Höfter bakåt, inte ned.",              muscle:"Hamstring",intensity:"Medel"},
      {name:"Leg Curl (liggande)", sets:3, reps:"12–15", note:"Plantarflex foten (tå nedåt) för starkare hamstringkontraktion.",  muscle:"Hamstring",intensity:"Medel"},
      {name:"Hip Thrust",          sets:3, reps:"12–15", note:"Stöd i övre ryggen. Squeeze glutes i toppen, 1 sek håll.",        muscle:"Glutes",   intensity:"Medel"},
      {name:"Calf Raises",         sets:4, reps:"15–20", note:"Full rörelseomfång. Pausa 2 sek i stretch, 1 sek i topp.",        muscle:"Vader",    intensity:"Lätt"},
    ]
  },
  saturday: {
    name:"Överkropp B", tag:"Valfri", emoji:"⚡",
    muscles:"Bröst · Rygg · Axlar · Biceps · Triceps",
    focus:"Full överkropp — push + pull kombination",
    duration:"70–80 min",
    exercises:[
      {name:"DB Incline Press",       sets:3, reps:"10–12", note:"Hantlar ger djupare stretch än stång. Känn övre bröstets fulla rörelseomfång.", muscle:"Bröst",   intensity:"Medel"},
      {name:"Weighted Pull-ups",      sets:4, reps:"6–10",  note:"Skulderbladen ned och in innan du drar. Full extension i botten.",              muscle:"Rygg",    intensity:"Tung"},
      {name:"DB Shoulder Press",      sets:3, reps:"10–12", note:"Sittande. Styr armbågarna framåt, inte ut. Kontrollerat ned.",                  muscle:"Axlar",   intensity:"Medel"},
      {name:"T-Bar Row",              sets:3, reps:"10–12", note:"Bröst mot padden. Dra armbågarna längs kroppen för maximal ryggkontraktion.",    muscle:"Rygg",    intensity:"Tung"},
      {name:"Lateral Raises (kabel)", sets:3, reps:"15–20", note:"Kabeln ger konstant spänning. Tumme nedåt, lite framåtlutad.",                   muscle:"Axlar",   intensity:"Lätt"},
      {name:"Dips (triceps)",         sets:3, reps:"10–12", note:"Rakt upp och ned för maximal tricepsfokus. Känn stretch i botten.",              muscle:"Triceps", intensity:"Medel"},
      {name:"EZ-Bar Curl",            sets:3, reps:"10–12", note:"Skulderbredd grepp. Full rom. Supinera handleden i toppen.",                     muscle:"Biceps",  intensity:"Medel"},
      {name:"Face Pulls",             sets:3, reps:"20",    note:"Alltid med. Skyddar skulderleden och balanserar veckans pressvolym.",            muscle:"Rear Delt",intensity:"Lätt"},
    ]
  },
  sunday: {
    name:"Underkropp B", tag:"Valfri", emoji:"🎯",
    muscles:"Quad · Glutes · Hamstring · Vader",
    focus:"Glutes & posterior chain — variation från fredag",
    duration:"60–70 min",
    exercises:[
      {name:"Bulgarian Split Squat",   sets:4, reps:"10/sida", note:"Bakre foten på bänk. Håll överkroppen upprätt. Knäet sänks rakt ned.",        muscle:"Quad",     intensity:"Tung"},
      {name:"Hip Thrust",              sets:4, reps:"12–15",   note:"Stöd i övre ryggen. Squeeze glutes i toppen 1 sek. Tyngsta glutes-övningen.", muscle:"Glutes",   intensity:"Tung"},
      {name:"Leg Press (bred)",        sets:3, reps:"12–15",   note:"Bred och hög fotsättning aktiverar glutes och hamstring mer.",                muscle:"Glutes",   intensity:"Medel"},
      {name:"Nordic Curl",             sets:3, reps:"6–8",     note:"Extremt effektiv för hamstring. Använd pad. Känn hela excentriska fasen.",    muscle:"Hamstring",intensity:"Tung"},
      {name:"Leg Curl (sittande)",     sets:3, reps:"12–15",   note:"Sittande variant ger bättre stretch än liggande. Fokus på excentrik.",        muscle:"Hamstring",intensity:"Medel"},
      {name:"Abductor Machine",        sets:3, reps:"15–20",   note:"Aktiverar gluteus medius. Viktigt för knästabilitet och höftbalans.",         muscle:"Glutes",   intensity:"Lätt"},
      {name:"Calf Raises (sittande)",  sets:4, reps:"15–20",   note:"Sittande tränar soleus hårdare. Fullt ROM med 2 sek paus i stretch.",         muscle:"Vader",    intensity:"Lätt"},
    ]
  },
};

// Vila: Tisdag & Torsdag — aktiv återhämtning, stretching, promenad


const DAY_NAMES = ["sunday","monday","tuesday","wednesday","thursday","friday","saturday"];
const SV_DAYS   = ["Sön","Mån","Tis","Ons","Tor","Fre","Lör"];
const QUOTES = [
  "Kroppen uppnår vad sinnet tror.",
  "Varje rep är en investering i framtiden.",
  "Disciplin är friheten att välja.",
  "Framsteg, inte perfektion.",
  "Styrka byggs i tystnaden.",
];
function todayKey() { return DAY_NAMES[new Date().getDay()]; }
function dateStr(d = new Date()) { return d.toISOString().split("T")[0]; }
function calc1RM(kg, reps) { return reps === 1 ? kg : Math.round(kg * (1 + reps / 30)); }

// ── LOADING SCREEN ──
function LoadingScreen({ onDone }) {
  const [phase, setPhase] = useState(0); // 0=blob, 1=logo, 2=quote, 3=fade
  const [progress, setProgress] = useState(0);
  const quote = QUOTES[Math.floor(Math.random() * QUOTES.length)];

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 400);
    const t2 = setTimeout(() => setPhase(2), 1100);
    const t3 = setTimeout(() => setPhase(3), 2600);
    const t4 = setTimeout(() => onDone(), 3200);
    const prog = setInterval(() => setProgress(p => Math.min(p + 3, 100)), 30);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); clearInterval(prog); };
  }, []);

  return (
    <div style={{
      position:"fixed", inset:0, zIndex:999, display:"flex", flexDirection:"column",
      alignItems:"center", justifyContent:"center",
      background:"linear-gradient(135deg,#fdf6ef 0%,#fae8d8 40%,#f0f7f1 100%)",
      transition:"opacity .6s ease", opacity: phase === 3 ? 0 : 1,
    }}>
      {/* Animated blobs */}
      <div style={{position:"absolute",inset:0,overflow:"hidden",pointerEvents:"none"}}>
        <div style={{position:"absolute",width:500,height:500,borderRadius:"50%",background:"#f5c4a8",filter:"blur(80px)",opacity:.55,top:-100,right:-80,animation:"blobFloat 8s ease-in-out infinite"}}/>
        <div style={{position:"absolute",width:380,height:380,borderRadius:"50%",background:"#c8dfc9",filter:"blur(70px)",opacity:.45,bottom:"-5%",left:-80,animation:"blobFloat 8s ease-in-out infinite",animationDelay:"-3s"}}/>
      </div>

      <div style={{position:"relative",textAlign:"center",padding:"0 40px"}}>
        {/* Logo reveal */}
        <div style={{
          fontFamily:"'Cormorant Garamond',serif", fontSize:"4.5rem", fontWeight:300, letterSpacing:"-1px",
          opacity: phase >= 1 ? 1 : 0, transform: phase >= 1 ? "translateY(0)" : "translateY(20px)",
          transition:"all .7s cubic-bezier(0.16,1,0.3,1)", marginBottom:8
        }}>
          f<span style={{color:"#d4714a",fontStyle:"italic"}}>orm</span>
        </div>

        {/* Quote */}
        <div style={{
          fontFamily:"'Cormorant Garamond',serif", fontSize:"1.05rem", fontStyle:"italic",
          color:"#b0a398", maxWidth:280, lineHeight:1.6, margin:"0 auto 32px",
          opacity: phase >= 2 ? 1 : 0, transform: phase >= 2 ? "translateY(0)" : "translateY(10px)",
          transition:"all .6s ease .1s"
        }}>{quote}</div>

        {/* Progress bar */}
        <div style={{width:160,height:2,background:"rgba(0,0,0,0.08)",borderRadius:2,margin:"0 auto",overflow:"hidden",opacity:phase>=1?1:0,transition:"opacity .4s ease"}}>
          <div style={{height:"100%",background:"#d4714a",borderRadius:2,width:`${progress}%`,transition:"width .05s linear"}}/>
        </div>
      </div>
    </div>
  );
}

// ── CONFETTI ──
function Confetti({ active }) {
  const canvasRef = useRef(null);
  const particles = useRef([]);
  const frameRef = useRef(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#d4714a","#f2a97e","#8aab8e","#7c4dbc","#fde8d8","#c8dfc9"];
    particles.current = Array.from({length:120}, () => ({
      x: Math.random() * canvas.width,
      y: -10 - Math.random() * 100,
      r: 4 + Math.random() * 6,
      color: colors[Math.floor(Math.random()*colors.length)],
      vx: (Math.random()-0.5)*4,
      vy: 3 + Math.random()*4,
      rot: Math.random()*360,
      vrot: (Math.random()-0.5)*8,
      shape: Math.random() > 0.5 ? "rect" : "circle",
      w: 6+Math.random()*8, h: 4+Math.random()*4,
    }));

    const draw = () => {
      ctx.clearRect(0,0,canvas.width,canvas.height);
      particles.current.forEach(p => {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot * Math.PI/180);
        ctx.fillStyle = p.color;
        if (p.shape === "rect") ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h);
        else { ctx.beginPath(); ctx.arc(0,0,p.r,0,Math.PI*2); ctx.fill(); }
        ctx.restore();
        p.x += p.vx; p.y += p.vy; p.rot += p.vrot; p.vy *= 0.99;
      });
      particles.current = particles.current.filter(p => p.y < canvas.height + 20);
      if (particles.current.length > 0) frameRef.current = requestAnimationFrame(draw);
    };
    frameRef.current = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frameRef.current); ctx.clearRect(0,0,canvas.width,canvas.height); };
  }, [active]);

  if (!active) return null;
  return <canvas ref={canvasRef} style={{position:"fixed",inset:0,pointerEvents:"none",zIndex:998}}/>;
}


// ── DARK/LIGHT THEME ──
const LIGHT = {
  bg:"#faf7f2", card:"rgba(255,255,255,0.68)", cardBorder:"rgba(255,255,255,0.92)",
  text:"#1a1612", textMid:"#6b5f55", textLight:"#b0a398",
  accent:"#d4714a", accentSoft:"rgba(212,113,74,0.1)",
  nav:"rgba(255,255,255,0.65)", navBorder:"rgba(255,255,255,0.85)",
  input:"rgba(255,255,255,0.8)", inputBorder:"rgba(0,0,0,0.1)",
  blob1:"#f5c4a8", blob2:"#c8dfc9", blob3:"#f9e0cf",
};
const DARK = {
  bg:"#0f0e0d", card:"rgba(28,26,24,0.85)", cardBorder:"rgba(255,255,255,0.08)",
  text:"#f0ebe4", textMid:"#9e9189", textLight:"#5e5550",
  accent:"#e8835e", accentSoft:"rgba(232,131,94,0.12)",
  nav:"rgba(28,26,24,0.8)", navBorder:"rgba(255,255,255,0.08)",
  input:"rgba(40,36,33,0.9)", inputBorder:"rgba(255,255,255,0.1)",
  blob1:"#4a2e1e", blob2:"#1a2e1e", blob3:"#3a2218",
};

// ── BLOBS ──
function Blobs({t}) {
  return (
    <div style={{position:"fixed",inset:0,pointerEvents:"none",zIndex:0,overflow:"hidden"}}>
      <div style={{position:"absolute",width:580,height:580,borderRadius:"50%",background:t.blob1,filter:"blur(95px)",opacity:.5,top:-150,right:-90,animation:"blobFloat 14s ease-in-out infinite"}}/>
      <div style={{position:"absolute",width:440,height:440,borderRadius:"50%",background:t.blob2,filter:"blur(85px)",opacity:.42,bottom:"5%",left:-110,animation:"blobFloat 14s ease-in-out infinite",animationDelay:"-5s"}}/>
      <div style={{position:"absolute",width:340,height:340,borderRadius:"50%",background:t.blob3,filter:"blur(75px)",opacity:.48,top:"38%",right:"8%",animation:"blobFloat 14s ease-in-out infinite",animationDelay:"-9s"}}/>
    </div>
  );
}

function Card({children,style={},onClick,t}) {
  return <div onClick={onClick} style={{background:t.card,border:`1px solid ${t.cardBorder}`,borderRadius:28,padding:"26px 28px",backdropFilter:"blur(20px)",WebkitBackdropFilter:"blur(20px)",boxShadow:"0 8px 32px rgba(0,0,0,0.06), 0 2px 8px rgba(0,0,0,0.04)",transition:"transform .2s,box-shadow .2s",...style}}>{children}</div>;
}

function Pill({children,active,onClick,t}) {
  return <button onClick={onClick} style={{
    padding:"9px 20px",borderRadius:50,fontFamily:"'DM Sans',sans-serif",fontSize:"0.82rem",cursor:"pointer",transition:"all .2s",fontWeight:400,
    border:active?"none":`1.5px solid ${t.inputBorder}`,
    background:active?"linear-gradient(135deg,#1a1612,#2a2218)":t.input,
    color:active?"white":t.textMid,
    boxShadow:active?"0 4px 14px rgba(0,0,0,0.2)":"none",
  }}>{children}</button>;
}

// ── SHARE CARD ──
function ShareCard({workout, prs, t, onClose}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = 800; canvas.height = 480;

    // Background gradient
    const grad = ctx.createLinearGradient(0,0,800,480);
    grad.addColorStop(0,"#fdf6ef"); grad.addColorStop(0.5,"#fae4d0"); grad.addColorStop(1,"#f0f7f1");
    ctx.fillStyle = grad; ctx.fillRect(0,0,800,480);

    // Blob decoration
    ctx.beginPath(); ctx.arc(700,80,200,0,Math.PI*2);
    ctx.fillStyle = "rgba(245,196,168,0.4)"; ctx.fill();
    ctx.beginPath(); ctx.arc(100,400,150,0,Math.PI*2);
    ctx.fillStyle = "rgba(200,223,201,0.35)"; ctx.fill();

    // Logo
    ctx.font = "300 52px 'Georgia', serif"; ctx.fillStyle = "#1a1612"; ctx.fillText("f", 52, 90);
    ctx.font = "italic 300 52px 'Georgia', serif"; ctx.fillStyle = "#d4714a"; ctx.fillText("orm", 78, 90);

    // Workout name
    ctx.font = "300 38px 'Georgia', serif"; ctx.fillStyle = "#1a1612";
    ctx.fillText(workout.name, 52, 160);

    // Date
    ctx.font = "300 18px sans-serif"; ctx.fillStyle = "#b0a398";
    ctx.fillText(new Date(workout.date).toLocaleDateString("sv-SE",{weekday:"long",day:"numeric",month:"long"}), 52, 195);

    // Duration
    if (workout.duration) {
      const m = Math.floor(workout.duration/60), s = workout.duration%60;
      ctx.font = "400 16px sans-serif"; ctx.fillStyle = "#6b5f55";
      ctx.fillText(`⏱ ${m}:${String(s).padStart(2,"0")}`, 52, 225);
    }

    // Exercises
    let y = 270;
    (workout.exercises||[]).slice(0,5).forEach(ex => {
      const doneSets = ex.sets.filter(s=>s.done).length;
      const maxKg = Math.max(...ex.sets.map(s=>parseFloat(s.kg)||0));
      const isPR = prs[ex.name] && maxKg >= prs[ex.name];
      ctx.font = "400 17px sans-serif"; ctx.fillStyle = "#1a1612";
      ctx.fillText(`• ${ex.name}`, 52, y);
      ctx.font = "300 15px sans-serif"; ctx.fillStyle = "#6b5f55";
      ctx.fillText(`${doneSets} set${maxKg > 0 ? " · "+maxKg+"kg" : ""}${isPR?" 🏆":""}`, 280, y);
      y += 34;
    });

    // PR badge
    const prCount = (workout.exercises||[]).filter(ex => {
      const maxKg = Math.max(...ex.sets.map(s=>parseFloat(s.kg)||0));
      return prs[ex.name] && maxKg >= prs[ex.name];
    }).length;
    if (prCount > 0) {
      ctx.fillStyle = "#d4714a";
      roundRect(ctx, 52, y+10, 160, 40, 20);
      ctx.font = "400 15px sans-serif"; ctx.fillStyle = "white";
      ctx.fillText(`🏆 ${prCount} nytt PR!`, 82, y+35);
    }

    // Footer
    ctx.font = "300 13px sans-serif"; ctx.fillStyle = "#c0b8b0";
    ctx.fillText("form — Din personliga träning", 52, 460);
  }, [workout]);

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y);
    ctx.quadraticCurveTo(x+w,y,x+w,y+r); ctx.lineTo(x+w,y+h-r);
    ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h); ctx.lineTo(x+r,y+h);
    ctx.quadraticCurveTo(x,y+h,x,y+h-r); ctx.lineTo(x,y+r);
    ctx.quadraticCurveTo(x,y,x+r,y); ctx.closePath(); ctx.fill();
  }

  function download() {
    const a = document.createElement("a");
    a.download = `form-${workout.name}-${workout.date}.png`;
    a.href = canvasRef.current.toDataURL("image/png");
    a.click();
  }

  return (
    <div onClick={e=>{if(e.target===e.currentTarget)onClose()}} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.4)",backdropFilter:"blur(8px)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
      <div style={{background:t.bg,borderRadius:28,padding:28,width:"100%",maxWidth:520,animation:"fadeUp .3s ease",boxShadow:"0 30px 80px rgba(0,0,0,0.2)"}}>
        <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.4rem",color:t.text,marginBottom:16}}>Dela ditt pass</div>
        <canvas ref={canvasRef} style={{width:"100%",borderRadius:16,marginBottom:16}}/>
        <div style={{display:"flex",gap:10}}>
          <button onClick={download} style={{flex:1,padding:"13px",borderRadius:14,background:t.text,color:t.bg==="dark"?"#0f0e0d":"white",border:"none",fontFamily:"'Cormorant Garamond',serif",fontSize:"1.1rem",fontStyle:"italic",cursor:"pointer"}}>Ladda ner →</button>
          <button onClick={onClose} style={{padding:"13px 18px",borderRadius:14,background:"transparent",color:t.textLight,border:`1.5px solid ${t.inputBorder}`,fontFamily:"'DM Sans',sans-serif",fontSize:"0.82rem",cursor:"pointer"}}>Stäng</button>
        </div>
      </div>
    </div>
  );
}

// ── 1RM CALCULATOR PANEL ──
function OneRMPanel({prs, t}) {
  const [kg, setKg] = useState(""); const [reps, setReps] = useState("");
  const result = kg && reps ? calc1RM(parseFloat(kg), parseInt(reps)) : null;
  return (
    <div style={{borderRadius:28,overflow:"hidden",background:t.card,border:`1px solid ${t.cardBorder}`,boxShadow:"0 8px 32px rgba(0,0,0,0.06)",padding:0}}>
      <div style={{padding:"20px 24px 16px",borderBottom:`1px solid ${t.cardBorder}`}}>
        <div style={{fontSize:"0.6rem",letterSpacing:"2.5px",textTransform:"uppercase",color:t.textLight,marginBottom:5,fontWeight:300}}>Epley-formeln</div>
        <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.4rem",color:t.text}}>Estimerat 1RM</div>
      </div>
      <div style={{padding:"18px 24px"}}>
        <div style={{display:"flex",gap:10,marginBottom:14}}>
          <input value={kg} onChange={e=>setKg(e.target.value)} placeholder="Vikt (kg)" type="number"
            style={{flex:1,padding:"11px 14px",borderRadius:14,border:`1.5px solid ${t.inputBorder}`,background:t.input,fontFamily:"'DM Sans',sans-serif",fontSize:"0.88rem",color:t.text}}/>
          <input value={reps} onChange={e=>setReps(e.target.value)} placeholder="Reps" type="number"
            style={{flex:1,padding:"11px 14px",borderRadius:14,border:`1.5px solid ${t.inputBorder}`,background:t.input,fontFamily:"'DM Sans',sans-serif",fontSize:"0.88rem",color:t.text}}/>
        </div>
        {result && (
          <div style={{background:"linear-gradient(135deg,rgba(212,113,74,0.1),rgba(242,169,126,0.06))",border:"1px solid rgba(212,113,74,0.2)",borderRadius:18,padding:"20px",textAlign:"center",marginBottom:16}}>
            <div style={{fontSize:"0.6rem",color:t.textLight,textTransform:"uppercase",letterSpacing:"2px",marginBottom:8}}>Estimerat maxlyft</div>
            <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"3.2rem",color:t.accent,lineHeight:1,fontWeight:300}}>{result}</div>
            <div style={{fontSize:"0.7rem",color:t.textLight,marginTop:4}}>kg</div>
          </div>
        )}
        {Object.keys(prs).length > 0 && (
          <div>
            <div style={{fontSize:"0.6rem",color:t.textLight,textTransform:"uppercase",letterSpacing:"2px",marginBottom:12}}>Dina PRs → estimerat 1RM</div>
            {Object.entries(prs).map(([name,maxKg])=>(
              <div key={name} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:`1px solid ${t.cardBorder}`}}>
                <span style={{fontSize:"0.82rem",color:t.text}}>{name}</span>
                <div style={{display:"flex",alignItems:"center",gap:6}}>
                  <span style={{fontSize:"0.75rem",color:t.textLight}}>{maxKg} kg</span>
                  <span style={{fontSize:"0.65rem",color:t.textLight}}>→</span>
                  <span style={{fontSize:"0.88rem",color:t.accent,fontFamily:"'Cormorant Garamond',serif"}}>{calc1RM(maxKg,5)} kg</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── BODY MEASUREMENTS ──
function BodyMeasurements({measurements, onSave, t}) {
  const fields = ["Midja","Höft","Bröst","Armar","Lår","Hals"];
  const [vals, setVals] = useState({});
  const latest = measurements[0] || {};

  function save() {
    if (Object.keys(vals).length === 0) return;
    onSave({ date: dateStr(), ...vals });
    setVals({});
  }

  return (
    <div style={{gridColumn:"1/-1",borderRadius:28,overflow:"hidden",background:t.card,border:`1px solid ${t.cardBorder}`,boxShadow:"0 8px 32px rgba(0,0,0,0.06)",padding:0}}>
      <div style={{padding:"22px 26px 16px",borderBottom:`1px solid ${t.cardBorder}`}}>
        <div style={{fontSize:"0.6rem",letterSpacing:"2.5px",textTransform:"uppercase",color:t.textLight,marginBottom:5,fontWeight:300}}>Antropometri</div>
        <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.5rem",color:t.text}}>Kroppsmått</div>
      </div>
      <div style={{padding:"20px 26px 24px"}}>
        {measurements.length > 0 && (
          <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:20}}>
            {fields.filter(f=>latest[f]).map(f=>(
              <div key={f} style={{background:"linear-gradient(135deg,rgba(212,113,74,0.08),rgba(242,169,126,0.04))",border:"1px solid rgba(212,113,74,0.15)",borderRadius:14,padding:"10px 16px",minWidth:80,textAlign:"center"}}>
                <div style={{fontSize:"0.58rem",color:t.textLight,textTransform:"uppercase",letterSpacing:"1.5px",marginBottom:4}}>{f}</div>
                <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.2rem",color:t.text,fontWeight:300}}>{latest[f]}</div>
                <div style={{fontSize:"0.6rem",color:t.textLight}}>cm</div>
              </div>
            ))}
          </div>
        )}
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:16}}>
          {fields.map(f=>(
            <div key={f}>
              <div style={{fontSize:"0.62rem",color:t.textLight,textTransform:"uppercase",letterSpacing:"1.2px",marginBottom:5,fontWeight:300}}>{f}</div>
              <input value={vals[f]||""} onChange={e=>setVals(p=>({...p,[f]:e.target.value}))}
                placeholder={latest[f]?`${latest[f]}`:"cm"} type="number" step="0.1"
                style={{width:"100%",padding:"10px 12px",borderRadius:14,border:`1.5px solid ${t.inputBorder}`,background:t.input,fontFamily:"'DM Sans',sans-serif",fontSize:"0.85rem",color:t.text}}/>
            </div>
          ))}
        </div>
        <button onClick={save} style={{padding:"13px 26px",borderRadius:50,border:"none",background:"linear-gradient(135deg,#1a1612,#2a2218)",color:"white",fontFamily:"'DM Sans',sans-serif",fontSize:"0.82rem",cursor:"pointer",boxShadow:"0 4px 16px rgba(0,0,0,0.15)"}}>Spara mått →</button>
        {latest.date && <div style={{fontSize:"0.68rem",color:t.textLight,marginTop:10}}>Senast mätt: {new Date(latest.date).toLocaleDateString("sv-SE",{day:"numeric",month:"long",year:"numeric"})}</div>}
      </div>
    </div>
  );
}

// ── SIDE EFFECTS DIARY ──
function SideEffectsDiary({diary, onSave, t}) {
  const [nausea, setNausea] = useState(0);
  const [appetite, setAppetite] = useState(3);
  const [energy, setEnergy] = useState(3);
  const [note, setNote] = useState("");

  function save() {
    onSave({ date: dateStr(), nausea, appetite, energy, note });
    setNausea(0); setAppetite(3); setEnergy(3); setNote("");
  }

  const Scale = ({label, val, setVal, low, high}) => (
    <div style={{marginBottom:16}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
        <span style={{fontSize:"0.78rem",color:t.textMid,fontWeight:400}}>{label}</span>
        <span style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1rem",color:"#9c6ddc",fontWeight:300}}>{val}/5</span>
      </div>
      <div style={{display:"flex",gap:5}}>
        {[1,2,3,4,5].map(v=>(
          <button key={v} onClick={()=>setVal(v)} style={{
            flex:1,height:36,borderRadius:10,border:"none",cursor:"pointer",transition:"all .2s",
            background:val>=v?"linear-gradient(135deg,#7c4dbc,#9c6ddc)":"rgba(124,77,188,0.08)",
            boxShadow:val>=v?"0 2px 8px rgba(124,77,188,0.25)":"none",
          }}/>
        ))}
      </div>
      <div style={{display:"flex",justifyContent:"space-between",marginTop:5}}>
        <span style={{fontSize:"0.62rem",color:t.textLight}}>{low}</span>
        <span style={{fontSize:"0.62rem",color:t.textLight}}>{high}</span>
      </div>
    </div>
  );

  return (
    <div style={{borderRadius:28,overflow:"hidden",background:t.card,border:`1px solid ${t.cardBorder}`,boxShadow:"0 8px 32px rgba(0,0,0,0.06)",padding:0}}>
      <div style={{padding:"20px 24px 14px",borderBottom:`1px solid ${t.cardBorder}`,background:"linear-gradient(135deg,rgba(124,77,188,0.06),transparent)"}}>
        <div style={{fontSize:"0.6rem",letterSpacing:"2.5px",textTransform:"uppercase",color:"#9c6ddc",marginBottom:5,fontWeight:300}}>Mounjaro · Välmående</div>
        <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.4rem",color:t.text,marginBottom:2}}>Biverkningsdagbok</div>
        <div style={{fontSize:"0.7rem",color:t.textLight}}>Logga hur du mår efter injektionen</div>
      </div>
      <div style={{padding:"18px 24px"}}>
        <Scale label="Illamående" val={nausea} setVal={setNausea} low="Ingen" high="Kraftigt"/>
        <Scale label="Aptit" val={appetite} setVal={setAppetite} low="Ingen hunger" high="Normalt"/>
        <Scale label="Energi" val={energy} setVal={setEnergy} low="Trött" high="Pigg"/>
        <input value={note} onChange={e=>setNote(e.target.value)} placeholder="Anteckning (valfritt)..."
          style={{width:"100%",padding:"11px 14px",borderRadius:14,border:`1.5px solid ${t.inputBorder}`,background:t.input,fontFamily:"'DM Sans',sans-serif",fontSize:"0.84rem",color:t.text,marginBottom:14}}/>
        <button onClick={save} style={{width:"100%",padding:"13px",borderRadius:50,border:"none",background:"linear-gradient(135deg,#7c4dbc,#5c2d9c)",color:"white",fontFamily:"'DM Sans',sans-serif",fontSize:"0.82rem",cursor:"pointer",boxShadow:"0 4px 16px rgba(124,77,188,0.3)"}}>Spara →</button>
      </div>
      {diary.length>0&&<div style={{borderTop:`1px solid ${t.cardBorder}`}}>
        {diary.slice(0,4).map((d,i)=>(
          <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 24px",borderBottom:i<3&&i<diary.length-1?`1px solid ${t.cardBorder}`:"none",fontSize:"0.8rem"}}>
            <span style={{color:t.textMid}}>{new Date(d.date).toLocaleDateString("sv-SE",{weekday:"short",day:"numeric",month:"short"})}</span>
            <div style={{display:"flex",gap:8}}>
              {[["😴",d.nausea],["🍽",d.appetite],["⚡",d.energy]].map(([em,v])=>(
                <span key={em} style={{fontSize:"0.75rem",color:t.text,background:t.accentSoft,padding:"3px 9px",borderRadius:20}}>{em} {v}/5</span>
              ))}
            </div>
          </div>
        ))}
      </div>}
    </div>
  );
}

// ── MOUNJARO CARD ──
function MounjaroCard({mounjaroLog, onToggle, t}) {
  const today = dateStr();
  const takenToday = mounjaroLog.includes(today);
  const daysUntil = Math.max(0, Math.ceil((new Date("2026-03-09") - new Date(today)) / 86400000));
  const totalDoses = 3; // 3 doser tagna hittills
  const totalWeeks = 16;
  const progress = (totalDoses / totalWeeks) * 100;

  // Dose schedule: 2.5mg weeks 1-4, 5mg weeks 5-8, 7.5mg weeks 9-12, 10mg weeks 13-16
  const schedule = [
    {week:"1–4",  dose:"2,5 mg", done:true,  current:true},
    {week:"5–8",  dose:"5 mg",   done:false, current:false},
    {week:"9–12", dose:"7,5 mg", done:false, current:false},
    {week:"13–16",dose:"10 mg",  done:false, current:false},
  ];

  return (
    <div style={{marginBottom:24,borderRadius:32,overflow:"hidden",position:"relative",boxShadow:"0 24px 70px rgba(60,20,100,0.22), 0 2px 12px rgba(0,0,0,0.1)"}}>

      {/* ══ HERO ══ */}
      <div style={{
        background:"linear-gradient(140deg,#1a0b35 0%,#2e1260 35%,#4a2080 65%,#5c2d9c 100%)",
        padding:"28px 28px 24px", position:"relative", overflow:"hidden"
      }}>
        {/* Texture orbs */}
        <div style={{position:"absolute",top:-80,right:-80,width:280,height:280,borderRadius:"50%",background:"rgba(255,255,255,0.04)",pointerEvents:"none"}}/>
        <div style={{position:"absolute",top:20,right:40,width:100,height:100,borderRadius:"50%",background:"rgba(180,120,255,0.08)",pointerEvents:"none"}}/>
        <div style={{position:"absolute",bottom:-60,left:-20,width:200,height:200,borderRadius:"50%",background:"rgba(212,113,74,0.12)",filter:"blur(50px)",pointerEvents:"none"}}/>
        <div style={{position:"absolute",bottom:0,right:0,width:160,height:160,borderRadius:"50%",background:"rgba(100,60,180,0.2)",filter:"blur(40px)",pointerEvents:"none"}}/>

        {/* Top row */}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:22}}>
          <div>
            <div style={{fontSize:"0.58rem",letterSpacing:"3.5px",textTransform:"uppercase",color:"rgba(255,255,255,0.35)",marginBottom:7,fontWeight:300}}>GIP / GLP-1 · Tirzepatid</div>
            <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"2.6rem",fontWeight:300,color:"white",lineHeight:0.95,letterSpacing:"-1px"}}>Mounjaro</div>
            <div style={{fontSize:"0.7rem",color:"rgba(255,255,255,0.38)",marginTop:6,letterSpacing:"0.5px"}}>Subkutan injektion · Eli Lilly</div>
          </div>

          {/* Dose pill */}
          <div style={{
            background:"rgba(255,255,255,0.08)",
            backdropFilter:"blur(20px)",
            border:"1px solid rgba(255,255,255,0.12)",
            borderRadius:22,padding:"14px 20px",textAlign:"center",
            boxShadow:"inset 0 1px 0 rgba(255,255,255,0.12)"
          }}>
            <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"3rem",color:"white",lineHeight:1,fontWeight:300,letterSpacing:"-1px"}}>2,5</div>
            <div style={{fontSize:"0.58rem",color:"rgba(255,255,255,0.4)",letterSpacing:"2.5px",textTransform:"uppercase",marginTop:3}}>mg / dos</div>
            <div style={{marginTop:8,fontSize:"0.64rem",color:"rgba(180,140,255,0.8)",background:"rgba(255,255,255,0.07)",borderRadius:20,padding:"3px 10px"}}>Vecka 1–4</div>
          </div>
        </div>

        {/* Progress bar */}
        <div style={{marginBottom:18}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:7}}>
            <span style={{fontSize:"0.62rem",color:"rgba(255,255,255,0.38)",letterSpacing:"1.5px",textTransform:"uppercase"}}>Behandlingsförlopp</span>
            <span style={{fontSize:"0.68rem",color:"rgba(255,255,255,0.55)",fontVariantNumeric:"tabular-nums"}}>{totalDoses} / {totalWeeks} doser</span>
          </div>
          <div style={{height:4,background:"rgba(255,255,255,0.08)",borderRadius:4,overflow:"hidden",position:"relative"}}>
            <div style={{
              position:"absolute",inset:"0 auto 0 0",
              background:"linear-gradient(90deg,rgba(180,120,255,0.9),rgba(255,180,120,0.7))",
              borderRadius:4,width:`${progress}%`,
              boxShadow:"0 0 12px rgba(180,120,255,0.6)",
              transition:"width .8s cubic-bezier(0.16,1,0.3,1)"
            }}/>
          </div>
          {/* Week markers */}
          <div style={{display:"flex",justifyContent:"space-between",marginTop:5}}>
            {[1,4,8,12,16].map(w=>(
              <span key={w} style={{fontSize:"0.55rem",color:"rgba(255,255,255,0.22)"}}>{w === 1 ? "v.1" : `v.${w}`}</span>
            ))}
          </div>
        </div>

        {/* Dose schedule pills */}
        <div style={{display:"flex",gap:7}}>
          {schedule.map((s,i)=>(
            <div key={i} style={{
              flex:1, borderRadius:12, padding:"8px 6px", textAlign:"center",
              background: s.current ? "rgba(180,120,255,0.18)" : s.done ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.03)",
              border: s.current ? "1px solid rgba(180,120,255,0.4)" : "1px solid rgba(255,255,255,0.07)",
              transition:"all .3s"
            }}>
              <div style={{fontSize:"0.7rem",fontWeight:s.current?500:300,color:s.current?"rgba(200,160,255,1)":s.done?"rgba(255,255,255,0.4)":"rgba(255,255,255,0.2)"}}>{s.dose}</div>
              <div style={{fontSize:"0.55rem",color:"rgba(255,255,255,0.25)",marginTop:2,letterSpacing:"0.5px"}}>v.{s.week}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ══ STATS ROW ══ */}
      <div style={{
        background: t.bg === "#0f0e0d"
          ? "rgba(22,12,40,0.95)"
          : "rgba(248,244,255,0.97)",
        backdropFilter:"blur(20px)",
        display:"grid", gridTemplateColumns:"1fr 1fr 1fr",
        borderBottom:`1px solid ${t.bg === "#0f0e0d" ? "rgba(120,80,180,0.15)" : "rgba(120,80,180,0.1)"}`
      }}>
        {[
          {label:"Nästa dos", val: daysUntil === 0 ? "Idag 💉" : daysUntil === 1 ? "Imorgon ⏰" : `${daysUntil} dagar`, urgent:daysUntil<=1},
          {label:"Startdatum", val:"16 feb 2026"},
          {label:"Doshöjning", val:"9 mars → 5mg"},
        ].map(({label,val,urgent},i)=>(
          <div key={i} style={{padding:"15px 18px",borderRight:i<2?`1px solid ${t.bg==="dark"?"rgba(120,80,180,0.12)":"rgba(120,80,180,0.08)"}`:"none"}}>
            <div style={{fontSize:"0.58rem",color:t.textLight,textTransform:"uppercase",letterSpacing:"1.5px",marginBottom:6,fontWeight:300}}>{label}</div>
            <div style={{fontSize:"0.84rem",color:urgent?"#b060e0":t.text,fontWeight:urgent?500:400,lineHeight:1.3}}>{val}</div>
          </div>
        ))}
      </div>

      {/* ══ DOCTOR STRIP ══ */}
      <div style={{
        background: t.bg === "#0f0e0d" ? "rgba(18,8,32,0.98)" : "rgba(244,240,252,0.98)",
        backdropFilter:"blur(20px)",
        padding:"14px 22px",
        display:"flex", alignItems:"center", justifyContent:"space-between",
        borderBottom:`1px solid ${t.bg==="dark"?"rgba(120,80,180,0.1)":"rgba(120,80,180,0.08)"}`
      }}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:32,height:32,borderRadius:"50%",background:"linear-gradient(135deg,#7c4dbc,#b080e0)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"0.8rem",flexShrink:0}}>👩‍⚕️</div>
          <div>
            <div style={{fontSize:"0.78rem",fontWeight:500,color:t.text}}>Dr. Paloma</div>
            <div style={{fontSize:"0.65rem",color:t.textLight}}>Supernormal AB · supernormal.health</div>
          </div>
        </div>
        <div style={{fontSize:"0.65rem",color:"#9c6ddc",background:"rgba(124,77,188,0.1)",padding:"4px 12px",borderRadius:20,border:"1px solid rgba(124,77,188,0.2)"}}>Aktiv patient</div>
      </div>

      {/* ══ ACTION ══ */}
      <div style={{
        background: t.bg === "#0f0e0d" ? "rgba(18,8,32,0.98)" : "rgba(244,240,252,0.98)",
        backdropFilter:"blur(20px)",
        padding:"18px 22px",
        display:"flex", alignItems:"center", justifyContent:"space-between"
      }}>
        <div>
          <div style={{fontSize:"0.65rem",color:t.textLight,marginBottom:2}}>Senaste dos</div>
          <div style={{fontSize:"0.82rem",color:t.text}}>{mounjaroLog[0] ? new Date(mounjaroLog[0]).toLocaleDateString("sv-SE",{weekday:"short",day:"numeric",month:"short"}) : "Inte loggad"}</div>
        </div>
        <button onClick={onToggle} style={{
          padding:"13px 28px", borderRadius:50, border:"none", cursor:"pointer",
          fontFamily:"'DM Sans',sans-serif", fontSize:"0.82rem", fontWeight:500,
          letterSpacing:"0.3px", transition:"all .3s",
          background: takenToday
            ? "linear-gradient(135deg,#4d9960,#3a7a4a)"
            : "linear-gradient(135deg,#7c4dbc,#4a2080)",
          color:"white",
          boxShadow: takenToday
            ? "0 6px 20px rgba(77,153,96,0.4)"
            : "0 6px 24px rgba(100,50,180,0.5), inset 0 1px 0 rgba(255,255,255,0.15)",
        }}>
          {takenToday ? "✓ Tagen idag" : "Markera som tagen →"}
        </button>
      </div>
    </div>
  );
}

// ── STREAK ──
function StreakBadge({workoutData, t}) {
  let streak = 0, longest = 0, cur = 0;
  const sorted = Object.keys(workoutData).filter(d=>workoutData[d].done).sort();
  if (sorted.length > 0) {
    let prev = null;
    sorted.forEach(d => {
      if (!prev) { cur = 1; }
      else {
        const diff = (new Date(d) - new Date(prev)) / 86400000;
        cur = diff <= 7 ? cur + 1 : 1;
      }
      longest = Math.max(longest, cur);
      prev = d;
    });
    const daysSinceLast = (new Date() - new Date(sorted[sorted.length-1])) / 86400000;
    streak = daysSinceLast <= 7 ? cur : 0;
  }
  return (
    <div style={{borderRadius:28,overflow:"hidden",boxShadow:"0 8px 32px rgba(0,0,0,0.06)",background:streak>0?"linear-gradient(145deg,#1a0d00,#3a1a00,#5a2d0a)":t.card,border:`1px solid ${streak>0?"rgba(255,140,50,0.3)":t.cardBorder}`}}>
      <div style={{padding:"20px",textAlign:"center",position:"relative",overflow:"hidden"}}>
        {streak>0&&<div style={{position:"absolute",inset:0,background:"radial-gradient(circle at 50% 80%,rgba(255,120,20,0.15),transparent 70%)",pointerEvents:"none"}}/>}
        <div style={{fontSize:"0.58rem",color:streak>0?"rgba(255,180,80,0.6)":t.textLight,textTransform:"uppercase",letterSpacing:"2px",marginBottom:8,fontWeight:300}}>Streak</div>
        <div style={{fontSize:"2rem",marginBottom:2}}>{streak>0?"🔥":"—"}</div>
        <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"2.6rem",color:streak>0?"#ffb040":t.textLight,lineHeight:1,fontWeight:300}}>{streak}</div>
        <div style={{fontSize:"0.7rem",color:streak>0?"rgba(255,180,80,0.7)":t.textMid,marginTop:4}}>veckor i rad</div>
        <div style={{fontSize:"0.65rem",color:streak>0?"rgba(255,150,50,0.5)":t.textLight,marginTop:5}}>Längst: {longest} v</div>
      </div>
    </div>
  );
}

// ── WORKOUT PREVIEW MODAL ──
function WorkoutPreviewModal({ dk, t, onStart, onClose }) {
  const prog = PPL[dk];
  if (!prog) return null;

  const intensityColor = (i) => ({
    "Tung":  ["#c45a35","rgba(196,90,53,0.12)"],
    "Medel": ["#7c4dbc","rgba(124,77,188,0.12)"],
    "Lätt":  ["#4a9a5a","rgba(74,154,90,0.12)"],
  }[i] || ["#888","rgba(128,128,128,0.1)"]);

  const muscleGroups = [...new Set(prog.exercises.map(e => e.muscle))];
  const totalSets = prog.exercises.reduce((s,e) => s + e.sets, 0);

  return (
    <div onClick={e=>{ if(e.target===e.currentTarget) onClose(); }}
      style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",backdropFilter:"blur(12px)",zIndex:300,display:"flex",alignItems:"flex-end",justifyContent:"center",padding:"0 0 0 0"}}>
      <div style={{
        background:t.bg, width:"100%", maxWidth:680,
        borderRadius:"32px 32px 0 0",
        maxHeight:"92vh", overflowY:"auto",
        animation:"fadeUp .35s cubic-bezier(0.16,1,0.3,1)",
        boxShadow:"0 -20px 80px rgba(0,0,0,0.25)"
      }}>
        {/* Hero */}
        <div style={{
          background:"linear-gradient(140deg,#1a0e00,#3a1e00,#5a3010)",
          padding:"32px 28px 26px", position:"relative", overflow:"hidden",
          borderRadius:"32px 32px 0 0"
        }}>
          <div style={{position:"absolute",top:-60,right:-60,width:220,height:220,borderRadius:"50%",background:"rgba(255,255,255,0.04)",pointerEvents:"none"}}/>
          <div style={{position:"absolute",bottom:-40,left:20,width:160,height:160,borderRadius:"50%",background:"rgba(212,113,74,0.12)",filter:"blur(40px)",pointerEvents:"none"}}/>

          {/* Close */}
          <button onClick={onClose} style={{position:"absolute",top:20,right:20,width:36,height:36,borderRadius:"50%",background:"rgba(255,255,255,0.1)",border:"1px solid rgba(255,255,255,0.15)",color:"rgba(255,255,255,0.7)",fontSize:"1rem",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",backdropFilter:"blur(10px)"}}>✕</button>

          <div style={{display:"flex",alignItems:"flex-start",gap:14,marginBottom:20}}>
            <div style={{fontSize:"2.2rem"}}>{prog.emoji}</div>
            <div>
              <div style={{fontSize:"0.58rem",letterSpacing:"3px",textTransform:"uppercase",color:"rgba(255,200,100,0.5)",marginBottom:5}}>Pass-förhandsvisning</div>
              <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"2rem",color:"white",fontWeight:300,lineHeight:1}}>{prog.name}</div>
              <div style={{fontSize:"0.72rem",color:"rgba(255,180,80,0.5)",marginTop:4}}>{prog.focus}</div>
            </div>
          </div>

          {/* Stats row */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:10}}>
            {[
              {label:"Övningar", val:prog.exercises.length},
              {label:"Totalt sets", val:totalSets},
              {label:"Tid", val:prog.duration.split("–")[0]+"m"},
              {label:"Muskler", val:muscleGroups.length},
            ].map(({label,val})=>(
              <div key={label} style={{background:"rgba(255,255,255,0.07)",borderRadius:14,padding:"10px 12px",textAlign:"center",border:"1px solid rgba(255,255,255,0.08)"}}>
                <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.4rem",color:"white",fontWeight:300,lineHeight:1}}>{val}</div>
                <div style={{fontSize:"0.58rem",color:"rgba(255,255,255,0.35)",marginTop:3,textTransform:"uppercase",letterSpacing:"1px"}}>{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Muscle group chips */}
        <div style={{padding:"18px 28px 0",display:"flex",flexWrap:"wrap",gap:8}}>
          {muscleGroups.map(m => (
            <span key={m} style={{fontSize:"0.72rem",color:t.textMid,background:t.card,border:`1px solid ${t.cardBorder}`,padding:"5px 14px",borderRadius:20}}>{m}</span>
          ))}
        </div>

        {/* Exercise list */}
        <div style={{padding:"16px 28px 28px"}}>
          <div style={{fontSize:"0.6rem",letterSpacing:"2.5px",textTransform:"uppercase",color:t.textLight,marginBottom:14,fontWeight:300}}>Övningar</div>
          {prog.exercises.map((ex, i) => {
            const [ic, bg] = intensityColor(ex.intensity);
            return (
              <div key={i} style={{
                display:"flex",gap:14,padding:"14px 0",
                borderBottom: i < prog.exercises.length-1 ? `1px solid ${t.cardBorder}` : "none",
                animation:`fadeUp .3s ease ${i*0.05}s both`
              }}>
                {/* Number */}
                <div style={{width:32,height:32,borderRadius:10,background:bg,border:`1px solid ${ic}33`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"0.75rem",color:ic,flexShrink:0,fontWeight:500,marginTop:2}}>{i+1}</div>
                <div style={{flex:1}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:4}}>
                    <div style={{fontSize:"0.95rem",color:t.text,fontWeight:400}}>{ex.name}</div>
                    <div style={{display:"flex",alignItems:"center",gap:8,flexShrink:0,marginLeft:10}}>
                      <span style={{fontSize:"0.72rem",color:t.textMid,background:t.card,padding:"3px 10px",borderRadius:20,border:`1px solid ${t.cardBorder}`,whiteSpace:"nowrap"}}>{ex.sets} × {ex.reps}</span>
                      <span style={{fontSize:"0.62rem",color:ic,background:bg,padding:"3px 9px",borderRadius:20,whiteSpace:"nowrap"}}>{ex.intensity}</span>
                    </div>
                  </div>
                  {ex.note && <div style={{fontSize:"0.72rem",color:t.textLight,lineHeight:1.5}}>{ex.note}</div>}
                </div>
              </div>
            );
          })}
        </div>

        {/* Action */}
        <div style={{padding:"0 28px 36px",display:"flex",gap:12}}>
          <button onClick={onClose} style={{flex:1,padding:"15px",borderRadius:18,border:`1.5px solid ${t.cardBorder}`,background:"transparent",color:t.textMid,fontFamily:"'DM Sans',sans-serif",fontSize:"0.88rem",cursor:"pointer"}}>Stäng</button>
          <button onClick={onStart}
            onMouseEnter={e=>{e.target.style.transform="translateY(-2px)";e.target.style.boxShadow="0 16px 40px rgba(212,113,74,0.45)";}}
            onMouseLeave={e=>{e.target.style.transform="none";e.target.style.boxShadow="0 8px 28px rgba(212,113,74,0.3)";}}
            style={{flex:2,padding:"15px",borderRadius:18,border:"none",background:"linear-gradient(135deg,#d4714a,#c45a35)",color:"white",fontFamily:"'Cormorant Garamond',serif",fontSize:"1.2rem",fontStyle:"italic",cursor:"pointer",transition:"all .25s",boxShadow:"0 8px 28px rgba(212,113,74,0.3)"}}>
            Starta {prog.name} →
          </button>
        </div>
      </div>
    </div>
  );
}

// ── MAIN APP ──
export default function App() {
  const [loaded, setLoaded]       = useState(false);
  const [dark, setDark]           = useState(false);
  const [page, setPage]           = useState("home");
  const [workoutData, setWD]      = useState({});
  const [weightLog, setWL]        = useState([]);
  const [mounjaroLog, setML]      = useState([]);
  const [prs, setPrs]             = useState({});
  const [measurements, setMeas]   = useState([]);
  const [sideEffects, setSE]      = useState([]);
  const [activeWorkout, setAW]    = useState(null);
  const [generatedWorkout, setGW] = useState(null);
  const [dataLoaded, setDL]       = useState(false);
  const [timerOpen, setTO]        = useState(false);
  const [timerSec, setTS]         = useState(120);
  const [timerRunning, setTR]     = useState(false);
  const [timerLeft, setTL]        = useState(120);
  const [elapsed, setElapsed]     = useState(0);
  const [genLoading, setGL]       = useState(false);
  const [toast, setToast]         = useState(null);
  const [confetti, setConfetti]   = useState(false);
  const [shareWorkout, setShare]  = useState(null);
  const [newPRs, setNewPRs]       = useState([]);
  const [previewDk, setPreviewDk] = useState(null);
  const [lifeLog, setLifeLog]     = useState({}); // {date: {water,sleep,sleepQ,mood,energy,focus,social,socialNote}}
  const timerRef = useRef(null);
  const elapsedRef = useRef(null);

  const t = dark ? DARK : LIGHT;

  useEffect(() => {
    (async () => {
      const [wd,wl,ml,pr,me,se,dk,ll] = await Promise.all([
        store.get("wd"), store.get("wl"), store.get("ml"), store.get("prs"),
        store.get("meas"), store.get("se"), store.get("dark"), store.get("ll")
      ]);
      if(wd) setWD(wd); if(wl) setWL(wl); if(ml) setML(ml);
      if(pr) setPrs(pr); if(me) setMeas(me); if(se) setSE(se);
      if(dk) setDark(dk); if(ll) setLifeLog(ll);
      setDL(true);
    })();
  }, []);

  useEffect(() => { if(dataLoaded) store.set("wd",workoutData); }, [workoutData,dataLoaded]);
  useEffect(() => { if(dataLoaded) store.set("wl",weightLog); }, [weightLog,dataLoaded]);
  useEffect(() => { if(dataLoaded) store.set("ml",mounjaroLog); }, [mounjaroLog,dataLoaded]);
  useEffect(() => { if(dataLoaded) store.set("prs",prs); }, [prs,dataLoaded]);
  useEffect(() => { if(dataLoaded) store.set("meas",measurements); }, [measurements,dataLoaded]);
  useEffect(() => { if(dataLoaded) store.set("se",sideEffects); }, [sideEffects,dataLoaded]);
  useEffect(() => { if(dataLoaded) store.set("dark",dark); }, [dark,dataLoaded]);
  useEffect(() => { if(dataLoaded) store.set("ll",lifeLog); }, [lifeLog,dataLoaded]);

  useEffect(() => {
    if(timerRunning) { timerRef.current = setInterval(()=>setTL(p=>{if(p<=1){clearInterval(timerRef.current);setTR(false);showToast("Vila klar! 💪");return timerSec;}return p-1;}),1000); }
    else clearInterval(timerRef.current);
    return ()=>clearInterval(timerRef.current);
  }, [timerRunning,timerSec]);

  useEffect(() => {
    if(activeWorkout){ elapsedRef.current=setInterval(()=>setElapsed(p=>p+1),1000); }
    else { clearInterval(elapsedRef.current); setElapsed(0); }
    return ()=>clearInterval(elapsedRef.current);
  }, [activeWorkout]);

  const showToast = (msg) => { setToast(msg); setTimeout(()=>setToast(null),3000); };

  function startWorkout(dk) {
    const prog = PPL[dk]; if(!prog) return;
    setAW({ dayKey:dk, date:dateStr(), name:prog.name,
      exercises:prog.exercises.map(ex=>({...ex,sets:Array.from({length:ex.sets},()=>({kg:"",reps:"",done:false}))})) });
    setPage("log");
  }

  function finishWorkout() {
    if(!activeWorkout) return;
    const newPrs = {...prs}; const foundPRs = [];
    activeWorkout.exercises.forEach(ex => {
      ex.sets.forEach(s => {
        const kg = parseFloat(s.kg);
        if(kg && kg > (newPrs[ex.name]||0)) { newPrs[ex.name]=kg; foundPRs.push(ex.name); }
      });
    });
    setPrs(newPrs);
    const saved = {...activeWorkout,done:true,duration:elapsed};
    setWD(prev=>({...prev,[dateStr()]:saved}));
    setAW(null);
    if(foundPRs.length>0) { setNewPRs(foundPRs); setConfetti(true); showToast(`🏆 Nytt PR i ${foundPRs.join(", ")}!`); setTimeout(()=>setConfetti(false),4000); }
    else showToast("Pass sparat! Bra jobbat 💪");
    setPage("home");
  }

  function updateSet(ei,si,f,v) { setAW(aw=>({...aw,exercises:aw.exercises.map((ex,i)=>i!==ei?ex:{...ex,sets:ex.sets.map((s,j)=>j!==si?s:{...s,[f]:v})})})); }
  function toggleDone(ei,si) { setAW(aw=>({...aw,exercises:aw.exercises.map((ex,i)=>i!==ei?ex:{...ex,sets:ex.sets.map((s,j)=>j!==si?s:{...s,done:!s.done})})})); }
  function addSet(ei) { setAW(aw=>({...aw,exercises:aw.exercises.map((ex,i)=>i!==ei?ex:{...ex,sets:[...ex.sets,{kg:"",reps:"",done:false}]})})); }
  function logWeight(kg) { setWL(prev=>[{date:dateStr(),kg:parseFloat(kg)},...prev.filter(w=>w.date!==dateStr())].slice(0,90)); }
  function toggleMounjaro() { const d=dateStr(); setML(prev=>prev.includes(d)?prev.filter(x=>x!==d):[d,...prev]); }

  async function generateAI(prompt) {
    setGL(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,messages:[{role:"user",content:`Du är en elitcoach. Generera ett styrketräningspass: "${prompt}". BARA JSON: {"name":"Namn","duration":"X min","exercises":[{"name":"Övning","sets":3,"reps":"8-10","note":"Tips"}]}`}]})});
      const data = await res.json();
      const text = data.content.map(c=>c.text||"").join("");
      setGW(JSON.parse(text.replace(/```json|```/g,"").trim()));
    } catch { showToast("Fel vid generering"); }
    setGL(false);
  }

  const today = todayKey();
  const todayProg = PPL[today];
  const todayDone = workoutData[dateStr()];
  const latestKg = weightLog[0]?.kg;
  const doneCount = Object.values(workoutData).filter(w=>{const d=new Date(w.date),now=new Date(),wa=new Date(now);wa.setDate(now.getDate()-7);return d>=wa&&w.done;}).length;
  const fmtTime = s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;

  if(!loaded) return <LoadingScreen onDone={()=>setLoaded(true)}/>;

  return (
    <div style={{minHeight:"100vh",background:t.bg,fontFamily:"'DM Sans',sans-serif",color:t.text,overflowX:"hidden",transition:"background .4s,color .4s"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=DM+Sans:wght@300;400;500&display=swap');
        @keyframes blobFloat{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(22px,-28px) scale(1.04)}66%{transform:translate(-14px,20px) scale(0.97)}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        @keyframes shimmer{0%,100%{opacity:.6}50%{opacity:1}}
        @keyframes prPop{0%{transform:scale(0.8);opacity:0}60%{transform:scale(1.1)}100%{transform:scale(1);opacity:1}}
        *{box-sizing:border-box;margin:0;padding:0}
        input:focus{outline:none;}
        ::-webkit-scrollbar{width:0}
      `}</style>

      <Blobs t={t}/>
      <Confetti active={confetti}/>

      {/* TOAST */}
      {toast && <div style={{position:"fixed",bottom:90,left:"50%",transform:"translateX(-50%)",background:t.text,color:t.bg,padding:"12px 24px",borderRadius:50,fontSize:"0.85rem",zIndex:997,animation:"fadeUp .3s ease",whiteSpace:"nowrap",boxShadow:"0 8px 30px rgba(0,0,0,0.15)"}}>{toast}</div>}

      {/* SHARE MODAL */}
      {shareWorkout && <ShareCard workout={shareWorkout} prs={prs} t={t} onClose={()=>setShare(null)}/>}
      {previewDk && <WorkoutPreviewModal dk={previewDk} t={t} onClose={()=>setPreviewDk(null)} onStart={()=>{setPreviewDk(null);startWorkout(previewDk);}}/>}

      {/* TIMER MODAL */}
      {timerOpen && (
        <div onClick={e=>{if(e.target===e.currentTarget){setTO(false);setTR(false);}}} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.25)",backdropFilter:"blur(6px)",zIndex:100,display:"flex",alignItems:"center",justifyContent:"center"}}>
          <div style={{background:t.bg,borderRadius:32,padding:"40px 36px",width:"90%",maxWidth:380,animation:"fadeUp .3s ease",boxShadow:"0 30px 80px rgba(0,0,0,0.12)"}}>
            <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.4rem",color:t.text,marginBottom:24}}>Vilo-timer</div>
            <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"5rem",textAlign:"center",color:t.accent,lineHeight:1,marginBottom:24}}>{fmtTime(timerLeft)}</div>
            <div style={{display:"flex",gap:8,justifyContent:"center",marginBottom:20,flexWrap:"wrap"}}>
              {[60,90,120,180].map(s=><Pill key={s} t={t} active={timerSec===s} onClick={()=>{setTS(s);setTL(s);setTR(false);}}>{Math.floor(s/60)}:{String(s%60).padStart(2,"0")}</Pill>)}
            </div>
            <button onClick={()=>{if(timerRunning)setTR(false);else{setTL(p=>p<=0?timerSec:p);setTR(true);}}} style={{width:"100%",padding:"14px",borderRadius:16,background:t.text,color:t.bg,border:"none",fontFamily:"'Cormorant Garamond',serif",fontSize:"1.2rem",fontStyle:"italic",cursor:"pointer"}}>
              {timerRunning?"Pausa":"Starta →"}
            </button>
          </div>
        </div>
      )}

      <div style={{position:"relative",zIndex:1,maxWidth:900,margin:"0 auto",padding:"0 22px 110px"}}>

        {/* NAV */}
        <nav style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"26px 0 0",animation:"fadeUp .5s ease both"}}>
          <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.6rem",fontWeight:400,letterSpacing:"-0.5px",color:t.text}}>
            f<span style={{color:t.accent,fontStyle:"italic"}}>orm</span>
          </div>
          <div style={{display:"flex",gap:6,alignItems:"center"}}>
            {/* Dark mode toggle */}
            <button onClick={()=>setDark(d=>!d)} style={{width:40,height:40,borderRadius:50,border:`1.5px solid ${t.cardBorder}`,background:t.card,cursor:"pointer",fontSize:"1rem",display:"flex",alignItems:"center",justifyContent:"center",backdropFilter:"blur(10px)",transition:"all .3s"}}>
              {dark?"☀️":"🌙"}
            </button>
            <div style={{display:"flex",gap:4,background:t.nav,borderRadius:50,padding:"4px",backdropFilter:"blur(10px)",border:`1px solid ${t.navBorder}`}}>
              {[["home","Hem"],["log","Logga"],["liv","Liv"],["progress","Progress"]].map(([id,label])=>(
                <button key={id} onClick={()=>setPage(id)} style={{padding:"8px 16px",borderRadius:50,border:"none",background:page===id?t.text:"transparent",color:page===id?(dark?"#0f0e0d":"white"):t.textMid,fontFamily:"'DM Sans',sans-serif",fontSize:"0.8rem",cursor:"pointer",transition:"all .2s",fontWeight:400}}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </nav>

        {/* ── HOME ── */}
        {page==="home" && (
          <div style={{animation:"fadeUp .6s ease .1s both"}}>
            <div style={{padding:"52px 0 28px"}}>
              <div style={{fontSize:"0.74rem",letterSpacing:"2px",textTransform:"uppercase",color:t.textLight,marginBottom:10,fontWeight:300}}>
                {new Date().toLocaleDateString("sv-SE",{weekday:"long",day:"numeric",month:"long"})}
              </div>
              <h1 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"clamp(2.4rem,6vw,3.6rem)",fontWeight:300,lineHeight:1.1,marginBottom:8,color:t.text}}>
                Välkommen,<br/><em style={{color:t.accent}}>Mustafa Neama</em>
              </h1>
              <p style={{fontSize:"0.9rem",color:t.textMid,fontWeight:300,lineHeight:1.6,maxWidth:360}}>
                {todayProg?`${todayProg.tag} idag — ${todayProg.name} väntar.`:"Bra vilodag. Återhämtning är träning."}
              </p>
            </div>

            {/* Stats + Streak */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:12,marginBottom:24}}>
              {/* Veckans pass */}
              <div style={{gridColumn:"span 1",borderRadius:28,overflow:"hidden",background:doneCount>=3?"linear-gradient(145deg,#0d1f0d,#1a3a1a,#2a5a2a)":t.card,border:`1px solid ${doneCount>=3?"rgba(80,180,80,0.3)":t.cardBorder}`,boxShadow:"0 8px 32px rgba(0,0,0,0.06)",padding:"22px 20px",position:"relative"}}>
                {doneCount>=3&&<div style={{position:"absolute",inset:0,background:"radial-gradient(circle at 50% 100%,rgba(80,200,80,0.1),transparent 70%)",pointerEvents:"none"}}/>}
                <div style={{fontSize:"0.58rem",color:doneCount>=3?"rgba(120,220,120,0.6)":t.textLight,textTransform:"uppercase",letterSpacing:"2px",marginBottom:8,fontWeight:300}}>Veckans pass</div>
                <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"2.4rem",fontWeight:300,lineHeight:1,color:doneCount>=3?"#6ddb6d":t.text}}>{doneCount}</div>
                <div style={{fontSize:"0.68rem",color:doneCount>=3?"rgba(100,200,100,0.6)":t.textMid,marginTop:4}}>av 3 obligatoriska</div>
                <div style={{marginTop:12,height:3,background:"rgba(255,255,255,0.07)",borderRadius:2,overflow:"hidden"}}>
                  <div style={{height:"100%",background:doneCount>=3?"linear-gradient(90deg,#6ddb6d,#40a040)":"linear-gradient(90deg,"+t.accent+","+t.accent+"aa)",borderRadius:2,width:`${Math.min(doneCount/3*100,100)}%`,transition:"width .6s cubic-bezier(.16,1,.3,1)"}}/>
                </div>
              </div>
              {/* Kroppsvikt */}
              <div style={{gridColumn:"span 1",borderRadius:28,background:t.card,border:`1px solid ${t.cardBorder}`,boxShadow:"0 8px 32px rgba(0,0,0,0.06)",padding:"22px 20px"}}>
                <div style={{fontSize:"0.58rem",color:t.textLight,textTransform:"uppercase",letterSpacing:"2px",marginBottom:8,fontWeight:300}}>Kroppsvikt</div>
                <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"2.4rem",fontWeight:300,lineHeight:1,color:t.text}}>{latestKg?latestKg.toFixed(1):"—"}</div>
                <div style={{fontSize:"0.68rem",color:t.textMid,marginTop:4}}>{latestKg?"kg · senast loggad":"ej loggad"}</div>
              </div>
              <StreakBadge workoutData={workoutData} t={t}/>
              {/* Veckomål */}
              <div style={{borderRadius:28,background:t.card,border:`1px solid ${t.cardBorder}`,boxShadow:"0 8px 32px rgba(0,0,0,0.06)",padding:"22px 20px"}}>
                <div style={{fontSize:"0.58rem",color:t.textLight,textTransform:"uppercase",letterSpacing:"2px",marginBottom:8,fontWeight:300}}>Veckomål</div>
                <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"2.4rem",fontWeight:300,lineHeight:1,color:t.text}}>{doneCount}<span style={{fontSize:"1.2rem",color:t.textLight}}>/3</span></div>
                <div style={{marginTop:14,display:"flex",gap:6}}>
                  {[0,1,2].map(i=><div key={i} style={{flex:1,height:4,borderRadius:2,background:i<doneCount?"linear-gradient(90deg,"+t.accent+","+t.accent+"cc)":"rgba(0,0,0,0.07)",transition:"background .4s ease"}}/>)}
                </div>
              </div>
            </div>

            <MounjaroCard mounjaroLog={mounjaroLog} onToggle={toggleMounjaro} t={t}/>

            {/* Schedule */}
            <div style={{marginBottom:22}}>
              <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.4rem",color:t.text,marginBottom:14}}>Veckoschemat</div>
              <div style={{display:"flex",flexDirection:"column",gap:10}}>
                {Object.entries(PPL).map(([dk,prog])=>{
                  const dayIdx=DAY_NAMES.indexOf(dk),isToday=dk===today;
                  const done=(()=>{const d=new Date(),curr=d.getDay(),diff=(dayIdx-curr+7)%7,td=new Date(d);td.setDate(d.getDate()-(diff===0?0:7-diff));return workoutData[dateStr(td)]?.done;})();
                  const isClickable=true;
                  return (
                    <div key={dk} onClick={()=>setPreviewDk(dk)} style={{
                      borderRadius:22,padding:"18px 22px",cursor:isToday?"pointer":"default",
                      backdropFilter:"blur(20px)",WebkitBackdropFilter:"blur(20px)",
                      transition:"transform .2s,box-shadow .2s",
                      boxShadow: isToday?"0 12px 40px rgba(212,113,74,0.2), 0 2px 8px rgba(0,0,0,0.06)":"0 4px 16px rgba(0,0,0,0.04)",
                      background: done
                        ? "linear-gradient(135deg,rgba(80,140,80,0.12),rgba(60,120,60,0.06))"
                        : isToday
                        ? "linear-gradient(135deg,rgba(212,113,74,0.12),rgba(242,169,126,0.06))"
                        : t.card,
                      border: done
                        ? "1px solid rgba(80,160,80,0.25)"
                        : isToday
                        ? "1.5px solid rgba(212,113,74,0.35)"
                        : `1px solid ${t.cardBorder}`,
                      opacity: done ? 0.7 : 1,
                    }}>
                      <div style={{display:"flex",alignItems:"center",gap:14}}>
                        <div style={{
                          width:44,height:44,borderRadius:14,flexShrink:0,
                          display:"flex",alignItems:"center",justifyContent:"center",
                          fontSize: done?"1.1rem":"0.78rem", fontWeight:500,
                          color: done?"white":isToday?"white":t.textLight,
                          background: done
                            ? "linear-gradient(135deg,#5aab5a,#3a8a3a)"
                            : isToday
                            ? "linear-gradient(135deg,#d4714a,#e8835e)"
                            : "rgba(128,128,128,0.08)",
                          boxShadow: (done||isToday)?"0 4px 12px rgba(0,0,0,0.15)":"none",
                        }}>
                          {done?"✓":SV_DAYS[dayIdx]}
                        </div>
                        <div style={{flex:1}}>
                          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:3}}>
                            <div style={{fontSize:"0.94rem",fontWeight:400,color:t.text}}>{prog.name}</div>
                            {isToday&&<span style={{fontSize:"0.6rem",background:"linear-gradient(135deg,#d4714a,#e8835e)",color:"white",padding:"3px 9px",borderRadius:20,letterSpacing:"0.5px",boxShadow:"0 2px 8px rgba(212,113,74,0.3)"}}>Idag</span>}
                          </div>
                          <div style={{fontSize:"0.73rem",color:t.textLight}}>{prog.muscles}</div>
                        </div>
                        <div style={{
                          fontSize:"0.65rem",letterSpacing:"0.5px",
                          color:prog.tag==="Obligatorisk"?t.accent:"#6aab6a",
                          background:prog.tag==="Obligatorisk"?"rgba(212,113,74,0.1)":"rgba(106,171,106,0.1)",
                          border:`1px solid ${prog.tag==="Obligatorisk"?"rgba(212,113,74,0.25)":"rgba(106,171,106,0.25)"}`,
                          padding:"4px 12px",borderRadius:20
                        }}>
                          {prog.tag}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {todayProg && !todayDone && (
              <button onClick={()=>setPreviewDk(today)}
                onMouseEnter={e=>{e.target.style.transform="translateY(-2px)";e.target.style.boxShadow="0 20px 50px rgba(212,113,74,0.4)";}}
                onMouseLeave={e=>{e.target.style.transform="translateY(0)";e.target.style.boxShadow="0 10px 36px rgba(212,113,74,0.28)";}}
                style={{width:"100%",padding:"20px",borderRadius:22,background:"linear-gradient(135deg,#d4714a,#c45a35)",color:"white",border:"none",fontFamily:"'Cormorant Garamond',serif",fontSize:"1.4rem",fontStyle:"italic",cursor:"pointer",transition:"all .3s",letterSpacing:".5px",boxShadow:"0 10px 36px rgba(212,113,74,0.28)"}}>
                Se {todayProg.name} →
              </button>
            )}
            {todayDone?.done && (
              <div style={{borderRadius:28,overflow:"hidden",background:"linear-gradient(140deg,#0d1f0d,#1a3a1a,#2d5a2d)",border:"1px solid rgba(80,180,80,0.3)",boxShadow:"0 16px 50px rgba(60,160,60,0.2)",padding:0,marginTop:8}}>
                <div style={{padding:"28px",position:"relative",overflow:"hidden"}}>
                  <div style={{position:"absolute",top:-40,right:-40,width:180,height:180,borderRadius:"50%",background:"rgba(80,200,80,0.08)",filter:"blur(30px)",pointerEvents:"none"}}/>
                  <div style={{display:"flex",alignItems:"center",gap:16}}>
                    <div style={{width:52,height:52,borderRadius:18,background:"linear-gradient(135deg,#4aab4a,#2a8a2a)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1.4rem",boxShadow:"0 6px 20px rgba(60,160,60,0.35)",flexShrink:0}}>✓</div>
                    <div>
                      <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.5rem",color:"white",fontWeight:300}}>Dagens pass klart!</div>
                      <div style={{fontSize:"0.73rem",color:"rgba(120,220,120,0.6)",marginTop:3}}>{todayDone.name} · {todayDone.duration?Math.floor(todayDone.duration/60)+" min":"Avslutat"}</div>
                    </div>
                  </div>
                  <button onClick={()=>setShare(todayDone)} style={{marginTop:18,padding:"11px 24px",borderRadius:50,border:"1px solid rgba(80,200,80,0.3)",background:"rgba(255,255,255,0.07)",color:"rgba(160,240,160,0.9)",fontFamily:"'DM Sans',sans-serif",fontSize:"0.8rem",cursor:"pointer",backdropFilter:"blur(10px)"}}>Dela pass 📤</button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── LOG ── */}
        {page==="log" && (
          <div style={{animation:"fadeUp .5s ease both"}}>
            <div style={{padding:"50px 0 24px"}}>
              <div style={{fontSize:"0.74rem",letterSpacing:"2px",textTransform:"uppercase",color:t.textLight,marginBottom:10,fontWeight:300}}>{activeWorkout?"Pågående pass":"Välj pass"}</div>
              {activeWorkout?(
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                  <div>
                    <h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"2.2rem",fontWeight:300,color:t.text}}>{activeWorkout.name}</h2>
                    <div style={{fontSize:"0.82rem",color:t.textLight,marginTop:4}}>⏱ {fmtTime(elapsed)}</div>
                  </div>
                  <button onClick={()=>setTO(true)} style={{padding:"10px 18px",borderRadius:50,border:`1.5px solid ${t.inputBorder}`,background:t.card,fontFamily:"'DM Sans',sans-serif",fontSize:"0.8rem",cursor:"pointer",color:t.textMid}}>Vila-timer</button>
                </div>
              ):<h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"2rem",fontWeight:300,color:t.text}}>Starta ett pass</h2>}
            </div>

            {!activeWorkout && (
              <div style={{display:"flex",flexDirection:"column",gap:12,marginBottom:24}}>
                {Object.entries(PPL).map(([dk,prog],i)=>(
                  <div key={dk} onClick={()=>setPreviewDk(dk)} style={{
                    borderRadius:24,padding:"20px 24px",cursor:"pointer",
                    background:t.card,border:`1px solid ${t.cardBorder}`,
                    backdropFilter:"blur(20px)",
                    boxShadow:"0 6px 24px rgba(0,0,0,0.05)",
                    transition:"transform .2s,box-shadow .2s",
                    animation:`fadeUp .4s ease ${i*.06}s both`
                  }}
                  onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow="0 14px 40px rgba(0,0,0,0.1)";}}
                  onMouseLeave={e=>{e.currentTarget.style.transform="translateY(0)";e.currentTarget.style.boxShadow="0 6px 24px rgba(0,0,0,0.05)";}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                      <div style={{display:"flex",alignItems:"center",gap:14}}>
                        <div style={{width:44,height:44,borderRadius:14,background:`linear-gradient(135deg,${prog.tag==="Obligatorisk"?"#d4714a,#e8835e":"#5aab5a,#3a8a3a"})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"1.1rem",boxShadow:"0 4px 14px rgba(0,0,0,0.15)",flexShrink:0}}>
                          {prog.name.includes("Push")?"💪":prog.name.includes("Pull")?"🔗":prog.name.includes("Legs")||prog.name.includes("Underkropp")?"🦵":"⚡"}
                        </div>
                        <div>
                          <div style={{fontSize:"0.98rem",fontWeight:400,color:t.text,marginBottom:3}}>{prog.name}</div>
                          <div style={{fontSize:"0.72rem",color:t.textLight}}>{prog.muscles} · {prog.exercises.length} övningar</div>
                        </div>
                      </div>
                      <div style={{display:"flex",alignItems:"center",gap:10}}>
                        <span style={{fontSize:"0.65rem",color:prog.tag==="Obligatorisk"?t.accent:"#6aab6a",background:prog.tag==="Obligatorisk"?"rgba(212,113,74,0.1)":"rgba(106,171,106,0.1)",border:`1px solid ${prog.tag==="Obligatorisk"?"rgba(212,113,74,0.2)":"rgba(106,171,106,0.2)"}`,padding:"4px 12px",borderRadius:20}}>{prog.tag}</span>
                        <span style={{color:t.textLight,fontSize:"1rem"}}>→</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeWorkout && activeWorkout.exercises.map((ex,ei)=>(
              <div key={ei} style={{marginBottom:16,borderRadius:28,overflow:"hidden",background:t.card,border:`1px solid ${t.cardBorder}`,boxShadow:"0 8px 32px rgba(0,0,0,0.06)",animation:`fadeUp .4s ease ${ei*.06}s both`}}>
                {/* Exercise header */}
                <div style={{padding:"20px 24px 16px",borderBottom:`1px solid ${t.cardBorder}`}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                    <div>
                      <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.25rem",color:t.text,marginBottom:3}}>{ex.name}</div>
                      {ex.note&&<div style={{fontSize:"0.72rem",color:t.textLight,marginBottom:4}}>{ex.note}</div>}
                      {prs[ex.name]&&<span style={{fontSize:"0.65rem",color:"#e8935e",background:"rgba(232,147,94,0.12)",border:"1px solid rgba(232,147,94,0.2)",padding:"3px 10px",borderRadius:20,display:"inline-block"}}>🏆 PR {prs[ex.name]} kg</span>}
                    </div>
                    <div style={{textAlign:"right"}}>
                      <div style={{fontSize:"0.6rem",color:t.textLight,textTransform:"uppercase",letterSpacing:"1.5px",marginBottom:3}}>Mål</div>
                      <div style={{fontSize:"0.88rem",color:t.text}}>{ex.reps} reps</div>
                    </div>
                  </div>
                </div>
                {/* Sets */}
                <div style={{padding:"12px 24px 16px"}}>
                  <div style={{display:"grid",gridTemplateColumns:"28px 1fr 1fr auto",gap:8,alignItems:"center",marginBottom:10}}>
                    {["#","Kg","Reps",""].map(h=><div key={h} style={{fontSize:"0.6rem",color:t.textLight,textTransform:"uppercase",letterSpacing:"1.5px",fontWeight:300}}>{h}</div>)}
                  </div>
                  {ex.sets.map((s,si)=>(
                    <div key={si} style={{display:"grid",gridTemplateColumns:"28px 1fr 1fr auto",gap:8,alignItems:"center",marginBottom:8,padding:"8px 10px",borderRadius:14,background:s.done?"rgba(90,160,90,0.08)":"transparent",border:s.done?"1px solid rgba(90,160,90,0.15)":"1px solid transparent",transition:"all .2s"}}>
                      <div style={{fontSize:"0.78rem",color:t.textLight,fontWeight:300}}>{si+1}</div>
                      <input value={s.kg} onChange={e=>updateSet(ei,si,"kg",e.target.value)} placeholder="kg" type="number" style={{padding:"9px 12px",borderRadius:12,border:`1.5px solid ${t.inputBorder}`,background:t.input,fontFamily:"'DM Sans',sans-serif",fontSize:"0.88rem",color:t.text,width:"100%"}}/>
                      <input value={s.reps} onChange={e=>updateSet(ei,si,"reps",e.target.value)} placeholder="reps" type="number" style={{padding:"9px 12px",borderRadius:12,border:`1.5px solid ${t.inputBorder}`,background:t.input,fontFamily:"'DM Sans',sans-serif",fontSize:"0.88rem",color:t.text,width:"100%"}}/>
                      <button onClick={()=>toggleDone(ei,si)} style={{padding:"9px 16px",borderRadius:20,border:`1.5px solid ${s.done?"#5aab5a":t.inputBorder}`,background:s.done?"linear-gradient(135deg,#5aab5a,#3a8a3a)":"transparent",color:s.done?"white":t.textMid,fontSize:"0.75rem",cursor:"pointer",transition:"all .2s",boxShadow:s.done?"0 3px 10px rgba(90,160,90,0.3)":"none",whiteSpace:"nowrap"}}>{s.done?"✓ Klar":"Klar"}</button>
                    </div>
                  ))}
                  <button onClick={()=>addSet(ei)} style={{fontSize:"0.73rem",color:t.textLight,border:"none",background:"none",cursor:"pointer",marginTop:4,padding:"6px 0",letterSpacing:"0.5px",opacity:0.7}}>+ Lägg till set</button>
                </div>
              </div>
            ))}

            {activeWorkout && (
              <button onClick={finishWorkout}
                onMouseEnter={e=>{e.target.style.transform="translateY(-2px)";e.target.style.boxShadow="0 20px 50px rgba(212,113,74,0.4)";}}
                onMouseLeave={e=>{e.target.style.transform="translateY(0)";e.target.style.boxShadow="0 10px 36px rgba(212,113,74,0.28)";}}
                style={{width:"100%",padding:"20px",borderRadius:22,background:"linear-gradient(135deg,#d4714a,#c45a35)",color:"white",border:"none",fontFamily:"'Cormorant Garamond',serif",fontSize:"1.4rem",fontStyle:"italic",cursor:"pointer",transition:"all .3s",marginTop:10,boxShadow:"0 10px 36px rgba(212,113,74,0.28)"}}>
                Avsluta pass →
              </button>
            )}
          </div>
        )}

        {/* ── GENERATOR ── */}
        {page==="generator" && (
          <div style={{animation:"fadeUp .5s ease both"}}>
            <div style={{padding:"50px 0 30px"}}>
              <div style={{fontSize:"0.74rem",letterSpacing:"2px",textTransform:"uppercase",color:t.textLight,marginBottom:12,fontWeight:300}}>AI-generator</div>
              <h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"2.6rem",fontWeight:300,lineHeight:1.1,color:t.text}}>Bygg ditt<br/><em style={{color:t.accent}}>perfekta pass</em></h2>
            </div>
            <GeneratorForm onGenerate={generateAI} loading={genLoading} t={t}/>
            {generatedWorkout&&!genLoading&&(
              <div style={{marginTop:24,animation:"fadeUp .4s ease both",borderRadius:28,overflow:"hidden",boxShadow:"0 20px 60px rgba(212,113,74,0.15), 0 4px 16px rgba(0,0,0,0.06)"}}>
                <div style={{background:"linear-gradient(135deg,#2a1200,#4a2200,#6a3500)",padding:"24px 26px",position:"relative",overflow:"hidden"}}>
                  <div style={{position:"absolute",top:-50,right:-50,width:200,height:200,borderRadius:"50%",background:"rgba(255,255,255,0.04)",pointerEvents:"none"}}/>
                  <div style={{position:"absolute",bottom:-30,left:20,width:140,height:140,borderRadius:"50%",background:"rgba(212,113,74,0.15)",filter:"blur(30px)",pointerEvents:"none"}}/>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                    <div>
                      <div style={{fontSize:"0.6rem",letterSpacing:"3px",textTransform:"uppercase",color:"rgba(255,200,120,0.5)",marginBottom:6}}>AI-genererat pass</div>
                      <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.8rem",color:"white",fontWeight:300}}>{generatedWorkout.name}</div>
                      <div style={{fontSize:"0.72rem",color:"rgba(255,180,80,0.5)",marginTop:4}}>{generatedWorkout.duration}</div>
                    </div>
                    <button onClick={()=>{setAW({dayKey:"custom",date:dateStr(),name:generatedWorkout.name,exercises:generatedWorkout.exercises.map(ex=>({...ex,sets:Array.from({length:ex.sets},()=>({kg:"",reps:"",done:false}))}))});setPage("log");}} style={{padding:"12px 24px",borderRadius:50,border:"1px solid rgba(255,200,100,0.3)",background:"rgba(255,255,255,0.1)",color:"white",fontFamily:"'DM Sans',sans-serif",fontSize:"0.82rem",cursor:"pointer",backdropFilter:"blur(10px)"}}>Starta →</button>
                  </div>
                </div>
                <div style={{background:t.card,backdropFilter:"blur(20px)",padding:"8px 0"}}>
                  {generatedWorkout.exercises.map((ex,i)=>(
                    <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"14px 26px",borderBottom:i<generatedWorkout.exercises.length-1?`1px solid ${t.cardBorder}`:"none"}}>
                      <div>
                        <div style={{fontSize:"0.92rem",color:t.text,marginBottom:2}}>{ex.name}</div>
                        {ex.note&&<div style={{fontSize:"0.7rem",color:t.textLight}}>{ex.note}</div>}
                      </div>
                      <div style={{fontSize:"0.78rem",color:t.textMid,background:t.accentSoft,padding:"4px 12px",borderRadius:20}}>{ex.sets} × {ex.reps}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {genLoading&&(
              <div style={{marginTop:24,borderRadius:28,background:t.card,border:`1px solid ${t.cardBorder}`,padding:"48px",textAlign:"center",boxShadow:"0 8px 32px rgba(0,0,0,0.06)"}}>
                <div style={{fontSize:"2rem",marginBottom:12,animation:"shimmer 1.5s ease-in-out infinite"}}>⚡</div>
                <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.4rem",color:t.text,fontStyle:"italic",marginBottom:6}}>Genererar ditt pass...</div>
                <div style={{fontSize:"0.75rem",color:t.textLight}}>AI analyserar dina preferenser</div>
              </div>
            )}
          </div>
        )}

        {/* ── PROGRESS ── */}
        {page==="progress" && (
          <div style={{animation:"fadeUp .5s ease both"}}>
            <div style={{padding:"50px 0 24px"}}>
              <div style={{fontSize:"0.74rem",letterSpacing:"2px",textTransform:"uppercase",color:t.textLight,marginBottom:12,fontWeight:300}}>Din utveckling</div>
              <h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"2.4rem",fontWeight:300,color:t.text}}>Progress</h2>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
              <div style={{gridColumn:"1/-1",borderRadius:28,overflow:"hidden",background:t.card,border:`1px solid ${t.cardBorder}`,boxShadow:"0 8px 32px rgba(0,0,0,0.06)"}}>
                <div style={{padding:"22px 26px 0"}}>
                  <div style={{fontSize:"0.6rem",letterSpacing:"2.5px",textTransform:"uppercase",color:t.textLight,marginBottom:6,fontWeight:300}}>Vikt & Kropp</div>
                  <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.5rem",color:t.text,marginBottom:16}}>Kroppsvikt</div>
                </div>
                <div style={{padding:"0 26px 24px"}}><WeightTracker weightLog={weightLog} onLog={logWeight} t={t}/></div>
              </div>
              <OneRMPanel prs={prs} t={t}/>
              <div style={{borderRadius:28,overflow:"hidden",background:t.card,border:`1px solid ${t.cardBorder}`,boxShadow:"0 8px 32px rgba(0,0,0,0.06)",padding:0}}>
                <div style={{padding:"22px 24px 14px",borderBottom:`1px solid ${t.cardBorder}`}}>
                  <div style={{fontSize:"0.6rem",letterSpacing:"2.5px",textTransform:"uppercase",color:t.textLight,marginBottom:5,fontWeight:300}}>Styrka</div>
                  <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.4rem",color:t.text}}>Personliga rekord</div>
                </div>
                <div style={{padding:"8px 0"}}>
                {Object.keys(prs).length===0
                  ? <div style={{fontSize:"0.82rem",color:t.textLight,fontStyle:"italic",padding:"18px 24px"}}>Inga PR ännu. Starta ett pass!</div>
                  : Object.entries(prs).map(([name,kg])=>(
                    <div key={name} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"13px 24px",borderBottom:`1px solid ${t.cardBorder}`}}>
                      <div style={{display:"flex",alignItems:"center",gap:10}}>
                        <div style={{width:6,height:6,borderRadius:"50%",background:"linear-gradient(135deg,#f2a97e,#d4714a)",flexShrink:0}}/>
                        <span style={{fontSize:"0.86rem",color:t.text}}>{name}</span>
                      </div>
                      <div style={{display:"flex",alignItems:"baseline",gap:3}}>
                        <span style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.2rem",color:t.text,fontWeight:300}}>{kg}</span>
                        <span style={{fontSize:"0.68rem",color:t.textLight}}>kg</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <BodyMeasurements measurements={measurements} onSave={m=>setMeas(prev=>[m,...prev].slice(0,50))} t={t}/>
              <SideEffectsDiary diary={sideEffects} onSave={e=>setSE(prev=>[e,...prev].slice(0,50))} t={t}/>
              <div style={{borderRadius:28,overflow:"hidden",background:t.card,border:`1px solid ${t.cardBorder}`,boxShadow:"0 8px 32px rgba(0,0,0,0.06)",padding:0}}>
                <div style={{padding:"20px 24px 14px",borderBottom:`1px solid ${t.cardBorder}`,background:"linear-gradient(135deg,rgba(124,77,188,0.06),transparent)"}}>
                  <div style={{fontSize:"0.6rem",letterSpacing:"2.5px",textTransform:"uppercase",color:"#9c6ddc",marginBottom:5,fontWeight:300}}>Tirzepatid</div>
                  <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.4rem",color:t.text}}>Mounjaro-logg</div>
                </div>
                <div style={{padding:"6px 0"}}>
                {mounjaroLog.length===0
                  ? <div style={{fontSize:"0.82rem",color:t.textLight,fontStyle:"italic",padding:"18px 24px"}}>Inga doser loggade.</div>
                  : mounjaroLog.slice(0,8).map((d,i)=>(
                    <div key={d} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 24px",borderBottom:i<Math.min(mounjaroLog.length,8)-1?`1px solid ${t.cardBorder}`:"none"}}>
                      <div style={{display:"flex",alignItems:"center",gap:10}}>
                        <div style={{width:28,height:28,borderRadius:9,background:"linear-gradient(135deg,#7c4dbc,#9c6ddc)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"0.7rem",flexShrink:0}}>💉</div>
                        <span style={{fontSize:"0.84rem",color:t.textMid}}>{new Date(d).toLocaleDateString("sv-SE",{weekday:"short",day:"numeric",month:"short"})}</span>
                      </div>
                      <span style={{fontSize:"0.82rem",color:"#9c6ddc",background:"rgba(124,77,188,0.1)",padding:"4px 12px",borderRadius:20}}>{d<"2026-03-09"?"2,5":"5"} mg</span>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{gridColumn:"1/-1",borderRadius:28,overflow:"hidden",background:t.card,border:`1px solid ${t.cardBorder}`,boxShadow:"0 8px 32px rgba(0,0,0,0.06)",padding:0}}>
                <div style={{padding:"22px 26px 16px",borderBottom:`1px solid ${t.cardBorder}`}}>
                  <div style={{fontSize:"0.6rem",letterSpacing:"2.5px",textTransform:"uppercase",color:t.textLight,marginBottom:5,fontWeight:300}}>Historik</div>
                  <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.5rem",color:t.text}}>Passhistorik</div>
                </div>
                <div style={{padding:"6px 0"}}>
                {Object.keys(workoutData).length===0
                  ? <div style={{fontSize:"0.82rem",color:t.textLight,fontStyle:"italic",padding:"18px 26px"}}>Inga pass ännu.</div>
                  : Object.entries(workoutData).sort(([a],[b])=>b.localeCompare(a)).slice(0,10).map(([date,w],i)=>(
                    <div key={date} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"14px 26px",borderBottom:`1px solid ${t.cardBorder}`}}>
                      <div style={{display:"flex",alignItems:"center",gap:14}}>
                        <div style={{width:40,height:40,borderRadius:13,background:"linear-gradient(135deg,rgba(212,113,74,0.15),rgba(242,169,126,0.1))",border:"1px solid rgba(212,113,74,0.2)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"0.9rem",flexShrink:0}}>✓</div>
                        <div>
                          <div style={{fontSize:"0.9rem",color:t.text,marginBottom:2}}>{w.name}</div>
                          <div style={{fontSize:"0.7rem",color:t.textLight}}>{new Date(date).toLocaleDateString("sv-SE",{weekday:"short",day:"numeric",month:"short"})}{w.duration&&" · "+fmtTime(w.duration)}</div>
                        </div>
                      </div>
                      <button onClick={()=>setShare(w)} style={{padding:"8px 16px",borderRadius:20,border:`1px solid ${t.cardBorder}`,background:"transparent",color:t.textLight,fontSize:"0.72rem",cursor:"pointer",backdropFilter:"blur(10px)"}}>Dela 📤</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── LIV ── */}
        {page==="liv" && (
          <div style={{animation:"fadeUp .5s ease both"}}>
            <div style={{padding:"52px 0 28px"}}>
              <div style={{fontSize:"0.74rem",letterSpacing:"2px",textTransform:"uppercase",color:t.textLight,marginBottom:10,fontWeight:300}}>Välmående & livsstil</div>
              <h1 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"clamp(2.2rem,5vw,3.2rem)",fontWeight:300,lineHeight:1.1,color:t.text}}>
                Ditt <em style={{color:t.accent}}>liv</em>
              </h1>
            </div>
            <LifePage lifeLog={lifeLog} onSave={entry=>setLifeLog(prev=>({...prev,[dateStr()]:entry}))} t={t}/>
          </div>
        )}

      </div>
    </div>
  );
}

function WeightTracker({weightLog,onLog,t}) {
  const [input,setInput]=useState("");
  const latest = weightLog[0]?.kg;
  const prev = weightLog[1]?.kg;
  const diff = latest && prev ? (latest - prev).toFixed(1) : null;
  return (
    <div>
      {latest && (
        <div style={{display:"flex",gap:12,marginBottom:18}}>
          <div style={{flex:1,background:"linear-gradient(135deg,rgba(212,113,74,0.08),rgba(242,169,126,0.04))",border:"1px solid rgba(212,113,74,0.15)",borderRadius:18,padding:"16px 18px",textAlign:"center"}}>
            <div style={{fontSize:"0.58rem",color:t.textLight,textTransform:"uppercase",letterSpacing:"2px",marginBottom:6}}>Senaste</div>
            <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"2rem",color:t.text,lineHeight:1,fontWeight:300}}>{latest.toFixed(1)}</div>
            <div style={{fontSize:"0.65rem",color:t.textLight,marginTop:3}}>kg</div>
          </div>
          {diff&&<div style={{flex:1,background:parseFloat(diff)<0?"linear-gradient(135deg,rgba(80,160,80,0.08),rgba(80,160,80,0.04))":"linear-gradient(135deg,rgba(200,80,80,0.08),rgba(200,80,80,0.04))",border:`1px solid ${parseFloat(diff)<0?"rgba(80,160,80,0.15)":"rgba(200,80,80,0.15)"}`,borderRadius:18,padding:"16px 18px",textAlign:"center"}}>
            <div style={{fontSize:"0.58rem",color:t.textLight,textTransform:"uppercase",letterSpacing:"2px",marginBottom:6}}>Förändring</div>
            <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"2rem",color:parseFloat(diff)<0?"#6aab6a":"#d46a6a",lineHeight:1,fontWeight:300}}>{diff>0?"+":""}{diff}</div>
            <div style={{fontSize:"0.65rem",color:t.textLight,marginTop:3}}>kg</div>
          </div>}
        </div>
      )}
      <div style={{display:"flex",gap:10,marginBottom:16}}>
        <input value={input} onChange={e=>setInput(e.target.value)} placeholder="Ange vikt i kg..." type="number" step="0.1"
          style={{flex:1,padding:"12px 16px",borderRadius:16,border:`1.5px solid ${t.inputBorder}`,background:t.input,fontFamily:"'DM Sans',sans-serif",fontSize:"0.9rem",color:t.text}}/>
        <button onClick={()=>{if(input){onLog(input);setInput("");}}} style={{padding:"12px 22px",borderRadius:16,border:"none",background:"linear-gradient(135deg,#d4714a,#e8835e)",color:"white",fontFamily:"'DM Sans',sans-serif",fontSize:"0.82rem",cursor:"pointer",boxShadow:"0 4px 14px rgba(212,113,74,0.3)"}}>Spara</button>
      </div>
      <div style={{borderRadius:16,overflow:"hidden"}}>
        {weightLog.slice(0,7).map(({date,kg},i)=>(
          <div key={date} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"11px 0",borderBottom:i<Math.min(weightLog.length,7)-1?`1px solid ${t.cardBorder}`:"none"}}>
            <span style={{fontSize:"0.8rem",color:t.textMid}}>{new Date(date).toLocaleDateString("sv-SE",{weekday:"short",day:"numeric",month:"short"})}</span>
            <span style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"1.1rem",color:t.text,fontWeight:300}}>{kg.toFixed(1)} <span style={{fontSize:"0.7rem",color:t.textLight}}>kg</span></span>
          </div>
        ))}
      </div>
    </div>
  );
}

function GeneratorForm({onGenerate,loading,t}) {
  const [muscles,setMuscles]=useState(["Bröst","Axlar"]);
  const [duration,setDuration]=useState("45 min");
  const [intensity,setIntensity]=useState("Medel");
  const [equipment,setEquipment]=useState(["Skivstång","Hantlar","Kablar"]);
  const [custom,setCustom]=useState("");
  const toggle=(arr,set,v)=>set(p=>p.includes(v)?p.filter(x=>x!==v):[...p,v]);
  return (
    <div style={{borderRadius:28,overflow:"hidden",background:t.card,border:`1px solid ${t.cardBorder}`,boxShadow:"0 8px 32px rgba(0,0,0,0.06)",padding:"26px 28px"}}>
      {[
        {label:"Muskelgrupper",opts:["Bröst","Rygg","Ben","Axlar","Armar","Core","Helkropp"],arr:muscles,set:setMuscles,multi:true},
        {label:"Passlängd",opts:["30 min","45 min","60 min","75+ min"],arr:[duration],set:v=>setDuration(v),multi:false},
        {label:"Intensitet",opts:["Lätt","Medel","Tung","Maximalt"],arr:[intensity],set:v=>setIntensity(v),multi:false},
        {label:"Utrustning",opts:["Skivstång","Hantlar","Kablar","Hemmagym","Kroppsvikt"],arr:equipment,set:setEquipment,multi:true},
      ].map(({label,opts,arr,set,multi})=>(
        <div key={label} style={{marginBottom:20}}>
          <div style={{fontSize:"0.71rem",textTransform:"uppercase",letterSpacing:"1.5px",color:t.textLight,marginBottom:8,fontWeight:300}}>{label}</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
            {opts.map(o=><Pill key={o} t={t} active={arr.includes(o)} onClick={()=>multi?toggle(arr,set,o):set(o)}>{o}</Pill>)}
          </div>
        </div>
      ))}
      <div style={{marginBottom:20}}>
        <div style={{fontSize:"0.71rem",textTransform:"uppercase",letterSpacing:"1.5px",color:t.textLight,marginBottom:8,fontWeight:300}}>Eget önskemål (valfritt)</div>
        <input value={custom} onChange={e=>setCustom(e.target.value)} placeholder="t.ex. 'fokus på explosivitet'"
          style={{width:"100%",padding:"11px 14px",borderRadius:12,border:`1.5px solid ${t.inputBorder}`,background:t.input,fontFamily:"'DM Sans',sans-serif",fontSize:"0.85rem",color:t.text}}/>
      </div>
      <button onClick={()=>onGenerate(custom||`Muskelgrupper: ${muscles.join(", ")}. Tid: ${duration}. Intensitet: ${intensity}. Utrustning: ${equipment.join(", ")}.`)} disabled={loading}
        style={{width:"100%",padding:"16px",borderRadius:16,background:loading?"#b0a398":t.text,color:t.bg,border:"none",fontFamily:"'Cormorant Garamond',serif",fontSize:"1.25rem",fontStyle:"italic",cursor:loading?"not-allowed":"pointer",transition:"all .25s"}}>
        {loading?"Genererar...":"Generera pass →"}
      </button>
    </div>
  );
}

// ── LIV PAGE ──
function LifePage({ lifeLog, onSave, t }) {
  const today = dateStr();
  const todayEntry = lifeLog[today] || {};
  const [draft, setDraft] = useState({
    water: todayEntry.water ?? 0,
    sleep: todayEntry.sleep ?? "",
    sleepQ: todayEntry.sleepQ ?? 3,
    mood: todayEntry.mood ?? 3,
    energy: todayEntry.energy ?? 3,
    focus: todayEntry.focus ?? 0,
    focusQ: todayEntry.focusQ ?? 3,
    social: todayEntry.social ?? 3,
    socialNote: todayEntry.socialNote ?? "",
  });

  const set = (k, v) => setDraft(p => ({ ...p, [k]: v }));
  const save = () => onSave({ ...draft, savedAt: new Date().toISOString() });

  // Last 7 days for sparklines
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    return { date: dateStr(d), label: ["Mån","Tis","Ons","Tor","Fre","Lör","Sön"][d.getDay()==0?6:d.getDay()-1], entry: lifeLog[dateStr(d)] };
  });

  const Sparkline = ({ field, max = 5, color }) => {
    const pts = last7.map(d => d.entry?.[field] ?? null);
    const hasData = pts.some(p => p !== null);
    if (!hasData) return <div style={{fontSize:"0.7rem",color:t.textLight,fontStyle:"italic"}}>Ingen data ännu</div>;
    const W = 180, H = 40, pad = 6;
    const xs = pts.map((_, i) => pad + (i / 6) * (W - pad * 2));
    const ys = pts.map(v => v === null ? null : H - pad - ((v / max) * (H - pad * 2)));
    const path = xs.reduce((acc, x, i) => {
      if (ys[i] === null) return acc;
      const prev = ys.slice(0, i).reverse().find(y => y !== null);
      return acc + (prev === undefined ? `M ${x} ${ys[i]}` : ` L ${x} ${ys[i]}`);
    }, "");
    return (
      <svg width={W} height={H} style={{ overflow: "visible" }}>
        <path d={path} stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {xs.map((x, i) => ys[i] !== null && (
          <circle key={i} cx={x} cy={ys[i]} r="3" fill={color} />
        ))}
      </svg>
    );
  };

  const ScaleRow = ({ label, emoji, field, low, high, max = 5, color = t.accent }) => (
    <div style={{ marginBottom: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: "1rem" }}>{emoji}</span>
          <span style={{ fontSize: "0.84rem", color: t.textMid }}>{label}</span>
        </div>
        <span style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "1.1rem", color, fontWeight: 300 }}>{draft[field]}/{max}</span>
      </div>
      <div style={{ display: "flex", gap: 5 }}>
        {Array.from({ length: max }, (_, i) => i + 1).map(v => (
          <button key={v} onClick={() => set(field, v)} style={{
            flex: 1, height: 34, borderRadius: 10, border: "none", cursor: "pointer", transition: "all .18s",
            background: draft[field] >= v ? color : t.bg === "#0f0e0d" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)",
            boxShadow: draft[field] >= v ? `0 2px 8px ${color}44` : "none",
          }} />
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
        <span style={{ fontSize: "0.6rem", color: t.textLight }}>{low}</span>
        <span style={{ fontSize: "0.6rem", color: t.textLight }}>{high}</span>
      </div>
    </div>
  );

  const sectionHead = (eyebrow, title, gradient) => (
    <div style={{ background: gradient, borderRadius: "28px 28px 0 0", padding: "22px 26px 18px", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: -50, right: -50, width: 180, height: 180, borderRadius: "50%", background: "rgba(255,255,255,0.04)", pointerEvents: "none" }} />
      <div style={{ fontSize: "0.58rem", letterSpacing: "3px", textTransform: "uppercase", color: "rgba(255,255,255,0.38)", marginBottom: 5 }}>{eyebrow}</div>
      <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "1.4rem", color: "white", fontWeight: 300 }}>{title}</div>
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* ── HYDRATION ── */}
      <div style={{ borderRadius: 28, overflow: "hidden", boxShadow: "0 12px 40px rgba(30,100,200,0.15)" }}>
        {sectionHead("H₂O · Dagligt mål 8 glas", "Hydration", "linear-gradient(140deg,#0a1a3a,#0e2d6a,#1a4a9a)")}
        <div style={{ background: t.card, padding: "20px 26px 24px" }}>
          {/* Water glasses */}
          <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
            {Array.from({ length: 8 }, (_, i) => (
              <button key={i} onClick={() => set("water", i < draft.water ? i : i + 1)} style={{
                width: 44, height: 54, borderRadius: 14, border: `1.5px solid ${i < draft.water ? "rgba(60,140,255,0.4)" : t.cardBorder}`,
                background: i < draft.water ? "linear-gradient(180deg,rgba(60,140,255,0.2),rgba(30,80,200,0.12))" : "transparent",
                cursor: "pointer", transition: "all .2s", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.3rem",
              }}>
                {i < draft.water ? "💧" : "🫙"}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <span style={{ fontSize: "0.8rem", color: t.textMid }}>{draft.water} av 8 glas ({draft.water * 250} ml)</span>
            <span style={{ fontSize: "0.72rem", color: draft.water >= 8 ? "#4a9a5a" : "#3c8cff", background: draft.water >= 8 ? "rgba(74,154,90,0.1)" : "rgba(60,140,255,0.1)", padding: "4px 12px", borderRadius: 20 }}>
              {draft.water >= 8 ? "✓ Mål nått!" : `${8 - draft.water} glas kvar`}
            </span>
          </div>
          <div style={{ height: 6, background: t.bg === "#0f0e0d" ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)", borderRadius: 3, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${Math.min(draft.water / 8 * 100, 100)}%`, background: "linear-gradient(90deg,#3c8cff,#60b0ff)", borderRadius: 3, transition: "width .4s ease" }} />
          </div>
          <div style={{ marginTop: 18 }}>
            <div style={{ fontSize: "0.6rem", color: t.textLight, letterSpacing: "2px", textTransform: "uppercase", marginBottom: 8 }}>Senaste 7 dagarna</div>
            <Sparkline field="water" max={8} color="#3c8cff" />
          </div>
        </div>
      </div>

      {/* ── SÖMN ── */}
      <div style={{ borderRadius: 28, overflow: "hidden", boxShadow: "0 12px 40px rgba(50,20,100,0.15)" }}>
        {sectionHead("Återhämtning · Cirkadisk rytm", "Sömn", "linear-gradient(140deg,#0d0820,#1a1040,#2a1860)")}
        <div style={{ background: t.card, padding: "20px 26px 24px" }}>
          <div style={{ display: "flex", gap: 12, marginBottom: 18 }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: "0.62rem", color: t.textLight, textTransform: "uppercase", letterSpacing: "1.5px", marginBottom: 8 }}>Timmar</div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <button onClick={() => set("sleep", Math.max(0, (parseFloat(draft.sleep) || 0) - 0.5).toString())} style={{ width: 36, height: 36, borderRadius: 10, border: `1px solid ${t.cardBorder}`, background: "transparent", color: t.textMid, fontSize: "1.1rem", cursor: "pointer" }}>−</button>
                <div style={{ textAlign: "center", flex: 1 }}>
                  <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "2.4rem", color: t.text, lineHeight: 1, fontWeight: 300 }}>{draft.sleep || "—"}</div>
                  <div style={{ fontSize: "0.6rem", color: t.textLight, marginTop: 2 }}>timmar</div>
                </div>
                <button onClick={() => set("sleep", Math.min(12, (parseFloat(draft.sleep) || 0) + 0.5).toString())} style={{ width: 36, height: 36, borderRadius: 10, border: `1px solid ${t.cardBorder}`, background: "transparent", color: t.textMid, fontSize: "1.1rem", cursor: "pointer" }}>+</button>
              </div>
            </div>
            <div style={{ width: 1, background: t.cardBorder }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: "0.62rem", color: t.textLight, textTransform: "uppercase", letterSpacing: "1.5px", marginBottom: 6 }}>Sömnkvalitet</div>
              <div style={{ display: "flex", gap: 5 }}>
                {[1, 2, 3, 4, 5].map(v => (
                  <button key={v} onClick={() => set("sleepQ", v)} style={{ flex: 1, height: 34, borderRadius: 8, border: "none", cursor: "pointer", background: draft.sleepQ >= v ? "linear-gradient(135deg,#7c4dbc,#9c6ddc)" : t.bg === "#0f0e0d" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)", transition: "all .18s", boxShadow: draft.sleepQ >= v ? "0 2px 8px rgba(124,77,188,0.3)" : "none" }} />
                ))}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
                <span style={{ fontSize: "0.58rem", color: t.textLight }}>Dålig</span>
                <span style={{ fontSize: "0.58rem", color: t.textLight }}>Utmärkt</span>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
            {[6,7,7.5,8,9].map(h => (
              <button key={h} onClick={() => set("sleep", h.toString())} style={{ flex: 1, padding: "8px 4px", borderRadius: 12, border: `1px solid ${draft.sleep == h ? "rgba(124,77,188,0.4)" : t.cardBorder}`, background: draft.sleep == h ? "rgba(124,77,188,0.1)" : "transparent", fontSize: "0.72rem", color: draft.sleep == h ? "#9c6ddc" : t.textLight, cursor: "pointer" }}>{h}h</button>
            ))}
          </div>
          <div style={{ marginTop: 6 }}>
            <div style={{ fontSize: "0.6rem", color: t.textLight, letterSpacing: "2px", textTransform: "uppercase", marginBottom: 8 }}>Sömntrend (7 dagar)</div>
            <Sparkline field="sleep" max={10} color="#7c4dbc" />
          </div>
        </div>
      </div>

      {/* ── HUMÖR & ENERGI ── */}
      <div style={{ borderRadius: 28, overflow: "hidden", boxShadow: "0 12px 40px rgba(212,113,74,0.1)" }}>
        {sectionHead("Mental hälsa · Daglig check-in", "Humör & Energi", "linear-gradient(140deg,#2a0e00,#4a1e00,#6a3010)")}
        <div style={{ background: t.card, padding: "20px 26px 24px" }}>
          <ScaleRow label="Humör" emoji="😊" field="mood" low="Nere" high="Toppen" color="#f2a97e" />
          <ScaleRow label="Energi" emoji="⚡" field="energy" low="Utmattad" high="Explosiv" color="#d4714a" />
          <div style={{ marginTop: 8 }}>
            <div style={{ fontSize: "0.6rem", color: t.textLight, letterSpacing: "2px", textTransform: "uppercase", marginBottom: 8 }}>Humörtrend</div>
            <Sparkline field="mood" max={5} color="#f2a97e" />
          </div>
        </div>
      </div>

      {/* ── FOKUS & PRODUKTIVITET ── */}
      <div style={{ borderRadius: 28, overflow: "hidden", boxShadow: "0 12px 40px rgba(30,120,80,0.1)" }}>
        {sectionHead("Kognition · Deep work", "Fokus & Produktivitet", "linear-gradient(140deg,#051a10,#0a3020,#104a30)")}
        <div style={{ background: t.card, padding: "20px 26px 24px" }}>
          <div style={{ marginBottom: 18 }}>
            <div style={{ fontSize: "0.62rem", color: t.textLight, textTransform: "uppercase", letterSpacing: "1.5px", marginBottom: 10 }}>Deep work-timmar idag</div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button onClick={() => set("focus", Math.max(0, draft.focus - 0.5))} style={{ width: 36, height: 36, borderRadius: 10, border: `1px solid ${t.cardBorder}`, background: "transparent", color: t.textMid, fontSize: "1.1rem", cursor: "pointer" }}>−</button>
              <div style={{ flex: 1, textAlign: "center" }}>
                <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "2.6rem", color: "#4aaa6a", lineHeight: 1, fontWeight: 300 }}>{draft.focus}</div>
                <div style={{ fontSize: "0.6rem", color: t.textLight, marginTop: 2 }}>timmar</div>
              </div>
              <button onClick={() => set("focus", Math.min(12, draft.focus + 0.5))} style={{ width: 36, height: 36, borderRadius: 10, border: `1px solid ${t.cardBorder}`, background: "transparent", color: t.textMid, fontSize: "1.1rem", cursor: "pointer" }}>+</button>
            </div>
          </div>
          <ScaleRow label="Fokuskvalitet" emoji="🎯" field="focusQ" low="Splittrad" high="Flow state" color="#4aaa6a" />
          <div style={{ marginTop: 6 }}>
            <div style={{ fontSize: "0.6rem", color: t.textLight, letterSpacing: "2px", textTransform: "uppercase", marginBottom: 8 }}>Fokus (7 dagar)</div>
            <Sparkline field="focus" max={8} color="#4aaa6a" />
          </div>
        </div>
      </div>

      {/* ── SOCIALT ── */}
      <div style={{ borderRadius: 28, overflow: "hidden", boxShadow: "0 12px 40px rgba(200,80,120,0.1)" }}>
        {sectionHead("Relationer · Socialt kapital", "Socialt & Relationer", "linear-gradient(140deg,#20050f,#400a1f,#6a1535)")}
        <div style={{ background: t.card, padding: "20px 26px 24px" }}>
          <ScaleRow label="Social energi" emoji="❤️" field="social" low="Behöver vara ensam" high="Vill umgås" color="#e04a7a" />
          <div style={{ marginBottom: 18 }}>
            <div style={{ fontSize: "0.62rem", color: t.textLight, textTransform: "uppercase", letterSpacing: "1.5px", marginBottom: 8 }}>Vad gjorde du socialt idag?</div>
            <textarea value={draft.socialNote} onChange={e => set("socialNote", e.target.value)} placeholder="t.ex. 'Träffade vänner, ringde mamma, jobbfika...'"
              rows={2}
              style={{ width: "100%", padding: "11px 14px", borderRadius: 14, border: `1.5px solid ${t.inputBorder}`, background: t.input, fontFamily: "'DM Sans',sans-serif", fontSize: "0.84rem", color: t.text, resize: "none", lineHeight: 1.5 }} />
          </div>
          <div>
            <div style={{ fontSize: "0.6rem", color: t.textLight, letterSpacing: "2px", textTransform: "uppercase", marginBottom: 8 }}>Social energitrend</div>
            <Sparkline field="social" max={5} color="#e04a7a" />
          </div>
        </div>
      </div>

      {/* ── SPARA ── */}
      <button onClick={save}
        onMouseEnter={e => { e.target.style.transform = "translateY(-2px)"; e.target.style.boxShadow = "0 16px 40px rgba(212,113,74,0.4)"; }}
        onMouseLeave={e => { e.target.style.transform = "none"; e.target.style.boxShadow = "0 8px 28px rgba(212,113,74,0.25)"; }}
        style={{ width: "100%", padding: "18px", borderRadius: 22, border: "none", background: "linear-gradient(135deg,#d4714a,#c45a35)", color: "white", fontFamily: "'Cormorant Garamond',serif", fontSize: "1.3rem", fontStyle: "italic", cursor: "pointer", transition: "all .3s", boxShadow: "0 8px 28px rgba(212,113,74,0.25)", marginBottom: 24 }}>
        Spara dagens check-in →
      </button>

    </div>
  );
}
