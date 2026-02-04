import { Link, useLocation } from "react-router-dom";
import {
  GraduationCap,
  LayoutDashboard,
  Plus,
  BookOpen,
  Users,
  BarChart,
  LogOut,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { useAuthStore } from "@/hooks/useAuthStore";

export const HODSidebar = () => {
  const location = useLocation();
  const { user, logout, isHydrated } = useAuthStore();

  const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/hod/dashboard" },
    { icon: Plus, label: "Create Semester", path: "/hod/create-semester" },
    { icon: BookOpen, label: "Manage Courses", path: "/hod/manage-courses" },
    { icon: Users, label: "Manage Faculty", path: "/hod/manage-faculty" },
    { icon: BarChart, label: "View Reports", path: "/hod/reports" },
  ];

  const isActive = (path: string) => location.pathname === path;

  const handleLogout = () => {
    logout();
  };

  const getInitials = (firstName: string = "", lastName: string = "") => {
    return `${firstName[0] || ""}${lastName[0] || ""}`.toUpperCase() || "...";
  };

  const renderUserInfo = () => {
    if (!isHydrated) {
      return (
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate">Loading...</p>
          <p className="text-xs text-muted-foreground truncate">Loading...</p>
        </div>
      );
    }
    if (user) {
      return (
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate">
            {user.firstName} {user.lastName}
          </p>
          <p className="text-xs text-muted-foreground truncate">
            HOD - {user.department || "N/A"}
          </p>
        </div>
      );
    }
    return (
      <div className="flex-1 min-w-0">
        <Link to="/login">
          <p className="text-sm font-semibold truncate">Please Log In</p>
        </Link>
      </div>
    );
  };

  return (
    <aside className="w-64 bg-card border-r border-border min-h-screen flex flex-col">
      <div className="p-6">
        <Link to="/hod/dashboard" className="flex items-center gap-2">
          <GraduationCap className="h-8 w-8 text-primary" />
          <span className="text-xl font-bold text-primary">AttendTrack</span>
        </Link>
      </div>

      <Separator />

      <div className="p-4 flex items-center gap-3">
        <Avatar className="h-10 w-10 border-2 border-primary/20">
          <AvatarFallback className="bg-primary text-primary-foreground">
            {isHydrated && user
              ? getInitials(user.firstName, user.lastName)
              : "..."}
          </AvatarFallback>
        </Avatar>
        {renderUserInfo()}
      </div>

      <Separator />

      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive(item.path)
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-muted text-foreground"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-sm font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <Separator />

      <button
        onClick={handleLogout}
        className="p-4 flex items-center gap-3 px-8 py-4 text-destructive hover:bg-destructive/10 transition-colors"
      >
        <LogOut className="h-5 w-5" />
        <span className="text-sm font-medium">Logout</span>
      </button>
    </aside>
  );
};