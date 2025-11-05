import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/header";
import Sidebar from "@/components/sidebar";
import RoomCard from "@/components/room-card";
import RoomModal from "@/components/room-modal";
import CheckInModal from "@/components/check-in-modal";
import { apiRequest } from "@/lib/queryClient";
import type { Room, InsertRoom } from "@shared/schema";

/**
 * The main dashboard page for the application.
 * It displays a list of rooms and allows the user to manage them.
 * @returns {JSX.Element} The dashboard page.
 */
export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("rooms");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCheckInModalOpen, setIsCheckInModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [checkInRoom, setCheckInRoom] = useState<Room | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({ roomType: "", status: "" });
  const [showCheckoutToday, setShowCheckoutToday] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const roomsPerPage = 8;

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: rooms = [], isLoading } = useQuery<Room[]>({
    queryKey: ["/api/rooms"],
  });

  const createRoomMutation = useMutation({
    mutationFn: async (room: InsertRoom) => {
      const response = await apiRequest("POST", "/api/rooms", room);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rooms"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Успешно",
        description: "Номер был успешно создан",
      });
    },
    onError: (error) => {
      toast({
        title: "Ошибка",
        description: error.message || "Не удалось создать номер",
        variant: "destructive",
      });
    },
  });

  const updateRoomMutation = useMutation({
    mutationFn: async ({ id, room }: { id: number; room: InsertRoom }) => {
      const response = await apiRequest("PUT", `/api/rooms/${id}`, room);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rooms"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Успешно",
        description: "Номер был успешно обновлен",
      });
    },
    onError: (error) => {
      toast({
        title: "Ошибка",
        description: error.message || "Не удалось обновить номер",
        variant: "destructive",
      });
    },
  });

  const deleteRoomMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/rooms/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rooms"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Успешно",
        description: "Номер был успешно удален",
      });
    },
    onError: (error) => {
      toast({
        title: "Ошибка",
        description: error.message || "Не удалось удалить номер",
        variant: "destructive",
      });
    },
  });

  const isCheckoutToday = (room: Room) => {
    if (!room.check_in_date || !room.days_booked || room.beds_taken === 0) return false;
    const checkInDate = new Date(room.check_in_date);
    const checkOutDate = new Date(checkInDate.getTime() + room.days_booked * 24 * 60 * 60 * 1000);
    const today = new Date();
    return checkOutDate.toDateString() === today.toDateString();
  };

  const filteredRooms = useMemo(() => {
    return rooms.filter((room) => {
      const matchesSearch = room.number
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const matchesRoomType = !filters.roomType || room.room_type === filters.roomType;
      const matchesStatus = !filters.status || (() => {
        switch (filters.status) {
          case "free":
            return room.beds_taken === 0;
          case "occupied":
            return room.beds_taken > 0;
          case "partial":
            return room.beds_taken > 0 && room.beds_taken < room.beds_total;
          default:
            return true;
        }
      })();
      
      const matchesCheckoutToday = !showCheckoutToday || isCheckoutToday(room);

      return matchesSearch && matchesRoomType && matchesStatus && matchesCheckoutToday;
    });
  }, [rooms, searchTerm, filters, showCheckoutToday]);

  const totalPages = Math.ceil(filteredRooms.length / roomsPerPage);
  const startIndex = (currentPage - 1) * roomsPerPage;
  const paginatedRooms = filteredRooms.slice(startIndex, startIndex + roomsPerPage);

  const handleAddRoom = () => {
    setEditingRoom(null);
    setIsModalOpen(true);
  };

  const handleEditRoom = (room: Room) => {
    setEditingRoom(room);
    setIsModalOpen(true);
  };

  const handleCheckInRoom = (room: Room) => {
    setCheckInRoom(room);
    setIsCheckInModalOpen(true);
  };

  const handleDeleteRoom = (roomId: number) => {
    if (window.confirm("Вы уверены, что хотите удалить этот номер?")) {
      deleteRoomMutation.mutate(roomId);
    }
  };

  const handleSubmitRoom = (roomData: InsertRoom) => {
    if (editingRoom) {
      updateRoomMutation.mutate({ id: editingRoom.id, room: roomData });
    } else {
      createRoomMutation.mutate(roomData);
    }
  };

  const handleCheckoutToday = () => {
    setShowCheckoutToday(!showCheckoutToday);
    setFilters({ roomType: "", status: "" }); // Clear other filters
    setSearchTerm(""); // Clear search
  };

  const handleCheckInSubmit = (checkInData: any) => {
    if (checkInRoom) {
      const updateData = {
        ...checkInRoom,
        beds_taken: checkInData.beds_taken,
        check_in_date: checkInData.check_in_date,
        check_in_time: checkInData.check_in_time || new Date().toTimeString().slice(0, 5),
        days_booked: checkInData.days_booked,
        is_paid: checkInData.is_paid,
      };
      updateRoomMutation.mutate({ id: checkInRoom.id, room: updateData });
    }
  };

  if (activeTab !== "rooms") {
    return (
      <div className="min-h-screen bg-slate-50">
        <Header activeTab={activeTab} onTabChange={setActiveTab} />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              {activeTab === "bookings" && "Бронирования"}
              {activeTab === "statistics" && "Статистика"}
              {activeTab === "settings" && "Настройки"}
            </h2>
            <p className="text-slate-600">Этот раздел пока в разработке</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header activeTab={activeTab} onTabChange={setActiveTab} />
      <div className="flex flex-col lg:flex-row">
        <Sidebar 
          onAddRoom={handleAddRoom} 
          onFilterChange={setFilters}
          onCheckoutToday={handleCheckoutToday}
        />
        <main className="flex-1 p-3 lg:p-6">
          <div className="space-y-4 lg:space-y-6">
            {/* Header with Search and Actions */}
            <div className="flex flex-col space-y-3 lg:flex-row lg:items-center lg:justify-between lg:space-y-0">
              <div>
                <h2 className="text-xl lg:text-2xl font-bold text-slate-900">
                  {showCheckoutToday ? "Выселения сегодня" : "Управление номерами"}
                </h2>
                <p className="text-slate-600 mt-1 text-sm lg:text-base">
                  {showCheckoutToday 
                    ? "Комнаты с выселением сегодня" 
                    : "Просмотр и управление всеми номерами хостела"
                  }
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                  <Input
                    type="text"
                    placeholder="Поиск по номеру..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 w-full sm:w-auto"
                  />
                </div>
                {showCheckoutToday ? (
                  <Button 
                    onClick={() => setShowCheckoutToday(false)} 
                    variant="outline"
                    className="w-full sm:w-auto"
                  >
                    Показать все номера
                  </Button>
                ) : (
                  <Button onClick={handleAddRoom} className="bg-primary hover:bg-blue-600 w-full sm:w-auto">
                    <Plus className="w-4 h-4 mr-2" />
                    Добавить номер
                  </Button>
                )}
              </div>
            </div>

            {/* Room Cards Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 lg:gap-6">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="bg-white rounded-xl p-4 lg:p-6 animate-pulse">
                    <div className="h-4 bg-slate-200 rounded mb-2"></div>
                    <div className="h-3 bg-slate-200 rounded mb-4"></div>
                    <div className="space-y-2">
                      <div className="h-3 bg-slate-200 rounded"></div>
                      <div className="h-2 bg-slate-200 rounded"></div>
                      <div className="h-3 bg-slate-200 rounded"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : paginatedRooms.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 lg:gap-6">
                {paginatedRooms.map((room) => (
                  <RoomCard
                    key={room.id}
                    room={room}
                    onEdit={handleEditRoom}
                    onDelete={handleDeleteRoom}
                    onCheckIn={handleCheckInRoom}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-slate-500 text-lg">
                  {searchTerm || filters.roomType || filters.status
                    ? "Номера не найдены"
                    : "Нет добавленных номеров"}
                </div>
                <p className="text-slate-400 mt-2">
                  {searchTerm || filters.roomType || filters.status
                    ? "Попробуйте изменить критерии поиска"
                    : "Добавьте первый номер для начала работы"}
                </p>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-6">
                <div className="text-sm text-slate-600">
                  Показано{" "}
                  <span className="font-medium">
                    {startIndex + 1}-{Math.min(startIndex + roomsPerPage, filteredRooms.length)}
                  </span>{" "}
                  из <span className="font-medium">{filteredRooms.length}</span> номеров
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  {[...Array(totalPages)].map((_, i) => (
                    <Button
                      key={i}
                      variant={currentPage === i + 1 ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setCurrentPage(i + 1)}
                      className={currentPage === i + 1 ? "bg-primary text-white" : ""}
                    >
                      {i + 1}
                    </Button>
                  ))}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      <RoomModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmitRoom}
        editingRoom={editingRoom}
      />

      <CheckInModal
        isOpen={isCheckInModalOpen}
        onClose={() => setIsCheckInModalOpen(false)}
        onSubmit={handleCheckInSubmit}
        room={checkInRoom}
      />
    </div>
  );
}
