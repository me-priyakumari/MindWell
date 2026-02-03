import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { analyzeSentiment, performRiskAssessment, generateChatbotResponse, generateCopingStrategies } from "./ai";
import { randomUUID } from "crypto";

// Middleware to check authentication
function requireAuth(req: any, res: any, next: any) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Authentication required" });
  }
  next();
}

// Middleware to check admin role
function requireAdmin(req: any, res: any, next: any) {
  if (!req.isAuthenticated() || req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
}

export function registerRoutes(app: Express): Server {
  // Setup authentication routes
  setupAuth(app);

  // Mood tracking endpoints
  app.get("/api/moods", requireAuth, async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 30;
      const moods = await storage.getUserMoods(req.user.id, limit);
      res.json(moods);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch moods" });
    }
  });

  app.post("/api/moods", requireAuth, async (req, res) => {
    try {
      const { moodRating, moodType, notes, energyLevel, anxietyLevel, stressLevel, sleepQuality, tags } = req.body;
      
      if (!moodRating || !moodType) {
        return res.status(400).json({ message: "Mood rating and type are required" });
      }

      const mood = await storage.createMood({
        userId: req.user.id,
        moodRating,
        moodType,
        notes,
        energyLevel,
        anxietyLevel,
        stressLevel,
        sleepQuality,
        tags
      });

      // Award points for mood tracking
      await storage.updateUserWellnessPoints(req.user.id, 5);

      res.status(201).json(mood);
    } catch (error) {
      res.status(500).json({ message: "Failed to create mood entry" });
    }
  });

  // Journal endpoints
  app.get("/api/journal", requireAuth, async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const entries = await storage.getUserJournalEntries(req.user.id, limit);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch journal entries" });
    }
  });

  app.post("/api/journal", requireAuth, async (req, res) => {
    try {
      const { title, content, mood, tags, isPrivate = true } = req.body;
      
      if (!title || !content) {
        return res.status(400).json({ message: "Title and content are required" });
      }

      // Create journal entry
      const entry = await storage.createJournalEntry({
        userId: req.user.id,
        title,
        content,
        mood,
        tags,
        isPrivate
      });

      // Analyze sentiment using AI
      const sentiment = await analyzeSentiment(content);
      
      // Update entry with sentiment analysis
      const updatedEntry = await storage.updateJournalEntry(entry.id, {
        sentimentScore: sentiment.rating.toString(),
        sentimentConfidence: sentiment.confidence.toString()
      });

      // Award points for journaling
      await storage.updateUserWellnessPoints(req.user.id, 10);

      // Check if AI risk assessment is needed
      if (sentiment.riskFlags.length > 0) {
        const recentMoods = await storage.getUserMoods(req.user.id, 7);
        const recentJournals = await storage.getUserJournalEntries(req.user.id, 5);
        const assessments = await storage.getUserAssessments(req.user.id);

        const riskAssessment = await performRiskAssessment({
          recentMoods,
          journalEntries: recentJournals,
          assessmentScores: assessments.map(a => ({ type: a.assessmentType, totalScore: a.totalScore, createdAt: a.createdAt }))
        });

        if (riskAssessment.requiresIntervention) {
          await storage.createRiskAssessment({
            userId: req.user.id,
            riskLevel: riskAssessment.riskLevel,
            riskFactors: riskAssessment.riskFactors,
            confidenceScore: riskAssessment.confidenceScore.toString(),
            recommendations: riskAssessment.recommendations,
            requiresIntervention: riskAssessment.requiresIntervention,
            isEscalated: riskAssessment.riskLevel === "crisis",
            aiAnalysis: riskAssessment
          });
        }
      }

      res.status(201).json(updatedEntry);
    } catch (error) {
      res.status(500).json({ message: "Failed to create journal entry" });
    }
  });

  app.get("/api/journal/:id", requireAuth, async (req, res) => {
    try {
      const entry = await storage.getJournalEntry(req.params.id);
      if (!entry || entry.userId !== req.user.id) {
        return res.status(404).json({ message: "Journal entry not found" });
      }
      res.json(entry);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch journal entry" });
    }
  });

  app.put("/api/journal/:id", requireAuth, async (req, res) => {
    try {
      const entry = await storage.getJournalEntry(req.params.id);
      if (!entry || entry.userId !== req.user.id) {
        return res.status(404).json({ message: "Journal entry not found" });
      }

      const { title, content, mood, tags, isPrivate } = req.body;
      const updatedEntry = await storage.updateJournalEntry(req.params.id, {
        title,
        content,
        mood,
        tags,
        isPrivate
      });

      // Re-analyze sentiment if content changed
      if (content && content !== entry.content) {
        const sentiment = await analyzeSentiment(content);
        await storage.updateJournalEntry(req.params.id, {
          sentimentScore: sentiment.rating.toString(),
          sentimentConfidence: sentiment.confidence.toString()
        });
      }

      res.json(updatedEntry);
    } catch (error) {
      res.status(500).json({ message: "Failed to update journal entry" });
    }
  });

  app.delete("/api/journal/:id", requireAuth, async (req, res) => {
    try {
      const entry = await storage.getJournalEntry(req.params.id);
      if (!entry || entry.userId !== req.user.id) {
        return res.status(404).json({ message: "Journal entry not found" });
      }

      const deleted = await storage.deleteJournalEntry(req.params.id);
      if (deleted) {
        res.json({ message: "Journal entry deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete journal entry" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete journal entry" });
    }
  });

  // Assessment endpoints
  app.get("/api/assessments", requireAuth, async (req, res) => {
    try {
      const type = req.query.type as string;
      const assessments = await storage.getUserAssessments(req.user.id, type);
      res.json(assessments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch assessments" });
    }
  });

  app.post("/api/assessments", requireAuth, async (req, res) => {
    try {
      const { assessmentType, responses } = req.body;
      
      if (!assessmentType || !responses) {
        return res.status(400).json({ message: "Assessment type and responses are required" });
      }

      // Calculate scores based on assessment type
      let totalScore = 0;
      let riskLevel = "low";
      let recommendations: string[] = [];

      if (assessmentType === "PHQ-9") {
        totalScore = Object.values(responses).reduce((sum: number, score: any) => sum + (score || 0), 0);
        if (totalScore >= 20) riskLevel = "crisis";
        else if (totalScore >= 15) riskLevel = "high";
        else if (totalScore >= 10) riskLevel = "moderate";
        else if (totalScore >= 5) riskLevel = "low";
        
        recommendations = totalScore >= 15 
          ? ["Consider immediate professional help", "Contact counseling center", "Reach out to trusted friend or family"]
          : ["Continue self-care practices", "Monitor mood regularly", "Consider talking to someone you trust"];
      }
      
      if (assessmentType === "GAD-7") {
        totalScore = Object.values(responses).reduce((sum: number, score: any) => sum + (score || 0), 0);
        if (totalScore >= 15) riskLevel = "high";
        else if (totalScore >= 10) riskLevel = "moderate";
        else if (totalScore >= 5) riskLevel = "low";
        
        recommendations = totalScore >= 15
          ? ["Consider professional anxiety treatment", "Practice relaxation techniques", "Limit caffeine intake"]
          : ["Continue stress management", "Regular exercise", "Mindfulness practice"];
      }

      const assessment = await storage.createAssessment({
        userId: req.user.id,
        assessmentType,
        responses,
        totalScore,
        riskLevel,
        recommendations
      });

      // Award points for completing assessment
      await storage.updateUserWellnessPoints(req.user.id, 25);

      res.status(201).json(assessment);
    } catch (error) {
      res.status(500).json({ message: "Failed to create assessment" });
    }
  });

  // Risk assessment endpoint
  app.get("/api/risk-assessment", requireAuth, async (req, res) => {
    try {
      const riskAssessment = await storage.getLatestRiskAssessment(req.user.id);
      res.json(riskAssessment);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch risk assessment" });
    }
  });

  app.post("/api/risk-assessment", requireAuth, async (req, res) => {
    try {
      const recentMoods = await storage.getUserMoods(req.user.id, 7);
      const recentJournals = await storage.getUserJournalEntries(req.user.id, 5);
      const assessments = await storage.getUserAssessments(req.user.id);
      const chatHistory = await storage.getChatHistory(req.user.id);

      const riskAssessment = await performRiskAssessment({
        recentMoods,
        journalEntries: recentJournals,
        assessmentScores: assessments.map(a => ({ type: a.assessmentType, totalScore: a.totalScore, createdAt: a.createdAt })),
        chatHistory
      });

      const savedAssessment = await storage.createRiskAssessment({
        userId: req.user.id,
        riskLevel: riskAssessment.riskLevel,
        riskFactors: riskAssessment.riskFactors,
        confidenceScore: riskAssessment.confidenceScore.toString(),
        recommendations: riskAssessment.recommendations,
        requiresIntervention: riskAssessment.requiresIntervention,
        isEscalated: riskAssessment.riskLevel === "crisis",
        aiAnalysis: riskAssessment
      });

      res.status(201).json(savedAssessment);
    } catch (error) {
      res.status(500).json({ message: "Failed to perform risk assessment" });
    }
  });

  // Resources endpoints
  app.get("/api/resources", async (req, res) => {
    try {
      const category = req.query.category as string;
      const language = req.query.language as string || "en";
      const resources = await storage.getResources(category, language);
      res.json(resources);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch resources" });
    }
  });

  app.get("/api/resources/:id", async (req, res) => {
    try {
      const resource = await storage.getResource(req.params.id);
      if (!resource) {
        return res.status(404).json({ message: "Resource not found" });
      }
      res.json(resource);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch resource" });
    }
  });

  // Chatbot endpoints
  app.get("/api/chat", requireAuth, async (req, res) => {
    try {
      const sessionId = req.query.sessionId as string;
      const messages = await storage.getChatHistory(req.user.id, sessionId);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch chat history" });
    }
  });

  app.post("/api/chat", requireAuth, async (req, res) => {
    try {
      const { message, sessionId = randomUUID() } = req.body;
      
      if (!message) {
        return res.status(400).json({ message: "Message is required" });
      }

      // Save user message
      await storage.createChatMessage({
        userId: req.user.id,
        message,
        isUserMessage: true,
        sessionId
      });

      // Get recent chat history for context
      const recentMessages = await storage.getChatHistory(req.user.id, sessionId);
      const conversationHistory = recentMessages.slice(-10).map(msg => ({
        role: msg.isUserMessage ? "user" as const : "assistant" as const,
        content: msg.isUserMessage ? msg.message : msg.aiResponse || ""
      }));

      // Get user context for better responses
      const latestRiskAssessment = await storage.getLatestRiskAssessment(req.user.id);
      const recentMoods = await storage.getUserMoods(req.user.id, 3);
      
      const userContext = {
        riskLevel: latestRiskAssessment?.riskLevel,
        recentMood: recentMoods[0]?.moodRating
      };

      // Generate AI response
      const botResponse = await generateChatbotResponse(message, conversationHistory, userContext);

      // Save AI response
      const aiMessage = await storage.createChatMessage({
        userId: req.user.id,
        message: botResponse.message,
        isUserMessage: false,
        aiResponse: botResponse.message,
        sentiment: botResponse.sentiment,
        riskFlags: botResponse.riskFlags,
        sessionId
      });

      // Award points for using chatbot
      await storage.updateUserWellnessPoints(req.user.id, 3);

      res.json({
        message: botResponse.message,
        sessionId,
        riskFlags: botResponse.riskFlags,
        supportiveResources: botResponse.supportiveResources
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to generate response" });
    }
  });

  // Gamification endpoints
  app.get("/api/badges", requireAuth, async (req, res) => {
    try {
      const allBadges = await storage.getBadges();
      const userBadges = await storage.getUserBadges(req.user.id);
      const earnedBadgeIds = new Set(userBadges.map(ub => ub.badgeId));
      
      const badgesWithStatus = allBadges.map(badge => ({
        ...badge,
        earned: earnedBadgeIds.has(badge.id),
        earnedAt: userBadges.find(ub => ub.badgeId === badge.id)?.earnedAt
      }));
      
      res.json(badgesWithStatus);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch badges" });
    }
  });

  app.get("/api/user/stats", requireAuth, async (req, res) => {
    try {
      const user = req.user;
      const userBadges = await storage.getUserBadges(user.id);
      const recentMoods = await storage.getUserMoods(user.id, 7);
      const journalEntries = await storage.getUserJournalEntries(user.id, 10);
      
      res.json({
        wellnessPoints: user.wellnessPoints,
        wellnessLevel: user.wellnessLevel,
        streakCount: user.streakCount,
        badgeCount: userBadges.length,
        moodAverage: recentMoods.length > 0 
          ? recentMoods.reduce((sum, mood) => sum + mood.moodRating, 0) / recentMoods.length 
          : null,
        journalCount: journalEntries.length
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user stats" });
    }
  });

  // Peer support endpoints
  app.get("/api/peer-buddies", requireAuth, async (req, res) => {
    try {
      const peerBuddies = await storage.getPeerBuddies();
      // Don't expose sensitive information
      const publicBuddyInfo = peerBuddies.map(buddy => ({
        id: buddy.id,
        fullName: buddy.fullName,
        username: buddy.username
      }));
      res.json(publicBuddyInfo);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch peer buddies" });
    }
  });

  app.post("/api/peer-connection", requireAuth, async (req, res) => {
    try {
      const { peerBuddyId } = req.body;
      
      if (!peerBuddyId) {
        return res.status(400).json({ message: "Peer buddy ID is required" });
      }

      const connection = await storage.createPeerConnection(req.user.id, peerBuddyId);
      res.status(201).json(connection);
    } catch (error) {
      res.status(500).json({ message: "Failed to create peer connection" });
    }
  });

  // Appointments endpoints
  app.get("/api/appointments", requireAuth, async (req, res) => {
    try {
      const appointments = await storage.getUserAppointments(req.user.id);
      res.json(appointments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch appointments" });
    }
  });

  app.post("/api/appointments", requireAuth, async (req, res) => {
    try {
      const { counselorName, appointmentDate, duration = 60, type = "virtual", notes, isUrgent = false } = req.body;
      
      if (!counselorName || !appointmentDate) {
        return res.status(400).json({ message: "Counselor name and appointment date are required" });
      }

      const appointment = await storage.createAppointment({
        userId: req.user.id,
        counselorName,
        appointmentDate: new Date(appointmentDate),
        duration,
        type,
        notes,
        isUrgent,
        status: "scheduled"
      });

      res.status(201).json(appointment);
    } catch (error) {
      res.status(500).json({ message: "Failed to create appointment" });
    }
  });

  // Crisis intervention endpoint
  app.post("/api/crisis", requireAuth, async (req, res) => {
    try {
      const { triggerReason, actionTaken } = req.body;
      
      const intervention = await storage.createCrisisIntervention({
        userId: req.user.id,
        triggerReason,
        actionTaken: actionTaken || "Crisis help button pressed",
        contactedPersons: ["Crisis Helpline", "Campus Counseling"],
        followUpRequired: true
      });

      // Create urgent risk assessment
      await storage.createRiskAssessment({
        userId: req.user.id,
        riskLevel: "crisis",
        riskFactors: ["Crisis help requested"],
        confidenceScore: "1.0",
        recommendations: ["Immediate professional intervention", "Emergency contact"],
        requiresIntervention: true,
        isEscalated: true,
        aiAnalysis: { summary: "Crisis intervention triggered by user" }
      });

      res.status(201).json({
        message: "Crisis intervention initiated",
        helplineNumber: "988",
        textLine: "Text HOME to 741741",
        campusSupport: "Campus Counseling Center"
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to initiate crisis intervention" });
    }
  });

  // Coping strategies endpoint
  app.get("/api/coping-strategies", requireAuth, async (req, res) => {
    try {
      const recentMoods = await storage.getUserMoods(req.user.id, 7);
      const latestAssessment = await storage.getLatestRiskAssessment(req.user.id);
      
      const strategies = await generateCopingStrategies({
        recentMoods: recentMoods.map(m => m.moodRating),
        primaryConcerns: latestAssessment?.riskFactors || [],
        riskLevel: latestAssessment?.riskLevel || "low"
      });

      res.json({ strategies });
    } catch (error) {
      res.status(500).json({ message: "Failed to generate coping strategies" });
    }
  });

  // Admin endpoints
  app.get("/api/admin/dashboard", requireAdmin, async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      const highRiskUsers = await storage.getHighRiskUsers();
      const crisisInterventions = await storage.getCrisisInterventions();
      
      res.json({
        stats,
        highRiskCount: highRiskUsers.length,
        recentCrisis: crisisInterventions.slice(0, 10)
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch admin dashboard data" });
    }
  });

  app.get("/api/admin/users", requireAdmin, async (req, res) => {
    try {
      const role = req.query.role as string;
      const users = await storage.getUsersByRole(role || "student");
      
      // Remove sensitive information
      const publicUsers = users.map(user => ({
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        role: user.role,
        isActive: user.isActive,
        wellnessLevel: user.wellnessLevel,
        createdAt: user.createdAt
      }));
      
      res.json(publicUsers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
