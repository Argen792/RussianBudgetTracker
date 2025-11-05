import { rooms, users, type User, type InsertUser, type Room, type InsertRoom, type UpdateRoom } from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";

/**
 * Interface for the storage layer.
 */
export interface IStorage {
  // User methods
  /**
   * Gets a user by their ID.
   * @param id - The ID of the user to get.
   * @returns The user with the given ID, or undefined if not found.
   */
  getUser(id: number): Promise<User | undefined>;
  /**
   * Gets a user by their username.
   * @param username - The username of the user to get.
   * @returns The user with the given username, or undefined if not found.
   */
  getUserByUsername(username: string): Promise<User | undefined>;
  /**
   * Creates a new user.
   * @param user - The user to create.
   * @returns The created user.
   */
  createUser(user: InsertUser): Promise<User>;

  // Room methods
  /**
   * Gets all rooms.
   * @returns All rooms.
   */
  getAllRooms(): Promise<Room[]>;
  /**
   * Gets a room by its ID.
   * @param id - The ID of the room to get.
   * @returns The room with the given ID, or undefined if not found.
   */
  getRoom(id: number): Promise<Room | undefined>;
  /**
   * Gets a room by its number.
   * @param number - The number of the room to get.
   * @returns The room with the given number, or undefined if not found.
   */
  getRoomByNumber(number: string): Promise<Room | undefined>;
  /**
   * Gets a room by its number and type.
   * @param number - The number of the room to get.
   * @param roomType - The type of the room to get.
   * @returns The room with the given number and type, or undefined if not found.
   */
  getRoomByNumberAndType(
    number: string,
    roomType: string,
  ): Promise<Room | undefined>;
  /**
   * Creates a new room.
   * @param room - The room to create.
   * @returns The created room.
   */
  createRoom(room: InsertRoom): Promise<Room>;
  /**
   * Updates a room.
   * @param id - The ID of the room to update.
   * @param room - The room data to update.
   * @returns The updated room, or undefined if not found.
   */
  updateRoom(id: number, room: UpdateRoom): Promise<Room | undefined>;
  /**
   * Deletes a room.
   * @param id - The ID of the room to delete.
   * @returns Whether the room was deleted.
   */
  deleteRoom(id: number): Promise<boolean>;

  // Room statistics
  /**
   * Gets room statistics.
   * @returns The room statistics.
   */
  getRoomStats(): Promise<{
    totalRooms: number;
    freeRooms: number;
    occupiedRooms: number;
    partiallyOccupiedRooms: number;
    occupancyRate: number;
    totalAvailableBeds: number;
  }>;
}

/**
 * An implementation of the storage interface that uses a database.
 */
export class DatabaseStorage implements IStorage {
  /**
   * @inheritdoc
   */
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  /**
   * @inheritdoc
   */
  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.username, username));
    return user || undefined;
  }

  /**
   * @inheritdoc
   */
  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  /**
   * @inheritdoc
   */
  async getAllRooms(): Promise<Room[]> {
    return await db.select().from(rooms);
  }

  /**
   * @inheritdoc
   */
  async getRoom(id: number): Promise<Room | undefined> {
    const [room] = await db.select().from(rooms).where(eq(rooms.id, id));
    return room || undefined;
  }

  /**
   * @inheritdoc
   */
  async getRoomByNumber(number: string): Promise<Room | undefined> {
    const [room] = await db
      .select()
      .from(rooms)
      .where(eq(rooms.number, number));
    return room || undefined;
  }

  /**
   * @inheritdoc
   */
  async getRoomByNumberAndType(
    number: string,
    roomType: string,
  ): Promise<Room | undefined> {
    const [room] = await db
      .select()
      .from(rooms)
      .where(and(eq(rooms.number, number), eq(rooms.room_type, roomType)));
    return room || undefined;
  }

  /**
   * @inheritdoc
   */
  async createRoom(room: InsertRoom): Promise<Room> {
    const [newRoom] = await db.insert(rooms).values(room).returning();
    return newRoom;
  }

  /**
   * @inheritdoc
   */
  async updateRoom(id: number, room: UpdateRoom): Promise<Room | undefined> {
    const [updatedRoom] = await db
      .update(rooms)
      .set(room)
      .where(eq(rooms.id, id))
      .returning();
    return updatedRoom || undefined;
  }

  /**
   * @inheritdoc
   */
  async deleteRoom(id: number): Promise<boolean> {
    const result = await db.delete(rooms).where(eq(rooms.id, id));
    return (result.rowCount || 0) > 0;
  }

  /**
   * @inheritdoc
   */
  async getRoomStats(): Promise<{
    totalRooms: number;
    freeRooms: number;
    occupiedRooms: number;
    partiallyOccupiedRooms: number;
    occupancyRate: number;
    totalAvailableBeds: number;
  }> {
    const allRooms = await this.getAllRooms();
    const totalRooms = allRooms.length;
    const freeRooms = allRooms.filter(room => room.beds_taken === 0).length;
    const occupiedRooms = allRooms.filter(room => room.beds_taken === room.beds_total).length;
    const partiallyOccupiedRooms = allRooms.filter(room => room.beds_taken > 0 && room.beds_taken < room.beds_total).length;
    
    const totalBeds = allRooms.reduce((sum, room) => sum + room.beds_total, 0);
    const takenBeds = allRooms.reduce((sum, room) => sum + room.beds_taken, 0);
    const totalAvailableBeds = totalBeds - takenBeds;
    const occupancyRate = totalBeds > 0 ? Math.round((takenBeds / totalBeds) * 100) : 0;

    return {
      totalRooms,
      freeRooms,
      occupiedRooms: occupiedRooms + partiallyOccupiedRooms,
      partiallyOccupiedRooms,
      occupancyRate,
      totalAvailableBeds,
    };
  }
}

export const storage = new DatabaseStorage();
