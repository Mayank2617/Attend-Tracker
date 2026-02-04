import { useState } from "react";
// --- IMPORT PATHS FIXED ---
import { StudentNavbar } from "../../components/StudentNavbar";
import api from "../../lib/api";
import { useAuthStore } from "../../hooks/useAuthStore";
// -----------------
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Upload, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";

const UploadFace = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const { token } = useAuthStore();

  const handleFileSelect = (file: File) => {
    if (file && file.type.startsWith("image/")) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      toast.error("Please select a valid image file (PNG, JPG, etc.)");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  };

  const handleSubmit = async () => {
    if (!selectedFile) {
      toast.error("Please select a photo first");
      return;
    }
    if (!token) {
      toast.error("You must be logged in to upload a photo.");
      return;
    }

    setIsUploading(true);

    // We must use FormData to send a file
    const formData = new FormData();
    formData.append("profileImage", selectedFile); // 'profileImage' MUST match the middleware

    try {
      await api.post("/student/upload-face", formData, {
        headers: {
          "Content-Type": "multipart/form-data", // IMPORTANT for file uploads
          Authorization: `Bearer ${token}`,
        },
      });

      toast.success("Photo uploaded successfully!");
      // Reset the form
      setSelectedFile(null);
      setPreview("");
    } catch (error: any) {
      console.error("File upload error:", error);
      const errorMsg =
        error.response?.data?.message || "File upload failed. Please try again.";
      toast.error(errorMsg);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <StudentNavbar />

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Upload Your Photo</h1>
            <p className="text-muted-foreground">
              Upload a clear headshot for facial recognition attendance
            </p>
          </div>

          <Card className="shadow-elevated">
            <CardHeader>
              <CardTitle>Photo Requirements</CardTitle>
              <CardDescription>
                Please ensure your photo meets the following criteria for best
                results:
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-5 w-5 text-success flex-shrink-0 mt-0.5" />
                  <span>Clear, front-facing photo with good lighting</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-5 w-5 text-success flex-shrink-0 mt-0.5" />
                  <span>Face should be clearly visible without obstructions</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-5 w-5 text-success flex-shrink-0 mt-0.5" />
                  <span>Neutral expression with eyes open</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-5 w-5 text-success flex-shrink-0 mt-0.5" />
                  <span>Plain background preferred</span>
                </li>
              </ul>

              <div
                onDrop={handleDrop}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  isDragging
                    ? "border-primary bg-primary/5"
                    : "border-border"
                }`}
              >
                {preview ? (
                  <div className="space-y-4">
                    <img
                      src={preview}
                      alt="Preview"
                      className="max-h-64 mx-auto rounded-lg object-cover"
                    />
                    <p className="text-sm text-muted-foreground">
                      {selectedFile?.name}
                    </p>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSelectedFile(null);
                        setPreview("");
                      }}
                      disabled={isUploading}
                    >
                      Choose Different Photo
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <Upload className="h-12 w-12 mx-auto text-muted-foreground" />
                    <div>
                      <p className="text-lg font-medium mb-1">
                        Drag and drop your photo here
                      </p>
                      <p className="text-sm text-muted-foreground mb-4">
                        or click to browse
                      </p>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleFileSelect(file);
                        }}
                        className="hidden"
                        id="file-upload"
                      />
                      <Button asChild variant="outline">
                        <label
                          htmlFor="file-upload"
                          className="cursor-pointer"
                        >
                          Select Photo
                        </label>
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              <Button
                onClick={handleSubmit}
                disabled={!selectedFile || isUploading}
                className="w-full"
                size="lg"
              >
                {isUploading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : null}
                {isUploading ? "Uploading..." : "Submit Photo"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default UploadFace;