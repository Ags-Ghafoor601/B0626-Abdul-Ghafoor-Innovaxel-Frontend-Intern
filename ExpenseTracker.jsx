/**
 * ╔══════════════════════════════════════════════════════════════╗
 * ║   PERSONAL EXPENSE TRACKER  —  Innovaxel Take-Home          ║
 * ║   React + Recharts · Local Storage · No Backend             ║
 * ╠══════════════════════════════════════════════════════════════╣
 * ║   Core Features:                                            ║
 * ║   • Add / Edit / Delete expenses with full validation        ║
 * ║   • Responsive card layout sorted by date (newest first)    ║
 * ║   • Category pie + bar charts, monthly area trend           ║
 * ║   • Total spent + category-wise breakdown                   ║
 * ║                                                             ║
 * ║   Bonus Features:                                           ║
 * ║   • Filter by date range & category  (chips + inputs)       ║
 * ║   • Input validation (no negatives, required fields)        ║
 * ║   • Responsive (mobile bottom-nav + desktop sidebar)        ║
 * ║   • Dark mode (persisted in localStorage)                   ║
 * ║   • Monthly budget tracker w/ animated SVG ring             ║
 * ║   • Undo delete (5-second window)                           ║
 * ║   • CSV export                                              ║
 * ║   • Spending Insights tab (month-over-month, day-of-week,   ║
 * ║     smart tips, category comparison)                        ║
 * ║   • Sort by date / amount                                   ║
 * ║   • Animated number counters                                ║
 * ╚══════════════════════════════════════════════════════════════╝
 */

import { useState, useEffect, useMemo, useRef } from "react";
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area,
} from "recharts";

// ─────────────────────────────────────────────────────────────────────────────
// THEME  (light / dark)
// ─────────────────────────────────────────────────────────────────────────────
const MK = (d) => ({
  bg:      d ? "#0B0D15" : "#EEF0F8",
  card:    d ? "#131626" : "#FFFFFF",
  card2:   d ? "#1A1D2E" : "#F5F7FC",
  border:  d ? "#252840" : "#DDE3F0",
  text:    d ? "#E4E8FA" : "#1A1D2E",
  sub:     d ? "#8890B0" : "#505878",
  mute:    d ? "#4A5070" : "#9BA5C0",
  nav:     d ? "#090B13" : "#0E1118",
  navHov:  d ? "#131626" : "#171D2B",
  accent:  d ? "#6B84FF" : "#4361EE",
  accentL: d ? "#1A2040" : "#EEF0FD",
  green:   d ? "#34D399" : "#10B981",
  greenL:  d ? "#0D2218" : "#D1FAE5",
  red:     d ? "#F87171" : "#EF4444",
  redL:    d ? "#2C0A0A" : "#FEE2E2",
  amber:   d ? "#FCD34D" : "#F59E0B",
  amberL:  d ? "#29200A" : "#FEF3C7",
  shad:    d
    ? "0 1px 4px rgba(0,0,0,.3), 0 4px 18px rgba(0,0,0,.2)"
    : "0 1px 3px rgba(30,40,80,.05), 0 4px 18px rgba(30,40,80,.07)",
  shad2:   d
    ? "0 10px 40px rgba(0,0,0,.45)"
    : "0 10px 40px rgba(30,40,80,.14)",
});

const GRAD  = "linear-gradient(135deg, #4361EE, #818CF8)";
const GRADR = "linear-gradient(135deg, #EF4444, #F87171)";

// ─────────────────────────────────────────────────────────────────────────────
// CATEGORIES
// ─────────────────────────────────────────────────────────────────────────────
const CATS = [
  { name: "Food & Dining",  color: "#F97316", icon: "🍔" },
  { name: "Transportation", color: "#EAB308", icon: "🚗" },
  { name: "Entertainment",  color: "#A855F7", icon: "🎬" },
  { name: "Utilities",      color: "#06B6D4", icon: "⚡" },
  { name: "Shopping",       color: "#EC4899", icon: "🛍️" },
  { name: "Healthcare",     color: "#10B981", icon: "💊" },
  { name: "Education",      color: "#3B82F6", icon: "📚" },
  { name: "Travel",         color: "#EF4444", icon: "✈️" },
  { name: "Other",          color: "#6B7280", icon: "📌" },
];

// ─────────────────────────────────────────────────────────────────────────────
// SEED DATA
// ─────────────────────────────────────────────────────────────────────────────
const SEED = [
  { id:"s1",  title:"Dinner with friends",  amount:2200, category:"Food & Dining",  date:"2025-06-05", notes:"Birthday celebration" },
  { id:"s2",  title:"Netflix subscription", amount:800,  category:"Entertainment",  date:"2025-06-01", notes:"Monthly plan" },
  { id:"s3",  title:"Electricity bill",     amount:3200, category:"Utilities",      date:"2025-05-30", notes:"May billing cycle" },
  { id:"s4",  title:"Uber to office",       amount:350,  category:"Transportation", date:"2025-06-04", notes:"" },
  { id:"s5",  title:"Weekly groceries",     amount:1500, category:"Food & Dining",  date:"2025-06-03", notes:"Hyperstar run" },
  { id:"s6",  title:"Doctor visit",         amount:1800, category:"Healthcare",     date:"2025-05-28", notes:"General checkup" },
  { id:"s7",  title:"Sony WH-1000XM5",      amount:4500, category:"Shopping",       date:"2025-06-02", notes:"New earbuds" },
  { id:"s8",  title:"Online course",        amount:2999, category:"Education",      date:"2025-05-25", notes:"React + TypeScript" },
  { id:"s9",  title:"Lahore to Karachi",    amount:8500, category:"Travel",         date:"2025-05-20", notes:"Flight ticket" },
  { id:"s10", title:"Petrol fill-up",       amount:5000, category:"Transportation", date:"2025-04-15", notes:"Monthly fill" },
  { id:"s11", title:"Pizza night",          amount:1200, category:"Food & Dining",  date:"2025-04-22", notes:"" },
  { id:"s12", title:"Gym membership",       amount:2500, category:"Healthcare",     date:"2025-04-01", notes:"Monthly" },
  { id:"s13", title:"Airlink shirt",        amount:3500, category:"Shopping",       date:"2025-03-18", notes:"Spring collection" },
  { id:"s14", title:"Internet bill",        amount:1800, category:"Utilities",      date:"2025-03-05", notes:"PTCL fiber" },
];

// ─────────────────────────────────────────────────────────────────────────────
// UTILITIES
// ─────────────────────────────────────────────────────────────────────────────
const getCat  = (n) => CATS.find(c => c.name === n) ?? CATS[CATS.length - 1];
const fmt     = (n) => `₨ ${Number(n).toLocaleString("en-PK")}`;
const fmtDate = (d) => d ? new Date(d + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "";
const today   = () => new Date().toISOString().slice(0, 10);
const uid     = () => `e${Date.now()}`;
const BLANK   = { title: "", amount: "", category: "Food & Dining", date: today(), notes: "" };

function validate(f) {
  const e = {};
  if (!f.title.trim())                          e.title  = "Title is required";
  if (!f.amount)                                e.amount = "Amount is required";
  else if (isNaN(+f.amount) || +f.amount <= 0)  e.amount = "Must be a positive number";
  if (!f.date)                                  e.date   = "Date is required";
  return e;
}

function exportCSV(expenses) {
  const rows = [
    ["Title", "Amount (PKR)", "Category", "Date", "Notes"],
    ...expenses.map(e => [
      `"${e.title.replace(/"/g, '""')}"`, e.amount,
      `"${e.category}"`, e.date,
      `"${(e.notes || "").replace(/"/g, '""')}"`
    ]),
  ];
  const csv = rows.map(r => r.join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: "expenses.csv" });
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}

// ─────────────────────────────────────────────────────────────────────────────
// HOOKS
// ─────────────────────────────────────────────────────────────────────────────
function useStorage() {
  const [expenses, setExpenses] = useState(() => {
    try { const s = localStorage.getItem("xpt-v4"); return s ? JSON.parse(s) : SEED; }
    catch { return SEED; }
  });
  const [budget, setBudget] = useState(() => {
    try { return Number(localStorage.getItem("xpt-budget")) || 0; } catch { return 0; }
  });
  useEffect(() => { try { localStorage.setItem("xpt-v4", JSON.stringify(expenses)); } catch {} }, [expenses]);
  useEffect(() => { try { localStorage.setItem("xpt-budget", String(budget)); } catch {} }, [budget]);
  return { expenses, setExpenses, budget, setBudget };
}

function useDarkMode() {
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem("xpt-dark") === "true"; } catch { return false; }
  });
  const toggle = () => setDark(d => {
    const next = !d;
    try { localStorage.setItem("xpt-dark", String(next)); } catch {}
    return next;
  });
  return [dark, toggle];
}

function useCounter(target, ms = 900) {
  const [v, setV] = useState(0);
  const prev = useRef(0);
  useEffect(() => {
    const from = prev.current, diff = target - from, t0 = performance.now();
    const tick = (now) => {
      const p = Math.min((now - t0) / ms, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setV(Math.round(from + diff * ease));
      if (p < 1) requestAnimationFrame(tick); else prev.current = target;
    };
    requestAnimationFrame(tick);
  }, [target]);
  return v;
}

function useWindowWidth() {
  const [w, setW] = useState(window.innerWidth);
  useEffect(() => {
    const h = () => setW(window.innerWidth);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);
  return w;
}

// ─────────────────────────────────────────────────────────────────────────────
// GLOBAL STYLES
// ─────────────────────────────────────────────────────────────────────────────
function GlobalStyles({ T }) {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@500;600;700&display=swap');
      *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
      body { background: ${T.bg}; transition: background 0.25s ease; }
      @keyframes popIn    { from{opacity:0;transform:scale(.88) translateY(10px)} to{opacity:1;transform:scale(1) translateY(0)} }
      @keyframes slideUp  { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
      @keyframes fadeIn   { from{opacity:0} to{opacity:1} }
      @keyframes slideRight { from{opacity:0;transform:translateX(22px)} to{opacity:1;transform:translateX(0)} }
      @keyframes undoPulse { 0%,100%{opacity:1} 50%{opacity:.6} }
      .xpt-inp:focus { border-color: #4361EE !important; box-shadow: 0 0 0 3px rgba(67,97,238,.18) !important; outline: none; }
      ::-webkit-scrollbar { width: 5px; height: 5px; }
      ::-webkit-scrollbar-thumb { background: ${T.border}; border-radius: 4px; }
      ::-webkit-scrollbar-track { background: transparent; }
      input[type="number"]::-webkit-inner-spin-button { opacity: .4; }
    `}</style>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// BASE UI PRIMITIVES
// ─────────────────────────────────────────────────────────────────────────────
function Modal({ open, onClose, children, maxW = 500 }) {
  useEffect(() => {
    if (!open) return;
    const h = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", h); document.body.style.overflow = ""; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div onClick={onClose} style={{ position:"fixed",inset:0,background:"rgba(3,5,14,.78)",backdropFilter:"blur(8px)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,padding:16,overflowY:"auto" }}>
      <div onClick={e => e.stopPropagation()} style={{ background:"white",borderRadius:24,width:"100%",maxWidth:maxW,boxShadow:"0 32px 72px rgba(0,0,0,.32)",animation:"popIn .22s cubic-bezier(.175,.885,.32,1.275) both",maxHeight:"90vh",overflowY:"auto" }}>
        {children}
      </div>
    </div>
  );
}

function Toast({ t, onUndo }) {
  if (!t) return null;
  const isUndo = t.type === "undo";
  const bg = t.type === "undo" ? "#1A1D2E"
           : t.type === "success" ? "#10B981"
           : t.type === "delete" ? "#EF4444" : "#1A1D2E";
  return (
    <div style={{ position:"fixed",bottom:28,right:24,zIndex:3000,animation:"slideRight .25s ease both" }}>
      <div style={{ background:bg,color:"white",borderRadius:14,padding:"12px 18px",display:"flex",alignItems:"center",gap:12,boxShadow:"0 8px 32px rgba(0,0,0,.28)",fontSize:13,fontWeight:600 }}>
        <span style={{fontSize:16}}>
          {t.type==="success"?"✅":t.type==="delete"||t.type==="undo"?"🗑️":"ℹ️"}
        </span>
        <span>{t.msg}</span>
        {isUndo && onUndo && (
          <button onClick={onUndo} style={{ border:"1px solid rgba(255,255,255,.4)",background:"rgba(255,255,255,.15)",color:"white",borderRadius:8,padding:"4px 12px",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",animation:"undoPulse 2s ease infinite" }}>
            Undo
          </button>
        )}
      </div>
    </div>
  );
}

function Field({ label, required, error, children, T }) {
  return (
    <div>
      <label style={{ display:"block",fontSize:10.5,fontWeight:700,color:T.sub,letterSpacing:".07em",textTransform:"uppercase",marginBottom:6 }}>
        {label}{required && <span style={{color:T.red}}> *</span>}
      </label>
      {children}
      {error && <p style={{ margin:"4px 0 0",fontSize:11,color:T.red }}>{error}</p>}
    </div>
  );
}

const inpStyle = (T, err = false) => ({
  width: "100%", border: `1.5px solid ${err ? T.red : T.border}`,
  borderRadius: 10, padding: "10px 14px", fontSize: 13.5,
  color: T.text, background: T.card2, outline: "none",
  fontFamily: "inherit", transition: "border-color .15s, box-shadow .15s",
  boxSizing: "border-box",
});

// ─────────────────────────────────────────────────────────────────────────────
// SHARED COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────

/** Animated stat card */
function StatCard({ label, value, isAmt, icon, accent, delay = 0, T }) {
  const num = useCounter(isAmt ? (value || 0) : 0);
  return (
    <div style={{ background:T.card,borderRadius:18,padding:"18px 20px",boxShadow:T.shad,border:`1px solid ${T.border}`,position:"relative",overflow:"hidden",animation:`slideUp .35s ease ${delay}s both`,transition:"transform .2s,box-shadow .2s" }}
      onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-3px)";e.currentTarget.style.boxShadow=T.shad2}}
      onMouseLeave={e=>{e.currentTarget.style.transform="";e.currentTarget.style.boxShadow=T.shad}}>
      <div style={{ position:"absolute",top:-14,right:-14,width:64,height:64,borderRadius:"50%",background:`${accent}18` }}/>
      <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:14 }}>
        <div style={{ width:34,height:34,borderRadius:10,background:`${accent}1E`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16 }}>{icon}</div>
        <span style={{ fontSize:10,fontWeight:700,color:T.mute,textTransform:"uppercase",letterSpacing:".07em" }}>{label}</span>
      </div>
      <div style={{ fontSize:19,fontWeight:800,color:T.text,fontFamily:"'JetBrains Mono',monospace",lineHeight:1.1 }}>
        {isAmt ? `₨ ${num.toLocaleString("en-PK")}` : (typeof value === "number" ? value : value)}
      </div>
    </div>
  );
}

/** SVG Circular Budget Ring */
function BudgetRing({ spent, budget, T }) {
  const R = 44, CX = 56, CY = 56, SIZE = 112, STROKE = 9;
  const circ = 2 * Math.PI * R;
  const pct = budget > 0 ? Math.min(1, spent / budget) : 0;
  const dash = pct * circ;
  const ringCol = pct >= 1 ? T.red : pct >= 0.75 ? T.amber : T.green;
  return (
    <div style={{ position:"relative",width:SIZE,height:SIZE,flexShrink:0 }}>
      <svg width={SIZE} height={SIZE} style={{ transform:"rotate(-90deg)" }}>
        <circle cx={CX} cy={CY} r={R} fill="none" stroke={T.border} strokeWidth={STROKE} strokeLinecap="round"/>
        <circle cx={CX} cy={CY} r={R} fill="none" stroke={ringCol} strokeWidth={STROKE} strokeLinecap="round"
          strokeDasharray={`${dash} ${circ}`}
          style={{ transition:"stroke-dasharray 1.2s cubic-bezier(.34,1.56,.64,1), stroke .5s ease" }}/>
      </svg>
      <div style={{ position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center" }}>
        <div style={{ fontSize:budget>0?16:11,fontWeight:800,color:T.text,fontFamily:"'JetBrains Mono',monospace",lineHeight:1 }}>
          {budget > 0 ? `${Math.round(pct*100)}%` : "—"}
        </div>
        <div style={{ fontSize:9,color:T.mute,textTransform:"uppercase",letterSpacing:".08em",marginTop:2 }}>
          {budget > 0 ? "used" : "no limit"}
        </div>
      </div>
    </div>
  );
}

/** Custom recharts tooltip */
function CTooltip({ active, payload, label, T }) {
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div style={{ background:T.card,borderRadius:12,padding:"10px 16px",boxShadow:T.shad2,border:`1px solid ${T.border}`,fontSize:13 }}>
      {label && <p style={{ margin:"0 0 4px",fontWeight:700,color:T.text }}>{label}</p>}
      <p style={{ margin:0,color:p.color||T.accent,fontWeight:700,fontFamily:"'JetBrains Mono',monospace" }}>{fmt(p.value)}</p>
      {p.payload?.name && !label && <p style={{ margin:"2px 0 0",color:T.sub,fontSize:11 }}>{p.payload.name}</p>}
    </div>
  );
}

/** Expense card row */
function ExpRow({ exp, onEdit, onDelete, delay = 0, T }) {
  const c = getCat(exp.category);
  const [hov, setHov] = useState(false);
  return (
    <div style={{ background:T.card,borderRadius:16,padding:"14px 18px",boxShadow:hov?T.shad2:T.shad,border:`1px solid ${T.border}`,display:"flex",gap:14,alignItems:"center",transition:"box-shadow .2s,transform .2s",transform:hov?"translateY(-2px)":"",animation:`slideUp .28s ease ${delay}s both` }}
      onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}>
      <div style={{ width:44,height:44,borderRadius:14,background:`${c.color}18`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0 }}>{c.icon}</div>
      <div style={{ flex:1,minWidth:0 }}>
        <div style={{ fontWeight:700,fontSize:14,color:T.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{exp.title}</div>
        <div style={{ display:"flex",gap:8,marginTop:5,alignItems:"center",flexWrap:"wrap" }}>
          <span style={{ fontSize:10.5,fontWeight:700,padding:"2px 10px",borderRadius:20,background:`${c.color}18`,color:c.color }}>{exp.category}</span>
          <span style={{ fontSize:11,color:T.mute }}>{fmtDate(exp.date)}</span>
        </div>
        {exp.notes && <div style={{ fontSize:11,color:T.mute,marginTop:3,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>📝 {exp.notes}</div>}
      </div>
      <div style={{ textAlign:"right",flexShrink:0 }}>
        <div style={{ fontSize:15,fontWeight:800,color:T.red,fontFamily:"'JetBrains Mono',monospace" }}>−{fmt(exp.amount)}</div>
        <div style={{ display:"flex",gap:4,marginTop:8,justifyContent:"flex-end" }}>
          <button onClick={()=>onEdit(exp)} style={{ border:"none",background:T.card2,color:T.sub,borderRadius:8,padding:"4px 12px",fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"inherit",transition:"all .15s" }}
            onMouseEnter={e=>{e.target.style.background=T.accentL;e.target.style.color=T.accent}}
            onMouseLeave={e=>{e.target.style.background=T.card2;e.target.style.color=T.sub}}>✏️ Edit</button>
          <button onClick={()=>onDelete(exp.id)} style={{ border:"none",background:T.card2,color:T.sub,borderRadius:8,padding:"4px 10px",fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"inherit",transition:"all .15s" }}
            onMouseEnter={e=>{e.target.style.background=T.redL;e.target.style.color=T.red}}
            onMouseLeave={e=>{e.target.style.background=T.card2;e.target.style.color=T.sub}}>🗑️</button>
        </div>
      </div>
    </div>
  );
}

/** Insight metric card */
function InsightCard({ label, value, sub, icon, accent, highlight, T }) {
  return (
    <div style={{ background:highlight?`${accent}12`:T.card,border:`1px solid ${highlight?accent+"30":T.border}`,borderRadius:16,padding:"14px 16px",boxShadow:T.shad }}>
      <div style={{ display:"flex",alignItems:"center",gap:7,marginBottom:10 }}>
        <span style={{fontSize:14}}>{icon}</span>
        <span style={{ fontSize:9.5,fontWeight:700,color:T.mute,textTransform:"uppercase",letterSpacing:".07em" }}>{label}</span>
      </div>
      <div style={{ fontSize:16,fontWeight:800,color:highlight?accent:T.text,fontFamily:"'JetBrains Mono',monospace",lineHeight:1.1,marginBottom:4 }}>{value}</div>
      <div style={{ fontSize:10.5,color:T.sub }}>{sub}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// NAVIGATION
// ─────────────────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { id:"dashboard", icon:"📊", label:"Dashboard" },
  { id:"expenses",  icon:"📋", label:"Expenses"  },
  { id:"reports",   icon:"📈", label:"Reports"   },
  { id:"insights",  icon:"💡", label:"Insights"  },
];

function Sidebar({ tab, onTab, budget, thisMonth, onOpenBudget, onAdd, dark, onToggleDark, expenses, T }) {
  const over = budget > 0 && thisMonth > budget;
  return (
    <div style={{ width:230,background:T.nav,height:"100vh",position:"sticky",top:0,display:"flex",flexDirection:"column",flexShrink:0,borderRight:`1px solid ${T.border}` }}>
      {/* Subtle dot-grid texture */}
      <div style={{ position:"absolute",inset:0,opacity:.04,backgroundImage:"radial-gradient(circle,#fff 1px,transparent 1px)",backgroundSize:"20px 20px",pointerEvents:"none" }}/>
      <div style={{ padding:"20px 16px",flex:1,overflowY:"auto",position:"relative" }}>

        {/* Logo + dark toggle */}
        <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:26 }}>
          <div style={{ display:"flex",alignItems:"center",gap:10 }}>
            <div style={{ width:36,height:36,background:GRAD,borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18 }}>💰</div>
            <div>
              <div style={{ color:"#fff",fontWeight:800,fontSize:14,lineHeight:1.1 }}>ExpenseTracker</div>
              <div style={{ color:"#5A6480",fontSize:9.5,fontWeight:500 }}>Personal Finance</div>
            </div>
          </div>
          <button onClick={onToggleDark} title={dark?"Light mode":"Dark mode"} style={{ border:"1px solid #1E2438",background:"#141929",color:"#8890B0",borderRadius:8,padding:"5px 8px",fontSize:13,cursor:"pointer",fontFamily:"inherit",transition:"all .15s",flexShrink:0 }}
            onMouseEnter={e=>{e.currentTarget.style.background="#1E2438"}}
            onMouseLeave={e=>{e.currentTarget.style.background="#141929"}}>
            {dark?"☀️":"🌙"}
          </button>
        </div>

        {/* Nav */}
        <div style={{ display:"flex",flexDirection:"column",gap:2,marginBottom:20 }}>
          {NAV_ITEMS.map(n => {
            const active = tab === n.id;
            return (
              <button key={n.id} onClick={()=>onTab(n.id)} style={{ display:"flex",alignItems:"center",gap:11,padding:"9px 13px",borderRadius:10,border:"none",cursor:"pointer",fontFamily:"inherit",textAlign:"left",background:active?"#4361EE18":"transparent",color:active?"#818CF8":"#5A6480",fontWeight:active?700:500,fontSize:13,transition:"all .15s",outline:active?"1px solid #4361EE30":"none" }}
                onMouseEnter={e=>{if(!active){e.currentTarget.style.background=T.navHov;e.currentTarget.style.color="#8890B0"}}}
                onMouseLeave={e=>{if(!active){e.currentTarget.style.background="transparent";e.currentTarget.style.color="#5A6480"}}}>
                <span style={{fontSize:15}}>{n.icon}</span>{n.label}
              </button>
            );
          })}
        </div>

        <div style={{ height:1,background:"#1E2438",marginBottom:18 }}/>

        {/* Budget ring */}
        <div style={{ background:"#141929",borderRadius:16,padding:"16px" }}>
          <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14 }}>
            <span style={{ color:"#5A6480",fontSize:10.5,fontWeight:700,textTransform:"uppercase",letterSpacing:".06em" }}>Monthly Budget</span>
            <button onClick={onOpenBudget} style={{ background:"transparent",border:"none",color:"#818CF8",fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>{budget>0?"Edit":"Set"}</button>
          </div>
          <div style={{ display:"flex",alignItems:"center",gap:14 }}>
            <BudgetRing spent={thisMonth} budget={budget} T={T}/>
            <div style={{ flex:1,minWidth:0 }}>
              {budget > 0 ? (
                <>
                  <div style={{ fontSize:11,fontWeight:800,color:over?"#F87171":"#34D399",fontFamily:"'JetBrains Mono',monospace",marginBottom:2 }}>
                    {fmt(thisMonth)}
                  </div>
                  <div style={{ fontSize:10,color:"#5A6480",marginBottom:4 }}>of {fmt(budget)}</div>
                  {over
                    ? <div style={{ fontSize:9.5,color:"#F87171",fontWeight:600 }}>⚠️ Over by {fmt(thisMonth-budget)}</div>
                    : <div style={{ fontSize:9.5,color:"#5A6480" }}>{fmt(budget-thisMonth)} remaining</div>
                  }
                </>
              ) : (
                <div style={{ fontSize:11,color:"#5A6480",lineHeight:1.5 }}>Set a limit to track your monthly spending.</div>
              )}
            </div>
          </div>
        </div>

        <div style={{ height:1,background:"#1E2438",margin:"18px 0" }}/>

        {/* Export CSV */}
        <button onClick={()=>exportCSV(expenses)} style={{ display:"flex",alignItems:"center",gap:8,width:"100%",background:"#141929",color:"#5A6480",border:"1px solid #1E2438",borderRadius:10,padding:"9px 14px",fontWeight:600,fontSize:12,cursor:"pointer",fontFamily:"inherit",marginBottom:10,transition:"all .15s" }}
          onMouseEnter={e=>{e.currentTarget.style.borderColor="#2A3050";e.currentTarget.style.color="#8890B0"}}
          onMouseLeave={e=>{e.currentTarget.style.borderColor="#1E2438";e.currentTarget.style.color="#5A6480"}}>
          📥 Export CSV
        </button>

        {/* Add Expense */}
        <button onClick={onAdd} style={{ display:"flex",alignItems:"center",justifyContent:"center",gap:8,width:"100%",background:GRAD,color:"white",border:"none",borderRadius:12,padding:"11px",fontWeight:700,fontSize:13,cursor:"pointer",fontFamily:"inherit",boxShadow:"0 4px 18px rgba(67,97,238,.35)",transition:"opacity .15s" }}
          onMouseEnter={e=>e.currentTarget.style.opacity=".88"} onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
          <span style={{fontSize:18,lineHeight:1}}>+</span> Add Expense
        </button>
      </div>
    </div>
  );
}

function BottomNav({ tab, onTab, onAdd, T }) {
  return (
    <div style={{ position:"fixed",bottom:0,left:0,right:0,background:T.nav,borderTop:`1px solid ${T.border}`,zIndex:200,display:"flex",justifyContent:"space-around",alignItems:"center",padding:"6px 0 calc(6px + env(safe-area-inset-bottom,0px))" }}>
      {NAV_ITEMS.map(n => (
        <button key={n.id} onClick={()=>onTab(n.id)} style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:3,border:"none",background:"transparent",cursor:"pointer",padding:"7px 16px",color:tab===n.id?"#818CF8":"#4A5070",fontFamily:"inherit",transition:"color .15s" }}>
          <span style={{fontSize:20}}>{n.icon}</span>
          <span style={{fontSize:9,fontWeight:700}}>{n.label}</span>
        </button>
      ))}
      <button onClick={onAdd} style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:3,border:"none",background:"transparent",cursor:"pointer",padding:"4px 16px",fontFamily:"inherit" }}>
        <div style={{ width:40,height:40,background:GRAD,borderRadius:13,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,color:"white",boxShadow:"0 4px 14px rgba(67,97,238,.4)" }}>+</div>
        <span style={{fontSize:9,fontWeight:700,color:"#818CF8"}}>Add</span>
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DASHBOARD VIEW
// ─────────────────────────────────────────────────────────────────────────────
function Dashboard({ expenses, onEdit, onDelete, onAdd, onTabChange, T }) {
  const [chartMode, setChartMode] = useState("donut");

  const stats = useMemo(() => {
    const total = expenses.reduce((s, e) => s + e.amount, 0);
    const mk = new Date().toISOString().slice(0, 7);
    const thisMonth = expenses.filter(e => e.date.startsWith(mk)).reduce((s, e) => s + e.amount, 0);
    const months = [...new Set(expenses.map(e => e.date.slice(0, 7)))];
    const avg = months.length ? Math.round(total / months.length) : 0;
    const catMap = {};
    expenses.forEach(e => { catMap[e.category] = (catMap[e.category] || 0) + e.amount; });
    const catData = Object.entries(catMap).map(([name, value]) => ({ name, value, ...getCat(name) })).sort((a, b) => b.value - a.value);
    return { total, thisMonth, avg, count: expenses.length, catData };
  }, [expenses]);

  const monthly = useMemo(() => {
    const result = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i);
      const key = d.toISOString().slice(0, 7);
      const label = d.toLocaleDateString("en-US", { month: "short" });
      const amount = expenses.filter(e => e.date.startsWith(key)).reduce((s, e) => s + e.amount, 0);
      result.push({ month: label, amount });
    }
    return result;
  }, [expenses]);

  const recent = useMemo(() => [...expenses].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5), [expenses]);
  const mkTooltip = (p) => <CTooltip {...p} T={T}/>;

  return (
    <div style={{ animation:"fadeIn .28s ease" }}>
      {/* Stat cards */}
      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:20 }}>
        <StatCard label="Total Spent"   value={stats.total}     isAmt icon="💸" accent={T.red}    delay={0.04} T={T}/>
        <StatCard label="This Month"    value={stats.thisMonth} isAmt icon="📅" accent={T.green}  delay={0.08} T={T}/>
        <StatCard label="Monthly Avg"   value={stats.avg}       isAmt icon="📊" accent={T.accent} delay={0.12} T={T}/>
        <StatCard label="Total Entries" value={stats.count}          icon="🧾" accent="#A855F7"   delay={0.16} T={T}/>
      </div>

      {/* Monthly trend */}
      <div style={{ background:T.card,borderRadius:20,padding:"20px 20px 16px",boxShadow:T.shad,border:`1px solid ${T.border}`,marginBottom:16,animation:"slideUp .35s ease .2s both" }}>
        <div style={{ marginBottom:16 }}>
          <h3 style={{ margin:0,fontSize:15,fontWeight:700,color:T.text }}>Monthly Spending Trend</h3>
          <p style={{ margin:"3px 0 0",fontSize:11,color:T.mute }}>Last 6 months</p>
        </div>
        <div style={{ height:170 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthly} margin={{top:4,right:8,left:-16,bottom:0}}>
              <defs>
                <linearGradient id="aGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={T.accent} stopOpacity={0.22}/>
                  <stop offset="95%" stopColor={T.accent} stopOpacity={0.02}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false}/>
              <XAxis dataKey="month" tick={{fontSize:11,fill:T.mute}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:10,fill:T.mute}} axisLine={false} tickLine={false} tickFormatter={v=>v>=1000?`₨${(v/1000).toFixed(0)}k`:`₨${v}`}/>
              <Tooltip content={mkTooltip}/>
              <Area type="monotone" dataKey="amount" stroke={T.accent} strokeWidth={2.5} fill="url(#aGrad)"
                dot={{r:4,fill:T.accent,strokeWidth:2,stroke:T.card}}
                activeDot={{r:6,fill:T.accent,strokeWidth:2,stroke:T.card}}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category breakdown */}
      {expenses.length > 0 ? (
        <div style={{ background:T.card,borderRadius:20,padding:"20px 20px 16px",boxShadow:T.shad,border:`1px solid ${T.border}`,marginBottom:16,animation:"slideUp .35s ease .28s both" }}>
          <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16 }}>
            <div>
              <h3 style={{ margin:0,fontSize:15,fontWeight:700,color:T.text }}>Spending by Category</h3>
              <p style={{ margin:"3px 0 0",fontSize:11,color:T.mute }}>All-time breakdown</p>
            </div>
            <div style={{ display:"flex",gap:3,background:T.card2,borderRadius:10,padding:3 }}>
              {[["donut","🍩"],["bar","📊"]].map(([m,l])=>(
                <button key={m} onClick={()=>setChartMode(m)} style={{ border:"none",borderRadius:8,padding:"5px 12px",fontSize:11,fontWeight:700,fontFamily:"inherit",cursor:"pointer",transition:"all .18s",...(chartMode===m?{background:T.card,boxShadow:"0 1px 4px rgba(0,0,0,.1)",color:T.accent}:{background:"transparent",color:T.mute})}}>
                  {l} {m.charAt(0).toUpperCase()+m.slice(1)}
                </button>
              ))}
            </div>
          </div>
          {chartMode === "donut" ? (
            <>
              <div style={{height:190}}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={stats.catData} cx="50%" cy="50%" innerRadius={58} outerRadius={86} dataKey="value" strokeWidth={3} stroke={T.card}>
                      {stats.catData.map((e,i)=><Cell key={i} fill={e.color}/>)}
                    </Pie>
                    <Tooltip content={mkTooltip}/>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div style={{ display:"flex",flexDirection:"column",gap:9,marginTop:10 }}>
                {stats.catData.map(c => (
                  <div key={c.name} style={{ display:"flex",alignItems:"center",gap:10 }}>
                    <div style={{ width:8,height:8,borderRadius:2,background:c.color,flexShrink:0 }}/>
                    <span style={{ fontSize:11.5,color:T.sub,width:120,flexShrink:0 }}>{c.icon} {c.name}</span>
                    <div style={{ flex:1,height:4,background:T.card2,borderRadius:4,overflow:"hidden" }}>
                      <div style={{ height:"100%",borderRadius:4,background:c.color,width:`${(c.value/stats.total)*100}%`,transition:"width 1s ease" }}/>
                    </div>
                    <span style={{ fontSize:11,fontWeight:700,color:T.text,flexShrink:0,fontFamily:"'JetBrains Mono',monospace" }}>{fmt(c.value)}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div style={{height:Math.max(170,stats.catData.length*42)}}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.catData} layout="vertical" margin={{top:0,right:8,left:100,bottom:0}}>
                  <CartesianGrid strokeDasharray="3 3" stroke={T.border} horizontal={false}/>
                  <XAxis type="number" tick={{fontSize:10,fill:T.mute}} axisLine={false} tickLine={false} tickFormatter={v=>v>=1000?`₨${(v/1000).toFixed(0)}k`:`₨${v}`}/>
                  <YAxis type="category" dataKey="name" tick={{fontSize:11,fill:T.sub}} axisLine={false} tickLine={false} width={96}/>
                  <Tooltip content={mkTooltip}/>
                  <Bar dataKey="value" radius={[0,8,8,0]}>
                    {stats.catData.map((e,i)=><Cell key={i} fill={e.color}/>)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      ) : (
        <div style={{ background:T.card,borderRadius:20,padding:"50px 20px",textAlign:"center",border:`1px solid ${T.border}`,marginBottom:16 }}>
          <div style={{fontSize:46,marginBottom:12}}>💸</div>
          <p style={{ color:T.mute,margin:"0 0 18px",fontSize:14 }}>No expenses yet — start tracking!</p>
          <button onClick={onAdd} style={{ background:GRAD,color:"white",border:"none",borderRadius:12,padding:"11px 28px",fontWeight:700,fontSize:14,cursor:"pointer",fontFamily:"inherit",boxShadow:"0 4px 16px rgba(67,97,238,.35)" }}>
            + Add First Expense
          </button>
        </div>
      )}

      {/* Recent transactions */}
      <div style={{ background:T.card,borderRadius:20,padding:"20px",boxShadow:T.shad,border:`1px solid ${T.border}`,animation:"slideUp .35s ease .34s both" }}>
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16 }}>
          <h3 style={{ margin:0,fontSize:15,fontWeight:700,color:T.text }}>Recent Transactions</h3>
          <button onClick={()=>onTabChange("expenses")} style={{ border:"none",background:"none",color:T.accent,fontWeight:700,fontSize:12,cursor:"pointer",fontFamily:"inherit" }}>View All →</button>
        </div>
        {recent.length === 0
          ? <p style={{ textAlign:"center",color:T.mute,fontSize:13,margin:"16px 0" }}>No transactions yet.</p>
          : recent.map((exp, i) => {
            const c = getCat(exp.category);
            return (
              <div key={exp.id} style={{ display:"flex",alignItems:"center",gap:12,padding:"10px 0",borderBottom:i<recent.length-1?`1px solid ${T.border}`:"" }}>
                <div style={{ width:40,height:40,borderRadius:12,background:`${c.color}18`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:19,flexShrink:0 }}>{c.icon}</div>
                <div style={{ flex:1,minWidth:0 }}>
                  <div style={{ fontWeight:600,fontSize:13,color:T.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{exp.title}</div>
                  <div style={{ fontSize:11,color:T.mute,marginTop:2 }}>{fmtDate(exp.date)} · {exp.category}</div>
                </div>
                <div style={{ fontWeight:800,fontSize:14,color:T.red,flexShrink:0,fontFamily:"'JetBrains Mono',monospace" }}>−{fmt(exp.amount)}</div>
              </div>
            );
          })
        }
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// EXPENSES VIEW
// ─────────────────────────────────────────────────────────────────────────────
function ExpensesView({ expenses, onAdd, onEdit, onDelete, T }) {
  const [filt, setFilt] = useState({ q:"", cat:"All", from:"", to:"", sort:"date-desc" });
  const setF = (k, v) => setFilt(f => ({ ...f, [k]: v }));
  const hasF = filt.cat !== "All" || filt.q || filt.from || filt.to;

  const filtered = useMemo(() => {
    const q = filt.q.toLowerCase();
    return expenses
      .filter(e => {
        if (filt.cat !== "All" && e.category !== filt.cat) return false;
        if (q && !e.title.toLowerCase().includes(q) && !(e.notes || "").toLowerCase().includes(q)) return false;
        if (filt.from && e.date < filt.from) return false;
        if (filt.to   && e.date > filt.to)   return false;
        return true;
      })
      .sort((a, b) => {
        if (filt.sort === "date-desc")   return b.date.localeCompare(a.date);
        if (filt.sort === "date-asc")    return a.date.localeCompare(b.date);
        if (filt.sort === "amount-desc") return b.amount - a.amount;
        if (filt.sort === "amount-asc")  return a.amount - b.amount;
        return 0;
      });
  }, [expenses, filt]);

  const total = useMemo(() => filtered.reduce((s, e) => s + e.amount, 0), [filtered]);

  return (
    <div style={{ animation:"fadeIn .28s ease" }}>
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18 }}>
        <div>
          <h2 style={{ margin:0,fontSize:19,fontWeight:800,color:T.text }}>All Expenses</h2>
          <p style={{ margin:"3px 0 0",fontSize:12,color:T.mute }}>{expenses.length} total {expenses.length===1?"entry":"entries"}</p>
        </div>
        <button onClick={onAdd} style={{ background:GRAD,color:"white",border:"none",borderRadius:12,padding:"10px 20px",fontWeight:700,fontSize:13,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:6,boxShadow:"0 4px 16px rgba(67,97,238,.35)" }}>
          <span style={{fontSize:17,lineHeight:1}}>+</span> Add New
        </button>
      </div>

      {/* Filters panel */}
      <div style={{ background:T.card,borderRadius:18,padding:18,boxShadow:T.shad,border:`1px solid ${T.border}`,marginBottom:14 }}>
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12 }}>
          <Field label="Search" T={T}>
            <input className="xpt-inp" style={inpStyle(T)} placeholder="Title or notes…" value={filt.q} onChange={e=>setF("q",e.target.value)}/>
          </Field>
          <Field label="Category" T={T}>
            <select className="xpt-inp" style={{...inpStyle(T),cursor:"pointer"}} value={filt.cat} onChange={e=>setF("cat",e.target.value)}>
              <option value="All">All Categories</option>
              {CATS.map(c=><option key={c.name} value={c.name}>{c.icon} {c.name}</option>)}
            </select>
          </Field>
          <Field label="From Date" T={T}>
            <input type="date" className="xpt-inp" style={inpStyle(T)} value={filt.from} onChange={e=>setF("from",e.target.value)}/>
          </Field>
          <Field label="To Date" T={T}>
            <input type="date" className="xpt-inp" style={inpStyle(T)} value={filt.to} onChange={e=>setF("to",e.target.value)}/>
          </Field>
        </div>
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-end",flexWrap:"wrap",gap:10 }}>
          <Field label="Sort By" T={T}>
            <select className="xpt-inp" style={{...inpStyle(T),width:"auto",cursor:"pointer"}} value={filt.sort} onChange={e=>setF("sort",e.target.value)}>
              <option value="date-desc">Date: Newest First</option>
              <option value="date-asc">Date: Oldest First</option>
              <option value="amount-desc">Amount: High to Low</option>
              <option value="amount-asc">Amount: Low to High</option>
            </select>
          </Field>
          {hasF && (
            <button onClick={()=>setFilt({q:"",cat:"All",from:"",to:"",sort:"date-desc"})} style={{ border:"none",background:T.redL,color:T.red,borderRadius:8,padding:"8px 14px",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>
              ✕ Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Category chips */}
      <div style={{ display:"flex",gap:8,overflowX:"auto",paddingBottom:4,marginBottom:14 }}>
        {["All", ...CATS.map(c=>c.name)].map(name => {
          const c = name !== "All" ? getCat(name) : null;
          const active = filt.cat === name;
          return (
            <button key={name} onClick={()=>setF("cat",name)} style={{ border:`1.5px solid ${active?(c?.color||T.accent):T.border}`,borderRadius:20,padding:"5px 14px",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap",flexShrink:0,background:active?(c?.color||T.accent)+"18":T.card,color:active?(c?.color||T.accent):T.sub,transition:"all .15s" }}>
              {c ? `${c.icon} ` : ""}{name}
            </button>
          );
        })}
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div style={{ background:T.card,borderRadius:18,padding:"50px 20px",textAlign:"center",border:`1px solid ${T.border}` }}>
          <div style={{fontSize:44,marginBottom:10}}>{hasF?"🔍":"📭"}</div>
          <p style={{ color:T.mute,margin:"0 0 16px",fontSize:14 }}>{hasF?"No expenses match your filters.":"No expenses yet."}</p>
          {!hasF && <button onClick={onAdd} style={{ background:GRAD,color:"white",border:"none",borderRadius:12,padding:"10px 24px",fontWeight:700,fontSize:13,cursor:"pointer",fontFamily:"inherit",boxShadow:"0 4px 16px rgba(67,97,238,.3)" }}>+ Add First Expense</button>}
        </div>
      ) : (
        <>
          <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
            {filtered.map((exp, i) => (
              <ExpRow key={exp.id} exp={exp} onEdit={onEdit} onDelete={onDelete} delay={Math.min(i,8)*.04} T={T}/>
            ))}
          </div>
          <div style={{ marginTop:14,background:T.card,borderRadius:14,padding:"12px 18px",display:"flex",justifyContent:"space-between",alignItems:"center",border:`1px solid ${T.border}` }}>
            <span style={{fontSize:13,color:T.sub}}><b style={{color:T.text}}>{filtered.length}</b> of <b style={{color:T.text}}>{expenses.length}</b> expenses</span>
            <span style={{ fontSize:13,fontWeight:700,color:T.text,fontFamily:"'JetBrains Mono',monospace" }}>Total: <span style={{color:T.red}}>{fmt(total)}</span></span>
          </div>
        </>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// REPORTS VIEW
// ─────────────────────────────────────────────────────────────────────────────
function ReportsView({ expenses, T }) {
  const monthly = useMemo(() => {
    const result = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - i);
      const key = d.toISOString().slice(0, 7);
      const label = d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
      const total = expenses.filter(e => e.date.startsWith(key)).reduce((s, e) => s + e.amount, 0);
      result.push({ month: label, total, key });
    }
    return result;
  }, [expenses]);

  const top5 = useMemo(() => [...expenses].sort((a, b) => b.amount - a.amount).slice(0, 5), [expenses]);

  const catSummary = useMemo(() => {
    const map = {};
    expenses.forEach(e => {
      if (!map[e.category]) map[e.category] = { count: 0, value: 0, ...getCat(e.category) };
      map[e.category].count++;
      map[e.category].value += e.amount;
    });
    return Object.values(map).sort((a, b) => b.value - a.value);
  }, [expenses]);

  const mkTooltip = (p) => <CTooltip {...p} T={T}/>;

  return (
    <div style={{ animation:"fadeIn .28s ease" }}>
      <div style={{ marginBottom:20 }}>
        <h2 style={{ margin:0,fontSize:19,fontWeight:800,color:T.text }}>Reports</h2>
        <p style={{ margin:"4px 0 0",fontSize:12,color:T.mute }}>Detailed breakdown of your spending</p>
      </div>

      {/* 6-month bar chart */}
      <div style={{ background:T.card,borderRadius:20,padding:"20px 20px 14px",boxShadow:T.shad,border:`1px solid ${T.border}`,marginBottom:16,animation:"slideUp .35s ease .06s both" }}>
        <h3 style={{ margin:"0 0 4px",fontSize:15,fontWeight:700,color:T.text }}>6-Month Comparison</h3>
        <p style={{ margin:"0 0 16px",fontSize:11,color:T.mute }}>Monthly totals at a glance</p>
        <div style={{height:180}}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthly} margin={{top:4,right:8,left:-8,bottom:0}}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false}/>
              <XAxis dataKey="month" tick={{fontSize:11,fill:T.mute}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:10,fill:T.mute}} axisLine={false} tickLine={false} tickFormatter={v=>v>=1000?`₨${(v/1000).toFixed(0)}k`:`₨${v}`}/>
              <Tooltip content={mkTooltip}/>
              <Bar dataKey="total" radius={[8,8,0,0]} fill={T.accent} opacity={0.85}>
                {monthly.map((_, i) => <Cell key={i} fill={i===monthly.length-1?T.accent:`${T.accent}80`}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        {/* Month cards */}
        <div style={{ display:"flex",gap:8,marginTop:14,overflowX:"auto" }}>
          {monthly.map((m, i) => (
            <div key={m.key} style={{ flex:"0 0 auto",background:i===monthly.length-1?T.accentL:T.card2,borderRadius:12,padding:"10px 14px",border:`1px solid ${i===monthly.length-1?T.accent+"30":T.border}`,textAlign:"center",minWidth:80 }}>
              <div style={{ fontSize:10.5,fontWeight:700,color:i===monthly.length-1?T.accent:T.mute,marginBottom:5 }}>{m.month}</div>
              <div style={{ fontSize:12,fontWeight:800,color:T.text,fontFamily:"'JetBrains Mono',monospace" }}>
                {m.total >= 1000 ? `₨${(m.total/1000).toFixed(1)}k` : `₨${m.total}`}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top 5 expenses */}
      <div style={{ background:T.card,borderRadius:20,padding:"20px",boxShadow:T.shad,border:`1px solid ${T.border}`,marginBottom:16,animation:"slideUp .35s ease .14s both" }}>
        <h3 style={{ margin:"0 0 16px",fontSize:15,fontWeight:700,color:T.text }}>🏆 Top 5 Highest Expenses</h3>
        {top5.length === 0
          ? <p style={{textAlign:"center",color:T.mute,fontSize:13}}>No data yet.</p>
          : top5.map((exp, i) => {
            const c = getCat(exp.category);
            return (
              <div key={exp.id} style={{ display:"flex",alignItems:"center",gap:12,padding:"10px 0",borderBottom:i<top5.length-1?`1px solid ${T.border}`:"" }}>
                <div style={{ width:30,height:30,borderRadius:9,background:GRAD,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:800,color:"white",flexShrink:0 }}>#{i+1}</div>
                <div style={{ width:38,height:38,borderRadius:12,background:`${c.color}18`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:19,flexShrink:0 }}>{c.icon}</div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{ fontWeight:600,fontSize:13,color:T.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{exp.title}</div>
                  <div style={{fontSize:11,color:T.mute,marginTop:2}}>{fmtDate(exp.date)} · {exp.category}</div>
                </div>
                <div style={{ fontWeight:800,fontSize:14,color:T.red,flexShrink:0,fontFamily:"'JetBrains Mono',monospace" }}>{fmt(exp.amount)}</div>
              </div>
            );
          })
        }
      </div>

      {/* Category summary table */}
      <div style={{ background:T.card,borderRadius:20,padding:"20px",boxShadow:T.shad,border:`1px solid ${T.border}`,animation:"slideUp .35s ease .22s both" }}>
        <h3 style={{ margin:"0 0 16px",fontSize:15,fontWeight:700,color:T.text }}>Category Summary</h3>
        {catSummary.length === 0
          ? <p style={{textAlign:"center",color:T.mute,fontSize:13}}>No data yet.</p>
          : (
            <div style={{overflowX:"auto"}}>
              <table style={{ width:"100%",borderCollapse:"collapse",fontSize:13 }}>
                <thead>
                  <tr style={{background:T.card2}}>
                    {["Category","Entries","Avg","Total"].map((h,i)=>(
                      <th key={h} style={{ textAlign:i===0?"left":"right",padding:"10px 14px",fontWeight:700,color:T.sub,fontSize:10.5,textTransform:"uppercase",letterSpacing:".05em",borderRadius:i===0?"8px 0 0 8px":i===3?"0 8px 8px 0":0 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {catSummary.map((c, i) => (
                    <tr key={c.name} style={{borderBottom:i<catSummary.length-1?`1px solid ${T.border}`:""}}>
                      <td style={{padding:"11px 14px"}}>
                        <div style={{display:"flex",alignItems:"center",gap:8}}>
                          <div style={{width:8,height:8,borderRadius:2,background:c.color}}/>
                          <span style={{fontWeight:600,color:T.text}}>{c.icon} {c.name}</span>
                        </div>
                      </td>
                      <td style={{padding:"11px 14px",textAlign:"right",color:T.sub}}>{c.count}</td>
                      <td style={{padding:"11px 14px",textAlign:"right",color:T.sub,fontFamily:"'JetBrains Mono',monospace",fontSize:12}}>{fmt(Math.round(c.value/c.count))}</td>
                      <td style={{padding:"11px 14px",textAlign:"right",fontWeight:700,color:T.text,fontFamily:"'JetBrains Mono',monospace",fontSize:12}}>{fmt(c.value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// INSIGHTS VIEW  (bonus feature)
// ─────────────────────────────────────────────────────────────────────────────
function InsightsView({ expenses, budget, T }) {
  const now = new Date();
  const thisMonthKey = now.toISOString().slice(0, 7);
  const lastDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthKey = lastDate.toISOString().slice(0, 7);

  const thisMonthData = useMemo(() => expenses.filter(e => e.date.startsWith(thisMonthKey)), [expenses, thisMonthKey]);
  const lastMonthData = useMemo(() => expenses.filter(e => e.date.startsWith(lastMonthKey)), [expenses, lastMonthKey]);
  const thisTotal = useMemo(() => thisMonthData.reduce((s, e) => s + e.amount, 0), [thisMonthData]);
  const lastTotal = useMemo(() => lastMonthData.reduce((s, e) => s + e.amount, 0), [lastMonthData]);
  const change = lastTotal > 0 ? ((thisTotal - lastTotal) / lastTotal) * 100 : null;

  // Day-of-week breakdown
  const DOW = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const dowData = useMemo(() => {
    const data = Array(7).fill(0).map((_, i) => ({ day: DOW[i], amount: 0, count: 0 }));
    expenses.forEach(e => {
      const i = new Date(e.date + "T00:00:00").getDay();
      data[i].amount += e.amount; data[i].count++;
    });
    return data;
  }, [expenses]);

  // Category comparison this vs last month
  const catComp = useMemo(() => {
    const map = {};
    [...thisMonthData, ...lastMonthData].forEach(e => { if (!map[e.category]) map[e.category] = { name:e.category, this:0, last:0 }; });
    thisMonthData.forEach(e => { if (map[e.category]) map[e.category].this += e.amount; });
    lastMonthData.forEach(e => { if (map[e.category]) map[e.category].last += e.amount; });
    return Object.values(map).filter(d=>d.this>0||d.last>0).sort((a,b)=>b.this-a.this).slice(0,5).map(d=>({...d,...getCat(d.name),shortName:d.name.split(" ")[0]}));
  }, [thisMonthData, lastMonthData]);

  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const todayDay = now.getDate();
  const dailyAvg = todayDay > 0 ? thisTotal / todayDay : 0;
  const projected = Math.round(dailyAvg * daysInMonth);
  const spendingDays = new Set(thisMonthData.map(e => e.date)).size;

  const catTotals = {};
  thisMonthData.forEach(e => { catTotals[e.category] = (catTotals[e.category] || 0) + e.amount; });
  const topCatEntry = Object.entries(catTotals).sort((a, b) => b[1] - a[1])[0];
  const topCatName = topCatEntry?.[0];

  // Smart tips
  const tips = [];
  if (change !== null && change > 25) tips.push({ type:"warn",  text:`You've spent ${Math.round(change)}% more than last month. Check your ${topCatName || "top categories"} expenses.` });
  if (change !== null && change < -20) tips.push({ type:"good",  text:`Great discipline! You've reduced spending by ${Math.round(Math.abs(change))}% compared to last month.` });
  if (budget > 0) {
    const pct = thisTotal / budget;
    if (pct >= 1) tips.push({ type:"bad",  text:`Over budget by ${fmt(thisTotal - budget)} (${Math.round((pct-1)*100)}%). Reduce spending to stay on track.` });
    else if (projected > budget) tips.push({ type:"warn", text:`At current pace, projected spend is ${fmt(projected)} — ${fmt(projected - budget)} over budget.` });
    else tips.push({ type:"good", text:`On track! Projected: ${fmt(projected)} with ${fmt(budget - projected)} headroom.` });
  }
  if (spendingDays >= 20) tips.push({ type:"info", text:`You've made purchases on ${spendingDays} days this month. Batching purchases might help reduce impulse spending.` });
  if (topCatName) {
    const pctOfTotal = thisTotal > 0 ? Math.round((catTotals[topCatName]/thisTotal)*100) : 0;
    tips.push({ type:"info", text:`${topCatName} is your largest category this month at ${pctOfTotal}% of total spending.` });
  }

  const tipColors = { good:{bg:T.greenL,color:T.green,icon:"✅"}, warn:{bg:T.amberL,color:T.amber,icon:"⚠️"}, bad:{bg:T.redL,color:T.red,icon:"🔴"}, info:{bg:T.accentL,color:T.accent,icon:"💡"} };
  const mkTooltip = (p) => <CTooltip {...p} T={T}/>;

  return (
    <div style={{ animation:"fadeIn .28s ease" }}>
      <div style={{ marginBottom:20 }}>
        <h2 style={{ margin:0,fontSize:19,fontWeight:800,color:T.text }}>💡 Spending Insights</h2>
        <p style={{ margin:"4px 0 0",fontSize:12,color:T.mute }}>Smart analysis of your spending patterns</p>
      </div>

      {/* Month comparison row */}
      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12,marginBottom:16 }}>
        <InsightCard T={T} label={now.toLocaleDateString("en-US",{month:"long"})} value={fmt(thisTotal)} sub={`${thisMonthData.length} expenses`} icon="📅" accent={T.accent}/>
        <InsightCard T={T} label={lastDate.toLocaleDateString("en-US",{month:"long"})} value={fmt(lastTotal)} sub={`${lastMonthData.length} expenses`} icon="📆" accent={T.sub}/>
        <InsightCard T={T} label="vs Last Month" value={change!==null?`${change>=0?"+":""}${Math.round(change)}%`:"—"} sub={change!==null?(change>=0?"Spending up":"Spending down"):"No prior data"} icon={change!==null&&change>0?"📈":"📉"} accent={change!==null?(change>0?T.red:T.green):T.mute} highlight/>
      </div>

      {/* Pace + avg */}
      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:16 }}>
        <InsightCard T={T} label="Daily Average" value={fmt(Math.round(dailyAvg))} sub={`${spendingDays} days with purchases`} icon="📊" accent={T.accent}/>
        <InsightCard T={T} label="Month Projection" value={fmt(projected)} sub={`${daysInMonth-todayDay} days left`} icon="🔮" accent={projected>(budget||Infinity)?T.red:T.green} highlight={budget>0}/>
      </div>

      {/* Smart tips */}
      {tips.length > 0 && (
        <div style={{ background:T.card,borderRadius:18,padding:18,border:`1px solid ${T.border}`,marginBottom:16,boxShadow:T.shad }}>
          <h3 style={{ margin:"0 0 14px",fontSize:14,fontWeight:700,color:T.text }}>🤖 Smart Tips</h3>
          <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
            {tips.map((tip, i) => {
              const tc = tipColors[tip.type] || tipColors.info;
              return (
                <div key={i} style={{ background:tc.bg,borderRadius:12,padding:"12px 14px",display:"flex",gap:10,alignItems:"flex-start" }}>
                  <span style={{fontSize:15,flexShrink:0}}>{tc.icon}</span>
                  <p style={{ margin:0,fontSize:12.5,color:T.text,lineHeight:1.6 }}>{tip.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Day-of-week chart */}
      <div style={{ background:T.card,borderRadius:18,padding:"18px 18px 14px",border:`1px solid ${T.border}`,marginBottom:16,boxShadow:T.shad }}>
        <h3 style={{ margin:"0 0 3px",fontSize:14,fontWeight:700,color:T.text }}>📅 Spending by Day of Week</h3>
        <p style={{ margin:"0 0 14px",fontSize:11,color:T.mute }}>All-time total per day</p>
        <div style={{height:155}}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dowData} margin={{top:4,right:8,left:-16,bottom:0}}>
              <CartesianGrid strokeDasharray="3 3" stroke={T.border} vertical={false}/>
              <XAxis dataKey="day" tick={{fontSize:11,fill:T.mute}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:10,fill:T.mute}} axisLine={false} tickLine={false} tickFormatter={v=>v>=1000?`₨${(v/1000).toFixed(0)}k`:`₨${v}`}/>
              <Tooltip content={props => {
                if (!props.active||!props.payload?.length) return null;
                const d = props.payload[0].payload;
                return (
                  <div style={{ background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:"10px 14px",boxShadow:T.shad2 }}>
                    <p style={{ margin:"0 0 3px",fontWeight:700,color:T.text,fontSize:13 }}>{d.day}</p>
                    <p style={{ margin:0,color:T.accent,fontWeight:700,fontSize:12,fontFamily:"'JetBrains Mono',monospace" }}>{fmt(d.amount)}</p>
                    <p style={{ margin:"2px 0 0",color:T.mute,fontSize:11 }}>{d.count} transactions</p>
                  </div>
                );
              }}/>
              <Bar dataKey="amount" radius={[6,6,0,0]}>
                {dowData.map((d, i) => <Cell key={i} fill={T.accent} opacity={d.amount===Math.max(...dowData.map(x=>x.amount))?1:0.5}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category: this vs last month */}
      {catComp.length > 0 && (
        <div style={{ background:T.card,borderRadius:18,padding:"18px 18px 14px",border:`1px solid ${T.border}`,boxShadow:T.shad }}>
          <h3 style={{ margin:"0 0 3px",fontSize:14,fontWeight:700,color:T.text }}>📊 Category: This vs Last Month</h3>
          <p style={{ margin:"0 0 14px",fontSize:11,color:T.mute }}>Top 5 categories comparison</p>
          <div style={{height:Math.max(160,catComp.length*44)}}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={catComp} layout="vertical" margin={{top:0,right:8,left:90,bottom:0}}>
                <CartesianGrid strokeDasharray="3 3" stroke={T.border} horizontal={false}/>
                <XAxis type="number" tick={{fontSize:10,fill:T.mute}} axisLine={false} tickLine={false} tickFormatter={v=>v>=1000?`₨${(v/1000).toFixed(0)}k`:`₨${v}`}/>
                <YAxis type="category" dataKey="shortName" tick={{fontSize:11,fill:T.sub}} axisLine={false} tickLine={false} width={86}/>
                <Tooltip content={props => {
                  if (!props.active||!props.payload?.length) return null;
                  return (
                    <div style={{ background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:"10px 14px",boxShadow:T.shad2 }}>
                      {props.payload.map((p, i) => (
                        <p key={i} style={{ margin:"0 0 2px",fontWeight:700,fontSize:12,fontFamily:"'JetBrains Mono',monospace",color:p.fill }}>{p.name}: {fmt(p.value)}</p>
                      ))}
                    </div>
                  );
                }}/>
                <Bar dataKey="this" name="This Month" radius={[0,4,4,0]} fill={T.accent} opacity={0.9}/>
                <Bar dataKey="last" name="Last Month" radius={[0,4,4,0]} fill={T.mute} opacity={0.45}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display:"flex",gap:16,marginTop:10,justifyContent:"center" }}>
            <div style={{ display:"flex",alignItems:"center",gap:6 }}>
              <div style={{ width:10,height:10,borderRadius:2,background:T.accent }}/><span style={{fontSize:11,color:T.sub}}>This month</span>
            </div>
            <div style={{ display:"flex",alignItems:"center",gap:6 }}>
              <div style={{ width:10,height:10,borderRadius:2,background:T.mute,opacity:.45 }}/><span style={{fontSize:11,color:T.sub}}>Last month</span>
            </div>
          </div>
        </div>
      )}

      {expenses.length === 0 && (
        <div style={{ textAlign:"center",padding:"60px 20px" }}>
          <div style={{fontSize:48,marginBottom:12}}>📊</div>
          <p style={{color:T.mute,fontSize:14}}>Add expenses to see your spending insights!</p>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ADD / EDIT MODAL
// ─────────────────────────────────────────────────────────────────────────────
function ExpenseModal({ modal, onClose, onSubmit, T }) {
  const [form, setForm] = useState(BLANK);
  const [errs, setErrs] = useState({});

  useEffect(() => {
    if (!modal) return;
    if (modal.mode === "edit" && modal.expense) {
      const e = modal.expense;
      setForm({ title:e.title, amount:String(e.amount), category:e.category, date:e.date, notes:e.notes||"" });
    } else {
      setForm(BLANK);
    }
    setErrs({});
  }, [modal]);

  if (!modal) return null;
  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrs(e => ({ ...e, [k]: "" })); };

  const handleSubmit = () => {
    const e = validate(form);
    if (Object.keys(e).length) { setErrs(e); return; }
    onSubmit({
      id: modal.mode === "edit" ? modal.expense.id : uid(),
      title: form.title.trim(), amount: +form.amount,
      category: form.category, date: form.date, notes: form.notes.trim()
    }, modal.mode);
  };

  // Theme for the modal interior (always light for readability)
  const M = { ...T, card:"#ffffff", card2:"#F5F7FC", border:"#DDE3F0", text:"#1A1D2E", sub:"#505878", mute:"#9BA5C0" };

  return (
    <Modal open onClose={onClose}>
      <div style={{padding:"28px 28px 24px"}}>
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:22 }}>
          <div>
            <h2 style={{margin:0,fontSize:18,fontWeight:800,color:M.text}}>{modal.mode==="add"?"➕ New Expense":"✏️ Edit Expense"}</h2>
            <p style={{margin:"4px 0 0",fontSize:11.5,color:M.mute}}>Fill in the details below</p>
          </div>
          <button onClick={onClose} style={{ width:34,height:34,borderRadius:10,border:`1px solid ${M.border}`,background:"white",color:M.sub,cursor:"pointer",fontSize:17,display:"flex",alignItems:"center",justifyContent:"center" }}>✕</button>
        </div>

        <div style={{display:"flex",flexDirection:"column",gap:16}}>
          <Field label="Title" required T={M} error={errs.title}>
            <input className="xpt-inp" style={inpStyle(M,!!errs.title)} placeholder="e.g. Dinner with friends" value={form.title} onChange={e=>set("title",e.target.value)}/>
          </Field>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
            <Field label="Amount (PKR)" required T={M} error={errs.amount}>
              <input type="number" className="xpt-inp" style={inpStyle(M,!!errs.amount)} placeholder="2200" min="0.01" step="any" value={form.amount} onChange={e=>set("amount",e.target.value)}/>
            </Field>
            <Field label="Date" required T={M} error={errs.date}>
              <input type="date" className="xpt-inp" style={inpStyle(M,!!errs.date)} value={form.date} onChange={e=>set("date",e.target.value)}/>
            </Field>
          </div>
          <Field label="Category" required T={M}>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:7}}>
              {CATS.map(c => {
                const sel = form.category === c.name;
                return (
                  <button key={c.name} onClick={()=>set("category",c.name)} style={{ border:`2px solid ${sel?c.color:M.border}`,borderRadius:12,padding:"9px 4px",background:sel?`${c.color}14`:"#F5F7FC",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:3,fontFamily:"inherit",transition:"all .15s" }}>
                    <span style={{fontSize:18}}>{c.icon}</span>
                    <span style={{fontSize:9,fontWeight:700,color:sel?c.color:M.sub,textAlign:"center"}}>{c.name.split(" ")[0]}</span>
                  </button>
                );
              })}
            </div>
          </Field>
          <Field label="Notes (optional)" T={M}>
            <textarea className="xpt-inp" style={{...inpStyle(M),resize:"none",minHeight:70}} placeholder="Any additional details…" value={form.notes} onChange={e=>set("notes",e.target.value)}/>
          </Field>
        </div>

        <div style={{display:"flex",gap:10,marginTop:22}}>
          <button onClick={onClose} style={{ flex:1,border:`1.5px solid ${M.border}`,background:"white",color:M.sub,borderRadius:12,padding:"12px",fontWeight:700,fontSize:14,cursor:"pointer",fontFamily:"inherit" }}>Cancel</button>
          <button onClick={handleSubmit} style={{ flex:2,border:"none",background:GRAD,color:"white",borderRadius:12,padding:"12px",fontWeight:700,fontSize:14,cursor:"pointer",fontFamily:"inherit",boxShadow:"0 4px 16px rgba(67,97,238,.35)",transition:"opacity .15s" }}
            onMouseEnter={e=>e.target.style.opacity=".88"} onMouseLeave={e=>e.target.style.opacity="1"}>
            {modal.mode==="add"?"Add Expense":"Save Changes"}
          </button>
        </div>
      </div>
    </Modal>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DELETE CONFIRM MODAL
// ─────────────────────────────────────────────────────────────────────────────
function DeleteModal({ delId, onClose, onConfirm }) {
  return (
    <Modal open={!!delId} onClose={onClose} maxW={380}>
      <div style={{padding:"32px 28px",textAlign:"center"}}>
        <div style={{ width:60,height:60,borderRadius:20,background:"#FEE2E2",display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,margin:"0 auto 16px" }}>🗑️</div>
        <h2 style={{margin:"0 0 8px",fontSize:18,fontWeight:800,color:"#1A1D2E"}}>Delete Expense?</h2>
        <p style={{margin:"0 0 24px",fontSize:13,color:"#505878",lineHeight:1.6}}>This will permanently remove the expense. You'll have 5 seconds to undo after deletion.</p>
        <div style={{display:"flex",gap:10}}>
          <button onClick={onClose} style={{ flex:1,border:"1.5px solid #DDE3F0",background:"white",color:"#505878",borderRadius:12,padding:"12px",fontWeight:700,fontSize:14,cursor:"pointer",fontFamily:"inherit" }}>Cancel</button>
          <button onClick={onConfirm} style={{ flex:1,border:"none",background:GRADR,color:"white",borderRadius:12,padding:"12px",fontWeight:700,fontSize:14,cursor:"pointer",fontFamily:"inherit",boxShadow:"0 4px 14px rgba(239,68,68,.3)" }}>Yes, Delete</button>
        </div>
      </div>
    </Modal>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// BUDGET MODAL
// ─────────────────────────────────────────────────────────────────────────────
function BudgetModal({ open, budget, onClose, onSave }) {
  const [val, setVal] = useState(String(budget || ""));
  useEffect(() => { setVal(String(budget || "")); }, [budget, open]);
  const M = { card:"#fff",card2:"#F5F7FC",border:"#DDE3F0",text:"#1A1D2E",sub:"#505878",mute:"#9BA5C0",red:"#EF4444" };
  return (
    <Modal open={open} onClose={onClose} maxW={360}>
      <div style={{padding:"28px 26px 24px"}}>
        <h2 style={{margin:"0 0 6px",fontSize:18,fontWeight:800,color:M.text}}>💰 Set Monthly Budget</h2>
        <p style={{margin:"0 0 20px",fontSize:12,color:M.mute}}>Track how close you are to your spending limit each month.</p>
        <Field label="Monthly Budget (PKR)" T={M}>
          <input type="number" className="xpt-inp" style={inpStyle(M)} placeholder="e.g. 50000" min="1" value={val} onChange={e=>setVal(e.target.value)}/>
        </Field>
        <div style={{display:"flex",gap:10,marginTop:20}}>
          <button onClick={onClose} style={{ flex:1,border:`1.5px solid ${M.border}`,background:"white",color:M.sub,borderRadius:12,padding:"11px",fontWeight:700,fontSize:14,cursor:"pointer",fontFamily:"inherit" }}>Cancel</button>
          <button onClick={()=>{onSave(Math.max(0,+val||0));onClose();}} style={{ flex:2,border:"none",background:GRAD,color:"white",borderRadius:12,padding:"11px",fontWeight:700,fontSize:14,cursor:"pointer",fontFamily:"inherit",boxShadow:"0 4px 16px rgba(67,97,238,.3)" }}>Set Budget</button>
        </div>
      </div>
    </Modal>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ROOT APP
// ─────────────────────────────────────────────────────────────────────────────
export default function App() {
  const { expenses, setExpenses, budget, setBudget } = useStorage();
  const [dark, toggleDark] = useDarkMode();
  const T = MK(dark);

  const [tab, setTab]         = useState("dashboard");
  const [modal, setModal]     = useState(null);
  const [delId, setDelId]     = useState(null);
  const [toast, setToast]     = useState(null);
  const [budgetOpen, setBudgetOpen] = useState(false);
  const [pendingUndo, setPendingUndo] = useState(null); // { expense, timer }

  const width  = useWindowWidth();
  const mobile = width < 768;

  const flash = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), type === "undo" ? 5500 : 3000);
  };

  const thisMonth = useMemo(() => {
    const mk = new Date().toISOString().slice(0, 7);
    return expenses.filter(e => e.date.startsWith(mk)).reduce((s, e) => s + e.amount, 0);
  }, [expenses]);

  const openAdd  = () => setModal({ mode: "add" });
  const openEdit = (exp) => setModal({ mode: "edit", expense: exp });

  const handleSubmit = (data, mode) => {
    if (mode === "add") {
      setExpenses(p => [data, ...p]);
      flash("Expense added successfully!");
    } else {
      setExpenses(p => p.map(e => e.id === data.id ? data : e));
      flash("Changes saved!");
    }
    setModal(null);
  };

  const handleDelete = () => {
    const exp = expenses.find(e => e.id === delId);
    setExpenses(p => p.filter(e => e.id !== delId));
    setDelId(null);

    // Cancel any existing undo timer
    if (pendingUndo?.timer) clearTimeout(pendingUndo.timer);

    const timer = setTimeout(() => setPendingUndo(null), 5000);
    setPendingUndo({ expense: exp, timer });
    flash("Expense deleted.", "undo");
  };

  const handleUndo = () => {
    if (pendingUndo) {
      clearTimeout(pendingUndo.timer);
      setExpenses(p => [...p, pendingUndo.expense]);
      setPendingUndo(null);
      setToast(null);
      flash("Expense restored! ✅");
    }
  };

  return (
    <div style={{ minHeight:"100vh",background:T.bg,fontFamily:"'Outfit','DM Sans',system-ui,sans-serif",display:"flex",transition:"background .25s ease" }}>
      <GlobalStyles T={T}/>

      {/* Desktop Sidebar */}
      {!mobile && (
        <Sidebar
          tab={tab} onTab={setTab}
          budget={budget} thisMonth={thisMonth}
          onOpenBudget={() => setBudgetOpen(true)}
          onAdd={openAdd}
          dark={dark} onToggleDark={toggleDark}
          expenses={expenses}
          T={T}
        />
      )}

      {/* Main content */}
      <div style={{ flex:1,minWidth:0,overflowY:"auto",padding:mobile?"16px 16px 100px":"28px 32px 40px",maxWidth:"100%" }}>

        {/* Mobile top bar */}
        {mobile && (
          <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20 }}>
            <div style={{ display:"flex",alignItems:"center",gap:10 }}>
              <div style={{ width:36,height:36,background:GRAD,borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18 }}>💰</div>
              <div>
                <div style={{fontWeight:800,fontSize:15,color:T.text}}>ExpenseTracker</div>
                <div style={{fontSize:10,color:T.mute}}>Personal Finance</div>
              </div>
            </div>
            <div style={{display:"flex",gap:8}}>
              <button onClick={toggleDark} style={{ border:`1px solid ${T.border}`,background:T.card,color:T.sub,borderRadius:10,padding:"7px 10px",fontSize:14,cursor:"pointer",fontFamily:"inherit" }}>
                {dark?"☀️":"🌙"}
              </button>
              <button onClick={()=>setBudgetOpen(true)} style={{ border:`1px solid ${T.border}`,background:T.card,color:T.sub,borderRadius:10,padding:"7px 12px",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit" }}>
                💰 Budget
              </button>
            </div>
          </div>
        )}

        {tab === "dashboard" && <Dashboard expenses={expenses} onEdit={openEdit} onDelete={setDelId} onAdd={openAdd} onTabChange={setTab} T={T}/>}
        {tab === "expenses"  && <ExpensesView expenses={expenses} onAdd={openAdd} onEdit={openEdit} onDelete={setDelId} T={T}/>}
        {tab === "reports"   && <ReportsView expenses={expenses} T={T}/>}
        {tab === "insights"  && <InsightsView expenses={expenses} budget={budget} T={T}/>}
      </div>

      {/* Mobile bottom nav */}
      {mobile && <BottomNav tab={tab} onTab={setTab} onAdd={openAdd} T={T}/>}

      {/* Modals */}
      <ExpenseModal modal={modal}    onClose={()=>setModal(null)}     onSubmit={handleSubmit} T={T}/>
      <DeleteModal  delId={delId}    onClose={()=>setDelId(null)}     onConfirm={handleDelete}/>
      <BudgetModal  open={budgetOpen} budget={budget} onClose={()=>setBudgetOpen(false)} onSave={setBudget}/>

      {/* Toast (with undo support) */}
      <Toast t={toast} onUndo={toast?.type==="undo"?handleUndo:null}/>
    </div>
  );
}