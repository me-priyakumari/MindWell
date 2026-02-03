import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navigation } from "@/components/navigation";
import { CrisisHelp } from "@/components/crisis-help";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, Play, Headphones, FileText, Search, Filter, Clock, Star } from "lucide-react";

interface Resource {
  id: string;
  title: string;
  description: string;
  content: string;
  type: string; // video, audio, article, exercise
  category: string;
  language: string;
  url?: string;
  thumbnailUrl?: string;
  estimatedDuration?: number;
  difficulty?: string;
  tags?: string[];
  isActive: boolean;
  createdAt: string;
}

export default function Resources() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedType, setSelectedType] = useState("");

  // Fetch resources
  const { data: resources = [], isLoading } = useQuery<Resource[]>({
    queryKey: ["/api/resources"],
  });

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "video":
        return <Play className="h-4 w-4" />;
      case "audio":
        return <Headphones className="h-4 w-4" />;
      case "article":
        return <FileText className="h-4 w-4" />;
      case "exercise":
        return <Star className="h-4 w-4" />;
      default:
        return <BookOpen className="h-4 w-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "video":
        return "text-red-600 bg-red-100";
      case "audio":
        return "text-purple-600 bg-purple-100";
      case "article":
        return "text-blue-600 bg-blue-100";
      case "exercise":
        return "text-green-600 bg-green-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty) {
      case "beginner":
        return "text-green-600 bg-green-100";
      case "intermediate":
        return "text-yellow-600 bg-yellow-100";
      case "advanced":
        return "text-red-600 bg-red-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  // Filter resources
  const filteredResources = resources.filter(resource => {
    const matchesSearch = resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         resource.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         resource.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = !selectedCategory || resource.category === selectedCategory;
    const matchesType = !selectedType || resource.type === selectedType;
    return matchesSearch && matchesCategory && matchesType;
  });

  // Get unique categories and types
  const categories = Array.from(new Set(resources.map(r => r.category)));
  const types = Array.from(new Set(resources.map(r => r.type)));

  // Group resources by category
  const resourcesByCategory = filteredResources.reduce((acc, resource) => {
    if (!acc[resource.category]) {
      acc[resource.category] = [];
    }
    acc[resource.category].push(resource);
    return acc;
  }, {} as Record<string, Resource[]>);

  const formatDuration = (minutes?: number) => {
    if (!minutes) return "";
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  };

  return (
    <div className="min-h-screen bg-background">
      <CrisisHelp />
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-foreground mb-2">Resource Library</h1>
          <p className="text-muted-foreground">
            Explore evidence-based resources to support your mental health and wellbeing journey.
          </p>
        </div>

        {/* Search and Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search resources, topics, or tags..."
                  className="pl-10"
                  data-testid="input-search-resources"
                />
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="border border-border rounded-md px-3 py-2 bg-background"
                    data-testid="select-category"
                  >
                    <option value="">All categories</option>
                    {categories.map(category => (
                      <option key={category} value={category}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
                
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="border border-border rounded-md px-3 py-2 bg-background"
                  data-testid="select-type"
                >
                  <option value="">All types</option>
                  {types.map(type => (
                    <option key={type} value={type}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            {/* Active filters display */}
            {(searchTerm || selectedCategory || selectedType) && (
              <div className="mt-4 flex items-center space-x-2 text-sm">
                <span className="text-muted-foreground">Active filters:</span>
                {searchTerm && (
                  <Badge variant="secondary" className="text-xs">
                    Search: {searchTerm}
                    <button
                      onClick={() => setSearchTerm("")}
                      className="ml-1 hover:text-destructive"
                    >
                      ×
                    </button>
                  </Badge>
                )}
                {selectedCategory && (
                  <Badge variant="secondary" className="text-xs">
                    Category: {selectedCategory}
                    <button
                      onClick={() => setSelectedCategory("")}
                      className="ml-1 hover:text-destructive"
                    >
                      ×
                    </button>
                  </Badge>
                )}
                {selectedType && (
                  <Badge variant="secondary" className="text-xs">
                    Type: {selectedType}
                    <button
                      onClick={() => setSelectedType("")}
                      className="ml-1 hover:text-destructive"
                    >
                      ×
                    </button>
                  </Badge>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Resource Tabs */}
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="all" data-testid="tab-all">All</TabsTrigger>
            <TabsTrigger value="video" data-testid="tab-video">Videos</TabsTrigger>
            <TabsTrigger value="audio" data-testid="tab-audio">Audio</TabsTrigger>
            <TabsTrigger value="article" data-testid="tab-article">Articles</TabsTrigger>
            <TabsTrigger value="exercise" data-testid="tab-exercise">Exercises</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-6">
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
            ) : filteredResources.length === 0 ? (
              <div className="text-center py-12">
                <BookOpen className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-medium text-foreground mb-2">
                  {resources.length === 0 ? "No resources available" : "No resources match your search"}
                </h3>
                <p className="text-muted-foreground mb-4">
                  {resources.length === 0 
                    ? "Resources are being added regularly. Check back soon!" 
                    : "Try adjusting your search terms or filters."}
                </p>
              </div>
            ) : (
              <div className="space-y-8">
                {Object.entries(resourcesByCategory).map(([category, categoryResources]) => (
                  <div key={category}>
                    <h2 className="text-xl font-serif font-semibold text-foreground mb-4 capitalize">
                      {category}
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {categoryResources.map((resource) => (
                        <Card key={resource.id} className="hover:shadow-md transition-shadow">
                          <CardHeader>
                            <div className="flex justify-between items-start mb-2">
                              <Badge className={`${getTypeColor(resource.type)} text-xs`}>
                                {getTypeIcon(resource.type)}
                                <span className="ml-1">{resource.type}</span>
                              </Badge>
                              {resource.difficulty && (
                                <Badge className={`${getDifficultyColor(resource.difficulty)} text-xs`}>
                                  {resource.difficulty}
                                </Badge>
                              )}
                            </div>
                            <CardTitle className="text-lg line-clamp-2">{resource.title}</CardTitle>
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {resource.description}
                            </p>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-3">
                              {resource.estimatedDuration && (
                                <div className="flex items-center text-xs text-muted-foreground">
                                  <Clock className="h-3 w-3 mr-1" />
                                  {formatDuration(resource.estimatedDuration)}
                                </div>
                              )}
                              
                              {resource.tags && resource.tags.length > 0 && (
                                <div className="flex flex-wrap gap-1">
                                  {resource.tags.slice(0, 3).map((tag) => (
                                    <Badge key={tag} variant="outline" className="text-xs">
                                      {tag}
                                    </Badge>
                                  ))}
                                  {resource.tags.length > 3 && (
                                    <Badge variant="outline" className="text-xs">
                                      +{resource.tags.length - 3}
                                    </Badge>
                                  )}
                                </div>
                              )}
                              
                              <div className="flex justify-between items-center">
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => {
                                    if (resource.url) {
                                      window.open(resource.url, '_blank');
                                    }
                                  }}
                                  data-testid={`button-access-${resource.id}`}
                                >
                                  {resource.type === "video" && "Watch"}
                                  {resource.type === "audio" && "Listen"}
                                  {resource.type === "article" && "Read"}
                                  {resource.type === "exercise" && "Start"}
                                  {!["video", "audio", "article", "exercise"].includes(resource.type) && "Access"}
                                </Button>
                                
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  data-testid={`button-details-${resource.id}`}
                                >
                                  Details
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Type-specific tabs */}
          {["video", "audio", "article", "exercise"].map((type) => (
            <TabsContent key={type} value={type} className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredResources
                  .filter(resource => resource.type === type)
                  .map((resource) => (
                    <Card key={resource.id} className="hover:shadow-md transition-shadow">
                      <CardHeader>
                        <div className="flex justify-between items-start mb-2">
                          <Badge className={`${getTypeColor(resource.type)} text-xs`}>
                            {getTypeIcon(resource.type)}
                            <span className="ml-1">{resource.type}</span>
                          </Badge>
                          {resource.difficulty && (
                            <Badge className={`${getDifficultyColor(resource.difficulty)} text-xs`}>
                              {resource.difficulty}
                            </Badge>
                          )}
                        </div>
                        <CardTitle className="text-lg line-clamp-2">{resource.title}</CardTitle>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {resource.description}
                        </p>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {resource.estimatedDuration && (
                            <div className="flex items-center text-xs text-muted-foreground">
                              <Clock className="h-3 w-3 mr-1" />
                              {formatDuration(resource.estimatedDuration)}
                            </div>
                          )}
                          
                          {resource.tags && resource.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {resource.tags.slice(0, 3).map((tag) => (
                                <Badge key={tag} variant="outline" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                              {resource.tags.length > 3 && (
                                <Badge variant="outline" className="text-xs">
                                  +{resource.tags.length - 3}
                                </Badge>
                              )}
                            </div>
                          )}
                          
                          <div className="flex justify-between items-center">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => {
                                if (resource.url) {
                                  window.open(resource.url, '_blank');
                                }
                              }}
                              data-testid={`button-access-${type}-${resource.id}`}
                            >
                              {type === "video" && "Watch"}
                              {type === "audio" && "Listen"}
                              {type === "article" && "Read"}
                              {type === "exercise" && "Start"}
                            </Button>
                            
                            <Button 
                              variant="ghost" 
                              size="sm"
                              data-testid={`button-details-${type}-${resource.id}`}
                            >
                              Details
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>

        {/* Quick Access Categories */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Quick Access</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {categories.slice(0, 8).map((category) => {
                const categoryCount = resources.filter(r => r.category === category).length;
                return (
                  <Button
                    key={category}
                    variant="outline"
                    className="h-auto p-4 flex flex-col items-center"
                    onClick={() => setSelectedCategory(category)}
                    data-testid={`button-category-${category}`}
                  >
                    <BookOpen className="h-6 w-6 mb-2 text-primary" />
                    <span className="font-medium capitalize">{category}</span>
                    <span className="text-xs text-muted-foreground">{categoryCount} resources</span>
                  </Button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
