import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Bot, Send, Mic, X, AlertTriangle, Phone, Heart } from "lucide-react";

interface ChatMessage {
  id: string;
  message: string;
  isUserMessage: boolean;
  timestamp: Date;
  riskFlags?: string[];
  supportiveResources?: string[];
}

interface ChatbotModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ChatbotModal({ isOpen, onClose }: ChatbotModalProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      message: `Hello${user?.fullName ? ` ${user.fullName.split(' ')[0]}` : ''}! I'm your MindWell AI Assistant. I'm here to provide emotional support and coping strategies. How are you feeling today?`,
      isUserMessage: false,
      timestamp: new Date(),
    }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [sessionId] = useState(() => crypto.randomUUID());
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (message: string) => {
      const res = await apiRequest("POST", "/api/chat", {
        message,
        sessionId,
      });
      return await res.json();
    },
    onSuccess: (response) => {
      const botMessage: ChatMessage = {
        id: crypto.randomUUID(),
        message: response.message,
        isUserMessage: false,
        timestamp: new Date(),
        riskFlags: response.riskFlags,
        supportiveResources: response.supportiveResources,
      };
      
      setMessages(prev => [...prev, botMessage]);
      
      // Show alert if risk flags are detected
      if (response.riskFlags && response.riskFlags.length > 0) {
        toast({
          title: "Support Resources Available",
          description: "I've detected you might need additional support. Please consider the resources provided.",
          variant: "default",
        });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to send message",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      message: inputMessage.trim(),
      isUserMessage: true,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    sendMessageMutation.mutate(inputMessage.trim());
    setInputMessage("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col p-0">
        {/* Header */}
        <DialogHeader className="flex flex-row items-center justify-between p-6 pb-4 border-b border-border">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
              <Bot className="h-5 w-5 text-primary" />
            </div>
            <div>
              <DialogTitle className="text-lg font-semibold">MindWell AI Assistant</DialogTitle>
              <p className="text-sm text-muted-foreground">Here to support your mental wellness</p>
            </div>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onClose}
            data-testid="button-close-chatbot"
          >
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 max-h-96">
          {messages.map((message) => (
            <div key={message.id} className="animate-slide-up">
              {message.isUserMessage ? (
                // User Message
                <div className="flex items-start space-x-3 justify-end">
                  <div className="max-w-[80%]">
                    <div className="bg-primary text-primary-foreground rounded-2xl rounded-tr-sm p-4">
                      <p className="text-sm">{message.message}</p>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1 text-right">
                      {formatTime(message.timestamp)}
                    </div>
                  </div>
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                      {user?.fullName?.charAt(0) || "U"}
                    </AvatarFallback>
                  </Avatar>
                </div>
              ) : (
                // Bot Message
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <Bot className="h-4 w-4 text-primary" />
                  </div>
                  <div className="max-w-[80%]">
                    <div className="bg-muted rounded-2xl rounded-tl-sm p-4">
                      <p className="text-sm text-foreground">{message.message}</p>
                      
                      {/* Risk Flags */}
                      {message.riskFlags && message.riskFlags.length > 0 && (
                        <div className="mt-3 p-2 bg-orange-100 border border-orange-200 rounded-lg">
                          <div className="flex items-center space-x-1 text-orange-600 text-xs font-medium mb-1">
                            <AlertTriangle className="h-3 w-3" />
                            <span>Detected concerns</span>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {message.riskFlags.map((flag, index) => (
                              <Badge key={index} variant="outline" className="text-xs bg-orange-50">
                                {flag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Supportive Resources */}
                      {message.supportiveResources && message.supportiveResources.length > 0 && (
                        <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                          <div className="flex items-center space-x-1 text-blue-600 text-xs font-medium mb-2">
                            <Heart className="h-3 w-3" />
                            <span>Support Resources</span>
                          </div>
                          <div className="space-y-1">
                            {message.supportiveResources.map((resource, index) => (
                              <div key={index} className="text-xs text-blue-700 flex items-center space-x-1">
                                <Phone className="h-3 w-3" />
                                <span>{resource}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {formatTime(message.timestamp)}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
          
          {/* Loading indicator */}
          {sendMessageMutation.isPending && (
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                <Bot className="h-4 w-4 text-primary" />
              </div>
              <div className="bg-muted rounded-2xl rounded-tl-sm p-4">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-6 border-t border-border">
          <div className="flex items-center space-x-3">
            <Button 
              variant="ghost" 
              size="sm"
              className="text-muted-foreground hover:text-foreground"
              data-testid="button-voice-input"
            >
              <Mic className="h-4 w-4" />
            </Button>
            <div className="flex-1 relative">
              <Input
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your message..."
                disabled={sendMessageMutation.isPending}
                className="pr-12"
                data-testid="input-chat-message"
              />
            </div>
            <Button
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || sendMessageMutation.isPending}
              size="sm"
              data-testid="button-send-message"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <div className="text-xs text-muted-foreground mt-2 text-center">
            AI responses are supportive but not a substitute for professional help. In crisis, use "Get Help Now" button.
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
