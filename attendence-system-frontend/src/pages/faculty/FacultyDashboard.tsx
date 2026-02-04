import { useState, useEffect } from "react"; 
// --- IMPORT PATHS FIXED ---
import { FacultyNavbar } from "../../components/FacultyNavbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { BookX } from "lucide-react"; 
import api from "../../lib/api"; 
import { Skeleton } from "@/components/ui/skeleton"; 
import { useAuthStore } from "../../hooks/useAuthStore";
// --------------------------


interface ClassData {
  _id: string; // Use _id from MongoDB
  id: string; // <-- FIX: Add id for the mapped property
  courseName: string;
  courseCode: string;
  section: string;
  totalClasses: number;
}

const FacultyDashboard = () => {
  const navigate = useNavigate();
  
  const [classes, setClasses] = useState<ClassData[]>([]);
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
        const response = await api.get('/faculty/dashboard', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        
        // Map _id to id for the key prop
        const dataWithId = response.data.map((classItem: any) => ({
          ...classItem,
          id: classItem._id
        }));
        setClasses(dataWithId);

      // --- FIX: Removed "M.S." typo ---
      } catch (error: any) { 
        console.error("Failed to fetch dashboard data:", error);
        const errorMsg = error.response?.data?.message || "Could not load your classes. Please try again later.";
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

  // --- Loading State UI ---
  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <FacultyNavbar />
        <main className="flex-1 container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">My Classes</h1>
            <p className="text-muted-foreground">Manage attendance for your courses</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/4" />
                  <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-20 w-full" />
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
      <FacultyNavbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">My Classes</h1>
          <p className="text-muted-foreground">Manage attendance for your courses</p>
        </div>
        
        {classes.length === 0 ? (
          <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed">
            <BookX className="h-16 w-16 text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">No Classes Found</h2>
            <p className="text-muted-foreground">
              You have not been assigned to any classes for this semester.
            </p> 
            {/* <-- FIX: Changed </note> to </p> --> */}
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {classes.map((classItem) => (
              <Card
                key={classItem.id} // This line will now work
                className="cursor-pointer hover:shadow-elevated transition-all duration-300 hover:-translate-y-1"
                onClick={() => navigate(`/faculty/class/${classItem.id}`)}
              >
                <CardHeader>
                  <CardTitle className="text-lg">{classItem.courseName}</CardTitle>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">{classItem.courseCode}</p>
                    <p className="text-sm text-muted-foreground">{classItem.section}</p>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="bg-muted/30 rounded-lg p-4 text-center">
                    <p className="text-sm text-muted-foreground mb-1">Total Classes Held</p>
                    <p className="text-3xl font-bold text-primary">{classItem.totalClasses}</p>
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

export default FacultyDashboard;

