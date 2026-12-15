/**
 * Firebase setup for Aruvi Cottages (project: aruvi-cottages).
 *
 * This web config is meant to be public: it only identifies the project.
 * What visitors may read or write is controlled by the Firestore security
 * rules in /firestore.rules — deploy those before going live.
 *
 * Firebase is loaded on demand (dynamic import) so it never slows down the
 * first paint of the website.
 */
import { getApp, getApps, initializeApp } from 'firebase/app';

export const firebaseConfig = {
  apiKey: 'AIzaSyAjJYwQnDWNn6Vh9QrHx4Uk463TGqDTcHs',
  authDomain: 'aruvi-cottages.firebaseapp.com',
  projectId: 'aruvi-cottages',
  storageBucket: 'aruvi-cottages.firebasestorage.app',
  messagingSenderId: '561330017828',
  appId: '1:561330017828:web:0c1ad2787b094337edeab1',
  measurementId: 'G-F59MFXKJC1',
};

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

/** Firestore collection names. */
export const BOOKINGS = 'bookings';
export const ADMINS = 'admins';
/** Public, anonymous copy of each booking's room type, rooms and dates (powers the availability calendar). */
export const HOLDS = 'holds';
