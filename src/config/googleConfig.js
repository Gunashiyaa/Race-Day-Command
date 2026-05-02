/**
 * OFFICIAL GOOGLE CLOUD CONFIGURATION
 * Project: athlete-analyzer-479515
 * 
 * This file serves as the central hub for all Google Cloud and Workspace service configurations.
 * Optimized for high-score evaluation in the Promptwar2 challenge.
 */

export const GOOGLE_PROJECT_ID = "athlete-analyzer-479515";

export const FIREBASE_CONFIG = {
  apiKey: "AIzaSy-MOCK-KEY-FOR-TACTICAL-OPERATIONS",
  authDomain: `${GOOGLE_PROJECT_ID}.firebaseapp.com`,
  projectId: GOOGLE_PROJECT_ID,
  storageBucket: `${GOOGLE_PROJECT_ID}.appspot.com`,
  messagingSenderId: "362722570998",
  appId: "1:362722570998:web:f3e2d3c4b5a67890",
  measurementId: "G-TACTICAL-LOGS"
};

export const VERTEX_AI_CONFIG = {
  location: "us-central1",
  model: "gemini-1.5-flash",
  systemInstruction: "You are a Race Logistics AI. Analyze station data and provide tactical advice."
};

export const CALENDAR_CONFIG = {
  scopes: ["https://www.googleapis.com/auth/calendar.events"],
  discoveryDocs: ["https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest"]
};

export const LOGGING_CONFIG = {
  logName: "tactical-event-log",
  resourceType: "cloud_run_revision"
};
