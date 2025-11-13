// src/auth/routes.ts
import { type RouteObject } from "react-router-dom";
import SignupPage from "./pages/signup";
import LoginPage from "./pages/login";
import OTPPage from "./pages/otp";
import LecturerConfirmationPage from "./pages/roleConfirmation/lecturer";
import HodConfirmationPage from "./pages/roleConfirmation/hod";
import DeanConfirmationPage from "./pages/roleConfirmation/dean";
const authRoutes: RouteObject[] = [
  {
    path: "/auth",
    children: [
      {
        path: "register",
        element: <SignupPage />,
      },
      {
        path: "login",
        element: <LoginPage />,
      },
      {
        path: "otp",
        element: <OTPPage />,
      },
    ],
  },
  {
    path: "/reg",
    children: [
      {
        path: "requestconfirmation",
        children: [
          {
            path: "lecturer",
            element: <LecturerConfirmationPage />,
          },
          {
            path: "hod",
            element: <HodConfirmationPage />,
          },
          {
            path: "dean",
            element: <DeanConfirmationPage />,
          },
        ],
      },
    ],
  },
];

export default authRoutes;
