import { Edit2, Trash2, UserPlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Room } from "@shared/schema";

interface RoomCardProps {
  room: Room;
  onEdit: (room: Room) => void;
  onDelete: (roomId: number) => void;
  onCheckIn: (room: Room) => void;
}

/**
 * A card component that displays information about a room.
 * @param {RoomCardProps} props The props for the component.
 * @returns {JSX.Element} The room card component.
 */
export default function RoomCard({
  room,
  onEdit,
  onDelete,
  onCheckIn,
}: RoomCardProps) {
  const getStatusInfo = () => {
    if (room.beds_taken === 0) {
      return { label: "Свободен", color: "bg-green-500" };
    } else if (room.beds_taken === room.beds_total) {
      return { label: "Полностью занят", color: "bg-red-500" };
    } else {
      return { label: "Частично занят", color: "bg-orange-500" };
    }
  };

  const getPaymentStatus = () => {
    if (room.beds_taken === 0) return "—";
    return room.is_paid ? "Оплачено" : "Ожидает оплаты";
  };

  const getPaymentStatusColor = () => {
    if (room.beds_taken === 0) return "text-slate-500";
    return room.is_paid ? "text-green-600" : "text-orange-600";
  };

  const getOccupancyPercentage = () => {
    return Math.round((room.beds_taken / room.beds_total) * 100);
  };

  const getOccupancyBarColor = () => {
    const percentage = getOccupancyPercentage();
    if (percentage === 0) return "bg-green-500";
    if (percentage === 100) return "bg-red-500";
    return "bg-orange-500";
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("ru-RU");
  };

  const getCheckOutDate = () => {
    if (!room.check_in_date || !room.days_booked) return "";
    const checkIn = new Date(room.check_in_date);
    const checkOut = new Date(checkIn.getTime() + room.days_booked * 24 * 60 * 60 * 1000);
    return checkOut.toLocaleDateString("ru-RU");
  };

  const getCheckOutTime = () => {
    return room.check_in_time || "";
  };

  const statusInfo = getStatusInfo();

  const getRoomTypeStyles = () => {
    if (room.room_type === "Люкс") {
      return "bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200";
    } else {
      return "bg-gradient-to-br from-blue-50 to-slate-50 border-blue-200";
    }
  };

  const isRoomFree = room.beds_taken === 0;

  return (
    <Card className={`hover:shadow-lg transition-shadow ${getRoomTypeStyles()}`}>
      <CardContent className="p-4 lg:p-6">
        <div className="flex items-start justify-between mb-3 lg:mb-4">
          <div>
            <h3 className="text-lg lg:text-xl font-bold text-slate-900">{room.number}</h3>
            <p className="text-slate-600 text-xs lg:text-sm">{room.room_type}</p>
          </div>
          <Badge className={`${statusInfo.color} text-white text-xs`}>
            {statusInfo.label}
          </Badge>
        </div>

        <div className="space-y-2 lg:space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs lg:text-sm text-slate-600">Кровати:</span>
            <span className="font-medium text-sm lg:text-base">
              {room.beds_taken} / {room.beds_total}
            </span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full ${getOccupancyBarColor()}`}
              style={{ width: `${getOccupancyPercentage()}%` }}
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs lg:text-sm text-slate-600">Статус оплаты:</span>
            <span className={`font-medium text-xs lg:text-sm ${getPaymentStatusColor()}`}>
              {getPaymentStatus()}
            </span>
          </div>
          {room.check_in_date && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-xs lg:text-sm text-slate-600">Заезд:</span>
                <span className="text-xs lg:text-sm">{formatDate(room.check_in_date)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs lg:text-sm text-slate-600">Выезд:</span>
                <span className="text-xs lg:text-sm">{getCheckOutDate()} {getCheckOutTime()}</span>
              </div>
            </>
          )}
        </div>

        <div className="mt-3 lg:mt-4 flex space-x-2">
          {isRoomFree ? (
            <Button
              onClick={() => onCheckIn(room)}
              className="flex-1 bg-green-600 text-white hover:bg-green-700 text-xs lg:text-sm"
              size="sm"
            >
              <UserPlus className="w-3 h-3 lg:w-4 lg:h-4 mr-1" />
              Заселить
            </Button>
          ) : (
            <Button
              onClick={() => onEdit(room)}
              className="flex-1 bg-primary text-white hover:bg-blue-600 text-xs lg:text-sm"
              size="sm"
            >
              <Edit2 className="w-3 h-3 lg:w-4 lg:h-4 mr-1" />
              Управлять
            </Button>
          )}
          <Button
            onClick={() => onDelete(room.id)}
            variant="ghost"
            size="sm"
            className="px-2 lg:px-3 text-slate-600 hover:text-red-600"
          >
            <Trash2 className="w-3 h-3 lg:w-4 lg:h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
