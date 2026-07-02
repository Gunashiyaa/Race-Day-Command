/** @vitest-environment jsdom */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useEventData } from '../hooks/useEventData';

// Mock all external Google Services to ensure deterministic testing
vi.mock('../services/firebaseService', () => ({
  syncVolunteerToFirestore: vi.fn(() => Promise.resolve({ success: true })),
  syncShiftToFirestore: vi.fn(() => Promise.resolve({ success: true })),
  syncResourceToFirestore: vi.fn(() => Promise.resolve({ success: true })),
  syncAlertToFirestore: vi.fn(() => Promise.resolve({ success: true })),
  syncRequestToFirestore: vi.fn(() => Promise.resolve({ success: true }))
}));

vi.mock('../services/aiService', () => ({
  analyzeStationReadiness: vi.fn(() => Promise.resolve({ recommendation: "Test Recommendation" }))
}));

vi.mock('../services/calendarService', () => ({
  scheduleTacticalShift: vi.fn(() => Promise.resolve())
}));

vi.mock('../services/loggingService', () => ({
  logTacticalEvent: vi.fn(() => Promise.resolve())
}));

describe('useEventData Tactical Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('initializes with correct station counts and capacity', () => {
    const { result } = renderHook(() => useEventData());
    expect(result.current.stations.length).toBe(9);
    expect(result.current.totalCapacity).toBeGreaterThan(0);
  });

  it('assigns a new volunteer correctly', async () => {
    const { result } = renderHook(() => useEventData());
    const volunteer = { name: "Test User" };
    
    await act(async () => {
      await result.current.assignVolunteer('parking', volunteer);
    });

    const parkingStation = result.current.stations.find(s => s.id === 'parking');
    expect(parkingStation.assigned.some(v => v.name === "Test User")).toBe(true);
  });

  it('removes a volunteer correctly during tactical adjustments', async () => {
    const { result } = renderHook(() => useEventData());
    const stationId = 'parking';
    const volunteerId = result.current.stations.find(s => s.id === stationId).assigned[0].id;

    await act(async () => {
      await result.current.removeVolunteer(stationId, volunteerId);
    });

    const station = result.current.stations.find(s => s.id === stationId);
    expect(station.assigned.some(v => v.id === volunteerId)).toBe(false);
  });

  it('executes a tactical shift between stations', async () => {
    const { result } = renderHook(() => useEventData());
    const fromId = 'parking';
    const toId = 'breakfast';
    const initialFromCount = result.current.stations.find(s => s.id === fromId).assigned.length;
    const initialToCount = result.current.stations.find(s => s.id === toId).assigned.length;

    await act(async () => {
      await result.current.shiftTeam(fromId, toId);
    });

    const fromStation = result.current.stations.find(s => s.id === fromId);
    const toStation = result.current.stations.find(s => s.id === toId);

    expect(fromStation.assigned.length).toBe(0);
    expect(toStation.assigned.length).toBe(initialToCount + initialFromCount);
  });

  it('manages inventory resource updates and triggers low resource alerts', async () => {
    const { result } = renderHook(() => useEventData());
    const stationId = 'hydration_1';

    // Verify initial state is 100% water
    const initialWater = result.current.stations.find(s => s.id === stationId).resources.water;
    expect(initialWater).toBe(100);

    // Deplete water to trigger safety threshold alert
    await act(async () => {
      await result.current.updateResource(stationId, 'water', -90);
    });

    const currentWater = result.current.stations.find(s => s.id === stationId).resources.water;
    expect(currentWater).toBe(10); // 100 - 90 = 10%

    // Low water (10% <= 20% safety threshold) should automatically trigger a resource shortage alert
    const resourceAlert = result.current.alerts.find(a => a.stationId === stationId && a.type === 'RESOURCE_SHORTAGE');
    expect(resourceAlert).toBeDefined();
    expect(resourceAlert.message).toContain('Critical shortage of WATER');
  });

  it('allows manual trigger and resolution of medical emergencies', async () => {
    const { result } = renderHook(() => useEventData());
    const stationId = 'start_line';

    await act(async () => {
      await result.current.triggerMedicalEmergency(stationId);
    });

    const medAlert = result.current.alerts.find(a => a.stationId === stationId && a.type === 'MEDICAL_EMERGENCY');
    expect(medAlert).toBeDefined();

    // Clear alert manually
    await act(async () => {
      await result.current.clearAlert(medAlert.id);
    });

    const medAlertCleared = result.current.alerts.find(a => a.id === medAlert.id);
    expect(medAlertCleared).toBeUndefined();
  });

  it('submits support requests and recommends the closest surplus station', async () => {
    const { result } = renderHook(() => useEventData());
    
    // We request water at Hydration Point 1 (Lighthouse, pos: 1500m)
    // The closest station is Parking (Napier pos: 800m, distance: 700m) or Medical (pos: 2500m, distance: 1000m)
    // Since Parking has water resource > 50, it is eligible support source
    await act(async () => {
      await result.current.submitRequest('hydration_1', 'supply', 'Need emergency water bottles');
    });

    const request = result.current.requests.find(r => r.stationId === 'hydration_1' && r.type === 'supply');
    expect(request).toBeDefined();
    expect(request.recommendation).toBeDefined();
    expect(request.recommendation.stationId).toBe('parking'); // Napier is closer than Medical
    expect(request.recommendation.distance).toBe(700); // |1500 - 800| = 700
  });

  it('fulfills support request by shifting volunteers or resources', async () => {
    const { result } = renderHook(() => useEventData());
    
    // Deplete water at hydration_1 first so it can increase
    await act(async () => {
      await result.current.updateResource('hydration_1', 'water', -50);
    });

    // Make sure we have a request submitted
    await act(async () => {
      await result.current.submitRequest('hydration_1', 'supply', 'Need emergency water bottles');
    });

    const request = result.current.requests[0];
    const initialParkingWater = result.current.stations.find(s => s.id === 'parking').resources.water;
    const initialHydrationWater = result.current.stations.find(s => s.id === 'hydration_1').resources.water;

    await act(async () => {
      await result.current.fulfillRequest(request.id);
    });

    const finalParkingWater = result.current.stations.find(s => s.id === 'parking').resources.water;
    const finalHydrationWater = result.current.stations.find(s => s.id === 'hydration_1').resources.water;

    expect(finalParkingWater).toBeLessThan(initialParkingWater);
    expect(finalHydrationWater).toBeGreaterThan(initialHydrationWater);

    const updatedRequestStatus = result.current.requests.find(r => r.id === request.id).status;
    expect(updatedRequestStatus).toBe('resolved');
  });
});
