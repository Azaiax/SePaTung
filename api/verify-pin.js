import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  try {
    const projectId = "toko-sepatung"; 
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY || '';
    
    const formattedPrivateKey = rawPrivateKey.replace(/^"|"$/g, '').replace(/\\n/g, '\n');

    if (!clientEmail) {
      throw new Error("FIREBASE_CLIENT_EMAIL tidak ditemukan di file .env");
    }
    if (!formattedPrivateKey || formattedPrivateKey.length < 50) {
      throw new Error("FIREBASE_PRIVATE_KEY tidak ditemukan atau formatnya salah di file .env");
    }

    if (!getApps().length) {
      initializeApp({
        credential: cert({
          projectId: projectId,
          clientEmail: clientEmail,
          privateKey: formattedPrivateKey,
        }),
      });
    }

    
    const { pin } = req.body;
    const validPin = process.env.ADMIN_PIN?.replace(/"/g, '').trim();

    if (!validPin) {
      throw new Error("ADMIN_PIN belum diatur di file .env");
    }

    if (pin === validPin) {
      const customToken = await getAuth().createCustomToken('admin-sepatung');
      return res.status(200).json({ success: true, token: customToken });
    } else {
      return res.status(401).json({ success: false, message: 'PIN Salah. Coba lagi.' });
    }

  } catch (error) {
    console.error('Server API Error:', error);
    return res.status(500).json({ success: false, message: `Error Sistem: ${error.message}` });
  }
}