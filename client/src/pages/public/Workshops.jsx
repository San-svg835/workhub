import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, ExternalLink, Calendar, MapPin, RotateCcw } from 'lucide-react';
import api from '../../services/api';
import { getSocket } from '../../services/socket';
import WorkshopCard from '../../components/WorkshopCard';
import { WORKSHOP_CATEGORIES, CITIES } from '../../utils/constants';
import { formatDate } from '../../utils/formatters';

export default function Workshops() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [workshops, setWorkshops] = useState([]);
  const [discoveredEvents, setDiscoveredEvents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || 'All',
    city: searchParams.get('city') || 'All',
    mode: searchParams.get('mode') || 'All',
    price: searchParams.get('price') || 'all',
    dateRange: searchParams.get('dateRange') || 'upcoming',
    sort: searchParams.get('sort') || 'date',
    page: Number(searchParams.get('page') || 1)
  });

  const fetchWorkshops = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        ...filters,
        limit: 9,
        includeDiscovered: 'true'
      };
      const { data } = await api.get('/workshops', { params });
      setWorkshops(data.workshops || []);
      setDiscoveredEvents(data.discoveredEvents || []);
      setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
    } catch {
      setWorkshops([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchWorkshops();
  }, [fetchWorkshops]);

  useEffect(() => {
    const socket = getSocket();
    const onSeatUpdated = (payload) => {
      setWorkshops((prev) =>
        prev.map((w) =>
          w._id === payload.workshopId
            ? {
                ...w,
                availableSeats: payload.availableSeats,
                confirmedBookings: payload.confirmedBookings,
                capacity: payload.capacity,
                status: payload.status
              }
            : w
        )
      );
    };
    socket.on('seatUpdated', onSeatUpdated);
    return () => socket.off('seatUpdated', onSeatUpdated);
  }, []);

  const updateFilter = (key, value) => {
    const next = { ...filters, [key]: value, page: key === 'page' ? value : 1 };
    setFilters(next);
    const sp = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => {
      if (v && v !== 'All' && v !== 'all') sp.set(k, String(v));
    });
    setSearchParams(sp, { replace: true });
  };

  const resetFilters = () => {
    const defaults = {
      search: '',
      category: 'All',
      city: 'All',
      mode: 'All',
      price: 'all',
      dateRange: 'upcoming',
      sort: 'date',
      page: 1
    };
    setFilters(defaults);
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="wh-container py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Explore Tech Workshops</h1>
          <p className="mt-1 text-sm text-slate-500">
            Discover Bengaluru &amp; online India workshops with real-time seat availability
          </p>
        </div>
        <button type="button" onClick={resetFilters} className="wh-btn-secondary py-2 text-xs">
          <RotateCcw size={14} /> Reset Filters
        </button>
      </div>

      {/* Filters */}
      <div className="wh-card mb-8 p-5">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          <div className="relative lg:col-span-2">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => updateFilter('search', e.target.value)}
              placeholder="Search by title, organizer, instructor, or tech..."
              className="wh-input pl-10"
            />
          </div>

          <select value={filters.category} onChange={(e) => updateFilter('category', e.target.value)} className="wh-input">
            <option value="All">All Categories</option>
            {WORKSHOP_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>

          <select value={filters.city} onChange={(e) => updateFilter('city', e.target.value)} className="wh-input">
            <option value="All">All Locations (Bengaluru Priority)</option>
            {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>

          <select value={filters.mode} onChange={(e) => updateFilter('mode', e.target.value)} className="wh-input">
            <option value="All">All Modes</option>
            <option value="Offline">Offline (In-Person)</option>
            <option value="Online">Online</option>
            <option value="Hybrid">Hybrid</option>
          </select>

          <select value={filters.price} onChange={(e) => updateFilter('price', e.target.value)} className="wh-input">
            <option value="all">Free &amp; Paid</option>
            <option value="free">Free Only</option>
            <option value="paid">Paid Only</option>
          </select>

          <select value={filters.dateRange} onChange={(e) => updateFilter('dateRange', e.target.value)} className="wh-input">
            <option value="upcoming">All Upcoming</option>
            <option value="this-week">This Week</option>
            <option value="this-month">This Month</option>
            <option value="all">Include Past</option>
          </select>

          <select value={filters.sort} onChange={(e) => updateFilter('sort', e.target.value)} className="wh-input">
            <option value="date">Sort: Soonest Date</option>
            <option value="trending">Sort: Most Popular</option>
            <option value="fee-asc">Sort: Price Low to High</option>
            <option value="fee-desc">Sort: Price High to Low</option>
            <option value="seats">Sort: Most Seats Left</option>
          </select>
        </div>
      </div>

      {/* WorkshopHub Internal Workshops */}
      {loading ? (
        <div className="py-16 text-center text-slate-500">Loading workshops...</div>
      ) : workshops.length === 0 ? (
        <div className="wh-card py-16 text-center">
          <h3 className="text-lg font-bold text-slate-800">No workshops match your filters</h3>
          <p className="mt-1 text-sm text-slate-500">Try clearing a filter or searching another technology.</p>
          <button type="button" onClick={resetFilters} className="wh-btn-primary mt-4">Show All Workshops</button>
        </div>
      ) : (
        <>
          <div className="mb-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Showing {workshops.length} of {pagination.total} WorkshopHub workshops
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {workshops.map((w) => <WorkshopCard key={w._id} workshop={w} />)}
          </div>

          {pagination.pages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => updateFilter('page', pagination.page - 1)}
                className="wh-btn-secondary py-2 text-xs"
              >
                Previous
              </button>
              <span className="px-3 text-sm font-semibold text-slate-600">
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                type="button"
                disabled={pagination.page >= pagination.pages}
                onClick={() => updateFilter('page', pagination.page + 1)}
                className="wh-btn-secondary py-2 text-xs"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {/* External Discovered Events */}
      {discoveredEvents.length > 0 && (
        <section className="mt-16 border-t border-slate-200 pt-12">
          <div className="mb-6">
            <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700">
              External Community Listings
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900">Discovered Tech Events</h2>
            <p className="text-sm text-slate-500">
              Approved public events from official community pages. Registrations happen on the organizer&apos;s official website.
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {discoveredEvents.map((ev) => (
              <div key={ev._id} className="wh-card flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-600">{ev.sourceName}</span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                      {ev.price || 'Free'}
                    </span>
                  </div>
                  <h3 className="mt-2 font-bold text-slate-900">{ev.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500">{ev.description}</p>
                  <div className="mt-3 space-y-1 text-xs text-slate-600">
                    <div className="flex items-center gap-1.5"><Calendar size={13} /> {formatDate(ev.startDate)}</div>
                    <div className="flex items-center gap-1.5"><MapPin size={13} /> {ev.venue} • {ev.city} ({ev.mode})</div>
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
        </section>
      )}
    </div>
  );
}
