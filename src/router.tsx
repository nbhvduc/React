import { createBrowserRouter } from "react-router";

import App from "./App";
import { Register } from "./Pages/Register/register";
import { Login } from "./Pages/Login/login";
import { ForgotPasswordPage } from "./Pages/ForgotPassword/forgotPassword";
import { NotFound } from "./NotFound";
import { VerifyEmail } from "./Pages/VerifyEmail/verify_email";
import ErrorPage from "./ErrorPage";
import { InputOTP } from "./Pages/ForgotPassword/inputOTP";
import { CreateNewPassword } from "./Pages/ForgotPassword/CreateNewPassword";
import { SalaryDetail } from "./Pages/SalaryDetail/SalaryDetail";
import { AdminSalaryDetail } from "./Pages/AdminSalaryDetail/AdminSalaryDetail";
import { ChangePassword } from "./Pages/ChangePassword/changepassword";
import { AdminUpdateMyProfile } from "./Pages/AdminUpdateMyProfile/AdminUpdateMyProfile";

import { BacsicInfo } from "./Pages/BacsicInfor/BacsicInfo";
import { UpdateMyProfile } from "./Pages/ChangeSeflProfile/changeMyProfile";
import { EmployeeManagement } from "./employeeManagement/employeeManagement";
import { AttendanceManagement } from "./AttendanceManagement/AttendanceManagement";
import { SalaryManagement } from "./salaryManagement/salaryManagement";

import { SalaryList } from "./Pages/SalaryList/SalaryList";
import {
  AdminDashboardPage,
  AdminOnly,
  HomePage,
} from "./HomeAdmin/HomePage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    errorElement: <ErrorPage />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: "/admin",
        element: <AdminDashboardPage />,
      },

      {
        path: "/SalaryList",
        element: <SalaryList />,
      },
      {
        path: "/mySalaryList",
        element: <SalaryList />,
      },
      {
        path: "/admin/salary-list",
        element: (
          <AdminOnly>
            <SalaryList detailPath="/admin/salary-detail" />
          </AdminOnly>
        ),
      },
      {
        path: "/admin/salary-detail/:year/:month",
        element: (
          <AdminOnly>
            <AdminSalaryDetail />
          </AdminOnly>
        ),
      },
      {
        path: "/admin/update-profile",
        element: (
          <AdminOnly>
            <AdminUpdateMyProfile />
          </AdminOnly>
        ),
      },
      {
        path: "/SalaryDetail/:year/:month",
        element: <SalaryDetail />,
      },
      {
        path: "/changepassword",
        element: <ChangePassword />,
      },

      {
        path: "/BacsicInfo",
        element: <BacsicInfo />,
      },
      {
        path: "/UpdateMyProfile",
        element: <UpdateMyProfile />,
      },
      {
        path: "/employeeManagement",
        element: <EmployeeManagement />,
      },
      {
        path: "/attendanceManager",
        element: <AttendanceManagement />
      },
      {
        path: "/salaryManagement",
        element: <SalaryManagement />
      }
    ],
  },
  {
    path: "/register",
    element: <Register />,
  },

  {
    path: "/verify_email",
    element: <VerifyEmail />,
  },
  {
    path: "/forgotPassword",
    element: <ForgotPasswordPage />,
  },
  {
    path: "/inputOTP",
    element: <InputOTP />,
  },
  {
    path: "/CreateNewPassword",
    element: <CreateNewPassword />,
  },
  {
    path: "/login",
    element: <Login />,
  },

  {
    path: "*",
    element: <NotFound />,
  },
]);
