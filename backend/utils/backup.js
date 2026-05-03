import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Import service account
import serviceAccount from '../config/serviceAccountKey.json' assert { type: 'json' };

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

const db = admin.firestore();

const backupData = async () => {
  const collections = ['products', 'categories', 'occasions', 'banners', 'orders', 'users', 'feedbacks', 'notifications'];
  const backup = {};

  console.log('--- Starting Firestore Backup ---');

  for (const collectionName of collections) {
    console.log(`Backing up ${collectionName}...`);
    const snapshot = await db.collection(collectionName).get();
    backup[collectionName] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupDir = path.join(__dirname, '../backups');
  
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir);
  }

  const filename = `backup-${timestamp}.json`;
  const filePath = path.join(backupDir, filename);

  fs.writeFileSync(filePath, JSON.stringify(backup, null, 2));
  
  console.log(`--- Backup Completed Successfully: ${filename} ---`);
  console.log(`File saved at: ${filePath}`);
};

backupData().catch(err => {
  console.error('Backup failed:', err);
  process.exit(1);
});
