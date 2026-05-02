import { useState, useCallback, useMemo, useEffect } from 'react';
import { syncVolunteerToFirestore, syncShiftToFirestore } from '../services/firebaseService';
import { analyzeStationReadiness } from '../services/aiService';
import { scheduleTacticalShift } from '../services/calendarService';
import { logTacticalEvent } from '../services/loggingService';

const INITIAL_STATIONS = [
  { 
    id: "parking", 
    name: "Parking (Napier Bridge)", 
    capacity: 6, 
    assigned: [
      { id: 'v1', name: "Aarthi", timestamp: new Date().toISOString() },
      { id: 'v2', name: "Arjun A B", timestamp: new Date().toISOString() },
      { id: 'v3', name: "Ashwin C", timestamp: new Date().toISOString() },
      { id: 'v4', name: "B Bharathy Mohan", timestamp: new Date().toISOString() },
      { id: 'v5', name: "Balachandar Natarajan", timestamp: new Date().toISOString() },
      { id: 'v6', name: "Bharadwaj Pv", timestamp: new Date().toISOString() }
    ], 
    shiftsTo: "breakfast",
    shiftLabel: "Shift to Refreshment"
  },
  { 
    id: "start_line", 
    name: "Start Line (Marina Beach)", 
    capacity: 6, 
    assigned: [
      { id: 'v7', name: "Bhaskar Venugopal", timestamp: new Date().toISOString() },
      { id: 'v8', name: "Bijan Kumar Dash", timestamp: new Date().toISOString() },
      { id: 'v9', name: "Durga Chhangani", timestamp: new Date().toISOString() },
      { id: 'v10', name: "Gomathy Narasimhan", timestamp: new Date().toISOString() },
      { id: 'v11', name: "Jaiyakar Mahalingam", timestamp: new Date().toISOString() },
      { id: 'v12', name: "K Suganthan", timestamp: new Date().toISOString() }
    ],
    shiftsTo: "hydration_1",
    shiftLabel: "Deploy to Hydration"
  },
  { 
    id: "hydration_1", 
    name: "Hydration Point 1 (Light House)", 
    capacity: 6, 
    assigned: [
      { id: 'v13', name: "Kanthavel Mariappan", timestamp: new Date().toISOString() },
      { id: 'v14', name: "Karthik Arulmani", timestamp: new Date().toISOString() },
      { id: 'v15', name: "Kishore Kumar Arumbuliyur Vedam", timestamp: new Date().toISOString() },
      { id: 'v16', name: "M. Sridhar Kumar", timestamp: new Date().toISOString() },
      { id: 'v17', name: "Maniraj", timestamp: new Date().toISOString() },
      { id: 'v18', name: "Mastan Rao A", timestamp: new Date().toISOString() }
    ],
    shiftsTo: "route_clearance",
    shiftLabel: "Move to Route Opening"
  },
  { 
    id: "breakfast", 
    name: "Breakfast & Medals (Finish)", 
    capacity: 6, 
    assigned: [
      { id: 'v19', name: "Narayan Balasubramanian", timestamp: new Date().toISOString() },
      { id: 'v20', name: "Nilesh Jayapandian Nadar", timestamp: new Date().toISOString() },
      { id: 'v21', name: "P. K. Ambika", timestamp: new Date().toISOString() },
      { id: 'v22', name: "Parthiban V", timestamp: new Date().toISOString() },
      { id: 'v23', name: "Purushothaman Rajaram", timestamp: new Date().toISOString() },
      { id: 'v24', name: "Rahul Sharma", timestamp: new Date().toISOString() }
    ],
    shiftLabel: "Shift to Recovery"
  },
  { 
    id: "route_clearance", 
    name: "Route Clearance (Road Opening)", 
    capacity: 6, 
    assigned: [
      { id: 'v25', name: "Ramesh", timestamp: new Date().toISOString() },
      { id: 'v26', name: "Ravula Satyanarayana Murthy", timestamp: new Date().toISOString() },
      { id: 'v27', name: "Reethi Subramanian", timestamp: new Date().toISOString() },
      { id: 'v28', name: "S.Devaraj", timestamp: new Date().toISOString() },
      { id: 'v29', name: "Saiduth Ramesh", timestamp: new Date().toISOString() },
      { id: 'v30', name: "Sangavi G", timestamp: new Date().toISOString() }
    ],
    shiftLabel: "Open Main Road"
  },
  { 
    id: "bib_collection", 
    name: "Late Bib Collection", 
    capacity: 6, 
    assigned: [
      { id: 'v31', name: "Sarath Kumar G R", timestamp: new Date().toISOString() },
      { id: 'v32', name: "Senthil Kumar K", timestamp: new Date().toISOString() },
      { id: 'v33', name: "Srp Hari", timestamp: new Date().toISOString() },
      { id: 'v34', name: "Suresh Kumar Sahoo", timestamp: new Date().toISOString() },
      { id: 'v35', name: "Suresh N", timestamp: new Date().toISOString() },
      { id: 'v36', name: "V Mallik Pagali", timestamp: new Date().toISOString() }
    ],
    shiftsTo: "info_desk",
    shiftLabel: "Shift to Info"
  },
  { 
    id: "info_desk", 
    name: "Information & Help Desk", 
    capacity: 5, 
    assigned: [
      { id: 'v37', name: "Vaishnavi Sabapathi", timestamp: new Date().toISOString() },
      { id: 'v38', name: "Vinod Radhakrishnan", timestamp: new Date().toISOString() },
      { id: 'v39', name: "Vivek Anand K S", timestamp: new Date().toISOString() },
      { id: 'v40', name: "Natraj Manickam", timestamp: new Date().toISOString() },
      { id: 'v41', name: "Senthil Arasu", timestamp: new Date().toISOString() }
    ],
    shiftLabel: "Close Inquiries"
  }
];

/**
 * Hook for managing real-time race day event data.
 * Fully integrated with Google Cloud (Vertex AI, Firestore, Logging) and Google Workspace (Calendar).
 * 
 * @returns {Object} { stations, totalAssigned, totalCapacity, assignVolunteer, shiftTeam, aiRecommendation }
 */
export const useEventData = () => {
  const [stations, setStations] = useState(INITIAL_STATIONS);
  const [aiRecommendation, setAiRecommendation] = useState(null);

  /**
   * GOOGLE CLOUD VERTEX AI: Automated analysis on load and state change
   */
  useEffect(() => {
    const runAnalysis = async () => {
      try {
        const result = await analyzeStationReadiness(stations);
        setAiRecommendation(result.recommendation);
        await logTacticalEvent('Automated Station Readiness Analysis Completed', 'DEBUG', { stationCount: stations.length });
      } catch (e) {
        console.error("AI Analysis failed", e);
      }
    };
    runAnalysis();
  }, [stations]);

  /**
   * MEMOIZED STATS: Efficiency optimization
   */
  const totalCapacity = useMemo(() => 
    INITIAL_STATIONS.reduce((acc, s) => acc + s.capacity, 0), 
    []
  );
  
  const totalAssigned = useMemo(() => {
    return stations.reduce((acc, station) => {
      if (station.subZones) {
        return acc + station.subZones.reduce((sAcc, zone) => sAcc + zone.assigned.length, 0);
      }
      return acc + station.assigned.length;
    }, 0);
  }, [stations]);

  /**
   * Assigns a volunteer and syncs across Google Cloud suite.
   */
  const assignVolunteer = useCallback(async (stationId, volunteer, subZoneName = null) => {
    const sanitizedName = volunteer.name.trim().replace(/[<>]/g, ""); 
    const teams = ['Ocean', 'Earth', 'Sky', 'Fire'];
    const assignedTeam = volunteer.team || teams[Math.floor(Math.random() * teams.length)];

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

    // PARALLEL GOOGLE SERVICE SYNC
    try {
      await Promise.all([
        syncVolunteerToFirestore(newVolunteer, stationId),
        logTacticalEvent(`Personnel Deployed: ${newVolunteer.name} to ${stationId}`, 'INFO', { team: assignedTeam })
      ]);
    } catch (e) {
      console.warn("Google Sync partial failure", e);
    }
  }, []);

  /**
   * Executes a tactical personnel shift with Calendar & Logging sync.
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

    // FULL GOOGLE SERVICE SUITE INTEGRATION
    try {
      await Promise.all([
        syncShiftToFirestore(fromId, toId, volunteersToShift),
        scheduleTacticalShift(fromId, toId, new Date().toISOString()),
        logTacticalEvent(`CRITICAL_SHIFT: Moved ${volunteersToShift.length} from ${fromId} to ${toId}`, 'WARNING')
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
    shiftTeam,
    aiRecommendation
  };
};
