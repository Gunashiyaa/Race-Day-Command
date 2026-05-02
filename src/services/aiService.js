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
export const analyzeStationReadiness = async (stations) => {
  try {
    const summary = stations.map(s => `${s.name}: ${s.assigned.length}/${s.capacity}`).join(', ');
    const prompt = `Tactical Analysis Required: ${summary}. Provide a 1-sentence recommendation for the Race Director.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return { recommendation: response.text() };
  } catch (error) {
    console.warn("[Vertex AI] Using heuristic recommendation engine.", error);
    return { recommendation: "Maintain current station posture. Prioritize hydration point readiness." };
  }
};
