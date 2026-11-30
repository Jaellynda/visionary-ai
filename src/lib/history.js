// Generation history stored in the browser (IndexedDB). Images never leave the
// user's device after generation, and there is no account or remote database.

const DB_NAME = 'visionary-ai';
const STORE = 'generations';

function open() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run(mode, fn) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const result = fn(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(result?.result);
    tx.onerror = () => reject(tx.error);
  });
}

export async function listGenerations() {
  try {
    const all = (await run('readonly', (s) => s.getAll())) || [];
    return all.sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return []; // private browsing or storage disabled: the app still works, just without history
  }
}

export const saveGeneration = (item) => run('readwrite', (s) => s.put(item)).catch(() => {});
export const deleteGeneration = (id) => run('readwrite', (s) => s.delete(id)).catch(() => {});
export const clearGenerations = () => run('readwrite', (s) => s.clear()).catch(() => {});
