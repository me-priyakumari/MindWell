import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, jsonb, decimal } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User roles enum
export const UserRole = {
  STUDENT: "student",
  PEER_BUDDY: "peer_buddy", 
  ADMIN: "admin"
} as const;

export const RiskLevel = {
  LOW: "low",
  MODERATE: "moderate",
  HIGH: "high", 
  CRISIS: "crisis"
} as const;

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  role: text("role").notNull().default(UserRole.STUDENT),
  isActive: boolean("is_active").notNull().default(true),
  wellnessPoints: integer("wellness_points").notNull().default(0),
  wellnessLevel: integer("wellness_level").notNull().default(1),
  streakCount: integer("streak_count").notNull().default(0),
  lastActiveDate: timestamp("last_active_date"),
  preferredLanguage: text("preferred_language").notNull().default("en"),
  createdAt: timestamp("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`)
});

// Mood tracking table
export const moods = pgTable("moods", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  moodRating: integer("mood_rating").notNull(), // 1-5 scale
  moodType: text("mood_type").notNull(), // very-sad, sad, neutral, happy, very-happy
  notes: text("notes"),
  energyLevel: integer("energy_level"), // 1-5 scale
  anxietyLevel: integer("anxiety_level"), // 1-5 scale
  stressLevel: integer("stress_level"), // 1-5 scale
  sleepQuality: integer("sleep_quality"), // 1-5 scale
  tags: text("tags").array(), // mood-related tags
  createdAt: timestamp("created_at").notNull().default(sql`CURRENT_TIMESTAMP`)
});

// Journal entries table
export const journalEntries = pgTable("journal_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  content: text("content").notNull(),
  mood: text("mood"),
  sentimentScore: decimal("sentiment_score"), // AI-analyzed sentiment
  sentimentConfidence: decimal("sentiment_confidence"),
  tags: text("tags").array(),
  isPrivate: boolean("is_private").notNull().default(true),
  voiceTranscription: text("voice_transcription"), // For voice journals
  createdAt: timestamp("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`)
});

// Assessment responses table (PHQ-9, GAD-7, GHQ)
export const assessments = pgTable("assessments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  assessmentType: text("assessment_type").notNull(), // PHQ-9, GAD-7, GHQ
  responses: jsonb("responses").notNull(), // JSON object with question-answer pairs
  totalScore: integer("total_score").notNull(),
  riskLevel: text("risk_level").notNull(), // low, moderate, high, crisis
  recommendations: text("recommendations").array(),
  createdAt: timestamp("created_at").notNull().default(sql`CURRENT_TIMESTAMP`)
});

// Risk assessments table
export const riskAssessments = pgTable("risk_assessments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  riskLevel: text("risk_level").notNull(),
  riskFactors: text("risk_factors").array(),
  confidenceScore: decimal("confidence_score"),
  recommendations: text("recommendations").array(),
  requiresIntervention: boolean("requires_intervention").notNull().default(false),
  isEscalated: boolean("is_escalated").notNull().default(false),
  aiAnalysis: jsonb("ai_analysis"), // Full AI analysis results
  createdAt: timestamp("created_at").notNull().default(sql`CURRENT_TIMESTAMP`)
});

// Badges and achievements table
export const badges = pgTable("badges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(), // Icon identifier
  category: text("category").notNull(), // streak, mood, journal, etc.
  pointsRequired: integer("points_required"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().default(sql`CURRENT_TIMESTAMP`)
});

// User badges (earned achievements)
export const userBadges = pgTable("user_badges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  badgeId: varchar("badge_id").notNull().references(() => badges.id),
  earnedAt: timestamp("earned_at").notNull().default(sql`CURRENT_TIMESTAMP`)
});

// Resources table (psychoeducational content)
export const resources = pgTable("resources", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  content: text("content").notNull(),
  type: text("type").notNull(), // video, audio, article, exercise
  category: text("category").notNull(), // anxiety, depression, stress, etc.
  language: text("language").notNull().default("en"),
  url: text("url"), // External URL if applicable
  thumbnailUrl: text("thumbnail_url"),
  estimatedDuration: integer("estimated_duration"), // in minutes
  difficulty: text("difficulty"), // beginner, intermediate, advanced
  tags: text("tags").array(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().default(sql`CURRENT_TIMESTAMP`)
});

// Chat messages table (AI chatbot interactions)
export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  message: text("message").notNull(),
  isUserMessage: boolean("is_user_message").notNull(),
  aiResponse: text("ai_response"),
  sentiment: text("sentiment"),
  riskFlags: text("risk_flags").array(),
  sessionId: varchar("session_id"),
  createdAt: timestamp("created_at").notNull().default(sql`CURRENT_TIMESTAMP`)
});

// Peer support connections
export const peerConnections = pgTable("peer_connections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => users.id),
  peerBuddyId: varchar("peer_buddy_id").notNull().references(() => users.id),
  status: text("status").notNull().default("active"), // active, inactive, completed
  connectionType: text("connection_type").notNull(), // assigned, requested
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`)
});

// Counselor appointments
export const appointments = pgTable("appointments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  counselorName: text("counselor_name").notNull(),
  appointmentDate: timestamp("appointment_date").notNull(),
  duration: integer("duration").notNull().default(60), // in minutes
  type: text("type").notNull(), // in-person, virtual, phone
  status: text("status").notNull().default("scheduled"), // scheduled, completed, cancelled
  notes: text("notes"),
  isUrgent: boolean("is_urgent").notNull().default(false),
  createdAt: timestamp("created_at").notNull().default(sql`CURRENT_TIMESTAMP`)
});

// Crisis interventions log
export const crisisInterventions = pgTable("crisis_interventions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  triggerReason: text("trigger_reason").notNull(),
  actionTaken: text("action_taken").notNull(),
  contactedPersons: text("contacted_persons").array(),
  outcome: text("outcome"),
  followUpRequired: boolean("follow_up_required").notNull().default(true),
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").notNull().default(sql`CURRENT_TIMESTAMP`)
});

// Define relations
export const usersRelations = relations(users, ({ many }) => ({
  moods: many(moods),
  journalEntries: many(journalEntries),
  assessments: many(assessments),
  riskAssessments: many(riskAssessments),
  userBadges: many(userBadges),
  chatMessages: many(chatMessages),
  peerConnectionsAsStudent: many(peerConnections, { relationName: "studentConnections" }),
  peerConnectionsAsPeer: many(peerConnections, { relationName: "peerConnections" }),
  appointments: many(appointments),
  crisisInterventions: many(crisisInterventions)
}));

export const moodsRelations = relations(moods, ({ one }) => ({
  user: one(users, { fields: [moods.userId], references: [users.id] })
}));

export const journalEntriesRelations = relations(journalEntries, ({ one }) => ({
  user: one(users, { fields: [journalEntries.userId], references: [users.id] })
}));

export const assessmentsRelations = relations(assessments, ({ one }) => ({
  user: one(users, { fields: [assessments.userId], references: [users.id] })
}));

export const riskAssessmentsRelations = relations(riskAssessments, ({ one }) => ({
  user: one(users, { fields: [riskAssessments.userId], references: [users.id] })
}));

export const userBadgesRelations = relations(userBadges, ({ one }) => ({
  user: one(users, { fields: [userBadges.userId], references: [users.id] }),
  badge: one(badges, { fields: [userBadges.badgeId], references: [badges.id] })
}));

export const badgesRelations = relations(badges, ({ many }) => ({
  userBadges: many(userBadges)
}));

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  user: one(users, { fields: [chatMessages.userId], references: [users.id] })
}));

export const peerConnectionsRelations = relations(peerConnections, ({ one }) => ({
  student: one(users, { fields: [peerConnections.studentId], references: [users.id], relationName: "studentConnections" }),
  peerBuddy: one(users, { fields: [peerConnections.peerBuddyId], references: [users.id], relationName: "peerConnections" })
}));

export const appointmentsRelations = relations(appointments, ({ one }) => ({
  user: one(users, { fields: [appointments.userId], references: [users.id] })
}));

export const crisisInterventionsRelations = relations(crisisInterventions, ({ one }) => ({
  user: one(users, { fields: [crisisInterventions.userId], references: [users.id] })
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  wellnessPoints: true,
  wellnessLevel: true,
  streakCount: true,
  lastActiveDate: true
});

export const insertMoodSchema = createInsertSchema(moods).omit({
  id: true,
  createdAt: true
});

export const insertJournalEntrySchema = createInsertSchema(journalEntries).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  sentimentScore: true,
  sentimentConfidence: true
});

export const insertAssessmentSchema = createInsertSchema(assessments).omit({
  id: true,
  createdAt: true,
  totalScore: true,
  riskLevel: true,
  recommendations: true
});

export const insertResourceSchema = createInsertSchema(resources).omit({
  id: true,
  createdAt: true
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  createdAt: true
});

export const insertAppointmentSchema = createInsertSchema(appointments).omit({
  id: true,
  createdAt: true
});

export const insertCrisisInterventionSchema = createInsertSchema(crisisInterventions).omit({
  id: true,
  createdAt: true
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertMood = z.infer<typeof insertMoodSchema>;
export type Mood = typeof moods.$inferSelect;
export type InsertJournalEntry = z.infer<typeof insertJournalEntrySchema>;
export type JournalEntry = typeof journalEntries.$inferSelect;
export type InsertAssessment = z.infer<typeof insertAssessmentSchema>;
export type Assessment = typeof assessments.$inferSelect;
export type Resource = typeof resources.$inferSelect;
export type Badge = typeof badges.$inferSelect;
export type UserBadge = typeof userBadges.$inferSelect;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type PeerConnection = typeof peerConnections.$inferSelect;
export type Appointment = typeof appointments.$inferSelect;
export type CrisisIntervention = typeof crisisInterventions.$inferSelect;
export type RiskAssessment = typeof riskAssessments.$inferSelect;
