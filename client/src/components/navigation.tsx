import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { 
  Brain, 
  Home, 
  Smile, 
  PenTool, 
  ClipboardList, 
  BookOpen, 
  Users, 
  Settings, 
  LogOut, 
  Bell,
  Menu,
  Shield
} from "lucide-react";

export function Navigation() {
  const { user, logoutMutation } = useAuth();
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navigationItems = [
    { 
      href: "/", 
      label: "Dashboard", 
      icon: Home,
      roles: ["student", "peer_buddy", "admin"]
    },
    { 
      href: "/mood-tracker", 
      label: "Mood Tracker", 
      icon: Smile,
      roles: ["student", "peer_buddy"]
    },
    { 
      href: "/journal", 
      label: "Journal", 
      icon: PenTool,
      roles: ["student", "peer_buddy"]
    },
    { 
      href: "/assessment", 
      label: "Assessment", 
      icon: ClipboardList,
      roles: ["student", "peer_buddy"]
    },
    { 
      href: "/resources", 
      label: "Resources", 
      icon: BookOpen,
      roles: ["student", "peer_buddy", "admin"]
    },
    { 
      href: "/community", 
      label: "Community", 
      icon: Users,
      roles: ["student", "peer_buddy", "admin"]
    },
    { 
      href: "/admin", 
      label: "Admin", 
      icon: Shield,
      roles: ["admin"]
    }
  ];

  const visibleNavItems = navigationItems.filter(item => 
    user && item.roles.includes(user.role)
  );

  const isActiveRoute = (href: string) => {
    if (href === "/") {
      return location === "/";
    }
    return location.startsWith(href);
  };

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const getUserRoleBadge = (role: string) => {
    switch (role) {
      case "admin":
        return <Badge variant="destructive" className="text-xs">Admin</Badge>;
      case "peer_buddy":
        return <Badge variant="secondary" className="text-xs">Peer Buddy</Badge>;
      default:
        return <Badge variant="outline" className="text-xs">Student</Badge>;
    }
  };

  const NavigationContent = ({ isMobile = false }) => (
    <>
      {visibleNavItems.map((item) => {
        const Icon = item.icon;
        const isActive = isActiveRoute(item.href);
        
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={isMobile ? () => setIsMobileMenuOpen(false) : undefined}
          >
            <Button
              variant={isActive ? "default" : "ghost"}
              className={`${
                isMobile ? "w-full justify-start" : ""
              } ${isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
              data-testid={`nav-${item.label.toLowerCase().replace(" ", "-")}`}
            >
              <Icon className={`h-4 w-4 ${isMobile ? "mr-2" : ""}`} />
              {isMobile && <span>{item.label}</span>}
            </Button>
          </Link>
        );
      })}
    </>
  );

  return (
    <nav className="bg-card border-b border-border sticky top-0 z-40 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            <div className="flex items-center space-x-3">
              <Brain className="h-8 w-8 text-primary" />
              <h1 className="text-xl font-serif font-semibold text-foreground">MindWell</h1>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            <NavigationContent />
          </div>

          {/* Right Side */}
          <div className="flex items-center space-x-4">
            {/* Language Selector */}
            <select 
              className="bg-transparent border border-border rounded-md px-2 py-1 text-sm"
              defaultValue="en"
              data-testid="language-selector"
            >
              <option value="en">EN</option>
              <option value="es">ES</option>
              <option value="fr">FR</option>
            </select>

            {/* Notifications */}
            <Button
              variant="ghost"
              size="sm"
              className="relative"
              data-testid="notifications-button"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute -top-1 -right-1 bg-accent text-accent-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center">
                2
              </span>
            </Button>

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  className="flex items-center space-x-2"
                  data-testid="user-menu-trigger"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {user?.fullName?.charAt(0) || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="hidden sm:block text-left">
                    <div className="text-sm font-medium">{user?.fullName?.split(' ')[0] || "User"}</div>
                    <div className="text-xs text-muted-foreground">{user?.email}</div>
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="px-2 py-1.5">
                  <div className="text-sm font-medium">{user?.fullName}</div>
                  <div className="text-xs text-muted-foreground">{user?.email}</div>
                  <div className="mt-1">
                    {user && getUserRoleBadge(user.role)}
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="cursor-pointer" data-testid="menu-settings">
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  className="cursor-pointer text-destructive focus:text-destructive"
                  onClick={handleLogout}
                  data-testid="menu-logout"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Mobile Menu */}
            <div className="md:hidden">
              <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="sm" data-testid="mobile-menu-trigger">
                    <Menu className="h-4 w-4" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-64">
                  <div className="flex flex-col space-y-4 mt-8">
                    <div className="pb-4 border-b border-border">
                      <div className="flex items-center space-x-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-primary text-primary-foreground">
                            {user?.fullName?.charAt(0) || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="text-sm font-medium">{user?.fullName}</div>
                          <div className="text-xs text-muted-foreground">{user?.email}</div>
                        </div>
                      </div>
                      <div className="mt-2">
                        {user && getUserRoleBadge(user.role)}
                      </div>
                    </div>
                    
                    <div className="flex flex-col space-y-2">
                      <NavigationContent isMobile={true} />
                    </div>
                    
                    <div className="pt-4 border-t border-border">
                      <Button
                        variant="ghost"
                        className="w-full justify-start text-destructive hover:text-destructive"
                        onClick={handleLogout}
                        data-testid="mobile-logout"
                      >
                        <LogOut className="mr-2 h-4 w-4" />
                        Logout
                      </Button>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
