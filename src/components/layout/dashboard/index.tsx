import { Outlet } from "react-router-dom";
import Footer from "./footer";
import Header from "./header";
import Sidebar from "./sidebar";
import React from "react";
import { cn } from "@/lib/utils";

const DashboardLayout: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = React.useState<boolean>(false);

  return (
    <div className="flex min-h-screen">
      <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
      <main
        className={cn(
          "flex flex-1 flex-col transition-all duration-600 ease-in-out",
          isCollapsed ? "ml:0 sm:ml-16" : "ml-0 sm:ml-64"
        )}
      >
        <Header />
        <section className="flex-1 p-4 md:p-6">
          <Outlet />
        </section>
        <Footer />
      </main>
    </div>
  );
};

export default DashboardLayout;
