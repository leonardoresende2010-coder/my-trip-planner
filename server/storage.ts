import { 
  users, destinations, aiQueries, documents, conversations, messages,
  travelerProfiles, pointsOfInterest,
  type User, type InsertUser,
  type Destination, type InsertDestination,
  type AiQuery, type InsertAiQuery,
  type Document, type InsertDocument,
  type Conversation, type InsertConversation,
  type Message, type InsertMessage,
  type TravelerProfile, type InsertTravelerProfile,
  type PointOfInterest, type InsertPoi
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, ilike, or, and } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Destinations
  getDestination(id: number): Promise<Destination | undefined>;
  searchDestinations(query: string): Promise<Destination[]>;
  getAllDestinations(): Promise<Destination[]>;
  createDestination(destination: InsertDestination): Promise<Destination>;
  
  // AI Queries
  getAiQueries(): Promise<AiQuery[]>;
  createAiQuery(query: InsertAiQuery): Promise<AiQuery>;
  
  // Documents
  getDocuments(): Promise<Document[]>;
  getDocument(id: number): Promise<Document | undefined>;
  createDocument(doc: InsertDocument): Promise<Document>;
  deleteDocument(id: number): Promise<void>;
  
  // Conversations
  getConversation(id: number): Promise<Conversation | undefined>;
  getAllConversations(): Promise<Conversation[]>;
  createConversation(title: string): Promise<Conversation>;
  deleteConversation(id: number): Promise<void>;
  
  // Messages
  getMessagesByConversation(conversationId: number): Promise<Message[]>;
  createMessage(conversationId: number, role: string, content: string): Promise<Message>;
  
  // Traveler Profiles
  getTravelerProfile(id: number): Promise<TravelerProfile | undefined>;
  getLatestProfile(): Promise<TravelerProfile | undefined>;
  createTravelerProfile(profile: InsertTravelerProfile): Promise<TravelerProfile>;
  updateTravelerProfile(id: number, profile: Partial<InsertTravelerProfile>): Promise<TravelerProfile | undefined>;
  
  // Points of Interest
  getPoi(id: number): Promise<PointOfInterest | undefined>;
  getPoisByCity(city: string): Promise<PointOfInterest[]>;
  getPoisNearby(lat: number, lng: number, radiusKm?: number): Promise<PointOfInterest[]>;
  createPoi(poi: InsertPoi): Promise<PointOfInterest>;
  createManyPois(pois: InsertPoi[]): Promise<PointOfInterest[]>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Destinations
  async getDestination(id: number): Promise<Destination | undefined> {
    const [destination] = await db.select().from(destinations).where(eq(destinations.id, id));
    return destination || undefined;
  }

  async searchDestinations(query: string): Promise<Destination[]> {
    return db.select().from(destinations).where(
      or(
        ilike(destinations.name, `%${query}%`),
        ilike(destinations.country, `%${query}%`)
      )
    );
  }

  async getAllDestinations(): Promise<Destination[]> {
    return db.select().from(destinations).orderBy(desc(destinations.createdAt));
  }

  async createDestination(destination: InsertDestination): Promise<Destination> {
    const [newDest] = await db.insert(destinations).values(destination).returning();
    return newDest;
  }

  // AI Queries
  async getAiQueries(): Promise<AiQuery[]> {
    return db.select().from(aiQueries).orderBy(desc(aiQueries.createdAt));
  }

  async createAiQuery(query: InsertAiQuery): Promise<AiQuery> {
    const [newQuery] = await db.insert(aiQueries).values(query).returning();
    return newQuery;
  }

  // Documents
  async getDocuments(): Promise<Document[]> {
    return db.select().from(documents).orderBy(desc(documents.createdAt));
  }

  async getDocument(id: number): Promise<Document | undefined> {
    const [doc] = await db.select().from(documents).where(eq(documents.id, id));
    return doc || undefined;
  }

  async createDocument(doc: InsertDocument): Promise<Document> {
    const [newDoc] = await db.insert(documents).values(doc).returning();
    return newDoc;
  }

  async deleteDocument(id: number): Promise<void> {
    await db.delete(documents).where(eq(documents.id, id));
  }

  // Conversations
  async getConversation(id: number): Promise<Conversation | undefined> {
    const [conversation] = await db.select().from(conversations).where(eq(conversations.id, id));
    return conversation || undefined;
  }

  async getAllConversations(): Promise<Conversation[]> {
    return db.select().from(conversations).orderBy(desc(conversations.createdAt));
  }

  async createConversation(title: string): Promise<Conversation> {
    const [conversation] = await db.insert(conversations).values({ title }).returning();
    return conversation;
  }

  async deleteConversation(id: number): Promise<void> {
    await db.delete(messages).where(eq(messages.conversationId, id));
    await db.delete(conversations).where(eq(conversations.id, id));
  }

  // Messages
  async getMessagesByConversation(conversationId: number): Promise<Message[]> {
    return db.select().from(messages).where(eq(messages.conversationId, conversationId)).orderBy(messages.createdAt);
  }

  async createMessage(conversationId: number, role: string, content: string): Promise<Message> {
    const [message] = await db.insert(messages).values({ conversationId, role, content }).returning();
    return message;
  }

  // Traveler Profiles
  async getTravelerProfile(id: number): Promise<TravelerProfile | undefined> {
    const [profile] = await db.select().from(travelerProfiles).where(eq(travelerProfiles.id, id));
    return profile || undefined;
  }

  async getLatestProfile(): Promise<TravelerProfile | undefined> {
    const [profile] = await db.select().from(travelerProfiles).orderBy(desc(travelerProfiles.updatedAt)).limit(1);
    return profile || undefined;
  }

  async createTravelerProfile(profile: InsertTravelerProfile): Promise<TravelerProfile> {
    const [newProfile] = await db.insert(travelerProfiles).values(profile).returning();
    return newProfile;
  }

  async updateTravelerProfile(id: number, profile: Partial<InsertTravelerProfile>): Promise<TravelerProfile | undefined> {
    const [updated] = await db.update(travelerProfiles)
      .set({ ...profile, updatedAt: new Date() })
      .where(eq(travelerProfiles.id, id))
      .returning();
    return updated || undefined;
  }

  // Points of Interest
  async getPoi(id: number): Promise<PointOfInterest | undefined> {
    const [poi] = await db.select().from(pointsOfInterest).where(eq(pointsOfInterest.id, id));
    return poi || undefined;
  }

  async getPoisByCity(city: string): Promise<PointOfInterest[]> {
    return db.select().from(pointsOfInterest).where(ilike(pointsOfInterest.city, `%${city}%`));
  }

  async getPoisNearby(lat: number, lng: number, radiusKm: number = 10): Promise<PointOfInterest[]> {
    const allPois = await db.select().from(pointsOfInterest);
    return allPois.filter(poi => {
      const distance = this.haversineDistance(lat, lng, poi.lat, poi.lng);
      return distance <= radiusKm;
    });
  }

  private haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  async createPoi(poi: InsertPoi): Promise<PointOfInterest> {
    const [newPoi] = await db.insert(pointsOfInterest).values(poi).returning();
    return newPoi;
  }

  async createManyPois(pois: InsertPoi[]): Promise<PointOfInterest[]> {
    if (pois.length === 0) return [];
    return db.insert(pointsOfInterest).values(pois).returning();
  }
}

export const storage = new DatabaseStorage();
