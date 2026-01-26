import { useState } from "react";
import { motion } from "framer-motion";
import { Bell, Settings, User, ChevronDown, LogOut } from "lucide-react";
import valoraLogo from "@/assets/valora-logo.png";
import { useAuth } from "@/hooks/useAuth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

interface HeaderProps {
  currentView: string;
  onViewChange: (view: string) => void;
}

const navItems = [
  { id: "dashboard", label: "Dashboard" },
  { id: "initiatives", label: "Initiatives" },
  { id: "ingestion", label: "Data Ingestion" },
  { id: "losses", label: "Loss Detection" },
  { id: "recovery", label: "Value Recovery" },
  { id: "scenarios", label: "Scenarios" },
  { id: "reporting", label: "Reporting" },
  { id: "audit", label: "Audit Trail" },
  { id: "settings", label: "Settings" },
];

export function Header({ currentView, onViewChange }: HeaderProps) {
  const { user, role, signOut } = useAuth();

  const getRoleBadgeColor = () => {
    switch (role) {
      case "admin":
        return "bg-primary text-primary-foreground";
      case "analyst":
        return "bg-accent text-accent-foreground";
      case "executive":
        return "bg-secondary text-secondary-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="container flex h-16 items-center justify-between">
        {/* Logo & Navigation */}
        <div className="flex items-center gap-10">
          <div className="flex items-center gap-3">
            <img 
              src={valoraLogo} 
              alt="VALORA" 
              className="h-10 w-auto"
            />
          </div>
          
          <nav className="hidden lg:flex items-center gap-6">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={`text-sm transition-colors duration-200 ${
                  currentView === item.id
                    ? "text-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.label}
                {currentView === item.id && (
                  <motion.div
                    layoutId="nav-underline"
                    className="h-0.5 bg-accent mt-1 rounded-full"
                    initial={false}
                    transition={{ duration: 0.2 }}
                  />
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-4">
          {/* Notifications */}
          <button className="relative p-2 text-muted-foreground hover:text-foreground transition-colors">
            <Bell className="h-5 w-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-accent rounded-full" />
          </button>

          {/* Settings */}
          <button className="p-2 text-muted-foreground hover:text-foreground transition-colors">
            <Settings className="h-5 w-5" />
          </button>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-muted transition-colors">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                <User className="h-4 w-4 text-primary-foreground" />
              </div>
              <div className="hidden lg:block text-left">
                <span className="text-sm font-medium block">
                  {user?.email?.split("@")[0] || "User"}
                </span>
                {role && (
                  <Badge className={`text-xs capitalize ${getRoleBadgeColor()}`}>
                    {role}
                  </Badge>
                )}
              </div>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem>Profile Settings</DropdownMenuItem>
              <DropdownMenuItem>System Configuration</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Documentation</DropdownMenuItem>
              <DropdownMenuItem>Support</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                className="text-destructive"
                onClick={() => signOut()}
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
