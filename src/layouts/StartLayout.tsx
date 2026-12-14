import { Outlet } from "react-router";

/** Full-screen pages: start, loading, shutdown */
export default function StartLayout() {
  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center gap-8 bg-stone-100">
      <Outlet />
    </div>
  );
}
