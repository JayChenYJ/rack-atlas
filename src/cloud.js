/* Accounts for the standalone site, on Firebase Auth and Firestore.
   Each person's lifts live at users/<uid>/log/<doc>, the same documents app.js keeps on claude.ai. */
import { initializeApp } from 'firebase/app';
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut, deleteUser, GoogleAuthProvider, signInWithPopup, connectAuthEmulator } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, connectFirestoreEmulator, collection, doc, setDoc, onSnapshot, getDoc, getDocs, deleteDoc, updateDoc, query, where, writeBatch, arrayUnion, arrayRemove } from 'firebase/firestore';
import { getFirestore as getLite, connectFirestoreEmulator as liteEmulator, doc as liteDoc, getDoc as liteGet } from 'firebase/firestore/lite';

const cfg = window.RACK_CONFIG;
if (!cfg?.firebase) {
  window.rackCloud = { on: false, onUser: f => f(null) };
} else {
  const app = initializeApp(cfg.firebase);
  /* On phones, naming Google's sign-in window here makes Firebase load it, and wait for it, before saying who is signed in: a second
     or more on every start. So it is only named when nobody was signed in last time. Signing in needs it loaded before the tap. */
  const been = (() => { try { return !!localStorage.getItem('aft-in'); } catch { return false; } })(), remember = u => { try { u ? localStorage.setItem('aft-in', '1') : localStorage.removeItem('aft-in'); } catch {} };
  const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence], ...(been ? {} : { popupRedirectResolver: browserPopupRedirectResolver }) });
  const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
  if (cfg.emulator) { connectAuthEmulator(auth, cfg.emulator.auth, { disableWarnings: true }); connectFirestoreEmulator(db, '127.0.0.1', cfg.emulator.firestore); liteEmulator(getLite(app), '127.0.0.1', cfg.emulator.firestore); }
  const log = uid => collection(db, 'users', uid, 'log');
  const share = u => doc(db, 'share', u), nameDoc = n => doc(db, 'names', n), link = id => doc(db, 'links', id), pair = (a, b) => a < b ? a + '_' + b : b + '_' + a;
  /* A listener can say a page doesn't exist when it does: the saved copy may be out of date, and then no correction follows.
     So "doesn't exist" is always checked straight with the server, past the saved copy, and retried while offline. */
  const direct = async uid => { const d = await liteGet(liteDoc(getLite(app), 'share', uid)); return d.exists() ? d.data() : null; };
  const page = (uid, next, fail) => {
    let n = 0, live = true;
    const check = async (i, wait) => { try { const v = await direct(uid); if (live && i === n) next(v, false); } catch (e) { if (!live || i !== n) return; if (e?.code === 'permission-denied') fail(e); else setTimeout(() => { if (live && i === n) check(i, Math.min(wait * 2, 60e3)); }, wait); } };
    const off = onSnapshot(share(uid), d => { n++; if (d.exists()) next(d.data(), d.metadata.fromCache); else check(n, 2000); }, fail);
    return () => { live = false; off(); };
  };
  const mine = uid => query(collection(db, 'links'), where('users', 'array-contains', uid));
  /* Friends. share/<uid> is what a person shows accepted friends; firestore.rules decides who can read what. */
  const friends = {
    watch: (uid, onMe, onLinks, fail) => {
      const a = page(uid, onMe, fail);
      const b = onSnapshot(mine(uid), { includeMetadataChanges: true }, s => onLinks(s.docs.map(d => ({ ...d.data(), id: d.id, wait: d.metadata.hasPendingWrites })), s.metadata.fromCache), fail);
      return () => { a(); b(); };
    },
    see: page,
    /* Sessions for chosen people only: the ones you planned and the ones you were picked for. */
    plans: (uid, next, fail) => {
      const got = [null, null], on = (q, i) => onSnapshot(q, s => { got[i] = s.docs.map(d => ({ ...d.data(), i: d.id })); if (got[0] && got[1]) next([...got[0], ...got[1]]); }, fail);
      const a = on(query(collection(db, 'plans'), where('by', '==', uid)), 0), b = on(query(collection(db, 'plans'), where('to', 'array-contains', uid)), 1); return () => { a(); b(); };
    },
    invite: (i, d) => setDoc(doc(db, 'plans', i), { ...d, in: [] }), uninvite: i => deleteDoc(doc(db, 'plans', i)),
    going: (i, uid, yes) => updateDoc(doc(db, 'plans', i), { in: yes ? arrayUnion(uid) : arrayRemove(uid) }),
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
      for (const q of [where('by', '==', uid), where('to', 'array-contains', uid)]) for (const d of await getDocs(query(collection(db, 'plans'), q)).then(s => s.docs, () => [])) await (d.data().by === uid ? deleteDoc(d.ref) : updateDoc(d.ref, { in: arrayRemove(uid) })).catch(() => {});
      const n = (await direct(uid))?.name || known.name; if (n) { const b = writeBatch(db); b.delete(nameDoc(n)); b.delete(share(uid)); await b.commit(); }
      for (const i of new Set([...(await getDocs(mine(uid))).docs.map(d => d.id), ...known.links || []])) await deleteDoc(link(i)).catch(e => { if (e?.code !== 'permission-denied') throw e; });
    }
  };
  window.rackCloud = {
    on: true, friends,
    been, onUser: f => onAuthStateChanged(auth, u => { remember(u); f(u); }),
    signIn: (m, p) => signInWithEmailAndPassword(auth, m, p),
    signUp: (m, p) => createUserWithEmailAndPassword(auth, m, p),
    google: cfg.google ? () => signInWithPopup(auth, new GoogleAuthProvider(), browserPopupRedirectResolver) : null,
    forgot: m => sendPasswordResetEmail(auth, m),
    signOut: () => signOut(auth),
    /* Deleting the lifts first would lose them if the sign-in turned out to be too old to delete, so check its age before. */
    /* The notification sender (push/worker.js): its public key, and passing one message to a friend. */
    push: cfg.push || '', pushKey: async () => { const r = await fetch(cfg.push + '/key'); if (!r.ok) throw { code: 'push' }; return r.text(); },
    ring: m => window.rackCloud.tell('/send', m), rest: m => window.rackCloud.tell('/rest', m), remind: (list, gone) => window.rackCloud.tell('/plan', { list, gone }),
    tell: async (to, m) => { const r = await fetch(cfg.push + to, { method: 'POST', keepalive: true, headers: { Authorization: 'Bearer ' + await auth.currentUser.getIdToken(), 'Content-Type': 'application/json' }, body: JSON.stringify(m) }); return r.status; },
    /* Feedback about the app. Your sign-in goes along only when you choose to send it with your username. */
    note: async (m, named) => { const r = await fetch(cfg.push + '/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(named && auth.currentUser ? { Authorization: 'Bearer ' + await auth.currentUser.getIdToken() } : {}) }, body: JSON.stringify(m) }); if (!r.ok) throw { code: r.status }; return r.text(); },
    notes: async (ids, key) => { const r = await fetch(cfg.push + '/feedback' + (key ? '' : '?ids=' + ids.join(',')), key ? { headers: { Authorization: 'Bearer ' + key } } : {}); if (!r.ok) throw { code: r.status }; return r.json(); },
    mark: async (m, key) => { const r = await fetch(cfg.push + '/feedback/mark', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key }, body: JSON.stringify(m) }); if (!r.ok) throw { code: r.status }; },
    /* Figures people count at an outlet: what everyone is shown, sending yours, and the owner's yes or no. */
    facts: async key => { const r = await fetch(cfg.push + (key ? '/facts/all' : '/facts'), key ? { headers: { Authorization: 'Bearer ' + key } } : {}); if (!r.ok) throw { code: r.status }; return r.json(); },
    count: async (g, f, named) => { const r = await fetch(cfg.push + '/facts', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(named && auth.currentUser ? { Authorization: 'Bearer ' + await auth.currentUser.getIdToken() } : {}) }, body: JSON.stringify({ g, f }) }); if (!r.ok) throw { code: r.status }; },
    settle: async (m, key) => { const r = await fetch(cfg.push + '/facts/mark', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key }, body: JSON.stringify(m) }); if (!r.ok) throw { code: r.status }; },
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
