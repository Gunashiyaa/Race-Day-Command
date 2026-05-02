import { useState, useCallback, useMemo } from 'react';
import { syncVolunteerToFirestore, syncShiftToFirestore } from '../services/firebaseService';

const INITIAL_STATIONS = [
  { 
    id: "parking", 
    name: "Parking (Napier Bridge)", 
    capacity: 10, 
    assigned: [
      { id: 'v1', name: "Aarthi", timestamp: new Date().toISOString() },
      { id: 'v2', name: "Arjun A B", timestamp: new Date().toISOString() },
      { id: 'v3', name: "Ashwin C", timestamp: new Date().toISOString() },
      { id: 'v4', name: "B Bharathy Mohan", timestamp: new Date().toISOString() }
    ], 
    shiftsTo: "breakfast" 
  },
  { 
    id: "start_line", 
    name: "Start Line (Marina Beach)", 
    capacity: 15, 
    assigned: [
      { id: 'v5', name: "Balachandar Natarajan", timestamp: new Date().toISOString() },
      { id: 'v6', name: "Bharadwaj Pv", timestamp: new Date().toISOString() },
      { id: 'v7', name: "Bhaskar Venugopal", timestamp: new Date().toISOString() }
    ],
    shiftsTo: "hydration_1"
  },
  { 
    id: "hydration_1", 
    name: "Hydration Point 1 (Light House)", 
    capacity: 8, 
    assigned: [
      { id: 'v8', name: "Bijan Kumar Dash", timestamp: new Date().toISOString() }
    ],
    shiftsTo: "route_clearance"
  },
  { 
    id: "breakfast", 
    name: "Breakfast & Medals (Finish)", 
    capacity: 20, 
    assigned: [
      { id: 'v9', name: "Durga Chhangani", timestamp: new Date().toISOString() },
      { id: 'v10', name: "Gomathy Narasimhan", timestamp: new Date().toISOString() }
    ] 
  },
  { 
    id: "route_clearance", 
    name: "Route Clearance (Road Opening)", 
    capacity: 10, 
    assigned: [] 
  },
  { 
    id: "bib_collection", 
    name: "Late Bib Collection", 
    capacity: 5, 
    assigned: [
      { id: 'v11', name: "Jaiyakar Mahalingam", timestamp: new Date().toISOString() },
      { id: 'v12', name: "K Suganthan", timestamp: new Date().toISOString() }
    ],
    shiftsTo: "info_desk"
  },
  { 
    id: "info_desk", 
    name: "Information & Help Desk", 
    capacity: 5, 
    assigned: [] 
  }
];

export const useEventData = () => {
  const [stations, setStations] = useState(INITIAL_STATIONS);

  const totalCapacity = INITIAL_STATIONS.reduce((acc, s) => acc + s.capacity, 0);
  
  const totalAssigned = useMemo(() => {
    return stations.reduce((acc, station) => {
      if (station.subZones) {
        return acc + station.subZones.reduce((sAcc, zone) => sAcc + zone.assigned.length, 0);
      }
      return acc + station.assigned.length;
    }, 0);
  }, [stations]);

    // SECURITY: Input Sanitization & Team Assignment
    const sanitizedName = volunteer.name.trim().replace(/[<>]/g, ""); // Basic XSS prevention
    const teams = ['Ocean', 'Earth', 'Sky', 'Fire'];
    const assignedTeam = volunteer.team || teams[Math.floor(Math.random() * teams.length)];

    const newVolunteer = {
      name: sanitizedName,
      team: assignedTeam,
      id: `v_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      timestamp: new Date().toISOString()
    };

    setStations(prev => prev.map(station => {
      if (station.id === stationId) {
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
      }
      return station;
    }));

    await syncVolunteerToFirestore(newVolunteer, stationId);
  }, []);

  const shiftTeam = useCallback(async (fromId, toId) => {
    const fromStation = stations.find(s => s.id === fromId);
    const volunteersToShift = fromStation.assigned;

    if (volunteersToShift.length === 0) return;

    setStations(prev => prev.map(station => {
      if (station.id === fromId) {
        return { ...station, assigned: [] };
      }
      if (station.id === toId) {
        return { ...station, assigned: [...station.assigned, ...volunteersToShift] };
      }
      return station;
    }));

    await syncShiftToFirestore(fromId, toId, volunteersToShift);
  }, [stations]);

  return {
    stations,
    totalAssigned,
    totalCapacity,
    assignVolunteer,
    shiftTeam
  };
};
