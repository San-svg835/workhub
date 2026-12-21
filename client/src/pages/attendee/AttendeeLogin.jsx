import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { GraduationCap } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required')
});

export default function AttendeeLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema)
  });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await login({ ...values, expectedRole: 'attendee' });
      navigate(location.state?.from || '/attendee/dashboard', { replace: true });
    } catch (err) {
      setServerError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="wh-container flex min-h-[75vh] items-center justify-center py-12">
      <div className="wh-card w-full max-w-md p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <GraduationCap size={22} />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">Attendee Login</h1>
            <p className="text-xs text-slate-500">Discover workshops, book seats &amp; manage QR passes</p>
          </div>
        </div>

        {serverError && <div className="mb-4 rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700">{serverError}</div>}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="wh-label">Email Address</label>
            <input type="email" className="wh-input" placeholder="you@college.edu" {...register('email')} />
            {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
          </div>
          <div>
            <label className="wh-label">Password</label>
            <input type="password" className="wh-input" placeholder="••••••••" {...register('password')} />
            {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>}
          </div>
          <button type="submit" disabled={isSubmitting} className="wh-btn-primary w-full py-2.5">
            {isSubmitting ? 'Signing in...' : 'Sign In as Attendee'}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-100 pt-4 text-center text-xs text-slate-500">
          New to WorkshopHub?{' '}
          <Link to="/attendee/register" className="font-bold text-indigo-600 hover:underline">
            Create Attendee Account
          </Link>
          <div className="mt-2">
            Are you a workshop organizer?{' '}
            <Link to="/host/login" className="font-semibold text-slate-700 hover:underline">Host Login</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
