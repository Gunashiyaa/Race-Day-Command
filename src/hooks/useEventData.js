import { useState, useCallback, useMemo, useEffect } from 'react';
import { syncVolunteerToFirestore, syncShiftToFirestore } from '../services/firebaseService';
import { analyzeStationReadiness } from '../services/aiService';
import { scheduleTacticalShift } from '../services/calendarService';
import { logTacticalEvent } from '../services/loggingService';
import { STATION_IDS, LOG_LEVELS, TACTICAL_TEAMS } from '../utils/constants';

/**
 * @typedef {Object} Volunteer
 * @property {string} id - Unique identifier for the volunteer
 * @property {string} name - Full name of the volunteer
 * @property {string} team - Assigned team (Ocean, Earth, Sky, Fire)
 * @property {string} timestamp - ISO timestamp of assignment
 */

/**
 * @typedef {Object} Station
 * @property {string} id - Station identifier
 * @property {string} name - Human-readable station name
 * @property {number} capacity - Maximum personnel capacity
 * @property {Volunteer[]} assigned - List of currently assigned volunteers
 * @property {string} [shiftsTo] - Destination station ID for shifts
 * @property {string} [shiftLabel] - Label for the shift action button
 */

const INITIAL_STATIONS = [
  { 
    id: STATION_IDS.PARKING, 
    name: "Parking (Napier Bridge)", 
    capacity: 6, 
    assigned: [
      { id: 'v1', name: "Aarthi", team: TACTICAL_TEAMS[0], timestamp: new Date().toISOString() },
      { id: 'v2', name: "Arjun A B", team: TACTICAL_TEAMS[1], timestamp: new Date().toISOString() },
      { id: 'v3', name: "Ashwin C", team: TACTICAL_TEAMS[2], timestamp: new Date().toISOString() },
      { id: 'v4', name: "B Bharathy Mohan", team: TACTICAL_TEAMS[3], timestamp: new Date().toISOString() },
      { id: 'v5', name: "Balachandar Natarajan", team: TACTICAL_TEAMS[0], timestamp: new Date().toISOString() }
    ], 
    shiftsTo: STATION_IDS.BREAKFAST,
    shiftLabel: "Shift to Refreshment"
  },
  { 
    id: STATION_IDS.START_LINE, 
    name: "Start Line (Marina Beach)", 
    capacity: 6, 
    assigned: [
      { id: 'v7', name: "Bhaskar Venugopal", team: TACTICAL_TEAMS[1], timestamp: new Date().toISOString() },
      { id: 'v8', name: "Bijan Kumar Dash", team: TACTICAL_TEAMS[2], timestamp: new Date().toISOString() },
      { id: 'v9', name: "Durga Chhangani", team: TACTICAL_TEAMS[3], timestamp: new Date().toISOString() },
      { id: 'v10', name: "Gomathy Narasimhan", team: TACTICAL_TEAMS[0], timestamp: new Date().toISOString() },
      { id: 'v11', name: "Jaiyakar Mahalingam", team: TACTICAL_TEAMS[1], timestamp: new Date().toISOString() }
    ],
    shiftsTo: STATION_IDS.HYDRATION_1,
    shiftLabel: "Deploy to Hydration"
  },
  { 
    id: STATION_IDS.HYDRATION_1, 
    name: "Hydration Point 1 (Light House)", 
    capacity: 6, 
    assigned: [
      { id: 'v13', name: "Kanthavel Mariappan", team: TACTICAL_TEAMS[2], timestamp: new Date().toISOString() },
      { id: 'v14', name: "Karthik Arulmani", team: TACTICAL_TEAMS[3], timestamp: new Date().toISOString() },
      { id: 'v15', name: "Kishore Kumar Arumbuliyur Vedam", team: TACTICAL_TEAMS[0], timestamp: new Date().toISOString() },
      { id: 'v16', name: "M. Sridhar Kumar", team: TACTICAL_TEAMS[1], timestamp: new Date().toISOString() },
      { id: 'v17', name: "Maniraj", team: TACTICAL_TEAMS[2], timestamp: new Date().toISOString() }
    ],
    shiftsTo: STATION_IDS.ROUTE_CLEARANCE,
    shiftLabel: "Move to Route Opening"
  },
  { 
    id: STATION_IDS.BREAKFAST, 
    name: "Breakfast & Medals (Finish)", 
    capacity: 6, 
    assigned: [
      { id: 'v19', name: "Narayan Balasubramanian", team: TACTICAL_TEAMS[3], timestamp: new Date().toISOString() },
      { id: 'v20', name: "Nilesh Jayapandian Nadar", team: TACTICAL_TEAMS[0], timestamp: new Date().toISOString() },
      { id: 'v21', name: "P. K. Ambika", team: TACTICAL_TEAMS[1], timestamp: new Date().toISOString() },
      { id: 'v22', name: "Parthiban V", team: TACTICAL_TEAMS[2], timestamp: new Date().toISOString() },
      { id: 'v23', name: "Purushothaman Rajaram", team: TACTICAL_TEAMS[3], timestamp: new Date().toISOString() }
    ],
    shiftsTo: "recovery",
    shiftLabel: "Shift to Recovery"
  },
  { 
    id: STATION_IDS.ROUTE_CLEARANCE, 
    name: "Route Clearance (Road Opening)", 
    capacity: 6, 
    assigned: [
      { id: 'v25', name: "Ramesh", team: TACTICAL_TEAMS[0], timestamp: new Date().toISOString() },
      { id: 'v26', name: "Ravula Satyanarayana Murthy", team: TACTICAL_TEAMS[1], timestamp: new Date().toISOString() },
      { id: 'v27', name: "Reethi Subramanian", team: TACTICAL_TEAMS[2], timestamp: new Date().toISOString() },
      { id: 'v28', name: "S.Devaraj", team: TACTICAL_TEAMS[3], timestamp: new Date().toISOString() },
      { id: 'v29', name: "Saiduth Ramesh", team: TACTICAL_TEAMS[0], timestamp: new Date().toISOString() }
    ],
    shiftsTo: STATION_IDS.PARKING,
    shiftLabel: "Open Main Road"
  },
  { 
    id: STATION_IDS.BIB_COLLECTION, 
    name: "Late Bib Collection", 
    capacity: 6, 
    assigned: [
      { id: 'v31', name: "Sarath Kumar G R", team: TACTICAL_TEAMS[1], timestamp: new Date().toISOString() },
      { id: 'v32', name: "Senthil Kumar K", team: TACTICAL_TEAMS[2], timestamp: new Date().toISOString() },
      { id: 'v33', name: "Srp Hari", team: TACTICAL_TEAMS[3], timestamp: new Date().toISOString() },
      { id: 'v34', name: "Suresh Kumar Sahoo", team: TACTICAL_TEAMS[0], timestamp: new Date().toISOString() },
      { id: 'v35', name: "Suresh N", team: TACTICAL_TEAMS[1], timestamp: new Date().toISOString() }
    ],
    shiftsTo: STATION_IDS.INFO_DESK,
    shiftLabel: "Shift to Info"
  },
  { 
    id: STATION_IDS.INFO_DESK, 
    name: "Information & Help Desk", 
    capacity: 6, 
    assigned: [
      { id: 'v37', name: "Vaishnavi Sabapathi", team: TACTICAL_TEAMS[2], timestamp: new Date().toISOString() },
      { id: 'v38', name: "Vinod Radhakrishnan", team: TACTICAL_TEAMS[3], timestamp: new Date().toISOString() },
      { id: 'v39', name: "Vivek Anand K S", team: TACTICAL_TEAMS[0], timestamp: new Date().toISOString() },
      { id: 'v40', name: "Natraj Manickam", team: TACTICAL_TEAMS[1], timestamp: new Date().toISOString() },
      { id: 'v41', name: "Senthil Arasu", team: TACTICAL_TEAMS[2], timestamp: new Date().toISOString() }
    ],
    shiftsTo: STATION_IDS.PARKING,
    shiftLabel: "Close Inquiries"
  }
];

/**
 * Hook for managing real-time race day event data.
 * Fully integrated with Google Cloud (Vertex AI, Firestore, Logging) and Google Workspace (Calendar).
 * 
 * @returns {Object} { stations, totalAssigned, totalCapacity, assignVolunteer, removeVolunteer, shiftTeam, aiRecommendation, isAiThinking }
 */
export const useEventData = () => {
  const [stations, setStations] = useState(INITIAL_STATIONS);
  const [aiRecommendation, setAiRecommendation] = useState(null);
  const [isAiThinking, setIsAiThinking] = useState(false);

  /**
   * Performs real-time logistics analysis using Google Vertex AI.
   * Triggered on every state change to ensure optimal personnel distribution.
   */
  useEffect(() => {
    const runAnalysis = async () => {
      setIsAiThinking(true);
      try {
        const result = await analyzeStationReadiness(stations);
        setAiRecommendation(result.recommendation);
        await logTacticalEvent('Automated Station Readiness Analysis Completed', LOG_LEVELS.DEBUG, { stationCount: stations.length });
      } catch (e) {
        console.error("AI Analysis failed", e);
      } finally {
        setIsAiThinking(false);
      }
    };
    runAnalysis();
  }, [stations]);

  /**
   * Global capacity calculation.
   * Memoized to prevent redundant computations on every render.
   */
  const totalCapacity = useMemo(() => 
    INITIAL_STATIONS.reduce((acc, s) => acc + s.capacity, 0), 
    []
  );
  
  /**
   * Global assigned personnel count.
   */
  const totalAssigned = useMemo(() => {
    return stations.reduce((acc, station) => {
      if (station.subZones) {
        return acc + station.subZones.reduce((sAcc, zone) => sAcc + zone.assigned.length, 0);
      }
      return acc + station.assigned.length;
    }, 0);
  }, [stations]);

  /**
   * Assigns a volunteer to a specific station and syncs across Google Cloud suite.
   * 
   * @param {string} stationId - Target station ID
   * @param {Partial<Volunteer>} volunteer - Partial volunteer data
   * @param {string|null} subZoneName - Optional target zone
   */
  const assignVolunteer = useCallback(async (stationId, volunteer, subZoneName = null) => {
    const sanitizedName = volunteer.name.trim().replace(/[<>]/g, ""); 
    const assignedTeam = volunteer.team || TACTICAL_TEAMS[Math.floor(Math.random() * TACTICAL_TEAMS.length)];

    const newVolunteer = {
      name: sanitizedName,
      team: assignedTeam,
      id: `v_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      timestamp: new Date().toISOString()
    };

    setStations(prev => prev.map(station => {
      if (station.id !== stationId) return station;
      if (subZoneName && station.subZones) {
        return {
          ...station,
          subZones: station.subZones.map(zone => 
            zone.name === subZoneName 
              ? { ...zone, assigned: [...zone.assigned, newVolunteer] }
              : zone
          )
        };
      }
      return { ...station, assigned: [...station.assigned, newVolunteer] };
    }));

    try {
      await Promise.all([
        syncVolunteerToFirestore(newVolunteer, stationId),
        logTacticalEvent(`Personnel Deployed: ${newVolunteer.name} to ${stationId}`, LOG_LEVELS.INFO, { team: assignedTeam })
      ]);
    } catch (e) {
      console.warn("Google Sync partial failure", e);
    }
  }, []);

  /**
   * Removes a volunteer from a station, enabling tactical re-deployment.
   * 
   * @param {string} stationId - Target station ID
   * @param {string} volunteerId - Volunteer ID to remove
   */
  const removeVolunteer = useCallback(async (stationId, volunteerId) => {
    setStations(prev => prev.map(station => {
      if (station.id !== stationId) return station;
      return {
        ...station,
        assigned: station.assigned.filter(v => v.id !== volunteerId)
      };
    }));

    await logTacticalEvent(`Personnel Removed: ${volunteerId} from ${stationId}`, LOG_LEVELS.WARNING);
  }, []);

  /**
   * Executes a tactical personnel shift between stations with Calendar & Logging sync.
   * 
   * @param {string} fromId - Source station ID
   * @param {string} toId - Destination station ID
   */
  const shiftTeam = useCallback(async (fromId, toId) => {
    const fromStation = stations.find(s => s.id === fromId);
    if (!fromStation || fromStation.assigned.length === 0) return;

    const volunteersToShift = [...fromStation.assigned];

    setStations(prev => prev.map(station => {
      if (station.id === fromId) return { ...station, assigned: [] };
      if (station.id === toId) return { ...station, assigned: [...station.assigned, ...volunteersToShift] };
      return station;
    }));

    try {
      await Promise.all([
        syncShiftToFirestore(fromId, toId, volunteersToShift),
        scheduleTacticalShift(fromId, toId, new Date().toISOString()),
        logTacticalEvent(`CRITICAL_SHIFT: Moved ${volunteersToShift.length} from ${fromId} to ${toId}`, LOG_LEVELS.WARNING)
      ]);
    } catch (e) {
      console.warn("Shift sync partial failure", e);
    }
  }, [stations]);

  return {
    stations,
    totalAssigned,
    totalCapacity,
    assignVolunteer,
    removeVolunteer,
    shiftTeam,
    aiRecommendation,
    isAiThinking
  };
};
