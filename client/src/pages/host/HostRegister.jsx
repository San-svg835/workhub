import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../../context/AuthContext';
import { ORG_TYPES } from '../../utils/constants';

const schema = z.object({
  name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Enter a valid email'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  organization: z.string().min(2, 'Organization / institution is required'),
  organizationType: z.string().min(2, 'Organization type is required'),
  designation: z.string().min(2, 'Professional designation is required'),
  hostingExperience: z.string().optional(),
  password: z.string().min(8, 'Min 8 characters').regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, 'Include letters & numbers'),
  confirmPassword: z.string()
}).refine((d) => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword']
});

export default function HostRegister() {
  const { registerHost } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { organizationType: 'Tech Company' }
  });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await registerHost(values);
      navigate('/host/dashboard', { replace: true });
    } catch (err) {
      setServerError(err.response?.data?.message || 'Host registration failed');
    }
  };

  return (
    <div className="wh-container flex min-h-[80vh] items-center justify-center py-12">
      <div className="wh-card w-full max-w-xl p-8">
        <h1 className="text-2xl font-extrabold text-slate-900">Create Host Account</h1>
        <p className="mt-1 text-xs text-slate-500">Publish workshops, manage capacity &amp; track participants</p>

        {serverError && <div className="mt-4 rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700">{serverError}</div>}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="wh-label">Full Name</label>
            <input className="wh-input" placeholder="Aarav Mehta" {...register('name')} />
            {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
          </div>
          <div>
            <label className="wh-label">Work / Organizer Email</label>
            <input type="email" className="wh-input" placeholder="aarav@techcollective.in" {...register('email')} />
            {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
          </div>
          <div>
            <label className="wh-label">Mobile Number</label>
            <input className="wh-input" placeholder="9845012345" {...register('phone')} />
            {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone.message}</p>}
          </div>
          <div>
            <label className="wh-label">Organization / Institution</label>
            <input className="wh-input" placeholder="Bengaluru Tech Collective" {...register('organization')} />
            {errors.organization && <p className="mt-1 text-xs text-rose-600">{errors.organization.message}</p>}
          </div>
          <div>
            <label className="wh-label">Organization Type</label>
            <select className="wh-input" {...register('organizationType')}>
              {ORG_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="wh-label">Professional Designation</label>
            <input className="wh-input" placeholder="Principal Engineer / Lead Organizer" {...register('designation')} />
            {errors.designation && <p className="mt-1 text-xs text-rose-600">{errors.designation.message}</p>}
          </div>
          <div>
            <label className="wh-label">Hosting Experience (Optional)</label>
            <input className="wh-input" placeholder="e.g., 3+ years, 10+ workshops" {...register('hostingExperience')} />
          </div>
          <div>
            <label className="wh-label">Password</label>
            <input type="password" className="wh-input" placeholder="Min 8 chars" {...register('password')} />
            {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>}
          </div>
          <div>
            <label className="wh-label">Confirm Password</label>
            <input type="password" className="wh-input" placeholder="Re-enter password" {...register('confirmPassword')} />
            {errors.confirmPassword && <p className="mt-1 text-xs text-rose-600">{errors.confirmPassword.message}</p>}
          </div>
          <div className="sm:col-span-2 pt-2">
            <button type="submit" disabled={isSubmitting} className="wh-btn-primary w-full py-3">
              {isSubmitting ? 'Creating Host Account...' : 'Create Host Account'}
            </button>
          </div>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500">
          Already a host?{' '}
          <Link to="/host/login" className="font-bold text-indigo-600 hover:underline">Host Login</Link>
        </p>
      </div>
    </div>
  );
}
