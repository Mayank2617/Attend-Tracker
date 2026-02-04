import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import StudentDashboard from "./pages/student/StudentDashboard";
import CourseDetails from "./pages/student/CourseDetails";
import CourseRegistration from "./pages/student/CourseRegistration";
import UploadFace from "./pages/student/UploadFace";
import FacultyDashboard from "./pages/faculty/FacultyDashboard";
import ClassRoster from "./pages/faculty/ClassRoster";
import AttendanceSession from "./pages/faculty/AttendanceSession";
import HODDashboard from "./pages/hod/HODDashboard";
import CreateSemester from "./pages/hod/CreateSemester";
import ManageCourses from "./pages/hod/ManageCourses";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route path="/student/course/:courseId" element={<CourseDetails />} />
          <Route path="/student/course-registration" element={<CourseRegistration />} />
          <Route path="/student/upload-face" element={<UploadFace />} />
          
          <Route path="/faculty/dashboard" element={<FacultyDashboard />} />
          
          {/* --- THIS IS THE FIX --- */}
          {/* Changed from "/faculty/class/:classId" to "/faculty/class/:id" */}
          <Route path="/faculty/class/:id" element={<ClassRoster />} /> 
          {/* ------------------------- */}

          {/* --- I'VE UPDATED THIS ONE TOO FOR THE NEXT STEP --- */}
          <Route path="/faculty/session/:id" element={<AttendanceSession />} />
          
          
          <Route path="/hod/dashboard" element={<HODDashboard />} />
          <Route path="/hod/create-semester" element={<CreateSemester />} />
          <Route path="/hod/manage-courses" element={<ManageCourses />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;