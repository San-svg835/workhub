import mongoose from 'mongoose';

let memoryServer = null;

export async function connectDB() {
  mongoose.set('strictQuery', true);
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/workshophub';
  const useInMemory = process.env.USE_IN_MEMORY_DB || 'auto';

  if (useInMemory !== 'true') {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
      console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
      return;
    } catch (err) {
      if (useInMemory !== 'auto' || process.env.NODE_ENV === 'production') {
        throw err;
      }
      console.warn(`Local MongoDB unreachable (${err.message}). Starting embedded MongoMemoryServer for development...`);
    }
  }

  const { MongoMemoryServer } = await import('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create({
    instance: { dbName: 'workshophub' }
  });
  const memUri = memoryServer.getUri();
  await mongoose.connect(memUri);
  console.log(`MongoDB (in-memory) connected: ${memUri}`);
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
