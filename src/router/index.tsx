import DashboardLayout from "@/components/layout/dashboard";
import MainLayout from "@/components/layout/main";

import NotFound from "@/pages/not-found";
import React from "react";
import { createBrowserRouter } from "react-router-dom";

const HomeScreen = React.lazy(() => import("@/pages/home-screen"));
const DashboardScreen = React.lazy(() => import("@/pages/dashboard-screen"));
const CalendarScreen = React.lazy(() => import("@/pages/calendar-screen"));
const TasksScreen = React.lazy(() => import("@/pages/task-screen"));

const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [{ index: true, element: <HomeScreen /> }],
  },
  {
    path: "/dashboard",
    element: <DashboardLayout />,
    children: [
      {
        index: true,
        element: <DashboardScreen />,
      },
      {
        path: "calendar",
        element: <CalendarScreen />,
      },
      {
        path: "tasks",
        element: <TasksScreen />,
      },
    ],
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);

export default router;
