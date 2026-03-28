import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  CheckCheck,
  Clock,
  Download,
  Eraser,
  Home,
  LayoutDashboard,
  ListFilter,
  Loader2,
  LogOut,
  Printer,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Job } from "../backend";
import { JobStatus } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAllJobs,
  useDeleteJob,
  useDeleteOldJobs,
  useIsAdmin,
  useMarkPrinted,
} from "../hooks/useQueries";

interface Props {
  onNavigateHome: () => void;
}

function formatDate(timestamp: bigint) {
  return new Date(Number(timestamp / 1_000_000n)).toLocaleString();
}

function StatusBadge({ status }: { status: JobStatus }) {
  if (status === JobStatus.pending) {
    return (
      <span className="badge-pending inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium">
        <Clock className="w-3 h-3" />
        Pending
      </span>
    );
  }
  return (
    <span className="badge-printed inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium">
      <CheckCheck className="w-3 h-3" />
      Printed
    </span>
  );
}

type FilterTab = "all" | "pending" | "printed";

export default function AdminPage({ onNavigateHome }: Props) {
  const { clear } = useInternetIdentity();
  const { data: isAdmin, isLoading: checkingAdmin } = useIsAdmin();
  const { data: jobs = [], isLoading: loadingJobs } = useAllJobs();
  const markPrinted = useMarkPrinted();
  const deleteJob = useDeleteJob();
  const deleteOldJobs = useDeleteOldJobs();
  const [filter, setFilter] = useState<FilterTab>("all");

  const handleMarkPrinted = async (job: Job) => {
    try {
      await markPrinted.mutateAsync(job.jobId);
      toast.success(`Job #${job.jobId} marked as printed.`);
    } catch {
      toast.error("Failed to update job.");
    }
  };

  const handleDelete = async (job: Job) => {
    try {
      await deleteJob.mutateAsync(job.jobId);
      toast.success(`Job #${job.jobId} deleted.`);
    } catch {
      toast.error("Failed to delete job.");
    }
  };

  const handleCleanup = async () => {
    try {
      await deleteOldJobs.mutateAsync();
      toast.success("Old jobs (>24h) cleaned up.");
    } catch {
      toast.error("Cleanup failed.");
    }
  };

  const handleLogout = () => {
    clear();
    onNavigateHome();
  };

  const filteredJobs = jobs.filter((j) => {
    if (filter === "pending") return j.status === JobStatus.pending;
    if (filter === "printed") return j.status === JobStatus.printed;
    return true;
  });

  const pendingCount = jobs.filter(
    (j) => j.status === JobStatus.pending,
  ).length;
  const printedCount = jobs.filter(
    (j) => j.status === JobStatus.printed,
  ).length;

  if (checkingAdmin) {
    return (
      <div
        className="min-h-screen bg-background flex items-center justify-center"
        data-ocid="admin.loading_state"
      >
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center p-8" data-ocid="admin.error_state">
          <p className="text-lg font-semibold text-foreground mb-2">
            Access Denied
          </p>
          <p className="text-muted-foreground mb-4">
            You don't have admin privileges.
          </p>
          <Button onClick={onNavigateHome} data-ocid="admin.go_home.button">
            <Home className="w-4 h-4 mr-2" />
            Go Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header
        className="bg-navy border-b"
        style={{ borderColor: "oklch(0.28 0.05 243)" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
              <Printer className="w-4 h-4 text-white" />
            </div>
            <span className="text-white font-bold text-lg tracking-tight">
              Ishu Print Portal
            </span>
            <span className="text-white/30 text-sm hidden sm:block">
              / Admin
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={onNavigateHome}
              className="text-white/70 hover:text-white hover:bg-white/10"
              data-ocid="admin.home.link"
            >
              <Home className="w-4 h-4 mr-2" />
              Home
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-white/70 hover:text-white hover:bg-white/10"
              data-ocid="admin.logout.button"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-8">
        {/* Page title */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <LayoutDashboard className="w-6 h-6 text-primary" />
              Admin Dashboard
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Manage all print jobs
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCleanup}
            disabled={deleteOldJobs.isPending}
            data-ocid="admin.cleanup.button"
          >
            {deleteOldJobs.isPending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Eraser className="w-4 h-4 mr-2" />
            )}
            Clean Up Old Jobs (24h)
          </Button>
        </div>

        {/* KPI cards */}
        <div
          className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8"
          data-ocid="admin.kpi.section"
        >
          <div className="bg-card rounded-xl shadow-card p-5 border border-border">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
              Total Jobs
            </p>
            <p className="text-3xl font-bold text-foreground">{jobs.length}</p>
          </div>
          <div className="bg-card rounded-xl shadow-card p-5 border border-border">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
              Pending
            </p>
            <p
              className="text-3xl font-bold"
              style={{ color: "oklch(0.55 0.14 62)" }}
            >
              {pendingCount}
            </p>
          </div>
          <div className="bg-card rounded-xl shadow-card p-5 border border-border col-span-2 sm:col-span-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
              Printed
            </p>
            <p
              className="text-3xl font-bold"
              style={{ color: "oklch(0.45 0.13 145)" }}
            >
              {printedCount}
            </p>
          </div>
        </div>

        {/* Filter tabs */}
        <div
          className="flex items-center gap-1 mb-4"
          data-ocid="admin.filter.tab"
        >
          <ListFilter className="w-4 h-4 text-muted-foreground mr-2" />
          {(["all", "pending", "printed"] as FilterTab[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors capitalize ${
                filter === tab
                  ? "bg-primary text-white"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
              data-ocid={`admin.filter.${tab}.tab`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Jobs table */}
        <div
          className="bg-card rounded-xl shadow-card border border-border overflow-hidden"
          data-ocid="admin.jobs.table"
        >
          {loadingJobs ? (
            <div
              className="flex items-center justify-center p-12"
              data-ocid="admin.jobs.loading_state"
            >
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : filteredJobs.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center p-12 text-center"
              data-ocid="admin.jobs.empty_state"
            >
              <Printer className="w-10 h-10 text-muted-foreground mb-3" />
              <p className="text-muted-foreground">No jobs found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="text-xs font-semibold">#</TableHead>
                    <TableHead className="text-xs font-semibold">
                      File
                    </TableHead>
                    <TableHead className="text-xs font-semibold">
                      Copies
                    </TableHead>
                    <TableHead className="text-xs font-semibold">
                      Size
                    </TableHead>
                    <TableHead className="text-xs font-semibold">
                      Color
                    </TableHead>
                    <TableHead className="text-xs font-semibold">
                      Date
                    </TableHead>
                    <TableHead className="text-xs font-semibold">
                      Status
                    </TableHead>
                    <TableHead className="text-xs font-semibold text-right">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredJobs.map((job, idx) => (
                    <TableRow
                      key={job.jobId.toString()}
                      data-ocid={`admin.job.item.${idx + 1}`}
                    >
                      <TableCell className="text-xs text-muted-foreground font-mono">
                        {job.jobId.toString()}
                      </TableCell>
                      <TableCell className="max-w-[160px]">
                        <p
                          className="truncate text-sm font-medium text-foreground"
                          title={job.filename}
                        >
                          {job.filename}
                        </p>
                        {job.notes && (
                          <p
                            className="truncate text-xs text-muted-foreground"
                            title={job.notes}
                          >
                            {job.notes}
                          </p>
                        )}
                      </TableCell>
                      <TableCell className="text-sm">
                        {job.copies.toString()}
                      </TableCell>
                      <TableCell className="text-sm">{job.paperSize}</TableCell>
                      <TableCell className="text-sm">{job.colorMode}</TableCell>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatDate(job.timestamp)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={job.status} />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          <a
                            href={job.blob.getDirectURL()}
                            target="_blank"
                            rel="noopener noreferrer"
                            download={job.filename}
                          >
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              title="Download"
                              data-ocid={`admin.job.download.button.${idx + 1}`}
                            >
                              <Download className="w-4 h-4" />
                            </Button>
                          </a>
                          {job.status === JobStatus.pending && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                              title="Mark Printed"
                              disabled={markPrinted.isPending}
                              onClick={() => handleMarkPrinted(job)}
                              data-ocid={`admin.job.print.button.${idx + 1}`}
                            >
                              <CheckCheck className="w-4 h-4" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                            title="Delete"
                            disabled={deleteJob.isPending}
                            onClick={() => handleDelete(job)}
                            data-ocid={`admin.job.delete.button.${idx + 1}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-navy py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center text-white/40 text-xs">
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
