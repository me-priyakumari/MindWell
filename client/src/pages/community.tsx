import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Navigation } from "@/components/navigation";
import { CrisisHelp } from "@/components/crisis-help";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Users, MessageCircle, Calendar, UserPlus, Clock, Send, Star, Heart } from "lucide-react";

interface PeerBuddy {
  id: string;
  fullName: string;
  username: string;
}

interface PeerConnection {
  id: string;
  studentId: string;
  peerBuddyId: string;
  status: string;
  connectionType: string;
  notes?: string;
  createdAt: string;
}

interface Appointment {
  id: string;
  userId: string;
  counselorName: string;
  appointmentDate: string;
  duration: number;
  type: string;
  status: string;
  notes?: string;
  isUrgent: boolean;
  createdAt: string;
}

export default function Community() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isConnectDialogOpen, setIsConnectDialogOpen] = useState(false);
  const [isBookingDialogOpen, setIsBookingDialogOpen] = useState(false);
  const [selectedPeerBuddy, setSelectedPeerBuddy] = useState<string>("");
  
  // Appointment form state
  const [counselorName, setCounselorName] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");
  const [appointmentType, setAppointmentType] = useState("virtual");
  const [notes, setNotes] = useState("");
  const [isUrgent, setIsUrgent] = useState(false);

  // Fetch peer buddies
  const { data: peerBuddies = [] } = useQuery<PeerBuddy[]>({
    queryKey: ["/api/peer-buddies"],
  });

  // Fetch user's peer connections
  const { data: peerConnections = [] } = useQuery<PeerConnection[]>({
    queryKey: ["/api/peer-connection"],
  });

  // Fetch user's appointments
  const { data: appointments = [] } = useQuery<Appointment[]>({
    queryKey: ["/api/appointments"],
  });

  // Create peer connection mutation
  const connectToPeerMutation = useMutation({
    mutationFn: async (peerBuddyId: string) => {
      const res = await apiRequest("POST", "/api/peer-connection", { peerBuddyId });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/peer-connection"] });
      toast({
        title: "Connected to peer buddy!",
        description: "You can now chat and get support from your peer buddy.",
      });
      setIsConnectDialogOpen(false);
      setSelectedPeerBuddy("");
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to connect",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Book appointment mutation
  const bookAppointmentMutation = useMutation({
    mutationFn: async (appointmentData: any) => {
      const res = await apiRequest("POST", "/api/appointments", appointmentData);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
      toast({
        title: "Appointment booked!",
        description: "Your counseling session has been scheduled.",
      });
      setIsBookingDialogOpen(false);
      resetAppointmentForm();
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to book appointment",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resetAppointmentForm = () => {
    setCounselorName("");
    setAppointmentDate("");
    setAppointmentTime("");
    setAppointmentType("virtual");
    setNotes("");
    setIsUrgent(false);
  };

  const handleConnectToPeer = () => {
    if (!selectedPeerBuddy) {
      toast({
        title: "Please select a peer buddy",
        description: "Choose someone to connect with for support.",
        variant: "destructive",
      });
      return;
    }
    connectToPeerMutation.mutate(selectedPeerBuddy);
  };

  const handleBookAppointment = () => {
    if (!counselorName.trim() || !appointmentDate || !appointmentTime) {
      toast({
        title: "Missing required fields",
        description: "Please fill in all required appointment details.",
        variant: "destructive",
      });
      return;
    }

    const appointmentDateTime = new Date(`${appointmentDate}T${appointmentTime}`);
    
    bookAppointmentMutation.mutate({
      counselorName: counselorName.trim(),
      appointmentDate: appointmentDateTime.toISOString(),
      duration: 60,
      type: appointmentType,
      notes: notes.trim() || undefined,
      isUrgent,
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "scheduled":
        return "text-blue-600 bg-blue-100";
      case "completed":
        return "text-green-600 bg-green-100";
      case "cancelled":
        return "text-red-600 bg-red-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const getConnectionStatus = (connection: PeerConnection) => {
    switch (connection.status) {
      case "active":
        return { label: "Connected", color: "text-green-600 bg-green-100" };
      case "inactive":
        return { label: "Inactive", color: "text-gray-600 bg-gray-100" };
      default:
        return { label: "Unknown", color: "text-gray-600 bg-gray-100" };
    }
  };

  // Check if user is already connected to a peer buddy
  const isConnectedToPeer = peerConnections.some(conn => conn.status === "active");

  return (
    <div className="min-h-screen bg-background">
      <CrisisHelp />
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-foreground mb-2">Community & Support</h1>
          <p className="text-muted-foreground">
            Connect with peer buddies, book counseling sessions, and engage with the wellness community.
          </p>
        </div>

        <Tabs defaultValue="peer-support" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="peer-support" data-testid="tab-peer-support">Peer Support</TabsTrigger>
            <TabsTrigger value="counseling" data-testid="tab-counseling">Counseling</TabsTrigger>
            <TabsTrigger value="community" data-testid="tab-community">Community</TabsTrigger>
          </TabsList>

          {/* Peer Support Tab */}
          <TabsContent value="peer-support" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-6">
                {/* Connect to Peer Buddy */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center space-x-2">
                        <UserPlus className="h-5 w-5 text-primary" />
                        <span>Peer Buddy Support</span>
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        Connect with trained student supporters who understand your journey.
                      </p>
                    </div>
                    {!isConnectedToPeer && (
                      <Dialog open={isConnectDialogOpen} onOpenChange={setIsConnectDialogOpen}>
                        <DialogTrigger asChild>
                          <Button data-testid="button-connect-peer">
                            <UserPlus className="h-4 w-4 mr-2" />
                            Connect to Peer Buddy
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Connect with a Peer Buddy</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <Label>Select a peer buddy to connect with:</Label>
                              <div className="space-y-3">
                                {peerBuddies.map((buddy) => (
                                  <div
                                    key={buddy.id}
                                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                                      selectedPeerBuddy === buddy.id
                                        ? "border-primary bg-primary/10"
                                        : "border-border hover:border-primary/50"
                                    }`}
                                    onClick={() => setSelectedPeerBuddy(buddy.id)}
                                    data-testid={`peer-buddy-${buddy.id}`}
                                  >
                                    <div className="flex items-center space-x-3">
                                      <Avatar>
                                        <AvatarFallback>{buddy.fullName.charAt(0)}</AvatarFallback>
                                      </Avatar>
                                      <div>
                                        <div className="font-medium">{buddy.fullName}</div>
                                        <div className="text-sm text-muted-foreground">@{buddy.username}</div>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                            <div className="flex justify-end space-x-2">
                              <Button
                                variant="outline"
                                onClick={() => setIsConnectDialogOpen(false)}
                                data-testid="button-cancel-connect"
                              >
                                Cancel
                              </Button>
                              <Button
                                onClick={handleConnectToPeer}
                                disabled={!selectedPeerBuddy || connectToPeerMutation.isPending}
                                data-testid="button-confirm-connect"
                              >
                                {connectToPeerMutation.isPending ? "Connecting..." : "Connect"}
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    )}
                  </CardHeader>
                  <CardContent>
                    {isConnectedToPeer ? (
                      <div className="space-y-4">
                        {peerConnections
                          .filter(conn => conn.status === "active")
                          .map((connection) => {
                            const buddy = peerBuddies.find(b => b.id === connection.peerBuddyId);
                            const status = getConnectionStatus(connection);
                            return (
                              <div key={connection.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                                <div className="flex items-center space-x-3">
                                  <Avatar>
                                    <AvatarFallback>{buddy?.fullName.charAt(0) || "?"}</AvatarFallback>
                                  </Avatar>
                                  <div>
                                    <div className="font-medium">{buddy?.fullName || "Unknown"}</div>
                                    <div className="text-sm text-muted-foreground">
                                      Connected on {new Date(connection.createdAt).toLocaleDateString()}
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <Badge className={status.color}>{status.label}</Badge>
                                  <Button size="sm" data-testid={`button-chat-${connection.id}`}>
                                    <MessageCircle className="h-4 w-4 mr-1" />
                                    Chat
                                  </Button>
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Users className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                        <h3 className="text-lg font-medium text-foreground mb-2">No peer connections yet</h3>
                        <p className="text-muted-foreground mb-4">
                          Connect with a peer buddy to get personalized support from a fellow student.
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Community Forum Preview */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <MessageCircle className="h-5 w-5 text-primary" />
                      <span>Community Discussions</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {/* Mock forum posts - in real app this would come from API */}
                      <div className="border border-border rounded-lg p-4">
                        <div className="flex items-start space-x-3">
                          <Avatar>
                            <AvatarFallback>A</AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="font-medium">Anonymous Student</span>
                              <Badge variant="secondary" className="text-xs">Peer Buddy</Badge>
                              <span className="text-xs text-muted-foreground">2 hours ago</span>
                            </div>
                            <h4 className="font-medium mb-2">Study-Stress Management Techniques</h4>
                            <p className="text-sm text-muted-foreground mb-3">
                              Sharing some effective techniques I've learned for managing exam anxiety...
                            </p>
                            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                              <span className="flex items-center">
                                <Heart className="h-4 w-4 mr-1" />
                                12 helpful
                              </span>
                              <span className="flex items-center">
                                <MessageCircle className="h-4 w-4 mr-1" />
                                5 replies
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="border border-border rounded-lg p-4">
                        <div className="flex items-start space-x-3">
                          <Avatar>
                            <AvatarFallback>S</AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="font-medium">Student Support</span>
                              <Badge variant="outline" className="text-xs">Student</Badge>
                              <span className="text-xs text-muted-foreground">1 day ago</span>
                            </div>
                            <h4 className="font-medium mb-2">Mindfulness Exercise Success Story</h4>
                            <p className="text-sm text-muted-foreground mb-3">
                              Just wanted to share how the breathing exercises have helped with my anxiety...
                            </p>
                            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                              <span className="flex items-center">
                                <Heart className="h-4 w-4 mr-1" />
                                8 helpful
                              </span>
                              <span className="flex items-center">
                                <MessageCircle className="h-4 w-4 mr-1" />
                                3 replies
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="text-center pt-4">
                        <Button variant="outline" data-testid="button-view-all-discussions">
                          View All Discussions
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Available Peer Buddies */}
                <Card>
                  <CardHeader>
                    <CardTitle>Available Peer Buddies</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {peerBuddies.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>No peer buddies available at the moment.</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {peerBuddies.slice(0, 5).map((buddy) => (
                          <div key={buddy.id} className="flex items-center space-x-3 p-3 bg-muted/30 rounded-lg">
                            <Avatar>
                              <AvatarFallback>{buddy.fullName.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <div className="text-sm font-medium">{buddy.fullName}</div>
                              <div className="text-xs text-muted-foreground">Available for support</div>
                            </div>
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Community Guidelines */}
                <Card>
                  <CardHeader>
                    <CardTitle>Community Guidelines</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="p-3 bg-primary/10 rounded-lg">
                      <h4 className="text-sm font-medium text-primary mb-1">Be Respectful</h4>
                      <p className="text-xs text-muted-foreground">Treat all community members with kindness and respect.</p>
                    </div>
                    
                    <div className="p-3 bg-secondary/10 rounded-lg">
                      <h4 className="text-sm font-medium text-secondary mb-1">Confidentiality</h4>
                      <p className="text-xs text-muted-foreground">Respect privacy and maintain confidentiality of shared experiences.</p>
                    </div>
                    
                    <div className="p-3 bg-therapeutic-coral/10 rounded-lg">
                      <h4 className="text-sm font-medium text-therapeutic-coral mb-1">No Crisis Advice</h4>
                      <p className="text-xs text-muted-foreground">For immediate help, use the crisis support button or contact professionals.</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Counseling Tab */}
          <TabsContent value="counseling" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-6">
                {/* Book Appointment */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center space-x-2">
                        <Calendar className="h-5 w-5 text-primary" />
                        <span>Professional Counseling</span>
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        Schedule confidential sessions with licensed mental health professionals.
                      </p>
                    </div>
                    <Dialog open={isBookingDialogOpen} onOpenChange={setIsBookingDialogOpen}>
                      <DialogTrigger asChild>
                        <Button data-testid="button-book-appointment">
                          <Calendar className="h-4 w-4 mr-2" />
                          Book Appointment
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-md">
                        <DialogHeader>
                          <DialogTitle>Book Counseling Session</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="counselor-name">Counselor Name *</Label>
                            <Input
                              id="counselor-name"
                              value={counselorName}
                              onChange={(e) => setCounselorName(e.target.value)}
                              placeholder="Dr. Smith, Dr. Johnson, etc."
                              data-testid="input-counselor-name"
                            />
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="appointment-date">Date *</Label>
                              <Input
                                id="appointment-date"
                                type="date"
                                value={appointmentDate}
                                onChange={(e) => setAppointmentDate(e.target.value)}
                                min={new Date().toISOString().split('T')[0]}
                                data-testid="input-appointment-date"
                              />
                            </div>
                            
                            <div className="space-y-2">
                              <Label htmlFor="appointment-time">Time *</Label>
                              <Input
                                id="appointment-time"
                                type="time"
                                value={appointmentTime}
                                onChange={(e) => setAppointmentTime(e.target.value)}
                                data-testid="input-appointment-time"
                              />
                            </div>
                          </div>
                          
                          <div className="space-y-2">
                            <Label htmlFor="appointment-type">Session Type</Label>
                            <select
                              id="appointment-type"
                              value={appointmentType}
                              onChange={(e) => setAppointmentType(e.target.value)}
                              className="w-full border border-border rounded-md px-3 py-2 bg-background"
                              data-testid="select-appointment-type"
                            >
                              <option value="virtual">Virtual Session</option>
                              <option value="in-person">In-Person</option>
                              <option value="phone">Phone Call</option>
                            </select>
                          </div>
                          
                          <div className="space-y-2">
                            <Label htmlFor="appointment-notes">Notes (optional)</Label>
                            <Textarea
                              id="appointment-notes"
                              value={notes}
                              onChange={(e) => setNotes(e.target.value)}
                              placeholder="Any specific topics or concerns you'd like to discuss..."
                              className="min-h-[80px]"
                              data-testid="textarea-appointment-notes"
                            />
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              id="is-urgent"
                              checked={isUrgent}
                              onChange={(e) => setIsUrgent(e.target.checked)}
                              className="w-4 h-4"
                              data-testid="checkbox-urgent"
                            />
                            <Label htmlFor="is-urgent" className="text-sm">Mark as urgent</Label>
                          </div>
                          
                          <div className="flex justify-end space-x-2">
                            <Button
                              variant="outline"
                              onClick={() => {
                                setIsBookingDialogOpen(false);
                                resetAppointmentForm();
                              }}
                              data-testid="button-cancel-booking"
                            >
                              Cancel
                            </Button>
                            <Button
                              onClick={handleBookAppointment}
                              disabled={bookAppointmentMutation.isPending}
                              data-testid="button-confirm-booking"
                            >
                              {bookAppointmentMutation.isPending ? "Booking..." : "Book Session"}
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </CardHeader>
                  <CardContent>
                    {appointments.length === 0 ? (
                      <div className="text-center py-8">
                        <Calendar className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                        <h3 className="text-lg font-medium text-foreground mb-2">No appointments scheduled</h3>
                        <p className="text-muted-foreground mb-4">
                          Book your first counseling session to get professional support.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {appointments.map((appointment) => (
                          <div key={appointment.id} className="border border-border rounded-lg p-4">
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <h4 className="font-medium">{appointment.counselorName}</h4>
                                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                                  <span className="flex items-center">
                                    <Calendar className="h-4 w-4 mr-1" />
                                    {new Date(appointment.appointmentDate).toLocaleDateString()}
                                  </span>
                                  <span className="flex items-center">
                                    <Clock className="h-4 w-4 mr-1" />
                                    {new Date(appointment.appointmentDate).toLocaleTimeString([], { 
                                      hour: '2-digit', 
                                      minute: '2-digit' 
                                    })}
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center space-x-2">
                                {appointment.isUrgent && (
                                  <Badge variant="destructive" className="text-xs">Urgent</Badge>
                                )}
                                <Badge className={getStatusColor(appointment.status)}>
                                  {appointment.status}
                                </Badge>
                              </div>
                            </div>
                            
                            <div className="text-sm text-muted-foreground mb-3">
                              <p><strong>Type:</strong> {appointment.type}</p>
                              <p><strong>Duration:</strong> {appointment.duration} minutes</p>
                              {appointment.notes && (
                                <p><strong>Notes:</strong> {appointment.notes}</p>
                              )}
                            </div>
                            
                            {appointment.status === "scheduled" && (
                              <div className="flex space-x-2">
                                <Button size="sm" variant="outline" data-testid={`button-reschedule-${appointment.id}`}>
                                  Reschedule
                                </Button>
                                <Button size="sm" variant="destructive" data-testid={`button-cancel-${appointment.id}`}>
                                  Cancel
                                </Button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Counseling Info */}
                <Card>
                  <CardHeader>
                    <CardTitle>Counseling Services</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="p-3 bg-primary/10 rounded-lg">
                      <h4 className="text-sm font-medium text-primary mb-1">Confidential</h4>
                      <p className="text-xs text-muted-foreground">All sessions are private and confidential.</p>
                    </div>
                    
                    <div className="p-3 bg-secondary/10 rounded-lg">
                      <h4 className="text-sm font-medium text-secondary mb-1">Licensed Professionals</h4>
                      <p className="text-xs text-muted-foreground">Sessions with qualified mental health counselors.</p>
                    </div>
                    
                    <div className="p-3 bg-therapeutic-teal/10 rounded-lg">
                      <h4 className="text-sm font-medium text-therapeutic-teal mb-1">Flexible Scheduling</h4>
                      <p className="text-xs text-muted-foreground">Choose from virtual, phone, or in-person sessions.</p>
                    </div>
                  </CardContent>
                </Card>

                {/* Crisis Resources */}
                <Card>
                  <CardHeader>
                    <CardTitle>Crisis Resources</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="p-3 border border-destructive/20 rounded-lg">
                      <h4 className="text-sm font-medium text-destructive mb-1">Emergency: 911</h4>
                      <p className="text-xs text-muted-foreground">For immediate life-threatening situations.</p>
                    </div>
                    
                    <div className="p-3 border border-orange-500/20 rounded-lg">
                      <h4 className="text-sm font-medium text-orange-600 mb-1">Crisis Text Line</h4>
                      <p className="text-xs text-muted-foreground">Text HOME to 741741</p>
                    </div>
                    
                    <div className="p-3 border border-blue-500/20 rounded-lg">
                      <h4 className="text-sm font-medium text-blue-600 mb-1">Suicide Prevention</h4>
                      <p className="text-xs text-muted-foreground">Call or text 988</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Community Tab */}
          <TabsContent value="community" className="mt-6">
            <div className="text-center py-12">
              <MessageCircle className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-medium text-foreground mb-2">Community Forum Coming Soon</h3>
              <p className="text-muted-foreground mb-4">
                Full community forum features are being developed. For now, connect with peer buddies for support.
              </p>
              <Button variant="outline" onClick={() => document.querySelector('[data-testid="tab-peer-support"]')?.click()}>
                Go to Peer Support
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
