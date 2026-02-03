import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Navigation } from "@/components/navigation";
import { CrisisHelp } from "@/components/crisis-help";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Users, 
  AlertTriangle, 
  TrendingUp, 
  Activity, 
  Calendar,
  Brain,
  Heart,
  Shield,
  Clock,
  CheckCircle
} from "lucide-react";
import { Redirect } from "wouter";

interface DashboardStats {
  stats: {
    totalUsers: number;
    activeUsers: number;
    highRiskUsers: number;
    totalAssessments: number;
    averageWellnessScore: number;
  };
  highRiskCount: number;
  recentCrisis: Array<{
    id: string;
    userId: string;
    triggerReason: string;
    actionTaken: string;
    createdAt: string;
  }>;
}

interface User {
  id: string;
  username: string;
  fullName: string;
  role: string;
  isActive: boolean;
  wellnessLevel: number;
  createdAt: string;
}

export default function AdminDashboard() {
  const { user } = useAuth();

  // Redirect if not admin
  if (user && user.role !== "admin") {
    return <Redirect to="/" />;
  }

  // Fetch admin dashboard data
  const { data: dashboardData, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/admin/dashboard"],
  });

  // Fetch users
  const { data: students = [] } = useQuery<User[]>({
    queryKey: ["/api/admin/users", "student"],
  });

  const { data: peerBuddies = [] } = useQuery<User[]>({
    queryKey: ["/api/admin/users", "peer_buddy"],
  });

  const { data: admins = [] } = useQuery<User[]>({
    queryKey: ["/api/admin/users", "admin"],
  });

  if (!user || user.role !== "admin") {
    return <Redirect to="/" />;
  }

  const getRiskLevelColor = (count: number, total: number) => {
    const percentage = total > 0 ? (count / total) * 100 : 0;
    if (percentage > 20) return "text-red-600";
    if (percentage > 10) return "text-orange-600";
    if (percentage > 5) return "text-yellow-600";
    return "text-green-600";
  };

  const getActivityStatus = (user: User) => {
    // Mock activity status based on user data
    return Math.random() > 0.3 ? "active" : "inactive";
  };

  return (
    <div className="min-h-screen bg-background">
      <CrisisHelp />
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-foreground mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Monitor system health, user wellness trends, and crisis interventions.
          </p>
        </div>

        {/* High-Risk Alert */}
        {dashboardData && dashboardData.highRiskCount > 0 && (
          <Alert className="mb-6 border-destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>{dashboardData.highRiskCount} users</strong> are currently flagged as high-risk or in crisis. 
              Review the crisis interventions tab for details.
            </AlertDescription>
          </Alert>
        )}

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="metric-total-users">
                {dashboardData?.stats.totalUsers || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                Active: {dashboardData?.stats.activeUsers || 0}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">High-Risk Users</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div 
                className={`text-2xl font-bold ${getRiskLevelColor(
                  dashboardData?.highRiskCount || 0, 
                  dashboardData?.stats.totalUsers || 1
                )}`}
                data-testid="metric-high-risk"
              >
                {dashboardData?.highRiskCount || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                {dashboardData?.stats.totalUsers > 0 
                  ? `${Math.round(((dashboardData?.highRiskCount || 0) / dashboardData.stats.totalUsers) * 100)}%`
                  : "0%"} of total users
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Assessments</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="metric-assessments">
                {dashboardData?.stats.totalAssessments || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                Wellness screenings completed
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg. Wellness Score</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="metric-wellness-score">
                {dashboardData?.stats.averageWellnessScore.toFixed(1) || "0.0"}
              </div>
              <p className="text-xs text-muted-foreground">
                Platform-wide average
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Views */}
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="users" data-testid="tab-users">Users</TabsTrigger>
            <TabsTrigger value="crisis" data-testid="tab-crisis">Crisis Interventions</TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* System Health */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Shield className="h-5 w-5 text-primary" />
                    <span>System Health</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">User Engagement</span>
                    <span className="font-medium">
                      {dashboardData?.stats.totalUsers > 0 
                        ? Math.round((dashboardData.stats.activeUsers / dashboardData.stats.totalUsers) * 100)
                        : 0}%
                    </span>
                  </div>
                  <Progress 
                    value={dashboardData?.stats.totalUsers > 0 
                      ? (dashboardData.stats.activeUsers / dashboardData.stats.totalUsers) * 100
                      : 0} 
                    className="w-full" 
                  />
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Platform Safety</span>
                    <span className="font-medium text-green-600">
                      {dashboardData?.stats.totalUsers > 0 
                        ? Math.round(((dashboardData.stats.totalUsers - (dashboardData.highRiskCount || 0)) / dashboardData.stats.totalUsers) * 100)
                        : 100}%
                    </span>
                  </div>
                  <Progress 
                    value={dashboardData?.stats.totalUsers > 0 
                      ? ((dashboardData.stats.totalUsers - (dashboardData.highRiskCount || 0)) / dashboardData.stats.totalUsers) * 100
                      : 100} 
                    className="w-full" 
                  />
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Activity className="h-5 w-5 text-primary" />
                    <span>Recent Crisis Interventions</span>
                  </CardTitle>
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
                  ) : !dashboardData?.recentCrisis.length ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <CheckCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No recent crisis interventions</p>
                      <p className="text-sm">System is operating normally</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {dashboardData.recentCrisis.slice(0, 5).map((crisis) => (
                        <div key={crisis.id} className="p-3 bg-muted/30 rounded-lg">
                          <div className="flex justify-between items-start mb-1">
                            <span className="text-sm font-medium">Crisis Alert</span>
                            <span className="text-xs text-muted-foreground">
                              {new Date(crisis.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground mb-1">
                            Trigger: {crisis.triggerReason}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Action: {crisis.actionTaken}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Students */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Users className="h-5 w-5 text-primary" />
                    <span>Students ({students.length})</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {students.length === 0 ? (
                    <p className="text-center py-8 text-muted-foreground">No students registered</p>
                  ) : (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {students.map((student) => (
                        <div key={student.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                          <div>
                            <div className="text-sm font-medium">{student.fullName}</div>
                            <div className="text-xs text-muted-foreground">@{student.username}</div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline" className="text-xs">
                              Level {student.wellnessLevel}
                            </Badge>
                            <div 
                              className={`w-2 h-2 rounded-full ${
                                getActivityStatus(student) === 'active' ? 'bg-green-500' : 'bg-gray-400'
                              }`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Peer Buddies */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Heart className="h-5 w-5 text-secondary" />
                    <span>Peer Buddies ({peerBuddies.length})</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {peerBuddies.length === 0 ? (
                    <p className="text-center py-8 text-muted-foreground">No peer buddies registered</p>
                  ) : (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {peerBuddies.map((buddy) => (
                        <div key={buddy.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                          <div>
                            <div className="text-sm font-medium">{buddy.fullName}</div>
                            <div className="text-xs text-muted-foreground">@{buddy.username}</div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge variant="secondary" className="text-xs">Peer Support</Badge>
                            <div 
                              className={`w-2 h-2 rounded-full ${
                                getActivityStatus(buddy) === 'active' ? 'bg-green-500' : 'bg-gray-400'
                              }`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Admins */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Shield className="h-5 w-5 text-therapeutic-coral" />
                    <span>Administrators ({admins.length})</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {admins.length === 0 ? (
                    <p className="text-center py-8 text-muted-foreground">No administrators</p>
                  ) : (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {admins.map((admin) => (
                        <div key={admin.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                          <div>
                            <div className="text-sm font-medium">{admin.fullName}</div>
                            <div className="text-xs text-muted-foreground">@{admin.username}</div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge variant="destructive" className="text-xs">Admin</Badge>
                            <div 
                              className={`w-2 h-2 rounded-full ${
                                getActivityStatus(admin) === 'active' ? 'bg-green-500' : 'bg-gray-400'
                              }`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Crisis Interventions Tab */}
          <TabsContent value="crisis" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                  <span>Crisis Interventions</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="animate-pulse border border-border rounded-lg p-4">
                        <div className="h-4 bg-muted rounded w-1/4 mb-2"></div>
                        <div className="h-3 bg-muted rounded w-3/4 mb-1"></div>
                        <div className="h-3 bg-muted rounded w-1/2"></div>
                      </div>
                    ))}
                  </div>
                ) : !dashboardData?.recentCrisis.length ? (
                  <div className="text-center py-12">
                    <CheckCircle className="h-16 w-16 mx-auto mb-4 text-green-500 opacity-50" />
                    <h3 className="text-lg font-medium text-foreground mb-2">No Crisis Interventions</h3>
                    <p className="text-muted-foreground">
                      All systems are operating normally. No crisis alerts have been triggered recently.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {dashboardData.recentCrisis.map((crisis) => (
                      <div key={crisis.id} className="border border-destructive/20 rounded-lg p-4 bg-destructive/5">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex items-center space-x-2">
                            <AlertTriangle className="h-4 w-4 text-destructive" />
                            <span className="font-medium text-destructive">Crisis Alert</span>
                          </div>
                          <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            <span>{new Date(crisis.createdAt).toLocaleString()}</span>
                          </div>
                        </div>
                        
                        <div className="space-y-2 text-sm">
                          <div>
                            <span className="font-medium">User ID:</span> {crisis.userId}
                          </div>
                          <div>
                            <span className="font-medium">Trigger:</span> {crisis.triggerReason}
                          </div>
                          <div>
                            <span className="font-medium">Action Taken:</span> {crisis.actionTaken}
                          </div>
                        </div>
                        
                        <div className="mt-3 pt-3 border-t border-destructive/20">
                          <Badge variant="destructive" className="text-xs">Requires Follow-up</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Usage Statistics */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Brain className="h-5 w-5 text-primary" />
                    <span>Platform Usage</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Daily Active Users</span>
                      <span className="font-medium">{Math.round((dashboardData?.stats.activeUsers || 0) * 0.7)}</span>
                    </div>
                    <Progress value={70} className="w-full" />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Assessment Completion Rate</span>
                      <span className="font-medium">85%</span>
                    </div>
                    <Progress value={85} className="w-full" />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Resource Engagement</span>
                      <span className="font-medium">62%</span>
                    </div>
                    <Progress value={62} className="w-full" />
                  </div>
                </CardContent>
              </Card>

              {/* Wellness Trends */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5 text-secondary" />
                    <span>Wellness Trends</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center space-x-2 mb-1">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      <span className="text-sm font-medium">Positive Trend</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Overall wellness scores have improved by 12% this month
                    </p>
                  </div>
                  
                  <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex items-center space-x-2 mb-1">
                      <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                      <span className="text-sm font-medium">Engagement Up</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      AI chatbot usage increased by 28% last week
                    </p>
                  </div>
                  
                  <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                    <div className="flex items-center space-x-2 mb-1">
                      <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                      <span className="text-sm font-medium">Monitor</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Slight increase in anxiety assessments during exam period
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
