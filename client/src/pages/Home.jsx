import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, MapPin, Users, Zap } from 'lucide-react';
import api from '../services/api';

export default function Home() {
  const [workshops, setWorkshops] = useState([]);
  useEffect(() => { api.get('/workshops').then(({ data }) => setWorkshops(data.workshops.slice(0, 3))).catch(() => {}); }, []);
  return (
    <>
      <main>
        <section className="container hero">
          <div>
            <span className="tag"><Zap size={14}/> Live learning experiences</span>
            <h1>Learn. Connect. <span className="gradient-text">Build Your Future.</span></h1>
            <p style={{maxWidth:620,fontSize:'1.14rem',lineHeight:1.75,color:'#667085'}}>Expert-led workshops for curious minds and ambitious builders. Discover practical skills, meet peers and turn ideas into impact.</p>
            <div style={{display:'flex',gap:12,marginTop:28}}>
              <Link className="btn btn-primary" to="/workshops">Explore Workshops <ArrowRight size={18}/></Link>
              <Link className="btn btn-secondary" to="/register">Register Now</Link>
            </div>
          </div>
          <div className="hero-visual">
            <img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f" alt="Workshop participants"/>
            <div className="floating-card"><strong>Next workshop</strong><div style={{marginTop:8,color:'#6b7280',fontSize:.88}}>Build what matters</div><div style={{display:'flex',alignItems:'center',gap:6,marginTop:12,fontWeight:700}}><Users size={16}/> 640+ learners</div></div>
          </div>
        </section>
        <section className="container stats">
          {[['40+','Workshops'],['12K+','Learners'],['80+','Industry Experts'],['92%','Satisfaction']].map(([n,l]) => <div className="card stat" key={l}><strong>{n}</strong><span style={{color:'#72798a'}}>{l}</span></div>)}
        </section>
        <section className="section" style={{background:'#fff'}}>
          <div className="container">
            <div className="section-heading"><div><span className="tag">Upcoming</span><h2 style={{fontSize:'2.2rem',margin:'10px 0 0'}}>Featured workshops</h2></div><Link to="/workshops" style={{color:'#4f46e5',fontWeight:800}}>View all <ArrowRight size={16}/></Link></div>
            <div className="grid">{workshops.map(w => <Link className="card workshop-card" key={w._id} to={`/register/${w._id}`}>
              <img src={w.image} alt={w.title}/><div className="workshop-body"><span className="tag">{w.category}</span><h3 style={{fontSize:'1.22rem',margin:'12px 0'}}>{w.title}</h3><div className="meta"><span><Calendar size={14}/> {new Date(w.date).toLocaleDateString()}</span><span><MapPin size={14}/> {w.mode}</span></div></div>
            </Link>)}</div>
          </div>
        </section>
        <section className="container section"><div className="card" style={{padding:'55px',display:'grid',gridTemplateColumns:'1fr 1fr',gap:50,alignItems:'center'}}><div><span className="tag">About WorkshopHub</span><h2 style={{fontSize:'2.4rem',margin:'14px 0'}}>Learning that moves you forward.</h2></div><p style={{lineHeight:1.8,color:'#667085'}}>We bring together expert instructors, hands-on curricula and a global community so every session creates meaningful career progress.</p></div></section>
      </main>
      <footer style={{borderTop:'1px solid #edf0f7',padding:'28px 0',color:'#7a8192'}}><div className="container" style={{display:'flex',justifyContent:'space-between'}}><strong>WorkshopHub</strong><span>© 2026 WorkshopHub</span></div></footer>
    </>
  );
}
