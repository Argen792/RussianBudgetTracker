import { Plus, Calendar, AlertTriangle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

interface SidebarProps {
  onAddRoom: () => void;
  onFilterChange: (filters: { roomType: string; status: string }) => void;
  onCheckoutToday?: () => void;
}

/**
 * The sidebar component for the application.
 * @param {SidebarProps} props The props for the component.
 * @returns {JSX.Element} The sidebar component.
 */
export default function Sidebar({
  onAddRoom,
  onFilterChange,
  onCheckoutToday,
}: SidebarProps) {
  const { data: stats } = useQuery({
    queryKey: ["/api/stats"],
  });

  const handleFilterChange = (field: string, value: string) => {
    onFilterChange({
      roomType: field === "roomType" ? value : "",
      status: field === "status" ? value : "",
    });
  };

  return (
    <aside className="w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 lg:min-h-screen p-3 lg:p-4">
      <div className="space-y-4 lg:space-y-6">
        {/* Quick Stats */}
        <div className="space-y-3">
          <h3 className="text-xs lg:text-sm font-medium text-slate-900 uppercase tracking-wide">
            Быстрая статистика
          </h3>
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-2 lg:space-y-2">
            <div className="flex justify-between items-center p-2 rounded-lg bg-slate-50">
              <span className="text-xs lg:text-sm text-slate-600">Всего номеров</span>
              <span className="font-semibold text-slate-900">
                {stats?.totalRooms || 0}
              </span>
            </div>
            <div className="flex justify-between items-center p-2 rounded-lg bg-green-50">
              <span className="text-xs lg:text-sm text-slate-600">Свободных</span>
              <span className="font-semibold text-green-600">
                {stats?.freeRooms || 0}
              </span>
            </div>
            <div className="flex justify-between items-center p-2 rounded-lg bg-orange-50">
              <span className="text-xs lg:text-sm text-slate-600">Занятых</span>
              <span className="font-semibold text-orange-600">
                {stats?.occupiedRooms || 0}
              </span>
            </div>
            <div className="flex justify-between items-center p-2 rounded-lg bg-blue-50">
              <span className="text-xs lg:text-sm text-slate-600">Загруженность</span>
              <span className="font-semibold text-blue-600">
                {stats?.occupancyRate || 0}%
              </span>
            </div>
            <div className="flex justify-between items-center p-2 rounded-lg bg-purple-50 col-span-2 lg:col-span-1">
              <span className="text-xs lg:text-sm text-slate-600">Свободных мест</span>
              <span className="font-semibold text-purple-600">
                {stats?.totalAvailableBeds || 0}
              </span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-slate-900 uppercase tracking-wide">
            Быстрые действия
          </h3>
          <div className="space-y-2">
            <button
              onClick={onAddRoom}
              className="w-full flex items-center space-x-2 p-2 text-left rounded-lg hover:bg-slate-50 transition-colors"
            >
              <Plus className="w-4 h-4 text-green-600" />
              <span className="text-sm text-slate-700">Добавить номер</span>
            </button>
            <button 
              onClick={onCheckoutToday}
              className="w-full flex items-center space-x-2 p-2 text-left rounded-lg hover:bg-slate-50 transition-colors"
            >
              <Calendar className="w-4 h-4 text-blue-600" />
              <span className="text-sm text-slate-700">Выселения сегодня</span>
            </button>
            <button className="w-full flex items-center space-x-2 p-2 text-left rounded-lg hover:bg-slate-50 transition-colors">
              <AlertTriangle className="w-4 h-4 text-orange-600" />
              <span className="text-sm text-slate-700">Неоплаченные</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-slate-900 uppercase tracking-wide">
            Фильтры
          </h3>
          <div className="space-y-2">
            <select
              onChange={(e) => handleFilterChange("roomType", e.target.value)}
              className="w-full p-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="">Все типы номеров</option>
              <option value="Люкс">Люкс</option>
              <option value="Простая">Простая</option>
            </select>
            <select
              onChange={(e) => handleFilterChange("status", e.target.value)}
              className="w-full p-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="">Все статусы</option>
              <option value="free">Свободные</option>
              <option value="occupied">Занятые</option>
              <option value="partial">Частично занятые</option>
            </select>
          </div>
        </div>
      </div>
    </aside>
  );
}
