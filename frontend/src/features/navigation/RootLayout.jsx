import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";

export default function RootLayout() {
  const location = useLocation();
  const isAuthPage = location.pathname === "/login" || location.pathname === "/register";

  return (
    <>
      {!isAuthPage && <Navbar />}
      <Outlet />
    </>
  );
}
