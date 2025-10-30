import { describe, it, expect, vi, beforeEach } from "vitest";
import { DatabaseStorage } from "./storage";
import type { Room } from "@shared/schema";

describe("DatabaseStorage", () => {
  let storage: DatabaseStorage;

  beforeEach(() => {
    storage = new DatabaseStorage();
  });

  describe("getRoomStats", () => {
    it("should correctly calculate room statistics", async () => {
      const mockRooms: Room[] = [
        // fully occupied
        { id: 1, number: '101', room_type: 'single', beds_total: 1, beds_taken: 1, price: 100, description: '' },
        // partially occupied
        { id: 2, number: '102', room_type: 'double', beds_total: 2, beds_taken: 1, price: 150, description: '' },
        // free
        { id: 3, number: '103', room_type: 'suite', beds_total: 4, beds_taken: 0, price: 250, description: '' },
        // fully occupied
        { id: 4, number: '201', room_type: 'double', beds_total: 2, beds_taken: 2, price: 150, description: '' },
      ];

      // Mock getAllRooms to return our test data
      vi.spyOn(storage, 'getAllRooms').mockResolvedValue(mockRooms);

      const stats = await storage.getRoomStats();

      expect(stats.totalRooms).toBe(4);
      expect(stats.freeRooms).toBe(1);
      expect(stats.occupiedRooms).toBe(2);
      expect(stats.partiallyOccupiedRooms).toBe(1);
      const totalBeds = mockRooms.reduce((sum, room) => sum + room.beds_total, 0);
      const takenBeds = mockRooms.reduce((sum, room) => sum + room.beds_taken, 0);
      expect(stats.totalAvailableBeds).toBe(totalBeds - takenBeds);
      expect(stats.occupancyRate).toBe(Math.round((takenBeds/totalBeds)*100));
    });
  });
});
