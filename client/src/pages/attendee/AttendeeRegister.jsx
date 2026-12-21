import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../../context/AuthContext';
import { DEPARTMENTS, YEARS_OF_STUDY } from '../../utils/constants';

const schema = z.object({
  name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Enter a valid email'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  organization: z.string().min(2, 'College or organization is required'),
  department: z.string().min(1, 'Department is required'),
  yearOfStudy: z.string().min(1, 'Year of study is required'),
  password: z.string().min(8, 'Min 8 characters').regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, 'Include letters & numbers'),
  confirmPassword: z.string()
}).refine((d) => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword']
});

export default function AttendeeRegister() {
  const { registerAttendee } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { department: 'CSE', yearOfStudy: 'Third Year' }
  });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await registerAttendee(values);
      navigate('/attendee/dashboard', { replace: true });
    } catch (err) {
      setServerError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="wh-container flex min-h-[80vh] items-center justify-center py-12">
      <div className="wh-card w-full max-w-xl p-8">
        <h1 className="text-2xl font-extrabold text-slate-900">Create Attendee Account</h1>
        <p className="mt-1 text-xs text-slate-500">Join WorkshopHub to discover and book technical workshops</p>

        {serverError && <div className="mt-4 rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700">{serverError}</div>}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="wh-label">Full Name</label>
            <input className="wh-input" placeholder="Ananya Rao" {...register('name')} />
            {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
          </div>
          <div>
            <label className="wh-label">Email</label>
            <input type="email" className="wh-input" placeholder="ananya@example.com" {...register('email')} />
            {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
          </div>
          <div>
            <label className="wh-label">Mobile Number</label>
            <input className="wh-input" placeholder="9876543210" {...register('phone')} />
            {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone.message}</p>}
          </div>
          <div className="sm:col-span-2">
            <label className="wh-label">College or Organization</label>
            <input className="wh-input" placeholder="RV College of Engineering" {...register('organization')} />
            {errors.organization && <p className="mt-1 text-xs text-rose-600">{errors.organization.message}</p>}
          </div>
          <div>
            <label className="wh-label">Department</label>
            <select className="wh-input" {...register('department')}>
              {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="wh-label">Year of Study</label>
            <select className="wh-input" {...register('yearOfStudy')}>
              {YEARS_OF_STUDY.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div>
            <label className="wh-label">Password</label>
            <input type="password" className="wh-input" placeholder="Min 8 chars (letters + numbers)" {...register('password')} />
            {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>}
          </div>
          <div>
            <label className="wh-label">Confirm Password</label>
            <input type="password" className="wh-input" placeholder="Re-enter password" {...register('confirmPassword')} />
            {errors.confirmPassword && <p className="mt-1 text-xs text-rose-600">{errors.confirmPassword.message}</p>}
          </div>
          <div className="sm:col-span-2 pt-2">
            <button type="submit" disabled={isSubmitting} className="wh-btn-primary w-full py-3">
              {isSubmitting ? 'Creating Account...' : 'Create Attendee Account'}
            </button>
          </div>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500">
          Already have an account?{' '}
          <Link to="/attendee/login" className="font-bold text-indigo-600 hover:underline">Sign In</Link>
        </p>
      </div>
    </div>
  );
}
