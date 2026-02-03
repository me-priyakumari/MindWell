import { type User, type InsertUser, type Mood, type InsertMood, type JournalEntry, type InsertJournalEntry, type Assessment, type InsertAssessment, type Resource, type Badge, type UserBadge, type ChatMessage, type PeerConnection, type Appointment, type CrisisIntervention, type RiskAssessment } from "@shared/schema";
import session from "express-session";
import createMemoryStore from "memorystore";
import { randomUUID } from "crypto";

const MemoryStore = createMemoryStore(session);

// Enhanced storage interface for the psychological intervention system
export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User>;
  getUsersByRole(role: string): Promise<User[]>;

  // Mood tracking
  createMood(mood: InsertMood): Promise<Mood>;
  getUserMoods(userId: string, limit?: number): Promise<Mood[]>;
  getMoodsByDateRange(userId: string, startDate: Date, endDate: Date): Promise<Mood[]>;

  // Journal entries
  createJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry>;
  getUserJournalEntries(userId: string, limit?: number): Promise<JournalEntry[]>;
  getJournalEntry(id: string): Promise<JournalEntry | undefined>;
  updateJournalEntry(id: string, updates: Partial<JournalEntry>): Promise<JournalEntry>;
  deleteJournalEntry(id: string): Promise<boolean>;

  // Assessments
  createAssessment(assessment: InsertAssessment & { totalScore: number; riskLevel: string; recommendations: string[] }): Promise<Assessment>;
  getUserAssessments(userId: string, type?: string): Promise<Assessment[]>;
  getLatestAssessment(userId: string, type: string): Promise<Assessment | undefined>;

  // Risk assessments
  createRiskAssessment(riskAssessment: Omit<RiskAssessment, 'id' | 'createdAt'>): Promise<RiskAssessment>;
  getLatestRiskAssessment(userId: string): Promise<RiskAssessment | undefined>;
  getHighRiskUsers(): Promise<RiskAssessment[]>;

  // Resources
  getResources(category?: string, language?: string): Promise<Resource[]>;
  getResource(id: string): Promise<Resource | undefined>;

  // Badges and gamification
  getBadges(): Promise<Badge[]>;
  getUserBadges(userId: string): Promise<UserBadge[]>;
  awardBadge(userId: string, badgeId: string): Promise<UserBadge>;
  updateUserWellnessPoints(userId: string, points: number): Promise<User>;

  // Chat messages
  createChatMessage(message: Omit<ChatMessage, 'id' | 'createdAt'>): Promise<ChatMessage>;
  getChatHistory(userId: string, sessionId?: string): Promise<ChatMessage[]>;

  // Peer support
  getPeerBuddies(): Promise<User[]>;
  createPeerConnection(studentId: string, peerBuddyId: string): Promise<PeerConnection>;
  getUserPeerConnections(userId: string): Promise<PeerConnection[]>;

  // Appointments
  createAppointment(appointment: Omit<Appointment, 'id' | 'createdAt'>): Promise<Appointment>;
  getUserAppointments(userId: string): Promise<Appointment[]>;
  updateAppointment(id: string, updates: Partial<Appointment>): Promise<Appointment>;

  // Crisis interventions
  createCrisisIntervention(intervention: Omit<CrisisIntervention, 'id' | 'createdAt'>): Promise<CrisisIntervention>;
  getCrisisInterventions(userId?: string): Promise<CrisisIntervention[]>;

  // Analytics for admin
  getDashboardStats(): Promise<{
    totalUsers: number;
    activeUsers: number;
    highRiskUsers: number;
    totalAssessments: number;
    averageWellnessScore: number;
  }>;

  sessionStore: session.SessionStore;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private moods: Map<string, Mood>;
  private journalEntries: Map<string, JournalEntry>;
  private assessments: Map<string, Assessment>;
  private riskAssessments: Map<string, RiskAssessment>;
  private resources: Map<string, Resource>;
  private badges: Map<string, Badge>;
  private userBadges: Map<string, UserBadge>;
  private chatMessages: Map<string, ChatMessage>;
  private peerConnections: Map<string, PeerConnection>;
  private appointments: Map<string, Appointment>;
  private crisisInterventions: Map<string, CrisisIntervention>;
  sessionStore: session.SessionStore;

  constructor() {
    this.users = new Map();
    this.moods = new Map();
    this.journalEntries = new Map();
    this.assessments = new Map();
    this.riskAssessments = new Map();
    this.resources = new Map();
    this.badges = new Map();
    this.userBadges = new Map();
    this.chatMessages = new Map();
    this.peerConnections = new Map();
    this.appointments = new Map();
    this.crisisInterventions = new Map();
    
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000,
    });

    this.initializeData();
  }

  private initializeData() {
    // Initialize some default badges
    const defaultBadges: Badge[] = [
      {
        id: randomUUID(),
        name: "First Step",
        description: "Completed your first mood check",
        icon: "🏆",
        category: "mood",
        pointsRequired: 10,
        isActive: true,
        createdAt: new Date()
      },
      {
        id: randomUUID(),
        name: "7-Day Streak",
        description: "Maintained wellness activities for 7 days",
        icon: "🔥",
        category: "streak",
        pointsRequired: 100,
        isActive: true,
        createdAt: new Date()
      },
      {
        id: randomUUID(),
        name: "Knowledge Seeker",
        description: "Explored wellness resources",
        icon: "📚",
        category: "learning",
        pointsRequired: 50,
        isActive: true,
        createdAt: new Date()
      },
      {
        id: randomUUID(),
        name: "Mindful Moment",
        description: "Completed mindfulness exercises",
        icon: "🧘",
        category: "mindfulness",
        pointsRequired: 75,
        isActive: true,
        createdAt: new Date()
      }
    ];

    defaultBadges.forEach(badge => this.badges.set(badge.id, badge));

    // Initialize some default resources
    const defaultResources: Resource[] = [
      {
        id: randomUUID(),
        title: "Managing Exam Anxiety",
        description: "Learn effective strategies to cope with academic stress and exam anxiety",
        content: "Comprehensive guide on managing exam anxiety with practical techniques...",
        type: "article",
        category: "anxiety",
        language: "en",
        estimatedDuration: 15,
        difficulty: "beginner",
        tags: ["anxiety", "exams", "stress"],
        isActive: true,
        createdAt: new Date()
      },
      {
        id: randomUUID(),
        title: "Mindfulness for Students",
        description: "10-minute guided mindfulness meditation for students",
        content: "Audio guide for mindfulness practice...",
        type: "audio",
        category: "mindfulness",
        language: "en",
        estimatedDuration: 10,
        difficulty: "beginner",
        tags: ["mindfulness", "meditation", "relaxation"],
        isActive: true,
        createdAt: new Date()
      },
      {
        id: randomUUID(),
        title: "Building Resilience",
        description: "Video series on developing mental resilience and coping skills",
        content: "Video content on building resilience...",
        type: "video",
        category: "resilience",
        language: "en",
        estimatedDuration: 25,
        difficulty: "intermediate",
        tags: ["resilience", "coping", "mental-health"],
        isActive: true,
        createdAt: new Date()
      }
    ];

    defaultResources.forEach(resource => this.resources.set(resource.id, resource));
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      wellnessPoints: 0,
      wellnessLevel: 1,
      streakCount: 0,
      lastActiveDate: null,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const user = this.users.get(id);
    if (!user) throw new Error("User not found");
    
    const updatedUser = { ...user, ...updates, updatedAt: new Date() };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getUsersByRole(role: string): Promise<User[]> {
    return Array.from(this.users.values()).filter(user => user.role === role);
  }

  async createMood(mood: InsertMood): Promise<Mood> {
    const id = randomUUID();
    const newMood: Mood = { ...mood, id, createdAt: new Date() };
    this.moods.set(id, newMood);
    return newMood;
  }

  async getUserMoods(userId: string, limit = 30): Promise<Mood[]> {
    return Array.from(this.moods.values())
      .filter(mood => mood.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }

  async getMoodsByDateRange(userId: string, startDate: Date, endDate: Date): Promise<Mood[]> {
    return Array.from(this.moods.values())
      .filter(mood => 
        mood.userId === userId && 
        mood.createdAt >= startDate && 
        mood.createdAt <= endDate
      )
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async createJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry> {
    const id = randomUUID();
    const newEntry: JournalEntry = { 
      ...entry, 
      id, 
      sentimentScore: null,
      sentimentConfidence: null,
      createdAt: new Date(), 
      updatedAt: new Date() 
    };
    this.journalEntries.set(id, newEntry);
    return newEntry;
  }

  async getUserJournalEntries(userId: string, limit = 10): Promise<JournalEntry[]> {
    return Array.from(this.journalEntries.values())
      .filter(entry => entry.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }

  async getJournalEntry(id: string): Promise<JournalEntry | undefined> {
    return this.journalEntries.get(id);
  }

  async updateJournalEntry(id: string, updates: Partial<JournalEntry>): Promise<JournalEntry> {
    const entry = this.journalEntries.get(id);
    if (!entry) throw new Error("Journal entry not found");
    
    const updatedEntry = { ...entry, ...updates, updatedAt: new Date() };
    this.journalEntries.set(id, updatedEntry);
    return updatedEntry;
  }

  async deleteJournalEntry(id: string): Promise<boolean> {
    return this.journalEntries.delete(id);
  }

  async createAssessment(assessment: InsertAssessment & { totalScore: number; riskLevel: string; recommendations: string[] }): Promise<Assessment> {
    const id = randomUUID();
    const newAssessment: Assessment = { ...assessment, id, createdAt: new Date() };
    this.assessments.set(id, newAssessment);
    return newAssessment;
  }

  async getUserAssessments(userId: string, type?: string): Promise<Assessment[]> {
    return Array.from(this.assessments.values())
      .filter(assessment => 
        assessment.userId === userId && 
        (!type || assessment.assessmentType === type)
      )
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getLatestAssessment(userId: string, type: string): Promise<Assessment | undefined> {
    const assessments = await this.getUserAssessments(userId, type);
    return assessments[0];
  }

  async createRiskAssessment(riskAssessment: Omit<RiskAssessment, 'id' | 'createdAt'>): Promise<RiskAssessment> {
    const id = randomUUID();
    const newRiskAssessment: RiskAssessment = { ...riskAssessment, id, createdAt: new Date() };
    this.riskAssessments.set(id, newRiskAssessment);
    return newRiskAssessment;
  }

  async getLatestRiskAssessment(userId: string): Promise<RiskAssessment | undefined> {
    return Array.from(this.riskAssessments.values())
      .filter(assessment => assessment.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0];
  }

  async getHighRiskUsers(): Promise<RiskAssessment[]> {
    return Array.from(this.riskAssessments.values())
      .filter(assessment => assessment.riskLevel === 'high' || assessment.riskLevel === 'crisis')
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getResources(category?: string, language = 'en'): Promise<Resource[]> {
    return Array.from(this.resources.values())
      .filter(resource => 
        resource.isActive &&
        resource.language === language &&
        (!category || resource.category === category)
      );
  }

  async getResource(id: string): Promise<Resource | undefined> {
    return this.resources.get(id);
  }

  async getBadges(): Promise<Badge[]> {
    return Array.from(this.badges.values()).filter(badge => badge.isActive);
  }

  async getUserBadges(userId: string): Promise<UserBadge[]> {
    return Array.from(this.userBadges.values()).filter(userBadge => userBadge.userId === userId);
  }

  async awardBadge(userId: string, badgeId: string): Promise<UserBadge> {
    const id = randomUUID();
    const userBadge: UserBadge = { id, userId, badgeId, earnedAt: new Date() };
    this.userBadges.set(id, userBadge);
    return userBadge;
  }

  async updateUserWellnessPoints(userId: string, points: number): Promise<User> {
    const user = this.users.get(userId);
    if (!user) throw new Error("User not found");
    
    const newPoints = user.wellnessPoints + points;
    const newLevel = Math.floor(newPoints / 500) + 1; // Level up every 500 points
    
    return this.updateUser(userId, { 
      wellnessPoints: newPoints, 
      wellnessLevel: newLevel,
      lastActiveDate: new Date()
    });
  }

  async createChatMessage(message: Omit<ChatMessage, 'id' | 'createdAt'>): Promise<ChatMessage> {
    const id = randomUUID();
    const newMessage: ChatMessage = { ...message, id, createdAt: new Date() };
    this.chatMessages.set(id, newMessage);
    return newMessage;
  }

  async getChatHistory(userId: string, sessionId?: string): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values())
      .filter(message => 
        message.userId === userId && 
        (!sessionId || message.sessionId === sessionId)
      )
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async getPeerBuddies(): Promise<User[]> {
    return this.getUsersByRole('peer_buddy');
  }

  async createPeerConnection(studentId: string, peerBuddyId: string): Promise<PeerConnection> {
    const id = randomUUID();
    const connection: PeerConnection = {
      id,
      studentId,
      peerBuddyId,
      status: "active",
      connectionType: "assigned",
      notes: null,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.peerConnections.set(id, connection);
    return connection;
  }

  async getUserPeerConnections(userId: string): Promise<PeerConnection[]> {
    return Array.from(this.peerConnections.values())
      .filter(connection => 
        connection.studentId === userId || connection.peerBuddyId === userId
      );
  }

  async createAppointment(appointment: Omit<Appointment, 'id' | 'createdAt'>): Promise<Appointment> {
    const id = randomUUID();
    const newAppointment: Appointment = { ...appointment, id, createdAt: new Date() };
    this.appointments.set(id, newAppointment);
    return newAppointment;
  }

  async getUserAppointments(userId: string): Promise<Appointment[]> {
    return Array.from(this.appointments.values())
      .filter(appointment => appointment.userId === userId)
      .sort((a, b) => b.appointmentDate.getTime() - a.appointmentDate.getTime());
  }

  async updateAppointment(id: string, updates: Partial<Appointment>): Promise<Appointment> {
    const appointment = this.appointments.get(id);
    if (!appointment) throw new Error("Appointment not found");
    
    const updatedAppointment = { ...appointment, ...updates };
    this.appointments.set(id, updatedAppointment);
    return updatedAppointment;
  }

  async createCrisisIntervention(intervention: Omit<CrisisIntervention, 'id' | 'createdAt'>): Promise<CrisisIntervention> {
    const id = randomUUID();
    const newIntervention: CrisisIntervention = { ...intervention, id, createdAt: new Date() };
    this.crisisInterventions.set(id, newIntervention);
    return newIntervention;
  }

  async getCrisisInterventions(userId?: string): Promise<CrisisIntervention[]> {
    return Array.from(this.crisisInterventions.values())
      .filter(intervention => !userId || intervention.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getDashboardStats(): Promise<{
    totalUsers: number;
    activeUsers: number;
    highRiskUsers: number;
    totalAssessments: number;
    averageWellnessScore: number;
  }> {
    const totalUsers = this.users.size;
    const activeUsers = Array.from(this.users.values())
      .filter(user => user.lastActiveDate && 
        (new Date().getTime() - user.lastActiveDate.getTime()) < 7 * 24 * 60 * 60 * 1000
      ).length;
    
    const highRiskAssessments = Array.from(this.riskAssessments.values())
      .filter(assessment => assessment.riskLevel === 'high' || assessment.riskLevel === 'crisis');
    
    const highRiskUsers = new Set(highRiskAssessments.map(assessment => assessment.userId)).size;
    const totalAssessments = this.assessments.size;
    
    const wellnessScores = Array.from(this.users.values()).map(user => user.wellnessPoints);
    const averageWellnessScore = wellnessScores.length > 0 
      ? wellnessScores.reduce((sum, score) => sum + score, 0) / wellnessScores.length 
      : 0;

    return {
      totalUsers,
      activeUsers,
      highRiskUsers,
      totalAssessments,
      averageWellnessScore
    };
  }
}

export const storage = new MemStorage();
