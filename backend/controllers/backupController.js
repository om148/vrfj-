import { db } from "../config/firebaseAdmin.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const triggerBackup = async (req, res) => {
  try {
    const collections = ['products', 'categories', 'occasions', 'banners', 'orders', 'users', 'feedbacks', 'notifications'];
    const backup = {};

    for (const collectionName of collections) {
      const snapshot = await db.collection(collectionName).get();
      backup[collectionName] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupDir = path.join(__dirname, '../../backups');
    
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    const filename = `backup-${timestamp}.json`;
    const filePath = path.join(backupDir, filename);

    fs.writeFileSync(filePath, JSON.stringify(backup, null, 2));

    res.json({ 
      success: true, 
      message: "Database backup completed successfully!",
      filename,
      timestamp: new Date().toLocaleString()
    });
  } catch (error) {
    console.error("Backup trigger failed:", error);
    res.status(500).json({ error: "Backup failed", details: error.message });
  }
};
