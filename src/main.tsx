import { createRoot } from "react-dom/client";
import { Toaster } from "sonner";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { ThemeProvider } from "next-themes";
import App from "./app/App.tsx";
import "./app/i18n";
import "./styles/index.css";

createRoot(document.getElementById("root")!).render(
  <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
    <DndProvider backend={HTML5Backend}>
      <App />
      <Toaster
        position="bottom-center"
        toastOptions={{
          style: { borderRadius: '16px', fontWeight: 500 },
          duration: 5500,
        }}
      />
    </DndProvider>
  </ThemeProvider>
);
