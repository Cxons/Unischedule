// src/routes.tsx
import React from "react";
import {
  createBrowserRouter,
  RouterProvider,
  type RouteObject,
} from "react-router-dom";
import authRoutes from "./auth/route";
import regRoutes from "./registration/route";

// Combine module routes
const routes: RouteObject[] = [
  ...authRoutes,
  ...regRoutes,
  { path: "*", element: <div>Not found</div> },
];

// Create router
const router = createBrowserRouter(routes);

// Export router provider component
const AppRouter: React.FC = () => {
  return <RouterProvider router={router} />;
};

export default AppRouter;
