import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LockKeyhole } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminLogin(){
 const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [error,setError]=useState(''); const [loading,setLoading]=useState(false); const {login}=useAuth(); const navigate=useNavigate();
 const submit=async e=>{e.preventDefault();setError('');setLoading(true);try{await login({email,password});navigate('/admin')}catch(e){setError(e.response?.data?.message||'Unable to sign in')}finally{setLoading(false)}};
 return <main className="container section" style={{minHeight:'calc(100vh - 72px)',display:'grid',placeItems:'center'}}><form onSubmit={submit} className="card" style={{width:'min(420px,100%)',padding:32}}>
  <div className="brand-mark" style={{marginBottom:16}}><LockKeyhole size={19}/></div><h1 style={{fontSize:'2rem',margin:'0 0 6px'}}>Admin portal</h1><p style={{color:'#72798a',marginBottom:24}}>Sign in to manage WorkshopHub.</p>
  {error&&<div style={{background:'#fff1f2',color:'#be123c',padding:12,borderRadius:10,marginBottom:14}}>{error}</div>}
  <label>Email address<input className="field" type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label>
  <label style={{display:'block',marginTop:16}}>Password<input className="field" type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></label>
  <button disabled={loading} className="btn btn-primary" style={{width:'100%',marginTop:22}}>{loading?'Signing in...':'Sign in'}</button>
 </form></main>;
}
