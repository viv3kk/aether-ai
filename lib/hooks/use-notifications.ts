"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { notificationService } from "@/lib/services/api/services/notification.service";
import type {
  Notification,
  GenerateNotificationRequest,
} from "@/lib/services/api/models/notification.models";
import { useEffect, useState } from "react";

/**
 * Hook for managing notifications
 */
export function useNotifications() {
  const queryClient = useQueryClient();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    try {
      const unsubscribe = notificationService.realTimeNotifications(
        (liveData) => {
          setNotifications(liveData);
          setIsLoading(false); // Data has arrived
        }
      );

      return () => unsubscribe();
    } catch (err) {
      setError(err as Error);
      setIsLoading(false);
    }
  }, []);

  // Mark notification as read
  const markAsReadMutation = useMutation({
    mutationFn: (notificationId: string) =>
      notificationService.markAsRead(notificationId),
    onSuccess: () => {
      // Invalidate and refetch notifications
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  // Mark all notifications as read
  const markAllAsReadMutation = useMutation({
    mutationFn: () => notificationService.markAllAsRead(),
    onSuccess: () => {
      // Invalidate and refetch notifications
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  // Generate notification (for testing or admin use)
  const generateNotificationMutation = useMutation({
    mutationFn: (data: GenerateNotificationRequest) =>
      notificationService.generateNotification(data),
    onSuccess: () => {
      // Invalidate and refetch notifications
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  // Get unread count
  // const unreadCount = notifications.filter((notification: Notification) => !notification.read).length

  return {
    notifications,
    isLoading,
    error,
    markAsRead: markAsReadMutation.mutate,
    markAsReadAsync: markAsReadMutation.mutateAsync,
    markAllAsRead: markAllAsReadMutation.mutate,
    markAllAsReadAsync: markAllAsReadMutation.mutateAsync,
    generateNotification: generateNotificationMutation.mutate,
    generateNotificationAsync: generateNotificationMutation.mutateAsync,
    isMarkingAsRead: markAsReadMutation.isPending,
    isMarkingAllAsRead: markAllAsReadMutation.isPending,
    isGenerating: generateNotificationMutation.isPending,
  };
}
