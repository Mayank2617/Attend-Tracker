import { useState, useEffect } from "react";
// --- PATHS FIXED ---
import { HODSidebar } from "@/components/HODSidebar";
import api from "@/lib/api";
import { useAuthStore } from "@/hooks/useAuthStore";
// -----------------
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

// --- FIX: This interface now matches the API response from getCourses ---
interface Course {
  _id: string;
  code: string; // Was courseCode
  name: string; // Was courseName
  faculty: string; // API sends a formatted string, not an object
  enrolled: number; // API sends 'enrolled', not 'students'
}
// -------------------------------------------------------------------

const ManageCourses = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { token } = useAuthStore();

  const fetchCourses = async () => {
    if (!token) {
      setIsLoading(false); // Set loading to false if no token
      return;
    }
    try {
      setIsLoading(true);
      const response = await api.get("/admin/courses", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCourses(response.data);
    } catch (error) {
      toast.error("Failed to load courses");
      console.error("Fetch courses error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // We need to check for token, as it might not be hydrated yet
    if(token) {
      fetchCourses();
    }
  }, [token]); // Re-run when token becomes available

  const handleEdit = (courseId: string) => {
    toast.info(`Edit course ${courseId} - Feature coming soon`);
  };

  const handleDelete = async (courseId: string) => {
    // We can use a simple confirmation here
    if (!confirm("Are you sure you want to delete this course?")) {
      return;
    }
    
    try {
      await api.delete(`/admin/courses/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Course deleted successfully");
      // Refresh the list after deletion
      setCourses(courses.filter((c) => c._id !== courseId));
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to delete course");
      console.error("Delete course error:", error);
    }
  };

  const renderLoadingSkeleton = () => (
    [...Array(5)].map((_, i) => (
      <TableRow key={i}>
        <TableCell><Skeleton className="h-4 w-16" /></TableCell>
        <TableCell><Skeleton className="h-4 w-48" /></TableCell>
        <TableCell><Skeleton className="h-4 w-32" /></TableCell>
        <TableCell className="text-right"><Skeleton className="h-4 w-10 ml-auto" /></TableCell>
        <TableCell className="text-right"><Skeleton className="h-8 w-20 ml-auto" /></TableCell>
      </TableRow>
    ))
  );

  return (
    <div className="flex min-h-screen bg-background">
      <HODSidebar />

      <main className="flex-1 overflow-auto">
        <div className="container mx-auto px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Manage Courses</h1>
            <p className="text-muted-foreground">
              View and manage all courses for the current semester
            </p>
          </div>

          <Card className="shadow-card">
            <CardHeader>
              <CardTitle>Current Semester Courses</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Course Code</TableHead>
                    <TableHead>Course Name</TableHead>
                    <TableHead>Assigned Faculty</TableHead>
                    <TableHead className="text-right">Enrolled</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    renderLoadingSkeleton()
                  ) : courses.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center h-24">
                        No courses found. Go to "Create Semester" to add some.
                      </TableCell>
                    </TableRow>
                  ) : (
                    // --- FIX: Use the new interface properties ---
                    courses.map((course) => (
                      <TableRow key={course._id}>
                        <TableCell className="font-medium">
                          {course.code} 
                        </TableCell>
                        <TableCell>{course.name}</TableCell>
                        <TableCell>
                          {course.faculty}
                        </TableCell>
                        <TableCell className="text-right">
                          {course.enrolled}
                        </TableCell>
                        {/* ------------------------------------ */}
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(course._id)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(course._id)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default ManageCourses;