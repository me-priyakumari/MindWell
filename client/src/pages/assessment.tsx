import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Navigation } from "@/components/navigation";
import { CrisisHelp } from "@/components/crisis-help";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ClipboardList, TrendingUp, AlertTriangle, CheckCircle, Clock } from "lucide-react";

interface Assessment {
  id: string;
  assessmentType: string;
  responses: Record<string, number>;
  totalScore: number;
  riskLevel: string;
  recommendations: string[];
  createdAt: string;
}

// PHQ-9 Depression Assessment Questions
const PHQ9_QUESTIONS = [
  "Little interest or pleasure in doing things",
  "Feeling down, depressed, or hopeless",
  "Trouble falling or staying asleep, or sleeping too much",
  "Feeling tired or having little energy",
  "Poor appetite or overeating",
  "Feeling bad about yourself - or that you are a failure or have let yourself or your family down",
  "Trouble concentrating on things, such as reading the newspaper or watching television",
  "Moving or speaking so slowly that other people could have noticed? Or the opposite - being so fidgety or restless that you have been moving around a lot more than usual",
  "Thoughts that you would be better off dead, or of hurting yourself in some way"
];

// GAD-7 Anxiety Assessment Questions
const GAD7_QUESTIONS = [
  "Feeling nervous, anxious or on edge",
  "Not being able to stop or control worrying",
  "Worrying too much about different things",
  "Trouble relaxing",
  "Being so restless that it is hard to sit still",
  "Becoming easily annoyed or irritable",
  "Feeling afraid as if something awful might happen"
];

// GHQ General Health Questionnaire (simplified version)
const GHQ_QUESTIONS = [
  "Been able to concentrate on whatever you're doing",
  "Lost much sleep over worry",
  "Felt that you are playing a useful part in things",
  "Felt capable of making decisions about things",
  "Felt constantly under strain",
  "Felt you couldn't overcome your difficulties",
  "Been able to enjoy your normal day-to-day activities",
  "Been able to face up to your problems",
  "Been feeling unhappy and depressed",
  "Been losing confidence in yourself",
  "Been thinking of yourself as a worthless person",
  "Been feeling reasonably happy, all things considered"
];

const ANSWER_OPTIONS = [
  { value: 0, label: "Not at all" },
  { value: 1, label: "Several days" },
  { value: 2, label: "More than half the days" },
  { value: 3, label: "Nearly every day" }
];

const GHQ_OPTIONS = [
  { value: 0, label: "Not at all" },
  { value: 1, label: "No more than usual" },
  { value: 2, label: "Rather more than usual" },
  { value: 3, label: "Much more than usual" }
];

export default function Assessment() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedAssessment, setSelectedAssessment] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [responses, setResponses] = useState<Record<string, number>>({});
  const [isCompleting, setIsCompleting] = useState(false);

  // Fetch assessment history
  const { data: assessments = [], isLoading } = useQuery<Assessment[]>({
    queryKey: ["/api/assessments"],
  });

  // Submit assessment mutation
  const submitAssessmentMutation = useMutation({
    mutationFn: async (assessmentData: { assessmentType: string; responses: Record<string, number> }) => {
      const res = await apiRequest("POST", "/api/assessments", assessmentData);
      return await res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/assessments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/stats"] });
      toast({
        title: "Assessment completed!",
        description: `Your ${selectedAssessment} assessment has been saved.`,
      });
      setSelectedAssessment(null);
      setCurrentQuestion(0);
      setResponses({});
      setIsCompleting(false);
      
      // Show risk level result
      if (data.riskLevel === "high" || data.riskLevel === "crisis") {
        toast({
          title: "Important Notice",
          description: "Your assessment indicates you may benefit from professional support. Please consider reaching out to a counselor.",
          variant: "destructive",
        });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to submit assessment",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const getQuestionsForAssessment = (assessmentType: string) => {
    switch (assessmentType) {
      case "PHQ-9":
        return PHQ9_QUESTIONS;
      case "GAD-7":
        return GAD7_QUESTIONS;
      case "GHQ":
        return GHQ_QUESTIONS;
      default:
        return [];
    }
  };

  const getOptionsForAssessment = (assessmentType: string) => {
    return assessmentType === "GHQ" ? GHQ_OPTIONS : ANSWER_OPTIONS;
  };

  const startAssessment = (assessmentType: string) => {
    setSelectedAssessment(assessmentType);
    setCurrentQuestion(0);
    setResponses({});
    setIsCompleting(true);
  };

  const handleAnswer = (value: string) => {
    const questions = getQuestionsForAssessment(selectedAssessment!);
    setResponses(prev => ({
      ...prev,
      [currentQuestion.toString()]: parseInt(value)
    }));

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      // Complete assessment
      const finalResponses = {
        ...responses,
        [currentQuestion.toString()]: parseInt(value)
      };
      
      submitAssessmentMutation.mutate({
        assessmentType: selectedAssessment!,
        responses: finalResponses
      });
    }
  };

  const goToPreviousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const getRiskLevelColor = (riskLevel: string) => {
    switch (riskLevel) {
      case "low":
        return "text-green-600 bg-green-100";
      case "moderate":
        return "text-yellow-600 bg-yellow-100";
      case "high":
        return "text-orange-600 bg-orange-100";
      case "crisis":
        return "text-red-600 bg-red-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const getRiskLevelIcon = (riskLevel: string) => {
    switch (riskLevel) {
      case "low":
        return <CheckCircle className="h-4 w-4" />;
      case "moderate":
        return <Clock className="h-4 w-4" />;
      case "high":
      case "crisis":
        return <AlertTriangle className="h-4 w-4" />;
      default:
        return <ClipboardList className="h-4 w-4" />;
    }
  };

  const getLatestAssessment = (type: string) => {
    return assessments.find(a => a.assessmentType === type);
  };

  if (isCompleting && selectedAssessment) {
    const questions = getQuestionsForAssessment(selectedAssessment);
    const options = getOptionsForAssessment(selectedAssessment);
    const progress = ((currentQuestion + 1) / questions.length) * 100;

    return (
      <div className="min-h-screen bg-background">
        <CrisisHelp />
        <Navigation />
        
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-serif font-bold text-foreground mb-2">
              {selectedAssessment} Assessment
            </h1>
            <p className="text-muted-foreground">
              Question {currentQuestion + 1} of {questions.length}
            </p>
          </div>

          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <div className="space-y-2">
                <Progress value={progress} className="w-full" />
                <p className="text-sm text-muted-foreground text-center">
                  {Math.round(progress)}% complete
                </p>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-lg font-medium text-foreground mb-4">
                  Over the last 2 weeks, how often have you been bothered by:
                </h3>
                <p className="text-base text-foreground">
                  {questions[currentQuestion]}
                </p>
              </div>

              <RadioGroup 
                onValueChange={handleAnswer}
                className="space-y-3"
                data-testid="radio-group-answers"
              >
                {options.map((option) => (
                  <div key={option.value} className="flex items-center space-x-2">
                    <RadioGroupItem 
                      value={option.value.toString()} 
                      id={`option-${option.value}`}
                      data-testid={`radio-option-${option.value}`}
                    />
                    <Label 
                      htmlFor={`option-${option.value}`} 
                      className="flex-1 cursor-pointer"
                    >
                      {option.label}
                    </Label>
                  </div>
                ))}
              </RadioGroup>

              <div className="flex justify-between">
                <Button
                  variant="outline"
                  onClick={goToPreviousQuestion}
                  disabled={currentQuestion === 0}
                  data-testid="button-previous"
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsCompleting(false);
                    setSelectedAssessment(null);
                    setCurrentQuestion(0);
                    setResponses({});
                  }}
                  data-testid="button-exit"
                >
                  Exit Assessment
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <CrisisHelp />
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-foreground mb-2">Mental Health Assessment</h1>
          <p className="text-muted-foreground">
            Take validated assessments to better understand your mental health and get personalized recommendations.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Assessment Options */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-xl font-serif font-semibold text-foreground">Available Assessments</h2>
            
            {/* PHQ-9 */}
            <Card>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center space-x-2">
                      <ClipboardList className="h-5 w-5 text-primary" />
                      <span>PHQ-9 - Depression Screening</span>
                    </CardTitle>
                    <p className="text-sm text-muted-foreground mt-2">
                      A 9-question tool to assess symptoms of depression over the past 2 weeks.
                    </p>
                  </div>
                  {getLatestAssessment("PHQ-9") && (
                    <Badge className={getRiskLevelColor(getLatestAssessment("PHQ-9")!.riskLevel)}>
                      {getRiskLevelIcon(getLatestAssessment("PHQ-9")!.riskLevel)}
                      <span className="ml-1">{getLatestAssessment("PHQ-9")!.riskLevel}</span>
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <div className="text-sm text-muted-foreground">
                    {getLatestAssessment("PHQ-9") ? (
                      <>
                        Last taken: {new Date(getLatestAssessment("PHQ-9")!.createdAt).toLocaleDateString()}
                        <br />
                        Score: {getLatestAssessment("PHQ-9")!.totalScore}/27
                      </>
                    ) : (
                      "Not taken yet"
                    )}
                  </div>
                  <Button 
                    onClick={() => startAssessment("PHQ-9")}
                    data-testid="button-start-phq9"
                  >
                    {getLatestAssessment("PHQ-9") ? "Retake" : "Start"} Assessment
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* GAD-7 */}
            <Card>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center space-x-2">
                      <ClipboardList className="h-5 w-5 text-primary" />
                      <span>GAD-7 - Anxiety Screening</span>
                    </CardTitle>
                    <p className="text-sm text-muted-foreground mt-2">
                      A 7-question tool to assess symptoms of generalized anxiety disorder.
                    </p>
                  </div>
                  {getLatestAssessment("GAD-7") && (
                    <Badge className={getRiskLevelColor(getLatestAssessment("GAD-7")!.riskLevel)}>
                      {getRiskLevelIcon(getLatestAssessment("GAD-7")!.riskLevel)}
                      <span className="ml-1">{getLatestAssessment("GAD-7")!.riskLevel}</span>
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <div className="text-sm text-muted-foreground">
                    {getLatestAssessment("GAD-7") ? (
                      <>
                        Last taken: {new Date(getLatestAssessment("GAD-7")!.createdAt).toLocaleDateString()}
                        <br />
                        Score: {getLatestAssessment("GAD-7")!.totalScore}/21
                      </>
                    ) : (
                      "Not taken yet"
                    )}
                  </div>
                  <Button 
                    onClick={() => startAssessment("GAD-7")}
                    data-testid="button-start-gad7"
                  >
                    {getLatestAssessment("GAD-7") ? "Retake" : "Start"} Assessment
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* GHQ */}
            <Card>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center space-x-2">
                      <ClipboardList className="h-5 w-5 text-primary" />
                      <span>GHQ - General Health Questionnaire</span>
                    </CardTitle>
                    <p className="text-sm text-muted-foreground mt-2">
                      A comprehensive tool to assess overall psychological wellbeing.
                    </p>
                  </div>
                  {getLatestAssessment("GHQ") && (
                    <Badge className={getRiskLevelColor(getLatestAssessment("GHQ")!.riskLevel)}>
                      {getRiskLevelIcon(getLatestAssessment("GHQ")!.riskLevel)}
                      <span className="ml-1">{getLatestAssessment("GHQ")!.riskLevel}</span>
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <div className="text-sm text-muted-foreground">
                    {getLatestAssessment("GHQ") ? (
                      <>
                        Last taken: {new Date(getLatestAssessment("GHQ")!.createdAt).toLocaleDateString()}
                        <br />
                        Score: {getLatestAssessment("GHQ")!.totalScore}/36
                      </>
                    ) : (
                      "Not taken yet"
                    )}
                  </div>
                  <Button 
                    onClick={() => startAssessment("GHQ")}
                    data-testid="button-start-ghq"
                  >
                    {getLatestAssessment("GHQ") ? "Retake" : "Start"} Assessment
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Assessment History */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  <span>Assessment History</span>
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
                ) : assessments.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <ClipboardList className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No assessments taken yet.</p>
                    <p className="text-sm">Take your first assessment to get started!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {assessments.slice(0, 5).map((assessment) => (
                      <div key={assessment.id} className="p-3 bg-muted/30 rounded-lg">
                        <div className="flex justify-between items-start mb-1">
                          <span className="text-sm font-medium">{assessment.assessmentType}</span>
                          <Badge 
                            className={`text-xs ${getRiskLevelColor(assessment.riskLevel)}`}
                            data-testid={`badge-${assessment.id}-risk`}
                          >
                            {assessment.riskLevel}
                          </Badge>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(assessment.createdAt).toLocaleDateString()}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Score: {assessment.totalScore}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Assessment Info */}
            <Card>
              <CardHeader>
                <CardTitle>Assessment Guidelines</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <h4 className="text-sm font-medium text-primary mb-1">Regular Monitoring</h4>
                  <p className="text-xs text-muted-foreground">Take assessments weekly to track your mental health progress.</p>
                </div>
                
                <div className="p-3 bg-secondary/10 rounded-lg">
                  <h4 className="text-sm font-medium text-secondary mb-1">Honest Responses</h4>
                  <p className="text-xs text-muted-foreground">Answer questions honestly for accurate results and recommendations.</p>
                </div>
                
                <div className="p-3 bg-therapeutic-coral/10 rounded-lg">
                  <h4 className="text-sm font-medium text-therapeutic-coral mb-1">Professional Help</h4>
                  <p className="text-xs text-muted-foreground">High scores may indicate the need for professional support.</p>
                </div>
              </CardContent>
            </Card>

            {/* Risk Level Legend */}
            <Card>
              <CardHeader>
                <CardTitle>Risk Level Guide</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="text-sm">Low - Minimal symptoms</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <span className="text-sm">Moderate - Mild symptoms</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                  <span className="text-sm">High - Significant symptoms</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <span className="text-sm">Crisis - Severe symptoms</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
