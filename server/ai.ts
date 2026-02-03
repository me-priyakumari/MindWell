import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "sk-default-key"
});

export interface SentimentAnalysisResult {
  rating: number; // 1-5 scale
  confidence: number; // 0-1 scale
  sentiment: string; // positive, neutral, negative
  riskFlags: string[];
}

export interface RiskAssessmentResult {
  riskLevel: "low" | "moderate" | "high" | "crisis";
  riskFactors: string[];
  confidenceScore: number;
  recommendations: string[];
  requiresIntervention: boolean;
  summary: string;
}

export interface ChatbotResponse {
  message: string;
  sentiment: string;
  riskFlags: string[];
  supportiveResources?: string[];
}

/**
 * Analyze sentiment of journal entries or chat messages
 */
export async function analyzeSentiment(text: string): Promise<SentimentAnalysisResult> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `You are a mental health sentiment analysis expert. Analyze the text for:
          1. Overall sentiment (positive, neutral, negative)
          2. Mood rating (1-5 where 1=very negative, 5=very positive)
          3. Confidence in your analysis (0-1)
          4. Risk flags for concerning content (suicidal thoughts, self-harm, severe depression, etc.)
          
          Respond with JSON in this exact format: 
          { 
            "rating": number, 
            "confidence": number, 
            "sentiment": "positive|neutral|negative",
            "riskFlags": ["flag1", "flag2"]
          }`
        },
        {
          role: "user",
          content: text
        }
      ],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      rating: Math.max(1, Math.min(5, Math.round(result.rating || 3))),
      confidence: Math.max(0, Math.min(1, result.confidence || 0.5)),
      sentiment: result.sentiment || "neutral",
      riskFlags: result.riskFlags || []
    };
  } catch (error) {
    console.error("Sentiment analysis error:", error);
    return {
      rating: 3,
      confidence: 0.1,
      sentiment: "neutral",
      riskFlags: []
    };
  }
}

/**
 * Comprehensive AI risk assessment based on multiple data points
 */
export async function performRiskAssessment(data: {
  recentMoods: Array<{ moodRating: number; createdAt: Date; notes?: string }>;
  journalEntries: Array<{ content: string; sentimentScore?: number }>;
  assessmentScores: Array<{ type: string; totalScore: number; createdAt: Date }>;
  chatHistory?: Array<{ message: string; riskFlags?: string[] }>;
}): Promise<RiskAssessmentResult> {
  try {
    const prompt = `As a mental health AI specialist, perform a comprehensive risk assessment based on this student data:

Recent Moods (1-5 scale): ${JSON.stringify(data.recentMoods.slice(0, 7))}
Journal Entries: ${JSON.stringify(data.journalEntries.slice(0, 5))}
Assessment Scores: ${JSON.stringify(data.assessmentScores)}
Recent Chat: ${JSON.stringify(data.chatHistory?.slice(-10) || [])}

Assess the risk level and provide recommendations. Consider:
- Mood trends and patterns
- Journal sentiment and content
- Assessment scores (PHQ-9 >15 is severe depression, GAD-7 >15 is severe anxiety)
- Risk factors mentioned in text
- Protective factors and positive indicators

Respond with JSON in this format:
{
  "riskLevel": "low|moderate|high|crisis",
  "riskFactors": ["factor1", "factor2"],
  "confidenceScore": number,
  "recommendations": ["rec1", "rec2"],
  "requiresIntervention": boolean,
  "summary": "Brief assessment summary"
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        { role: "system", content: prompt }
      ],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      riskLevel: result.riskLevel || "low",
      riskFactors: result.riskFactors || [],
      confidenceScore: Math.max(0, Math.min(1, result.confidenceScore || 0.5)),
      recommendations: result.recommendations || [],
      requiresIntervention: Boolean(result.requiresIntervention),
      summary: result.summary || "Risk assessment completed"
    };
  } catch (error) {
    console.error("Risk assessment error:", error);
    return {
      riskLevel: "low",
      riskFactors: [],
      confidenceScore: 0.1,
      recommendations: ["Consider regular check-ins"],
      requiresIntervention: false,
      summary: "Unable to complete assessment - please try again"
    };
  }
}

/**
 * AI chatbot for providing coping strategies and support
 */
export async function generateChatbotResponse(
  userMessage: string,
  conversationHistory: Array<{ role: "user" | "assistant"; content: string }> = [],
  userContext?: { riskLevel?: string; recentMood?: number }
): Promise<ChatbotResponse> {
  try {
    const systemPrompt = `You are MindWell AI Assistant, a supportive mental health chatbot for college students. Your role is to:

1. Provide emotional support and validation
2. Offer evidence-based coping strategies
3. Encourage self-care and healthy habits
4. Recognize crisis situations and direct to appropriate help
5. Be empathetic, non-judgmental, and encouraging

Guidelines:
- Keep responses supportive and hopeful
- Provide specific, actionable coping strategies
- Acknowledge feelings without trying to "fix" everything
- If you detect crisis language, encourage immediate professional help
- Reference campus resources when appropriate
- Stay within your role as a supportive AI, not a therapist

Current user context: ${JSON.stringify(userContext || {})}

Remember: You're not a replacement for professional help. In crisis situations, always encourage immediate professional support.`;

    const messages = [
      { role: "system" as const, content: systemPrompt },
      ...conversationHistory.slice(-10), // Keep last 10 messages for context
      { role: "user" as const, content: userMessage }
    ];

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: messages,
      max_tokens: 300,
      temperature: 0.7
    });

    const botMessage = response.choices[0].message.content || "I'm here to help. Can you tell me more about how you're feeling?";
    
    // Analyze the user message for risks
    const sentiment = await analyzeSentiment(userMessage);
    
    return {
      message: botMessage,
      sentiment: sentiment.sentiment,
      riskFlags: sentiment.riskFlags,
      supportiveResources: sentiment.riskFlags.length > 0 ? [
        "Crisis Text Line: Text HOME to 741741",
        "National Suicide Prevention Lifeline: 988",
        "Campus Counseling Center"
      ] : undefined
    };
  } catch (error) {
    console.error("Chatbot response error:", error);
    return {
      message: "I'm having trouble responding right now. If you're in crisis, please reach out to your campus counseling center or call 988 for immediate support.",
      sentiment: "neutral",
      riskFlags: []
    };
  }
}

/**
 * Generate personalized coping strategies based on user data
 */
export async function generateCopingStrategies(userProfile: {
  recentMoods: number[];
  primaryConcerns: string[];
  preferredActivities?: string[];
  riskLevel: string;
}): Promise<string[]> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: `Generate 5 personalized, evidence-based coping strategies for a college student based on their profile. 
          Make them specific, actionable, and appropriate for their current situation.
          
          Respond with JSON: { "strategies": ["strategy1", "strategy2", ...] }`
        },
        {
          role: "user",
          content: JSON.stringify(userProfile)
        }
      ],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result.strategies || [
      "Practice deep breathing exercises for 5 minutes",
      "Take a short walk outside",
      "Write down three things you're grateful for",
      "Connect with a friend or family member",
      "Engage in a hobby you enjoy"
    ];
  } catch (error) {
    console.error("Coping strategies error:", error);
    return [
      "Practice mindfulness meditation",
      "Exercise or go for a walk",
      "Connect with supportive friends",
      "Maintain regular sleep schedule",
      "Seek professional support if needed"
    ];
  }
}

/**
 * Transcribe voice journal entries using Whisper
 */
export async function transcribeAudio(audioBuffer: Buffer): Promise<{ text: string; duration?: number }> {
  try {
    const file = new File([audioBuffer], "voice-journal.wav", { type: "audio/wav" });
    
    const transcription = await openai.audio.transcriptions.create({
      file: file,
      model: "whisper-1",
      response_format: "json"
    });

    return {
      text: transcription.text,
      duration: transcription.duration || 0
    };
  } catch (error) {
    console.error("Audio transcription error:", error);
    throw new Error("Failed to transcribe audio: " + (error as Error).message);
  }
}
