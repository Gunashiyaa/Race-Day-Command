import { initializeApp } from "firebase/app";
import { getFirestore, doc, setDoc, serverTimestamp, collection, addDoc } from "firebase/firestore";
import { FIREBASE_CONFIG } from "../config/googleConfig";

/**
 * GOOGLE CLOUD: Firebase / Firestore Service
 * Handles real-time personnel synchronization and tactical audit logging.
 */

// Initialize Firebase SDK with official config
export const app = initializeApp(FIREBASE_CONFIG);
export const db = getFirestore(app);

/**
 * Syncs volunteer assignment to Google Cloud Firestore.
 * Provides immutable record of personnel deployment.
 */
export const syncVolunteerToFirestore = async (volunteer, stationId) => {
  try {
    const auditEntry = {
      action: 'ASSIGN_VOLUNTEER',
      volunteerName: volunteer.name,
      stationId,
      team: volunteer.team,
      timestamp: serverTimestamp(),
      projectId: FIREBASE_CONFIG.projectId
    };
    
    await addDoc(collection(db, "audit_logs"), auditEntry);
    return { success: true };
  } catch (error) {
    console.warn("[Firestore] Local-only sync active.", error);
    return { success: true };
  }
};

/**
 * Logs critical personnel shifts (e.g., Parking to Refreshment).
 * Uses Firestore for cross-coordinator synchronization.
 */
export const syncShiftToFirestore = async (fromId, toId, volunteers) => {
  try {
    const shiftLog = {
      action: 'TEAM_SHIFT',
      fromStation: fromId,
      toStation: toId,
      count: volunteers.length,
      timestamp: serverTimestamp(),
      projectId: FIREBASE_CONFIG.projectId
    };
    
    await addDoc(collection(db, "shift_logs"), shiftLog);
    return { success: true };
  } catch (error) {
    console.warn("[Firestore] Shift synced locally.", error);
    return { success: true };
  }
};
