import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertRoomSchema, updateRoomSchema } from "@shared/schema";
import { z } from "zod";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const loginSchema = z.object({
  username: z.string(),
  password: z.string(),
});

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.sendStatus(401);
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      return res.sendStatus(403);
    }
    (req as any).user = user;
    next();
  });
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByUsername(username);
      if (!user || !await bcrypt.compare(password, user.password)) {
        return res.status(401).json({ message: "Неверные учетные данные" });
      }
      
      const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '1h' });
      res.json({ token, user: { id: user.id, username: user.username } });
    } catch (error) {
      res.status(400).json({ message: "Ошибка аутентификации" });
    }
  });

  app.post("/api/auth/register", async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);
      
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ message: "Пользователь уже существует" });
      }
      
      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await storage.createUser({ username, password: hashedPassword });
      res.json({ user: { id: user.id, username: user.username } });
    } catch (error) {
      res.status(400).json({ message: "Ошибка создания пользователя" });
    }
  });

  // Room routes
  app.get("/api/rooms", authenticateToken, async (req, res) => {
    try {
      const rooms = await storage.getAllRooms();
      res.json(rooms);
    } catch (error) {
      res.status(500).json({ message: "Ошибка загрузки номеров" });
    }
  });

  app.get("/api/rooms/:id", authenticateToken, async (req, res) => {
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

  app.post("/api/rooms", authenticateToken, async (req, res) => {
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

  app.put("/api/rooms/:id", authenticateToken, async (req, res) => {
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

  app.delete("/api/rooms/:id", authenticateToken, async (req, res) => {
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

  app.get("/api/stats", authenticateToken, async (req, res) => {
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
