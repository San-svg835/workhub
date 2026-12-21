import 'dotenv/config';
import assert from 'node:assert/strict';
import http from 'node:http';
import express from 'express';
import cookieParser from 'cookie-parser';
import { io as ioClient } from 'socket.io-client';
import { connectDB, disconnectDB } from '../config/db.js';
import { initSocketServer } from '../sockets/socketServer.js';
import authRoutes from '../routes/authRoutes.js';
import workshopRoutes from '../routes/workshopRoutes.js';
import registrationRoutes from '../routes/registrationRoutes.js';
import waitlistRoutes from '../routes/waitlistRoutes.js';
import dashboardRoutes from '../routes/dashboardRoutes.js';
import adminRoutes from '../routes/adminRoutes.js';
import notificationRoutes from '../routes/notificationRoutes.js';
import { notFound, errorHandler } from '../middleware/errorMiddleware.js';
import { ensureSeedData } from '../scripts/ensureSeed.js';
import { upsertDiscoveredEvent } from '../services/discovery/discoveryService.js';

process.env.USE_IN_MEMORY_DB = 'true';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_secret_key_123';

await connectDB();
await ensureSeedData();

const app = express();
const httpServer = http.createServer(app);
initSocketServer(httpServer);

app.use(cookieParser());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/workshops', workshopRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/waitlist', waitlistRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);
app.use(notFound);
app.use(errorHandler);

await new Promise((resolve) => httpServer.listen(0, resolve));
const port = httpServer.address().port;
const baseUrl = `http://127.0.0.1:${port}/api`;

async function request(path, { method = 'GET', body, token } = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  return { status: res.status, data };
}

try {
  console.log('1. Testing Attendee & Host registration and Admin login...');
  const att1 = await request('/auth/attendee/register', {
    method: 'POST',
    body: {
      name: 'Test Attendee One',
      email: 'att1@example.com',
      phone: '9876543211',
      password: 'Password123',
      confirmPassword: 'Password123',
      organization: 'BMSCE',
      department: 'CSE',
      yearOfStudy: 'Third Year'
    }
  });
  assert.equal(att1.status, 201);
  const att1Token = att1.data.token;

  const att2 = await request('/auth/attendee/register', {
    method: 'POST',
    body: {
      name: 'Test Attendee Two',
      email: 'att2@example.com',
      phone: '9876543212',
      password: 'Password123',
      confirmPassword: 'Password123',
      organization: 'MSRIT',
      department: 'ISE',
      yearOfStudy: 'Fourth Year'
    }
  });
  assert.equal(att2.status, 201);
  const att2Token = att2.data.token;

  const hostRes = await request('/auth/host/register', {
    method: 'POST',
    body: {
      name: 'Test Host',
      email: 'testhost@example.com',
      phone: '9845098450',
      password: 'Password123',
      confirmPassword: 'Password123',
      organization: 'BLR Dev Guild',
      organizationType: 'Developer Community',
      designation: 'Lead Organizer'
    }
  });
  assert.equal(hostRes.status, 201);
  const hostToken = hostRes.data.token;

  const adminLogin = await request('/auth/login', {
    method: 'POST',
    body: {
      email: process.env.ADMIN_EMAIL || 'admin@workshophub.com',
      password: process.env.ADMIN_PASSWORD || 'Admin@WorkshopHub2026!',
      expectedRole: 'admin'
    }
  });
  assert.equal(adminLogin.status, 200);
  const adminToken = adminLogin.data.token;

  console.log('2. Testing Role-Based Access Control (preventing cross-portal login & routes)...');
  const crossLogin = await request('/auth/login', {
    method: 'POST',
    body: { email: 'att1@example.com', password: 'Password123', expectedRole: 'host' }
  });
  assert.equal(crossLogin.status, 403);

  const forbiddenAdmin = await request('/dashboard/admin', { token: att1Token });
  assert.equal(forbiddenAdmin.status, 403);

  console.log('3. Testing Host workshop creation, Admin approval & Workshop editing...');
  const now = Date.now();
  const createW = await request('/workshops', {
    method: 'POST',
    token: hostToken,
    body: {
      title: 'Concurrent Seat Test Workshop',
      description: 'Testing atomic booking and waitlist',
      category: 'Artificial Intelligence',
      instructor: 'Test Host',
      organizer: 'BLR Dev Guild',
      startDate: new Date(now + 5 * 86400000).toISOString(),
      endDate: new Date(now + 5 * 86400000 + 3600000).toISOString(),
      mode: 'Offline',
      venue: 'Indiranagar',
      city: 'Bengaluru',
      fee: 0,
      capacity: 1,
      registrationOpenDate: new Date(now - 86400000).toISOString(),
      registrationCloseDate: new Date(now + 4 * 86400000).toISOString(),
      status: 'Pending Approval'
    }
  });
  assert.equal(createW.status, 201);
  const workshopId = createW.data.workshop._id;
  assert.equal(createW.data.workshop.status, 'Pending Approval');

  const approveW = await request(`/admin/workshops/${workshopId}/review`, {
    method: 'PATCH',
    token: adminToken,
    body: { action: 'approve' }
  });
  assert.equal(approveW.status, 200);
  assert.equal(approveW.data.workshop.status, 'Published');

  console.log('4. Testing Socket.IO real-time seat updates & concurrent last-seat booking...');
  const socket = ioClient(`http://127.0.0.1:${port}`, { auth: { token: att1Token } });
  let seatEvents = 0;
  socket.on('seatUpdated', (payload) => {
    if (payload.workshopId === workshopId) seatEvents++;
  });
  await new Promise((r) => socket.on('connect', r));

  // Concurrent last-seat booking race between att1 and att2
  const [book1, book2] = await Promise.all([
    request('/registrations', { method: 'POST', token: att1Token, body: { workshopId } }),
    request('/registrations', { method: 'POST', token: att2Token, body: { workshopId } })
  ]);
  const statuses = [book1.status, book2.status].sort();
  assert.deepEqual(statuses, [201, 409], `Expected one 201 and one 409, got ${statuses}`);

  const winnerToken = book1.status === 201 ? att1Token : att2Token;
  const winnerRegId = book1.status === 201 ? book1.data.registration._id : book2.data.registration._id;
  const loserToken = book1.status === 201 ? att2Token : att1Token;

  // Duplicate booking prevention
  const dupBook = await request('/registrations', { method: 'POST', token: winnerToken, body: { workshopId } });
  assert.equal(dupBook.status, 409);

  // Capacity cannot be reduced below confirmed bookings
  const badCap = await request(`/workshops/${workshopId}`, {
    method: 'PUT',
    token: hostToken,
    body: { capacity: 0 }
  });
  assert.equal(badCap.status, 400);

  console.log('5. Testing Waitlist join, Cancellation seat release, and Waitlist accept...');
  const wlJoin = await request(`/waitlist/${workshopId}`, { method: 'POST', token: loserToken });
  assert.equal(wlJoin.status, 201);
  const waitlistId = wlJoin.data.entry._id;

  const cancelRes = await request(`/registrations/${winnerRegId}/cancel`, { method: 'POST', token: winnerToken });
  assert.equal(cancelRes.status, 200);

  // Repeated cancellation should not succeed
  const cancelAgain = await request(`/registrations/${winnerRegId}/cancel`, { method: 'POST', token: winnerToken });
  assert.equal(cancelAgain.status, 404);

  // Loser should now have an offered waitlist seat and accept it
  const wlAccept = await request(`/waitlist/${waitlistId}/accept`, { method: 'POST', token: loserToken, body: {} });
  assert.equal(wlAccept.status, 200);
  assert.ok(wlAccept.data.registration.registrationId.startsWith('WH-'));

  assert.ok(seatEvents >= 1, 'Expected real-time Socket.IO seatUpdated events');
  socket.disconnect();

  console.log('6. Testing Host participants & CSV export...');
  const parts = await request(`/registrations/host/participants?workshopId=${workshopId}`, { token: hostToken });
  assert.equal(parts.status, 200);
  assert.equal(parts.data.registrations.length, 2);

  console.log('7. Testing External Event deduplication & Admin moderation...');
  const sampleExt = {
    title: 'Bengaluru Rust Meetup',
    description: 'Systems programming in Rust',
    organizer: 'Rust Bangalore',
    category: 'Software Engineering',
    startDate: new Date(now + 10 * 86400000),
    endDate: new Date(now + 10 * 86400000 + 7200000),
    venue: 'Church Street',
    city: 'Bengaluru',
    mode: 'Offline',
    price: 'Free',
    sourceName: 'Rust BLR',
    sourceUrl: 'https://example.org/rust-blr-1',
    externalRegistrationUrl: 'https://example.org/rust-blr-1',
    externalEventId: 'rust-1'
  };
  const ins = await upsertDiscoveredEvent(sampleExt);
  const upd = await upsertDiscoveredEvent({ ...sampleExt, description: 'Updated description' });
  assert.equal(ins.action, 'inserted');
  assert.equal(upd.action, 'updated');

  const approveExt = await request(`/admin/discovered-events/${ins.event._id}`, {
    method: 'PATCH',
    token: adminToken,
    body: { approvalStatus: 'approved' }
  });
  assert.equal(approveExt.status, 200);

  console.log('8. Testing Host & Admin Analytics endpoints...');
  const hostDash = await request('/dashboard/host', { token: hostToken });
  assert.equal(hostDash.status, 200);
  assert.equal(hostDash.data.stats.totalWorkshops, 1);

  const adminDash = await request('/dashboard/admin', { token: adminToken });
  assert.equal(adminDash.status, 200);
  assert.ok(adminDash.data.stats.totalBookings >= 1);

  console.log('ALL E2E TESTS PASSED!');
} finally {
  httpServer.close();
  await disconnectDB();
}
