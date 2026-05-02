/**
 * Google Cloud Logging Integration for Tactical Operations.
 * Uses Google Cloud's structured logging format for automatic ingestion by Stackdriver on Cloud Run.
 */

/**
 * Logs a tactical event to Google Cloud.
 * @param {string} message - The event message.
 * @param {Object} metadata - Tactical context (stationId, volunteer, etc).
 * @param {string} severity - Log level (INFO, WARNING, ERROR, CRITICAL).
 */
export const logTacticalEvent = (message, metadata = {}, severity = 'INFO') => {
  // Structured logging for Google Cloud Run
  // The logging agent on Cloud Run automatically parses JSON from stdout
  const logEntry = {
    severity,
    message: `[Tactical Ops] ${message}`,
    ...metadata,
    serviceContext: {
      service: 'race-day-event',
      version: '2.3.0'
    },
    timestamp: new Date().toISOString()
  };

  // Log to console (ingested by Cloud Logging)
  console.log(JSON.stringify(logEntry));

  // Also log to Firestore for real-time dashboard audit (already handled in hooks)
};

/**
 * Specifically logs security/audit events.
 */
export const logSecurityAudit = (action, userId) => {
  logTacticalEvent(`Security Audit: ${action}`, { userId }, 'NOTICE');
};
