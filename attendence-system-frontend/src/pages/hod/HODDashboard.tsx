import { useState, useEffect } from "react"; 
import { HODSidebar } from "@/components/HODSidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, BookOpen, GraduationCap, TrendingUp } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

// --- IMPORT PATHS FIXED ---
import api from "@/lib/api"; 
import { useAuthStore } from "@/hooks/useAuthStore";
import { Skeleton } from "@/components/ui/skeleton"; 
// --------------------------

interface StatsData {
  totalStudents: number;
  totalCourses: number;
  totalFaculty: number;
  avgAttendance: number;
}

const HODDashboard = () => {
  const navigate = useNavigate();
  // --- FIX ---
  // 1. Get user and token from the store
  const { user, token } = useAuthStore(); 

  const [stats, setStats] = useState<StatsData>({
    totalStudents: 0,
    totalCourses: 0,
    totalFaculty: 0,
    avgAttendance: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      // 2. Add a 'guard clause' to wait until the token is ready
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);

        // 3. Use the token from the store
        const response = await api.get('/admin/dashboard', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        setStats(response.data);
      } catch (error: any) {
        console.error("Failed to fetch dashboard data:", error);
        const errorMsg = error.response?.data?.message || "Could not load dashboard stats. Please try again later.";
        toast.error(errorMsg);
        if (error.response?.status === 401 || error.response?.status === 403) {
          navigate('/login'); // Redirect to login if not authorized
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  // 4. Add 'token' to the dependency array
  }, [navigate, token]); 
  
  const statsList = [
    { label: "Total Students", value: stats.totalStudents, icon: Users, color: "text-primary" },
    { label: "Total Courses", value: stats.totalCourses, icon: BookOpen, color: "text-accent" },
    { label: "Faculty Members", value: stats.totalFaculty, icon: GraduationCap, color: "text-success" },
    { label: "Avg Attendance", value: `${stats.avgAttendance}%`, icon: TrendingUp, color: "text-primary" },
  ];

  const renderLoading = () => (
    <main className="flex-1 overflow-auto">
      <div className="container mx-auto px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Welcome, HOD</h1>
          <p className="text-muted-foreground">{user?.department || 'Loading...'}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="shadow-card">
              <CardContent className="p-6">
                <Skeleton className="w-12 h-12 rounded-full mb-4" />
                <Skeleton className="h-4 w-1/2 mb-1" />
                <Skeleton className="h-8 w-1/3" />
              </CardContent>
            </Card>
          ))}
        </div>
        <Card className="shadow-elevated">
          <CardHeader>
            <Skeleton className="h-8 w-1/4" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-6 w-3/4 mb-6" />
            <Skeleton className="h-12 w-48" />
          </CardContent>
        </Card>
      </div>
    </main>
  );

  if (isLoading && !user) { // Show loading skeleton if loading or user is not hydrated yet
    return (
      <div className="flex min-h-screen bg-background">
        <HODSidebar />
        {renderLoading()}
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <HODSidebar />
      
      <main className="flex-1 overflow-auto">
        <div className="container mx-auto px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Welcome, HOD</h1>
            <p className="text-muted-foreground">{user?.department}</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {statsList.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <Card key={index} className="shadow-card">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-12 h-12 rounded-full bg-muted/30 flex items-center justify-center ${stat.color}`}>
                        <Icon className="h-6 w-6" />
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                    <p className="text-3xl font-bold">{stat.value}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          
          <Card className="shadow-elevated bg-gradient-hero text-white">
            <CardHeader>
              <CardTitle className="text-2xl text-white">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-6 text-white/90">
                Set up a new semester by creating courses and assigning faculty members
              </p> {/* Fixed </T> typo here */}
              <Button
                size="lg"
                variant="secondary"
                onClick={() => navigate("/hod/create-semester")}
              >
                Create New Semester
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default HODDashboard;

