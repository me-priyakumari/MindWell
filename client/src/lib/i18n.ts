// Internationalization utility for the Digital Psychological Intervention System
// Supports multiple languages for accessibility across diverse student populations

export type Language = 'en' | 'es' | 'fr' | 'hi' | 'zh' | 'ar';

export interface TranslationKeys {
  // Navigation and common terms
  'nav.dashboard': string;
  'nav.moodTracker': string;
  'nav.journal': string;
  'nav.assessment': string;
  'nav.resources': string;
  'nav.community': string;
  'nav.admin': string;
  'common.loading': string;
  'common.error': string;
  'common.success': string;
  'common.cancel': string;
  'common.save': string;
  'common.delete': string;
  'common.edit': string;
  'common.view': string;
  'common.back': string;
  'common.next': string;
  'common.previous': string;
  'common.submit': string;
  'common.close': string;

  // Authentication
  'auth.login': string;
  'auth.register': string;
  'auth.logout': string;
  'auth.email': string;
  'auth.password': string;
  'auth.confirmPassword': string;
  'auth.fullName': string;
  'auth.username': string;
  'auth.role': string;
  'auth.welcome': string;
  'auth.createAccount': string;
  'auth.signIn': string;
  'auth.forgotPassword': string;
  'auth.rememberMe': string;
  
  // Crisis and support
  'crisis.getHelpNow': string;
  'crisis.youAreNotAlone': string;
  'crisis.emergencyHelp': string;
  'crisis.suicidePreventionLifeline': string;
  'crisis.crisisTextLine': string;
  'crisis.campusCounseling': string;
  'crisis.callNow': string;
  'crisis.textNow': string;
  'crisis.confidentialSupport': string;
  
  // Mood tracking
  'mood.trackMood': string;
  'mood.howAreYouFeeling': string;
  'mood.veryHappy': string;
  'mood.happy': string;
  'mood.neutral': string;
  'mood.sad': string;
  'mood.verySad': string;
  'mood.energyLevel': string;
  'mood.anxietyLevel': string;
  'mood.stressLevel': string;
  'mood.sleepQuality': string;
  'mood.notes': string;
  'mood.logMood': string;
  'mood.moodHistory': string;
  'mood.weeklyAverage': string;
  'mood.trend': string;
  'mood.improving': string;
  'mood.stable': string;
  'mood.declining': string;
  
  // Journal
  'journal.title': string;
  'journal.content': string;
  'journal.newEntry': string;
  'journal.createEntry': string;
  'journal.editEntry': string;
  'journal.deleteEntry': string;
  'journal.privateEntry': string;
  'journal.publicEntry': string;
  'journal.tags': string;
  'journal.mood': string;
  'journal.sentiment': string;
  'journal.positive': string;
  'journal.negative': string;
  'journal.expressThoughts': string;
  'journal.voiceJournal': string;
  
  // Assessments
  'assessment.mentalHealthAssessment': string;
  'assessment.phq9': string;
  'assessment.gad7': string;
  'assessment.ghq': string;
  'assessment.depressionScreening': string;
  'assessment.anxietyScreening': string;
  'assessment.generalHealth': string;
  'assessment.startAssessment': string;
  'assessment.retakeAssessment': string;
  'assessment.questionOf': string;
  'assessment.notAtAll': string;
  'assessment.severalDays': string;
  'assessment.moreThanHalfDays': string;
  'assessment.nearlyEveryDay': string;
  'assessment.overLastTwoWeeks': string;
  'assessment.riskLevel': string;
  'assessment.lowRisk': string;
  'assessment.moderateRisk': string;
  'assessment.highRisk': string;
  'assessment.crisisRisk': string;
  'assessment.recommendations': string;
  'assessment.totalScore': string;
  
  // Resources
  'resources.library': string;
  'resources.searchResources': string;
  'resources.allCategories': string;
  'resources.allTypes': string;
  'resources.videos': string;
  'resources.audio': string;
  'resources.articles': string;
  'resources.exercises': string;
  'resources.anxiety': string;
  'resources.depression': string;
  'resources.stress': string;
  'resources.mindfulness': string;
  'resources.resilience': string;
  'resources.coping': string;
  'resources.selfCare': string;
  'resources.beginner': string;
  'resources.intermediate': string;
  'resources.advanced': string;
  'resources.duration': string;
  'resources.watch': string;
  'resources.listen': string;
  'resources.read': string;
  'resources.start': string;
  
  // Community and peer support
  'community.peerSupport': string;
  'community.connectPeerBuddy': string;
  'community.peerBuddy': string;
  'community.counseling': string;
  'community.bookAppointment': string;
  'community.scheduledAppointments': string;
  'community.virtualSession': string;
  'community.inPersonSession': string;
  'community.phoneSession': string;
  'community.urgentAppointment': string;
  'community.counselorName': string;
  'community.appointmentDate': string;
  'community.appointmentTime': string;
  'community.appointmentNotes': string;
  'community.communityForum': string;
  'community.discussions': string;
  'community.supportGroup': string;
  
  // Gamification
  'gamification.wellnessLevel': string;
  'gamification.wellnessPoints': string;
  'gamification.dayStreak': string;
  'gamification.badges': string;
  'gamification.achievements': string;
  'gamification.nextGoals': string;
  'gamification.weeklyGoals': string;
  'gamification.earnPoints': string;
  'gamification.levelUp': string;
  'gamification.congratulations': string;
  
  // AI and chatbot
  'ai.assistant': string;
  'ai.chat': string;
  'ai.copingStrategies': string;
  'ai.getSupport': string;
  'ai.typeMessage': string;
  'ai.voiceInput': string;
  'ai.sendMessage': string;
  'ai.aiInsights': string;
  'ai.recommendations': string;
  'ai.riskAssessment': string;
  'ai.analysisComplete': string;
  'ai.wellnessScore': string;
  
  // Dashboard and greetings
  'dashboard.goodMorning': string;
  'dashboard.goodAfternoon': string;
  'dashboard.goodEvening': string;
  'dashboard.welcomeBack': string;
  'dashboard.checkInWellness': string;
  'dashboard.currentStatus': string;
  'dashboard.wellnessJourney': string;
  'dashboard.quickActions': string;
  'dashboard.recentActivity': string;
  'dashboard.todaysPlan': string;
  'dashboard.customizePlan': string;
  
  // Wellness status
  'wellness.excellent': string;
  'wellness.good': string;
  'wellness.fair': string;
  'wellness.poor': string;
  'wellness.needsAttention': string;
  'wellness.seekSupport': string;
  'wellness.keepUp': string;
  'wellness.improving': string;
  'wellness.monitoring': string;
  
  // Admin dashboard
  'admin.dashboard': string;
  'admin.systemHealth': string;
  'admin.userStats': string;
  'admin.highRiskUsers': string;
  'admin.crisisInterventions': string;
  'admin.analytics': string;
  'admin.userManagement': string;
  'admin.totalUsers': string;
  'admin.activeUsers': string;
  'admin.platformSafety': string;
  'admin.wellnessTrends': string;
  'admin.engagementStats': string;
}

// English translations (default)
const enTranslations: TranslationKeys = {
  // Navigation and common
  'nav.dashboard': 'Dashboard',
  'nav.moodTracker': 'Mood Tracker',
  'nav.journal': 'Journal',
  'nav.assessment': 'Assessment',
  'nav.resources': 'Resources',
  'nav.community': 'Community',
  'nav.admin': 'Admin',
  'common.loading': 'Loading...',
  'common.error': 'Error',
  'common.success': 'Success',
  'common.cancel': 'Cancel',
  'common.save': 'Save',
  'common.delete': 'Delete',
  'common.edit': 'Edit',
  'common.view': 'View',
  'common.back': 'Back',
  'common.next': 'Next',
  'common.previous': 'Previous',
  'common.submit': 'Submit',
  'common.close': 'Close',

  // Authentication
  'auth.login': 'Login',
  'auth.register': 'Register',
  'auth.logout': 'Logout',
  'auth.email': 'Email',
  'auth.password': 'Password',
  'auth.confirmPassword': 'Confirm Password',
  'auth.fullName': 'Full Name',
  'auth.username': 'Username',
  'auth.role': 'Role',
  'auth.welcome': 'Welcome',
  'auth.createAccount': 'Create Account',
  'auth.signIn': 'Sign In',
  'auth.forgotPassword': 'Forgot Password?',
  'auth.rememberMe': 'Remember Me',

  // Crisis and support
  'crisis.getHelpNow': 'Get Help Now',
  'crisis.youAreNotAlone': 'You are not alone',
  'crisis.emergencyHelp': 'Emergency Help',
  'crisis.suicidePreventionLifeline': 'National Suicide Prevention Lifeline',
  'crisis.crisisTextLine': 'Crisis Text Line',
  'crisis.campusCounseling': 'Campus Counseling Center',
  'crisis.callNow': 'Call Now',
  'crisis.textNow': 'Text Now',
  'crisis.confidentialSupport': '24/7 free and confidential support',

  // Mood tracking
  'mood.trackMood': 'Track Mood',
  'mood.howAreYouFeeling': 'How are you feeling today?',
  'mood.veryHappy': 'Very Happy',
  'mood.happy': 'Happy',
  'mood.neutral': 'Neutral',
  'mood.sad': 'Sad',
  'mood.verySad': 'Very Sad',
  'mood.energyLevel': 'Energy Level',
  'mood.anxietyLevel': 'Anxiety Level',
  'mood.stressLevel': 'Stress Level',
  'mood.sleepQuality': 'Sleep Quality',
  'mood.notes': 'Notes',
  'mood.logMood': 'Log Mood',
  'mood.moodHistory': 'Mood History',
  'mood.weeklyAverage': '7-day average',
  'mood.trend': 'Trend',
  'mood.improving': 'Improving',
  'mood.stable': 'Stable',
  'mood.declining': 'Declining',

  // Journal
  'journal.title': 'Title',
  'journal.content': 'Content',
  'journal.newEntry': 'New Entry',
  'journal.createEntry': 'Create Entry',
  'journal.editEntry': 'Edit Entry',
  'journal.deleteEntry': 'Delete Entry',
  'journal.privateEntry': 'Private Entry',
  'journal.publicEntry': 'Public Entry',
  'journal.tags': 'Tags',
  'journal.mood': 'Mood',
  'journal.sentiment': 'Sentiment',
  'journal.positive': 'Positive',
  'journal.negative': 'Negative',
  'journal.expressThoughts': 'Express your thoughts and feelings',
  'journal.voiceJournal': 'Voice Journal',

  // Assessments
  'assessment.mentalHealthAssessment': 'Mental Health Assessment',
  'assessment.phq9': 'PHQ-9 - Depression Screening',
  'assessment.gad7': 'GAD-7 - Anxiety Screening',
  'assessment.ghq': 'GHQ - General Health Questionnaire',
  'assessment.depressionScreening': 'Depression Screening',
  'assessment.anxietyScreening': 'Anxiety Screening',
  'assessment.generalHealth': 'General Health Assessment',
  'assessment.startAssessment': 'Start Assessment',
  'assessment.retakeAssessment': 'Retake Assessment',
  'assessment.questionOf': 'Question {current} of {total}',
  'assessment.notAtAll': 'Not at all',
  'assessment.severalDays': 'Several days',
  'assessment.moreThanHalfDays': 'More than half the days',
  'assessment.nearlyEveryDay': 'Nearly every day',
  'assessment.overLastTwoWeeks': 'Over the last 2 weeks, how often have you been bothered by:',
  'assessment.riskLevel': 'Risk Level',
  'assessment.lowRisk': 'Low Risk',
  'assessment.moderateRisk': 'Moderate Risk',
  'assessment.highRisk': 'High Risk',
  'assessment.crisisRisk': 'Crisis Risk',
  'assessment.recommendations': 'Recommendations',
  'assessment.totalScore': 'Total Score',

  // Resources
  'resources.library': 'Resource Library',
  'resources.searchResources': 'Search resources, topics, or tags...',
  'resources.allCategories': 'All categories',
  'resources.allTypes': 'All types',
  'resources.videos': 'Videos',
  'resources.audio': 'Audio',
  'resources.articles': 'Articles',
  'resources.exercises': 'Exercises',
  'resources.anxiety': 'Anxiety',
  'resources.depression': 'Depression',
  'resources.stress': 'Stress',
  'resources.mindfulness': 'Mindfulness',
  'resources.resilience': 'Resilience',
  'resources.coping': 'Coping Strategies',
  'resources.selfCare': 'Self Care',
  'resources.beginner': 'Beginner',
  'resources.intermediate': 'Intermediate',
  'resources.advanced': 'Advanced',
  'resources.duration': 'Duration',
  'resources.watch': 'Watch',
  'resources.listen': 'Listen',
  'resources.read': 'Read',
  'resources.start': 'Start',

  // Community and peer support
  'community.peerSupport': 'Peer Support',
  'community.connectPeerBuddy': 'Connect to Peer Buddy',
  'community.peerBuddy': 'Peer Buddy',
  'community.counseling': 'Professional Counseling',
  'community.bookAppointment': 'Book Appointment',
  'community.scheduledAppointments': 'Scheduled Appointments',
  'community.virtualSession': 'Virtual Session',
  'community.inPersonSession': 'In-Person Session',
  'community.phoneSession': 'Phone Session',
  'community.urgentAppointment': 'Mark as urgent',
  'community.counselorName': 'Counselor Name',
  'community.appointmentDate': 'Appointment Date',
  'community.appointmentTime': 'Appointment Time',
  'community.appointmentNotes': 'Notes (optional)',
  'community.communityForum': 'Community Forum',
  'community.discussions': 'Discussions',
  'community.supportGroup': 'Support Group',

  // Gamification
  'gamification.wellnessLevel': 'Wellness Level',
  'gamification.wellnessPoints': 'Wellness Points',
  'gamification.dayStreak': 'Day Streak',
  'gamification.badges': 'Badges',
  'gamification.achievements': 'Achievements',
  'gamification.nextGoals': 'Next Goals',
  'gamification.weeklyGoals': 'Weekly Goals',
  'gamification.earnPoints': 'Earn Points',
  'gamification.levelUp': 'Level Up!',
  'gamification.congratulations': 'Congratulations!',

  // AI and chatbot
  'ai.assistant': 'AI Assistant',
  'ai.chat': 'Chat',
  'ai.copingStrategies': 'Coping Strategies',
  'ai.getSupport': 'Get Support',
  'ai.typeMessage': 'Type your message...',
  'ai.voiceInput': 'Voice Input',
  'ai.sendMessage': 'Send Message',
  'ai.aiInsights': 'AI Wellness Insights',
  'ai.recommendations': 'Personalized Recommendations',
  'ai.riskAssessment': 'Risk Assessment',
  'ai.analysisComplete': 'Analysis Complete',
  'ai.wellnessScore': 'Wellness Score',

  // Dashboard and greetings
  'dashboard.goodMorning': 'Good morning',
  'dashboard.goodAfternoon': 'Good afternoon',
  'dashboard.goodEvening': 'Good evening',
  'dashboard.welcomeBack': 'Welcome back',
  'dashboard.checkInWellness': 'Let\'s check in with your wellness journey',
  'dashboard.currentStatus': 'Current Wellness Status',
  'dashboard.wellnessJourney': 'Your wellness journey',
  'dashboard.quickActions': 'Quick Actions',
  'dashboard.recentActivity': 'Recent Activity',
  'dashboard.todaysPlan': 'Today\'s Wellness Plan',
  'dashboard.customizePlan': 'Customize Plan',

  // Wellness status
  'wellness.excellent': 'Excellent',
  'wellness.good': 'Good',
  'wellness.fair': 'Fair',
  'wellness.poor': 'Poor',
  'wellness.needsAttention': 'Needs Attention',
  'wellness.seekSupport': 'Please reach out for support',
  'wellness.keepUp': 'Keep up the great work!',
  'wellness.improving': 'Showing improvement',
  'wellness.monitoring': 'Continue monitoring',

  // Admin dashboard
  'admin.dashboard': 'Admin Dashboard',
  'admin.systemHealth': 'System Health',
  'admin.userStats': 'User Statistics',
  'admin.highRiskUsers': 'High-Risk Users',
  'admin.crisisInterventions': 'Crisis Interventions',
  'admin.analytics': 'Analytics',
  'admin.userManagement': 'User Management',
  'admin.totalUsers': 'Total Users',
  'admin.activeUsers': 'Active Users',
  'admin.platformSafety': 'Platform Safety',
  'admin.wellnessTrends': 'Wellness Trends',
  'admin.engagementStats': 'Engagement Statistics',
};

// Spanish translations
const esTranslations: Partial<TranslationKeys> = {
  'nav.dashboard': 'Panel',
  'nav.moodTracker': 'Seguimiento del Estado de Ánimo',
  'nav.journal': 'Diario',
  'nav.assessment': 'Evaluación',
  'nav.resources': 'Recursos',
  'nav.community': 'Comunidad',
  'crisis.getHelpNow': 'Obtener Ayuda Ahora',
  'crisis.youAreNotAlone': 'No estás solo',
  'mood.howAreYouFeeling': '¿Cómo te sientes hoy?',
  'mood.veryHappy': 'Muy Feliz',
  'mood.happy': 'Feliz',
  'mood.neutral': 'Neutral',
  'mood.sad': 'Triste',
  'mood.verySad': 'Muy Triste',
  'auth.login': 'Iniciar Sesión',
  'auth.register': 'Registrarse',
  'auth.email': 'Correo Electrónico',
  'auth.password': 'Contraseña',
  'auth.fullName': 'Nombre Completo',
  'common.loading': 'Cargando...',
  'common.save': 'Guardar',
  'common.cancel': 'Cancelar',
};

// French translations
const frTranslations: Partial<TranslationKeys> = {
  'nav.dashboard': 'Tableau de Bord',
  'nav.moodTracker': 'Suivi de l\'Humeur',
  'nav.journal': 'Journal',
  'nav.assessment': 'Évaluation',
  'nav.resources': 'Ressources',
  'nav.community': 'Communauté',
  'crisis.getHelpNow': 'Obtenir de l\'Aide Maintenant',
  'crisis.youAreNotAlone': 'Vous n\'êtes pas seul',
  'mood.howAreYouFeeling': 'Comment vous sentez-vous aujourd\'hui?',
  'mood.veryHappy': 'Très Heureux',
  'mood.happy': 'Heureux',
  'mood.neutral': 'Neutre',
  'mood.sad': 'Triste',
  'mood.verySad': 'Très Triste',
  'auth.login': 'Se Connecter',
  'auth.register': 'S\'inscrire',
  'auth.email': 'Courriel',
  'auth.password': 'Mot de Passe',
  'auth.fullName': 'Nom Complet',
  'common.loading': 'Chargement...',
  'common.save': 'Sauvegarder',
  'common.cancel': 'Annuler',
};

// Translation dictionaries
const translations: Record<Language, Partial<TranslationKeys>> = {
  en: enTranslations,
  es: esTranslations,
  fr: frTranslations,
  hi: {}, // Hindi translations would be added here
  zh: {}, // Chinese translations would be added here
  ar: {}, // Arabic translations would be added here
};

// Current language state
let currentLanguage: Language = 'en';

/**
 * Set the current language for the application
 */
export function setLanguage(language: Language): void {
  currentLanguage = language;
  // Update document language attribute
  if (typeof document !== 'undefined') {
    document.documentElement.lang = language;
  }
}

/**
 * Get the current language
 */
export function getCurrentLanguage(): Language {
  return currentLanguage;
}

/**
 * Get available languages
 */
export function getAvailableLanguages(): { code: Language; name: string }[] {
  return [
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Español' },
    { code: 'fr', name: 'Français' },
    { code: 'hi', name: 'हिन्दी' },
    { code: 'zh', name: '中文' },
    { code: 'ar', name: 'العربية' },
  ];
}

/**
 * Translate a key to the current language
 */
export function t(key: keyof TranslationKeys, params?: Record<string, string | number>): string {
  const languageDict = translations[currentLanguage];
  let translation = languageDict?.[key] || enTranslations[key] || key;

  // Handle parameter substitution
  if (params) {
    Object.entries(params).forEach(([paramKey, value]) => {
      translation = translation.replace(`{${paramKey}}`, String(value));
    });
  }

  return translation;
}

/**
 * Hook for React components to use translations
 */
export function useTranslation() {
  return {
    t,
    currentLanguage,
    setLanguage,
    availableLanguages: getAvailableLanguages(),
  };
}

/**
 * Initialize i18n system with browser language or default
 */
export function initializeI18n(): void {
  // Try to detect browser language
  if (typeof navigator !== 'undefined') {
    const browserLang = navigator.language.split('-')[0] as Language;
    if (translations[browserLang]) {
      setLanguage(browserLang);
    }
  }
  
  // Try to get saved language from localStorage
  if (typeof localStorage !== 'undefined') {
    const savedLang = localStorage.getItem('mindwell-language') as Language;
    if (savedLang && translations[savedLang]) {
      setLanguage(savedLang);
    }
  }
}

/**
 * Save language preference to localStorage
 */
export function saveLanguagePreference(language: Language): void {
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem('mindwell-language', language);
  }
  setLanguage(language);
}

/**
 * Format numbers according to current language/locale
 */
export function formatNumber(num: number, options?: Intl.NumberFormatOptions): string {
  const locale = currentLanguage === 'en' ? 'en-US' : 
                 currentLanguage === 'es' ? 'es-ES' : 
                 currentLanguage === 'fr' ? 'fr-FR' : 
                 currentLanguage === 'hi' ? 'hi-IN' : 
                 currentLanguage === 'zh' ? 'zh-CN' : 
                 currentLanguage === 'ar' ? 'ar-SA' : 'en-US';
  
  return new Intl.NumberFormat(locale, options).format(num);
}

/**
 * Format dates according to current language/locale
 */
export function formatDate(date: Date, options?: Intl.DateTimeFormatOptions): string {
  const locale = currentLanguage === 'en' ? 'en-US' : 
                 currentLanguage === 'es' ? 'es-ES' : 
                 currentLanguage === 'fr' ? 'fr-FR' : 
                 currentLanguage === 'hi' ? 'hi-IN' : 
                 currentLanguage === 'zh' ? 'zh-CN' : 
                 currentLanguage === 'ar' ? 'ar-SA' : 'en-US';
  
  return new Intl.DateTimeFormat(locale, options).format(date);
}

/**
 * Get RTL (Right-to-Left) direction for languages that require it
 */
export function getTextDirection(): 'ltr' | 'rtl' {
  return currentLanguage === 'ar' ? 'rtl' : 'ltr';
}

/**
 * Check if current language is RTL
 */
export function isRTL(): boolean {
  return getTextDirection() === 'rtl';
}

// Initialize i18n when module loads
if (typeof window !== 'undefined') {
  initializeI18n();
}

// Export default translation function
export default t;
