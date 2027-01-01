/* Accounts for the standalone site, on Firebase Auth and Firestore.
   Each person's lifts live at users/<uid>/log/<doc>, the same documents app.js keeps on claude.ai. */
import { initializeApp } from 'firebase/app';
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut, deleteUser, GoogleAuthProvider, signInWithPopup, connectAuthEmulator } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, connectFirestoreEmulator, collection, doc, setDoc, onSnapshot, getDoc, getDocs, deleteDoc, updateDoc, query, where, writeBatch } from 'firebase/firestore';

const cfg = window.RACK_CONFIG;
if (!cfg?.firebase) {
  window.rackCloud = { on: false, onUser: f => f(null) };
} else {
  const app = initializeApp(cfg.firebase);
  const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence], popupRedirectResolver: browserPopupRedirectResolver });
  const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
  if (cfg.emulator) { connectAuthEmulator(auth, cfg.emulator.auth, { disableWarnings: true }); connectFirestoreEmulator(db, '127.0.0.1', cfg.emulator.firestore); }
  const log = uid => collection(db, 'users', uid, 'log');
  const share = u => doc(db, 'share', u), nameDoc = n => doc(db, 'names', n), link = id => doc(db, 'links', id), pair = (a, b) => a < b ? a + '_' + b : b + '_' + a;
  const mine = uid => query(collection(db, 'links'), where('users', 'array-contains', uid));
  /* Friends. share/<uid> is what a person shows accepted friends; firestore.rules decides who can read what. */
  const friends = {
    watch: (uid, onMe, onLinks, fail) => {
      const a = onSnapshot(share(uid), d => onMe(d.exists() ? d.data() : null, d.metadata.fromCache), fail);
      const b = onSnapshot(mine(uid), { includeMetadataChanges: true }, s => onLinks(s.docs.map(d => ({ ...d.data(), id: d.id, wait: d.metadata.hasPendingWrites })), s.metadata.fromCache), fail);
      return () => { a(); b(); };
    },
    see: (uid, next, fail) => onSnapshot(share(uid), d => next(d.exists() ? d.data() : null), fail),
    find: async n => { const d = await getDoc(nameDoc(n)); return d.exists() ? d.data() : null; },
    hide: (n, hidden) => updateDoc(nameDoc(n), { hidden }),
    /* The code in this person's invite link. A fresh one stops every link sent before. */
    code: async (uid, fresh) => { const r = doc(db, 'invites', uid); if (!fresh) { const d = await getDoc(r); if (d.exists()) return d.data().code; } const A = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789', code = [...crypto.getRandomValues(new Uint8Array(20))].map(b => A[b % A.length]).join(''); await setDoc(r, { code }); return code; },
    join: (uid, n, to, toName, code, known) => known ? updateDoc(link(pair(uid, to)), { ok: true, no: false, code }) : setDoc(link(pair(uid, to)), { users: [uid, to].sort(), names: { [uid]: n, [to]: toName }, from: uid, ok: true, no: false, at: Date.now(), code }),
    /* The name and the page it belongs to change together, so nobody can hold two or take one that's in use. */
    claim: (uid, n, old, data, hidden) => { const b = writeBatch(db); b.set(nameDoc(n), hidden ? { uid, hidden } : { uid }); b.set(share(uid), { ...data, name: n }); if (old) b.delete(nameDoc(old)); return b.commit(); },
    publish: (uid, data) => setDoc(share(uid), data),
    ask: (uid, n, to, toName) => setDoc(link(pair(uid, to)), { users: [uid, to].sort(), names: { [uid]: n, [to]: toName }, from: uid, ok: false, no: false, at: Date.now() }),
    answer: (id, ok) => updateDoc(link(id), { ok, no: !ok }),
    drop: id => deleteDoc(link(id)),
    /* `known` is what the app already has on screen. A read can briefly come back empty, and nothing may be left behind. */
    leave: async (uid, known = {}) => {
      await deleteDoc(doc(db, 'invites', uid)).catch(() => {});
      const s = await getDoc(share(uid)), n = s.data()?.name || known.name; if (n) { const b = writeBatch(db); b.delete(nameDoc(n)); b.delete(share(uid)); await b.commit(); }
      for (const i of new Set([...(await getDocs(mine(uid))).docs.map(d => d.id), ...known.links || []])) await deleteDoc(link(i)).catch(e => { if (e?.code !== 'permission-denied') throw e; });
    }
  };
  window.rackCloud = {
    on: true, friends,
    onUser: f => onAuthStateChanged(auth, f),
    signIn: (m, p) => signInWithEmailAndPassword(auth, m, p),
    signUp: (m, p) => createUserWithEmailAndPassword(auth, m, p),
    google: cfg.google ? () => signInWithPopup(auth, new GoogleAuthProvider()) : null,
    forgot: m => sendPasswordResetEmail(auth, m),
    signOut: () => signOut(auth),
    /* Deleting the lifts first would lose them if the sign-in turned out to be too old to delete, so check its age before. */
    erase: async known => {
      const u = auth.currentUser;
      if (Date.now() - new Date(u.metadata.lastSignInTime) > 4 * 60e3) throw { code: 'auth/requires-recent-login' };
      try { await friends.leave(u.uid, known); } catch (e) { if (e?.code !== 'permission-denied') throw e; }
      for (const i of new Set([...(await getDocs(log(u.uid))).docs.map(d => d.id), ...known?.logs || []])) await deleteDoc(doc(log(u.uid), i));
      await deleteUser(u);
    },
    col: uid => ({
      doc: id => { const save = d => setDoc(doc(log(uid), id), d, { merge: true }); return { set: save, update: save }; },
      onSnapshot: (next, error) => onSnapshot(log(uid), { includeMetadataChanges: true }, next, error)
    })
  };
}
