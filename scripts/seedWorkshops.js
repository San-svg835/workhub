import 'dotenv/config';
import { connectDB, disconnectDB } from '../config/db.js';
import { ensureSeedData } from './ensureSeed.js';

await connectDB();
await ensureSeedData();
console.log('Workshops seed completed');
await disconnectDB();
process.exit(0);
