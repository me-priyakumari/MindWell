import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Navigation } from "@/components/navigation";
import { CrisisHelp } from "@/components/crisis-help";
import { ChatbotModal } from "@/components/chatbot-modal";
import { MoodChart } from "@/components/mood-chart";
import { GamificationWidget } from "@/components/gamification-widget";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Smile, PenTool, Bot, ClipboardList, Users, Calendar, BookOpen, Edit, Plus } from "lucide-react";
import { Link } from "wouter";

interface UserStats {
  wellnessPoints: number;
  wellnessLevel: number;
  streakCount: number;
  badgeCount: number;
  moodAverage: number | null;
  journalCount: number;
}

interface JournalEntry {
  id: string;
  title: string;
  content: string;
  mood?: string;
  tags?: string[];
  createdAt: string;
}

interface Mood {
  id: string;
  moodRating: number;
  moodType: string;
  createdAt: string;
}

interface RiskAssessment {
  id: string;
  riskLevel: string;
  summary?: string;
  createdAt: string;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);

  // Fetch user stats
  const { data: userStats } = useQuery<UserStats>({
    queryKey: ["/api/user/stats"],
  });

  // Fetch recent journal entries
  const { data: journalEntries = [] } = useQuery<JournalEntry[]>({
    queryKey: ["/api/journal"],
  });

  // Fetch recent moods
  const { data: moods = [] } = useQuery<Mood[]>({
    queryKey: ["/api/moods"],
  });

  // Fetch latest risk assessment
  const { data: riskAssessment } = useQuery<RiskAssessment>({
    queryKey: ["/api/risk-assessment"],
  });

  const handleMoodSelect = async (moodType: string, moodRating: number) => {
    setSelectedMood(moodType);
    // TODO: Submit mood to API
    try {
      const response = await fetch("/api/moods", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          moodRating,
          moodType,
          notes: ""
        })
      });
      if (response.ok) {
        // Refresh data
        window.location.reload();
      }
    } catch (error) {
      console.error("Failed to submit mood:", error);
    }
  };

  const getRiskLevelInfo = (riskLevel: string) => {
    switch (riskLevel) {
      case "low":
        return { className: "risk-low", label: "Low Risk", icon: "✓" };
      case "moderate":
        return { className: "risk-moderate", label: "Moderate Risk", icon: "⚠️" };
      case "high":
        return { className: "risk-high", label: "High Risk", icon: "⚠️" };
      case "crisis":
        return { className: "risk-crisis", label: "Crisis Risk", icon: "🚨" };
      default:
        return { className: "risk-low", label: "Unknown", icon: "?" };
    }
  };

  const currentRisk = riskAssessment ? getRiskLevelInfo(riskAssessment.riskLevel) : getRiskLevelInfo("low");

  return (
    <div className="min-h-screen bg-background">
      <CrisisHelp />
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
            <div>
              <h2 className="text-3xl font-serif font-bold text-foreground mb-2">
                Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {user?.fullName?.split(' ')[0] || 'there'}! 🌅
              </h2>
              <p className="text-muted-foreground">How are you feeling today? Let's check in with your wellness journey.</p>
            </div>
            <div className="flex items-center space-x-3 mt-4 sm:mt-0">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary" data-testid="text-streak-count">{userStats?.streakCount || 0}</div>
                <div className="text-xs text-muted-foreground">Day Streak</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-secondary" data-testid="text-wellness-points">{userStats?.wellnessPoints || 0}</div>
                <div className="text-xs text-muted-foreground">Wellness Points</div>
              </div>
            </div>
          </div>
          
          {/* Risk Status Banner */}
          <div className={`${currentRisk.className} rounded-lg p-4 mb-6`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <span className="text-lg">{currentRisk.icon}</span>
                <div>
                  <h3 className="font-semibold">Current Wellness Status: {currentRisk.label}</h3>
                  <p className="text-sm opacity-80">
                    {currentRisk.label === "Low Risk" ? "You're doing great! Keep up your healthy habits." : 
                     currentRisk.label === "Moderate Risk" ? "Some areas need attention. Consider talking to someone." :
                     "Please reach out for support. Your wellbeing matters."}
                  </p>
                </div>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                className="bg-white bg-opacity-20 hover:bg-opacity-30"
                data-testid="button-view-details"
              >
                View Details
              </Button>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Button
            variant="outline"
            className="h-auto p-4 mood-animation bg-card hover:bg-muted/50"
            asChild
            data-testid="button-mood-check"
          >
            <Link href="/mood-tracker">
              <div className="text-center">
                <Smile className="h-8 w-8 text-therapeutic-teal mx-auto mb-2" />
                <div className="font-medium text-foreground">Mood Check</div>
                <div className="text-xs text-muted-foreground">Track daily mood</div>
              </div>
            </Link>
          </Button>
          
          <Button
            variant="outline"
            className="h-auto p-4 mood-animation bg-card hover:bg-muted/50"
            asChild
            data-testid="button-journal"
          >
            <Link href="/journal">
              <div className="text-center">
                <PenTool className="h-8 w-8 text-therapeutic-coral mx-auto mb-2" />
                <div className="font-medium text-foreground">Journal</div>
                <div className="text-xs text-muted-foreground">Express thoughts</div>
              </div>
            </Link>
          </Button>
          
          <Button
            variant="outline"
            className="h-auto p-4 mood-animation bg-card hover:bg-muted/50"
            onClick={() => setIsChatbotOpen(true)}
            data-testid="button-ai-helper"
          >
            <div className="text-center">
              <Bot className="h-8 w-8 text-therapeutic-lavender mx-auto mb-2" />
              <div className="font-medium text-foreground">AI Helper</div>
              <div className="text-xs text-muted-foreground">Get support</div>
            </div>
          </Button>
          
          <Button
            variant="outline"
            className="h-auto p-4 mood-animation bg-card hover:bg-muted/50"
            asChild
            data-testid="button-assessment"
          >
            <Link href="/assessment">
              <div className="text-center">
                <ClipboardList className="h-8 w-8 text-therapeutic-sage mx-auto mb-2" />
                <div className="font-medium text-foreground">Assessment</div>
                <div className="text-xs text-muted-foreground">Check wellness</div>
              </div>
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Mood Tracker */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-xl font-serif">Mood Tracker</CardTitle>
                <Button variant="link" size="sm" asChild data-testid="button-view-mood-history">
                  <Link href="/mood-tracker">View History</Link>
                </Button>
              </CardHeader>
              <CardContent>
                {/* Today's Mood Selection */}
                <div className="mb-6">
                  <p className="text-sm text-muted-foreground mb-3">How are you feeling today?</p>
                  <div className="flex justify-between items-center bg-muted rounded-lg p-4">
                    <div className="grid grid-cols-5 gap-4 flex-1">
                      {[
                        { emoji: "😄", mood: "very-happy", rating: 5 },
                        { emoji: "😊", mood: "happy", rating: 4 },
                        { emoji: "😐", mood: "neutral", rating: 3 },
                        { emoji: "😔", mood: "sad", rating: 2 },
                        { emoji: "😢", mood: "very-sad", rating: 1 }
                      ].map(({ emoji, mood, rating }) => (
                        <button
                          key={mood}
                          onClick={() => handleMoodSelect(mood, rating)}
                          className={`text-3xl hover:scale-110 transition-transform rounded-full p-2 ${
                            selectedMood === mood ? "bg-primary/20" : ""
                          }`}
                          data-testid={`button-mood-${mood}`}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                
                {/* Mood Chart */}
                <MoodChart moods={moods} />
              </CardContent>
            </Card>

            {/* Recent Journal Entries */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-xl font-serif">Recent Journal Entries</CardTitle>
                <Button size="sm" asChild data-testid="button-new-journal-entry">
                  <Link href="/journal">
                    <Plus className="h-4 w-4 mr-2" />
                    New Entry
                  </Link>
                </Button>
              </CardHeader>
              <CardContent>
                {journalEntries.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <PenTool className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No journal entries yet. Start writing to track your thoughts and feelings.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {journalEntries.slice(0, 3).map((entry) => (
                      <div key={entry.id} className="border border-border rounded-lg p-4 hover:bg-muted/30 transition-colors">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-medium text-foreground">{entry.title}</h4>
                          <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                            <span>{new Date(entry.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                          {entry.content}
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            {entry.mood && (
                              <Badge variant="secondary" className="text-xs">
                                {entry.mood}
                              </Badge>
                            )}
                            {entry.tags?.map((tag) => (
                              <Badge key={tag} variant="outline" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                          <Button variant="ghost" size="sm" asChild data-testid={`button-view-entry-${entry.id}`}>
                            <Link href={`/journal`}>
                              View
                            </Link>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* AI Insights */}
            <Card className="bg-gradient-to-br from-primary/10 to-secondary/10">
              <CardContent className="p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <Bot className="h-8 w-8 text-primary" />
                  <h3 className="text-xl font-serif font-semibold text-foreground">AI Wellness Insights</h3>
                </div>
                <div className="bg-card/80 rounded-lg p-4 mb-4">
                  <h4 className="font-medium text-foreground mb-2">Personalized Recommendation</h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    {userStats?.moodAverage ? 
                      `Your recent mood average is ${userStats.moodAverage.toFixed(1)}/5. ${
                        userStats.moodAverage >= 4 ? "You're maintaining good emotional wellness!" :
                        userStats.moodAverage >= 3 ? "Consider incorporating more self-care activities." :
                        "Please reach out for support - you don't have to handle this alone."
                      }` :
                      "Start tracking your mood to receive personalized insights and recommendations."
                    }
                  </p>
                  <Button variant="link" size="sm" className="p-0" data-testid="button-detailed-analysis">
                    View Detailed Analysis →
                  </Button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-card/60 rounded-lg p-3">
                    <div className="text-lg font-semibold text-therapeutic-teal">
                      {userStats?.moodAverage ? Math.round(userStats.moodAverage * 20) : 0}%
                    </div>
                    <div className="text-xs text-muted-foreground">Wellness Score</div>
                  </div>
                  <div className="bg-card/60 rounded-lg p-3">
                    <div className="text-lg font-semibold text-secondary">
                      Level {userStats?.wellnessLevel || 1}
                    </div>
                    <div className="text-xs text-muted-foreground">Current Level</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Right Sidebar */}
          <div className="space-y-8">
            {/* Gamification Widget */}
            <GamificationWidget userStats={userStats} />

            {/* Quick Support */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl font-serif">Quick Support</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  variant="outline"
                  className="w-full justify-start text-left h-auto p-3"
                  onClick={() => setIsChatbotOpen(true)}
                  data-testid="button-ai-chat"
                >
                  <div className="flex items-center space-x-3">
                    <Bot className="h-5 w-5 text-primary" />
                    <div>
                      <div className="font-medium">AI Wellness Chat</div>
                      <div className="text-xs text-muted-foreground">Get instant support & coping strategies</div>
                    </div>
                  </div>
                </Button>
                
                <Button
                  variant="outline"
                  className="w-full justify-start text-left h-auto p-3"
                  asChild
                  data-testid="button-peer-buddy"
                >
                  <Link href="/community">
                    <div className="flex items-center space-x-3">
                      <Users className="h-5 w-5 text-secondary" />
                      <div>
                        <div className="font-medium">Peer Buddy</div>
                        <div className="text-xs text-muted-foreground">Connect with trained student supporter</div>
                      </div>
                    </div>
                  </Link>
                </Button>
                
                <Button
                  variant="outline"
                  className="w-full justify-start text-left h-auto p-3"
                  asChild
                  data-testid="button-book-counselor"
                >
                  <Link href="/community">
                    <div className="flex items-center space-x-3">
                      <Calendar className="h-5 w-5 text-accent" />
                      <div>
                        <div className="font-medium">Book Counselor</div>
                        <div className="text-xs text-muted-foreground">Schedule professional session</div>
                      </div>
                    </div>
                  </Link>
                </Button>
                
                <Button
                  variant="outline"
                  className="w-full justify-start text-left h-auto p-3"
                  asChild
                  data-testid="button-browse-resources"
                >
                  <Link href="/resources">
                    <div className="flex items-center space-x-3">
                      <BookOpen className="h-5 w-5 text-therapeutic-lavender" />
                      <div>
                        <div className="font-medium">Resource Library</div>
                        <div className="text-xs text-muted-foreground">Self-help guides & exercises</div>
                      </div>
                    </div>
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Today's Wellness Plan */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-xl font-serif">Today's Wellness Plan</CardTitle>
                <Button variant="link" size="sm" data-testid="button-customize-plan">
                  <Edit className="h-4 w-4 mr-1" />
                  Customize
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center space-x-3 p-3 bg-muted/30 rounded-lg">
                  <Checkbox 
                    checked={!!selectedMood} 
                    className="w-4 h-4"
                    data-testid="checkbox-mood-check"
                  />
                  <div className="flex-1">
                    <div className={`text-sm font-medium ${selectedMood ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                      Morning mood check
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {selectedMood ? 'Completed' : 'Track your morning mood'}
                    </div>
                  </div>
                  {selectedMood && <span className="text-therapeutic-teal">✓</span>}
                </div>
                
                <div className="flex items-center space-x-3 p-3 bg-muted/30 rounded-lg">
                  <Checkbox className="w-4 h-4" data-testid="checkbox-mindfulness" />
                  <div className="flex-1">
                    <div className="text-sm font-medium text-foreground">10-min mindfulness</div>
                    <div className="text-xs text-muted-foreground">Scheduled for 2:00 PM</div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3 p-3 bg-muted/30 rounded-lg">
                  <Checkbox className="w-4 h-4" data-testid="checkbox-reflection" />
                  <div className="flex-1">
                    <div className="text-sm font-medium text-foreground">Evening reflection</div>
                    <div className="text-xs text-muted-foreground">Reminder at 8:00 PM</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Community Updates */}
        <Card className="mt-8">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-xl font-serif">Community & Updates</CardTitle>
            <Button variant="link" size="sm" asChild data-testid="button-view-all-updates">
              <Link href="/community">View All</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="border border-border rounded-lg p-4">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-8 h-8 rounded-full bg-secondary/20 flex items-center justify-center">
                    <Users className="h-4 w-4 text-secondary" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-foreground">Peer Support</div>
                    <div className="text-xs text-muted-foreground">2 hours ago</div>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-3">New study-stress management techniques shared in community forum.</p>
                <Badge variant="secondary" className="text-xs">Study Tips</Badge>
              </div>
              
              <div className="border border-border rounded-lg p-4">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-8 h-8 rounded-full bg-therapeutic-teal/20 flex items-center justify-center">
                    <Calendar className="h-4 w-4 text-therapeutic-teal" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-foreground">Wellness Workshop</div>
                    <div className="text-xs text-muted-foreground">Tomorrow, 3:00 PM</div>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-3">"Managing Exam Anxiety" - Interactive session on coping strategies.</p>
                <Button size="sm" className="text-xs" data-testid="button-register-workshop">Register</Button>
              </div>
              
              <div className="border border-border rounded-lg p-4">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-8 h-8 rounded-full bg-therapeutic-coral/20 flex items-center justify-center">
                    <span className="text-therapeutic-coral">🏆</span>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-foreground">New Achievement</div>
                    <div className="text-xs text-muted-foreground">Your milestone</div>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-3">Congratulations! You've maintained positive wellness activities.</p>
                <Badge variant="outline" className="text-xs">Wellness Streak</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      <ChatbotModal 
        isOpen={isChatbotOpen} 
        onClose={() => setIsChatbotOpen(false)} 
      />
    </div>
  );
}
