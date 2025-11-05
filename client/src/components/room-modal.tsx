import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertRoomSchema } from "@shared/schema";
import type { Room, InsertRoom } from "@shared/schema";
import { z } from "zod";

const roomFormSchema = insertRoomSchema.extend({
  check_in_date: z.string().optional(),
  check_in_time: z.string().optional(),
});

type RoomFormData = z.infer<typeof roomFormSchema>;

interface RoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: InsertRoom) => void;
  editingRoom?: Room | null;
}

/**
 * A modal component for adding or editing a room.
 * @param {RoomModalProps} props The props for the component.
 * @returns {JSX.Element} The modal component.
 */
export default function RoomModal({
  isOpen,
  onClose,
  onSubmit,
  editingRoom,
}: RoomModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<RoomFormData>({
    resolver: zodResolver(roomFormSchema),
    defaultValues: {
      number: "",
      room_type: "",
      beds_total: 1,
      beds_taken: 0,
      is_paid: false,
      check_in_date: "",
      check_in_time: "",
      days_booked: 0,
    },
  });

  useEffect(() => {
    if (editingRoom) {
      form.reset({
        number: editingRoom.number,
        room_type: editingRoom.room_type,
        beds_total: editingRoom.beds_total,
        beds_taken: editingRoom.beds_taken,
        is_paid: editingRoom.is_paid || false,
        check_in_date: editingRoom.check_in_date || "",
        check_in_time: editingRoom.check_in_time || "",
        days_booked: editingRoom.days_booked,
      });
    } else {
      form.reset({
        number: "",
        room_type: "",
        beds_total: 1,
        beds_taken: 0,
        is_paid: false,
        check_in_date: "",
        check_in_time: "",
        days_booked: 0,
      });
    }
  }, [editingRoom, form]);

  const handleSubmit = async (data: RoomFormData) => {
    setIsSubmitting(true);
    try {
      const roomData: InsertRoom = {
        ...data,
        check_in_date: data.check_in_date || null,
        check_in_time: data.check_in_time || null,
      };
      await onSubmit(roomData);
      onClose();
    } catch (error) {
      console.error("Error submitting room:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-3 lg:mx-auto">
        <DialogHeader>
          <DialogTitle className="text-lg lg:text-xl">
            {editingRoom ? "Редактировать номер" : "Добавить номер"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-3 lg:space-y-4">
          <div>
            <Label htmlFor="number">Номер комнаты</Label>
            <Input
              id="number"
              placeholder="Введите номер комнаты"
              {...form.register("number")}
            />
            {form.formState.errors.number && (
              <p className="text-sm text-red-600 mt-1">
                {form.formState.errors.number.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="room_type">Тип комнаты</Label>
            <Select
              value={form.watch("room_type")}
              onValueChange={(value) => form.setValue("room_type", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Выберите тип" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Люкс">Люкс</SelectItem>
                <SelectItem value="Простая">Простая</SelectItem>
              </SelectContent>
            </Select>
            {form.formState.errors.room_type && (
              <p className="text-sm text-red-600 mt-1">
                {form.formState.errors.room_type.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="beds_total">Количество кроватей</Label>
            <Input
              id="beds_total"
              type="number"
              min="1"
              max="10"
              placeholder="Введите количество кроватей"
              {...form.register("beds_total", { valueAsNumber: true })}
            />
            {form.formState.errors.beds_total && (
              <p className="text-sm text-red-600 mt-1">
                {form.formState.errors.beds_total.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="beds_taken">Занятых кроватей</Label>
            <Input
              id="beds_taken"
              type="number"
              min="0"
              max={form.watch("beds_total")}
              placeholder="Введите количество занятых кроватей"
              {...form.register("beds_taken", { valueAsNumber: true })}
            />
            {form.formState.errors.beds_taken && (
              <p className="text-sm text-red-600 mt-1">
                {form.formState.errors.beds_taken.message}
              </p>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="is_paid"
              checked={form.watch("is_paid")}
              onCheckedChange={(checked) =>
                form.setValue("is_paid", checked === true)
              }
            />
            <Label htmlFor="is_paid">Оплачено</Label>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="check_in_date">Дата заезда</Label>
              <Input
                id="check_in_date"
                type="date"
                {...form.register("check_in_date")}
              />
            </div>
            <div>
              <Label htmlFor="check_in_time">Время заезда</Label>
              <Input
                id="check_in_time"
                type="time"
                {...form.register("check_in_time")}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="days_booked">Дней забронировано</Label>
            <Input
              id="days_booked"
              type="number"
              min="0"
              placeholder="Введите количество дней"
              {...form.register("days_booked", { valueAsNumber: true })}
            />
            {form.formState.errors.days_booked && (
              <p className="text-sm text-red-600 mt-1">
                {form.formState.errors.days_booked.message}
              </p>
            )}
          </div>

          <div className="flex space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              Отмена
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-primary hover:bg-blue-600"
            >
              {isSubmitting ? "Сохранение..." : "Сохранить"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
