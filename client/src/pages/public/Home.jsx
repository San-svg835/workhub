import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Sparkles,
  ArrowRight,
  MapPin,
  Globe,
  TrendingUp,
  Calendar,
  ExternalLink,
  CheckCircle2,
  Rocket
} from 'lucide-react';
import api from '../../services/api';
import WorkshopCard from '../../components/WorkshopCard';
import { formatDate } from '../../utils/formatters';

function SectionHeader({ title, subtitle, linkTo, linkLabel = 'View all' }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {linkTo && (
        <Link to={linkTo} className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700">
          {linkLabel} <ArrowRight size={15} />
        </Link>
      )}
    </div>
  );
}

export default function Home() {
  const [feed, setFeed] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/workshops/home')
      .then(({ data }) => setFeed(data))
      .catch(() => setFeed(null))
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/workshops${searchTerm.trim() ? `?search=${encodeURIComponent(searchTerm.trim())}` : ''}`);
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 py-20 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(124,58,237,0.28),transparent_50%)]" />
        <div className="wh-container relative grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3.5 py-1 text-xs font-semibold text-indigo-200">
              <Sparkles size={14} /> Bengaluru &amp; India&apos;s Premier Tech Workshop Marketplace
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Discover Workshops That{' '}
              <span className="bg-gradient-to-r from-indigo-300 via-violet-300 to-sky-300 bg-clip-text text-transparent">
                Shape Your Future.
              </span>
            </h1>
            <p className="mt-5 max-w-2xl text-base text-slate-300 sm:text-lg">
              Book hands-on AI, Cloud, Full Stack, and Cybersecurity workshops hosted by top engineers in Bengaluru and online across India — with live seat tracking and instant QR passes.
            </p>

            <form onSubmit={handleSearch} className="mt-8 flex flex-col gap-3 rounded-2xl bg-white/10 p-2 backdrop-blur-md sm:flex-row">
              <div className="relative flex-1">
                <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-300" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search AI, React, Kubernetes, Bengaluru, or organizer..."
                  className="w-full rounded-xl bg-white/95 py-3 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-500 outline-none"
                />
              </div>
              <button type="submit" className="wh-btn-primary py-3 px-6">
                Explore Workshops
              </button>
            </form>

            <div className="mt-8 flex flex-wrap items-center gap-6 text-sm text-slate-300">
              <div>
                <span className="text-xl font-extrabold text-white">{feed?.stats?.totalWorkshops ?? '—'}</span>{' '}
                Active Workshops
              </div>
              <div className="h-4 w-px bg-slate-700" />
              <div>
                <span className="text-xl font-extrabold text-white">{feed?.stats?.totalRegistrations ?? '—'}</span>{' '}
                Confirmed Bookings
              </div>
              <div className="h-4 w-px bg-slate-700" />
              <div>
                <span className="text-xl font-extrabold text-white">{feed?.stats?.discoveredEvents ?? '—'}</span>{' '}
                External Tech Events
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900/60 p-6 shadow-2xl backdrop-blur">
              <img
                src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80"
                alt="Tech workshop audience"
                className="h-64 w-full rounded-2xl object-cover"
              />
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-white/10 p-3">
                  <div className="text-xs text-indigo-200">Priority Hub</div>
                  <div className="mt-0.5 flex items-center gap-1.5 font-bold text-white">
                    <MapPin size={15} className="text-violet-300" /> Bengaluru, IN
                  </div>
                </div>
                <div className="rounded-xl bg-white/10 p-3">
                  <div className="text-xs text-indigo-200">Real-Time</div>
                  <div className="mt-0.5 font-bold text-white">Live Seat Sync</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="wh-container py-20 text-center text-slate-500">Loading workshops...</div>
      ) : (
        <>
          {/* Upcoming Workshops */}
          {feed?.upcoming?.length > 0 && (
            <section className="wh-container py-14">
              <SectionHeader
                title="Upcoming Workshops"
                subtitle="Reserve your seat before capacity fills up"
                linkTo="/workshops?sort=date"
              />
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {feed.upcoming.slice(0, 3).map((w) => <WorkshopCard key={w._id} workshop={w} />)}
              </div>
            </section>
          )}

          {/* Trending & Bengaluru */}
          {feed?.bengaluruWorkshops?.length > 0 && (
            <section className="border-y border-slate-200/70 bg-white py-14">
              <div className="wh-container">
                <SectionHeader
                  title="Bengaluru Tech Workshops"
                  subtitle="In-person & hybrid sessions across Bengaluru, Karnataka"
                  linkTo="/workshops?city=Bengaluru"
                />
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {feed.bengaluruWorkshops.slice(0, 3).map((w) => <WorkshopCard key={w._id} workshop={w} />)}
                </div>
              </div>
            </section>
          )}

          {/* Trending + Free + Online tabs/sections */}
          {feed?.trending?.length > 0 && (
            <section className="wh-container py-14">
              <SectionHeader
                title="Trending Workshops"
                subtitle="Most booked sessions on WorkshopHub right now"
                linkTo="/workshops?sort=trending"
              />
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {feed.trending.slice(0, 3).map((w) => <WorkshopCard key={w._id} workshop={w} />)}
              </div>
            </section>
          )}

          <section className="border-y border-slate-200/70 bg-white py-14">
            <div className="wh-container grid gap-10 lg:grid-cols-2">
              <div>
                <SectionHeader
                  title="Free Workshops"
                  subtitle="Zero-fee community learning"
                  linkTo="/workshops?price=free"
                />
                <div className="space-y-4">
                  {(feed?.freeWorkshops || []).slice(0, 3).map((w) => (
                    <Link key={w._id} to={`/workshops/${w._id}`} className="wh-card-hover flex items-center justify-between p-4">
                      <div>
                        <span className="text-xs font-bold text-indigo-600">{w.category}</span>
                        <h4 className="font-bold text-slate-900">{w.title}</h4>
                        <div className="mt-1 flex items-center gap-3 text-xs text-slate-500">
                          <span className="flex items-center gap-1"><Calendar size={12} /> {formatDate(w.startDate)}</span>
                          <span>{w.city}</span>
                        </div>
                      </div>
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">Free</span>
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <SectionHeader
                  title="Online Workshops"
                  subtitle="Join live from anywhere in India"
                  linkTo="/workshops?mode=Online"
                />
                <div className="space-y-4">
                  {(feed?.onlineWorkshops || []).slice(0, 3).map((w) => (
                    <Link key={w._id} to={`/workshops/${w._id}`} className="wh-card-hover flex items-center justify-between p-4">
                      <div>
                        <span className="text-xs font-bold text-violet-600">{w.category}</span>
                        <h4 className="font-bold text-slate-900">{w.title}</h4>
                        <div className="mt-1 flex items-center gap-3 text-xs text-slate-500">
                          <span className="flex items-center gap-1"><Globe size={12} /> {w.mode}</span>
                          <span>{w.availableSeats} seats left</span>
                        </div>
                      </div>
                      <ArrowRight size={17} className="text-slate-400" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Featured Categories */}
          <section className="wh-container py-14">
            <SectionHeader
              title="Featured Categories"
              subtitle="Explore specialized engineering and design tracks"
              linkTo="/workshops"
            />
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {(feed?.categories || []).map((cat) => (
                <Link
                  key={cat.name}
                  to={`/workshops?category=${encodeURIComponent(cat.name)}`}
                  className="wh-card-hover flex items-center justify-between p-4"
                >
                  <span className="font-semibold text-slate-800">{cat.name}</span>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                    {cat.count}
                  </span>
                </Link>
              ))}
            </div>
          </section>

          {/* Recently Discovered External Events */}
          {feed?.recentlyDiscovered?.length > 0 && (
            <section className="border-t border-slate-200/70 bg-slate-100/70 py-14">
              <div className="wh-container">
                <SectionHeader
                  title="Recently Discovered Tech Events"
                  subtitle="Curated public community events synced from official developer communities (external registration)"
                  linkTo="/workshops?tab=external"
                  linkLabel="Explore external events"
                />
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {feed.recentlyDiscovered.slice(0, 3).map((ev) => (
                    <div key={ev._id} className="wh-card flex flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-bold text-violet-700">
                            {ev.sourceName}
                          </span>
                          <span className="text-xs font-semibold text-slate-500">{ev.price || 'Free'}</span>
                        </div>
                        <h3 className="mt-3 font-bold text-slate-900">{ev.title}</h3>
                        <p className="mt-1 line-clamp-2 text-xs text-slate-500">{ev.description}</p>
                        <div className="mt-3 space-y-1 text-xs text-slate-600">
                          <div>{formatDate(ev.startDate)} • {ev.mode}</div>
                          <div>{ev.venue} • {ev.city}</div>
                        </div>
                      </div>
                      <a
                        href={ev.externalRegistrationUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="wh-btn-secondary mt-4 w-full text-xs"
                      >
                        Register on Official Site <ExternalLink size={13} />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}
        </>
      )}

      {/* How WorkshopHub Works */}
      <section className="bg-white py-16">
        <div className="wh-container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold text-slate-900">How WorkshopHub Works</h2>
            <p className="mt-2 text-sm text-slate-500">Seamless discovery, atomic seat reservations, and instant QR passes.</p>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              { icon: Search, title: '1. Discover & Filter', desc: 'Search curated Bengaluru & online India workshops by technology, date, and fee.' },
              { icon: CheckCircle2, title: '2. Instant Seat Booking', desc: 'Book directly with real-time seat counts, or join automated waitlists if full.' },
              { icon: TrendingUp, title: '3. Attend with QR Pass', desc: 'Access your digital QR ticket, receive live schedule updates, and check in effortlessly.' }
            ].map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.title} className="wh-card p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Icon size={22} />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">{step.title}</h3>
                  <p className="mt-2 text-sm text-slate-600">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Become a Host CTA */}
      <section className="bg-gradient-to-r from-indigo-600 to-violet-700 py-14 text-white">
        <div className="wh-container flex flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-200">
              <Rocket size={14} /> For Organizers &amp; Educators
            </div>
            <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">Ready to host your next tech workshop?</h2>
            <p className="mt-1 text-sm text-indigo-100">
              Manage capacity, track live bookings, export participant rosters, and automate waitlists.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/host/register" className="rounded-xl bg-white px-6 py-3 text-sm font-bold text-indigo-700 shadow-lg hover:bg-indigo-50">
              Become a Host
            </Link>
            <Link to="/host/login" className="rounded-xl border border-white/30 px-6 py-3 text-sm font-bold text-white hover:bg-white/10">
              Host Login
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
