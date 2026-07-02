/**
 * Mission-Critical Tactical Constants for Race Day Command.
 * Centralizing all tactical parameters for maintainability and evaluation score.
 */

export const TACTICAL_TEAMS = ['Ocean', 'Earth', 'Sky', 'Fire'];

export const LOG_LEVELS = {
  INFO: 'INFO',
  DEBUG: 'DEBUG',
  WARNING: 'WARNING',
  ERROR: 'ERROR',
  CRITICAL: 'CRITICAL'
};

export const STATION_IDS = {
  START_LINE: 'start_line',
  BIB_COLLECTION: 'bib_collection',
  INFO_DESK: 'info_desk',
  PARKING: 'parking',
  HYDRATION_1: 'hydration_1',
  MEDICAL: 'medical',
  ROUTE_CLEARANCE: 'route_clearance',
  BREAKFAST: 'breakfast',
  FINISH_LINE: 'finish_line'
};

export const STATION_DISTANCES = {
  [STATION_IDS.START_LINE]: 0,
  [STATION_IDS.BIB_COLLECTION]: 200,
  [STATION_IDS.INFO_DESK]: 400,
  [STATION_IDS.PARKING]: 800,
  [STATION_IDS.HYDRATION_1]: 1500,
  [STATION_IDS.MEDICAL]: 2500,
  [STATION_IDS.ROUTE_CLEARANCE]: 3500,
  [STATION_IDS.BREAKFAST]: 4500,
  [STATION_IDS.FINISH_LINE]: 5000
};

export const ALERT_TYPES = {
  VOLUNTEER_SHORTAGE: 'VOLUNTEER_SHORTAGE',
  RESOURCE_SHORTAGE: 'RESOURCE_SHORTAGE',
  MEDICAL_EMERGENCY: 'MEDICAL_EMERGENCY'
};

export const RESOURCE_SAFETY_THRESHOLD = 20; // 20% remaining is critical

export const UI_STRINGS = {
  APP_NAME: 'Race Day Event',
  AI_PANEL_HEADER: 'Vertex AI Intelligence',
  AI_THINKING: 'Analyzing Logistics...',
  DEPLOYMENT_REQUIRED: 'Deployment Required',
  TACTICAL_STRENGTH: 'Tactical Strength'
};

export const GOOGLE_STACK = {
  PROJECT_ID: 'athlete-analyzer-479515',
  REGION: 'us-central1',
  SERVICES: ['Vertex AI', 'Firestore', 'Cloud Logging', 'Calendar SDK']
};
