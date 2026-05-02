import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useEventData } from '../hooks/useEventData';

// Mock the firebase service to avoid network calls during tests
vi.mock('../services/firebaseService', () => ({
  syncVolunteerToFirestore: vi.fn(() => Promise.resolve({ success: true })),
  syncShiftToFirestore: vi.fn(() => Promise.resolve({ success: true }))
}));

describe('Vantage Command - Core Logic Tests', () => {
  it('should initialize with correct total capacity', () => {
    const { result } = renderHook(() => useEventData());
    expect(result.current.totalCapacity).toBeGreaterThan(0);
    expect(result.current.totalAssigned).toBeGreaterThan(0);
  });

  it('should assign a volunteer to a station correctly', async () => {
    const { result } = renderHook(() => useEventData());
    const initialAssigned = result.current.totalAssigned;
    
    await act(async () => {
      await result.current.assignVolunteer('info_desk', { name: 'Test Volunteer' });
    });

    expect(result.current.totalAssigned).toBe(initialAssigned + 1);
    const infoDesk = result.current.stations.find(s => s.id === 'info_desk');
    expect(infoDesk.assigned).toHaveLength(1);
    expect(infoDesk.assigned[0].name).toBe('Test Volunteer');
  });

  it('should shift a team from one station to another', async () => {
    const { result } = renderHook(() => useEventData());
    
    // Napier Bridge starts with volunteers
    const initialParkingCount = result.current.stations.find(s => s.id === 'parking').assigned.length;
    const initialBreakfastCount = result.current.stations.find(s => s.id === 'breakfast').assigned.length;
    
    await act(async () => {
      await result.current.shiftTeam('parking', 'breakfast');
    });

    const finalParkingCount = result.current.stations.find(s => s.id === 'parking').assigned.length;
    const finalBreakfastCount = result.current.stations.find(s => s.id === 'breakfast').assigned.length;

    expect(finalParkingCount).toBe(0);
    expect(finalBreakfastCount).toBe(initialBreakfastCount + initialParkingCount);
  });

  it('should prevent XSS through name sanitization', async () => {
    const { result } = renderHook(() => useEventData());
    
    await act(async () => {
      await result.current.assignVolunteer('info_desk', { name: '<script>alert(1)</script>SafeName' });
    });

    const infoDesk = result.current.stations.find(s => s.id === 'info_desk');
    const latestVolunteer = infoDesk.assigned[infoDesk.assigned.length - 1];
    expect(latestVolunteer.name).not.toContain('<script>');
    expect(latestVolunteer.name).toBe('scriptalert(1)/scriptSafeName');
  });
});
