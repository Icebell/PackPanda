import { createRoot } from "react-dom/client";
import { Toaster } from "sonner";
import App from "./app/App.tsx";
import "./styles/index.css";

createRoot(document.getElementById("root")!).render(
  <>
    <App />
    <Toaster
      position="bottom-center"
      toastOptions={{
        style: { borderRadius: '16px', fontWeight: 500 },
        duration: 3200,
      }}
    />
  </>
);
