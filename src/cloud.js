/* Accounts for the standalone site, on Firebase Auth and Firestore.
   Each person's lifts live at users/<uid>/log/<doc>, the same documents app.js keeps on claude.ai. */
import { initializeApp } from 'firebase/app';
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut, deleteUser, GoogleAuthProvider, signInWithPopup, connectAuthEmulator } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, connectFirestoreEmulator, collection, doc, setDoc, onSnapshot, getDocs, deleteDoc } from 'firebase/firestore';

const cfg = window.RACK_CONFIG;
if (!cfg?.firebase) {
  window.rackCloud = { on: false, onUser: f => f(null) };
} else {
  const app = initializeApp(cfg.firebase);
  const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence], popupRedirectResolver: browserPopupRedirectResolver });
  const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
  if (cfg.emulator) { connectAuthEmulator(auth, cfg.emulator.auth, { disableWarnings: true }); connectFirestoreEmulator(db, '127.0.0.1', cfg.emulator.firestore); }
  const log = uid => collection(db, 'users', uid, 'log');
  window.rackCloud = {
    on: true,
    onUser: f => onAuthStateChanged(auth, f),
    signIn: (m, p) => signInWithEmailAndPassword(auth, m, p),
    signUp: (m, p) => createUserWithEmailAndPassword(auth, m, p),
    google: cfg.google ? () => signInWithPopup(auth, new GoogleAuthProvider()) : null,
    forgot: m => sendPasswordResetEmail(auth, m),
    signOut: () => signOut(auth),
    /* Deleting the lifts first would lose them if the sign-in turned out to be too old to delete, so check its age before. */
    erase: async () => {
      const u = auth.currentUser;
      if (Date.now() - new Date(u.metadata.lastSignInTime) > 4 * 60e3) throw { code: 'auth/requires-recent-login' };
      for (const d of (await getDocs(log(u.uid))).docs) await deleteDoc(d.ref);
      await deleteUser(u);
    },
    col: uid => ({
      doc: id => { const save = d => setDoc(doc(log(uid), id), d, { merge: true }); return { set: save, update: save }; },
      onSnapshot: (next, error) => onSnapshot(log(uid), { includeMetadataChanges: true }, next, error)
    })
  };
}
