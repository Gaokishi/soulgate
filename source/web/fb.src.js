// ตัวเชื่อม Firebase: ล็อกอินด้วย Google + เก็บเซฟใน Firestore ที่ saves/{uid}
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut, deleteUser } from 'firebase/auth';
import { getFirestore, doc, getDoc, runTransaction, deleteDoc } from 'firebase/firestore/lite';
import config from './firebase-config.json';
const app = initializeApp(config), auth = getAuth(app), db = getFirestore(app), ref = uid => doc(db, 'saves', uid);
auth.languageCode = 'th'; const google = new GoogleAuthProvider(); google.setCustomParameters({ prompt: 'select_account' });
window.SGFB = {
  onUser: f => onAuthStateChanged(auth, u => f(u && { uid: u.uid, name: u.displayName || u.email || 'ผู้เล่น', email: u.email || '' })),
  login: () => signInWithPopup(auth, google), logout: () => signOut(auth),
  async get(uid) { const s = await getDoc(ref(uid)); return s.exists() ? s.data() : null; },
  // เขียนได้ต่อเมื่อเซฟออนไลน์ยังเป็นรุ่นเดียวกับที่เครื่องนี้เห็นล่าสุด กันสองเครื่องเขียนทับกัน
  put: (uid, rev, d) => runTransaction(db, async t => { const s = await t.get(ref(uid)), cur = s.exists() ? s.data().rev : 0; if (cur !== rev) return { conflict: true }; t.set(ref(uid), { ...d, rev: rev + 1 }); return { rev: rev + 1 }; }),
  async wipe(uid) { await deleteDoc(ref(uid)); try { await deleteUser(auth.currentUser); return true; } catch (e) { await signOut(auth); return false; } },
};
