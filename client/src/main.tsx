import { createRoot } from "react-dom/client";
import "./index.css";
import AppRouter from "./routes/AppRouter";
import { AuthProvider } from "./context/AuthContext";
import { Toaster } from "sonner";

createRoot(document.getElementById("root")!).render(
  <AuthProvider>
    <AppRouter />
    <Toaster
      richColors
      position="top-right"
      toastOptions={{
        style: { fontFamily: "Inter, sans-serif" },
      }}
    />
  </AuthProvider>,
);
