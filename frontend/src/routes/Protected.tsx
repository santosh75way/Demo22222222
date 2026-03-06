import type { RouteObject } from "react-router";
import { authLoader } from "@/services/authLoader";
import AuthLayout from "@/layouts/authLayout";
import AdminLayout from "@/layouts/adminLayout";
import AdminPage from "@/pages/admin";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import { adminLoader } from "@/services/adminLoader";
import SurveyReport from "@/pages/admin/SurveyReport";
import UserDashboard from "@/pages/user/UserDashboard";
import ProfilePage from "@/pages/profile";
import ErrorBoundaryPage from "@/pages/error-boundary";
import { SharedSurveyRedirect } from "@/pages/admin/SharedSurveyRedirect";

const protectedRoutes: RouteObject[] = [
  {
    loader: authLoader,
    element: <AuthLayout />,
    errorElement: <ErrorBoundaryPage />,
    hydrateFallbackElement: <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Loading...</div>,
    children: [
      {
        path: "/dashboard",
        element: <UserDashboard />,
      },
      {
        path: "/profile/user",
        element: <ProfilePage />,
      },
      {
        path: "/survey/shared/:token",
        element: <SharedSurveyRedirect />,
      },
    ],
  },

  {
    loader: adminLoader,
    element: <AdminLayout />,
    errorElement: <ErrorBoundaryPage />,
    hydrateFallbackElement: <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Loading...</div>,
    children: [
      {
        path: "/admin",
        element: <AdminPage />,
      },
      {
        path: "/admin/dashboard",
        element: <AdminDashboard />,
      },
      {
        path: "/admin/reports/surveys-summary",
        element: <SurveyReport />,
      },
    ],
  },
];

export default protectedRoutes;
