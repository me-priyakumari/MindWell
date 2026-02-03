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
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { PenTool, Plus, Edit, Trash2, Calendar, Heart, Search, Filter } from "lucide-react";

interface JournalEntry {
  id: string;
  title: string;
  content: string;
  mood?: string;
  sentimentScore?: string;
  sentimentConfidence?: string;
  tags?: string[];
  isPrivate: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function Journal() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterMood, setFilterMood] = useState("");

  // Form state
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mood, setMood] = useState("");
  const [tags, setTags] = useState("");
  const [isPrivate, setIsPrivate] = useState(true);

  // Fetch journal entries
  const { data: journalEntries = [], isLoading } = useQuery<JournalEntry[]>({
    queryKey: ["/api/journal"],
  });

  // Create journal entry mutation
  const createEntryMutation = useMutation({
    mutationFn: async (entryData: Partial<JournalEntry>) => {
      const res = await apiRequest("POST", "/api/journal", entryData);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/journal"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/stats"] });
      toast({
        title: "Journal entry created!",
        description: "Your thoughts have been saved.",
      });
      resetForm();
      setIsCreateDialogOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create entry",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Update journal entry mutation
  const updateEntryMutation = useMutation({
    mutationFn: async ({ id, ...entryData }: Partial<JournalEntry> & { id: string }) => {
      const res = await apiRequest("PUT", `/api/journal/${id}`, entryData);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/journal"] });
      toast({
        title: "Journal entry updated!",
        description: "Your changes have been saved.",
      });
      setSelectedEntry(null);
      resetForm();
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update entry",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Delete journal entry mutation
  const deleteEntryMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("DELETE", `/api/journal/${id}`);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/journal"] });
      toast({
        title: "Journal entry deleted",
        description: "The entry has been removed.",
      });
      setSelectedEntry(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to delete entry",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setTitle("");
    setContent("");
    setMood("");
    setTags("");
    setIsPrivate(true);
  };

  const handleCreateEntry = () => {
    if (!title.trim() || !content.trim()) {
      toast({
        title: "Missing required fields",
        description: "Please provide both title and content.",
        variant: "destructive",
      });
      return;
    }

    createEntryMutation.mutate({
      title: title.trim(),
      content: content.trim(),
      mood: mood.trim() || undefined,
      tags: tags.trim() ? tags.split(",").map(tag => tag.trim()) : undefined,
      isPrivate,
    });
  };

  const handleUpdateEntry = () => {
    if (!selectedEntry || !title.trim() || !content.trim()) {
      toast({
        title: "Missing required fields",
        description: "Please provide both title and content.",
        variant: "destructive",
      });
      return;
    }

    updateEntryMutation.mutate({
      id: selectedEntry.id,
      title: title.trim(),
      content: content.trim(),
      mood: mood.trim() || undefined,
      tags: tags.trim() ? tags.split(",").map(tag => tag.trim()) : undefined,
      isPrivate,
    });
  };

  const openEditDialog = (entry: JournalEntry) => {
    setSelectedEntry(entry);
    setTitle(entry.title);
    setContent(entry.content);
    setMood(entry.mood || "");
    setTags(entry.tags?.join(", ") || "");
    setIsPrivate(entry.isPrivate);
  };

  const getSentimentColor = (score?: string) => {
    if (!score) return "text-muted-foreground";
    const numScore = parseFloat(score);
    if (numScore >= 4) return "text-green-600";
    if (numScore >= 3) return "text-yellow-600";
    return "text-red-600";
  };

  const getSentimentLabel = (score?: string) => {
    if (!score) return "Analyzing...";
    const numScore = parseFloat(score);
    if (numScore >= 4) return "Positive";
    if (numScore >= 3) return "Neutral";
    return "Negative";
  };

  // Filter entries based on search and mood filter
  const filteredEntries = journalEntries.filter(entry => {
    const matchesSearch = entry.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         entry.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMood = !filterMood || entry.mood === filterMood;
    return matchesSearch && matchesMood;
  });

  const uniqueMoods = Array.from(new Set(journalEntries.map(entry => entry.mood).filter(Boolean)));

  return (
    <div className="min-h-screen bg-background">
      <CrisisHelp />
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-serif font-bold text-foreground mb-2">Journal</h1>
            <p className="text-muted-foreground">Express your thoughts and track your emotional journey.</p>
          </div>
          
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-entry">
                <Plus className="h-4 w-4 mr-2" />
                New Entry
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Journal Entry</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="entry-title">Title</Label>
                  <Input
                    id="entry-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="What's on your mind today?"
                    data-testid="input-entry-title"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="entry-content">Content</Label>
                  <Textarea
                    id="entry-content"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Share your thoughts, feelings, and experiences..."
                    className="min-h-[200px]"
                    data-testid="textarea-entry-content"
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="entry-mood">Mood (optional)</Label>
                    <Input
                      id="entry-mood"
                      value={mood}
                      onChange={(e) => setMood(e.target.value)}
                      placeholder="e.g., Happy, Anxious, Reflective"
                      data-testid="input-entry-mood"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="entry-tags">Tags (optional)</Label>
                    <Input
                      id="entry-tags"
                      value={tags}
                      onChange={(e) => setTags(e.target.value)}
                      placeholder="study, family, work (comma separated)"
                      data-testid="input-entry-tags"
                    />
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Switch
                    id="entry-private"
                    checked={isPrivate}
                    onCheckedChange={setIsPrivate}
                    data-testid="switch-entry-private"
                  />
                  <Label htmlFor="entry-private">Keep private</Label>
                </div>
                
                <div className="flex justify-end space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      resetForm();
                      setIsCreateDialogOpen(false);
                    }}
                    data-testid="button-cancel-entry"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleCreateEntry}
                    disabled={createEntryMutation.isPending}
                    data-testid="button-save-entry"
                  >
                    {createEntryMutation.isPending ? "Saving..." : "Save Entry"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search and Filter */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search journal entries..."
                  className="pl-10"
                  data-testid="input-search-entries"
                />
              </div>
              <div className="flex items-center space-x-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <select
                  value={filterMood}
                  onChange={(e) => setFilterMood(e.target.value)}
                  className="border border-border rounded-md px-3 py-2 bg-background"
                  data-testid="select-filter-mood"
                >
                  <option value="">All moods</option>
                  {uniqueMoods.map(mood => (
                    <option key={mood} value={mood}>{mood}</option>
                  ))}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Journal Entries */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="h-3 bg-muted rounded"></div>
                    <div className="h-3 bg-muted rounded"></div>
                    <div className="h-3 bg-muted rounded w-2/3"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="text-center py-12">
            <PenTool className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-medium text-foreground mb-2">
              {journalEntries.length === 0 ? "No journal entries yet" : "No entries match your search"}
            </h3>
            <p className="text-muted-foreground mb-4">
              {journalEntries.length === 0 
                ? "Start writing to express your thoughts and feelings." 
                : "Try adjusting your search terms or filters."}
            </p>
            {journalEntries.length === 0 && (
              <Button onClick={() => setIsCreateDialogOpen(true)} data-testid="button-create-first-entry">
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Entry
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEntries.map((entry) => (
              <Card key={entry.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <CardTitle className="text-lg line-clamp-1">{entry.title}</CardTitle>
                      <div className="flex items-center space-x-2 mt-1">
                        <Calendar className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                          {new Date(entry.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div className="flex space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditDialog(entry)}
                        data-testid={`button-edit-${entry.id}`}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          if (confirm("Are you sure you want to delete this entry?")) {
                            deleteEntryMutation.mutate(entry.id);
                          }
                        }}
                        data-testid={`button-delete-${entry.id}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                    {entry.content}
                  </p>
                  
                  <div className="space-y-3">
                    {/* Sentiment Analysis */}
                    {entry.sentimentScore && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Sentiment:</span>
                        <span className={`font-medium ${getSentimentColor(entry.sentimentScore)}`}>
                          {getSentimentLabel(entry.sentimentScore)}
                        </span>
                      </div>
                    )}
                    
                    {/* Tags and Mood */}
                    <div className="flex flex-wrap gap-1">
                      {entry.mood && (
                        <Badge variant="secondary" className="text-xs">
                          <Heart className="h-3 w-3 mr-1" />
                          {entry.mood}
                        </Badge>
                      )}
                      {entry.tags?.map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                      {entry.isPrivate && (
                        <Badge variant="outline" className="text-xs text-muted-foreground">
                          Private
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Edit Dialog */}
        <Dialog open={!!selectedEntry} onOpenChange={(open) => !open && setSelectedEntry(null)}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Journal Entry</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-title">Title</Label>
                <Input
                  id="edit-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="What's on your mind today?"
                  data-testid="input-edit-title"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit-content">Content</Label>
                <Textarea
                  id="edit-content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Share your thoughts, feelings, and experiences..."
                  className="min-h-[200px]"
                  data-testid="textarea-edit-content"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-mood">Mood (optional)</Label>
                  <Input
                    id="edit-mood"
                    value={mood}
                    onChange={(e) => setMood(e.target.value)}
                    placeholder="e.g., Happy, Anxious, Reflective"
                    data-testid="input-edit-mood"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="edit-tags">Tags (optional)</Label>
                  <Input
                    id="edit-tags"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="study, family, work (comma separated)"
                    data-testid="input-edit-tags"
                  />
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Switch
                  id="edit-private"
                  checked={isPrivate}
                  onCheckedChange={setIsPrivate}
                  data-testid="switch-edit-private"
                />
                <Label htmlFor="edit-private">Keep private</Label>
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedEntry(null);
                    resetForm();
                  }}
                  data-testid="button-cancel-edit"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleUpdateEntry}
                  disabled={updateEntryMutation.isPending}
                  data-testid="button-save-edit"
                >
                  {updateEntryMutation.isPending ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
