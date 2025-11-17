// src/auth/routes.ts
import { type RouteObject } from "react-router-dom";
import AdminLayout from "./layout/admin/layout";
import CreateUniversityPage from "./pages/admin/createUniversity";
import ApprovalsPage from "@/auth/pages/approvals/deanWaitingListPage";
import { DeanConfirmationDetail } from "@/auth/components/deanConfirmationDetail";
import DeanLayout from "./layout/dean/deanlayout";
import CreateFacultyPage from "./pages/dean/createFaculty";
import ApprovingHodsPage from "@/auth/pages/approvals/hodWaitingListPage";
import { HodConfirmationDetail } from "@/auth/components/hodConfirmationDetail";
import HodLayout from "./layout/hod/hodlayout";
import CreateDepartmentPage from "./pages/hod/createDepartment";
import ApprovingLecturersPage from "@/auth/pages/approvals/lecturerWaitingListPage";
import { LecturerConfirmationDetail } from "@/auth/components/lecturerConfirmationDetail";
import CreateCoursePage from "./pages/hod/createCourse";
import HodVenuePage from "./pages/hod/CreateVenue";
import DeanVenuePage from "./pages/dean/createVenue";
import CourseVenuesPage from "./pages/hod/courseVenues";
import LecturerLayout from "./layout/lecturer/lecturerLayout";
import LecturerUnavailabilityPage from "./pages/lecturer/lecturerUnavailability";
import CohortCoursesPage from "./pages/hod/cohortCourses";
import CreateTimetablePage from "./pages/admin/createTimetable";
import ViewTimetablesPage from "./pages/shared/viewTimetable";
import StudentLayout from "./layout/student/studentlayout";

const regRoutes: RouteObject[] = [
  {
    path: "/admin",
    element: <AdminLayout />,
    children: [
      {
        path: "create/university",
        element: <CreateUniversityPage />,
      },
      {
        path: "create/timetable",
        element: <CreateTimetablePage />,
      },
      {
        path: "view-timetables",
        element: <ViewTimetablesPage />,
      },
      {
        path: "waitinglist",
        children: [
          {
            path: "dean",
            element: <ApprovalsPage />,
          },
          {
            path: "dean/:waitId",
            element: <DeanConfirmationDetail />,
          },
        ],
      },
    ],
  },
  {
    path: "/dean",
    element: <DeanLayout />,
    children: [
      {
        path: "create/faculty",
        element: <CreateFacultyPage />,
      },
      {
        path: "view-timetables",
        element: <ViewTimetablesPage />,
      },
      {
        path: "waitinglist",
        children: [
          {
            path: "hod",
            element: <ApprovingHodsPage />,
          },
          {
            path: "hod/:waitId",
            element: <HodConfirmationDetail />,
          },
        ],
      },
      {
        path: "create/venue",
        element: <DeanVenuePage />,
      },
    ],
  },
  {
    path: "/hod",
    element: <HodLayout />,
    children: [
      {
        path: "create/department",
        element: <CreateDepartmentPage />,
      },
      {
        path: "view-timetables",
        element: <ViewTimetablesPage />,
      },
      {
        path: "waitinglist",
        children: [
          {
            path: "lecturer",
            element: <ApprovingLecturersPage />,
          },
          {
            path: "lecturer/:waitId",
            element: <LecturerConfirmationDetail />,
          },
        ],
      },
      {
        path: "create/course",
        element: <CreateCoursePage />,
      },
      {
        path: "create/venue",
        element: <HodVenuePage />,
      },
      {
        path: "set/coursevenues",
        element: <CourseVenuesPage />,
      },
      {
        path: "set/cohortcourses",
        element: <CohortCoursesPage />,
      },
    ],
  },
  {
    path: "/lecturer",
    element: <LecturerLayout />,
    children: [
      {
        path: "unavailability",
        element: <LecturerUnavailabilityPage />,
      },
      {
        path: "view-timetables",
        element: <ViewTimetablesPage />,
      },
    ],
  },
  {
    path: "/student",
    element: <StudentLayout />,
    children: [],
  },
];

export default regRoutes;
