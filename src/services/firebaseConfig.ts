import firebaseConfig from '../../firebase-applet-config.json';

export const FIREBASE_COLLECTIONS = {
  settings: 'hotelSettings',
  settingsDocId: 'main',
  categories: 'categories',
  items: 'menuItems',
  admins: 'admins',
} as const;

export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.projectId &&
      firebaseConfig.appId &&
      firebaseConfig.firestoreDatabaseId
  );
}

export function getFirebaseSummary() {
  return {
    projectId: firebaseConfig.projectId,
    databaseId: firebaseConfig.firestoreDatabaseId,
    authDomain: firebaseConfig.authDomain,
  };
}
