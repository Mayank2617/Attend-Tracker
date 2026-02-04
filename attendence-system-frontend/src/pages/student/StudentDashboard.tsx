import { useState, useEffect } from "react";
// --- IMPORT PATHS FIXED ---
import { StudentNavbar } from "../../components/StudentNavbar";
// -----------------
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { BookX } from "lucide-react";
// --- IMPORT PATHS FIXED ---
import api from "../../lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthStore } from "../../hooks/useAuthStore";
// -----------------

interface CourseData {
  _id: string; // Use _id from MongoDB
  id: string; // Add id for the key prop
  name: string;
  code: string;
  faculty: string; // This will be a name
  attended: number;
  total: number;
  percentage: number;
}

const StudentDashboard = () => {
  const navigate = useNavigate();

  const [courses, setCourses] = useState<CourseData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 1. Get the token directly from our global store
  const { token } = useAuthStore();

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
        const response = await api.get("/student/dashboard", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const dataWithId = response.data.map((course: any) => ({
          ...course,
          id: course._id, // Map _id to id
        }));
        setCourses(dataWithId);
      } catch (error: any) {
        // --- FIX: Removed "M.S." typo ---
        console.error("Failed to fetch dashboard data:", error);
        const errorMsg =
          error.response?.data?.message ||
          "Could not load your courses. Please try again later.";
        toast.error(errorMsg);
        if (error.response?.status === 401 || error.response?.status === 403) {
          navigate("/login"); // Redirect to login if not authorized
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
    // 4. Add 'token' to the dependency array
  }, [navigate, token]);

  const getAttendanceColor = (percentage: number) => {
    if (percentage >= 85) return "text-success";
    if (percentage >= 75) return "text-accent";
    return "text-destructive";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <StudentNavbar />
        <main className="flex-1 container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">My Courses</h1>
            <p className="text-muted-foreground">
              Track your attendance across all enrolled courses
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <Card key={i}>
                <CardHeader className="pb-3">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/4" />
                  <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col items-center space-y-4">
                    <Skeleton className="w-32 h-32 rounded-full" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <StudentNavbar />

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">My Courses</h1>
          <p className="text-muted-foreground">
            Track your attendance across all enrolled courses
          </p>
        </div>

        {courses.length === 0 ? (
          <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed">
            <BookX className="h-16 w-16 text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">No Courses Found</h2>
            <p className="text-muted-foreground">
              You are not enrolled in any courses for this semester.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <Card
                key={course.id} // This line will now work
                className="cursor-pointer hover:shadow-elevated transition-all duration-300 hover:-translate-y-1"
                onClick={() => navigate(`/student/course/${course.id}`)}
              >
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">{course.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {course.code}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Faculty: {course.faculty}
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col items-center space-y-4">
                    <div className="relative w-32 h-32">
                      <svg className="w-32 h-32 transform -rotate-90">
                        <circle
                          cx="64"
                          cy="64"
                          r="56"
                          stroke="currentColor"
                          strokeWidth="8"
                          fill="none"
                          className="text-muted"
                        />
                        <circle
                          cx="64"
                          cy="64"
                          r="56"
                          stroke="currentColor"
                          strokeWidth="8"
                          fill="none"
                          strokeDasharray={`${2 * Math.PI * 56}`}
                          strokeDashoffset={`${
                            2 *
                            Math.PI *
                            56 *
                            (1 - (course.percentage || 0) / 100)
                          }`}
                          className={`transition-all duration-1000 ${
                            (course.percentage || 0) >= 85
                              ? "text-success"
                              : (course.percentage || 0) >= 75
                              ? "text-accent"
                              : "text-destructive"
                          }`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span
                          className={`text-2xl font-bold ${getAttendanceColor(
                            course.percentage || 0
                          )}`}
                        >
                          {course.percentage || 0}%
                        </span>
                        <span className="text-xs text-muted-foreground mt-1">
                          {course.attended} / {course.total}
                        </span>
                      </div>
                    </div>

                    <div className="w-full">
                      <div className="flex justify-between text-xs text-muted-foreground mb-1">
                        <span>Attended</span>
                        <span>
                          {course.attended}/{course.total} classes
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default StudentDashboard;