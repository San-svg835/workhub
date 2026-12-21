import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Calendar, MapPin } from 'lucide-react';
import api from '../services/api';

const schema=z.object({
  fullName:z.string().trim().min(2,'Enter your full name'),
  email:z.string().email('Enter a valid email address'),
  phone:z.string().regex(/^[6-9]\d{9}$/,'Enter a valid 10-digit Indian mobile number'),
  college:z.string().trim().min(2,'Enter your college or organization'),
  department:z.string().min(1,'Select a department'),
  designation:z.string().min(1,'Select a designation'),
  yearOfStudy:z.string().optional(),
  workshopId:z.string().min(1,'Select a workshop'),
  preferredMode:z.string().min(1,'Select a preferred mode'),
  specialRequirements:z.string().optional(),
  termsAccepted:z.boolean().refine(v=>v,'Accept the terms to continue')
});

export default function Register(){
 const {workshopId}=useParams(); const navigate=useNavigate(); const [workshops,setWorkshops]=useState([]); const [serverError,setServerError]=useState('');
 const {register,handleSubmit,watch,setValue,formState:{errors,isSubmitting}}=useForm({resolver:zodResolver(schema),defaultValues:{workshopId:workshopId||'',preferredMode:'Online',designation:'Student',department:'CSE',termsAccepted:false}});
 useEffect(()=>{api.get('/workshops').then(({data})=>setWorkshops(data.workshops)).catch(()=>{});},[]);
 useEffect(()=>{if(workshopId)setValue('workshopId',workshopId)},[workshopId,setValue]);
 const selected=workshops.find(w=>w._id===watch('workshopId'));
 const submit=async values=>{setServerError('');try{const {data}=await api.post('/registrations',values);navigate(`/confirmation/${data.registration._id}`)}catch(e){setServerError(e.response?.data?.message||'Registration could not be completed')}};
 return <main className="container section"><div style={{maxWidth:1000,margin:'auto'}}>
  <div style={{marginBottom:24}}><span className="tag">Registration</span><h1 style={{fontSize:'2.5rem',margin:'10px 0'}}>Reserve your seat</h1></div>
  {serverError&&<div className="card" style={{padding:14,marginBottom:16,color:'#b91c1c',borderColor:'#fecaca'}}>{serverError}</div>}
  <form onSubmit={handleSubmit(submit)} className="form-layout">
   <div>
    <div className="card form-section"><h2>Personal details</h2><div className="form-grid">
     <label>Full name<input className="field" {...register('fullName')} placeholder="Your full name"/>{errors.fullName&&<p className="error">{errors.fullName.message}</p>}</label>
     <label>Email address<input className="field" type="email" {...register('email')} placeholder="you@example.com"/>{errors.email&&<p className="error">{errors.email.message}</p>}</label>
     <label>Mobile number<input className="field" {...register('phone')} placeholder="9876543210"/>{errors.phone&&<p className="error">{errors.phone.message}</p>}</label>
     <label>College / organization<input className="field" {...register('college')} placeholder="College or company"/>{errors.college&&<p className="error">{errors.college.message}</p>}</label>
    </div></div>
    <div className="card form-section"><h2>Academic & professional details</h2><div className="form-grid">
     <label>Department<select className="field" {...register('department')}>{['CSE','ISE','AIML','ECE','EEE','Mechanical','Civil','Other'].map(v=><option key={v}>{v}</option>)}</select>{errors.department&&<p className="error">{errors.department.message}</p>}</label>
     <label>Designation<select className="field" {...register('designation')}>{['Student','Faculty','Research Scholar','Working Professional','Other'].map(v=><option key={v}>{v}</option>)}</select>{errors.designation&&<p className="error">{errors.designation.message}</p>}</label>
     <label>Year of study<select className="field" {...register('yearOfStudy')}><option value="">Not applicable</option>{['First Year','Second Year','Third Year','Fourth Year'].map(v=><option key={v}>{v}</option>)}</select></label>
     <label>Preferred mode<select className="field" {...register('preferredMode')}><option>Online</option><option>Offline</option><option>Hybrid</option></select></label>
    </div></div>
    <div className="card form-section"><h2>Workshop details</h2><label>Workshop<select className="field" {...register('workshopId')}><option value="">Select a workshop</option>{workshops.map(w=><option value={w._id} key={w._id}>{w.title} — ₹{w.fee}</option>)}</select>{errors.workshopId&&<p className="error">{errors.workshopId.message}</p>}</label>
     <label style={{display:'block',marginTop:16}}>Special requirements<textarea className="field" rows="4" {...register('specialRequirements')} placeholder="Accessibility needs or other requirements"/></label>
     <label style={{display:'flex',gap:8,alignItems:'flex-start',marginTop:16}}><input type="checkbox" {...register('termsAccepted')}/><span>I accept the terms and conditions and confirm that my information is accurate.</span></label>{errors.termsAccepted&&<p className="error">{errors.termsAccepted.message}</p>}
    </div>
    <button disabled={isSubmitting} className="btn btn-primary" style={{width:'100%'}}>{isSubmitting?'Submitting...':'Complete registration'} <CheckCircle2 size={18}/></button>
   </div>
   <aside className="card" style={{padding:20,position:'sticky',top:92}}>{selected?<><img src={selected.image} alt="" style={{width:'100%',height:150,objectFit:'cover',borderRadius:12}}/><h3>{selected.title}</h3><p className="meta"><span><Calendar size={14}/> {new Date(selected.date).toLocaleDateString()}</span><span><MapPin size={14}/> {selected.location}</span></p><hr style={{border:'0',borderTop:'1px solid #edf0f7',margin:'18px 0'}}/><strong style={{fontSize:'1.35rem'}}>₹{selected.fee}</strong></>:<><h3>Your workshop</h3><p style={{color:'#747b8b'}}>Select a workshop to view its summary.</p></>}</aside>
  </form>
 </div></main>;
}
