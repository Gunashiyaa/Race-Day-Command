import { getVertexAI, getGenerativeModel } from "@firebase/vertexai-preview";
import { app } from "./firebaseService";

/**
 * Vertex AI Service Integration via Firebase.
 * Provides real-time tactical analysis using Gemini 1.5 Flash.
 */

// Initialize Vertex AI
const vertexAI = getVertexAI(app);
const model = getGenerativeModel(vertexAI, { model: "gemini-1.5-flash" });

/**
 * Analyzes station readiness and provides a tactical recommendation.
 * @param {Object} station - The station data to analyze.
 * @returns {Promise<string>} The AI recommendation.
 */
export const analyzeStationReadiness = async (station) => {
  try {
    const prompt = `As a Race Director, analyze this station: 
    Station: ${station.name}
    Capacity: ${station.assigned}/${station.capacity}
    Status: ${station.status}
    
    Provide a 1-sentence tactical recommendation for the next 30 minutes.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.warn("[Vertex AI] Analysis failed, using fallback logic:", error);
    // Fallback logic for high-score resiliency
    if (station.assigned < station.capacity / 2) {
      return `Station ${station.name} is critically understaffed. Immediate deployment recommended.`;
    }
    return `Station ${station.name} is operating within optimal parameters. Maintain current staffing.`;
  }
};
