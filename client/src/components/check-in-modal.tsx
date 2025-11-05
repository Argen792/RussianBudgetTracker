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
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Room } from "@shared/schema";
import { z } from "zod";

const checkInFormSchema = z.object({
  beds_taken: z.number().min(1, "Необходимо заселить хотя бы одну кровать"),
  check_in_date: z.string().min(1, "Выберите дату заезда"),
  check_in_time: z.string().optional(),
  days_booked: z.number().min(1, "Минимум 1 день бронирования"),
  is_paid: z.boolean(),
});

type CheckInFormData = z.infer<typeof checkInFormSchema>;

interface CheckInModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CheckInFormData) => void;
  room: Room | null;
}

/**
 * A modal component for checking in a guest to a room.
 * @param {CheckInModalProps} props The props for the component.
 * @returns {JSX.Element | null} The modal component, or null if no room is selected.
 */
export default function CheckInModal({
  isOpen,
  onClose,
  onSubmit,
  room,
}: CheckInModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<CheckInFormData>({
    resolver: zodResolver(checkInFormSchema),
    defaultValues: {
      beds_taken: 1,
      check_in_date: new Date().toISOString().split('T')[0],
      check_in_time: new Date().toTimeString().slice(0, 5),
      days_booked: 1,
      is_paid: false,
    },
  });

  useEffect(() => {
    if (room) {
      form.reset({
        beds_taken: 1,
        check_in_date: new Date().toISOString().split('T')[0],
        check_in_time: new Date().toTimeString().slice(0, 5),
        days_booked: 1,
        is_paid: false,
      });
    }
  }, [room, form]);

  const handleSubmit = async (data: CheckInFormData) => {
    setIsSubmitting(true);
    try {
      await onSubmit(data);
      onClose();
    } catch (error) {
      console.error("Error checking in:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!room) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-3 lg:mx-auto">
        <DialogHeader>
          <DialogTitle className="text-lg lg:text-xl">Заселение в номер {room.number}</DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-3 lg:space-y-4">
          <div>
            <Label htmlFor="beds_taken">Количество занимаемых мест</Label>
            <Input
              id="beds_taken"
              type="number"
              min="1"
              max={room.beds_total}
              placeholder="Введите количество мест"
              {...form.register("beds_taken", { valueAsNumber: true })}
            />
            <p className="text-xs text-slate-500 mt-1">
              Доступно мест: {room.beds_total}
            </p>
            {form.formState.errors.beds_taken && (
              <p className="text-sm text-red-600 mt-1">
                {form.formState.errors.beds_taken.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="check_in_date">Дата заезда</Label>
            <Input
              id="check_in_date"
              type="date"
              {...form.register("check_in_date")}
            />
            {form.formState.errors.check_in_date && (
              <p className="text-sm text-red-600 mt-1">
                {form.formState.errors.check_in_date.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="check_in_time">Время заезда</Label>
            <Input
              id="check_in_time"
              type="time"
              {...form.register("check_in_time")}
            />
            {form.formState.errors.check_in_time && (
              <p className="text-sm text-red-600 mt-1">
                {form.formState.errors.check_in_time.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="days_booked">Количество дней</Label>
            <Input
              id="days_booked"
              type="number"
              min="1"
              placeholder="Введите количество дней"
              {...form.register("days_booked", { valueAsNumber: true })}
            />
            {form.formState.errors.days_booked && (
              <p className="text-sm text-red-600 mt-1">
                {form.formState.errors.days_booked.message}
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
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              {isSubmitting ? "Заселение..." : "Заселить"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}