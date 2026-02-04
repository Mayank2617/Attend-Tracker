import { useState, useEffect } from "react";
// --- IMPORT PATHS FIXED ---
import { FacultyNavbar } from "../../components/FacultyNavbar";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import { Avatar, AvatarFallback } from "../../components/ui/avatar";
import { ArrowLeft, Video } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import api from "../../lib/api"; // <-- FIXED
import { useAuthStore } from "../../hooks/useAuthStore"; // <-- FIXED
import { Skeleton } from "../../components/ui/skeleton"; // <-- FIXED
// --------------------------


// Interface for a student in the roster
interface StudentRosterItem {
  _id: string;
  name: string;
  rollNumber: string;
  profileImagePath?: string;
  attended: number;
  total: number;
  percentage: number;
}

// Interface for the whole class data
interface ClassDetails {
  _id: string;
  courseName: string;
  courseCode: string;
  facultyName: string; // Backend sends this
  students: StudentRosterItem[];
  sessions: any[]; // The sessions array
}

const ClassRoster = () => {
  const navigate = useNavigate();
  const { id: courseId } = useParams(); // Get course ID from URL
  const { token } = useAuthStore();

  const [classDetails, setClassDetails] = useState<ClassDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // --- DEBUGGING: LOG 1 ---
    // Log the critical variables *before* the API call
    console.log("--- DEBUG 1: Inside useEffect ---");
    console.log("Token from useAuthStore:", token);
    console.log("CourseID from URL:", courseId);
    // -------------------------

    const fetchClassDetails = async () => {
      // This check is now very important
      if (!token || !courseId) {
        setIsLoading(false);
        // Don't run if we don't have a token or ID
        return; 
      }
      try {
        setIsLoading(true);
        // Call the endpoint that we know works in Postman
        const response = await api.get(`/faculty/class/${courseId}`, {
          headers: { Authorization: `Bearer ${token}` }, // This will now send the token
        });
        
        // --- DEBUGGING: LOG 2 ---
        // Log the data we got back successfully
        console.log("--- DEBUG 2: API Success ---");
        console.log("Data from backend:", response.data);
        // -------------------------

        setClassDetails(response.data);

      } catch (error: any) {
        // --- DEBUGGING: LOG 3 ---
        // Log the *exact* error from the backend
        console.error("--- DEBUG 3: API FAILED ---");
        console.error("Failed to fetch class details:", error.response);
        // -------------------------
        
        toast.error(
          error.response?.data?.message || "Could not load class details."
        );
        // This navigation is what's showing you "Class details not found"
        // because the API call is failing (no token!)
        navigate("/faculty/dashboard"); 
      } finally {
        setIsLoading(false);
      }
    };

    fetchClassDetails();
  }, [courseId, token, navigate]); // 'token' is a key dependency

  const handleStartSession = () => {
    // This will now navigate to your existing AttendanceSession page
    navigate(`/faculty/session/${courseId}`);
  };

  const getInitials = (name: string = "") => {
    return name.split(" ").map((n) => n[0]).join("").toUpperCase() || "??";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <FacultyNavbar />
        <main className="flex-1 container mx-auto px-4 py-8">
          <Skeleton className="h-10 w-48 mb-6" />
          <Card className="mb-8 shadow-card">
            <CardHeader>
              <Skeleton className="h-8 w-1/2 mb-2" />
              <Skeleton className="h-4 w-1/4" />
            </CardHeader>
          </Card>
          <Card className="shadow-card">
            <CardHeader>
              <Skeleton className="h-8 w-1/3" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-12 w-full mb-2" />
              <Skeleton className="h-12 w-full mb-2" />
              <Skeleton className="h-12 w-full mb-2" />
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  // This will now only show if the API *succeeds* but returns null
  if (!classDetails) { 
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <FacultyNavbar />
        <main className="flex-1 container mx-auto px-4 py-8">
          <Button
            variant="ghost"
            onClick={() => navigate("/faculty/dashboard")}
            className="mb-6"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          <p>Class details not found.</p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <FacultyNavbar />

      <main className="flex-1 container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          onClick={() => navigate("/faculty/dashboard")}
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>

        <Card className="mb-8 shadow-card">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-2xl">
                {classDetails.courseName}
              </CardTitle>
              <CardDescription>
                {classDetails.courseCode} | Taught by {classDetails.facultyName}
              </CardDescription>
            </div>
            <Button size="lg" onClick={handleStartSession}>
              <Video className="h-4 w-4 mr-2" />
              Start Attendance Session
            </Button>
          </CardHeader>
        </Card>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Student Roster</CardTitle>
            <CardDescription>
              {classDetails.students.length} student(s) enrolled in this class.
            </CardDescription> 
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student Name</TableHead>
                  <TableHead>Roll Number</TableHead>
                  <TableHead className="text-right">Attendance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {classDetails.students.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center h-24">
                      No students are enrolled in this class yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  classDetails.students.map((student) => (
                    <TableRow key={student._id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9">
                            {student.profileImagePath ? (
                              <img src={student.profileImagePath} alt={student.name} />
                            ) : (
                              <AvatarFallback>
                                {getInitials(student.name)}
                              </AvatarFallback>
                            )}
                          </Avatar>
                          <span className="font-medium">{student.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>{student.rollNumber}</TableCell>
                      <TableCell className="text-right">
                        {student.attended} / {classDetails.sessions.length} 
                        <span className="text-sm text-muted-foreground ml-2">
                          ({student.percentage}%)
                        </span>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default ClassRoster;