import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Spinner from "../ui/Spinner";
import { useTranslation } from "../../hooks/useTranslation";

export default function AppLayout() {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-screen">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-on-brand"
      >
        {t("nav.skip")}
      </a>
      <Sidebar />
      <div
        id="main-content"
        tabIndex={-1}
        className="flex flex-1 flex-col overflow-hidden outline-none"
      >
        <Suspense fallback={<Spinner />}>
          <Outlet />
        </Suspense>
      </div>
    </div>
  );
}
