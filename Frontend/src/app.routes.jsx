import { createBrowserRouter, Navigate } from "react-router";

import Login from "./features/auth/pages/Login";
import Register from "./features/auth/pages/Register";
import Protected from "./features/auth/components/Protected";
import Home from "./features/interview/pages/Home";
import InterviewReport from "./features/interview/pages/interview";
export const router = createBrowserRouter([
    {
        path: "/",
        element: <Protected><Home /></Protected>
    },
    {
        path: "/login",
        element: <Login />
    },
    {
        path: "/register",
        element: <Register />
    }, {
        path: "/interview",
        element: <Protected><Home/></Protected>
    }, {
        // FIX: param ka naam `interviewId` hai, kyunki useinterview.js yahi naam padhta hai
        path: "/interview/:interviewId",
        element: <Protected><InterviewReport /></Protected>
    }, {
        // FIX: koi galat URL khule to Home par bhej do
        path: "*",
        element: <Navigate to="/" replace />
    }
]);