import { useState, useEffect } from "react";
import { StudentNavbar } from "../../components/StudentNavbar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { BookX } from "lucide-react";
import { useNavigate } from "react-router-dom";

// --- IMPORT PATHS FIXED ---
import api from "../../lib/api";
import { useAuthStore } from "../../hooks/useAuthStore";
// -----------------

interface Course {
  _id: string;
  courseName: string;
  courseCode: string;
  faculty: {
    firstName: string;
    lastName: string;
  };
  credits: number;
}

const CourseRegistration = () => {
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]); // Store course IDs
  const [availableCourses, setAvailableCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { token } = useAuthStore();
  const navigate = useNavigate();

  // Fetch available courses on load
  useEffect(() => {
    const fetchCourses = async () => {
      if (!token) {
        setIsLoading(false);
        return;
      }
      try {
        setIsLoading(true);
        const response = await api.get("/student/available-courses", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setAvailableCourses(response.data);
      } catch (error) {
        console.error("Failed to fetch courses:", error);
        toast.error("Could not load available courses.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourses();
  }, [token]);

  const handleCourseToggle = (courseId: string) => {
    setSelectedCourses((prev) =>
      prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [...prev, courseId]
    );
  };

  const handleSubmit = async () => {
    if (selectedCourses.length === 0) {
      toast.error("Please select at least one course");
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post(
        "/student/register-courses",
        { courseIds: selectedCourses },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      toast.success(
        `Successfully registered for ${selectedCourses.length} courses!`
      );
      navigate("/student/dashboard"); // Redirect to dashboard to see new courses
    } catch (error) {
      console.error("Failed to register for courses:", error);
      toast.error("Registration failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalCredits = selectedCourses.reduce((sum, id) => {
    const course = availableCourses.find((c) => c._id === id);
    return sum + (course?.credits || 0);
  }, 0);

  const renderLoadingSkeleton = () => (
    <div className="lg:col-span-2 space-y-4">
      {[...Array(4)].map((_, i) => (
        <Card key={i} className="shadow-card">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <Skeleton className="h-6 w-6 rounded" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
              <Skeleton className="h-6 w-16" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <StudentNavbar />

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Course Registration</h1>
          <p className="text-muted-foreground">
            Select courses for the upcoming semester
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {isLoading ? (
            renderLoadingSkeleton()
          ) : availableCourses.length === 0 ? (
            <div className="lg:col-span-2">
              <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed">
                <BookX className="h-16 w-16 text-muted-foreground mb-4" />
                <h2 className="text-xl font-semibold mb-2">No Courses Available</h2>
                <p className="text-muted-foreground">
                  Registration may be closed, or no courses are available for
                  your department.
                </p>
              </Card>
            </div>
          ) : (
            <div className="lg:col-span-2 space-y-4">
              {availableCourses.map((course) => (
                <Card key={course._id} className="shadow-card">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <Checkbox
                        id={`course-${course._id}`}
                        checked={selectedCourses.includes(course._id)}
                        onCheckedChange={() => handleCourseToggle(course._id)}
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div>
                            <label
                              htmlFor={`course-${course._id}`}
                              className="text-lg font-semibold cursor-pointer"
                            >
                              {course.courseName}
                            </label>
                            <p className="text-sm text-muted-foreground">
                              {course.courseCode}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Faculty: {course.faculty.firstName}{" "}
                              {course.faculty.lastName}
                            </p>
                          </div>
                          <Badge variant="secondary">
                            {course.credits} Credits
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <div className="lg:col-span-1">
            <Card className="shadow-card sticky top-20">
              <CardHeader>
                <CardTitle>Registration Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    Selected Courses
                  </p>
                  <p className="text-2xl font-bold">
                    {selectedCourses.length}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    Total Credits
                  </p>
                  <p className="text-2xl font-bold">{totalCredits}</p>
                </div>

                {selectedCourses.length > 0 && (
                  <div className="pt-4 border-t border-border">
                    <p className="text-sm font-medium mb-2">Selected Courses:</p>
                    <ul className="space-y-1 max-h-48 overflow-y-auto">
                      {selectedCourses.map((id) => {
                        const course = availableCourses.find(
                          (c) => c._id === id
                        );
                        return (
                          <li
                            key={id}
                            className="text-sm text-muted-foreground"
                          >
                            • {course?.courseCode} - {course?.courseName}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                <Button
                  onClick={handleSubmit}
                  disabled={selectedCourses.length === 0 || isSubmitting}
                  className="w-full mt-4"
                >
                  {isSubmitting
                    ? "Submitting..."
                    : "Submit Registration"}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CourseRegistration;