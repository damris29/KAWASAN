import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  MapPinned,
  GitCompareArrows,
  ChartNoAxesCombined,
  ChevronRight,
} from "lucide-react";

const navigation = [
  { name: "National Overview", path: "/", icon: LayoutDashboard },
  { name: "District Intelligence", path: "/districts", icon: MapPinned },
  { name: "Compare Districts", path: "/compare", icon: GitCompareArrows },
  { name: "Development Gaps", path: "/gaps", icon: ChartNoAxesCombined },
];

function Sidebar() {
  return (
    <aside className="relative z-30 flex w-full shrink-0 flex-col bg-[#102a38] text-white lg:sticky lg:top-0 lg:h-screen lg:w-[268px]">
      <div className="flex flex-col items-center border-b border-white/10 px-5 py-4 lg:px-7 lg:py-5">
        <img
          src="/kawasan-logo.svg"
          alt="KAWASAN"
          className="w-32 lg:w-40 h-auto object-contain"
        />
        <p className="mt-3 text-center text-[10px] font-medium uppercase tracking-[0.18em] text-slate-400">
          Malaysia’s district data
        </p>
      </div>

      <nav className="flex gap-2 overflow-x-auto px-3 py-3 lg:flex-1 lg:flex-col lg:gap-2 lg:overflow-visible lg:px-4 lg:py-7">
        {navigation.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `group flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 lg:px-4 lg:py-3 ${isActive
                  ? "bg-teal-400 text-[#102a38] shadow-lg shadow-teal-950/20"
                  : "text-slate-300 hover:bg-white/[0.07] hover:text-white"
                }`
              }
            >
              <Icon size={18} strokeWidth={2} />
              <span className="whitespace-nowrap">{item.name}</span>
              <ChevronRight
                size={15}
                className="ml-auto hidden opacity-50 transition group-hover:translate-x-0.5 lg:block"
              />
            </NavLink>
          );
        })}
      </nav>

      <div className="hidden border-t border-white/10 p-6 lg:block">
        <p className="text-[10px] font-medium tracking-wide text-slate-500">
          Developed by Max Deploystappen
        </p>
      </div>
    </aside>
  );
}

export default Sidebar;
