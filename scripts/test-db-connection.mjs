import dns from 'node:dns';
try { dns.setServers(['8.8.8.8', '1.1.1.1']); } catch (_) {}

import mongoose from 'mongoose';

const uri = "mongodb+srv://pratheepvgm26_db_user:MMxZ31uUpmaVu3Bz@cluster0.36cjknw.mongodb.net/snehalayaa_admin?retryWrites=true&w=majority&appName=Cluster0";

console.log("Connecting to Atlas snehalayaa_admin directly...");
try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  console.log("SUCCESS! Connected to DB:", mongoose.connection.name);
  const collections = await mongoose.connection.db.listCollections().toArray();
  console.log("Collections:", collections.map(c => c.name));
  for (const c of collections) {
    const count = await mongoose.connection.db.collection(c.name).countDocuments();
    console.log(` - Collection '${c.name}': ${count} documents`);
  }
} catch (err) {
  console.error("Connection notice:", err.message);
} finally {
  await mongoose.disconnect();
}
