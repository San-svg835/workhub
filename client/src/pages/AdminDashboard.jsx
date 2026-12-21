import { useEffect, useState } from 'react';
import { BarChart3, CalendarDays, LayoutDashboard, Trash2, Users, Download, Plus } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const colors=['#4f46e5','#7c3aed','#2563eb','#06b6d4','#f59e0b','#ec4899','#64748b','#10b981'];

export default function AdminDashboard(){
 const {logout}=useAuth(); const [stats,setStats]=useState(null); const [analytics,setAnalytics]=useState(null); const [registrations,setRegistrations]=useState([]); const [workshops,setWorkshops]=useState([]); const [search,setSearch]=useState(''); const [department,setDepartment]=useState(''); const [workshopFilter,setWorkshopFilter]=useState(''); const [tab,setTab]=useState('overview'); const [showForm,setShowForm]=useState(false);
 const load=async()=>{const [s,a,r,w]=await Promise.all([api.get('/admin/dashboard/stats'),api.get('/admin/dashboard/analytics'),api.get('/admin/registrations',{params:{search,department,workshop:workshopFilter}}),api.get('/workshops')]);setStats(s.data);setAnalytics(a.data);setRegistrations(r.data.registrations);setWorkshops(w.data.workshops)};
 useEffect(()=>{load().catch(e=>{if(e.response?.status===401)logout()})},[]);
 useEffect(()=>{api.get('/admin/registrations',{params:{search,department,workshop:workshopFilter}}).then(({data})=>setRegistrations(data.registrations)).catch(()=>{})},[search,department,workshopFilter]);
 const deleteRegistration=async id=>{if(!window.confirm('Delete this registration and restore its seat?'))return;await api.delete(`/admin/registrations/${id}`);load()};
 const exportCsv=()=>{const rows=[['Name','Email','Phone','Department','Workshop','Registration ID'],...registrations.map(r=>[r.fullName,r.email,r.phone,r.department,r.workshopId?.title,r.registrationId])];const csv=rows.map(row=>row.map(v=>`"${String(v||'').replaceAll('"','""')}"`).join(',')).join('\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));const a=document.createElement('a');a.href=url;a.download='registrations.csv';a.click();URL.revokeObjectURL(url)};
 const saveWorkshop=async e=>{e.preventDefault();const f=new FormData(e.currentTarget);const body=Object.fromEntries(f.entries());body.capacity=Number(body.capacity);body.fee=Number(body.fee);await api.post('/workshops',body);e.currentTarget.reset();setShowForm(false);load()};
 return <main className="admin-shell">
  <aside className="admin-sidebar"><div className="brand" style={{marginBottom:32}}><span className="brand-mark">WH</span>Admin</div>
   {[['overview','Overview',LayoutDashboard],['registrations','Registrations',Users],['workshops','Workshops',CalendarDays],['analytics','Analytics',BarChart3]].map(([key,label,Icon])=><button key={key} onClick={()=>setTab(key)} style={{width:'100%',display:'flex',gap:10,alignItems:'center',border:0,borderRadius:10,padding:'12px',marginBottom:6,background:tab===key?'rgba(255,255,255,.12)':'transparent',color:'#fff',cursor:'pointer'}}><Icon size={17}/>{label}</button>)}
  </aside>
  <section className="admin-main">
   {tab==='overview'||tab==='analytics'?<>
    <div className="section-heading"><div><h1 style={{margin:0}}>Dashboard overview</h1><p style={{color:'#7b8292'}}>Live data from WorkshopHub</p></div></div>
    <div className="admin-stat-grid">{stats&&[
      ['Total registrations',stats.totalRegistrations],['Total workshops',stats.totalWorkshops],['Participants',stats.totalParticipants],['Available seats',stats.availableSeats]
    ].map(([label,value])=><div className="card stat" key={label}><small style={{color:'#7b8292'}}>{label}</small><strong>{value}</strong></div>)}</div>
    {analytics&&<div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:18,marginTop:22}}>
     <div className="card" style={{padding:20}}><h3>Department-wise registrations</h3><ResponsiveContainer width="100%" height={260}><PieChart><Pie data={analytics.departments} dataKey="value" nameKey="name" innerRadius={55} outerRadius={95}>{analytics.departments.map((_,i)=><Cell key={i} fill={colors[i%colors.length]}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer></div>
     <div className="card" style={{padding:20}}><h3>Workshop popularity</h3><ResponsiveContainer width="100%" height={260}><BarChart data={analytics.popularity}><XAxis dataKey="name" tick={{fontSize:10}}/><YAxis/><Tooltip/><Bar dataKey="count" fill="#4f46e5" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div>
     <div className="card" style={{padding:20,gridColumn:'1/-1'}}><h3>Registration trends</h3><ResponsiveContainer width="100%" height={240}><LineChart data={analytics.trends}><XAxis dataKey="date"/><YAxis/><Tooltip/><Line type="monotone" dataKey="count" stroke="#7c3aed" strokeWidth={3}/></LineChart></ResponsiveContainer></div>
    </div>}
   </>:null}
   {tab==='registrations'?<>
    <div className="section-heading"><h1 style={{margin:0}}>Participants</h1><button className="btn btn-primary" onClick={exportCsv}><Download size={17}/>Export CSV</button></div>
    <div className="filters" style={{gridTemplateColumns:'1fr 180px 180px'}}><input className="field" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search name or email"/><select className="field" value={department} onChange={e=>setDepartment(e.target.value)}><option value="">All departments</option>{['CSE','ISE','AIML','ECE','EEE','Mechanical','Civil','Other'].map(v=><option key={v}>{v}</option>)}</select><select className="field" value={workshopFilter} onChange={e=>setWorkshopFilter(e.target.value)}><option value="">All workshops</option>{workshops.map(w=><option value={w._id} key={w._id}>{w.title}</option>)}</select></div>
    <div className="card table-wrap"><table><thead><tr><th>Participant</th><th>Workshop</th><th>Department</th><th>Phone</th><th>ID</th><th></th></tr></thead><tbody>{registrations.map(r=><tr key={r._id}><td><strong>{r.fullName}</strong><br/><small>{r.email}</small></td><td>{r.workshopId?.title}</td><td>{r.department}</td><td>{r.phone}</td><td>{r.registrationId}</td><td><button className="btn btn-secondary" style={{padding:8,color:'#dc2626'}} onClick={()=>deleteRegistration(r._id)}><Trash2 size={16}/></button></td></tr>)}</tbody></table></div>
   </>:null}
   {tab==='workshops'?<>
    <div className="section-heading"><h1 style={{margin:0}}>Workshop management</h1><button className="btn btn-primary" onClick={()=>setShowForm(v=>!v)}><Plus size={17}/>Add workshop</button></div>
    {showForm&&<form className="card form-section" onSubmit={saveWorkshop}><div className="form-grid">{[['title','Title','text'],['category','Category','text'],['instructor','Instructor','text'],['date','Date','date'],['duration','Duration','text'],['location','Location','text'],['capacity','Capacity','number'],['fee','Fee','number'],['mode','Mode','text'],['image','Image URL','url']].map(([name,label,type])=><label key={name}>{label}<input className="field" name={name} type={type} required={name!=='image'}/></label>)}</div><label style={{display:'block',marginTop:16}}>Description<textarea className="field" name="description" required/></label><button className="btn btn-primary" style={{marginTop:16}}>Create workshop</button></form>}
    <div className="card table-wrap"><table><thead><tr><th>Workshop</th><th>Date</th><th>Seats</th><th>Fee</th><th></th></tr></thead><tbody>{workshops.map(w=><tr key={w._id}><td><strong>{w.title}</strong><br/><small>{w.category}</small></td><td>{new Date(w.date).toLocaleDateString()}</td><td>{w.availableSeats}/{w.capacity}</td><td>₹{w.fee}</td><td><button className="btn btn-secondary" style={{padding:8,color:'#dc2626'}} onClick={async()=>{if(window.confirm('Delete this workshop?')){await api.delete(`/workshops/${w._id}`);load()}}}><Trash2 size={16}/></button></td></tr>)}</tbody></table></div>
   </>:null}
  </section>
 </main>;
}
