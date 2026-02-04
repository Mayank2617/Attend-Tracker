import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Users, Camera, BarChart } from "lucide-react";
import heroBg from "@/assets/hero-bg.jpg";

const Home = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <PublicNavbar />
      
      {/* Hero Section */}
      <section 
        className="relative h-[600px] flex items-center justify-center text-center"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(${heroBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="container mx-auto px-4 z-10">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
            The Future of Attendance is Here
          </h1>
          <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-2xl mx-auto">
            Seamless, accurate, and automated attendance using facial recognition technology
          </p>
          <Button variant="hero" size="lg">
            Learn More
          </Button>
        </div>
      </section>
      
      {/* How It Works Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-4">How It Works</h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Our AI-powered system makes attendance management effortless for everyone
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-card rounded-lg p-8 shadow-card text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">1. HOD Setup</h3>
              <p className="text-muted-foreground">
                Head of Department creates courses, assigns faculty, and manages the semester
              </p>
            </div>
            
            <div className="bg-card rounded-lg p-8 shadow-card text-center">
              <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Camera className="h-8 w-8 text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-3">2. Student Upload</h3>
              <p className="text-muted-foreground">
                Students upload their photos and register for courses through an intuitive interface
              </p>
            </div>
            
            <div className="bg-card rounded-lg p-8 shadow-card text-center">
              <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="h-8 w-8 text-success" />
              </div>
              <h3 className="text-xl font-semibold mb-3">3. Faculty Takes Attendance</h3>
              <p className="text-muted-foreground">
                Faculty uses facial recognition to mark attendance instantly with AI-powered accuracy
              </p>
            </div>
          </div>
        </div>
      </section>
      
      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold mb-6">Real-time Analytics</h2>
              <p className="text-lg text-muted-foreground mb-6">
                Track attendance patterns, identify trends, and make data-driven decisions with our comprehensive analytics dashboard.
              </p>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-6 w-6 text-success flex-shrink-0 mt-0.5" />
                  <span>Visual attendance graphs and statistics</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-6 w-6 text-success flex-shrink-0 mt-0.5" />
                  <span>Automated alerts for low attendance</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-6 w-6 text-success flex-shrink-0 mt-0.5" />
                  <span>Department-wide reporting capabilities</span>
                </li>
              </ul>
            </div>
            
            <div className="bg-card rounded-lg p-8 shadow-elevated">
              <div className="flex items-center justify-center h-64">
                <BarChart className="h-32 w-32 text-primary/20" />
              </div>
            </div>
          </div>
        </div>
      </section>
      
      <PublicFooter />
    </div>
  );
};

export default Home;
