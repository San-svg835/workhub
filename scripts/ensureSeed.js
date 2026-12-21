import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Workshop, { WORKSHOP_CATEGORIES } from '../models/Workshop.js';
import DiscoveredEvent from '../models/DiscoveredEvent.js';
import PlatformSettings from '../models/PlatformSettings.js';

export async function ensureSeedData() {
  const settingsExists = await PlatformSettings.exists({ key: 'default' });
  if (!settingsExists) {
    await PlatformSettings.create({
      key: 'default',
      requireHostVerification: false,
      requireWorkshopApproval: true,
      syncCronExpression: process.env.DISCOVERY_CRON || '0 */6 * * *',
      syncEnabled: true,
      waitlistOfferMinutes: Number(process.env.WAITLIST_OFFER_MINUTES || 15),
      categories: WORKSHOP_CATEGORIES
    });
  }

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@workshophub.com').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@WorkshopHub2026!';
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: 'WorkshopHub Admin',
      email: adminEmail,
      phone: '9876543210',
      passwordHash: await bcrypt.hash(adminPassword, 12),
      role: 'admin',
      accountStatus: 'active',
      organization: 'WorkshopHub Platform',
      designation: 'Platform Administrator',
      city: 'Bengaluru'
    });
    console.log(`Seeded admin account: ${adminEmail}`);
  }

  // Seed demo host, attendee, and workshops only if workshops collection is completely empty
  const workshopCount = await Workshop.countDocuments();
  if (workshopCount === 0) {
    let host = await User.findOne({ email: 'host@workshophub.com' });
    if (!host) {
      host = await User.create({
        name: 'Aarav Mehta',
        email: 'host@workshophub.com',
        phone: '9845012345',
        passwordHash: await bcrypt.hash('Host@1234', 12),
        role: 'host',
        accountStatus: 'active',
        organization: 'Bengaluru Tech Collective',
        organizationType: 'Tech Community',
        designation: 'Principal Architect',
        hostingExperience: '5+ years organizing developer workshops in Bengaluru',
        city: 'Bengaluru'
      });
    }

    let attendee = await User.findOne({ email: 'attendee@workshophub.com' });
    if (!attendee) {
      attendee = await User.create({
        name: 'Ananya Rao',
        email: 'attendee@workshophub.com',
        phone: '9900112233',
        passwordHash: await bcrypt.hash('Attendee@1234', 12),
        role: 'attendee',
        accountStatus: 'active',
        organization: 'RV College of Engineering',
        department: 'CSE',
        yearOfStudy: 'Third Year',
        designation: 'Student',
        city: 'Bengaluru'
      });
    }

    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;
    const sampleWorkshops = [
      {
        hostId: host._id,
        title: 'Generative AI & Agentic Systems Lab',
        description: 'Hands-on workshop building production RAG pipelines, tool-calling agents, and evaluation harnesses with modern LLM frameworks.',
        category: 'Artificial Intelligence',
        instructor: 'Dr. Naina Kapoor',
        organizer: 'Bengaluru AI Guild',
        image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=80',
        startDate: new Date(now + 7 * day),
        endDate: new Date(now + 7 * day + 6 * 3600 * 1000),
        duration: '6 hours',
        mode: 'Offline',
        venue: '91springboard, Indiranagar',
        city: 'Bengaluru',
        fee: 499,
        capacity: 50,
        availableSeats: 50,
        registrationOpenDate: new Date(now - 5 * day),
        registrationCloseDate: new Date(now + 6 * day),
        status: 'Published',
        isTrending: true,
        tags: ['AI', 'LLM', 'RAG', 'Agents']
      },
      {
        hostId: host._id,
        title: 'Full Stack MERN & Real-Time Architecture',
        description: 'Design scalable MongoDB schemas, atomic booking engines, Socket.IO real-time sync, and React 19 frontends.',
        category: 'Full Stack Development',
        instructor: 'Aarav Mehta',
        organizer: 'Bengaluru Tech Collective',
        image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=900&q=80',
        startDate: new Date(now + 10 * day),
        endDate: new Date(now + 10 * day + 5 * 3600 * 1000),
        duration: '5 hours',
        mode: 'Hybrid',
        venue: 'WeWork Galaxy, Residency Road',
        city: 'Bengaluru',
        fee: 0,
        capacity: 80,
        availableSeats: 80,
        registrationOpenDate: new Date(now - 3 * day),
        registrationCloseDate: new Date(now + 9 * day),
        status: 'Published',
        isTrending: true,
        tags: ['React', 'Node.js', 'MongoDB', 'Socket.IO']
      },
      {
        hostId: host._id,
        title: 'Kubernetes & Cloud Native Security',
        description: 'Zero-trust cluster hardening, container runtime security, and observability with OpenTelemetry.',
        category: 'Cloud Computing',
        instructor: 'Rohan Iyer',
        organizer: 'Cloud Native Bengaluru',
        image: 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?auto=format&fit=crop&w=900&q=80',
        startDate: new Date(now + 14 * day),
        endDate: new Date(now + 14 * day + 6 * 3600 * 1000),
        duration: '6 hours',
        mode: 'Online',
        venue: 'Live Virtual Interactive Stream',
        city: 'Online (India)',
        fee: 0,
        capacity: 120,
        availableSeats: 120,
        registrationOpenDate: new Date(now - 2 * day),
        registrationCloseDate: new Date(now + 13 * day),
        status: 'Published',
        tags: ['Kubernetes', 'Cloud', 'DevSecOps']
      },
      {
        hostId: host._id,
        title: 'AppSec & Ethical Hacking Bootcamp',
        description: 'OWASP Top 10 exploitation labs, API security testing, and defensive coding patterns for web engineers.',
        category: 'Cybersecurity',
        instructor: 'Kabir Malhotra',
        organizer: 'Null Bengaluru Chapter',
        image: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&w=900&q=80',
        startDate: new Date(now + 18 * day),
        endDate: new Date(now + 18 * day + 7 * 3600 * 1000),
        duration: '7 hours',
        mode: 'Offline',
        venue: 'IISc Innovation Centre, Malleswaram',
        city: 'Bengaluru',
        fee: 899,
        capacity: 40,
        availableSeats: 40,
        registrationOpenDate: new Date(now - 1 * day),
        registrationCloseDate: new Date(now + 17 * day),
        status: 'Published',
        tags: ['Security', 'OWASP', 'PenTesting']
      },
      {
        hostId: host._id,
        title: 'Design Systems & UI/UX Engineering',
        description: 'Bridge Figma tokens to accessible Tailwind CSS components with micro-interactions and responsive grids.',
        category: 'UI/UX',
        instructor: 'Maya Sen',
        organizer: 'DesignOps India',
        image: 'https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=900&q=80',
        startDate: new Date(now + 21 * day),
        endDate: new Date(now + 21 * day + 4 * 3600 * 1000),
        duration: '4 hours',
        mode: 'Online',
        venue: 'Live Virtual Workshop',
        city: 'Online (India)',
        fee: 299,
        capacity: 60,
        availableSeats: 60,
        registrationOpenDate: new Date(now - 1 * day),
        registrationCloseDate: new Date(now + 20 * day),
        status: 'Published',
        tags: ['UI/UX', 'Figma', 'Tailwind']
      },
      {
        hostId: host._id,
        title: 'Applied Data Science & Feature Engineering',
        description: 'End-to-end tabular ML pipelines, model interpretability, and deployment with Python and FastAPI.',
        category: 'Data Science',
        instructor: 'Leena Shah',
        organizer: 'PyData Bengaluru',
        image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80',
        startDate: new Date(now + 25 * day),
        endDate: new Date(now + 25 * day + 6 * 3600 * 1000),
        duration: '6 hours',
        mode: 'Offline',
        venue: 'Koramangala Tech Hub',
        city: 'Bengaluru',
        fee: 0,
        capacity: 55,
        availableSeats: 55,
        registrationOpenDate: new Date(now - 1 * day),
        registrationCloseDate: new Date(now + 24 * day),
        status: 'Published',
        tags: ['Python', 'Data Science', 'ML']
      }
    ];

    await Workshop.insertMany(sampleWorkshops);
    console.log(`Seeded ${sampleWorkshops.length} sample workshops`);
  }

  // Ensure a couple of approved discovered events exist for initial public showcase
  const discCount = await DiscoveredEvent.countDocuments();
  if (discCount === 0) {
    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;
    await DiscoveredEvent.insertMany([
      {
        title: 'GDG Bengaluru DevFest Preview',
        description: 'Community-led developer sessions covering Android, Web, Cloud, and Gemini APIs.',
        organizer: 'GDG Bangalore',
        category: 'Developer Conferences',
        startDate: new Date(now + 16 * day),
        endDate: new Date(now + 16 * day + 8 * 3600 * 1000),
        venue: 'NIMHANS Convention Centre',
        city: 'Bengaluru',
        mode: 'Offline',
        price: 'Free',
        imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80',
        sourceName: 'GDG Community',
        sourceUrl: 'https://gdg.community.dev/gdg-bangalore/',
        externalRegistrationUrl: 'https://gdg.community.dev/gdg-bangalore/',
        externalEventId: 'gdg-blr-devfest-preview',
        normalizedKey: 'gdg-community::gdg-blr-devfest-preview',
        approvalStatus: 'approved',
        eventStatus: 'upcoming',
        tags: ['GDG', 'Bengaluru', 'Community']
      },
      {
        title: 'FOSS United Bengaluru Monthly Meetup',
        description: 'Open-source lightning talks, maintainer clinics, and community networking.',
        organizer: 'FOSS United',
        category: 'Software Engineering',
        startDate: new Date(now + 12 * day),
        endDate: new Date(now + 12 * day + 3 * 3600 * 1000),
        venue: 'Church Street Tech Commons',
        city: 'Bengaluru',
        mode: 'Offline',
        price: 'Free',
        imageUrl: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=900&q=80',
        sourceName: 'FOSS United Events',
        sourceUrl: 'https://fossunited.org/events',
        externalRegistrationUrl: 'https://fossunited.org/events',
        externalEventId: 'foss-blr-monthly',
        normalizedKey: 'foss-united::foss-blr-monthly',
        approvalStatus: 'approved',
        eventStatus: 'upcoming',
        tags: ['Open Source', 'Bengaluru']
      }
    ]);
  }
}
