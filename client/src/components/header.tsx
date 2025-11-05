import { Bell, Bed, ChevronDown } from "lucide-react";
import { authService } from "@/lib/auth";

interface HeaderProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

/**
 * The header component for the application.
 * @param {HeaderProps} props The props for the component.
 * @returns {JSX.Element} The header component.
 */
export default function Header({ activeTab, onTabChange }: HeaderProps) {
  const user = authService.getUser();

  const tabs = [
    { id: "rooms", label: "Номера" },
    { id: "bookings", label: "Бронирования" },
    { id: "statistics", label: "Статистика" },
    { id: "settings", label: "Настройки" }
  ];

  return (
    <header className="bg-white border-b border-slate-200 px-3 lg:px-6 py-3 lg:py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2 lg:space-x-4">
          <div className="flex items-center space-x-1 lg:space-x-2">
            <Bed className="text-primary text-lg lg:text-xl" />
            <h1 className="text-lg lg:text-xl font-semibold text-slate-900">Hostel System</h1>
          </div>
          <nav className="hidden lg:flex space-x-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`pb-1 transition-colors ${
                  activeTab === tab.id
                    ? "text-primary font-medium border-b-2 border-primary"
                    : "text-slate-600 hover:text-primary"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="flex items-center space-x-2 lg:space-x-4">
          <button className="p-1 lg:p-2 text-slate-600 hover:text-primary transition-colors relative">
            <Bell className="w-4 h-4 lg:w-5 lg:h-5" />
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-3 h-3 lg:w-4 lg:h-4 flex items-center justify-center text-[10px] lg:text-xs">
              3
            </span>
          </button>
          <div className="flex items-center space-x-1 lg:space-x-2">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white text-sm font-medium">
              {user?.username?.charAt(0)?.toUpperCase() || "А"}
            </div>
            <span className="text-slate-700 font-medium">
              {user?.username || "Администратор"}
            </span>
            <ChevronDown className="text-slate-400 w-4 h-4" />
          </div>
        </div>
      </div>
    </header>
  );
}
