import { useState, useEffect, useRef } from "react";
// --- IMPORT PATHS FIXED ---
import { FacultyNavbar } from "@/components/FacultyNavbar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowLeft, Camera, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import api from "@/lib/api";
import { useAuthStore } from "@/hooks/useAuthStore";
import { Skeleton } from "@/components/ui/skeleton";
// --------------------------

// Interface for the student data we *load*
interface StudentData {
  _id: string;
  name: string;
  rollNumber: string;
}

// This interface is for the attendance state we *manage*
interface AttendanceStatus {
  studentId: string;
  name: string;
  rollNumber: string;
  status: "Present" | "Absent";
}

const AttendanceSession = () => {
  const navigate = useNavigate();
  // --- FIX: Use 'id' to match App.tsx router ---
  const { id: courseId } = useParams();
  const { token } = useAuthStore();
  
  const [cameraActive, setCameraActive] = useState(false);
  const [statusMessage, setStatusMessage] = useState("Ready to scan");
  const [courseName, setCourseName] = useState("");
  
  // This holds the live attendance data we will submit
  const [studentList, setStudentList] = useState<AttendanceStatus[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- NEW: Refs for video and interval ---
  const videoRef = useRef<HTMLVideoElement>(null);
  const captureInterval = useRef<NodeJS.Timeout | null>(null);

  // --- NEW: Load the student roster on page load ---
  useEffect(() => {
    const fetchClassRoster = async () => {
      if (!token || !courseId) {
        setIsLoading(false);
        return;
      }
      try {
        setIsLoading(true);
        // We get the class details, which includes the student list
        const response = await api.get(`/faculty/class/${courseId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setCourseName(response.data.courseName);
        
        // --- Initialize the attendance list ---
        // For each student, create a record with a default status of "Absent"
        const initialAttendanceList = response.data.students.map((student: StudentData) => ({
          studentId: student._id,
          name: student.name,
          rollNumber: student.rollNumber,
          status: "Absent",
        }));
        setStudentList(initialAttendanceList);

      } catch (error: any) {
        console.error("Failed to fetch class roster:", error);
        toast.error(error.response?.data?.message || "Could not load class roster.");
        navigate(`/faculty/class/${courseId}`);
      } finally {
        setIsLoading(false);
      }
    };

    fetchClassRoster();

    // --- NEW: Cleanup function ---
    // This runs when the component is unmounted (e.g., user navigates away)
    return () => {
      stopCamera(); // Ensure camera and interval are stopped
    };
  }, [courseId, token, navigate]);

  // --- NEW: Function to stop all camera activity ---
  const stopCamera = () => {
    // 1. Stop the interval
    if (captureInterval.current) {
      clearInterval(captureInterval.current);
      captureInterval.current = null;
    }
    // 2. Stop the video stream
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setStatusMessage("Camera stopped.");
  };

  // --- UPDATED: Connect to real webcam ---
  const handleCameraToggle = async () => {
    if (cameraActive) {
      stopCamera();
    } else {
      // Start the camera
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setCameraActive(true);
        setStatusMessage("Camera active. Scanning...");
        
        // Start capturing frames every 2 seconds
        captureInterval.current = setInterval(captureAndRecognize, 2000);

      } catch (err) {
        console.error("Error accessing camera:", err);
        toast.error("Could not access camera. Please check permissions.");
      }
    }
  };

  // --- NEW: Function to capture and send frame to AI server ---
  const captureAndRecognize = () => {
    if (!videoRef.current || videoRef.current.paused || videoRef.current.ended) {
      return; // Don't capture if video isn't ready
    }

    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    
    // Convert canvas to a blob
    canvas.toBlob(async (blob) => {
      if (!blob) return;

      const formData = new FormData();
      formData.append("file", blob, "attendance_capture.jpg");

      try {
        // --- API Call to Python AI Server ---
        const response = await fetch("http://localhost:8000/recognize/", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          throw new Error("AI server request failed");
        }

        const data = await response.json();

        // --- Process AI Response ---
        if (data.results && data.results.length > 0) {
          const name = data.results[0].name;

          if (name !== "Unidentified") {
            // Check if this student is in our list and is currently absent
            const studentInList = studentList.find(s => s.name === name && s.status === 'Absent');
            
            if (studentInList) {
              setStatusMessage(`Success! ${name} marked present.`);
              // Update the state
              setStudentList(prevList =>
                prevList.map(s =>
                  s.studentId === studentInList.studentId
                    ? { ...s, status: "Present" }
                    : s
                )
              );
            } else {
              // Student is "Identified" but either not in this class or already marked present
              setStatusMessage(`Scanning... (${name} already marked)`);
            }
          } else {
            setStatusMessage("Scanning...");
          }
        } else {
          setStatusMessage("Scanning...");
        }
      } catch (err) {
        console.error("Error recognizing face:", err);
        setStatusMessage("Error connecting to AI. Retrying...");
      }
    }, "image/jpeg");
  };

  // --- UPDATED: Toggle status by studentId ---
  const toggleStudentStatus = (studentId: string) => {
    setStudentList(prevList =>
      prevList.map(s => 
        s.studentId === studentId 
          ? { ...s, status: s.status === "Present" ? "Absent" : "Present" } 
          : s
      )
    );
  };

  // --- UPDATED: Submit real data to the backend ---
  const handleEndSession = async () => {
    setIsSubmitting(true);
    stopCamera(); // Stop the camera when session ends
    
    // 1. Format the data for the backend API
    const payload = {
      attendanceRecords: studentList.map(s => ({
        studentId: s.studentId,
        status: s.status,
      })),
    };

    try {
      // 2. Send the data to our new POST endpoint
      await api.post(`/faculty/attendance/${courseId}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const presentCount = studentList.filter(s => s.status === "Present").length;
      toast.success(`Session ended. ${presentCount} students marked present.`);
      navigate(`/faculty/class/${courseId}`); // Go back to the roster

    } catch (error: any) {
      console.error("Failed to submit attendance:", error);
      toast.error(error.response?.data?.message || "Failed to submit attendance.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- NEW: Loading Skeleton ---
  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <FacultyNavbar />
        <main className="flex-1 container mx-auto px-4 py-8">
          <Skeleton className="h-10 w-40 mb-6" />
          <Skeleton className="h-8 w-1/2 mb-2" />
          <Skeleton className="h-4 w-1/Try mb-6" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader><Skeleton className="h-8 w-1/3" /></CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="aspect-video w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-10 w-full" />
              </CardContent>
            </Card>
            <Card>
              <CardHeader><Skeleton className="h-8 w-1/3" /></CardHeader>
              <CardContent className="space-y-2">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          </div>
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
          onClick={() => navigate(`/faculty/class/${courseId}`)}
          className="mb-6"
          disabled={isSubmitting}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Roster
        </Button>
        
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Live Attendance Session</h1>
          <p className="text-muted-foreground">{courseName}</p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Camera Feed Section */}
          <Card className="shadow-elevated">
            <CardHeader>
              <CardTitle>Camera Feed</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* --- UPDATED: Real <video> tag --- */}
              <div className="bg-black rounded-lg aspect-video flex items-center justify-center relative overflow-hidden">
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  muted
                  className={`w-full h-full object-cover ${!cameraActive ? 'hidden' : ''}`}
                />
                {!cameraActive && (
                  <div className="text-white/50 text-center p-4">
                    <Camera className="h-12 w-12 mx-auto mb-2" />
                    <p>Camera is not active</p>
                  </div>
                )}
              </div>
              
              <Button
                onClick={handleCameraToggle}
                variant={cameraActive ? "destructive" : "default"}
                className="w-full"
                size="lg"
                disabled={isSubmitting}
              >
                {cameraActive ? "Stop Camera" : "Start Camera"}
              </Button>
              
              <div className={`p-4 rounded-lg ${
                statusMessage.includes("Success") ? "bg-success/10 border border-success" :
                statusMessage.includes("Error") ? "bg-destructive/10 border border-destructive" :
                "bg-muted"
              }`}>
                <div className="flex items-center gap-2">
                  {statusMessage.includes("Success") && <CheckCircle2 className="h-5 w-5 text-success" />}
                  {statusMessage.includes("Error") && <XCircle className="h-5 w-5 text-destructive" />}
                  <p className="text-sm font-medium">{statusMessage}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Student List Section */}
          <Card className="shadow-elevated">
            <CardHeader>
              <CardTitle>Student List</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {studentList.map((student) => (
                  <div
                    key={student.studentId}
                    className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <Checkbox
                        id={`student-${student.studentId}`}
                        checked={student.status === "Present"}
                        onCheckedChange={() => toggleStudentStatus(student.studentId)}
                        disabled={isSubmitting}
                      />
                      <label htmlFor={`student-${student.studentId}`} className="flex-1 cursor-pointer">
                        <p className="font-medium">{student.name}</p>
                        <p className="text-sm text-muted-foreground">{student.rollNumber}</p>
                      </label>
                    </div>
                    <Badge
                      variant={student.status === "Present" ? "default" : "destructive"}
                      className={student.status === "Present" ? "bg-success hover:bg-success/80" : ""}
                    >
                      {student.status === "Present" ? "Present" : "Absent"}
                    </Badge>
                  </div>
                ))}
              </div>
              
              <div className="mt-6 pt-6 border-t border-border">
                <div className="flex justify-between text-sm mb-4">
                  <span className="text-muted-foreground">Total Students:</span>
                  <span className="font-semibold">{studentList.length}</span>
                </div>
                <div className="flex justify-between text-sm mb-6">
                  <span className="text-muted-foreground">Present:</span>
                  <span className="font-semibold text-success">
                    {studentList.filter(s => s.status === "Present").length}
                  </span>
                </div>
                <Button
                  onClick={handleEndSession}
                  variant="hero"
                  className="w-full"
                  size="lg"
                  disabled={isSubmitting || studentList.length === 0}
                >
                  {isSubmitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                  {isSubmitting ? "Saving..." : "End Today's Session"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default AttendanceSession;