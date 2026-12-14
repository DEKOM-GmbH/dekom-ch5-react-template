import { Outlet } from "react-router";
import NavbarBottom from "../components/NavbarBottom";
import NavbarTop from "../components/NavbarTop";

export default function PageMain() {
  return (
    <>
      <NavbarTop />
      <Outlet />
      <NavbarBottom />
    </>
  );
}
