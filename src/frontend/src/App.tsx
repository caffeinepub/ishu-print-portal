import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import AdminPage from "./pages/AdminPage";
import CustomerPage from "./pages/CustomerPage";

export default function App() {
  const [page, setPage] = useState<"home" | "admin">(
    window.location.hash === "#admin" ? "admin" : "home",
  );

  const navigate = (p: "home" | "admin") => {
    window.location.hash = p === "admin" ? "admin" : "";
    setPage(p);
  };

  return (
    <>
      {page === "home" ? (
        <CustomerPage onNavigateAdmin={() => navigate("admin")} />
      ) : (
        <AdminPage onNavigateHome={() => navigate("home")} />
      )}
      <Toaster richColors position="top-right" />
    </>
  );
}
