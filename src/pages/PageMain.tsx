import NavbarTop from "../components/NavbarTop";
import NavbarBottom from "../components/NavbarBottom";
import { Outlet } from "react-router";

export default function PageMain() {
  return (
    <>
      <NavbarTop />

      <Outlet />

      <NavbarBottom />
    </>
  );
}
