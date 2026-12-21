import { useEffect,useState } from 'react';
import { useParams } from 'react-router-dom';
import { Check, Download, Printer } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import api from '../services/api';

export default function Confirmation(){
 const {id}=useParams(); const [registration,setRegistration]=useState(null); const [error,setError]=useState('');
 useEffect(()=>{api.get(`/registrations/${id}`).then(({data})=>setRegistration(data.registration)).catch(e=>setError(e.response?.data?.message||'Unable to load confirmation'))},[id]);
 if(error)return <main className="container section"><div className="card" style={{padding:30,textAlign:'center',color:'#b91c1c'}}>{error}</div></main>;
 if(!registration)return <main className="container section">Loading confirmation...</main>;
 const w=registration.workshopId;
 return <main className="container section"><div className="card" style={{maxWidth:760,margin:'auto',overflow:'hidden'}}>
  <div style={{background:'linear-gradient(135deg,#4f46e5,#7c3aed)',color:'#fff',textAlign:'center',padding:'38px'}}><div style={{width:64,height:64,borderRadius:'50%',background:'#fff',color:'#4f46e5',display:'grid',placeItems:'center',margin:'auto'}}><Check size={36}/></div><h1>You're registered!</h1><p>Your seat is confirmed for {w.title}</p></div>
  <div style={{display:'grid',gridTemplateColumns:'1fr 180px',gap:30,padding:34}}>
   <div><span className="tag">Registration ID</span><h2 style={{margin:'10px 0'}}>{registration.registrationId}</h2>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,color:'#667085'}}><div><small>Participant</small><strong style={{display:'block',color:'#172033'}}>{registration.fullName}</strong></div><div><small>Email</small><strong style={{display:'block',color:'#172033'}}>{registration.email}</strong></div><div><small>Workshop</small><strong style={{display:'block',color:'#172033'}}>{w.title}</strong></div><div><small>Date</small><strong style={{display:'block',color:'#172033'}}>{new Date(w.date).toLocaleDateString()}</strong></div><div><small>Mode</small><strong style={{display:'block',color:'#172033'}}>{registration.preferredMode}</strong></div><div><small>Registered</small><strong style={{display:'block',color:'#172033'}}>{new Date(registration.createdAt).toLocaleDateString()}</strong></div></div>
   </div><div style={{textAlign:'center'}}><QRCodeSVG value={registration.registrationId} size={155}/><small>Scan pass</small></div>
  </div><div style={{borderTop:'1px solid #edf0f7',padding:'18px 34px',display:'flex',justifyContent:'flex-end',gap:10}}><button className="btn btn-secondary" onClick={()=>window.print()}><Printer size={17}/>Print</button><button className="btn btn-primary" onClick={()=>{const blob=new Blob([`WorkshopHub Registration Pass\n\nRegistration ID: ${registration.registrationId}\nParticipant: ${registration.fullName}\nWorkshop: ${w.title}\nDate: ${new Date(w.date).toLocaleDateString()}\nMode: ${registration.preferredMode}`],{type:'text/plain'});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=`${registration.registrationId}-pass.txt`;link.click();URL.revokeObjectURL(url)}}><Download size={17}/>Download pass</button></div>
 </div></main>;
}
