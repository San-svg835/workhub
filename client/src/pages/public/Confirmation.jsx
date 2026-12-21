import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { CheckCircle2, Printer, Download, Calendar, MapPin } from 'lucide-react';
import api from '../../services/api';
import { formatDateTime } from '../../utils/formatters';

export default function Confirmation() {
  const { id } = useParams();
  const [registration, setRegistration] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/registrations/${id}`)
      .then(({ data }) => setRegistration(data.registration))
      .catch((err) => setError(err.response?.data?.message || 'Ticket not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const downloadReceipt = () => {
    if (!registration) return;
    const text = [
      'WORKSHOPHUB REGISTRATION CONFIRMATION',
      `Registration ID: ${registration.registrationId}`,
      `Attendee: ${registration.fullName} (${registration.email})`,
      `Workshop: ${registration.workshopId?.title}`,
      `Schedule: ${formatDateTime(registration.workshopId?.startDate)}`,
      `Venue: ${registration.workshopId?.venue}, ${registration.workshopId?.city}`,
      `Mode: ${registration.preferredMode}`,
      `Status: ${registration.registrationStatus}`
    ].join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${registration.registrationId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <div className="wh-container py-20 text-center text-slate-500">Loading ticket...</div>;
  if (error || !registration) {
    return (
      <div className="wh-container py-20 text-center">
        <p className="font-bold text-rose-600">{error || 'Registration not found'}</p>
        <Link to="/attendee/bookings" className="wh-btn-secondary mt-4">My Bookings</Link>
      </div>
    );
  }

  return (
    <div className="wh-container py-12">
      <div className="wh-card mx-auto max-w-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white">
          <div className="flex items-center gap-2 text-sm font-semibold text-indigo-100">
            <CheckCircle2 size={18} /> Booking Confirmed
          </div>
          <h1 className="mt-1 text-2xl font-extrabold">{registration.workshopId?.title}</h1>
          <div className="mt-2 font-mono text-sm text-indigo-100">Ticket ID: {registration.registrationId}</div>
        </div>

        <div className="grid gap-6 p-6 sm:grid-cols-[1fr_auto] sm:items-center">
          <div className="space-y-3 text-sm">
            <div>
              <div className="text-xs font-bold uppercase text-slate-400">Attendee</div>
              <div className="font-bold text-slate-900">{registration.fullName}</div>
              <div className="text-xs text-slate-500">{registration.email} • {registration.phone}</div>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <Calendar size={15} className="text-indigo-600" />
              <span>{formatDateTime(registration.workshopId?.startDate)}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <MapPin size={15} className="text-indigo-600" />
              <span>{registration.workshopId?.venue}, {registration.workshopId?.city} ({registration.preferredMode})</span>
            </div>
          </div>

          <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <QRCodeSVG
              value={JSON.stringify({
                registrationId: registration.registrationId,
                workshopId: registration.workshopId?._id,
                attendee: registration.email
              })}
              size={140}
            />
            <span className="mt-2 font-mono text-[11px] font-semibold text-slate-600">{registration.registrationId}</span>
          </div>
        </div>

        <div className="flex flex-wrap justify-between gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4">
          <div className="flex gap-2">
            <button type="button" onClick={downloadReceipt} className="wh-btn-secondary py-2 text-xs">
              <Download size={14} /> Download Confirmation
            </button>
            <button type="button" onClick={() => window.print()} className="wh-btn-secondary py-2 text-xs">
              <Printer size={14} /> Print Pass
            </button>
          </div>
          <Link to="/attendee/bookings" className="wh-btn-primary py-2 text-xs">
            Go to My Bookings
          </Link>
        </div>
      </div>
    </div>
  );
}
