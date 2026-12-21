import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock3, MapPin, Search, Users } from 'lucide-react';
import api from '../services/api';

export default function Workshops() {
  const [workshops,setWorkshops]=useState([]); const [search,setSearch]=useState(''); const [category,setCategory]=useState('All'); const [sort,setSort]=useState('date'); const [loading,setLoading]=useState(true);
  useEffect(()=>{setLoading(true);api.get('/workshops',{params:{search,category,sort}}).then(({data})=>setWorkshops(data.workshops)).catch(()=>setWorkshops([])).finally(()=>setLoading(false));},[search,category,sort]);
  const categories=['All',...new Set(workshops.length ? workshops.map(w=>w.category) : [])];
  return <main className="container section">
    <div className="section-heading"><div><span className="tag">Explore</span><h1 style={{fontSize:'2.7rem',margin:'10px 0'}}>Find your next workshop</h1></div></div>
    <div className="filters">
      <div style={{position:'relative'}}><Search size={18} style={{position:'absolute',left:14,top:14,color:'#8a91a1'}}/><input className="field" style={{paddingLeft:42}} value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search workshops..."/></div>
      <select className="field" value={category} onChange={e=>setCategory(e.target.value)}>{['All','Development','AI & ML','Cloud','Design','Security','Data'].map(c=><option key={c}>{c}</option>)}</select>
      <select className="field" value={sort} onChange={e=>setSort(e.target.value)}><option value="date">Soonest</option><option value="title">Name</option><option value="fee">Lowest fee</option></select>
    </div>
    {loading?<p>Loading workshops...</p>:<div className="grid">{workshops.map(w=><article className="card workshop-card" key={w._id}>
      <img src={w.image} alt={w.title}/><div className="workshop-body"><span className="tag">{w.category}</span><h2 style={{fontSize:'1.25rem',margin:'12px 0 6px'}}>{w.title}</h2><p style={{color:'#747b8b',fontSize:.92,minHeight:44}}>{w.description}</p>
      <div className="meta" style={{margin:'14px 0'}}><span><Calendar size={14}/> {new Date(w.date).toLocaleDateString()}</span><span><Clock3 size={14}/> {w.duration}</span><span><MapPin size={14}/> {w.mode}</span><span><Users size={14}/> {w.availableSeats} seats</span></div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><strong>₹{w.fee}</strong><Link className="btn btn-primary" style={{padding:'10px 14px'}} to={`/register/${w._id}`}>Register</Link></div></div>
    </article>)}</div>}
  </main>;
}
