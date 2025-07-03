import { rooms, users, type User, type InsertUser, type Room, type InsertRoom, type UpdateRoom } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Room methods
  getAllRooms(): Promise<Room[]>;
  getRoom(id: number): Promise<Room | undefined>;
  getRoomByNumber(number: string): Promise<Room | undefined>;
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
    return result.rowCount > 0;
  }

  async getRoomStats(): Promise<{
    totalRooms: number;
    freeRooms: number;
    occupiedRooms: number;
    partiallyOccupiedRooms: number;
    occupancyRate: number;
  }> {
    const allRooms = await this.getAllRooms();
    const totalRooms = allRooms.length;
    const freeRooms = allRooms.filter(room => room.beds_taken === 0).length;
    const occupiedRooms = allRooms.filter(room => room.beds_taken === room.beds_total).length;
    const partiallyOccupiedRooms = allRooms.filter(room => room.beds_taken > 0 && room.beds_taken < room.beds_total).length;
    
    const totalBeds = allRooms.reduce((sum, room) => sum + room.beds_total, 0);
    const takenBeds = allRooms.reduce((sum, room) => sum + room.beds_taken, 0);
    const occupancyRate = totalBeds > 0 ? Math.round((takenBeds / totalBeds) * 100) : 0;

    return {
      totalRooms,
      freeRooms,
      occupiedRooms: occupiedRooms + partiallyOccupiedRooms,
      partiallyOccupiedRooms,
      occupancyRate,
    };
  }
}

export const storage = new DatabaseStorage();
