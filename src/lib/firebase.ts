import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  doc,
  onSnapshot,
  runTransaction,
  setDoc,
  getDoc,
} from 'firebase/firestore';
import { FIREBASE_CONFIG } from '../config';
import { Championship, EMPTY_CHAMPIONSHIP } from '../types';

const app = initializeApp(FIREBASE_CONFIG);
const db = getFirestore(app);

const DOC_REF = doc(db, 'championships', 'current');

export function subscribeToChampionship(
  callback: (data: Championship) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    DOC_REF,
    (snapshot) => {
      if (snapshot.exists()) {
        callback(snapshot.data() as Championship);
      } else {
        callback(EMPTY_CHAMPIONSHIP);
      }
    },
    onError,
  );
}

export async function updateChampionship(
  updateFn: (current: Championship) => Championship,
): Promise<void> {
  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(DOC_REF);
    const current = snapshot.exists()
      ? (snapshot.data() as Championship)
      : EMPTY_CHAMPIONSHIP;
    const updated = updateFn(current);
    transaction.set(DOC_REF, { ...updated, updatedAt: Date.now() });
  });
}

export async function initializeChampionship(): Promise<void> {
  const snapshot = await getDoc(DOC_REF);
  if (!snapshot.exists()) {
    await setDoc(DOC_REF, { ...EMPTY_CHAMPIONSHIP, updatedAt: Date.now() });
  }
}

export async function resetChampionship(): Promise<void> {
  await setDoc(DOC_REF, { ...EMPTY_CHAMPIONSHIP, updatedAt: Date.now() });
}

export async function importChampionship(data: Championship): Promise<void> {
  await setDoc(DOC_REF, { ...data, updatedAt: Date.now() });
}
