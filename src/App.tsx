import { RouterProvider } from "react-router-dom";
import "./App.css";
import router from "./router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect } from "react";
import { seedService } from "@/lib/seed/seed-service";

function App() {
  const queryClient = new QueryClient();

  useEffect(() => {
    const initializeSeedData = async (): Promise<void> => {
      try {
        const wasSeeded = await seedService.initializeSeedData();
        if (wasSeeded) {
          console.log('✅ Seed data initialized successfully');
        } else {
          console.log('ℹ️ Tasks already exist, skipping seed');
        }
      } catch (error: unknown) {
        if (error instanceof Error) {
          console.error('❌ Failed to initialize seed data:', error.message);
        } else {
          console.error('❌ Failed to initialize seed data: Unknown error');
        }
      }
    };

    initializeSeedData();
  }, []);

  return (
    <div className="bg-[#1a1a2e] text-white">
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </div>
  );
}

export default App;
