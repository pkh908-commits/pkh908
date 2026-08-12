import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  orderBy,
  getDocs
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { DailyLog, ShiftConfig, IdeaNote } from '../types';

// Initialize Firebase App
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Firestore with specific databaseId if provided
export const db = firebaseConfig.firestoreDatabaseId 
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId) 
  : getFirestore(app);

// Collection References
const DAILY_LOGS_COLLECTION = 'daily_logs';
const SHIFT_CONFIG_COLLECTION = 'shift_configs';
const IDEA_NOTES_COLLECTION = 'idea_notes';
const SINGLE_SHIFT_DOC_ID = 'main_shift_config';

// -------------------------------------------------------------
// Shift Config Firebase Functions
// -------------------------------------------------------------

export const saveShiftConfigToCloud = async (config: ShiftConfig): Promise<void> => {
  try {
    const docRef = doc(db, SHIFT_CONFIG_COLLECTION, SINGLE_SHIFT_DOC_ID);
    await setDoc(docRef, config, { merge: true });
  } catch (error) {
    console.error('Error saving shift config to Firestore:', error);
    throw error;
  }
};

export const subscribeShiftConfig = (
  onUpdate: (config: ShiftConfig) => void,
  onError?: (err: Error) => void
) => {
  const docRef = doc(db, SHIFT_CONFIG_COLLECTION, SINGLE_SHIFT_DOC_ID);
  return onSnapshot(
    docRef,
    (snapshot) => {
      if (snapshot.exists()) {
        onUpdate(snapshot.data() as ShiftConfig);
      }
    },
    (err) => {
      console.warn('Firestore shift config subscription warning:', err);
      if (onError) onError(err);
    }
  );
};

// -------------------------------------------------------------
// Daily Logs Firebase Functions
// -------------------------------------------------------------

export const saveDailyLogToCloud = async (log: DailyLog): Promise<void> => {
  try {
    // Use date or id as doc ID
    const docId = log.id || log.date;
    const docRef = doc(db, DAILY_LOGS_COLLECTION, docId);
    await setDoc(docRef, { ...log, id: docId }, { merge: true });
  } catch (error) {
    console.error('Error saving daily log to Firestore:', error);
    throw error;
  }
};

export const deleteDailyLogFromCloud = async (logId: string): Promise<void> => {
  try {
    const docRef = doc(db, DAILY_LOGS_COLLECTION, logId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error deleting daily log from Firestore:', error);
    throw error;
  }
};

export const subscribeDailyLogs = (
  onUpdate: (logs: DailyLog[]) => void,
  onError?: (err: Error) => void
) => {
  const q = query(collection(db, DAILY_LOGS_COLLECTION), orderBy('date', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const logs: DailyLog[] = [];
      snapshot.forEach((docSnap) => {
        logs.push({ ...docSnap.data(), id: docSnap.id } as DailyLog);
      });
      onUpdate(logs);
    },
    (err) => {
      console.warn('Firestore daily logs subscription warning:', err);
      if (onError) onError(err);
    }
  );
};

// -------------------------------------------------------------
// Idea Notes Firebase Functions
// -------------------------------------------------------------

export const saveIdeaNoteToCloud = async (idea: IdeaNote): Promise<void> => {
  try {
    const docRef = doc(db, IDEA_NOTES_COLLECTION, idea.id);
    await setDoc(docRef, idea, { merge: true });
  } catch (error) {
    console.error('Error saving idea note to Firestore:', error);
    throw error;
  }
};

export const deleteIdeaNoteFromCloud = async (ideaId: string): Promise<void> => {
  try {
    const docRef = doc(db, IDEA_NOTES_COLLECTION, ideaId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error deleting idea note from Firestore:', error);
    throw error;
  }
};

export const subscribeIdeaNotes = (
  onUpdate: (ideas: IdeaNote[]) => void,
  onError?: (err: Error) => void
) => {
  const q = query(collection(db, IDEA_NOTES_COLLECTION), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const ideas: IdeaNote[] = [];
      snapshot.forEach((docSnap) => {
        ideas.push({ ...docSnap.data(), id: docSnap.id } as IdeaNote);
      });
      onUpdate(ideas);
    },
    (err) => {
      console.warn('Firestore idea notes subscription warning:', err);
      if (onError) onError(err);
    }
  );
};
