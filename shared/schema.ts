import { sql } from "drizzle-orm";
import { pgTable, text, varchar, serial, integer, timestamp, real, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Destinations table for caching destination info
export const destinations = pgTable("destinations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  country: text("country").notNull(),
  perrengueVendedores: real("perrengue_vendedores").notNull().default(5),
  perrengueSeguranca: real("perrengue_seguranca").notNull().default(5),
  clima: text("clima").notNull().default("Temperado"),
  receptividade: text("receptividade").notNull().default("Neutro"),
  custoLow: real("custo_low").notNull().default(150),
  custoMedium: real("custo_medium").notNull().default(350),
  custoHigh: real("custo_high").notNull().default(800),
  transporteRecomendado: text("transporte_recomendado").notNull().default("Transporte Público"),
  transporteDescricao: text("transporte_descricao"),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertDestinationSchema = createInsertSchema(destinations).omit({
  id: true,
  createdAt: true,
});

export type InsertDestination = z.infer<typeof insertDestinationSchema>;
export type Destination = typeof destinations.$inferSelect;

// AI Queries for saving planner suggestions
export const aiQueries = pgTable("ai_queries", {
  id: serial("id").primaryKey(),
  userContext: text("user_context").notNull(),
  destination: text("destination"),
  suggestions: jsonb("suggestions").$type<string[]>().default([]),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertAiQuerySchema = createInsertSchema(aiQueries).omit({
  id: true,
  createdAt: true,
});

export type InsertAiQuery = z.infer<typeof insertAiQuerySchema>;
export type AiQuery = typeof aiQueries.$inferSelect;

// Documents for passport, reservations, etc.
export const documents = pgTable("documents", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  fileData: text("file_data").notNull(),
  mimeType: text("mime_type").notNull(),
  size: integer("size").notNull(),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  createdAt: true,
});

export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type Document = typeof documents.$inferSelect;

// Conversations for AI chat (from Gemini integration)
export const conversations = pgTable("conversations", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id").notNull().references(() => conversations.id, { onDelete: "cascade" }),
  role: text("role").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertConversationSchema = createInsertSchema(conversations).omit({
  id: true,
  createdAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;

// Traveler Profile for personalized recommendations
export const travelerProfiles = pgTable("traveler_profiles", {
  id: serial("id").primaryKey(),
  estilo: text("estilo").notNull().default("medium"), // low, medium, high
  ritmo: text("ritmo").notNull().default("normal"), // leve, normal, intenso
  interesses: text("interesses").array().notNull().default([]), // cultura, comida, natureza, urbano
  sensibilidades: text("sensibilidades").array().notNull().default([]), // cansaço, assédio, risco
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
  updatedAt: timestamp("updated_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertTravelerProfileSchema = createInsertSchema(travelerProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertTravelerProfile = z.infer<typeof insertTravelerProfileSchema>;
export type TravelerProfile = typeof travelerProfiles.$inferSelect;

// Points of Interest for nearby and destination POIs
export const pointsOfInterest = pgTable("points_of_interest", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // restaurante, atração, natureza, cultural, compras
  description: text("description"),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  city: text("city"),
  country: text("country"),
  imageUrl: text("image_url"),
  rating: real("rating"),
  estimatedCost: real("estimated_cost"),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const insertPoiSchema = createInsertSchema(pointsOfInterest).omit({
  id: true,
  createdAt: true,
});

export type InsertPoi = z.infer<typeof insertPoiSchema>;
export type PointOfInterest = typeof pointsOfInterest.$inferSelect;
