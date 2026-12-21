import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Public
import Home from './pages/public/Home';
import Workshops from './pages/public/Workshops';
import WorkshopDetail from './pages/public/WorkshopDetail';
import BecomeHost from './pages/public/BecomeHost';
import About from './pages/public/About';
import Confirmation from './pages/public/Confirmation';

// Attendee
import AttendeeLogin from './pages/attendee/AttendeeLogin';
import AttendeeRegister from './pages/attendee/AttendeeRegister';
import AttendeeDashboard from './pages/attendee/AttendeeDashboard';
import AttendeeBookings from './pages/attendee/AttendeeBookings';
import AttendeeWaitlist from './pages/attendee/AttendeeWaitlist';
import AttendeeProfile from './pages/attendee/AttendeeProfile';

// Host
import HostLogin from './pages/host/HostLogin';
import HostRegister from './pages/host/HostRegister';
import HostDashboard from './pages/host/HostDashboard';
import HostWorkshops from './pages/host/HostWorkshops';
import HostWorkshopForm from './pages/host/HostWorkshopForm';
import HostWorkshopDetail from './pages/host/HostWorkshopDetail';
import HostParticipants from './pages/host/HostParticipants';
import HostProfile from './pages/host/HostProfile';

// Admin
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminAttendees from './pages/admin/AdminAttendees';
import AdminHosts from './pages/admin/AdminHosts';
import AdminWorkshops from './pages/admin/AdminWorkshops';
import AdminDiscoveredEvents from './pages/admin/AdminDiscoveredEvents';
import AdminRegistrations from './pages/admin/AdminRegistrations';
import AdminSettings from './pages/admin/AdminSettings';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="flex min-h-screen flex-col">
          <Navbar />
          <div className="flex-1">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/workshops" element={<Workshops />} />
              <Route path="/workshops/:id" element={<WorkshopDetail />} />
              <Route path="/become-a-host" element={<BecomeHost />} />
              <Route path="/about" element={<About />} />
              <Route path="/confirmation/:id" element={<ProtectedRoute allowedRoles={['attendee', 'host', 'admin']}><Confirmation /></ProtectedRoute>} />

              {/* Attendee Auth & Portal */}
              <Route path="/attendee/login" element={<AttendeeLogin />} />
              <Route path="/attendee/register" element={<AttendeeRegister />} />
              <Route path="/attendee/dashboard" element={<ProtectedRoute allowedRoles={['attendee']}><AttendeeDashboard /></ProtectedRoute>} />
              <Route path="/attendee/bookings" element={<ProtectedRoute allowedRoles={['attendee']}><AttendeeBookings /></ProtectedRoute>} />
              <Route path="/attendee/waitlist" element={<ProtectedRoute allowedRoles={['attendee']}><AttendeeWaitlist /></ProtectedRoute>} />
              <Route path="/attendee/profile" element={<ProtectedRoute allowedRoles={['attendee']}><AttendeeProfile /></ProtectedRoute>} />

              {/* Host Auth & Portal */}
              <Route path="/host/login" element={<HostLogin />} />
              <Route path="/host/register" element={<HostRegister />} />
              <Route path="/host/dashboard" element={<ProtectedRoute allowedRoles={['host']}><HostDashboard /></ProtectedRoute>} />
              <Route path="/host/workshops" element={<ProtectedRoute allowedRoles={['host']}><HostWorkshops /></ProtectedRoute>} />
              <Route path="/host/workshops/create" element={<ProtectedRoute allowedRoles={['host']}><HostWorkshopForm /></ProtectedRoute>} />
              <Route path="/host/workshops/:id" element={<ProtectedRoute allowedRoles={['host']}><HostWorkshopDetail /></ProtectedRoute>} />
              <Route path="/host/workshops/:id/edit" element={<ProtectedRoute allowedRoles={['host']}><HostWorkshopForm /></ProtectedRoute>} />
              <Route path="/host/participants" element={<ProtectedRoute allowedRoles={['host']}><HostParticipants /></ProtectedRoute>} />
              <Route path="/host/profile" element={<ProtectedRoute allowedRoles={['host']}><HostProfile /></ProtectedRoute>} />

              {/* Admin Auth & Portal */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
              <Route path="/admin/attendees" element={<ProtectedRoute allowedRoles={['admin']}><AdminAttendees /></ProtectedRoute>} />
              <Route path="/admin/hosts" element={<ProtectedRoute allowedRoles={['admin']}><AdminHosts /></ProtectedRoute>} />
              <Route path="/admin/workshops" element={<ProtectedRoute allowedRoles={['admin']}><AdminWorkshops /></ProtectedRoute>} />
              <Route path="/admin/discovered-events" element={<ProtectedRoute allowedRoles={['admin']}><AdminDiscoveredEvents /></ProtectedRoute>} />
              <Route path="/admin/registrations" element={<ProtectedRoute allowedRoles={['admin']}><AdminRegistrations /></ProtectedRoute>} />
              <Route path="/admin/settings" element={<ProtectedRoute allowedRoles={['admin']}><AdminSettings /></ProtectedRoute>} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
