import { Link } from "react-router-dom";
import { GraduationCap, LogOut } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuthStore } from "@/hooks/useAuthStore";

export const FacultyNavbar = () => {
  const { user, logout, isHydrated } = useAuthStore();

  const handleLogout = () => {
    logout();
  };

  const getInitials = (firstName: string = "", lastName: string = "") => {
    return `${firstName[0] || ""}${lastName[0] || ""}`.toUpperCase() || "...";
  };

  const renderUserInfo = () => {
    if (!isHydrated) {
      return (
        <div className="space-y-1">
          <p className="text-sm font-semibold">Loading...</p>
          <p className="text-xs text-muted-foreground">Loading...</p>
        </div>
      );
    }
    if (user) {
      return (
        <div className="space-y-1">
          <p className="text-sm font-semibold">
            {user.firstName} {user.lastName}
          </p>
          <p className="text-xs text-muted-foreground">
            Phone: {user.phone || "N/A"}
          </p>
          <p className="text-xs text-muted-foreground">
            {user.department || "N/A"}
          </p>
        </div>
      );
    }
    return (
      <div className="space-y-1">
        <Link to="/login">
          <p className="text-sm font-semibold">Please Log In</p>
        </Link>
      </div>
    );
  };

  return (
    <nav className="sticky top-0 z-50 bg-card border-b border-border shadow-sm">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/faculty/dashboard" className="flex items-center gap-2">
          <GraduationCap className="h-8 w-8 text-primary" />
          <span className="text-xl font-bold text-primary">AttendTrack</span>
        </Link>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="focus:outline-none">
              <Avatar className="h-10 w-10 cursor-pointer border-2 border-primary/20 hover:border-primary transition-colors">
                <AvatarFallback className="bg-primary text-primary-foreground">
                  {isHydrated && user
                    ? getInitials(user.firstName, user.lastName)
                    : "..."}
                </AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64 bg-popover">
            <DropdownMenuLabel>{renderUserInfo()}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleLogout}
              className="text-destructive focus:text-destructive cursor-pointer"
            >
              <LogOut className="h-4 w-4 mr-2" />
              <span>Logout</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </nav>
  );
};