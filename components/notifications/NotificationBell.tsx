"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck, ExternalLink, X } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";
import { useNotifications } from "@/lib/hooks/use-notifications";
import { notificationIconMap, NotificationType } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export interface Notification {
  id: string;
  type: string;
  title: string | null;
  message: string | null;
  senderId: string | null;
  receiverId: string | null;
  relativeId: string | null;
  read: boolean | null;
  createdAt: { epochSecond: number | null; nano: number | null };
  updatedAt: { epochSecond: number | null; nano: number | null };
}

export function NotificationBell({ receiverId }: { receiverId?: string }) {
  const [open, setOpen] = useState(false);
  const [openStatus, setOpenStatus] = useState(false);
  const router = useRouter();
  const [pingActive, setPingActive] = useState(false);

  const {
    notifications,
    isLoading,
    error,
    markAsReadAsync,
    markAllAsReadAsync,
  } = useNotifications();

  const myNotifications = useMemo(
    () => notifications.filter((n) => n.receiverId === receiverId),
    [notifications, receiverId]
  );

  const unreadCount = useMemo(
    () => myNotifications.filter((n) => !n.read).length,
    [myNotifications]
  );

  useEffect(() => {
    if (unreadCount > 0 && !openStatus) {
      setPingActive(true);
      const timer = setTimeout(() => {
        setPingActive(false);
      }, 3000); // 3 seconds of ping, adjust as needed

      return () => clearTimeout(timer);
    }
  }, [unreadCount, openStatus]);

  const handleMarkAllRead = useCallback(async () => {
    await markAllAsReadAsync();
    setOpen(false);
  }, [markAllAsReadAsync]);

  // return (
  //   <Popover open={open} onOpenChange={setOpen}>
  //     <PopoverTrigger asChild>
  //       <Button
  //         variant="ghost"
  //         className="relative p-2"
  //         aria-label="Notifications"
  //       >
  //         <Bell className="h-6 w-6" />
  //         {unreadCount > 0 && (
  //           <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white text-xs font-bold animate-pulse z-10">
  //             {unreadCount}
  //           </span>
  //         )}
  //       </Button>
  //     </PopoverTrigger>
  //     <PopoverContent align="end" className="w-96 max-h-96 overflow-y-auto p-0">
  //       <div className="p-4 border-b font-semibold text-lg">Notifications</div>
  //       {isLoading ? (
  //         <div className="p-4 text-sm text-gray-500">Loading...</div>
  //       ) : error ? (
  //         <div className="p-4 text-sm text-red-500">{error ? "ERROR" : ""}</div>
  //       ) : myNotifications.length === 0 ? (
  //         <div className="p-4 text-sm text-gray-500">No notifications</div>
  //       ) : (
  //         <ul className="divide-y">
  //           {myNotifications.map((n) => (
  //             <li
  //               key={n.id}
  //               // onClick={() => handleNotificationClick(n)}
  //               className={`flex flex-col gap-1 px-4 py-3 cursor-pointer transition-colors ${
  //                 !n.read
  //                   ? "bg-blue-50 font-semibold"
  //                   : "bg-white hover:bg-gray-50"
  //               }`}
  //             >
  //               <div className="flex items-center gap-2">
  //                 {!n.read && (
  //                   <span className="h-2 w-2 rounded-full bg-blue-500 mr-2" />
  //                 )}
  //                 <span
  //                   className={`font-medium ${
  //                     !n.read ? "text-blue-900" : "text-gray-900"
  //                   }`}
  //                 >
  //                   {n.title}
  //                 </span>
  //               </div>
  //               {n.message && (
  //                 <div className="text-sm text-gray-700">{n.message}</div>
  //               )}
  //               <div className="text-xs text-gray-400 mt-1">
  //                 {n.createdAt?.epochSecond
  //                   ? formatDistanceToNow(
  //                       new Date(n.createdAt.epochSecond * 1000),
  //                       { addSuffix: true }
  //                     )
  //                   : ""}
  //               </div>
  //             </li>
  //           ))}
  //         </ul>
  //       )}
  //     </PopoverContent>
  //   </Popover>
  // );

  const fallbackIconData = {
    icon: Bell,
    className: "text-gray-400",
  };

  const handlePingStatus = useCallback(() => {
    setOpenStatus(true);
  }, []);

  const handleNotificationContent = useCallback(() => {
    setOpen(false);
  }, []);

  const handleNotificationClick = useCallback(
    async (id: string, read: boolean | null) => {
      if (!read) {
        // Mark as read only, don't navigate
        await markAsReadAsync(id);
      } else {
        // Already read? Then navigate
        const notification = notifications.find((n) => n.id === id);
        if (notification) {
          const config =
            notificationIconMap[notification.type as NotificationType];
          const route = config?.getPath?.(notification.relativeId);
          if (route) {
            router.push(route);
            setOpen(false);
          }
        }
      }
    },
    [markAsReadAsync, notifications, router]
  );

  const handleOpen = useCallback(
    (relativeId: string | null) => {
      if (relativeId) {
        router.push(`/host/dashboard/bookings/${relativeId}`);
        setOpen(false);
      }
    },
    [router]
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          className="relative p-2 rounded-full transition-all duration-200 hover:bg-gray-100 cursor-pointer bg-gray-100"
          aria-label="Open notifications panel"
          onClick={handlePingStatus}
        >
          <Bell className="h-6 w-6" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white text-xs font-bold animate-pulse z-10">
              {unreadCount}
            </span>
          )}
          {pingActive && unreadCount > 0 && !openStatus && (
            <div className="absolute inset-0 rounded-full bg-blue-400 opacity-20 animate-ping"></div>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        className="w-80 max-h-96 overflow-y-auto p-0 rounded-lg shadow-lg bg-white border border-gray-200"
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-white sticky top-0">
          <span className="font-semibold text-lg">Notifications</span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleMarkAllRead}
              aria-label="Mark all notifications as read"
              className="text-[12px] text-blue-600 cursor-pointer hover:bg-blue-100 px-1.5 py-0.5 rounded-sm flex items-center gap-1"
            >
              <CheckCheck className="w-4 h-4" /> Mark all read
            </button>
            <button
              onClick={handleNotificationContent}
              aria-label="Close notifications panel"
              className="text-[12px] text-gray-500  cursor-pointer hover:bg-gray-100 p-1 rounded-sm flex items-center gap-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {isLoading ? (
          <ul className="divide-y p-4 space-y-4">
            {[...Array(4)].map((_, i) => (
              <li key={i} className="flex gap-3">
                {/* Icon Skeleton */}
                <Skeleton className="h-5 w-5 mt-1 rounded-full" />

                {/* Text Skeletons */}
                <div className="flex flex-col flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4 rounded" />
                  <Skeleton className="h-3 w-full rounded" />
                  <Skeleton className="h-2 w-1/3 rounded" />
                </div>
              </li>
            ))}
          </ul>
        ) : error ? (
          <div className="p-4 text-sm text-red-500">
            Error loading notifications
          </div>
        ) : myNotifications.length === 0 ? (
          <div className="p-4 text-sm text-gray-500">No notifications</div>
        ) : (
          <ul className="divide-y" role="list">
            {myNotifications.map((n: Notification) => {
              const iconData =
                n.type in notificationIconMap
                  ? notificationIconMap[
                      n.type as keyof typeof notificationIconMap
                    ]
                  : fallbackIconData;
              const Icon = iconData.icon;
              return (
                <li
                  role="listitem"
                  key={n.id}
                  className={cn(
                    "flex justify-between gap-2 px-4 py-3 cursor-pointer transition-all duration-200 hover:bg-gray-50",
                    !n.read ? "bg-blue-50" : "bg-white"
                  )}
                  onClick={() => handleNotificationClick(n.id, n.read)}
                >
                  <div className="flex gap-3 flex-1">
                    {/* Icon */}
                    <div className="pt-1">
                      <Icon className={`w-5 h-5 ${iconData.className}`} />
                    </div>

                    {/* Content */}
                    <div className="flex flex-col">
                      <div
                        className={cn(
                          "font-medium",
                          !n.read ? "text-gray-800" : "text-gray-600"
                        )}
                      >
                        {n.title}
                      </div>
                      <div className="text-sm text-gray-600">{n.message}</div>
                      <div className="text-xs text-gray-400 mt-1">
                        {n.createdAt?.epochSecond
                          ? formatDistanceToNow(
                              new Date(n.createdAt.epochSecond * 1000),
                              {
                                addSuffix: true,
                              }
                            )
                          : ""}
                      </div>
                    </div>
                  </div>

                  {/* Right side indicators */}
                  <div className="flex flex-col items-center justify-between">
                    {!n.read && (
                      <span className="h-2 w-2 rounded-full bg-blue-500 mt-1" />
                    )}
                    <button
                      onClick={() => handleOpen(n.relativeId)}
                      aria-label="Open booking details"
                      className="cursor-pointer hover:bg-gray-100 p-1 rounded-sm"
                    >
                      <ExternalLink className="w-4 h-4 text-gray-400 hover:text-gray-600" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <div className="p-3 border-t border-gray-100 bg-gray-50 sticky bottom-0">
          <button
            aria-label="View all notifications"
            className="w-full cursor-pointer text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
          >
            View all notifications
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
