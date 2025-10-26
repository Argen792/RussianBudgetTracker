import { rooms, users, type User, type InsertUser, type Room, type InsertRoom, type UpdateRoom } from "@shared/schema";
import { db } from "./db";
import { eq, and, sql, count, sum } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Room methods
  getAllRooms(): Promise<Room[]>;
  getRoom(id: number): Promise<Room | undefined>;
  getRoomByNumber(number: string): Promise<Room | undefined>;
  getRoomByNumberAndType(number: string, roomType: string): Promise<Room | undefined>;
  createRoom(room: InsertRoom): Promise<Room>;
  updateRoom(id: number, room: UpdateRoom): Promise<Room | undefined>;
  deleteRoom(id: number): Promise<boolean>;
  
  // Room statistics
  getRoomStats(): Promise<{
    totalRooms: number;
    freeRooms: number;
    occupiedRooms: number;
    partiallyOccupiedRooms: number;
    occupancyRate: number;
    totalAvailableBeds: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getAllRooms(): Promise<Room[]> {
    return await db.select().from(rooms);
  }

  async getRoom(id: number): Promise<Room | undefined> {
    const [room] = await db.select().from(rooms).where(eq(rooms.id, id));
    return room || undefined;
  }

  async getRoomByNumber(number: string): Promise<Room | undefined> {
    const [room] = await db.select().from(rooms).where(eq(rooms.number, number));
    return room || undefined;
  }

  async getRoomByNumberAndType(number: string, roomType: string): Promise<Room | undefined> {
    const [room] = await db.select().from(rooms).where(
      and(eq(rooms.number, number), eq(rooms.room_type, roomType))
    );
    return room || undefined;
  }

  async createRoom(room: InsertRoom): Promise<Room> {
    const [newRoom] = await db
      .insert(rooms)
      .values(room)
      .returning();
    return newRoom;
  }

  async updateRoom(id: number, room: UpdateRoom): Promise<Room | undefined> {
    const [updatedRoom] = await db
      .update(rooms)
      .set(room)
      .where(eq(rooms.id, id))
      .returning();
    return updatedRoom || undefined;
  }

  async deleteRoom(id: number): Promise<boolean> {
    const result = await db.delete(rooms).where(eq(rooms.id, id));
    return (result.rowCount || 0) > 0;
  }

  async getRoomStats(): Promise<{
    totalRooms: number;
    freeRooms: number;
    occupiedRooms: number;
    partiallyOccupiedRooms: number;
    occupancyRate: number;
    totalAvailableBeds: number;
  }> {
    const stats = await db.select({
      totalRooms: count(rooms.id),
      freeRooms: sql<number>`SUM(CASE WHEN ${rooms.beds_taken} = 0 THEN 1 ELSE 0 END)`,
      occupiedRooms: sql<number>`SUM(CASE WHEN ${rooms.beds_taken} > 0 THEN 1 ELSE 0 END)`,
      partiallyOccupiedRooms: sql<number>`SUM(CASE WHEN ${rooms.beds_taken} > 0 AND ${rooms.beds_taken} < ${rooms.beds_total} THEN 1 ELSE 0 END)`,
      totalBeds: sum(rooms.beds_total),
      takenBeds: sum(rooms.beds_taken),
    }).from(rooms);

    const { totalRooms, freeRooms, occupiedRooms, partiallyOccupiedRooms, totalBeds, takenBeds } = stats[0];
    const totalAvailableBeds = (totalBeds || 0) - (takenBeds || 0);
    const occupancyRate = (totalBeds || 0) > 0 ? Math.round(((takenBeds || 0) / (totalBeds || 0)) * 100) : 0;

    return {
      totalRooms: totalRooms || 0,
      freeRooms: freeRooms || 0,
      occupiedRooms: occupiedRooms || 0,
      partiallyOccupiedRooms: partiallyOccupiedRooms || 0,
      occupancyRate,
      totalAvailableBeds,
    };
  }
}

export const storage = new DatabaseStorage();
