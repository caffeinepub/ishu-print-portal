import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  CheckCircle2,
  FileText,
  LayoutDashboard,
  Loader2,
  LogIn,
  Printer,
  Upload,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useIsAdmin, useSubmitJob } from "../hooks/useQueries";

interface Props {
  onNavigateAdmin: () => void;
}

export default function CustomerPage({ onNavigateAdmin }: Props) {
  const { identity, login, clear, isLoggingIn } = useInternetIdentity();
  const { data: isAdmin } = useIsAdmin();
  const submitJob = useSubmitJob();

  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [copies, setCopies] = useState("1");
  const [paperSize, setPaperSize] = useState("A4");
  const [colorMode, setColorMode] = useState("Black & White");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setFile(e.target.files[0]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast.error("Please select a file to upload.");
      return;
    }
    if (!identity) {
      toast.error("Please log in to submit a print job.");
      return;
    }
    const copiesNum = Number.parseInt(copies);
    if (Number.isNaN(copiesNum) || copiesNum < 1 || copiesNum > 100) {
      toast.error("Copies must be between 1 and 100.");
      return;
    }
    try {
      await submitJob.mutateAsync({
        copies: copiesNum,
        paperSize,
        colorMode,
        notes,
        file,
      });
      setSubmitted(true);
      toast.success("Print job submitted successfully!");
    } catch {
      toast.error("Failed to submit job. Please try again.");
    }
  };

  const resetForm = () => {
    setFile(null);
    setCopies("1");
    setPaperSize("A4");
    setColorMode("Black & White");
    setNotes("");
    setSubmitted(false);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-navy" data-ocid="header.section">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
              <Printer className="w-4 h-4 text-white" />
            </div>
            <span className="text-white font-bold text-lg tracking-tight">
              Ishu Print Portal
            </span>
          </div>
          <nav className="flex items-center gap-3">
            {isAdmin && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onNavigateAdmin}
                className="text-white/80 hover:text-white hover:bg-white/10"
                data-ocid="header.dashboard.link"
              >
                <LayoutDashboard className="w-4 h-4 mr-2" />
                Dashboard
              </Button>
            )}
            {identity ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={clear}
                className="text-white/80 hover:text-white hover:bg-white/10"
                data-ocid="header.logout.button"
              >
                Logout
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={login}
                disabled={isLoggingIn}
                className="text-white/80 hover:text-white hover:bg-white/10"
                data-ocid="header.login.button"
              >
                {isLoggingIn ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <LogIn className="w-4 h-4 mr-2" />
                )}
                {isLoggingIn ? "Logging in..." : "Admin Login"}
              </Button>
            )}
          </nav>
        </div>
      </header>

      {/* Hero */}
      <div
        className="bg-navy"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.18 0.055 243) 0%, oklch(0.24 0.07 250) 100%)",
        }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 pb-14">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
            Submit Your Print Job
          </h1>
          <p className="text-white/60 text-base">
            Upload your file and we'll have it ready for you — fast &amp;
            hassle-free.
          </p>
        </div>
      </div>

      {/* Main card */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 -mt-8 pb-16">
        {submitted ? (
          <div
            className="bg-card rounded-xl shadow-card p-10 flex flex-col items-center text-center"
            data-ocid="submit.success_state"
          >
            <CheckCircle2 className="w-14 h-14 text-green-500 mb-4" />
            <h2 className="text-2xl font-bold text-foreground mb-2">
              Job Submitted!
            </h2>
            <p className="text-muted-foreground mb-6">
              Your print job has been received. We'll process it shortly.
            </p>
            <Button
              onClick={resetForm}
              className="bg-primary text-white hover:bg-primary/90"
              data-ocid="submit.new_job.button"
            >
              Submit Another Job
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="bg-card rounded-xl shadow-card overflow-hidden">
              <div className="px-6 pt-6 pb-4 border-b border-border">
                <h2 className="text-lg font-semibold text-foreground">
                  New Print Job
                </h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Fill in the details below to submit your job.
                </p>
              </div>
              <div className="grid md:grid-cols-2 gap-0 md:gap-px bg-border">
                {/* Step 1: Upload */}
                <div className="bg-card p-6">
                  <div className="flex items-center gap-2 mb-5">
                    <span className="w-6 h-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">
                      1
                    </span>
                    <span className="text-sm font-semibold text-foreground">
                      Upload File
                    </span>
                  </div>
                  {/* Label wraps hidden input — click on label opens file picker */}
                  <label
                    htmlFor="file-upload"
                    className={`border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center cursor-pointer transition-colors ${
                      dragging
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50 hover:bg-muted/50"
                    }`}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={handleDrop}
                    data-ocid="upload.dropzone"
                  >
                    <input
                      id="file-upload"
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.docx"
                      onChange={handleFileChange}
                      className="sr-only"
                      data-ocid="upload.input"
                    />
                    {file ? (
                      <>
                        <FileText className="w-10 h-10 text-primary mb-3" />
                        <p className="font-semibold text-foreground text-sm text-center break-all">
                          {file.name}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {(file.size / 1024).toFixed(1)} KB
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            setFile(null);
                          }}
                          className="mt-3 text-xs text-destructive hover:underline"
                        >
                          Remove
                        </button>
                      </>
                    ) : (
                      <>
                        <Upload className="w-10 h-10 text-muted-foreground mb-3" />
                        <p className="text-sm font-medium text-foreground">
                          Drag &amp; drop or click to upload
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          PDF, JPG, PNG, DOCX
                        </p>
                      </>
                    )}
                  </label>
                  {!identity && (
                    <p className="text-xs text-amber-600 mt-3 text-center">
                      You need to log in before submitting.
                    </p>
                  )}
                </div>

                {/* Step 2: Job Details */}
                <div className="bg-card p-6">
                  <div className="flex items-center gap-2 mb-5">
                    <span className="w-6 h-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">
                      2
                    </span>
                    <span className="text-sm font-semibold text-foreground">
                      Job Details
                    </span>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <Label
                        htmlFor="copies"
                        className="text-xs font-semibold text-foreground mb-1.5 block"
                      >
                        Copies
                      </Label>
                      <Input
                        id="copies"
                        type="number"
                        min="1"
                        max="100"
                        value={copies}
                        onChange={(e) => setCopies(e.target.value)}
                        className="w-full"
                        data-ocid="job.copies.input"
                      />
                    </div>
                    <div>
                      <Label className="text-xs font-semibold text-foreground mb-1.5 block">
                        Paper Size
                      </Label>
                      <Select value={paperSize} onValueChange={setPaperSize}>
                        <SelectTrigger data-ocid="job.papersize.select">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="A4">A4</SelectItem>
                          <SelectItem value="A3">A3</SelectItem>
                          <SelectItem value="Letter">Letter</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs font-semibold text-foreground mb-1.5 block">
                        Color Mode
                      </Label>
                      <Select value={colorMode} onValueChange={setColorMode}>
                        <SelectTrigger data-ocid="job.colormode.select">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Black & White">
                            Black &amp; White
                          </SelectItem>
                          <SelectItem value="Color">Color</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label
                        htmlFor="notes"
                        className="text-xs font-semibold text-foreground mb-1.5 block"
                      >
                        Notes{" "}
                        <span className="text-muted-foreground font-normal">
                          (optional)
                        </span>
                      </Label>
                      <Textarea
                        id="notes"
                        placeholder="Any special instructions..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        rows={3}
                        data-ocid="job.notes.textarea"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 border-t border-border flex justify-end">
                <Button
                  type="submit"
                  disabled={submitJob.isPending || !file || !identity}
                  className="bg-primary text-white hover:bg-primary/90 px-8"
                  data-ocid="job.submit.button"
                >
                  {submitJob.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Printer className="w-4 h-4 mr-2" />
                      Submit Print Job
                    </>
                  )}
                </Button>
              </div>
            </div>
          </form>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-navy py-4">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center text-white/40 text-xs">
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-white/60"
          >
            caffeine.ai
          </a>
        </div>
      </footer>
    </div>
  );
}
