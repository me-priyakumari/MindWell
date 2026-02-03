import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Heart, Phone, MessageCircle, MapPin, ExternalLink } from "lucide-react";

export function CrisisHelp() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  // Crisis intervention mutation
  const crisisMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/crisis", {
        triggerReason: "Get Help Now button pressed",
        actionTaken: "Crisis resources provided"
      });
      return await res.json();
    },
    onSuccess: (response) => {
      toast({
        title: "Crisis support activated",
        description: "Help resources have been provided. You are not alone.",
      });
      setIsDialogOpen(true);
    },
    onError: (error: Error) => {
      console.error("Crisis intervention error:", error);
      // Still show help dialog even if API fails
      setIsDialogOpen(true);
    },
  });

  const handleCrisisClick = () => {
    crisisMutation.mutate();
  };

  const crisisResources = [
    {
      name: "National Suicide Prevention Lifeline",
      contact: "988",
      type: "call",
      description: "24/7 free and confidential support",
      icon: Phone,
    },
    {
      name: "Crisis Text Line",
      contact: "Text HOME to 741741",
      type: "text",
      description: "Free, 24/7 crisis support via text",
      icon: MessageCircle,
    },
    {
      name: "Emergency Services",
      contact: "911",
      type: "emergency",
      description: "For immediate life-threatening situations",
      icon: Phone,
    },
    {
      name: "Campus Counseling Center",
      contact: "Contact your campus counseling services",
      type: "campus",
      description: "Professional counselors available for students",
      icon: MapPin,
    },
  ];

  return (
    <>
      {/* Crisis Button - Always Visible */}
      <div className="fixed top-4 right-4 z-50">
        <Button
          onClick={handleCrisisClick}
          className="bg-destructive text-destructive-foreground px-4 py-2 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 crisis-pulse font-medium"
          data-testid="button-crisis-help"
        >
          <Heart className="h-4 w-4 mr-2" />
          Get Help Now
        </Button>
      </div>

      {/* Crisis Resources Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2 text-destructive">
              <Heart className="h-5 w-5" />
              <span>Crisis Support Resources</span>
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Immediate Message */}
            <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
              <h3 className="font-semibold text-destructive mb-2">You are not alone</h3>
              <p className="text-sm text-muted-foreground">
                If you're having thoughts of suicide or self-harm, please reach out for help immediately. 
                These resources are available 24/7 to provide support.
              </p>
            </div>

            {/* Crisis Resources */}
            <div className="space-y-4">
              <h4 className="font-semibold text-foreground">Immediate Help</h4>
              {crisisResources.map((resource, index) => {
                const Icon = resource.icon;
                return (
                  <div key={index} className="border border-border rounded-lg p-4 hover:bg-muted/30 transition-colors">
                    <div className="flex items-start space-x-3">
                      <div className={`p-2 rounded-full ${
                        resource.type === "emergency" ? "bg-red-100 text-red-600" :
                        resource.type === "call" ? "bg-blue-100 text-blue-600" :
                        resource.type === "text" ? "bg-green-100 text-green-600" :
                        "bg-purple-100 text-purple-600"
                      }`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h5 className="font-medium text-foreground">{resource.name}</h5>
                          {resource.type === "emergency" && (
                            <Badge variant="destructive" className="text-xs">Emergency</Badge>
                          )}
                        </div>
                        <p className="text-sm font-mono text-foreground mb-1">{resource.contact}</p>
                        <p className="text-xs text-muted-foreground">{resource.description}</p>
                      </div>
                      {(resource.type === "call" || resource.type === "emergency") && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(`tel:${resource.contact.replace(/\D/g, '')}`)}
                          data-testid={`button-call-${resource.type}`}
                        >
                          <Phone className="h-3 w-3 mr-1" />
                          Call
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Additional Resources */}
            <div className="space-y-3">
              <h4 className="font-semibold text-foreground">Additional Support</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <h5 className="text-sm font-medium text-blue-800 mb-1">SAMHSA National Helpline</h5>
                  <p className="text-xs text-blue-700 mb-2">1-800-662-4357</p>
                  <p className="text-xs text-blue-600">Mental health and substance abuse support</p>
                </div>
                
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <h5 className="text-sm font-medium text-green-800 mb-1">NAMI HelpLine</h5>
                  <p className="text-xs text-green-700 mb-2">1-800-950-6264</p>
                  <p className="text-xs text-green-600">Mental health information and support</p>
                </div>
                
                <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                  <h5 className="text-sm font-medium text-purple-800 mb-1">Trevor Project</h5>
                  <p className="text-xs text-purple-700 mb-2">1-866-488-7386</p>
                  <p className="text-xs text-purple-600">LGBTQ+ youth crisis support</p>
                </div>
                
                <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                  <h5 className="text-sm font-medium text-orange-800 mb-1">Veterans Crisis Line</h5>
                  <p className="text-xs text-orange-700 mb-2">1-800-273-8255</p>
                  <p className="text-xs text-orange-600">Support for veterans and service members</p>
                </div>
              </div>
            </div>

            {/* Important Notes */}
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <h5 className="text-sm font-medium text-yellow-800 mb-2">Important Information</h5>
              <ul className="text-xs text-yellow-700 space-y-1">
                <li>• All calls and texts are confidential</li>
                <li>• Crisis counselors are trained to help</li>
                <li>• You can call even if you're not sure it's a crisis</li>
                <li>• Help is available 24/7, 365 days a year</li>
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                className="flex-1"
                onClick={() => window.open("tel:988")}
                data-testid="button-call-988"
              >
                <Phone className="h-4 w-4 mr-2" />
                Call 988 Now
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => window.open("sms:741741?body=HOME")}
                data-testid="button-text-crisis"
              >
                <MessageCircle className="h-4 w-4 mr-2" />
                Text Crisis Line
              </Button>
            </div>

            {/* Close Button */}
            <div className="text-center">
              <Button
                variant="ghost"
                onClick={() => setIsDialogOpen(false)}
                data-testid="button-close-crisis-dialog"
              >
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
