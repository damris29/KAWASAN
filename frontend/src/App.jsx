import { lazy, Suspense } from "react";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { EmptyState, linkClass } from "./components/Dashboard";
import DashboardLayout from "./layout/DashboardLayout";

const Overview = lazy(() => import("./pages/Overview"));
const DistrictIntelligence = lazy(() => import("./pages/DistrictIntelligence"));
const CompareDistricts = lazy(() => import("./pages/CompareDistricts"));
const DevelopmentGaps = lazy(() => import("./pages/DevelopmentGaps"));

function WorkspacePage({ children }) {
  return (
    <Suspense fallback={<EmptyState>Loading workspace…</EmptyState>}>
      {children}
    </Suspense>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<WorkspacePage><Overview /></WorkspacePage>} />
          <Route path="/districts" element={<WorkspacePage><DistrictIntelligence /></WorkspacePage>} />
          <Route path="/compare" element={<WorkspacePage><CompareDistricts /></WorkspacePage>} />
          <Route path="/gaps" element={<WorkspacePage><DevelopmentGaps /></WorkspacePage>} />
          <Route
            path="*"
            element={
              <EmptyState>
                Page unavailable.{" "}
                <Link to="/" className={linkClass}>Open National Overview</Link>
              </EmptyState>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
