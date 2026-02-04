import { useState, useEffect } from "react";
// --- IMPORT PATHS FIXED ---
import { StudentNavbar } from "../../components/StudentNavbar";
import api from "../../lib/api";
import { useAuthStore } from "../../hooks/useAuthStore";
// -----------------
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, BookX } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

interface AttendanceRecord {
  date: string;
  status: "Present" | "Absent";
}

interface CourseData {
  _id: string;
  name: string;
  code: string;
  faculty: string;
  attended: number;
  total: number;
  percentage: number;
  attendanceRecords: AttendanceRecord[];
}

const CourseDetails = () => {
  const navigate = useNavigate();
  const { courseId } = useParams();
  const [courseData, setCourseData] = useState<CourseData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { token } = useAuthStore();

  useEffect(() => {
    const fetchCourseDetails = async () => {
      if (!token || !courseId) {
        setIsLoading(false);
        return;
      }
      try {
        setIsLoading(true);
        const response = await api.get(`/student/course/${courseId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setCourseData(response.data);
      } catch (error) {
        console.error("Failed to fetch course details:", error);
        toast.error("Could not load course details.");
        navigate("/student/dashboard");
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourseDetails();
  }, [courseId, token, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <StudentNavbar />
        <main className="flex-1 container mx-auto px-4 py-8">
          <Skeleton className="h-10 w-48 mb-6" />
          <Card className="mb-8 shadow-card">
            <CardHeader>
              <Skeleton className="h-8 w-3/4 mb-2" />
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-4 w-1/2" />
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-card">
            <CardHeader>
              <Skeleton className="h-8 w-1/3" />
            </CardHeader>
            <CardContent className="space-y-2">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  if (!courseData) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <StudentNavbar />
        <main className="flex-1 container mx-auto px-4 py-8 flex flex-col items-center justify-center">
          <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed">
            <BookX className="h-16 w-16 text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">Course Not Found</h2>
            <p className="text-muted-foreground mb-4">
              We couldn't find the details for this course.
            </p>
            <Button
              variant="outline"
              onClick={() => navigate("/student/dashboard")}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <StudentNavbar />

      <main className="flex-1 container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          onClick={() => navigate("/student/dashboard")}
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>

        <Card className="mb-8 shadow-card">
          <CardHeader>
            <CardTitle className="text-2xl">{courseData.name}</CardTitle>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <p>Course Code: {courseData.code}</p>
              <p>Faculty: {courseData.faculty}</p>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 bg-muted/30 rounded-lg">
                <p className="text-sm text-muted-foreground mb-1">
                  Total Classes
                </p>
                <p className="text-3xl font-bold">{courseData.total}</p>
              </div>
              <div className="text-center p-4 bg-success/10 rounded-lg">
                <p className="text-sm text-muted-foreground mb-1">
                  Classes Attended
                </p>
                <p className="text-3xl font-bold text-success">
                  {courseData.attended}
                </p>
              </div>
              <div className="text-center p-4 bg-accent/10 rounded-lg">
                <p className="text-sm text-muted-foreground mb-1">
                  Attendance Rate
                </p>
                <p className="text-3xl font-bold text-accent">
                  {courseData.percentage}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Attendance History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {courseData.attendanceRecords.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No classes have been held for this course yet.
                </p>
              ) : (
                courseData.attendanceRecords.map((record, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/30 transition-colors"
                  >
                    <span className="font-medium">
                      {new Date(record.date).toLocaleDateString("en-US", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </span>
                    <Badge
                      variant={record.status === "Present" ? "default" : "destructive"}
                      className={
                        record.status === "Present"
                          ? "bg-success hover:bg-success/80"
                          : ""
                      }
                    >
                      {record.status}
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default CourseDetails;