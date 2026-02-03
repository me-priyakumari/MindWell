import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Trophy, Star, Zap, Target } from "lucide-react";

interface UserStats {
  wellnessPoints: number;
  wellnessLevel: number;
  streakCount: number;
  badgeCount: number;
  moodAverage: number | null;
  journalCount: number;
}

interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  pointsRequired?: number;
  isActive: boolean;
  earned: boolean;
  earnedAt?: string;
}

interface GamificationWidgetProps {
  userStats?: UserStats;
}

export function GamificationWidget({ userStats }: GamificationWidgetProps) {
  // Fetch badges
  const { data: badges = [] } = useQuery<Badge[]>({
    queryKey: ["/api/badges"],
  });

  const earnedBadges = badges.filter(badge => badge.earned);
  const nextBadges = badges.filter(badge => !badge.earned).slice(0, 3);

  // Calculate level progress
  const currentLevelPoints = userStats ? (userStats.wellnessLevel - 1) * 500 : 0;
  const nextLevelPoints = userStats ? userStats.wellnessLevel * 500 : 500;
  const progressInCurrentLevel = userStats ? userStats.wellnessPoints - currentLevelPoints : 0;
  const pointsNeededForNextLevel = nextLevelPoints - (userStats?.wellnessPoints || 0);
  const levelProgress = userStats ? (progressInCurrentLevel / 500) * 100 : 0;

  const getStreakIcon = (streak: number) => {
    if (streak >= 30) return "🔥";
    if (streak >= 14) return "⚡";
    if (streak >= 7) return "✨";
    if (streak >= 3) return "💫";
    return "🌟";
  };

  const getStreakColor = (streak: number) => {
    if (streak >= 30) return "text-red-600 bg-red-100";
    if (streak >= 14) return "text-orange-600 bg-orange-100";
    if (streak >= 7) return "text-yellow-600 bg-yellow-100";
    if (streak >= 3) return "text-blue-600 bg-blue-100";
    return "text-green-600 bg-green-100";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Trophy className="h-5 w-5 text-primary" />
          <span>Your Progress</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Level Progress */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-foreground">
              Wellness Level {userStats?.wellnessLevel || 1}
            </span>
            <span className="text-sm text-muted-foreground">
              {userStats?.wellnessPoints || 0} / {nextLevelPoints} XP
            </span>
          </div>
          <Progress value={levelProgress} className="w-full h-2" />
          {userStats && pointsNeededForNextLevel > 0 && (
            <p className="text-xs text-muted-foreground mt-1">
              {pointsNeededForNextLevel} points until next level
            </p>
          )}
        </div>

        {/* Current Streak */}
        <div className="text-center p-4 bg-muted/30 rounded-lg">
          <div className="text-3xl mb-1">{getStreakIcon(userStats?.streakCount || 0)}</div>
          <div className="text-2xl font-bold text-foreground mb-1">
            {userStats?.streakCount || 0}
          </div>
          <div className="text-sm text-muted-foreground mb-2">Day Streak</div>
          <Badge className={getStreakColor(userStats?.streakCount || 0)}>
            {userStats?.streakCount === 0 ? "Start your streak!" :
             userStats?.streakCount === 1 ? "Keep it up!" :
             userStats?.streakCount && userStats.streakCount < 7 ? "Building momentum" :
             userStats?.streakCount && userStats.streakCount < 14 ? "Great consistency!" :
             userStats?.streakCount && userStats.streakCount < 30 ? "Wellness champion!" :
             "Incredible dedication!"}
          </Badge>
        </div>

        {/* Recent Achievements */}
        <div>
          <h4 className="font-medium text-foreground mb-3 flex items-center space-x-2">
            <Star className="h-4 w-4 text-yellow-500" />
            <span>Recent Achievements</span>
          </h4>
          {earnedBadges.length === 0 ? (
            <div className="text-center py-4 text-muted-foreground">
              <Trophy className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No badges earned yet</p>
              <p className="text-xs">Complete activities to earn your first badge!</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {earnedBadges.slice(0, 6).map((badge) => (
                <div 
                  key={badge.id} 
                  className="text-center p-2 bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors"
                  title={`${badge.name}: ${badge.description}`}
                  data-testid={`earned-badge-${badge.id}`}
                >
                  <div className="text-xl mb-1">{badge.icon}</div>
                  <div className="text-xs text-muted-foreground font-medium line-clamp-1">
                    {badge.name}
                  </div>
                  {badge.earnedAt && (
                    <div className="text-xs text-muted-foreground opacity-75">
                      {new Date(badge.earnedAt).toLocaleDateString()}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Next Badges */}
        {nextBadges.length > 0 && (
          <div>
            <h4 className="font-medium text-foreground mb-3 flex items-center space-x-2">
              <Target className="h-4 w-4 text-primary" />
              <span>Next Goals</span>
            </h4>
            <div className="space-y-2">
              {nextBadges.map((badge) => (
                <div 
                  key={badge.id} 
                  className="flex items-center space-x-3 p-2 border border-border rounded-lg hover:bg-muted/30 transition-colors"
                  data-testid={`next-badge-${badge.id}`}
                >
                  <div className="text-lg opacity-50">{badge.icon}</div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-foreground">{badge.name}</div>
                    <div className="text-xs text-muted-foreground">{badge.description}</div>
                    {badge.pointsRequired && (
                      <div className="text-xs text-primary">
                        {badge.pointsRequired} points required
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Weekly Goals */}
        <div>
          <h4 className="font-medium text-foreground mb-3 flex items-center space-x-2">
            <Zap className="h-4 w-4 text-secondary" />
            <span>Weekly Goals</span>
          </h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Daily mood check</span>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-therapeutic-teal font-medium">7/7</span>
                <div className="w-2 h-2 rounded-full bg-therapeutic-teal"></div>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Journal entries</span>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-therapeutic-coral font-medium">
                  {Math.min(userStats?.journalCount || 0, 3)}/3
                </span>
                <div className={`w-2 h-2 rounded-full ${
                  (userStats?.journalCount || 0) >= 3 ? 'bg-therapeutic-coral' : 'bg-gray-300'
                }`}></div>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Mindfulness minutes</span>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-secondary font-medium">45/60</span>
                <div className="w-2 h-2 rounded-full bg-yellow-400"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Point Breakdown */}
        <div className="p-3 bg-primary/10 rounded-lg">
          <h5 className="text-sm font-medium text-primary mb-2">Earn Points By:</h5>
          <div className="text-xs text-muted-foreground space-y-1">
            <div className="flex justify-between">
              <span>Daily mood check</span>
              <span className="text-primary font-medium">+5 pts</span>
            </div>
            <div className="flex justify-between">
              <span>Journal entry</span>
              <span className="text-primary font-medium">+10 pts</span>
            </div>
            <div className="flex justify-between">
              <span>Assessment completion</span>
              <span className="text-primary font-medium">+25 pts</span>
            </div>
            <div className="flex justify-between">
              <span>AI chat session</span>
              <span className="text-primary font-medium">+3 pts</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
