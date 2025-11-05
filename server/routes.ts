import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertRoomSchema, updateRoomSchema } from "@shared/schema";
import { z } from "zod";

const loginSchema = z.object({
  username: z.string(),
  password: z.string(),
});

/**
 * Registers all the routes for the application.
 * @param {Express} app - The express application.
 * @returns {Promise<Server>} - The http server.
 */
export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes

  /**
   * @route POST /api/auth/login
   * @group Authentication - Operations about user authentication
   * @param {string} username.body.required - The username.
   * @param {string} password.body.required - The password.
   * @returns {object} 200 - An object with the authentication token and user information.
   * @returns {Error}  401 - Unauthorized.
   * @returns {Error}  400 - Bad request.
   */
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByUsername(username);
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Неверные учетные данные" });
      }
      
      // Simple token (in production, use JWT)
      const token = Buffer.from(`${user.id}:${user.username}`).toString('base64');
      res.json({ token, user: { id: user.id, username: user.username } });
    } catch (error) {
      res.status(400).json({ message: "Ошибка аутентификации" });
    }
  });

  /**
   * @route POST /api/auth/register
   * @group Authentication - Operations about user authentication
   * @param {string} username.body.required - The username.
   * @param {string} password.body.required - The password.
   * @returns {object} 200 - An object with the created user's information.
   * @returns {Error}  400 - Bad request.
   */
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = loginSchema.parse(req.body);

      const existingUser = await storage.getUserByUsername(userData.username);
      if (existingUser) {
        return res.status(400).json({ message: "Пользователь уже существует" });
      }
      
      const user = await storage.createUser(userData);
      res.json({ user: { id: user.id, username: user.username } });
    } catch (error) {
      res.status(400).json({ message: "Ошибка создания пользователя" });
    }
  });

  // Room routes
  /**
   * @route GET /api/rooms
   * @group Rooms - Operations about rooms
   * @returns {Array.<Room>} 200 - An array of rooms.
   * @returns {Error}  500 - Internal server error.
   */
  app.get("/api/rooms", async (req, res) => {
    try {
      const rooms = await storage.getAllRooms();
      res.json(rooms);
    } catch (error) {
      res.status(500).json({ message: "Ошибка загрузки номеров" });
    }
  });

  /**
   * @route GET /api/rooms/{id}
   * @group Rooms - Operations about rooms
   * @param {integer} id.path.required - The id of the room.
   * @returns {Room.model} 200 - The room object.
   * @returns {Error}  404 - Room not found.
   * @returns {Error}  500 - Internal server error.
   */
  app.get("/api/rooms/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const room = await storage.getRoom(id);
      if (!room) {
        return res.status(404).json({ message: "Номер не найден" });
      }
      res.json(room);
    } catch (error) {
      res.status(500).json({ message: "Ошибка загрузки номера" });
    }
  });

  /**
   * @route POST /api/rooms
   * @group Rooms - Operations about rooms
   * @param {InsertRoom.model} room.body.required - The room object to create.
   * @returns {Room.model} 200 - The created room object.
   * @returns {Error}  400 - Bad request.
   * @returns {Error}  500 - Internal server error.
   */
  app.post("/api/rooms", async (req, res) => {
    try {
      const roomData = insertRoomSchema.parse(req.body);

      const existingRoom = await storage.getRoomByNumberAndType(roomData.number, roomData.room_type);
      if (existingRoom) {
        return res.status(400).json({ message: "Номер с таким номером и типом уже существует" });
      }
      
      const room = await storage.createRoom(roomData);
      res.json(room);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Неверные данные номера" });
      }
      res.status(500).json({ message: "Ошибка создания номера" });
    }
  });

  /**
   * @route PUT /api/rooms/{id}
   * @group Rooms - Operations about rooms
   * @param {integer} id.path.required - The id of the room.
   * @param {UpdateRoom.model} room.body.required - The room object to update.
   * @returns {Room.model} 200 - The updated room object.
   * @returns {Error}  404 - Room not found.
   * @returns {Error}  400 - Bad request.
   * @returns {Error}  500 - Internal server error.
   */
  app.put("/api/rooms/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const roomData = updateRoomSchema.parse(req.body);

      const updatedRoom = await storage.updateRoom(id, roomData);
      if (!updatedRoom) {
        return res.status(404).json({ message: "Номер не найден" });
      }
      
      res.json(updatedRoom);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Неверные данные номера" });
      }
      res.status(500).json({ message: "Ошибка обновления номера" });
    }
  });

  /**
   * @route DELETE /api/rooms/{id}
   * @group Rooms - Operations about rooms
   * @param {integer} id.path.required - The id of the room.
   * @returns {object} 200 - An object with a success message.
   * @returns {Error}  404 - Room not found.
   * @returns {Error}  500 - Internal server error.
   */
  app.delete("/api/rooms/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteRoom(id);
      if (!deleted) {
        return res.status(404).json({ message: "Номер не найден" });
      }
      res.json({ message: "Номер успешно удален" });
    } catch (error) {
      res.status(500).json({ message: "Ошибка удаления номера" });
    }
  });

  /**
   * @route GET /api/stats
   * @group Rooms - Operations about rooms
   * @returns {object} 200 - An object with room statistics.
   * @returns {Error}  500 - Internal server error.
   */
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getRoomStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Ошибка загрузки статистики" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
