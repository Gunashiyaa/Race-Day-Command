/** @vitest-environment jsdom */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useEventData } from '../hooks/useEventData';

// Mock all external Google Services to ensure deterministic testing
vi.mock('../services/firebaseService', () => ({
  syncVolunteerToFirestore: vi.fn(() => Promise.resolve()),
  syncShiftToFirestore: vi.fn(() => Promise.resolve())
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
    expect(result.current.stations.length).toBe(7);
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
    const volunteerId = result.current.stations[0].assigned[0].id;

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
});
