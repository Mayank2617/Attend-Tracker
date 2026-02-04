import { useState, useEffect } from "react";
import { HODSidebar } from "@/components/HODSidebar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import api from "@/lib/api";
import { useAuthStore } from "@/hooks/useAuthStore";
import { useNavigate } from "react-router-dom";

// Interface for a course being added to the list
interface NewCourse {
  id: number; // Temporary client-side ID for list management
  courseName: string;
  courseCode: string;
  credits: string;
  details: string;
  facultyId: string; // We'll store the ID
  facultyName: string; // We'll store the name for display
}

// Interface for faculty fetched from the DB
interface Faculty {
  _id: string;
  firstName: string;
  lastName: string;
}

const CreateSemester = () => {
  const [courses, setCourses] = useState<NewCourse[]>([]);
  const [currentCourse, setCurrentCourse] = useState({
    courseName: "",
    courseCode: "",
    credits: "",
    details: "",
    facultyId: "",
  });
  const [deadline, setDeadline] = useState("");
  const [facultyList, setFacultyList] = useState<Faculty[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const { token } = useAuthStore();
  const navigate = useNavigate();

  // Fetch the list of faculty members on page load
  useEffect(() => {
    const fetchFaculty = async () => {
      if (!token) return;
      try {
        const response = await api.get("/admin/faculty", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setFacultyList(response.data);
      } catch (error) {
        toast.error("Failed to load faculty list");
        console.error("Failed to fetch faculty:", error);
      }
    };
    fetchFaculty();
  }, [token]);

  const handleAddCourse = () => {
    if (
      !currentCourse.courseName ||
      !currentCourse.courseCode ||
      !currentCourse.credits ||
      !currentCourse.facultyId
    ) {
      toast.error("Please fill in all required course fields (*)");
      return;
    }

    const selectedFaculty = facultyList.find(
      (f) => f._id === currentCourse.facultyId
    );
    if (!selectedFaculty) {
      toast.error("Invalid faculty selected");
      return;
    }

    const newCourse: NewCourse = {
      id: Date.now(), // Use timestamp as a temporary unique key
      ...currentCourse,
      facultyName: `${selectedFaculty.firstName} ${selectedFaculty.lastName}`,
    };

    setCourses([...courses, newCourse]);
    // Reset form
    setCurrentCourse({
      courseName: "",
      courseCode: "",
      credits: "",
      details: "",
      facultyId: "",
    });
    toast.success("Course added to list!");
  };

  const handleRemoveCourse = (id: number) => {
    setCourses(courses.filter((c) => c.id !== id));
    toast.success("Course removed from list");
  };

  const handleFinalize = async () => {
    if (courses.length === 0) {
      toast.error("Please add at least one course");
      return;
    }
    if (!deadline) {
      toast.error("Please set a registration deadline");
      return;
    }

    // Prepare data for the API
    const semesterData = {
      courses: courses.map((c) => ({
        courseName: c.courseName,
        courseCode: c.courseCode,
        credits: parseInt(c.credits, 10), // Send as a number
        details: c.details,
        faculty: c.facultyId, // Send the faculty ID
      })),
      registrationDeadline: new Date(deadline),
    };

    setIsLoading(true);
    try {
      await api.post("/admin/create-semester", semesterData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Semester created and registration is now open!");
      setCourses([]);
      setDeadline("");
      navigate("/hod/manage-courses"); // Redirect to manage courses page
    } catch (error: any) {
      console.error("Failed to create semester:", error);
      const errorMsg =
        error.response?.data?.message || "Failed to create semester";
      toast.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      <HODSidebar />

      <main className="flex-1 overflow-auto">
        <div className="container mx-auto px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Create New Semester</h1>
            <p className="text-muted-foreground">
              Set up courses and assign faculty for the upcoming semester
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle>Add Course</CardTitle>
                  <CardDescription>
                    Fill in the course details and assign a faculty member
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="courseName">Course Name *</Label>
                      <Input
                        id="courseName"
                        value={currentCourse.courseName}
                        onChange={(e) =>
                          setCurrentCourse({
                            ...currentCourse,
                            courseName: e.target.value,
                          })
                        }
                        placeholder="e.g., Data Structures"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="courseCode">Course Code *</Label>
                      <Input
                        id="courseCode"
                        value={currentCourse.courseCode}
                        onChange={(e) =>
                          setCurrentCourse({
                            ...currentCourse,
                            courseCode: e.target.value,
                          })
                        }
                        placeholder="e.g., CS301"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="credits">Credits *</Label>
                    <Input
                      id="credits"
                      type="number"
                      value={currentCourse.credits}
                      onChange={(e) =>
                        setCurrentCourse({
                          ...currentCourse,
                          credits: e.target.value,
                        })
                      }
                      placeholder="e.g., 4"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="details">Course Details</Label>
                    <Textarea
                      id="details"
                      value={currentCourse.details}
                      onChange={(e) =>
                        setCurrentCourse({
                          ...currentCourse,
                          details: e.target.value,
                        })
                      }
                      placeholder="Brief description of the course..."
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="faculty">Assign Faculty *</Label>
                    <Select
                      value={currentCourse.facultyId}
                      onValueChange={(v) =>
                        setCurrentCourse({ ...currentCourse, facultyId: v })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select faculty member" />
                      </SelectTrigger>
                      <SelectContent>
                        {facultyList.length === 0 && (
                          <SelectItem value="loading" disabled>
                            Loading faculty...
                          </SelectItem>
                        )}
                        {facultyList.map((faculty) => (
                          <SelectItem key={faculty._id} value={faculty._id}>
                            {faculty.firstName} {faculty.lastName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <Button onClick={handleAddCourse} className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Course to List
                  </Button>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-1">
              <Card className="shadow-card sticky top-8">
                <CardHeader>
                  <CardTitle>Course List</CardTitle>
                  <CardDescription>
                    {courses.length} course(s) added
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {courses.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      No courses added yet. Create your first course using the
                      form.
                    </p>
                  ) : (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {courses.map((course) => (
                        <div
                          key={course.id}
                          className="border border-border rounded-lg p-3"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <p className="font-semibold text-sm">
                                {course.courseName}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {course.courseCode}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleRemoveCourse(course.id)}
                              className="h-6 w-6"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                          <Badge
                            variant="secondary"
                            className="text-xs"
                          >
                            {course.credits} Credits
                          </Badge>
                          <p className="text-xs text-muted-foreground mt-2">
                            Faculty: {course.facultyName}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {courses.length > 0 && (
                    <>
                      <div className="pt-4 border-t border-border space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="deadline">
                            Registration Deadline *
                          </Label>
                          <Input
                            id="deadline"
                            type="date"
                            value={deadline}
                            onChange={(e) => setDeadline(e.target.value)}
                            min={new Date().toISOString().split("T")[0]} // Set min date to today
                          />
                        </div>

                        <Button
                          onClick={handleFinalize}
                          disabled={
                            isLoading || courses.length === 0 || !deadline
                          }
                          className="w-full"
                          variant="hero"
                        >
                          {isLoading
                            ? "Submitting..."
                            : "Upload Courses & Open Registration"}
                        </Button>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CreateSemester;