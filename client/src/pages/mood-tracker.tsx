import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Navigation } from "@/components/navigation";
import { CrisisHelp } from "@/components/crisis-help";
import { MoodChart } from "@/components/mood-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { CalendarDays, TrendingUp, Smile, Heart } from "lucide-react";

interface Mood {
  id: string;
  moodRating: number;
  moodType: string;
  notes?: string;
  energyLevel?: number;
  anxietyLevel?: number;
  stressLevel?: number;
  sleepQuality?: number;
  tags?: string[];
  createdAt: string;
}

export default function MoodTracker() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedMood, setSelectedMood] = useState<{ type: string; rating: number } | null>(null);
  const [notes, setNotes] = useState("");
  const [energyLevel, setEnergyLevel] = useState([3]);
  const [anxietyLevel, setAnxietyLevel] = useState([2]);
  const [stressLevel, setStressLevel] = useState([2]);
  const [sleepQuality, setSleepQuality] = useState([3]);

  // Fetch mood history
  const { data: moods = [], isLoading } = useQuery<Mood[]>({
    queryKey: ["/api/moods"],
  });

  // Submit mood mutation
  const submitMoodMutation = useMutation({
    mutationFn: async (moodData: Partial<Mood>) => {
      const res = await apiRequest("POST", "/api/moods", moodData);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/moods"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/stats"] });
      toast({
        title: "Mood logged successfully!",
        description: "Keep tracking your wellness journey.",
      });
      // Reset form
      setSelectedMood(null);
      setNotes("");
      setEnergyLevel([3]);
      setAnxietyLevel([2]);
      setStressLevel([2]);
      setSleepQuality([3]);
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to log mood",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const moodOptions = [
    { emoji: "😢", type: "very-sad", rating: 1, label: "Very Sad", color: "text-red-500" },
    { emoji: "😔", type: "sad", rating: 2, label: "Sad", color: "text-orange-500" },
    { emoji: "😐", type: "neutral", rating: 3, label: "Neutral", color: "text-yellow-500" },
    { emoji: "😊", type: "happy", rating: 4, label: "Happy", color: "text-green-500" },
    { emoji: "😄", type: "very-happy", rating: 5, label: "Very Happy", color: "text-green-600" },
  ];

  const handleSubmitMood = () => {
    if (!selectedMood) {
      toast({
        title: "Please select your mood",
        description: "Choose how you're feeling today.",
        variant: "destructive",
      });
      return;
    }

    submitMoodMutation.mutate({
      moodRating: selectedMood.rating,
      moodType: selectedMood.type,
      notes: notes || undefined,
      energyLevel: energyLevel[0],
      anxietyLevel: anxietyLevel[0],
      stressLevel: stressLevel[0],
      sleepQuality: sleepQuality[0],
    });
  };

  const getAverageMood = () => {
    if (moods.length === 0) return 0;
    const sum = moods.slice(0, 7).reduce((acc, mood) => acc + mood.moodRating, 0);
    return (sum / Math.min(moods.length, 7)).toFixed(1);
  };

  const getMoodTrend = () => {
    if (moods.length < 2) return "neutral";
    const recent = moods.slice(0, 3).reduce((acc, mood) => acc + mood.moodRating, 0) / 3;
    const older = moods.slice(3, 6).reduce((acc, mood) => acc + mood.moodRating, 0) / 3;
    if (recent > older) return "improving";
    if (recent < older) return "declining";
    return "stable";
  };

  return (
    <div className="min-h-screen bg-background">
      <CrisisHelp />
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-foreground mb-2">Mood Tracker</h1>
          <p className="text-muted-foreground">Track your daily mood and emotional patterns to better understand your mental wellness.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Mood Entry */}
          <div className="lg:col-span-2 space-y-6">
            {/* Today's Mood */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Smile className="h-5 w-5 text-primary" />
                  <span>How are you feeling today?</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Mood Selection */}
                <div>
                  <Label className="text-base font-medium mb-4 block">Select your mood</Label>
                  <div className="grid grid-cols-5 gap-4">
                    {moodOptions.map((mood) => (
                      <button
                        key={mood.type}
                        onClick={() => setSelectedMood({ type: mood.type, rating: mood.rating })}
                        className={`flex flex-col items-center p-4 rounded-lg border transition-all hover:scale-105 ${
                          selectedMood?.type === mood.type
                            ? "border-primary bg-primary/10 shadow-md"
                            : "border-border hover:border-primary/50"
                        }`}
                        data-testid={`button-mood-${mood.type}`}
                      >
                        <span className="text-4xl mb-2">{mood.emoji}</span>
                        <span className={`text-sm font-medium ${mood.color}`}>{mood.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Additional Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <Label>Energy Level: {energyLevel[0]}/5</Label>
                    <Slider
                      value={energyLevel}
                      onValueChange={setEnergyLevel}
                      max={5}
                      min={1}
                      step={1}
                      className="w-full"
                      data-testid="slider-energy"
                    />
                  </div>
                  
                  <div className="space-y-3">
                    <Label>Sleep Quality: {sleepQuality[0]}/5</Label>
                    <Slider
                      value={sleepQuality}
                      onValueChange={setSleepQuality}
                      max={5}
                      min={1}
                      step={1}
                      className="w-full"
                      data-testid="slider-sleep"
                    />
                  </div>
                  
                  <div className="space-y-3">
                    <Label>Anxiety Level: {anxietyLevel[0]}/5</Label>
                    <Slider
                      value={anxietyLevel}
                      onValueChange={setAnxietyLevel}
                      max={5}
                      min={1}
                      step={1}
                      className="w-full"
                      data-testid="slider-anxiety"
                    />
                  </div>
                  
                  <div className="space-y-3">
                    <Label>Stress Level: {stressLevel[0]}/5</Label>
                    <Slider
                      value={stressLevel}
                      onValueChange={setStressLevel}
                      max={5}
                      min={1}
                      step={1}
                      className="w-full"
                      data-testid="slider-stress"
                    />
                  </div>
                </div>

                {/* Notes */}
                <div className="space-y-3">
                  <Label htmlFor="mood-notes">Notes (optional)</Label>
                  <Textarea
                    id="mood-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="What's affecting your mood today? Any thoughts or observations..."
                    className="min-h-[100px]"
                    data-testid="textarea-mood-notes"
                  />
                </div>

                <Button
                  onClick={handleSubmitMood}
                  disabled={!selectedMood || submitMoodMutation.isPending}
                  className="w-full"
                  data-testid="button-submit-mood"
                >
                  {submitMoodMutation.isPending ? "Saving..." : "Log Mood"}
                </Button>
              </CardContent>
            </Card>

            {/* Mood Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  <span>Mood History</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <MoodChart moods={moods} />
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Mood Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <CalendarDays className="h-5 w-5 text-primary" />
                  <span>Mood Statistics</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">7-day average</span>
                  <span className="font-semibold" data-testid="text-average-mood">{getAverageMood()}/5</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Trend</span>
                  <Badge 
                    variant={getMoodTrend() === "improving" ? "default" : getMoodTrend() === "declining" ? "destructive" : "secondary"}
                    data-testid="badge-mood-trend"
                  >
                    {getMoodTrend()}
                  </Badge>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Total entries</span>
                  <span className="font-semibold" data-testid="text-total-entries">{moods.length}</span>
                </div>
              </CardContent>
            </Card>

            {/* Recent Entries */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Mood Entries</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="animate-pulse">
                        <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-muted rounded w-1/2"></div>
                      </div>
                    ))}
                  </div>
                ) : moods.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Heart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No mood entries yet.</p>
                    <p className="text-sm">Start tracking to see your patterns!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {moods.slice(0, 5).map((mood) => {
                      const moodOption = moodOptions.find(m => m.type === mood.moodType);
                      return (
                        <div key={mood.id} className="flex items-center space-x-3 p-3 bg-muted/30 rounded-lg">
                          <span className="text-2xl">{moodOption?.emoji || "😐"}</span>
                          <div className="flex-1">
                            <div className="text-sm font-medium">{moodOption?.label || "Unknown"}</div>
                            <div className="text-xs text-muted-foreground">
                              {new Date(mood.createdAt).toLocaleDateString()}
                            </div>
                          </div>
                          <span className={`text-sm font-medium ${moodOption?.color || "text-muted-foreground"}`}>
                            {mood.moodRating}/5
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Mood Tips */}
            <Card>
              <CardHeader>
                <CardTitle>Mood Improvement Tips</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <h4 className="text-sm font-medium text-primary mb-1">Regular Tracking</h4>
                  <p className="text-xs text-muted-foreground">Track your mood daily to identify patterns and triggers.</p>
                </div>
                
                <div className="p-3 bg-secondary/10 rounded-lg">
                  <h4 className="text-sm font-medium text-secondary mb-1">Physical Activity</h4>
                  <p className="text-xs text-muted-foreground">Regular exercise can significantly improve mood and energy levels.</p>
                </div>
                
                <div className="p-3 bg-therapeutic-coral/10 rounded-lg">
                  <h4 className="text-sm font-medium text-therapeutic-coral mb-1">Sleep Hygiene</h4>
                  <p className="text-xs text-muted-foreground">Quality sleep is crucial for emotional regulation and mental health.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
