import { useState, useEffect, useRef } from "react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";

// ─── Constants ────────────────────────────────────────────
const STORAGE_KEY = "mqw_records_v3";
const PIN_KEY     = "mqw_pin_v3";
const THEME_KEY   = "mqw_theme_v3";
const LANG_KEY    = "mqw_lang_v3";
const LOCK_MS     = 5 * 60 * 1000;

const THEMES = {
  blue:   { p:"#38BDF8", g:"linear-gradient(135deg,#38BDF8,#0284C7)", glow:"0 6px 24px rgba(56,189,248,0.4)",  bg:"rgba(56,189,248,0.08)",  border:"rgba(56,189,248,0.25)" },
  green:  { p:"#34D399", g:"linear-gradient(135deg,#34D399,#059669)", glow:"0 6px 24px rgba(52,211,153,0.4)",  bg:"rgba(52,211,153,0.08)",  border:"rgba(52,211,153,0.25)" },
  purple: { p:"#A78BFA", g:"linear-gradient(135deg,#A78BFA,#7C3AED)", glow:"0 6px 24px rgba(167,139,250,0.4)", bg:"rgba(167,139,250,0.08)", border:"rgba(167,139,250,0.25)" },
};
const CHART_COLORS = ["#38BDF8","#F472B6","#34D399","#A78BFA","#FB923C","#FBBF24"];

const TR = {
  so: {
    appName:"MQW DATA", sub:"Nidaamka Maamulka Xogta",
    nav:{ dashboard:"Hore", register:"Diwaan", records:"Liiska", stats:"Xogta", settings:"Goobta" },
    dash:{ title:"Bogga Hore", total:"Wadarta", male:"Lab", female:"Dheddig", avgFam:"Qoyska Dhexe", today:"Maanta", last7:"7 Maalmood", recent:"Kuwa Dambe", regBtn:"+ Qof Cusub Diwaan Geli", allBtn:"Diiwaanada Oo Dhan" },
    form:{ newTitle:"Diwaan Gelin Cusub", editTitle:"Wax Ka Beddel", newSub:"Buuxi dhammaan meelaha", editSub:"Cusboonaysii xogta", photo:"Sawirka", takePhoto:"📷 Sawir Ka Qaad", uploadPhoto:"🖼 Sawir Soo Geli", removePhoto:"Tir Sawirka", fullName:"Magaca Buuxa", age:"Da'da", phone:"Telefoon", doc:"Nambarka Dukumiinka", gender:"Jinsi", male:"Lab", female:"Dheddig", location:"Goobta", famSize:"Qoyska", marital:"Xaaladda Guurka", single:"Guursanaan", married:"Guur", divorced:"Furcad", widowed:"Carmal", saveBtn:"✅ Kaydi & Diwaan Geli", updateBtn:"💾 Cusboonaysii", savedTitle:"Xogtaada Waala Kaydiyay!", savedSub:"Diiwaanku si guul leh ayuu u dhammaystay", updatedTitle:"Diiwaanka Waa La Cusboonaysiiyay!", updatedSub:"Isbedelada si guul leh ayaa loo kaydiyay" },
    records:{ title:"Liiska Diiwaanada", search:"🔍  Magac, ID, Goob, Telefoon...", sortBy:"Kala sooc:", byDate:"Taariikhda", byName:"Magac", byAge:"Da'", gender:"Jinsi:", ageGroup:"Da':", allAges:"Dhammaan", y1835:"18–35", y3655:"36–55", y56:"56+", showing:"laga helay", noRec:"Weli diiwaano lama galinin.", noRes:"Natiijo lama helin.", viewBtn:"Arag", editBtn:"Beddel", idBtn:"🪪 ID", delBtn:"Tir" },
    detail:{ title:"Xogta Faahfaahsan", docNum:"Nambarka Dukumiinka", age:"Da'da", gender:"Jinsi", phone:"Telefoon", location:"Goobta", famSize:"Qoyska", marital:"Xaaladda Guurka", recId:"Record ID", regDate:"La Qoray", updated:"La Cusboonaysiiyay", years:"sano", members:"xubnood", editBtn:"✏️ Wax Ka Beddel", idBtn:"🪪 ID Card", delBtn:"🗑 Tir" },
    stats:{ title:"Xog & Tirakoob", noData:"Weli xog ma jirto.", genderChart:"Jinsi", maritalChart:"Xaaladda Guurka", monthlyChart:"Diwaan Galinta Bishii", locationChart:"Goobaha Ugu Badan" },
    settings:{ title:"Goobaha", lang:"Luuqadda", theme:"Midabka App-ka", pin:"Ammaanka PIN", backup:"Kaydinta Xogta", newPin:"PIN Cusub", removePin:"Tir PIN", export:"⬇️ Export JSON", import:"⬆️ Import JSON", importDone:"Xogta si guul leh ayaa loo soo celiyay!", version:"Nooca", records:"diiwaano" },
    pin:{ enterTitle:"Gal App-ka", enterSub:"Geli PIN-kaaga 4-tirood", setupTitle:"Samee PIN Cusub", confirmTitle:"Xaqiiji PIN-ka", wrong:"PIN-ka waa khalad!", banned:"Sug 30 sekan...", attempts:"jeer oo khalad ah", set:"✅ PIN-ka si guul leh ayaa loo dejiyay!", flip:"🔄 Beddel", capture:"📸 Qaad", close:"✕ Xir", camErr:"Kamaradda lama furi karin. Fadlan ogolow isticmaalka." },
    modal:{ dupTitle:"Qofkan Horay Loo Qoray!", dupMsg:"Numberkan telefoonka", dupUsed:"horay ayaa loo isticmaalay.", goBack:"← Ku Laabo", viewRec:"👁 Arag Diiwaanka", delTitle:"Diiwaanka Ma Tirtaa?", delMsg:"Ficilkan ma la laaban karo. Diiwaanku si joogto ah ayuu u tirmayaa.", cancel:"Jooji", confirm:"Tir" },
  },
  en: {
    appName:"MQW DATA", sub:"Data Management System",
    nav:{ dashboard:"Home", register:"Register", records:"Records", stats:"Stats", settings:"Settings" },
    dash:{ title:"Dashboard", total:"Total Records", male:"Male", female:"Female", avgFam:"Avg Family", today:"Today", last7:"Last 7 Days", recent:"Recent Entries", regBtn:"+ Register New Person", allBtn:"View All Records" },
    form:{ newTitle:"New Registration", editTitle:"Edit Record", newSub:"Fill in all required fields", editSub:"Update the information below", photo:"Photo", takePhoto:"📷 Take Photo", uploadPhoto:"🖼 Upload Photo", removePhoto:"Remove Photo", fullName:"Full Name", age:"Age", phone:"Phone Number", doc:"Document Number", gender:"Gender", male:"Male", female:"Female", location:"Location", famSize:"Family Size", marital:"Marital Status", single:"Single", married:"Married", divorced:"Divorced", widowed:"Widowed", saveBtn:"✅ Save & Register", updateBtn:"💾 Update Record", savedTitle:"Record Saved!", savedSub:"Successfully registered in the system", updatedTitle:"Record Updated!", updatedSub:"Changes saved successfully" },
    records:{ title:"Records List", search:"🔍  Name, ID, Location, Phone...", sortBy:"Sort by:", byDate:"Date", byName:"Name", byAge:"Age", gender:"Gender:", ageGroup:"Age:", allAges:"All Ages", y1835:"18–35", y3655:"36–55", y56:"56+", showing:"found", noRec:"No records yet.", noRes:"No results found.", viewBtn:"View", editBtn:"Edit", idBtn:"🪪 ID", delBtn:"Delete" },
    detail:{ title:"Full Details", docNum:"Document Number", age:"Age", gender:"Gender", phone:"Phone", location:"Location", famSize:"Family Size", marital:"Marital Status", recId:"Record ID", regDate:"Registered", updated:"Last Updated", years:"years", members:"members", editBtn:"✏️ Edit", idBtn:"🪪 ID Card", delBtn:"🗑 Delete" },
    stats:{ title:"Statistics & Charts", noData:"No data yet.", genderChart:"Gender Distribution", maritalChart:"Marital Status", monthlyChart:"Monthly Registrations", locationChart:"Top Locations" },
    settings:{ title:"Settings", lang:"Language", theme:"Color Theme", pin:"PIN Security", backup:"Data Backup", newPin:"Set New PIN", removePin:"Remove PIN", export:"⬇️ Export JSON", import:"⬆️ Import JSON", importDone:"Data restored successfully!", version:"Version", records:"records" },
    pin:{ enterTitle:"Enter PIN", enterSub:"Enter your 4-digit PIN", setupTitle:"Set New PIN", confirmTitle:"Confirm PIN", wrong:"Wrong PIN!", banned:"Wait 30 seconds...", attempts:"wrong attempts", set:"✅ PIN set successfully!", flip:"🔄 Flip", capture:"📸 Capture", close:"✕ Close", camErr:"Camera not accessible. Please allow camera access." },
    modal:{ dupTitle:"Already Registered!", dupMsg:"Phone number", dupUsed:"is already in use.", goBack:"← Go Back", viewRec:"👁 View Record", delTitle:"Delete Record?", delMsg:"This cannot be undone. The record will be permanently removed.", cancel:"Cancel", confirm:"Delete" },
  }
};

const MARITAL_KEYS = ["single","married","divorced","widowed"];
const INIT_FORM = { fullName:"", age:"", phone:"", documentNumber:"", gender:"", location:"", familySize:"", maritalStatus:"", photo:"" };

const genId = () => "MQW-"+Date.now().toString(36).toUpperCase()+"-"+Math.random().toString(36).slice(2,5).toUpperCase();
const fmtDate = ts => new Date(ts).toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"});
const fmtMonth = ts => new Date(ts).toLocaleDateString("en-GB",{month:"short",year:"2-digit"});

// ─── Reusable UI Primitives ───────────────────────────────
const Card = ({children, style={}}) => (
  <div style={{background:"rgba(255,255,255,0.035)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:16,padding:"18px 16px",...style}}>{children}</div>
);
const SectionLabel = ({children}) => (
  <div style={{fontFamily:"'Sora',sans-serif",fontSize:11,fontWeight:700,color:"#4A5568",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:12}}>{children}</div>
);
const Badge = ({children, color="#38BDF8"}) => (
  <span style={{padding:"3px 10px",borderRadius:20,background:`${color}15`,fontFamily:"'Sora',sans-serif",fontSize:11,fontWeight:600,color,border:`1px solid ${color}30`}}>{children}</span>
);

export default function App() {
  const [lang, setLang]       = useState(() => { try{return localStorage.getItem(LANG_KEY)||"so";}catch{return "so";} });
  const [themeKey, setThemeKey] = useState(() => { try{return localStorage.getItem(THEME_KEY)||"blue";}catch{return "blue";} });
  const th = THEMES[themeKey];
  const t  = TR[lang];

  // ── Auth state
  const [locked, setLocked]         = useState(false);
  const [pinInput, setPinInput]     = useState("");
  const [pinError, setPinError]     = useState("");
  const [pinAttempts, setPinAttempts] = useState(0);
  const [pinBanned, setPinBanned]   = useState(false);
  const [setupMode, setSetupMode]   = useState(false);
  const [pinStep, setPinStep]       = useState(1);
  const [pinTemp, setPinTemp]       = useState("");
  const lastAct = useRef(Date.now());

  // ── Core state
  const [view, setView]             = useState("dashboard");
  const [records, setRecords]       = useState([]);
  const [form, setForm]             = useState(INIT_FORM);
  const [errors, setErrors]         = useState({});
  const [editId, setEditId]         = useState(null);
  const [selected, setSelected]     = useState(null);
  const [saved, setSaved]           = useState(false);
  const [delConfirm, setDelConfirm] = useState(null);
  const [dupRecord, setDupRecord]   = useState(null);

  // ── Filters
  const [search, setSearch]         = useState("");
  const [fGender, setFGender]       = useState("All");
  const [fMarital, setFMarital]     = useState("All");
  const [fAge, setFAge]             = useState("All");
  const [sortBy, setSortBy]         = useState("date");

  // ── Camera
  const [camOpen, setCamOpen]       = useState(false);
  const [camStream, setCamStream]   = useState(null);
  const [camErr, setCamErr]         = useState("");
  const [facing, setFacing]         = useState("user");
  const fileRef   = useRef(null);
  const importRef = useRef(null);
  const videoRef  = useRef(null);
  const canvasRef = useRef(null);

  // ── Load
  useEffect(() => {
    try {
      const s = localStorage.getItem(STORAGE_KEY);
      if (s) setRecords(JSON.parse(s));
      if (localStorage.getItem(PIN_KEY)) setLocked(true);
    } catch {}
  }, []);

  // ── Auto-lock
  useEffect(() => {
    if (!localStorage.getItem(PIN_KEY)) return;
    const iv = setInterval(() => { if (Date.now()-lastAct.current > LOCK_MS) setLocked(true); }, 15000);
    const rst = () => { lastAct.current = Date.now(); };
    ["mousemove","touchstart","keydown"].forEach(e => window.addEventListener(e,rst));
    return () => { clearInterval(iv); ["mousemove","touchstart","keydown"].forEach(e => window.removeEventListener(e,rst)); };
  }, []);

  // ── Persist helpers
  const saveRecs  = d => { setRecords(d); try{localStorage.setItem(STORAGE_KEY,JSON.stringify(d));}catch{} };
  const saveLang  = l => { setLang(l);  try{localStorage.setItem(LANG_KEY,l);}catch{} };
  const saveTheme = k => { setThemeKey(k); try{localStorage.setItem(THEME_KEY,k);}catch{} };

  // ── PIN
  const submitPin = digits => {
    const stored = localStorage.getItem(PIN_KEY);
    if (digits === stored) { setLocked(false); setPinInput(""); setPinError(""); setPinAttempts(0); }
    else {
      const att = pinAttempts+1; setPinAttempts(att); setPinError(t.pin.wrong); setPinInput("");
      if (att >= 3) { setPinBanned(true); setTimeout(()=>{setPinBanned(false);setPinAttempts(0);setPinError("");},30000); }
    }
  };
  const handlePinKey = d => {
    if (pinBanned) return;
    const next = pinInput+d; if (next.length > 4) return;
    setPinInput(next);
    if (next.length === 4) setTimeout(() => setupMode ? handlePinSetup(next) : submitPin(next), 180);
  };
  const handlePinSetup = digits => {
    if (pinStep===1) { setPinTemp(digits); setPinInput(""); setPinStep(2); }
    else {
      if (digits===pinTemp) { localStorage.setItem(PIN_KEY,digits); setSetupMode(false); setPinStep(1); setPinInput(""); setPinTemp(""); setLocked(false); setPinError(t.pin.set); setTimeout(()=>setPinError(""),2500); }
      else { setPinInput(""); setPinStep(1); setPinError(t.pin.wrong); }
    }
  };

  // ── Camera
  const openCam = async (mode="user") => {
    setCamErr("");
    try {
      if (camStream) camStream.getTracks().forEach(x=>x.stop());
      const s = await navigator.mediaDevices.getUserMedia({video:{facingMode:mode},audio:false});
      setCamStream(s); setCamOpen(true); setFacing(mode);
      setTimeout(()=>{ if(videoRef.current) videoRef.current.srcObject=s; },100);
    } catch { setCamErr(t.pin.camErr); setCamOpen(false); }
  };
  const stopCam = () => { if(camStream) camStream.getTracks().forEach(x=>x.stop()); setCamStream(null); setCamOpen(false); setCamErr(""); };
  const capturePhoto = () => {
    const v=videoRef.current, c=canvasRef.current; if(!v||!c) return;
    c.width=v.videoWidth||640; c.height=v.videoHeight||480;
    const ctx=c.getContext("2d");
    if (facing==="user") { ctx.translate(c.width,0); ctx.scale(-1,1); }
    ctx.drawImage(v,0,0,c.width,c.height);
    setForm(f=>({...f,photo:c.toDataURL("image/jpeg",0.82)})); stopCam();
  };

  // ── Backup / restore
  const exportJSON = () => {
    const b=new Blob([JSON.stringify({records,version:"3.0",at:Date.now()},null,2)],{type:"application/json"});
    const u=URL.createObjectURL(b); const a=document.createElement("a"); a.href=u; a.download=`mqw-backup-${Date.now()}.json`; a.click(); URL.revokeObjectURL(u);
  };
  const importJSON = e => {
    const f=e.target.files[0]; if(!f) return;
    const r=new FileReader(); r.onload=ev=>{ try{ const d=JSON.parse(ev.target.result); if(d.records){saveRecs(d.records);alert(t.settings.importDone);} }catch{} }; r.readAsText(f);
  };

  // ── Print ID Card
  const printCard = r => {
    const w = window.open("","_blank");
    w.document.write(`<!DOCTYPE html><html><head><title>MQW ID Card</title>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&display=swap');
      *{margin:0;padding:0;box-sizing:border-box;}
      body{background:#e2e8f0;display:flex;align-items:center;justify-content:center;min-height:100vh;font-family:'Sora',sans-serif;padding:20px;}
      .card{width:360px;background:linear-gradient(160deg,#07111A 0%,#0D1F2D 100%);border-radius:20px;padding:28px;color:#fff;box-shadow:0 20px 60px rgba(0,0,0,0.5);border:1px solid rgba(56,189,248,0.3);}
      .hdr{display:flex;align-items:center;gap:12px;padding-bottom:18px;border-bottom:1px solid rgba(255,255,255,0.08);margin-bottom:20px;}
      .logo{width:42px;height:42px;background:linear-gradient(135deg,#38BDF8,#0284C7);border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:800;color:#fff;flex-shrink:0;}
      .logo-name{font-size:16px;font-weight:800;letter-spacing:0.06em;color:#fff;}
      .logo-sub{font-size:9px;color:#38BDF8;letter-spacing:0.14em;text-transform:uppercase;margin-top:1px;}
      .profile{display:flex;gap:16px;align-items:flex-start;margin-bottom:20px;}
      .photo{width:90px;height:90px;border-radius:14px;object-fit:cover;border:2px solid rgba(255,255,255,0.15);flex-shrink:0;}
      .photo-ph{width:90px;height:90px;border-radius:14px;background:${r.gender==="Male"?"linear-gradient(135deg,#38BDF8,#0284C7)":"linear-gradient(135deg,#F472B6,#DB2777)"};display:flex;align-items:center;justify-content:center;font-size:44px;flex-shrink:0;}
      .name{font-size:19px;font-weight:800;color:#fff;line-height:1.2;margin-bottom:5px;}
      .id-num{font-size:10px;color:#38BDF8;letter-spacing:0.1em;font-weight:600;margin-bottom:8px;}
      .grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;}
      .field{background:rgba(255,255,255,0.05);border-radius:10px;padding:10px 12px;border:1px solid rgba(255,255,255,0.06);}
      .field-label{font-size:9px;color:#64748B;text-transform:uppercase;letter-spacing:0.08em;font-weight:600;}
      .field-value{font-size:12px;font-weight:700;color:#E8EFF5;margin-top:3px;}
      .field-full{grid-column:span 2;}
      .footer{margin-top:18px;text-align:center;font-size:9px;color:#334155;padding-top:14px;border-top:1px solid rgba(255,255,255,0.05);}
      @media print{body{background:#fff;}.card{box-shadow:none;}}
    </style></head><body>
    <div class="card">
      <div class="hdr"><div class="logo">M</div><div><div class="logo-name">MQW DATA</div><div class="logo-sub">Official Identity Card</div></div></div>
      <div class="profile">
        ${r.photo?`<img class="photo" src="${r.photo}" />`:`<div class="photo-ph">${r.gender==="Male"?"♂":"♀"}</div>`}
        <div style="flex:1;min-width:0;"><div class="name">${r.fullName}</div><div class="id-num">${r.id}</div>${r.gender==="Male"?`<span style="display:inline-block;padding:3px 10px;border-radius:20px;background:rgba(56,189,248,0.15);color:#38BDF8;font-size:10px;font-weight:700;border:1px solid rgba(56,189,248,0.3)">♂ Male</span>`:`<span style="display:inline-block;padding:3px 10px;border-radius:20px;background:rgba(244,114,182,0.15);color:#F472B6;font-size:10px;font-weight:700;border:1px solid rgba(244,114,182,0.3)">♀ Female</span>`}</div>
      </div>
      <div class="grid">
        <div class="field"><div class="field-label">Document No.</div><div class="field-value">${r.documentNumber}</div></div>
        <div class="field"><div class="field-label">Age</div><div class="field-value">${r.age} years</div></div>
        <div class="field"><div class="field-label">Phone</div><div class="field-value">${r.phone}</div></div>
        <div class="field"><div class="field-label">Family</div><div class="field-value">${r.familySize} members</div></div>
        <div class="field field-full"><div class="field-label">Location</div><div class="field-value">${r.location}</div></div>
        <div class="field field-full"><div class="field-label">Marital Status</div><div class="field-value">${r.maritalStatus}</div></div>
      </div>
      <div class="footer">Issued by MQW DATA System &nbsp;·&nbsp; ${fmtDate(r.createdAt)}</div>
    </div>
    <script>window.onload=()=>{setTimeout(()=>window.print(),400)}<\/script>
    </body></html>`);
    w.document.close();
  };

  // ── Validate & Submit
  const validate = () => {
    const e={};
    if (!form.fullName.trim())                                   e.fullName  = "Required";
    if (!form.age||isNaN(form.age)||+form.age<1||+form.age>120) e.age       = "1–120";
    if (!form.phone.trim()||!/^\+?[\d\s\-()\\.]{7,16}$/.test(form.phone)) e.phone = "Valid phone";
    if (!form.documentNumber.trim())                             e.documentNumber = "Required";
    if (!form.gender)                                            e.gender    = "Select";
    if (!form.location.trim())                                   e.location  = "Required";
    if (!form.familySize||isNaN(form.familySize)||+form.familySize<1) e.familySize = "Min 1";
    if (!form.maritalStatus)                                     e.maritalStatus = "Select";
    setErrors(e); return Object.keys(e).length===0;
  };
  const handleSubmit = () => {
    if (!validate()) return;
    const norm = p=>p.replace(/[\s\-()\.]/g,"");
    const dup = records.find(r=>r.id!==editId&&norm(r.phone)===norm(form.phone));
    if (dup) { setDupRecord(dup); return; }
    const now = Date.now();
    const updated = editId
      ? records.map(r=>r.id===editId?{...r,...form,updatedAt:now}:r)
      : [{id:genId(),...form,createdAt:now,updatedAt:now},...records];
    saveRecs(updated); setSaved(true);
    setTimeout(()=>{setSaved(false);setView("records");setForm(INIT_FORM);setEditId(null);},1800);
  };
  const doEdit   = r => { setForm({...r,photo:r.photo||""}); setEditId(r.id); setErrors({}); setView("form"); };
  const doDelete = id => { saveRecs(records.filter(r=>r.id!==id)); setDelConfirm(null); if(view==="detail") setView("records"); };
  const goNav    = id => { setView(id); if(id==="form"){setForm(INIT_FORM);setEditId(null);setErrors({});} };

  // ── Derived data
  const maritalOpts = MARITAL_KEYS.map(k=>({key:k,label:t.form[k]}));
  const filtered = records.filter(r=>{
    const q=search.toLowerCase();
    if (q && !r.fullName.toLowerCase().includes(q) && !r.documentNumber.toLowerCase().includes(q) && !r.location.toLowerCase().includes(q) && !r.phone.includes(q) && !r.id.toLowerCase().includes(q)) return false;
    if (fGender!=="All" && r.gender!==fGender) return false;
    if (fMarital!=="All" && r.maritalStatus!==fMarital) return false;
    if (fAge==="y1835" && (+r.age<18||+r.age>35)) return false;
    if (fAge==="y3655" && (+r.age<36||+r.age>55)) return false;
    if (fAge==="y56"   && +r.age<56) return false;
    return true;
  }).sort((a,b)=>sortBy==="name"?a.fullName.localeCompare(b.fullName):sortBy==="age"?+a.age-+b.age:b.createdAt-a.createdAt);

  const today0 = new Date(); today0.setHours(0,0,0,0);
  const todayCnt = records.filter(r=>r.createdAt>=today0.getTime()).length;
  const last7Cnt = records.filter(r=>r.createdAt>=Date.now()-7*86400000).length;
  const genderData  = [
    {name:t.dash.male,  value:records.filter(r=>r.gender==="Male").length},
    {name:t.dash.female,value:records.filter(r=>r.gender==="Female").length},
  ].filter(d=>d.value>0);
  const maritalData = MARITAL_KEYS.map(k=>({name:t.form[k],value:records.filter(r=>{const lbl=TR.en.form[k];return r.maritalStatus===lbl||r.maritalStatus===TR.so.form[k];}).length})).filter(d=>d.value>0);
  const monthMap={}; records.forEach(r=>{ const m=fmtMonth(r.createdAt); monthMap[m]=(monthMap[m]||0)+1; });
  const monthlyData = Object.entries(monthMap).slice(-6).map(([m,c])=>({m,c}));
  const locMap={}; records.forEach(r=>{ const l=(r.location||"").split(",")[0].trim(); locMap[l]=(locMap[l]||0)+1; });
  const locData = Object.entries(locMap).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([name,value])=>({name,value}));

  // ─── Avatar ───────────────────────────────────────────────
  const Avatar = ({photo,gender,size=46,r=12,fs=20}) => photo
    ? <img src={photo} alt="" style={{width:size,height:size,borderRadius:r,objectFit:"cover",flexShrink:0,border:"2px solid rgba(255,255,255,0.1)"}} />
    : <div style={{width:size,height:size,borderRadius:r,background:gender==="Male"?"linear-gradient(135deg,#38BDF8,#0284C7)":"linear-gradient(135deg,#F472B6,#DB2777)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:fs,flexShrink:0}}>{gender==="Male"?"♂":"♀"}</div>;

  // ─── Form field ───────────────────────────────────────────
  const F = ({label,name,type="text",ph,icon}) => (
    <div style={{marginBottom:16}}>
      <label style={{display:"block",fontFamily:"'Sora',sans-serif",fontSize:11,fontWeight:700,color:"#64748B",letterSpacing:"0.09em",textTransform:"uppercase",marginBottom:6}}>{icon&&<span style={{marginRight:5}}>{icon}</span>}{label}</label>
      <input type={type} value={form[name]} onChange={e=>{setForm(f=>({...f,[name]:e.target.value}));setErrors(er=>({...er,[name]:undefined}));}} placeholder={ph}
        style={{width:"100%",boxSizing:"border-box",padding:"12px 14px",background:errors[name]?"rgba(239,68,68,0.08)":"rgba(255,255,255,0.05)",border:`1.5px solid ${errors[name]?"#EF4444":"rgba(255,255,255,0.1)"}`,borderRadius:10,color:"#E8EFF5",fontSize:14,fontFamily:"'Sora',sans-serif",outline:"none",transition:"border 0.2s"}}
        onFocus={e=>{e.target.style.borderColor=th.p;e.target.style.background=th.bg;}}
        onBlur={e=>{e.target.style.borderColor=errors[name]?"#EF4444":"rgba(255,255,255,0.1)";e.target.style.background=errors[name]?"rgba(239,68,68,0.08)":"rgba(255,255,255,0.05)";}} />
      {errors[name]&&<p style={{color:"#EF4444",fontSize:11,margin:"4px 0 0",fontFamily:"'Sora',sans-serif"}}>⚠ {errors[name]}</p>}
    </div>
  );
  const Sel = ({label,name,opts,icon}) => (
    <div style={{marginBottom:16}}>
      <label style={{display:"block",fontFamily:"'Sora',sans-serif",fontSize:11,fontWeight:700,color:"#64748B",letterSpacing:"0.09em",textTransform:"uppercase",marginBottom:6}}>{icon&&<span style={{marginRight:5}}>{icon}</span>}{label}</label>
      <select value={form[name]} onChange={e=>{setForm(f=>({...f,[name]:e.target.value}));setErrors(er=>({...er,[name]:undefined}));}}
        style={{width:"100%",padding:"12px 14px",background:"rgba(255,255,255,0.05)",border:`1.5px solid ${errors[name]?"#EF4444":"rgba(255,255,255,0.1)"}`,borderRadius:10,color:form[name]?"#E8EFF5":"#64748B",fontSize:14,fontFamily:"'Sora',sans-serif",outline:"none",cursor:"pointer"}}>
        <option value="" style={{background:"#0F1923"}}>— {label} —</option>
        {opts.map(o=><option key={o.key||o} value={o.label||o} style={{background:"#0F1923",color:"#E8EFF5"}}>{o.label||o}</option>)}
      </select>
      {errors[name]&&<p style={{color:"#EF4444",fontSize:11,margin:"4px 0 0",fontFamily:"'Sora',sans-serif"}}>⚠ {errors[name]}</p>}
    </div>
  );
  const Btn = ({children,onClick,style={}}) => (
    <button onClick={onClick} style={{fontFamily:"'Sora',sans-serif",cursor:"pointer",...style}}>{children}</button>
  );
  const PrimaryBtn = ({children,onClick,full=false}) => (
    <Btn onClick={onClick} style={{width:full?"100%":undefined,padding:"14px 20px",background:th.g,border:"none",borderRadius:12,color:"#fff",fontSize:15,fontWeight:700,boxShadow:th.glow,transition:"transform 0.15s"}}
      onMouseOver={e=>e.currentTarget.style.transform="translateY(-2px)"}
      onMouseOut={e=>e.currentTarget.style.transform="none"}>{children}</Btn>
  );

  // ─── Filter chip ──────────────────────────────────────────
  const Chip = ({label,active,onClick,color=th.p}) => (
    <button onClick={onClick} style={{padding:"5px 12px",borderRadius:20,border:`1.5px solid ${active?color:"rgba(255,255,255,0.1)"}`,background:active?`${color}18`:"transparent",color:active?color:"#64748B",fontFamily:"'Sora',sans-serif",fontSize:11,fontWeight:600,cursor:"pointer",transition:"all 0.2s"}}>{label}</button>
  );

  // ═══════════════════════════════════════════════════════════
  // ─── PIN SCREEN
  // ═══════════════════════════════════════════════════════════
  const PinScreen = () => (
    <div style={{position:"fixed",inset:0,background:"linear-gradient(160deg,#07111A,#0D1F2D)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:999,padding:20}}>
      <div style={{width:"100%",maxWidth:320,textAlign:"center"}}>
        <div style={{width:64,height:64,borderRadius:18,background:th.g,display:"flex",alignItems:"center",justifyContent:"center",fontSize:30,margin:"0 auto 20px",boxShadow:th.glow}}>🔐</div>
        <div style={{fontFamily:"'Sora',sans-serif",fontSize:24,fontWeight:800,color:"#E8EFF5",marginBottom:4}}>{t.appName}</div>
        <div style={{fontFamily:"'Sora',sans-serif",fontSize:13,color:"#64748B",marginBottom:4}}>
          {setupMode?(pinStep===1?t.pin.setupTitle:t.pin.confirmTitle):t.pin.enterSub}
        </div>
        {pinError&&<div style={{fontFamily:"'Sora',sans-serif",fontSize:13,fontWeight:700,color:pinError===t.pin.set?"#34D399":"#EF4444",marginBottom:8,minHeight:20}}>{pinError}</div>}
        {pinBanned&&<div style={{fontFamily:"'Sora',sans-serif",fontSize:12,color:"#EF4444",marginBottom:8}}>{t.pin.banned}</div>}
        <div style={{display:"flex",gap:14,justifyContent:"center",margin:"22px 0 28px"}}>
          {[0,1,2,3].map(i=><div key={i} style={{width:16,height:16,borderRadius:"50%",background:i<pinInput.length?th.p:"rgba(255,255,255,0.08)",transition:"background 0.15s",boxShadow:i<pinInput.length?`0 0 10px ${th.p}80`:"none"}} />)}
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10}}>
          {[1,2,3,4,5,6,7,8,9,"",0,"⌫"].map((d,i)=>(
            <button key={i} onClick={()=>{ if(d==="⌫") setPinInput(p=>p.slice(0,-1)); else if(d!=="") handlePinKey(String(d)); }}
              style={{padding:"18px 0",borderRadius:14,background:d===""?"transparent":d==="⌫"?"rgba(239,68,68,0.1)":"rgba(255,255,255,0.06)",border:d===""?"none":d==="⌫"?"1px solid rgba(239,68,68,0.2)":"1px solid rgba(255,255,255,0.08)",color:d==="⌫"?"#EF4444":"#E8EFF5",fontFamily:"'Sora',sans-serif",fontSize:22,fontWeight:700,cursor:d===""?"default":"pointer",transition:"background 0.15s"}}>
              {d}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  // ═══════════════════════════════════════════════════════════
  // ─── CAMERA MODAL
  // ═══════════════════════════════════════════════════════════
  const CameraModal = () => (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.97)",zIndex:300,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"0 20px"}}>
      <div style={{width:"100%",maxWidth:460}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
          <div style={{fontFamily:"'Sora',sans-serif",fontSize:15,fontWeight:700,color:"#E8EFF5"}}>📷 {t.form.takePhoto}</div>
          <button onClick={stopCam} style={{background:"rgba(255,255,255,0.08)",border:"none",borderRadius:8,color:"#94A3B8",padding:"7px 14px",fontFamily:"'Sora',sans-serif",fontSize:13,cursor:"pointer"}}>{t.pin.close}</button>
        </div>
        {camErr
          ? <div style={{background:"rgba(239,68,68,0.1)",border:"1px solid rgba(239,68,68,0.3)",borderRadius:12,padding:20,textAlign:"center",color:"#EF4444",fontFamily:"'Sora',sans-serif",fontSize:14,lineHeight:1.6}}>{camErr}</div>
          : <>
              <div style={{width:"100%",aspectRatio:"4/3",background:"#000",borderRadius:18,overflow:"hidden",position:"relative",border:`2px solid ${th.p}50`}}>
                <video ref={videoRef} autoPlay playsInline muted style={{width:"100%",height:"100%",objectFit:"cover",transform:facing==="user"?"scaleX(-1)":"none"}} />
                {["tl","tr","bl","br"].map(c=>(
                  <div key={c} style={{position:"absolute",[c.includes("t")?"top":"bottom"]:12,[c.includes("l")?"left":"right"]:12,width:26,height:26,[c.includes("t")?"borderTop":"borderBottom"]:`3px solid ${th.p}`,[c.includes("l")?"borderLeft":"borderRight"]:`3px solid ${th.p}`,borderRadius:c==="tl"?"4px 0 0 0":c==="tr"?"0 4px 0 0":c==="bl"?"0 0 0 4px":"0 0 4px 0"}} />
                ))}
              </div>
              <canvas ref={canvasRef} style={{display:"none"}} />
              <div style={{display:"flex",gap:12,marginTop:14}}>
                <button onClick={()=>openCam(facing==="user"?"environment":"user")} style={{flex:1,padding:13,background:"rgba(255,255,255,0.06)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:12,color:"#94A3B8",fontFamily:"'Sora',sans-serif",fontSize:13,fontWeight:600,cursor:"pointer"}}>{t.pin.flip}</button>
                <button onClick={capturePhoto} style={{flex:2,padding:13,background:th.g,border:"none",borderRadius:12,color:"#fff",fontFamily:"'Sora',sans-serif",fontSize:15,fontWeight:800,cursor:"pointer",boxShadow:th.glow}}>{t.pin.capture}</button>
              </div>
            </>
        }
      </div>
    </div>
  );

  // ═══════════════════════════════════════════════════════════
  // ─── DASHBOARD
  // ═══════════════════════════════════════════════════════════
  const Dashboard = () => (
    <div style={{animation:"fadeIn 0.35s ease"}}>
      {/* Stats Grid */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:14}}>
        {[
          {label:t.dash.total,  value:records.length, icon:"🗂", color:th.p},
          {label:t.dash.male,   value:records.filter(r=>r.gender==="Male").length, icon:"♂", color:"#60A5FA"},
          {label:t.dash.female, value:records.filter(r=>r.gender==="Female").length, icon:"♀", color:"#F472B6"},
          {label:t.dash.avgFam, value:records.length?(records.reduce((a,r)=>a+ +r.familySize,0)/records.length).toFixed(1):0, icon:"👨‍👩‍👧", color:"#34D399"},
        ].map(s=>(
          <Card key={s.label} style={{padding:"16px"}}>
            <div style={{fontSize:22,marginBottom:6}}>{s.icon}</div>
            <div style={{fontSize:26,fontWeight:800,color:s.color,fontFamily:"'Sora',sans-serif",lineHeight:1}}>{s.value}</div>
            <div style={{fontSize:11,color:"#64748B",marginTop:4,fontFamily:"'Sora',sans-serif"}}>{s.label}</div>
          </Card>
        ))}
      </div>
      {/* Today / Last 7 */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:20}}>
        <Card style={{background:th.bg,border:`1px solid ${th.border}`,padding:"14px 16px"}}>
          <div style={{fontFamily:"'Sora',sans-serif",fontSize:10,color:"#64748B",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:4}}>{t.dash.today}</div>
          <div style={{fontFamily:"'Sora',sans-serif",fontSize:28,fontWeight:800,color:th.p}}>{todayCnt}</div>
        </Card>
        <Card style={{background:"rgba(52,211,153,0.07)",border:"1px solid rgba(52,211,153,0.2)",padding:"14px 16px"}}>
          <div style={{fontFamily:"'Sora',sans-serif",fontSize:10,color:"#64748B",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:4}}>{t.dash.last7}</div>
          <div style={{fontFamily:"'Sora',sans-serif",fontSize:28,fontWeight:800,color:"#34D399"}}>{last7Cnt}</div>
        </Card>
      </div>
      {/* Action Buttons */}
      <PrimaryBtn onClick={()=>goNav("form")} full>{t.dash.regBtn}</PrimaryBtn>
      <Btn onClick={()=>goNav("records")} style={{width:"100%",padding:"13px",background:"rgba(255,255,255,0.04)",border:"1.5px solid rgba(255,255,255,0.1)",borderRadius:12,color:"#94A3B8",fontSize:14,fontWeight:600,marginTop:10}}>📋 {t.dash.allBtn} ({records.length})</Btn>
      {/* Recent */}
      {records.length>0&&(
        <div style={{marginTop:24}}>
          <SectionLabel>{t.dash.recent}</SectionLabel>
          {records.slice(0,4).map(r=>(
            <div key={r.id} onClick={()=>{setSelected(r);setView("detail");}} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 14px",background:"rgba(255,255,255,0.025)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:12,marginBottom:8,cursor:"pointer",transition:"background 0.2s"}}
              onMouseOver={e=>e.currentTarget.style.background=th.bg}
              onMouseOut={e=>e.currentTarget.style.background="rgba(255,255,255,0.025)"}>
              <Avatar photo={r.photo} gender={r.gender} size={42} r={10} fs={18} />
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontFamily:"'Sora',sans-serif",fontSize:14,fontWeight:600,color:"#E8EFF5",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{r.fullName}</div>
                <div style={{fontFamily:"'Sora',sans-serif",fontSize:11,color:"#64748B",marginTop:2}}>{r.location} · {lang==="so"?"Da'":"Age"} {r.age}</div>
              </div>
              <div style={{fontFamily:"'Sora',sans-serif",fontSize:10,color:"#334155",flexShrink:0}}>{fmtDate(r.createdAt).split(",")[0]}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // ═══════════════════════════════════════════════════════════
  // ─── FORM VIEW
  // ═══════════════════════════════════════════════════════════
  const FormView = () => (
    <div style={{animation:"fadeIn 0.35s ease"}}>
      <Card style={{background:th.bg,border:`1px solid ${th.border}`,marginBottom:22}}>
        <div style={{fontFamily:"'Sora',sans-serif",fontSize:13,fontWeight:700,color:th.p}}>{editId?t.form.editTitle:t.form.newTitle}</div>
        <div style={{fontFamily:"'Sora',sans-serif",fontSize:12,color:"#64748B",marginTop:3}}>{editId?t.form.editSub:t.form.newSub}</div>
      </Card>
      {/* Photo */}
      <div style={{marginBottom:20}}>
        <label style={{display:"block",fontFamily:"'Sora',sans-serif",fontSize:11,fontWeight:700,color:"#64748B",letterSpacing:"0.09em",textTransform:"uppercase",marginBottom:10}}>📸 {t.form.photo}</label>
        <div style={{display:"flex",gap:14,alignItems:"center"}}>
          <div style={{width:82,height:82,borderRadius:16,overflow:"hidden",border:`2px dashed ${form.photo?"transparent":"rgba(255,255,255,0.12)"}`,flexShrink:0,background:"rgba(255,255,255,0.03)",display:"flex",alignItems:"center",justifyContent:"center",position:"relative"}}>
            {form.photo ? <img src={form.photo} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}} />
              : <div style={{textAlign:"center"}}><div style={{fontSize:26}}>👤</div><div style={{fontFamily:"'Sora',sans-serif",fontSize:9,color:"#4A5568",marginTop:2}}>{t.form.photo}</div></div>}
          </div>
          <div style={{flex:1,display:"flex",flexDirection:"column",gap:8}}>
            <button onClick={()=>openCam("user")} style={{width:"100%",padding:"10px 14px",background:th.bg,border:`1.5px solid ${th.border}`,borderRadius:10,color:th.p,fontFamily:"'Sora',sans-serif",fontSize:13,fontWeight:600,cursor:"pointer",textAlign:"left"}}>{t.form.takePhoto}</button>
            <button onClick={()=>fileRef.current?.click()} style={{width:"100%",padding:"10px 14px",background:"rgba(255,255,255,0.04)",border:"1.5px solid rgba(255,255,255,0.1)",borderRadius:10,color:"#94A3B8",fontFamily:"'Sora',sans-serif",fontSize:13,fontWeight:600,cursor:"pointer",textAlign:"left"}}>{t.form.uploadPhoto}</button>
            {form.photo&&<button onClick={()=>setForm(f=>({...f,photo:""}))} style={{padding:"8px 14px",background:"rgba(239,68,68,0.07)",border:"1px solid rgba(239,68,68,0.2)",borderRadius:10,color:"#EF4444",fontFamily:"'Sora',sans-serif",fontSize:12,fontWeight:600,cursor:"pointer"}}>{t.form.removePhoto}</button>}
          </div>
        </div>
        <input ref={fileRef} type="file" accept="image/*" onChange={e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=ev=>setForm(fm=>({...fm,photo:ev.target.result}));r.readAsDataURL(f);}} style={{display:"none"}} />
      </div>
      <F label={t.form.fullName}   name="fullName"       ph={lang==="so"?"Magaca Buuxa":"Full Name"} icon="👤" />
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
        <F label={t.form.age}      name="age"            type="number" ph="25" icon="🎂" />
        <F label={t.form.famSize}  name="familySize"     type="number" ph="4"  icon="👨‍👩‍👧" />
      </div>
      <F label={t.form.phone}      name="phone"          ph="+252 61 234 5678" icon="📞" />
      <F label={t.form.doc}        name="documentNumber" ph="ID-2024-001"       icon="🪪" />
      {/* Gender */}
      <div style={{marginBottom:16}}>
        <label style={{display:"block",fontFamily:"'Sora',sans-serif",fontSize:11,fontWeight:700,color:"#64748B",letterSpacing:"0.09em",textTransform:"uppercase",marginBottom:8}}>⚥ {t.form.gender}</label>
        <div style={{display:"flex",gap:10}}>
          {["Male","Female"].map(g=>(
            <button key={g} onClick={()=>{setForm(f=>({...f,gender:g}));setErrors(e=>({...e,gender:undefined}));}}
              style={{flex:1,padding:"12px 0",borderRadius:10,fontFamily:"'Sora',sans-serif",fontSize:14,fontWeight:700,cursor:"pointer",transition:"all 0.2s",background:form.gender===g?(g==="Male"?"linear-gradient(135deg,#38BDF8,#0284C7)":"linear-gradient(135deg,#F472B6,#DB2777)"):"rgba(255,255,255,0.05)",border:form.gender===g?"none":"1.5px solid rgba(255,255,255,0.1)",color:form.gender===g?"#fff":"#64748B",boxShadow:form.gender===g?(g==="Male"?"0 4px 16px rgba(56,189,248,0.35)":"0 4px 16px rgba(244,114,182,0.35)"):"none"}}>
              {g==="Male"?`♂ ${t.form.male}`:`♀ ${t.form.female}`}
            </button>
          ))}
        </div>
        {errors.gender&&<p style={{color:"#EF4444",fontSize:11,margin:"4px 0 0",fontFamily:"'Sora',sans-serif"}}>⚠ {errors.gender}</p>}
      </div>
      <F label={t.form.location}   name="location"       ph={lang==="so"?"Magaalada, Gobolka":"City, Region"} icon="📍" />
      <Sel label={t.form.marital}  name="maritalStatus"  opts={maritalOpts} icon="💍" />
      {saved
        ? <div style={{padding:"20px",background:"linear-gradient(135deg,#34D399,#059669)",borderRadius:14,textAlign:"center",boxShadow:"0 6px 24px rgba(52,211,153,0.4)"}}>
            <div style={{fontSize:30,marginBottom:6}}>✅</div>
            <div style={{fontFamily:"'Sora',sans-serif",fontSize:16,fontWeight:800,color:"#fff",marginBottom:4}}>{editId?t.form.updatedTitle:t.form.savedTitle}</div>
            <div style={{fontFamily:"'Sora',sans-serif",fontSize:12,color:"rgba(255,255,255,0.85)"}}>{editId?t.form.updatedSub:t.form.savedSub}</div>
          </div>
        : <PrimaryBtn onClick={handleSubmit} full>{editId?t.form.updateBtn:t.form.saveBtn}</PrimaryBtn>
      }
    </div>
  );

  // ═══════════════════════════════════════════════════════════
  // ─── RECORDS VIEW
  // ═══════════════════════════════════════════════════════════
  const RecordsView = () => (
    <div style={{animation:"fadeIn 0.35s ease"}}>
      {/* Search */}
      <div style={{position:"relative",marginBottom:14}}>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder={t.records.search}
          style={{width:"100%",boxSizing:"border-box",padding:"12px 14px",background:"rgba(255,255,255,0.05)",border:"1.5px solid rgba(255,255,255,0.1)",borderRadius:12,color:"#E8EFF5",fontSize:14,fontFamily:"'Sora',sans-serif",outline:"none"}}
          onFocus={e=>e.target.style.borderColor=th.p} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.1)"} />
      </div>
      {/* Sort */}
      <div style={{display:"flex",gap:6,alignItems:"center",marginBottom:10,flexWrap:"wrap"}}>
        <span style={{fontFamily:"'Sora',sans-serif",fontSize:11,color:"#64748B",flexShrink:0}}>{t.records.sortBy}</span>
        {[[t.records.byDate,"date"],[t.records.byName,"name"],[t.records.byAge,"age"]].map(([l,k])=><Chip key={k} label={l} active={sortBy===k} onClick={()=>setSortBy(k)} />)}
      </div>
      {/* Gender Filter */}
      <div style={{display:"flex",gap:6,marginBottom:8,flexWrap:"wrap",alignItems:"center"}}>
        <span style={{fontFamily:"'Sora',sans-serif",fontSize:11,color:"#64748B",flexShrink:0}}>{t.records.gender}</span>
        <Chip label="All" active={fGender==="All"} onClick={()=>setFGender("All")} />
        <Chip label={t.dash.male}   active={fGender==="Male"}   onClick={()=>setFGender("Male")}   color="#60A5FA" />
        <Chip label={t.dash.female} active={fGender==="Female"} onClick={()=>setFGender("Female")} color="#F472B6" />
      </div>
      {/* Age Filter */}
      <div style={{display:"flex",gap:6,marginBottom:10,flexWrap:"wrap",alignItems:"center"}}>
        <span style={{fontFamily:"'Sora',sans-serif",fontSize:11,color:"#64748B",flexShrink:0}}>{t.records.ageGroup}</span>
        {[["All",t.records.allAges],["y1835",t.records.y1835],["y3655",t.records.y3655],["y56",t.records.y56]].map(([k,l])=><Chip key={k} label={l} active={fAge===k} onClick={()=>setFAge(k)} color="#34D399" />)}
      </div>
      {/* Marital Filter */}
      <div style={{display:"flex",gap:6,marginBottom:14,flexWrap:"wrap"}}>
        <Chip label="All" active={fMarital==="All"} onClick={()=>setFMarital("All")} color="#A78BFA" />
        {maritalOpts.map(o=><Chip key={o.key} label={o.label} active={fMarital===o.label} onClick={()=>setFMarital(o.label)} color="#A78BFA" />)}
      </div>
      {/* Count */}
      <div style={{fontFamily:"'Sora',sans-serif",fontSize:12,color:"#334155",marginBottom:12}}>{filtered.length} / {records.length} {t.records.showing}</div>
      {/* List */}
      {filtered.length===0
        ? <div style={{textAlign:"center",padding:"52px 0",color:"#334155",fontFamily:"'Sora',sans-serif"}}>
            <div style={{fontSize:44,marginBottom:12}}>🗂</div>
            <div style={{fontSize:14}}>{records.length===0?t.records.noRec:t.records.noRes}</div>
          </div>
        : filtered.map(r=>(
            <Card key={r.id} style={{marginBottom:10,transition:"background 0.2s"}}
              onMouseOver={e=>e.currentTarget.style.background=th.bg}
              onMouseOut={e=>e.currentTarget.style.background="rgba(255,255,255,0.035)"}>
              <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:10}}>
                <Avatar photo={r.photo} gender={r.gender} size={50} r={12} fs={22} />
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontFamily:"'Sora',sans-serif",fontSize:15,fontWeight:700,color:"#E8EFF5",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{r.fullName}</div>
                  <div style={{fontFamily:"'Sora',sans-serif",fontSize:11,color:"#64748B",marginTop:2}}>{r.id}</div>
                  <div style={{fontFamily:"'Sora',sans-serif",fontSize:11,color:"#64748B"}}>{r.location}</div>
                </div>
              </div>
              <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:12}}>
                <Badge color={th.p}>{lang==="so"?"Da'":"Age"} {r.age}</Badge>
                <Badge color="#34D399">{r.maritalStatus}</Badge>
                <Badge color="#A78BFA">👨‍👩‍👧 {r.familySize}</Badge>
                <Badge color={r.gender==="Male"?"#60A5FA":"#F472B6"}>{r.gender==="Male"?`♂ ${t.dash.male}`:`♀ ${t.dash.female}`}</Badge>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:6}}>
                {[
                  {label:t.records.viewBtn, onClick:()=>{setSelected(r);setView("detail");}, bg:`${th.p}18`, border:`${th.p}35`, color:th.p},
                  {label:t.records.editBtn, onClick:()=>doEdit(r),                           bg:"rgba(167,139,250,0.12)", border:"rgba(167,139,250,0.25)", color:"#A78BFA"},
                  {label:t.records.idBtn,   onClick:()=>printCard(r),                         bg:"rgba(52,211,153,0.1)",  border:"rgba(52,211,153,0.2)",  color:"#34D399"},
                  {label:t.records.delBtn,  onClick:()=>setDelConfirm(r.id),                  bg:"rgba(239,68,68,0.1)",   border:"rgba(239,68,68,0.2)",   color:"#EF4444"},
                ].map(b=>(
                  <button key={b.label} onClick={b.onClick} style={{padding:"9px 4px",background:b.bg,border:`1px solid ${b.border}`,borderRadius:9,color:b.color,fontFamily:"'Sora',sans-serif",fontSize:11,fontWeight:700,cursor:"pointer",textAlign:"center"}}>{b.label}</button>
                ))}
              </div>
            </Card>
          ))
      }
    </div>
  );

  // ═══════════════════════════════════════════════════════════
  // ─── DETAIL VIEW
  // ═══════════════════════════════════════════════════════════
  const DetailView = () => {
    const r = selected; if (!r) return null;
    const rows = [
      {icon:"🪪", label:t.detail.docNum,   value:r.documentNumber},
      {icon:"🎂", label:t.detail.age,      value:`${r.age} ${t.detail.years}`},
      {icon:"⚥",  label:t.detail.gender,   value:r.gender},
      {icon:"📞", label:t.detail.phone,    value:r.phone},
      {icon:"📍", label:t.detail.location, value:r.location},
      {icon:"👨‍👩‍👧",label:t.detail.famSize, value:`${r.familySize} ${t.detail.members}`},
      {icon:"💍", label:t.detail.marital,  value:r.maritalStatus},
      {icon:"🔑", label:t.detail.recId,    value:r.id},
      {icon:"📅", label:t.detail.regDate,  value:fmtDate(r.createdAt)},
      {icon:"🔄", label:t.detail.updated,  value:fmtDate(r.updatedAt)},
    ];
    const isMale = r.gender==="Male";
    return (
      <div style={{animation:"fadeIn 0.35s ease"}}>
        {/* Profile Header */}
        <div style={{background:isMale?"linear-gradient(135deg,rgba(56,189,248,0.12),rgba(2,132,199,0.07))":"linear-gradient(135deg,rgba(244,114,182,0.12),rgba(219,39,119,0.07))",border:`1px solid ${isMale?"rgba(56,189,248,0.22)":"rgba(244,114,182,0.22)"}`,borderRadius:20,padding:"28px 20px 24px",marginBottom:18,textAlign:"center"}}>
          {r.photo
            ? <img src={r.photo} alt="" style={{width:96,height:96,borderRadius:22,objectFit:"cover",margin:"0 auto 14px",display:"block",border:"3px solid rgba(255,255,255,0.12)",boxShadow:"0 8px 32px rgba(0,0,0,0.5)"}} />
            : <div style={{width:86,height:86,borderRadius:22,background:isMale?"linear-gradient(135deg,#38BDF8,#0284C7)":"linear-gradient(135deg,#F472B6,#DB2777)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:40,margin:"0 auto 14px"}}>{isMale?"♂":"♀"}</div>
          }
          <div style={{fontFamily:"'Sora',sans-serif",fontSize:22,fontWeight:800,color:"#E8EFF5",marginBottom:5}}>{r.fullName}</div>
          <div style={{fontFamily:"'Sora',sans-serif",fontSize:11,color:"#64748B",marginBottom:10,letterSpacing:"0.06em"}}>{r.id}</div>
          <div style={{display:"flex",gap:8,justifyContent:"center",flexWrap:"wrap"}}>
            <Badge color={isMale?"#60A5FA":"#F472B6"}>{isMale?`♂ ${t.dash.male}`:`♀ ${t.dash.female}`}</Badge>
            <Badge color="#34D399">{r.maritalStatus}</Badge>
            <Badge color={th.p}>{lang==="so"?"Da'":"Age"} {r.age}</Badge>
          </div>
        </div>
        {/* Fields */}
        <Card style={{marginBottom:16}}>
          {rows.map((row,i)=>(
            <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 4px",borderBottom:i<rows.length-1?"1px solid rgba(255,255,255,0.05)":"none"}}>
              <div style={{fontFamily:"'Sora',sans-serif",fontSize:12,color:"#64748B",display:"flex",alignItems:"center",gap:7}}>{row.icon} {row.label}</div>
              <div style={{fontFamily:"'Sora',sans-serif",fontSize:13,fontWeight:600,color:"#CBD5E1",textAlign:"right",maxWidth:"58%",wordBreak:"break-word"}}>{row.value}</div>
            </div>
          ))}
        </Card>
        {/* Action Buttons */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
          <button onClick={()=>doEdit(r)}          style={{padding:13,background:"linear-gradient(135deg,#A78BFA,#7C3AED)",border:"none",borderRadius:12,color:"#fff",fontFamily:"'Sora',sans-serif",fontSize:13,fontWeight:700,cursor:"pointer"}}>{t.detail.editBtn}</button>
          <button onClick={()=>printCard(r)}        style={{padding:13,background:"linear-gradient(135deg,#34D399,#059669)",border:"none",borderRadius:12,color:"#fff",fontFamily:"'Sora',sans-serif",fontSize:13,fontWeight:700,cursor:"pointer"}}>{t.detail.idBtn}</button>
          <button onClick={()=>setDelConfirm(r.id)} style={{padding:13,background:"rgba(239,68,68,0.12)",border:"1.5px solid rgba(239,68,68,0.28)",borderRadius:12,color:"#EF4444",fontFamily:"'Sora',sans-serif",fontSize:13,fontWeight:700,cursor:"pointer"}}>{t.detail.delBtn}</button>
        </div>
      </div>
    );
  };

  // ═══════════════════════════════════════════════════════════
  // ─── STATS VIEW
  // ═══════════════════════════════════════════════════════════
  const StatsView = () => (
    <div style={{animation:"fadeIn 0.35s ease"}}>
      {records.length===0
        ? <div style={{textAlign:"center",padding:"60px 0",color:"#334155",fontFamily:"'Sora',sans-serif"}}><div style={{fontSize:48,marginBottom:14}}>📊</div><div style={{fontSize:15}}>{t.stats.noData}</div></div>
        : <>
            {/* Summary row */}
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:16}}>
              {[
                {label:t.dash.total, value:records.length, color:th.p},
                {label:t.dash.today, value:todayCnt, color:"#34D399"},
                {label:t.dash.last7, value:last7Cnt, color:"#A78BFA"},
              ].map(s=>(
                <Card key={s.label} style={{padding:"14px 12px",textAlign:"center"}}>
                  <div style={{fontFamily:"'Sora',sans-serif",fontSize:22,fontWeight:800,color:s.color}}>{s.value}</div>
                  <div style={{fontFamily:"'Sora',sans-serif",fontSize:10,color:"#64748B",marginTop:3}}>{s.label}</div>
                </Card>
              ))}
            </div>
            {/* Gender Pie */}
            {genderData.length>0&&(
              <Card style={{marginBottom:14}}>
                <SectionLabel>⚥ {t.stats.genderChart}</SectionLabel>
                <ResponsiveContainer width="100%" height={190}>
                  <PieChart>
                    <Pie data={genderData} cx="50%" cy="50%" outerRadius={72} dataKey="value" label={({name,value})=>`${name}: ${value}`} labelLine={false}>
                      {genderData.map((_,i)=><Cell key={i} fill={["#38BDF8","#F472B6"][i]} />)}
                    </Pie>
                    <Tooltip contentStyle={{background:"#0D1F2D",border:"1px solid rgba(255,255,255,0.1)",borderRadius:8,fontFamily:"'Sora',sans-serif",fontSize:12,color:"#E8EFF5"}} />
                    <Legend wrapperStyle={{fontFamily:"'Sora',sans-serif",fontSize:12,color:"#94A3B8"}} />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            )}
            {/* Marital Pie */}
            {maritalData.length>0&&(
              <Card style={{marginBottom:14}}>
                <SectionLabel>💍 {t.stats.maritalChart}</SectionLabel>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={maritalData} cx="50%" cy="50%" outerRadius={72} dataKey="value" label={({name,value})=>`${name}: ${value}`} labelLine={false}>
                      {maritalData.map((_,i)=><Cell key={i} fill={CHART_COLORS[i%CHART_COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{background:"#0D1F2D",border:"1px solid rgba(255,255,255,0.1)",borderRadius:8,fontFamily:"'Sora',sans-serif",fontSize:12,color:"#E8EFF5"}} />
                    <Legend wrapperStyle={{fontFamily:"'Sora',sans-serif",fontSize:12,color:"#94A3B8"}} />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            )}
            {/* Monthly Bar */}
            {monthlyData.length>0&&(
              <Card style={{marginBottom:14}}>
                <SectionLabel>📅 {t.stats.monthlyChart}</SectionLabel>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={monthlyData} margin={{top:4,right:4,left:-20,bottom:0}}>
                    <XAxis dataKey="m" tick={{fontFamily:"'Sora',sans-serif",fontSize:10,fill:"#64748B"}} axisLine={false} tickLine={false} />
                    <YAxis tick={{fontFamily:"'Sora',sans-serif",fontSize:10,fill:"#64748B"}} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip contentStyle={{background:"#0D1F2D",border:"1px solid rgba(255,255,255,0.1)",borderRadius:8,fontFamily:"'Sora',sans-serif",fontSize:12,color:"#E8EFF5"}} cursor={{fill:"rgba(255,255,255,0.04)"}} />
                    <Bar dataKey="c" name={t.dash.total} fill={th.p} radius={[7,7,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            )}
            {/* Top Locations Bar */}
            {locData.length>0&&(
              <Card>
                <SectionLabel>📍 {t.stats.locationChart}</SectionLabel>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={locData} layout="vertical" margin={{top:0,right:10,left:0,bottom:0}}>
                    <XAxis type="number" tick={{fontFamily:"'Sora',sans-serif",fontSize:10,fill:"#64748B"}} axisLine={false} tickLine={false} allowDecimals={false} />
                    <YAxis type="category" dataKey="name" width={80} tick={{fontFamily:"'Sora',sans-serif",fontSize:10,fill:"#94A3B8"}} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{background:"#0D1F2D",border:"1px solid rgba(255,255,255,0.1)",borderRadius:8,fontFamily:"'Sora',sans-serif",fontSize:12,color:"#E8EFF5"}} cursor={{fill:"rgba(255,255,255,0.04)"}} />
                    <Bar dataKey="value" name={t.dash.total} fill="#34D399" radius={[0,7,7,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            )}
          </>
      }
    </div>
  );

  // ═══════════════════════════════════════════════════════════
  // ─── SETTINGS VIEW
  // ═══════════════════════════════════════════════════════════
  const SettingsView = () => (
    <div style={{animation:"fadeIn 0.35s ease"}}>
      {/* Language */}
      <Card style={{marginBottom:12}}>
        <SectionLabel>🌍 {t.settings.lang}</SectionLabel>
        <div style={{display:"flex",gap:10}}>
          {[["so","🇸🇴 Af Soomaali"],["en","🇬🇧 English"]].map(([l,lbl])=>(
            <button key={l} onClick={()=>saveLang(l)} style={{flex:1,padding:"12px",borderRadius:10,fontFamily:"'Sora',sans-serif",fontSize:13,fontWeight:700,cursor:"pointer",background:lang===l?th.g:"rgba(255,255,255,0.05)",border:lang===l?"none":"1.5px solid rgba(255,255,255,0.1)",color:lang===l?"#fff":"#64748B",transition:"all 0.2s"}}>{lbl}</button>
          ))}
        </div>
      </Card>
      {/* Theme */}
      <Card style={{marginBottom:12}}>
        <SectionLabel>🎨 {t.settings.theme}</SectionLabel>
        <div style={{display:"flex",gap:10}}>
          {Object.entries(THEMES).map(([k,th2])=>(
            <button key={k} onClick={()=>saveTheme(k)} style={{flex:1,padding:"14px 0",borderRadius:12,background:th2.g,border:themeKey===k?"3px solid #fff":"3px solid transparent",cursor:"pointer",fontFamily:"'Sora',sans-serif",fontSize:12,fontWeight:800,color:"#fff",boxShadow:themeKey===k?th2.glow:"none",transition:"all 0.2s"}}>
              {k.charAt(0).toUpperCase()+k.slice(1)}
            </button>
          ))}
        </div>
      </Card>
      {/* PIN */}
      <Card style={{marginBottom:12}}>
        <SectionLabel>🔐 {t.settings.pin}</SectionLabel>
        {pinError&&<div style={{fontFamily:"'Sora',sans-serif",fontSize:12,color:pinError===t.pin.set?"#34D399":"#EF4444",marginBottom:10,fontWeight:600}}>{pinError}</div>}
        <div style={{display:"flex",gap:10}}>
          <button onClick={()=>{setSetupMode(true);setPinStep(1);setPinInput("");setPinTemp("");setPinError("");setLocked(true);}} style={{flex:1,padding:"12px",borderRadius:10,background:th.g,border:"none",color:"#fff",fontFamily:"'Sora',sans-serif",fontSize:13,fontWeight:700,cursor:"pointer"}}>{t.settings.newPin}</button>
          {localStorage.getItem(PIN_KEY)&&<button onClick={()=>{localStorage.removeItem(PIN_KEY);setLocked(false);setPinError("");}} style={{flex:1,padding:"12px",borderRadius:10,background:"rgba(239,68,68,0.1)",border:"1px solid rgba(239,68,68,0.25)",color:"#EF4444",fontFamily:"'Sora',sans-serif",fontSize:13,fontWeight:700,cursor:"pointer"}}>{t.settings.removePin}</button>}
        </div>
      </Card>
      {/* Backup */}
      <Card>
        <SectionLabel>💾 {t.settings.backup}</SectionLabel>
        <div style={{display:"flex",gap:10,marginBottom:10}}>
          <button onClick={exportJSON} style={{flex:1,padding:"12px",borderRadius:10,background:"rgba(52,211,153,0.1)",border:"1px solid rgba(52,211,153,0.2)",color:"#34D399",fontFamily:"'Sora',sans-serif",fontSize:12,fontWeight:700,cursor:"pointer"}}>{t.settings.export}</button>
          <button onClick={()=>importRef.current?.click()} style={{flex:1,padding:"12px",borderRadius:10,background:"rgba(167,139,250,0.1)",border:"1px solid rgba(167,139,250,0.2)",color:"#A78BFA",fontFamily:"'Sora',sans-serif",fontSize:12,fontWeight:700,cursor:"pointer"}}>{t.settings.import}</button>
        </div>
        <input ref={importRef} type="file" accept=".json" onChange={importJSON} style={{display:"none"}} />
        <div style={{fontFamily:"'Sora',sans-serif",fontSize:11,color:"#334155",textAlign:"center"}}>
          MQW DATA v3.0 &nbsp;·&nbsp; {records.length} {t.settings.records}
        </div>
      </Card>
    </div>
  );

  // ═══════════════════════════════════════════════════════════
  // ─── NAV & LAYOUT
  // ═══════════════════════════════════════════════════════════
  const navItems = [
    {id:"dashboard", icon:"🏠", label:t.nav.dashboard},
    {id:"form",      icon:"➕", label:t.nav.register},
    {id:"records",   icon:"📋", label:t.nav.records},
    {id:"stats",     icon:"📊", label:t.nav.stats},
    {id:"settings",  icon:"⚙️", label:t.nav.settings},
  ];
  const pageTitles = {dashboard:t.dash.title, form:editId?t.form.editTitle:t.form.newTitle, records:t.records.title, detail:selected?.fullName||"", stats:t.stats.title, settings:t.settings.title};

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600;700;800&display=swap');
        *{margin:0;padding:0;box-sizing:border-box;}
        body{background:#07111A;}
        @keyframes fadeIn{from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:translateY(0);}}
        input::placeholder,textarea::placeholder{color:#334155;}
        select option{background:#0F1923;color:#E8EFF5;}
        ::-webkit-scrollbar{width:3px;}
        ::-webkit-scrollbar-track{background:transparent;}
        ::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.08);border-radius:2px;}
      `}</style>

      {locked && <PinScreen />}

      <div style={{minHeight:"100vh",background:"linear-gradient(160deg,#070E16 0%,#0B1A28 60%,#070E16 100%)"}}>

        {/* ── Top Header ── */}
        <div style={{position:"sticky",top:0,zIndex:100,background:"rgba(7,14,22,0.92)",backdropFilter:"blur(24px)",borderBottom:"1px solid rgba(255,255,255,0.055)"}}>
          <div style={{maxWidth:500,margin:"0 auto",padding:"0 18px",display:"flex",alignItems:"center",justifyContent:"space-between",height:58}}>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <div style={{width:36,height:36,borderRadius:9,background:th.g,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Sora',sans-serif",fontSize:17,fontWeight:800,color:"#fff",boxShadow:th.glow,flexShrink:0}}>M</div>
              <div>
                <div style={{fontFamily:"'Sora',sans-serif",fontSize:15,fontWeight:800,color:"#E8EFF5",letterSpacing:"0.04em"}}>{t.appName}</div>
                <div style={{fontFamily:"'Sora',sans-serif",fontSize:9,color:th.p,letterSpacing:"0.13em",textTransform:"uppercase"}}>{t.sub}</div>
              </div>
            </div>
            <div style={{display:"flex",gap:8}}>
              {localStorage.getItem(PIN_KEY)&&(
                <button onClick={()=>setLocked(true)} style={{background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.09)",borderRadius:8,color:"#64748B",padding:"7px 11px",fontFamily:"'Sora',sans-serif",fontSize:14,cursor:"pointer"}}>🔒</button>
              )}
              {(view==="form"||view==="detail")&&(
                <button onClick={()=>{setView(view==="form"?"dashboard":"records");setErrors({});}} style={{background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.09)",borderRadius:8,color:"#64748B",padding:"7px 13px",fontFamily:"'Sora',sans-serif",fontSize:13,fontWeight:600,cursor:"pointer"}}>{lang==="so"?"← Dib":"← Back"}</button>
              )}
            </div>
          </div>
        </div>

        {/* ── Page Title ── */}
        <div style={{maxWidth:500,margin:"0 auto",padding:"18px 18px 2px"}}>
          <div style={{fontFamily:"'Sora',sans-serif",fontSize:21,fontWeight:800,color:"#E2EAF1"}}>{pageTitles[view]||""}</div>
        </div>

        {/* ── Content ── */}
        <div style={{maxWidth:500,margin:"0 auto",padding:"14px 18px 110px"}}>
          {view==="dashboard" && <Dashboard />}
          {view==="form"      && <FormView />}
          {view==="records"   && <RecordsView />}
          {view==="detail"    && <DetailView />}
          {view==="stats"     && <StatsView />}
          {view==="settings"  && <SettingsView />}
        </div>

        {/* ── Bottom Nav ── */}
        <div style={{position:"fixed",bottom:0,left:0,right:0,background:"rgba(7,14,22,0.96)",backdropFilter:"blur(24px)",borderTop:"1px solid rgba(255,255,255,0.055)",padding:"8px 6px 20px",zIndex:100}}>
          <div style={{maxWidth:500,margin:"0 auto",display:"flex",justifyContent:"space-around"}}>
            {navItems.map(n=>{
              const active = view===n.id||(view==="detail"&&n.id==="records");
              return (
                <button key={n.id} onClick={()=>goNav(n.id)} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:3,background:active?th.bg:"transparent",border:active?`1px solid ${th.border}`:"1px solid transparent",cursor:"pointer",padding:"7px 10px",borderRadius:12,minWidth:54,transition:"all 0.2s"}}>
                  <span style={{fontSize:18}}>{n.icon}</span>
                  <span style={{fontFamily:"'Sora',sans-serif",fontSize:9,fontWeight:700,color:active?th.p:"#334155",letterSpacing:"0.04em",transition:"color 0.2s"}}>{n.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Camera ── */}
        {camOpen && <CameraModal />}

        {/* ── Duplicate Modal ── */}
        {dupRecord && (
          <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.82)",backdropFilter:"blur(12px)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:200,padding:20}}>
            <div style={{background:"#0B1A28",border:"1px solid rgba(251,191,36,0.35)",borderRadius:22,padding:28,maxWidth:340,width:"100%",animation:"fadeIn 0.22s ease"}}>
              <div style={{fontSize:46,textAlign:"center",marginBottom:14}}>⚠️</div>
              <div style={{fontFamily:"'Sora',sans-serif",fontSize:17,fontWeight:800,color:"#FCD34D",textAlign:"center",marginBottom:8}}>{t.modal.dupTitle}</div>
              <div style={{fontFamily:"'Sora',sans-serif",fontSize:13,color:"#64748B",textAlign:"center",lineHeight:1.7,marginBottom:18}}>
                {t.modal.dupMsg} <span style={{color:"#FCD34D",fontWeight:700}}>{dupRecord.phone}</span> {t.modal.dupUsed}
              </div>
              <div style={{background:"rgba(251,191,36,0.06)",border:"1px solid rgba(251,191,36,0.18)",borderRadius:14,padding:"14px 16px",marginBottom:22}}>
                <div style={{display:"flex",alignItems:"center",gap:12}}>
                  <Avatar photo={dupRecord.photo} gender={dupRecord.gender} size={48} r={11} fs={22} />
                  <div style={{minWidth:0}}>
                    <div style={{fontFamily:"'Sora',sans-serif",fontSize:15,fontWeight:700,color:"#E8EFF5",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{dupRecord.fullName}</div>
                    <div style={{fontFamily:"'Sora',sans-serif",fontSize:11,color:"#64748B",marginTop:2}}>{dupRecord.location} · {lang==="so"?"Da'":"Age"} {dupRecord.age}</div>
                  </div>
                </div>
              </div>
              <div style={{display:"flex",gap:10}}>
                <button onClick={()=>setDupRecord(null)} style={{flex:1,padding:13,background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.09)",borderRadius:12,color:"#94A3B8",fontFamily:"'Sora',sans-serif",fontSize:13,fontWeight:600,cursor:"pointer"}}>{t.modal.goBack}</button>
                <button onClick={()=>{setDupRecord(null);setSelected(dupRecord);setView("detail");}} style={{flex:1,padding:13,background:"linear-gradient(135deg,#FCD34D,#F59E0B)",border:"none",borderRadius:12,color:"#0D1F2D",fontFamily:"'Sora',sans-serif",fontSize:13,fontWeight:800,cursor:"pointer"}}>{t.modal.viewRec}</button>
              </div>
            </div>
          </div>
        )}

        {/* ── Delete Modal ── */}
        {delConfirm && (
          <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.78)",backdropFilter:"blur(10px)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:200,padding:20}}>
            <div style={{background:"#0B1A28",border:"1px solid rgba(239,68,68,0.28)",borderRadius:22,padding:28,maxWidth:340,width:"100%",animation:"fadeIn 0.22s ease"}}>
              <div style={{fontSize:42,textAlign:"center",marginBottom:16}}>🗑</div>
              <div style={{fontFamily:"'Sora',sans-serif",fontSize:18,fontWeight:800,color:"#E8EFF5",textAlign:"center",marginBottom:8}}>{t.modal.delTitle}</div>
              <div style={{fontFamily:"'Sora',sans-serif",fontSize:13,color:"#64748B",textAlign:"center",lineHeight:1.6,marginBottom:26}}>{t.modal.delMsg}</div>
              <div style={{display:"flex",gap:10}}>
                <button onClick={()=>setDelConfirm(null)} style={{flex:1,padding:14,background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.09)",borderRadius:12,color:"#94A3B8",fontFamily:"'Sora',sans-serif",fontSize:14,fontWeight:600,cursor:"pointer"}}>{t.modal.cancel}</button>
                <button onClick={()=>doDelete(delConfirm)} style={{flex:1,padding:14,background:"linear-gradient(135deg,#EF4444,#DC2626)",border:"none",borderRadius:12,color:"#fff",fontFamily:"'Sora',sans-serif",fontSize:14,fontWeight:800,cursor:"pointer"}}>{t.modal.confirm}</button>
              </div>
            </div>
          </div>
        )}

      </div>
    </>
  );
}
