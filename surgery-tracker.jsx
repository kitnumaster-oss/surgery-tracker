import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Calendar, User, Hash, Stethoscope, Activity, FileText, Users, Tag,
  Image as ImageIcon, Search, Plus, Edit2, Trash2, Download, Upload,
  Printer, BarChart3, List, LayoutDashboard, X, Save,
  FileSpreadsheet, Database, AlertCircle, CheckCircle2, Clock,
  Settings, ArrowLeft, Eye, FolderOpen, UserPlus, ChevronDown,
  Menu
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

// ─── Helpers ────────────────────────────────────────────────
const genId = (prefix='id') => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2,7)}`;
const todayStr = () => new Date().toISOString().split('T')[0];
const formatThaiDate = (s) => {
  if (!s) return '-';
  const d = new Date(s); if (isNaN(d)) return s;
  const m=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
  return `${d.getDate()} ${m[d.getMonth()]} ${d.getFullYear()+543}`;
};

// ─── Demo Data ───────────────────────────────────────────────
const DEMO_PATIENTS = [
  { id:'pt1', hn:'HN-001234', name:'นายสมชาย ใจดี', dob:'1965-03-12', gender:'male', phone:'081-234-5678', allergy:'ไม่มี' },
  { id:'pt2', hn:'HN-001235', name:'นางสาวนภา สว่างใจ', dob:'1978-07-22', gender:'female', phone:'089-876-5432', allergy:'Penicillin' },
  { id:'pt3', hn:'HN-001236', name:'นางมาลี รักดี', dob:'1955-11-05', gender:'female', phone:'062-111-2233', allergy:'ไม่มี' },
  { id:'pt4', hn:'HN-001237', name:'นายวิชัย ทองดี', dob:'1970-01-30', gender:'male', phone:'095-555-9999', allergy:'NSAIDs' },
  { id:'pt5', hn:'HN-001238', name:'นางสาวพิมพ์ใจ สุขสันต์', dob:'1990-09-14', gender:'female', phone:'088-444-7777', allergy:'ไม่มี' },
  { id:'pt6', hn:'HN-001239', name:'นายประสิทธิ์ เจริญสุข', dob:'1960-06-18', gender:'male', phone:'086-222-3344', allergy:'Latex' },
  { id:'pt7', hn:'HN-001240', name:'นางรัตนา พงษ์ดี', dob:'1948-12-01', gender:'female', phone:'091-777-8888', allergy:'ไม่มี' },
  { id:'pt8', hn:'HN-001241', name:'นายอนันต์ บุญมี', dob:'1982-04-25', gender:'male', phone:'083-666-1122', allergy:'ไม่มี' },
];

const DEMO_CASES = [
  { id:'case1', date:'2568-05-10', patientId:'pt1', patientName:'นายสมชาย ใจดี', hn:'HN-001234', doctor:'นพ.กิตติ วงศ์ไพบูลย์', procedure:'TKA', procedureDetail:'Total Knee Arthroplasty เข่าขวา\nใส่ Implant: Zimmer NexGen Size 4\nการผ่าตัดราบรื่น ไม่มีภาวะแทรกซ้อน', salesRep:'สมหญิง ขยันดี', bcPo:'BC-25680001', categories:['story'], images:[], createdAt:'2025-05-10T08:00:00Z' },
  { id:'case2', date:'2568-05-08', patientId:'pt2', patientName:'นางสาวนภา สว่างใจ', hn:'HN-001235', doctor:'พญ.อรุณี ลิ้มสกุล', procedure:'THR', procedureDetail:'Total Hip Replacement สะโพกซ้าย\nImplant: DePuy Pinnacle\nDirect Anterior Approach', salesRep:'วิชาญ มุ่งมาดี', bcPo:'BC-25680002', categories:['review'], images:[], createdAt:'2025-05-08T09:00:00Z' },
  { id:'case3', date:'2568-05-06', patientId:'pt3', patientName:'นางมาลี รักดี', hn:'HN-001236', doctor:'นพ.กิตติ วงศ์ไพบูลย์', procedure:'Spine Fusion L4-L5', procedureDetail:'Posterior Lumbar Interbody Fusion L4-L5\nPedicle Screw Fixation\nCage: PEEK 10x24mm', salesRep:'สมหญิง ขยันดี', bcPo:'BC-25680003', categories:['story','review'], images:[], createdAt:'2025-05-06T10:00:00Z' },
  { id:'case4', date:'2568-04-28', patientId:'pt4', patientName:'นายวิชัย ทองดี', hn:'HN-001237', doctor:'นพ.ชัยวัฒน์ ศิริโชติ', procedure:'ORIF', procedureDetail:'Open Reduction Internal Fixation\nกระดูกต้นขาหัก (Femur Shaft)\nIMN: Synthes Expert Femoral Nail', salesRep:'วิชาญ มุ่งมาดี', bcPo:'BC-25680004', categories:[], images:[], createdAt:'2025-04-28T07:00:00Z' },
  { id:'case5', date:'2568-04-20', patientId:'pt5', patientName:'นางสาวพิมพ์ใจ สุขสันต์', hn:'HN-001238', doctor:'พญ.อรุณี ลิ้มสกุล', procedure:'ACL Reconstruction', procedureDetail:'Arthroscopic ACL Reconstruction\nGraft: Hamstring Autograft\nFixation: Endobutton + Bioabsorbable screw', salesRep:'สมหญิง ขยันดี', bcPo:'BC-25680005', categories:['story'], images:[], createdAt:'2025-04-20T11:00:00Z' },
  { id:'case6', date:'2568-04-15', patientId:'pt6', patientName:'นายประสิทธิ์ เจริญสุข', hn:'HN-001239', doctor:'นพ.กิตติ วงศ์ไพบูลย์', procedure:'TKA', procedureDetail:'Total Knee Arthroplasty เข่าซ้าย\nImplant: Stryker Triathlon Size 5\nใส่ Cemented technique', salesRep:'วิชาญ มุ่งมาดี', bcPo:'BC-25680006', categories:[], images:[], createdAt:'2025-04-15T08:30:00Z' },
  { id:'case7', date:'2568-03-30', patientId:'pt7', patientName:'นางรัตนา พงษ์ดี', hn:'HN-001240', doctor:'นพ.ชัยวัฒน์ ศิริโชติ', procedure:'THR', procedureDetail:'Total Hip Replacement สะโพกขวา\nBipolar Hemiarthroplasty\nImplant: Zimmer Taperloc', salesRep:'สมหญิง ขยันดี', bcPo:'BC-25680007', categories:['review'], images:[], createdAt:'2025-03-30T09:00:00Z' },
  { id:'case8', date:'2568-03-22', patientId:'pt8', patientName:'นายอนันต์ บุญมี', hn:'HN-001241', doctor:'นพ.กิตติ วงศ์ไพบูลย์', procedure:'Arthroscopy Knee', procedureDetail:'Knee Arthroscopy + Meniscectomy\nPartial Medial Meniscectomy\nChondroplasty Patella', salesRep:'วิชาญ มุ่งมาดี', bcPo:'BC-25680008', categories:[], images:[], createdAt:'2025-03-22T10:00:00Z' },
];

const DEFAULT_CATS = [
  { id:'all', name:'ทั้งหมด', color:'#0f766e', isSystem:true },
  { id:'story', name:'Story', color:'#b45309' },
  { id:'review', name:'Review', color:'#7c3aed' },
];

// ─── Storage ─────────────────────────────────────────────────
const SK = { cases:'sx_cases_v2', cats:'sx_cats_v2', patients:'sx_patients_v2' };
const store = {
  async load(key, fallback) {
    try {
      const r = window.storage ? await window.storage.get(key) : { value: localStorage.getItem(key) };
      return r?.value ? JSON.parse(r.value) : fallback;
    } catch { return fallback; }
  },
  async save(key, data) {
    try {
      const val = JSON.stringify(data);
      if (window.storage) await window.storage.set(key, val);
      else localStorage.setItem(key, val);
      return true;
    } catch { return false; }
  },
};

// ─── Toast ───────────────────────────────────────────────────
function Toast({ msg, type, onClose }) {
  useEffect(() => { if (!msg) return; const t = setTimeout(onClose, 2500); return ()=>clearTimeout(t); }, [msg]);
  if (!msg) return null;
  const s = { success:'bg-emerald-50 border-emerald-200 text-emerald-800', error:'bg-rose-50 border-rose-200 text-rose-800', info:'bg-sky-50 border-sky-200 text-sky-800' };
  const Icon = type==='success'?CheckCircle2:type==='error'?AlertCircle:Clock;
  return <div className={`fixed top-5 right-5 z-50 flex items-center gap-3 px-5 py-3 rounded-xl border shadow-lg font-medium ${s[type]}`}><Icon size={18}/>{msg}</div>;
}

// ─── Sidebar ─────────────────────────────────────────────────
function Sidebar({ view, setView, cats, activeCat, setActiveCat, cases, patients, onAdd, isOpen, onClose }) {
  const count = (id) => id==='all'?cases.length:cases.filter(c=>(c.categories||[]).includes(id)).length;
  return (
    <aside className={`
      ${isOpen ? 'translate-x-0' : '-translate-x-full'} 
      lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-50 
      w-64 bg-white border-r border-stone-200 flex flex-col h-full shrink-0 
      transition-transform duration-300 ease-in-out shadow-xl lg:shadow-none
    `}>
      <button onClick={onClose} className="lg:hidden absolute top-4 right-4 text-stone-400 p-1"><X size={20}/></button>
      
      <div className="p-4 border-b border-stone-200">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-teal-700 flex items-center justify-center shrink-0">
            <Stethoscope size={19} className="text-white"/>
          </div>
          <div>
            <h1 className="font-semibold text-stone-800 text-sm leading-tight">บันทึกเคสผ่าตัด</h1>
            <p className="text-xs text-stone-400">Surgery Tracker</p>
          </div>
        </div>
      </div>

      <button onClick={onAdd} className="mx-3 mt-3 mb-1 flex items-center justify-center gap-2 bg-teal-700 hover:bg-teal-800 text-white py-2 px-4 rounded-lg text-sm font-medium transition-colors">
        <Plus size={16}/> เพิ่มเคสผ่าตัด
      </button>

      <nav className="px-2 py-2 space-y-0.5">
        <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider px-2 py-1.5">เมนู</p>
        <NavBtn icon={LayoutDashboard} label="แดชบอร์ด" active={view==='dashboard'} onClick={()=>{setView('dashboard'); onClose();}}/>
        <NavBtn icon={List} label="รายการเคส" active={view==='list'} onClick={()=>{setView('list'); onClose();}}/>
        <NavBtn icon={Users} label={`ข้อมูลผู้ป่วย (${patients.length})`} active={view==='patients'} onClick={()=>{setView('patients'); onClose();}}/>
        <NavBtn icon={BarChart3} label="สถิติ/กราฟ" active={view==='stats'} onClick={()=>setView('stats')}/>
        <NavBtn icon={Settings} label="ตั้งค่ากลุ่ม" active={view==='settings'} onClick={()=>setView('settings')}/>
      </nav>

      <div className="px-2 py-1 mt-1 border-t border-stone-100 flex-1 overflow-y-auto">
        <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider px-2 py-1.5">กลุ่มเคส</p>
        {cats.map(cat=>(
          <button key={cat.id} onClick={()=>{setActiveCat(cat.id);setView('list'); onClose();}}
            className={`w-full flex items-center justify-between px-2.5 py-2 rounded-md text-sm transition-colors ${activeCat===cat.id&&view==='list'?'bg-stone-100 text-stone-900 font-medium':'text-stone-600 hover:bg-stone-50'}`}>
            <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full shrink-0" style={{background:cat.color}}/>{cat.name}</span>
            <span className="text-xs text-stone-400 bg-stone-100 px-1.5 rounded">{count(cat.id)}</span>
          </button>
        ))}
      </div>
    </aside>
  );
}
function NavBtn({icon:Icon,label,active,onClick}){
  return <button onClick={onClick} className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm transition-colors ${active?'bg-teal-50 text-teal-800 font-medium':'text-stone-600 hover:bg-stone-50'}`}><Icon size={15}/>{label}</button>;
}

// ─── Patient Search Dropdown ──────────────────────────────────
function PatientSearchDropdown({ patients, onSelect, currentName, currentHn }) {
  const [q, setQ] = useState(currentName || '');
  const [open, setOpen] = useState(false);
  const ref = useRef();

  useEffect(()=>{ setQ(currentName||''); },[currentName]);

  const filtered = useMemo(()=>{
    if (!q.trim()) return patients.slice(0,8);
    const lower=q.toLowerCase();
    return patients.filter(p=>p.name.toLowerCase().includes(lower)||p.hn.toLowerCase().includes(lower)).slice(0,8);
  },[q,patients]);

  useEffect(()=>{
    const handler=(e)=>{ if(ref.current&&!ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown',handler);
    return ()=>document.removeEventListener('mousedown',handler);
  },[]);

  const handleSelect = (p) => {
    setQ(p.name);
    setOpen(false);
    onSelect(p);
  };

  return (
    <div ref={ref} className="relative">
      <div className="relative">
        <Search size={15} className="absolute left-3 top-2.5 text-stone-400 pointer-events-none"/>
        <input
          type="text" value={q}
          onChange={e=>{ setQ(e.target.value); setOpen(true); }}
          onFocus={()=>setOpen(true)}
          placeholder="ค้นหา ชื่อ-สกุล หรือ HN..."
          className="w-full pl-9 pr-9 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-200"
        />
        <ChevronDown size={14} className="absolute right-3 top-2.5 text-stone-400 pointer-events-none"/>
      </div>
      {open && (
        <div className="absolute z-30 w-full mt-1 bg-white border border-stone-200 rounded-xl shadow-xl overflow-hidden">
          <div className="max-h-64 overflow-y-auto">
            {filtered.length===0 && <div className="px-4 py-3 text-sm text-stone-400 text-center">ไม่พบผู้ป่วย</div>}
            {filtered.map(p=>(
              <button key={p.id} onClick={()=>handleSelect(p)}
                className="w-full px-4 py-2.5 text-left hover:bg-teal-50 flex items-center justify-between border-b border-stone-50 last:border-0">
                <div>
                  <div className="text-sm font-medium text-stone-800">{p.name}</div>
                  <div className="text-xs text-stone-400 font-mono">{p.hn}</div>
                </div>
                {p.allergy && p.allergy!=='ไม่มี' && (
                  <span className="text-xs px-2 py-0.5 bg-rose-50 text-rose-600 rounded-full">แพ้: {p.allergy}</span>
                )}
              </button>
            ))}
          </div>
          <div className="px-3 py-2 border-t border-stone-100 bg-stone-50">
            <p className="text-xs text-stone-400">ไม่พบผู้ป่วย? <button onClick={()=>{setOpen(false);}} className="text-teal-700 font-medium underline">เพิ่มผู้ป่วยใหม่</button> ในเมนู "ข้อมูลผู้ป่วย"</p>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Dashboard ───────────────────────────────────────────────
function Dashboard({ cases, cats, patients, onOpenCase, setView }) {
  const now = new Date();
  const stats = useMemo(()=>({
    total: cases.length,
    thisMonth: cases.filter(c=>{ const d=new Date(c.date); return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear(); }).length,
    doctors: new Set(cases.map(c=>c.doctor).filter(Boolean)).size,
    patients: patients.length,
  }),[cases,patients]);

  const recent = useMemo(()=>[...cases].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6),[cases]);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-stone-800">แดชบอร์ด</h2>
        <p className="text-stone-400 text-sm">ภาพรวมการบันทึกเคสผ่าตัด</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          {icon:Database, label:'เคสทั้งหมด', val:stats.total, bg:'bg-teal-50', txt:'text-teal-700'},
          {icon:Calendar, label:'เดือนนี้', val:stats.thisMonth, bg:'bg-amber-50', txt:'text-amber-700'},
          {icon:Stethoscope, label:'แพทย์ที่ดูแล', val:stats.doctors, bg:'bg-sky-50', txt:'text-sky-700'},
          {icon:User, label:'ผู้ป่วยในระบบ', val:stats.patients, bg:'bg-violet-50', txt:'text-violet-700'},
        ].map(({icon:Icon,label,val,bg,txt})=>(
          <div key={label} className="bg-white border border-stone-200 rounded-xl p-5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${bg}`}><Icon size={19} className={txt}/></div>
            <div className="text-3xl font-bold text-stone-800">{val}</div>
            <div className="text-sm text-stone-500 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
        {['story','review'].map(cid=>{
          const cat=cats.find(c=>c.id===cid);
          const cnt=cases.filter(c=>(c.categories||[]).includes(cid)).length;
          return (
            <button key={cid} onClick={()=>setView('list')}
              className="bg-white border border-stone-200 rounded-xl p-5 text-left hover:border-stone-300 transition-colors">
              <span className="w-3 h-3 rounded-full inline-block mr-2" style={{background:cat?.color}}/>
              <span className="font-medium text-stone-700">{cat?.name}</span>
              <div className="text-2xl font-bold mt-2" style={{color:cat?.color}}>{cnt}</div>
              <div className="text-xs text-stone-400 mt-0.5">เคส</div>
            </button>
          );
        })}
        <div className="bg-white border border-stone-200 rounded-xl p-5">
          <span className="text-sm font-medium text-stone-600">ไม่มีกลุ่ม</span>
          <div className="text-2xl font-bold mt-2 text-stone-600">{cases.filter(c=>!(c.categories||[]).some(x=>x!=='all')).length}</div>
          <div className="text-xs text-stone-400 mt-0.5">เคส</div>
        </div>
      </div>

      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-stone-100">
          <h3 className="font-semibold text-stone-800 text-sm">เคสล่าสุด</h3>
          <button onClick={()=>setView('list')} className="text-xs text-teal-700 font-medium hover:text-teal-900">ดูทั้งหมด →</button>
        </div>
        {recent.length===0?(
          <div className="py-14 text-center text-stone-400">
            <FolderOpen size={40} className="mx-auto mb-2 opacity-40"/><p className="text-sm">ยังไม่มีเคส</p>
          </div>
        ):(
          <div className="divide-y divide-stone-50">
            {recent.map(c=>(
              <button key={c.id} onClick={()=>onOpenCase(c.id)} className="w-full px-5 py-3 hover:bg-stone-50 text-left flex items-center gap-4 transition-colors">
                <div className="w-9 h-9 rounded-full bg-teal-50 flex items-center justify-center shrink-0">
                  <User size={16} className="text-teal-600"/>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-stone-800 text-sm truncate">{c.patientName}</span>
                    <span className="text-xs text-stone-400 font-mono shrink-0">{c.hn}</span>
                  </div>
                  <div className="text-xs text-stone-500 truncate">{c.procedure} • {c.doctor}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs font-medium text-stone-600">{formatThaiDate(c.date)}</div>
                  <div className="flex gap-1 mt-1 justify-end">
                    {(c.categories||[]).filter(x=>x!=='all').map(cid=>{
                      const cat=cats.find(x=>x.id===cid); if(!cat) return null;
                      return <span key={cid} className="text-xs px-1.5 py-0.5 rounded-full font-medium" style={{background:cat.color+'20',color:cat.color}}>{cat.name}</span>;
                    })}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Patient List ─────────────────────────────────────────────
function PatientList({ patients, setPatients, cases, showToast }) {
  const [q, setQ] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editPt, setEditPt] = useState(null);
  const [form, setForm] = useState({ name:'', hn:'', dob:'', gender:'male', phone:'', allergy:'ไม่มี' });

  const filtered = useMemo(()=>{
    if(!q) return patients;
    const l=q.toLowerCase();
    return patients.filter(p=>p.name.toLowerCase().includes(l)||p.hn.toLowerCase().includes(l)||(p.phone||'').includes(q));
  },[patients,q]);

  const caseCount = (ptId) => cases.filter(c=>c.patientId===ptId).length;

  const openAdd = () => { setEditPt(null); setForm({name:'',hn:'',dob:'',gender:'male',phone:'',allergy:'ไม่มี'}); setShowForm(true); };
  const openEdit = (p) => { setEditPt(p); setForm({...p}); setShowForm(true); };

  const handleSave = () => {
    if(!form.name||!form.hn){ showToast('กรุณากรอกชื่อและ HN','error'); return; }
    if(!editPt && patients.find(p=>p.hn===form.hn)){ showToast('HN นี้มีอยู่แล้ว','error'); return; }
    let updated;
    if(editPt){ updated=patients.map(p=>p.id===editPt.id?{...form,id:editPt.id}:p); showToast('แก้ไขข้อมูลผู้ป่วยแล้ว','success'); }
    else { updated=[{...form,id:genId('pt')},...patients]; showToast('เพิ่มผู้ป่วยใหม่แล้ว','success'); }
    setPatients(updated); setShowForm(false);
  };

  const handleDelete = (p) => {
    if(caseCount(p.id)>0){ showToast(`ไม่สามารถลบได้ มีเคสผูกอยู่ ${caseCount(p.id)} เคส`,'error'); return; }
    if(!window.confirm(`ลบข้อมูล "${p.name}" ?`)) return;
    setPatients(patients.filter(x=>x.id!==p.id));
    showToast('ลบผู้ป่วยแล้ว','success');
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-xl font-semibold text-stone-800">ข้อมูลผู้ป่วย</h2>
          <p className="text-stone-400 text-sm">{patients.length} รายชื่อในระบบ</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-teal-700 hover:bg-teal-800 text-white px-4 py-2 rounded-lg text-sm font-medium">
          <UserPlus size={16}/> เพิ่มผู้ป่วยใหม่
        </button>
      </div>

      <div className="relative mb-4">
        <Search size={16} className="absolute left-3.5 top-2.5 text-stone-400"/>
        <input type="text" value={q} onChange={e=>setQ(e.target.value)} placeholder="ค้นหาชื่อ, HN, หรือเบอร์โทร..."
          className="w-full pl-10 pr-4 py-2 border border-stone-200 rounded-xl text-sm focus:outline-none focus:border-teal-500"/>
      </div>

      <div className="bg-white border border-stone-200 rounded-xl overflow-x-auto">
        {filtered.length===0?(
          <div className="py-14 text-center text-stone-400"><User size={40} className="mx-auto mb-2 opacity-40"/><p className="text-sm">ไม่พบผู้ป่วย</p></div>
        ):(
          <table className="w-full">
            <thead className="bg-stone-50 border-b border-stone-200">
              <tr>{['ชื่อ-สกุล / HN','เพศ','วันเกิด','เบอร์โทร','แพ้ยา','เคส',''].map(h=>(
                <th key={h} className="text-left text-xs font-semibold text-stone-500 uppercase tracking-wider px-4 py-3">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-stone-50">
              {filtered.map(p=>(
                <tr key={p.id} className="hover:bg-stone-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-teal-50 flex items-center justify-center shrink-0">
                        <User size={14} className="text-teal-600"/>
                      </div>
                      <div>
                        <div className="font-medium text-stone-800 text-sm">{p.name}</div>
                        <div className="text-xs text-stone-400 font-mono">{p.hn}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-stone-600">{p.gender==='male'?'ชาย':'หญิง'}</td>
                  <td className="px-4 py-3 text-sm text-stone-600">{formatThaiDate(p.dob)}</td>
                  <td className="px-4 py-3 text-sm text-stone-600 font-mono">{p.phone||'-'}</td>
                  <td className="px-4 py-3">
                    {p.allergy&&p.allergy!=='ไม่มี'
                      ? <span className="text-xs px-2 py-0.5 bg-rose-50 text-rose-600 rounded-full font-medium">{p.allergy}</span>
                      : <span className="text-xs text-stone-400">ไม่มี</span>}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm font-semibold text-teal-700">{caseCount(p.id)}</span>
                    <span className="text-xs text-stone-400 ml-1">เคส</span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button onClick={()=>openEdit(p)} className="p-1.5 text-stone-400 hover:text-sky-700 hover:bg-sky-50 rounded"><Edit2 size={14}/></button>
                    <button onClick={()=>handleDelete(p)} className="p-1.5 text-stone-400 hover:text-rose-700 hover:bg-rose-50 rounded"><Trash2 size={14}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 z-40 flex items-center justify-center" style={{background:'rgba(0,0,0,0.3)'}}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4">
            <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100">
              <h3 className="font-semibold text-stone-800">{editPt?'แก้ไขข้อมูลผู้ป่วย':'เพิ่มผู้ป่วยใหม่'}</h3>
              <button onClick={()=>setShowForm(false)} className="p-1 text-stone-400 hover:text-stone-700 rounded"><X size={18}/></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-semibold text-stone-600 uppercase tracking-wider block mb-1.5">ชื่อ-สกุล *</label>
                <input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="นาย/นาง/นางสาว..."
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:border-teal-500"/>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-stone-600 uppercase tracking-wider block mb-1.5">HN *</label>
                  <input value={form.hn} onChange={e=>setForm({...form,hn:e.target.value})} placeholder="HN-XXXXXX" disabled={!!editPt}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm font-mono focus:outline-none focus:border-teal-500 disabled:bg-stone-100"/>
                </div>
                <div>
                  <label className="text-xs font-semibold text-stone-600 uppercase tracking-wider block mb-1.5">เพศ</label>
                  <select value={form.gender} onChange={e=>setForm({...form,gender:e.target.value})}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:border-teal-500">
                    <option value="male">ชาย</option><option value="female">หญิง</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-stone-600 uppercase tracking-wider block mb-1.5">วันเกิด</label>
                  <input type="date" value={form.dob} onChange={e=>setForm({...form,dob:e.target.value})}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:border-teal-500"/>
                </div>
                <div>
                  <label className="text-xs font-semibold text-stone-600 uppercase tracking-wider block mb-1.5">เบอร์โทร</label>
                  <input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="08X-XXX-XXXX"
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:border-teal-500"/>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-stone-600 uppercase tracking-wider block mb-1.5">ประวัติแพ้ยา</label>
                <input value={form.allergy} onChange={e=>setForm({...form,allergy:e.target.value})} placeholder="เช่น Penicillin หรือ ไม่มี"
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:border-teal-500"/>
              </div>
            </div>
            <div className="flex gap-2 px-6 py-4 border-t border-stone-100 justify-end">
              <button onClick={()=>setShowForm(false)} className="px-4 py-2 text-stone-600 hover:bg-stone-100 rounded-lg text-sm font-medium">ยกเลิก</button>
              <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-sm font-medium">
                <Save size={15}/> บันทึก
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Case List ────────────────────────────────────────────────
function CaseList({ cases, cats, activeCat, onOpenCase, onEdit, onDelete, onExportCSV }) {
  const [q,setQ]=useState('');
  const [fDoc,setFDoc]=useState('');
  const [fProc,setFProc]=useState('');
  const [dateFrom,setDateFrom]=useState('');
  const [dateTo,setDateTo]=useState('');

  const filtered = useMemo(()=>{
    let r=[...cases];
    if(activeCat!=='all') r=r.filter(c=>(c.categories||[]).includes(activeCat));
    if(q){ const lo=q.toLowerCase(); r=r.filter(c=>[c.patientName,c.hn,c.doctor,c.procedure,c.bcPo].some(f=>(f||'').toLowerCase().includes(lo))); }
    if(fDoc) r=r.filter(c=>c.doctor===fDoc);
    if(fProc) r=r.filter(c=>c.procedure===fProc);
    if(dateFrom) r=r.filter(c=>c.date>=dateFrom);
    if(dateTo) r=r.filter(c=>c.date<=dateTo);
    return r.sort((a,b)=>b.date.localeCompare(a.date));
  },[cases,activeCat,q,fDoc,fProc,dateFrom,dateTo]);

  const docs=useMemo(()=>[...new Set(cases.map(c=>c.doctor).filter(Boolean))].sort(),[cases]);
  const procs=useMemo(()=>[...new Set(cases.map(c=>c.procedure).filter(Boolean))].sort(),[cases]);
  const activeCatObj=cats.find(c=>c.id===activeCat);

  const sel=(cls,val)=><select value={val} onChange={e=>{if(cls==='doc')setFDoc(e.target.value);else setFProc(e.target.value);}} className="px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-teal-500">{cls==='doc'?<><option value="">แพทย์ทั้งหมด</option>{docs.map(d=><option key={d} value={d}>{d}</option>)}</>:<><option value="">หัตถการทั้งหมด</option>{procs.map(p=><option key={p} value={p}>{p}</option>)}</>}</select>;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-xl font-semibold text-stone-800 flex items-center gap-2">
            <span className="w-3 h-3 rounded-full shrink-0" style={{background:activeCatObj?.color}}/>
            {activeCatObj?.name||'เคสทั้งหมด'}
          </h2>
          <p className="text-stone-400 text-sm">{filtered.length} เคส</p>
        </div>
        <button onClick={()=>onExportCSV(filtered)} className="flex items-center gap-2 px-4 py-2 border border-stone-200 rounded-lg hover:bg-stone-50 text-stone-700 text-sm font-medium">
          <FileSpreadsheet size={15}/> Export Excel
        </button>
      </div>

      <div className="bg-white border border-stone-200 rounded-xl p-4 mb-4 flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-2.5 text-stone-400"/>
          <input type="text" value={q} onChange={e=>setQ(e.target.value)} placeholder="ค้นหา ชื่อ, HN, แพทย์, หัตถการ..."
            className="w-full pl-9 pr-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-teal-500"/>
        </div>
        {sel('doc',fDoc)} {sel('proc',fProc)}
        <input type="date" value={dateFrom} onChange={e=>setDateFrom(e.target.value)} className="px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-teal-500"/>
        <input type="date" value={dateTo} onChange={e=>setDateTo(e.target.value)} className="px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-teal-500"/>
        {(q||fDoc||fProc||dateFrom||dateTo)&&<button onClick={()=>{setQ('');setFDoc('');setFProc('');setDateFrom('');setDateTo('');}} className="text-xs text-stone-500 hover:text-stone-700 flex items-center gap-1 px-2"><X size={12}/>ล้าง</button>}
      </div>

      {filtered.length===0?(
        <div className="bg-white border border-stone-200 rounded-xl py-16 text-center text-stone-400">
          <FolderOpen size={44} className="mx-auto mb-2 opacity-40"/><p className="text-sm">ไม่พบเคส</p>
        </div>
      ):(
        <div className="bg-white border border-stone-200 rounded-xl overflow-x-auto">
          <table className="w-full">
            <thead className="bg-stone-50 border-b border-stone-200">
              <tr>{['วันที่','ชื่อ-สกุล / HN','แพทย์','หัตถการ','เซลล์ / BC-PO','กลุ่ม',''].map(h=>(
                <th key={h} className="text-left text-xs font-semibold text-stone-500 uppercase tracking-wider px-4 py-3">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-stone-50">
              {filtered.map(c=>(
                <tr key={c.id} className="hover:bg-stone-50">
                  <td className="px-4 py-3 text-sm text-stone-600 whitespace-nowrap">{formatThaiDate(c.date)}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-stone-800 text-sm">{c.patientName}</div>
                    <div className="text-xs text-stone-400 font-mono">HN: {c.hn}</div>
                  </td>
                  <td className="px-4 py-3 text-sm text-stone-700">{c.doctor}</td>
                  <td className="px-4 py-3 text-sm text-stone-700">
                    <div>{c.procedure}</div>
                    {(c.images||[]).length>0&&<div className="text-xs text-stone-400 mt-0.5 flex items-center gap-1"><ImageIcon size={10}/>{c.images.length} รูป</div>}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <div className="text-stone-700">{c.salesRep||'-'}</div>
                    <div className="text-xs text-stone-400 font-mono">{c.bcPo||'-'}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {(c.categories||[]).filter(x=>x!=='all').map(cid=>{ const cat=cats.find(x=>x.id===cid); if(!cat)return null; return <span key={cid} className="text-xs px-2 py-0.5 rounded-full font-medium" style={{background:cat.color+'20',color:cat.color}}>{cat.name}</span>; })}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button onClick={()=>onOpenCase(c.id)} className="p-1.5 text-stone-400 hover:text-teal-700 hover:bg-teal-50 rounded"><Eye size={14}/></button>
                    <button onClick={()=>onEdit(c.id)} className="p-1.5 text-stone-400 hover:text-sky-700 hover:bg-sky-50 rounded"><Edit2 size={14}/></button>
                    <button onClick={()=>onDelete(c.id)} className="p-1.5 text-stone-400 hover:text-rose-700 hover:bg-rose-50 rounded"><Trash2 size={14}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── Case Detail ─────────────────────────────────────────────
function CaseDetail({ c, cats, patient, onBack, onEdit, onPrint }) {
  if (!c) return null;
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-5">
        <button onClick={onBack} className="flex items-center gap-2 text-stone-500 hover:text-stone-800 text-sm"><ArrowLeft size={15}/> กลับ</button>
        <div className="flex gap-2">
          <button onClick={()=>onPrint(c)} className="flex items-center gap-2 px-4 py-2 border border-stone-200 rounded-lg hover:bg-stone-50 text-stone-700 text-sm font-medium"><Printer size={15}/> PDF</button>
          <button onClick={()=>onEdit(c.id)} className="flex items-center gap-2 px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-sm font-medium"><Edit2 size={15}/> แก้ไข</button>
        </div>
      </div>

      <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
        <div className="bg-gradient-to-br from-teal-700 to-teal-900 px-8 py-6 text-white">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-teal-200 text-xs mb-1">{formatThaiDate(c.date)}</p>
              <h2 className="text-2xl font-semibold">{c.patientName}</h2>
              <p className="text-teal-200 text-sm font-mono mt-1">HN: {c.hn}</p>
              {patient?.allergy && patient.allergy!=='ไม่มี' && (
                <span className="inline-block mt-2 text-xs px-2.5 py-1 bg-rose-500/30 text-rose-100 rounded-full">⚠️ แพ้: {patient.allergy}</span>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5 justify-end max-w-xs">
              {(c.categories||[]).filter(x=>x!=='all').map(cid=>{ const cat=cats.find(x=>x.id===cid); if(!cat) return null; return <span key={cid} className="text-xs px-2.5 py-1 rounded-full bg-white/20">{cat.name}</span>; })}
            </div>
          </div>
        </div>

        <div className="p-8 space-y-5">
          {patient && (
            <div className="bg-stone-50 border border-stone-100 rounded-xl px-5 py-4">
              <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-3">ข้อมูลผู้ป่วย</p>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div><span className="text-stone-500">เพศ:</span> <span className="font-medium text-stone-800">{patient.gender==='male'?'ชาย':'หญิง'}</span></div>
                <div><span className="text-stone-500">วันเกิด:</span> <span className="font-medium text-stone-800">{formatThaiDate(patient.dob)}</span></div>
                <div><span className="text-stone-500">โทร:</span> <span className="font-medium text-stone-800 font-mono">{patient.phone||'-'}</span></div>
              </div>
            </div>
          )}

          <DR icon={Stethoscope} label="แพทย์ผู้ผ่าตัด" value={c.doctor}/>
          <DR icon={Activity} label="หัตถการ" value={c.procedure}/>
          {c.procedureDetail && (
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-stone-600 mb-2"><FileText size={15}/> รายละเอียดหัตถการ</div>
              <div className="pl-6 text-stone-700 text-sm whitespace-pre-wrap bg-stone-50 rounded-xl p-4 border border-stone-100 leading-relaxed">{c.procedureDetail}</div>
            </div>
          )}
          <DR icon={Users} label="ดูแลโดย" value={c.salesRep}/>
          <DR icon={Hash} label="BC / PO" value={c.bcPo} mono/>

          {(c.images||[]).length>0&&(
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-stone-600 mb-3"><ImageIcon size={15}/> รูปภาพ ({c.images.length})</div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {c.images.map((img,i)=>(
                  <a key={i} href={img} target="_blank" rel="noopener noreferrer">
                    <img src={img} alt="" className="w-full h-36 object-cover rounded-xl border border-stone-200 hover:opacity-90"/>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
function DR({icon:Icon,label,value,mono}){
  return (
    <div className="flex gap-4 items-start">
      <div className="flex items-center gap-2 text-sm font-medium text-stone-500 w-28 sm:w-40 shrink-0 pt-0.5"><Icon size={14}/>{label}</div>
      <div className={`text-stone-800 text-sm ${mono?'font-mono':''}`}>{value||'-'}</div>
    </div>
  );
}

// ─── Case Form ────────────────────────────────────────────────
function CaseForm({ caseData, cats, allCases, patients, onSave, onCancel }) {
  const isEdit=!!caseData;
  const [form,setForm]=useState(caseData||{id:genId('case'),date:todayStr(),patientId:'',patientName:'',hn:'',doctor:'',procedure:'',procedureDetail:'',salesRep:'',bcPo:'',categories:[],images:[],createdAt:new Date().toISOString()});
  const fileRef=useRef();

  const up=(f,v)=>setForm(p=>({...p,[f]:v}));
  const docList=useMemo(()=>[...new Set(allCases.map(c=>c.doctor).filter(Boolean))],[allCases]);
  const procList=useMemo(()=>[...new Set(allCases.map(c=>c.procedure).filter(Boolean))],[allCases]);
  const salesList=useMemo(()=>[...new Set(allCases.map(c=>c.salesRep).filter(Boolean))],[allCases]);

  const toggleCat=(id)=>setForm(p=>{ const cur=p.categories||[]; return {...p,categories:cur.includes(id)?cur.filter(x=>x!==id):[...cur,id]}; });

  const selectPatient=(p)=>{ setForm(prev=>({...prev,patientId:p.id,patientName:p.name,hn:p.hn})); };

  const handleImg=(e)=>{
    Array.from(e.target.files).forEach(file=>{
      const reader=new FileReader();
      reader.onload=(ev)=>{
        const img=new Image();
        img.onload=()=>{
          const canvas=document.createElement('canvas');
          const max=1200; let {width:w,height:h}=img;
          if(w>max||h>max){const r=Math.min(max/w,max/h);w*=r;h*=r;}
          canvas.width=w;canvas.height=h;canvas.getContext('2d').drawImage(img,0,0,w,h);
          const b64=canvas.toDataURL('image/jpeg',0.75);
          setForm(p=>({...p,images:[...(p.images||[]),b64]}));
        };
        img.src=ev.target.result;
      };
      reader.readAsDataURL(file);
    });
    e.target.value='';
  };

  const handleSubmit=(e)=>{
    e.preventDefault();
    if(!form.patientName||!form.hn||!form.date){alert('กรุณากรอก วันที่, ชื่อ-สกุล, และ HN');return;}
    onSave({...form,updatedAt:new Date().toISOString()});
  };

  const selectedPatient = patients.find(p=>p.id===form.patientId);

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-5">
        <button onClick={onCancel} className="flex items-center gap-2 text-stone-500 hover:text-stone-800 text-sm"><ArrowLeft size={15}/> ยกเลิก</button>
        <h2 className="text-xl font-semibold text-stone-800">{isEdit?'แก้ไขเคส':'เพิ่มเคสใหม่'}</h2>
        <div className="w-16"/>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-stone-200 rounded-2xl p-6 space-y-5">

        {/* Patient Search */}
        <div>
          <label className="text-xs font-semibold text-stone-600 uppercase tracking-wider block mb-2 flex items-center gap-1.5">
            <User size={13}/> ค้นหาผู้ป่วย *
          </label>
          <PatientSearchDropdown patients={patients} onSelect={selectPatient} currentName={form.patientName} currentHn={form.hn}/>
          {selectedPatient && (
            <div className="mt-2 px-4 py-3 bg-teal-50 border border-teal-100 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-sm font-medium text-teal-800">{selectedPatient.name}</span>
                <span className="text-xs text-teal-500 ml-2 font-mono">{selectedPatient.hn}</span>
                {selectedPatient.allergy&&selectedPatient.allergy!=='ไม่มี'&&(
                  <span className="ml-2 text-xs text-rose-600 font-medium">⚠️ แพ้: {selectedPatient.allergy}</span>
                )}
              </div>
              <button type="button" onClick={()=>setForm(p=>({...p,patientId:'',patientName:'',hn:''}))} className="text-stone-400 hover:text-stone-600"><X size={14}/></button>
            </div>
          )}
          {!selectedPatient && form.patientName && (
            <div className="mt-2 px-4 py-2.5 bg-amber-50 border border-amber-100 rounded-xl">
              <p className="text-xs text-amber-700">กำลังใช้ชื่อที่พิมพ์ (ไม่พบในฐานข้อมูลผู้ป่วย) — ชื่อ: <strong>{form.patientName}</strong></p>
              <input type="text" value={form.hn} onChange={e=>up('hn',e.target.value)} placeholder="กรุณากรอก HN ด้วย" className="mt-1.5 w-full px-3 py-1.5 border border-amber-200 rounded-lg text-sm font-mono focus:outline-none focus:border-teal-500"/>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-semibold text-stone-600 uppercase tracking-wider block mb-1.5 flex items-center gap-1"><Calendar size={12}/> วันที่ผ่าตัด *</label>
            <input type="date" value={form.date} onChange={e=>up('date',e.target.value)} className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-teal-500" required/>
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-stone-600 uppercase tracking-wider block mb-1.5 flex items-center gap-1"><Stethoscope size={12}/> แพทย์</label>
            <input list="doc-list" value={form.doctor} onChange={e=>up('doctor',e.target.value)} placeholder="นพ./พญ. ..." className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-teal-500"/>
            <datalist id="doc-list">{docList.map(d=><option key={d} value={d}/>)}</datalist>
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-stone-600 uppercase tracking-wider block mb-1.5 flex items-center gap-1"><Activity size={12}/> หัตถการ</label>
          <input list="proc-list" value={form.procedure} onChange={e=>up('procedure',e.target.value)} placeholder="เช่น TKA, THR, Spine Fusion..." className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-teal-500"/>
          <datalist id="proc-list">{procList.map(p=><option key={p} value={p}/>)}</datalist>
        </div>

        <div>
          <label className="text-xs font-semibold text-stone-600 uppercase tracking-wider block mb-1.5 flex items-center gap-1"><FileText size={12}/> รายละเอียดหัตถการ</label>
          <textarea value={form.procedureDetail} onChange={e=>up('procedureDetail',e.target.value)} rows={4} placeholder="บันทึกรายละเอียด เครื่องมือที่ใช้ ขนาด Implant ขั้นตอน..." className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-teal-500 resize-none leading-relaxed"/>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-stone-600 uppercase tracking-wider block mb-1.5 flex items-center gap-1"><Users size={12}/> เซลล์ที่ดูแล</label>
            <input list="sales-list" value={form.salesRep} onChange={e=>up('salesRep',e.target.value)} placeholder="ชื่อผู้ดูแลเคส" className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-teal-500"/>
            <datalist id="sales-list">{salesList.map(s=><option key={s} value={s}/>)}</datalist>
          </div>
          <div>
            <label className="text-xs font-semibold text-stone-600 uppercase tracking-wider block mb-1.5 flex items-center gap-1"><Hash size={12}/> BC / PO</label>
            <input value={form.bcPo} onChange={e=>up('bcPo',e.target.value)} placeholder="เลขที่เอกสาร" className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm font-mono focus:outline-none focus:border-teal-500"/>
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-stone-600 uppercase tracking-wider block mb-2 flex items-center gap-1"><Tag size={12}/> กลุ่ม (เลือกได้หลายกลุ่ม)</label>
          <div className="flex flex-wrap gap-2">
            {cats.filter(c=>c.id!=='all').map(cat=>{
              const isOn=(form.categories||[]).includes(cat.id);
              return <button key={cat.id} type="button" onClick={()=>toggleCat(cat.id)} className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${isOn?'text-white border-transparent':'bg-white text-stone-600 border-stone-200 hover:border-stone-300'}`} style={isOn?{background:cat.color}:{}}>{cat.name}</button>;
            })}
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-stone-600 uppercase tracking-wider block mb-2 flex items-center gap-1"><ImageIcon size={12}/> รูปภาพ</label>
          <input ref={fileRef} type="file" accept="image/*" multiple onChange={handleImg} className="hidden"/>
          <button type="button" onClick={()=>fileRef.current?.click()} className="flex items-center gap-2 px-4 py-2 border-2 border-dashed border-stone-200 rounded-xl hover:bg-stone-50 text-stone-500 text-sm w-full justify-center hover:border-stone-300 transition-colors">
            <Upload size={15}/> คลิกเพื่อเลือกรูปภาพ
          </button>
          {(form.images||[]).length>0&&(
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mt-3">
              {form.images.map((img,i)=>(
                <div key={i} className="relative group">
                  <img src={img} alt="" className="w-full h-20 object-cover rounded-lg border border-stone-200"/>
                  <button type="button" onClick={()=>up('images',form.images.filter((_,j)=>j!==i))} className="absolute -top-1 -right-1 bg-rose-600 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity shadow"><X size={11}/></button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-stone-100">
          <button type="button" onClick={onCancel} className="px-4 py-2 text-stone-600 hover:bg-stone-100 rounded-lg text-sm font-medium">ยกเลิก</button>
          <button type="submit" className="flex items-center gap-2 px-5 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-sm font-medium">
            <Save size={15}/> {isEdit?'บันทึกการแก้ไข':'เพิ่มเคส'}
          </button>
        </div>
      </form>
    </div>
  );
}

// ─── Stats ────────────────────────────────────────────────────
function StatsView({ cases, cats }) {
  const monthly = useMemo(()=>{
    const map={};
    cases.forEach(c=>{ if(!c.date)return; const d=new Date(c.date); const k=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`; map[k]=(map[k]||0)+1; });
    return Object.entries(map).sort(([a],[b])=>a.localeCompare(b)).slice(-12).map(([k,v])=>({month:k.slice(5)+'/'+k.slice(2,4),count:v}));
  },[cases]);

  const byDoc=useMemo(()=>{
    const map={}; cases.forEach(c=>{if(c.doctor)map[c.doctor]=(map[c.doctor]||0)+1;});
    return Object.entries(map).sort(([,a],[,b])=>b-a).slice(0,8).map(([name,count])=>({name,count}));
  },[cases]);

  const byProc=useMemo(()=>{
    const map={}; cases.forEach(c=>{if(c.procedure)map[c.procedure]=(map[c.procedure]||0)+1;});
    return Object.entries(map).sort(([,a],[,b])=>b-a).slice(0,8).map(([name,count])=>({name,count}));
  },[cases]);

  const byCat=useMemo(()=>{
    return cats.filter(c=>c.id!=='all').map(cat=>({name:cat.name,value:cases.filter(c=>(c.categories||[]).includes(cat.id)).length,color:cat.color})).filter(d=>d.value>0);
  },[cases,cats]);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-5">
        <h2 className="text-xl font-semibold text-stone-800">สถิติ / กราฟ</h2>
        <p className="text-stone-400 text-sm">วิเคราะห์ข้อมูลเคสผ่าตัด</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="จำนวนเคสรายเดือน">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={monthly}><CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4"/>
              <XAxis dataKey="month" tick={{fontSize:11}}/><YAxis tick={{fontSize:11}}/>
              <Tooltip/><Line type="monotone" dataKey="count" stroke="#0f766e" strokeWidth={2.5} dot={{r:4}} name="เคส"/>
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="สัดส่วนตามกลุ่ม">
          {byCat.length>0?(
            <ResponsiveContainer width="100%" height={240}>
              <PieChart><Pie data={byCat} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={85} label={({name,value})=>`${name}: ${value}`}>
                {byCat.map((e,i)=><Cell key={i} fill={e.color}/>)}
              </Pie><Tooltip/></PieChart>
            </ResponsiveContainer>
          ):<div className="h-60 flex items-center justify-center text-stone-400 text-sm">ยังไม่มีข้อมูล</div>}
        </ChartCard>
        <ChartCard title="แพทย์ที่ดูแลเคสมากที่สุด">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={byDoc} layout="vertical"><CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4"/>
              <XAxis type="number" tick={{fontSize:11}}/><YAxis type="category" dataKey="name" tick={{fontSize:10}} width={130}/>
              <Tooltip/><Bar dataKey="count" fill="#0369a1" name="เคส" radius={[0,4,4,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="หัตถการที่พบบ่อย">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={byProc} layout="vertical"><CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4"/>
              <XAxis type="number" tick={{fontSize:11}}/><YAxis type="category" dataKey="name" tick={{fontSize:10}} width={130}/>
              <Tooltip/><Bar dataKey="count" fill="#b45309" name="เคส" radius={[0,4,4,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}
function ChartCard({title,children}){
  return (
    <div className="bg-white border border-stone-200 rounded-xl p-5">
      <h3 className="font-semibold text-stone-700 text-sm mb-4">{title}</h3>{children}
    </div>
  );
}

// ─── Settings ─────────────────────────────────────────────────
function SettingsView({ cats, setCats, cases, onImport, onExportBackup, showToast }) {
  const [name,setName]=useState('');
  const [color,setColor]=useState('#0369a1');
  const fileRef=useRef();
  const PALETTE=['#0f766e','#b45309','#7c3aed','#0369a1','#be123c','#65a30d','#c2410c','#475569','#9333ea'];

  const add=()=>{
    if(!name.trim())return;
    setCats([...cats,{id:genId('cat'),name:name.trim(),color}]);
    setName(''); showToast('เพิ่มกลุ่มใหม่แล้ว','success');
  };

  const del=(id)=>{
    const cat=cats.find(c=>c.id===id);
    if(cat?.isSystem){showToast('ไม่สามารถลบกลุ่มระบบได้','error');return;}
    if(!window.confirm(`ลบกลุ่ม "${cat?.name}" ?`))return;
    setCats(cats.filter(c=>c.id!==id)); showToast('ลบกลุ่มแล้ว','success');
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-5">
        <h2 className="text-xl font-semibold text-stone-800">ตั้งค่ากลุ่ม</h2>
        <p className="text-stone-400 text-sm">จัดการกลุ่มเคส และข้อมูลสำรอง</p>
      </div>

      <div className="bg-white border border-stone-200 rounded-xl p-6 mb-4">
        <h3 className="font-semibold text-stone-700 text-sm mb-4 flex items-center gap-2"><Tag size={15}/>กลุ่มเคสทั้งหมด</h3>
        <div className="space-y-2 mb-5">
          {cats.map(cat=>(
            <div key={cat.id} className="flex items-center gap-3 p-3 bg-stone-50 rounded-xl border border-stone-100">
              <input type="color" value={cat.color} onChange={e=>setCats(cats.map(c=>c.id===cat.id?{...c,color:e.target.value}:c))} className="w-8 h-8 rounded-lg cursor-pointer border-0 shrink-0"/>
              <input type="text" value={cat.name} onChange={e=>setCats(cats.map(c=>c.id===cat.id?{...c,name:e.target.value}:c))} disabled={cat.isSystem} className="flex-1 px-3 py-1.5 bg-white border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-teal-500 disabled:bg-stone-100 disabled:text-stone-400"/>
              <span className="text-xs text-stone-400">{cases.filter(c=>(c.categories||[]).includes(cat.id)).length} เคส</span>
              {cat.isSystem?<span className="text-xs text-stone-400 px-2 py-1 bg-stone-200 rounded-lg">ระบบ</span>:<button onClick={()=>del(cat.id)} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded"><Trash2 size={14}/></button>}
            </div>
          ))}
        </div>
        <div className="border-t border-stone-100 pt-4">
          <p className="text-xs font-semibold text-stone-500 mb-3">เพิ่มกลุ่มใหม่</p>
          <div className="flex gap-2">
            <input value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==='Enter'&&add()} placeholder="ชื่อกลุ่ม เช่น Complicated, VIP..." className="flex-1 px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:border-teal-500"/>
            <input type="color" value={color} onChange={e=>setColor(e.target.value)} className="w-11 h-10 rounded-lg border-0 cursor-pointer shrink-0"/>
            <button onClick={add} className="flex items-center gap-1.5 px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-sm font-medium"><Plus size={14}/>เพิ่ม</button>
          </div>
          <div className="flex gap-1.5 mt-2">{PALETTE.map(c=><button key={c} onClick={()=>setColor(c)} className="w-6 h-6 rounded-full border-2" style={{background:c,borderColor:c===color?'#0f766e':'transparent'}}/>)}</div>
        </div>
      </div>

      <div className="bg-white border border-stone-200 rounded-xl p-6">
        <h3 className="font-semibold text-stone-700 text-sm mb-3 flex items-center gap-2"><Database size={15}/>สำรอง / กู้คืนข้อมูล</h3>
        <p className="text-sm text-stone-500 mb-4">ข้อมูลทั้งหมด ({cases.length} เคส) — แนะนำให้ Backup เป็นระยะ</p>
        <div className="flex gap-3">
          <button onClick={onExportBackup} className="flex items-center gap-2 px-4 py-2 bg-stone-800 hover:bg-stone-900 text-white rounded-lg text-sm font-medium"><Download size={15}/>Backup (JSON)</button>
          <input ref={fileRef} type="file" accept=".json" onChange={e=>{ const f=e.target.files[0]; if(!f)return; const r=new FileReader(); r.onload=ev=>{ try{onImport(JSON.parse(ev.target.result));}catch{showToast('ไฟล์ไม่ถูกต้อง','error');} }; r.readAsText(f); e.target.value=''; }} className="hidden"/>
          <button onClick={()=>fileRef.current?.click()} className="flex items-center gap-2 px-4 py-2 border border-stone-200 hover:bg-stone-50 text-stone-700 rounded-lg text-sm font-medium"><Upload size={15}/>Restore</button>
        </div>
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────
export default function App() {
  const [view,setView]=useState('dashboard');
  const [cases,setCases]=useState([]);
  const [cats,setCats]=useState(DEFAULT_CATS);
  const [patients,setPatients]=useState([]);
  const [activeCat,setActiveCat]=useState('all');
  const [selId,setSelId]=useState(null);
  const [editId,setEditId]=useState(null);
  const [loading,setLoading]=useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast,setToast]=useState({msg:'',type:''});
  const showToast=(msg,type='info')=>setToast({msg,type});

  useEffect(()=>{
    (async()=>{
      const [c,ct,pt]=await Promise.all([
        store.load(SK.cases,null),
        store.load(SK.cats,DEFAULT_CATS),
        store.load(SK.patients,null),
      ]);
      setCases(c??DEMO_CASES);
      setCats(ct??DEFAULT_CATS);
      setPatients(pt??DEMO_PATIENTS);
      setLoading(false);
    })();
  },[]);

  useEffect(()=>{ if(!loading){ store.save(SK.cats,cats); } },[cats,loading]);

  const saveAll = async (newCases, newPatients) => {
    const cc = newCases??cases;
    const pp = newPatients??patients;
    await Promise.all([store.save(SK.cases,cc), store.save(SK.patients,pp)]);
  };

  const handleSaveCase = async (data) => {
    const exists=cases.find(c=>c.id===data.id);
    const nc=exists?cases.map(c=>c.id===data.id?data:c):[data,...cases];
    setCases(nc); await store.save(SK.cases,nc);
    showToast(exists?'แก้ไขเคสแล้ว':'เพิ่มเคสแล้ว','success');
    setEditId(null); setSelId(data.id); setView('detail');
  };

  const handleDelete = async (id) => {
    const c=cases.find(x=>x.id===id);
    if(!window.confirm(`ลบเคส "${c?.patientName}" ?`))return;
    const nc=cases.filter(x=>x.id!==id);
    setCases(nc); await store.save(SK.cases,nc);
    showToast('ลบเคสแล้ว','success');
    if(selId===id){setSelId(null);setView('list');}
  };

  const handleExportCSV = (rows) => {
    const h=['วันที่','ชื่อ-สกุล','HN','แพทย์','หัตถการ','รายละเอียด','เซลล์','BC/PO','กลุ่ม'];
    const r=rows.map(c=>[c.date,c.patientName,c.hn,c.doctor,c.procedure,(c.procedureDetail||'').replace(/\n/g,' '),c.salesRep,c.bcPo,(c.categories||[]).filter(x=>x!=='all').map(cid=>cats.find(ct=>ct.id===cid)?.name).join(', ')]);
    const csv=[h,...r].map(row=>row.map(cell=>`"${(cell||'').toString().replace(/"/g,'""')}"`).join(',')).join('\n');
    const blob=new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');a.href=url;a.download=`cases_${todayStr()}.csv`;a.click();URL.revokeObjectURL(url);
    showToast('Export สำเร็จ','success');
  };

  const handlePrint = (c) => {
    const catNames=(c.categories||[]).filter(x=>x!=='all').map(cid=>cats.find(ct=>ct.id===cid)?.name).filter(Boolean).join(', ');
    const pt=patients.find(p=>p.id===c.patientId);
    const html=`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>รายงาน - ${c.patientName}</title><style>body{font-family:'Sarabun','Tahoma',sans-serif;max-width:780px;margin:30px auto;padding:20px;color:#1c1917}h1{color:#0f766e;border-bottom:3px solid #0f766e;padding-bottom:10px}h2{color:#0f766e;font-size:15px;margin-top:20px;border-bottom:1px solid #e7e5e4;padding-bottom:4px}.box{background:#f5f5f4;padding:16px;border-radius:8px;margin-bottom:16px}.row{display:flex;padding:5px 0;border-bottom:1px dashed #d6d3d1}.row:last-child{border-bottom:0}.lbl{font-weight:600;width:150px;color:#57534e}.detail{background:#fafaf9;padding:12px;border-left:4px solid #0f766e;border-radius:4px;white-space:pre-wrap;font-size:14px}.tag{display:inline-block;padding:2px 8px;border-radius:12px;background:#ccfbf1;color:#0f766e;font-size:11px;margin-right:3px}.footer{margin-top:36px;padding-top:12px;border-top:1px solid #e7e5e4;font-size:11px;color:#78716c;text-align:center}@media print{body{margin:0}}</style></head><body>
    <h1>📋 รายงานเคสผ่าตัด</h1>
    <div class="box"><div class="row"><div class="lbl">วันที่ผ่าตัด</div><div>${formatThaiDate(c.date)}</div></div><div class="row"><div class="lbl">ชื่อ-สกุล</div><div><strong>${c.patientName}</strong></div></div><div class="row"><div class="lbl">HN</div><div>${c.hn}</div></div>${pt?`<div class="row"><div class="lbl">แพ้ยา</div><div>${pt.allergy||'-'}</div></div>`:''}<div class="row"><div class="lbl">แพทย์</div><div>${c.doctor||'-'}</div></div><div class="row"><div class="lbl">หัตถการ</div><div>${c.procedure||'-'}</div></div><div class="row"><div class="lbl">เซลล์</div><div>${c.salesRep||'-'}</div></div><div class="row"><div class="lbl">BC/PO</div><div>${c.bcPo||'-'}</div></div><div class="row"><div class="lbl">กลุ่ม</div><div>${catNames||'-'}</div></div></div>
    ${c.procedureDetail?`<h2>รายละเอียด</h2><div class="detail">${c.procedureDetail.replace(/</g,'&lt;')}</div>`:''}
    <div class="footer">พิมพ์เมื่อ ${formatThaiDate(todayStr())} • ระบบบันทึกเคสผ่าตัด</div>
    <script>window.onload=()=>setTimeout(()=>window.print(),300);</script></body></html>`;
    const w=window.open('','_blank');w.document.write(html);w.document.close();
  };

  const handleImport = async (data) => {
    if(!data.cases){showToast('ไฟล์ไม่ถูกต้อง','error');return;}
    if(!window.confirm(`Restore ${data.cases.length} เคส? (ข้อมูลปัจจุบันจะถูกทับ)`))return;
    setCases(data.cases); await store.save(SK.cases,data.cases);
    if(data.categories){setCats(data.categories); await store.save(SK.cats,data.categories);}
    if(data.patients){setPatients(data.patients); await store.save(SK.patients,data.patients);}
    showToast('Restore สำเร็จ','success'); setView('dashboard');
  };

  const handleExportBackup = () => {
    const data={version:2,exportedAt:new Date().toISOString(),cases,categories:cats,patients};
    const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`surgery_backup_${todayStr()}.json`;a.click();URL.revokeObjectURL(url);
    showToast('Backup สำเร็จ','success');
  };

  const handleSetPatients = async (p) => { setPatients(p); await store.save(SK.patients,p); };

  if(loading) return <div className="h-screen flex items-center justify-center bg-stone-50 text-stone-400 text-sm">กำลังโหลดข้อมูล...</div>;

  const selCase=selId?cases.find(c=>c.id===selId):null;
  const editCase=editId?cases.find(c=>c.id===editId):null;
  const selPatient=selCase?patients.find(p=>p.id===selCase.patientId):null;

  return (
    <div className="h-screen flex flex-col lg:flex-row bg-stone-50" style={{fontFamily:"'Sarabun','Noto Sans Thai',system-ui,sans-serif"}}>
      {/* Mobile Header */}
      <header className="lg:hidden flex items-center justify-between p-4 bg-white border-b border-stone-200">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-teal-700 flex items-center justify-center"><Stethoscope size={18} className="text-white"/></div>
          <span className="font-semibold text-stone-800">Surgery Tracker</span>
        </div>
        <button onClick={()=>setSidebarOpen(true)} className="p-2 text-stone-500 hover:bg-stone-50 rounded-lg"><Menu size={24}/></button>
      </header>

      {sidebarOpen && <div className="fixed inset-0 bg-stone-900/40 z-40 lg:hidden" onClick={()=>setSidebarOpen(false)}/>}
      
      <Sidebar view={view} setView={setView} cats={cats} activeCat={activeCat} setActiveCat={setActiveCat} cases={cases} patients={patients} onAdd={()=>{setEditId(null);setView('form'); setSidebarOpen(false);}} isOpen={sidebarOpen} onClose={()=>setSidebarOpen(false)}/>
      <main className="flex-1 overflow-y-auto">
        {view==='dashboard' && <Dashboard cases={cases} cats={cats} patients={patients} onOpenCase={id=>{setSelId(id);setView('detail');}} setView={setView}/>}
        {view==='list' && <CaseList cases={cases} cats={cats} activeCat={activeCat} onOpenCase={id=>{setSelId(id);setView('detail');}} onEdit={id=>{setEditId(id);setView('form');}} onDelete={handleDelete} onExportCSV={handleExportCSV}/>}
        {view==='patients' && <PatientList patients={patients} setPatients={handleSetPatients} cases={cases} showToast={showToast}/>}
        {view==='detail' && selCase && <CaseDetail c={selCase} cats={cats} patient={selPatient} onBack={()=>setView('list')} onEdit={id=>{setEditId(id);setView('form');}} onPrint={handlePrint}/>}
        {view==='form' && <CaseForm caseData={editCase} cats={cats} allCases={cases} patients={patients} onSave={handleSaveCase} onCancel={()=>{setEditId(null);setView(selId&&selCase?'detail':'list');}}/>}
        {view==='stats' && <StatsView cases={cases} cats={cats}/>}
        {view==='settings' && <SettingsView cats={cats} setCats={setCats} cases={cases} onImport={handleImport} onExportBackup={handleExportBackup} showToast={showToast}/>}
      </main>
      <Toast msg={toast.msg} type={toast.type} onClose={()=>setToast({msg:'',type:''})}/>
    </div>
  );
}
