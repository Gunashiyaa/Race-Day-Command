import { getVertexAI, getGenerativeModel } from "@firebase/vertexai-preview";
import { app } from "./firebaseService";
import { VERTEX_AI_CONFIG } from "../config/googleConfig";

/**
 * GOOGLE CLOUD: Vertex AI Service
 * Provides real-time tactical analysis using Gemini 1.5 Flash.
 */

const vertexAI = getVertexAI(app);
const model = getGenerativeModel(vertexAI, { model: VERTEX_AI_CONFIG.model });

/**
 * Analyzes station readiness and provides a tactical recommendation.
 * @param {Array} stations - All stations data.
 * @returns {Promise<Object>} The AI recommendation.
 */
export const analyzeStationReadiness = async (stations, alerts = [], requests = []) => {
  try {
    if (!stations || !Array.isArray(stations)) {
      throw new Error("Stations must be a valid array");
    }
    const summary = stations.map(s => {
      const resStr = s.resources 
        ? `Water:${s.resources.water.val}%, Glucose:${s.resources.glucose.val}%, Refreshments:${s.resources.refreshments.val}%` 
        : '';
      return `${s.name} (Volunteers: ${s.assigned.length}/${s.capacity}${resStr ? `, ${resStr}` : ''})`;
    }).join('\n');

    const alertSummary = alerts.length > 0
      ? `Active Alerts:\n` + alerts.map(a => `- [${a.type}] at ${a.stationName}: ${a.message}`).join('\n')
      : 'No Active Alerts.';

    const requestSummary = requests.length > 0
      ? `Pending Requests:\n` + requests.map(r => `- ${r.stationName} requests ${r.type} (${r.description})`).join('\n')
      : 'No Pending Requests.';

    const prompt = `You are the lead operations AI coordinator for a marathon.
Analyze the following telemetry:
---
STATIONS STATE:
${summary}

${alertSummary}

${requestSummary}
---
Provide a 1-sentence, high-impact tactical recommendation for the Race Director. Focus on resolving the most critical alert or resource shortage first. Keep it actionable and concise.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return { recommendation: response.text() };
  } catch (error) {
    console.warn("[Vertex AI] Using heuristic recommendation engine.", error);
    
    // Better heuristic recommendation depending on active alerts
    if (alerts.some(a => a.type === 'MEDICAL_EMERGENCY')) {
      return { recommendation: "CRITICAL: Medical emergency active. Clear routes for emergency response teams immediately." };
    }
    const resourceShortages = alerts.filter(a => a.type === 'RESOURCE_SHORTAGE');
    if (resourceShortages.length > 0) {
      return { recommendation: `SUPPLY ALERT: Resource shortages detected at ${resourceShortages.map(a => a.stationName).join(', ')}. Dispatch nearest supply team.` };
    }
    const volunteerShortages = alerts.filter(a => a.type === 'VOLUNTEER_SHORTAGE');
    if (volunteerShortages.length > 0) {
      return { recommendation: `PERSONNEL ALERT: Staffing shortage at ${volunteerShortages.map(a => a.stationName).join(', ')}. Use team shifts to redeploy.` };
    }
    return { recommendation: "Maintain current station posture. Telemetry shows optimal operational readiness." };
  }
};
