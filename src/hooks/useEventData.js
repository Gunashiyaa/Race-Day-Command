import { useState, useCallback, useMemo, useEffect } from 'react';
import { 
  syncVolunteerToFirestore, 
  syncShiftToFirestore,
  syncResourceToFirestore,
  syncAlertToFirestore,
  syncRequestToFirestore
} from '../services/firebaseService';
import { analyzeStationReadiness } from '../services/aiService';
import { scheduleTacticalShift } from '../services/calendarService';
import { logTacticalEvent } from '../services/loggingService';
import { STATION_IDS, LOG_LEVELS, TACTICAL_TEAMS, ALERT_TYPES, RESOURCE_SAFETY_THRESHOLD, STATION_DISTANCES } from '../utils/constants';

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
 * @property {Object} resources - Inventory levels for critical supplies (0-100)
 * @property {string} [shiftsTo] - Destination station ID for shifts
 * @property {string} [shiftLabel] - Label for the shift action button
 */

const DEFAULT_RESOURCES = {
  water: 100,
  glucose: 100,
  refreshments: 100,
  medals: 100
};

const INITIAL_STATIONS = [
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
    resources: { water: 100, glucose: 100, refreshments: 100, medals: 0 },
    shiftsTo: STATION_IDS.HYDRATION_1,
    shiftLabel: "Deploy to Hydration"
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
    resources: { water: 80, glucose: 90, refreshments: 90, medals: 0 },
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
    resources: { water: 90, glucose: 70, refreshments: 80, medals: 0 },
    shiftsTo: STATION_IDS.PARKING,
    shiftLabel: "Close Inquiries"
  },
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
    resources: { water: 80, glucose: 50, refreshments: 70, medals: 0 },
    shiftsTo: STATION_IDS.BREAKFAST,
    shiftLabel: "Shift to Refreshment"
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
    resources: { water: 100, glucose: 100, refreshments: 100, medals: 0 },
    shiftsTo: STATION_IDS.MEDICAL,
    shiftLabel: "Move to Medical"
  },
  { 
    id: STATION_IDS.MEDICAL, 
    name: "Medical Station (Mid-Route)", 
    capacity: 6, 
    assigned: [
      { id: 'v_med1', name: "Dr. Deepak", team: TACTICAL_TEAMS[0], timestamp: new Date().toISOString() },
      { id: 'v_med2', name: "Nurse Priya", team: TACTICAL_TEAMS[1], timestamp: new Date().toISOString() }
    ],
    resources: { water: 100, glucose: 100, refreshments: 80, medals: 0 },
    shiftsTo: STATION_IDS.ROUTE_CLEARANCE,
    shiftLabel: "Deploy to Route Safety"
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
    resources: { water: 70, glucose: 60, refreshments: 60, medals: 0 },
    shiftsTo: STATION_IDS.FINISH_LINE,
    shiftLabel: "Move to Finish Line"
  },
  { 
    id: STATION_IDS.BREAKFAST, 
    name: "Breakfast & Refreshments (Finish)", 
    capacity: 6, 
    assigned: [
      { id: 'v19', name: "Narayan Balasubramanian", team: TACTICAL_TEAMS[3], timestamp: new Date().toISOString() },
      { id: 'v20', name: "Nilesh Jayapandian Nadar", team: TACTICAL_TEAMS[0], timestamp: new Date().toISOString() },
      { id: 'v21', name: "P. K. Ambika", team: TACTICAL_TEAMS[1], timestamp: new Date().toISOString() },
      { id: 'v22', name: "Parthiban V", team: TACTICAL_TEAMS[2], timestamp: new Date().toISOString() },
      { id: 'v23', name: "Purushothaman Rajaram", team: TACTICAL_TEAMS[3], timestamp: new Date().toISOString() }
    ],
    resources: { water: 100, glucose: 100, refreshments: 100, medals: 0 },
    shiftsTo: STATION_IDS.FINISH_LINE,
    shiftLabel: "Shift to Recovery"
  },
  { 
    id: STATION_IDS.FINISH_LINE, 
    name: "Finish Line (Medals & Recovery)", 
    capacity: 10, 
    assigned: [
      { id: 'v_fin1', name: "Subhashini", team: TACTICAL_TEAMS[2], timestamp: new Date().toISOString() },
      { id: 'v_fin2', name: "Yogesh", team: TACTICAL_TEAMS[3], timestamp: new Date().toISOString() }
    ],
    resources: { water: 100, glucose: 100, refreshments: 100, medals: 100 },
    shiftsTo: STATION_IDS.BREAKFAST,
    shiftLabel: "Shift to Breakfast"
  }
];

/**
 * Hook for managing real-time race day event data.
 * Fully integrated with Google Cloud (Vertex AI, Firestore, Logging) and Google Workspace (Calendar).
 */
export const useEventData = () => {
  const [stations, setStations] = useState(INITIAL_STATIONS);
  const [alerts, setAlerts] = useState([]);
  const [requests, setRequests] = useState([]);
  const [aiRecommendation, setAiRecommendation] = useState(null);
  const [isAiThinking, setIsAiThinking] = useState(false);

  /**
   * Reactive alert engine. Monitors stations for volunteer or supply shortages.
   */
  useEffect(() => {
    const newAlerts = [];
    stations.forEach(station => {
      // Volunteer Shortage Check
      const personnelCount = station.assigned.length;
      if (personnelCount === 0) {
        newAlerts.push({
          id: `v_alert_${station.id}`,
          stationId: station.id,
          stationName: station.name,
          type: ALERT_TYPES.VOLUNTEER_SHORTAGE,
          message: `CRITICAL: Zero volunteers assigned to ${station.name}!`,
          timestamp: new Date().toISOString()
        });
      } else if (personnelCount < 3) {
        newAlerts.push({
          id: `v_alert_${station.id}`,
          stationId: station.id,
          stationName: station.name,
          type: ALERT_TYPES.VOLUNTEER_SHORTAGE,
          message: `WARNING: Understaffed at ${station.name} (${personnelCount}/${station.capacity} volunteers)`,
          timestamp: new Date().toISOString()
        });
      }

      // Resource Shortages Check
      if (station.resources) {
        Object.entries(station.resources).forEach(([key, val]) => {
          // Ignore medals at non-finish stations
          if (key === 'medals' && station.id !== STATION_IDS.FINISH_LINE && station.id !== STATION_IDS.BREAKFAST) return;
          
          if (val <= RESOURCE_SAFETY_THRESHOLD) {
            newAlerts.push({
              id: `r_alert_${station.id}_${key}`,
              stationId: station.id,
              stationName: station.name,
              type: ALERT_TYPES.RESOURCE_SHORTAGE,
              message: `ALERT: Critical shortage of ${key.toUpperCase()} at ${station.name} (${val}% remaining)`,
              timestamp: new Date().toISOString()
            });
          }
        });
      }
    });

    // Keep user-triggered medical emergency alerts
    setAlerts(prev => {
      const medicalAlerts = prev.filter(a => a.type === ALERT_TYPES.MEDICAL_EMERGENCY);
      const combined = [...medicalAlerts, ...newAlerts];
      
      // Unique alerts by ID
      const unique = [];
      const seen = new Set();
      combined.forEach(a => {
        if (!seen.has(a.id)) {
          seen.add(a.id);
          unique.push(a);
        }
      });
      return unique;
    });
  }, [stations]);

  /**
   * Performs real-time logistics analysis using Google Vertex AI.
   * Triggered on every state change to ensure optimal personnel distribution.
   */
  useEffect(() => {
    const runAnalysis = async () => {
      setIsAiThinking(true);
      try {
        const result = await analyzeStationReadiness(stations, alerts, requests);
        setAiRecommendation(result.recommendation);
        await logTacticalEvent('Automated Station Readiness Analysis Completed', LOG_LEVELS.DEBUG, { stationCount: stations.length });
      } catch (e) {
        console.error("AI Analysis failed", e);
      } finally {
        setIsAiThinking(false);
      }
    };
    runAnalysis();
  }, [stations, alerts, requests]);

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
   * Updates resource inventory at a station and syncs with Firestore.
   */
  const updateResource = useCallback(async (stationId, resourceKey, amount) => {
    setStations(prev => prev.map(station => {
      if (station.id !== stationId) return station;
      const currentVal = station.resources ? station.resources[resourceKey] : 100;
      const newVal = Math.max(0, Math.min(100, currentVal + amount));
      
      const updatedResources = {
        ...station.resources,
        [resourceKey]: newVal
      };
      
      syncResourceToFirestore(stationId, updatedResources);
      logTacticalEvent(`Resource updated at ${stationId}: ${resourceKey} set to ${newVal}%`, LOG_LEVELS.INFO, { resourceKey, newVal });

      return {
        ...station,
        resources: updatedResources
      };
    }));
  }, []);

  /**
   * Assigns a volunteer to a specific station and syncs across Google Cloud suite.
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
        scheduleTacticalShift(fromId, toId, volunteersToShift.map(v => v.name)),
        logTacticalEvent(`CRITICAL_SHIFT: Moved ${volunteersToShift.length} from ${fromId} to ${toId}`, LOG_LEVELS.WARNING)
      ]);
    } catch (e) {
      console.warn("Shift sync partial failure", e);
    }
  }, [stations]);

  /**
   * Submits a structured request for support and calculates the nearest station details.
   */
  const submitRequest = useCallback(async (stationId, type, description) => {
    const station = stations.find(s => s.id === stationId);
    if (!station) return;

    const stationPos = STATION_DISTANCES[stationId];
    let closestSupport = null;
    let minDistance = Infinity;

    stations.forEach(other => {
      if (other.id === stationId) return;
      
      const distance = Math.abs(stationPos - STATION_DISTANCES[other.id]);
      let isEligible = false;
      
      if (type === 'volunteer' && other.assigned.length >= 3) {
        isEligible = true;
      } else if (type === 'supply' && other.resources && (other.resources.water > 50 || other.resources.glucose > 50)) {
        isEligible = true;
      } else if (type === 'medical') {
        isEligible = true;
      } else {
        isEligible = true;
      }

      if (isEligible && distance < minDistance) {
        minDistance = distance;
        closestSupport = other;
      }
    });

    const recommendation = closestSupport ? {
      stationId: closestSupport.id,
      name: closestSupport.name,
      distance: minDistance,
      estTime: Math.max(1, Math.round(minDistance / 80)) // assuming ~80m/min movement speed
    } : null;

    const newRequest = {
      id: `req_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      stationId,
      stationName: station.name,
      type,
      description,
      status: 'pending',
      recommendation,
      timestamp: new Date().toISOString()
    };

    setRequests(prev => [newRequest, ...prev]);

    try {
      await Promise.all([
        syncRequestToFirestore(newRequest),
        logTacticalEvent(`Support Request Filed: ${type} for ${station.name}`, LOG_LEVELS.WARNING, { stationId, type })
      ]);
    } catch (e) {
      console.warn("Request sync failure", e);
    }
  }, [stations]);

  /**
   * Fulfills a request by executing automatic personnel shift or supply transfer.
   */
  const fulfillRequest = useCallback(async (requestId) => {
    const request = requests.find(r => r.id === requestId);
    if (!request || !request.recommendation) return;

    const sourceId = request.recommendation.stationId;
    const destId = request.stationId;

    if (request.type === 'volunteer') {
      setStations(prev => {
        const sourceStation = prev.find(s => s.id === sourceId);
        if (!sourceStation || sourceStation.assigned.length === 0) return prev;
        
        const transferCount = Math.min(2, sourceStation.assigned.length);
        const volunteersToShift = sourceStation.assigned.slice(0, transferCount);

        logTacticalEvent(`Dispatched ${transferCount} volunteers from ${sourceStation.name} to ${request.stationName}`, LOG_LEVELS.INFO);

        return prev.map(station => {
          if (station.id === sourceId) {
            return { ...station, assigned: station.assigned.filter(v => !volunteersToShift.some(ts => ts.id === v.id)) };
          }
          if (station.id === destId) {
            return { ...station, assigned: [...station.assigned, ...volunteersToShift] };
          }
          return station;
        });
      });
    } else if (request.type === 'supply') {
      setStations(prev => {
        const sourceStation = prev.find(s => s.id === sourceId);
        if (!sourceStation) return prev;

        logTacticalEvent(`Dispatched supplies from ${sourceStation.name} to ${request.stationName}`, LOG_LEVELS.INFO);

        return prev.map(station => {
          if (station.id === sourceId) {
            return {
              ...station,
              resources: {
                water: Math.max(10, (station.resources?.water || 100) - 30),
                glucose: Math.max(10, (station.resources?.glucose || 100) - 20),
                refreshments: Math.max(10, (station.resources?.refreshments || 100) - 20),
                medals: station.resources?.medals || 0
              }
            };
          }
          if (station.id === destId) {
            return {
              ...station,
              resources: {
                water: Math.min(100, (station.resources?.water || 0) + 30),
                glucose: Math.min(100, (station.resources?.glucose || 0) + 20),
                refreshments: Math.min(100, (station.resources?.refreshments || 0) + 20),
                medals: station.resources?.medals || 0
              }
            };
          }
          return station;
        });
      });
    }

    setRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: 'resolved' } : r));
    
    if (request.type === 'medical') {
      setAlerts(prev => prev.filter(a => !(a.stationId === destId && a.type === ALERT_TYPES.MEDICAL_EMERGENCY)));
    }
  }, [requests]);

  /**
   * Resolves a request manually.
   */
  const resolveRequest = useCallback((requestId) => {
    setRequests(prev => prev.map(req => {
      if (req.id !== requestId) return req;
      logTacticalEvent(`Request Resolved: ${req.id} for ${req.stationName}`, LOG_LEVELS.INFO);
      return { ...req, status: 'resolved' };
    }));
  }, []);

  /**
   * Triggers a critical medical emergency alert for a station.
   */
  const triggerMedicalEmergency = useCallback(async (stationId) => {
    const station = stations.find(s => s.id === stationId);
    if (!station) return;

    const alertId = `med_alert_${stationId}_${Date.now()}`;
    const newAlert = {
      id: alertId,
      stationId,
      stationName: station.name,
      type: ALERT_TYPES.MEDICAL_EMERGENCY,
      message: `CRITICAL: Medical emergency reported at ${station.name}! Urgent assistance needed.`,
      timestamp: new Date().toISOString()
    };

    setAlerts(prev => [newAlert, ...prev]);

    try {
      await Promise.all([
        syncAlertToFirestore(newAlert),
        logTacticalEvent(`MEDICAL EMERGENCY at ${station.name}!`, LOG_LEVELS.CRITICAL, { stationId })
      ]);
    } catch (e) {
      console.warn("Medical emergency sync failure", e);
    }
  }, [stations]);

  /**
   * Dismisses or clears an alert manually.
   */
  const clearAlert = useCallback((alertId) => {
    setAlerts(prev => prev.filter(a => a.id !== alertId));
  }, []);

  return {
    stations,
    totalAssigned,
    totalCapacity,
    assignVolunteer,
    removeVolunteer,
    shiftTeam,
    aiRecommendation,
    isAiThinking,
    alerts,
    requests,
    updateResource,
    submitRequest,
    resolveRequest,
    fulfillRequest,
    triggerMedicalEmergency,
    clearAlert
  };
};
