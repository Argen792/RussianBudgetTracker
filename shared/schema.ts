import { pgTable, text, serial, integer, boolean, date, time, unique } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

/**
 * The users table schema.
 */
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

/**
 * The rooms table schema.
 */
export const rooms = pgTable(
  "rooms",
  {
    id: serial("id").primaryKey(),
    number: text("number").notNull(),
    room_type: text("room_type").notNull(), // 'Люкс' or 'Простая'
    beds_total: integer("beds_total").notNull(),
    beds_taken: integer("beds_taken").notNull().default(0),
    is_paid: boolean("is_paid").default(false),
    check_in_date: date("check_in_date"),
    check_in_time: time("check_in_time"),
    days_booked: integer("days_booked").default(0),
  },
  (table) => {
    return {
      uniqueNumberType: unique("unique_number_type").on(
        table.number,
        table.room_type,
      ),
    };
  },
);

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

/**
 * Zod schema for inserting a room.
 */
export const insertRoomSchema = createInsertSchema(rooms).omit({
  id: true,
});

/**
 * Zod schema for updating a room.
 */
export const updateRoomSchema = insertRoomSchema.partial();

/**
 * Type for inserting a user.
 */
export type InsertUser = z.infer<typeof insertUserSchema>;
/**
 * Type for a user.
 */
export type User = typeof users.$inferSelect;
/**
 * Type for a room.
 */
export type Room = typeof rooms.$inferSelect;
/**
 * Type for inserting a room.
 */
export type InsertRoom = z.infer<typeof insertRoomSchema>;
/**
 * Type for updating a room.
 */
export type UpdateRoom = z.infer<typeof updateRoomSchema>;
