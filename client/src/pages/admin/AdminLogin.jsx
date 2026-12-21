import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required')
});

export default function AdminLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema)
  });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await login({ ...values, expectedRole: 'admin' });
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setServerError(err.response?.data?.message || 'Admin authentication failed');
    }
  };

  return (
    <div className="wh-container flex min-h-[75vh] items-center justify-center py-12">
      <div className="wh-card w-full max-w-md border-slate-300 p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white">
            <Shield size={22} />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">Admin Console Login</h1>
            <p className="text-xs text-slate-500">Restricted platform administration portal</p>
          </div>
        </div>

        {serverError && <div className="mb-4 rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700">{serverError}</div>}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="wh-label">Administrator Email</label>
            <input type="email" className="wh-input" placeholder="admin@workshophub.com" {...register('email')} />
            {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
          </div>
          <div>
            <label className="wh-label">Password</label>
            <input type="password" className="wh-input" placeholder="••••••••" {...register('password')} />
            {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>}
          </div>
          <button type="submit" disabled={isSubmitting} className="wh-btn-primary w-full py-2.5">
            {isSubmitting ? 'Authenticating...' : 'Sign In to Admin Console'}
          </button>
        </form>
      </div>
    </div>
  );
}
