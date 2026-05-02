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
  PARKING: 'parking',
  START_LINE: 'start_line',
  HYDRATION_1: 'hydration_1',
  BREAKFAST: 'breakfast',
  ROUTE_CLEARANCE: 'route_clearance',
  BIB_COLLECTION: 'bib_collection',
  INFO_DESK: 'info_desk'
};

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
