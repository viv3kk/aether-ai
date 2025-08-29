import React, { useState, useCallback, useMemo } from "react";
import { ConversationList } from "./ConversationList";
import { ChatHeader } from "./ChatHeader";
import { MessageList } from "./MessageList";
import { MessageInput } from "./MessageInput";
import { Conversation } from "./types";
import { useBookingChat, useChatList } from "@/lib/hooks/use-booking-chat";
import { getVehicleImageUrl } from "@/lib/utils/image";
import { ChatListingDTO } from "@/lib/services/api/models/booking.models";
import { toast } from "sonner";
import { formatBookingDateRange } from "@/lib/utils/time";
import { transformChatDataToMessage } from "@/lib/utils/chat";
import { FileCheck2 } from "lucide-react";
import { SMART_ACTIONS } from "@/lib/constants";

interface ChatPanelProps {
  defaultConversationId?: string;
  hideFilters?: boolean;
  isModal?: boolean;
  onSendMessage?: (msg: string) => void;
}

type SmartActionType =
  | "TEXT_AND_FILE"
  | "SMART_ACTION_REQUEST_DOCUMENT_DRIVERLICENSE"
  | "SMART_ACTION_REQUEST_DOCUMENT_INSURANCE"
  | "SMART_ACTION_REQUEST_PHOTOS_CHECKIN"
  | "SMART_ACTION_REQUEST_PHOTOS_CHECKOUT";
type UploadedImage = {
  id: string;
  originalFileName: string;
  relativePath: string;
};

// Transform API data to UI format
const transformChatListingToConversation = (
  chatListing: ChatListingDTO
): Conversation => {
  const {
    bookingId,
    renterDetails,
    vehicleDetails,
    tripDuration,
    bookingStatus,
    lastMessage,
    numberOfUnreadMessages,
  } = chatListing;

  return {
    id: bookingId,
    renterName: renterDetails.name || "Unknown Renter",
    vehicle:
      `${vehicleDetails.make || ""} ${vehicleDetails.model || ""}`.trim() ||
      "Unknown Vehicle",
    vehicleImage: getVehicleImageUrl(vehicleDetails.images),
    images: vehicleDetails.images || [],
    tripDates:
      tripDuration?.startDate && tripDuration?.endDate
        ? formatBookingDateRange(tripDuration?.startDate, tripDuration?.endDate)
        : "TBD",
    status: bookingStatus.toLowerCase() as
      | "pending"
      | "confirmed"
      | "active"
      | "cancelled"
      | "completed"
      | "rejected",
    unreadCount: numberOfUnreadMessages,
    lastMessage: lastMessage?.text || "No messages yet",
    tags: getTagsForBooking(bookingStatus),
    online: false, // TODO: Implement real-time online status
  };
};

const getTagsForBooking = (status: string): string[] => {
  const tags: string[] = [];

  if (status === "ACTIVE") tags.push("active-trip");
  if (status === "CONFIRMED") tags.push("confirmed");
  if (status === "COMPLETED") tags.push("completed");

  return tags;
};

export function ChatPanel({
  defaultConversationId,
  hideFilters,
  onSendMessage,
}: ChatPanelProps) {
  const { sendMessage, markMessageAsRead, reactToMessage } = useBookingChat();
  const [search, setSearch] = useState("");
  const actions = Object.values(SMART_ACTIONS);
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);

  // Only include chatByText in params if it's not empty
  const chatListParams = useMemo(() => {
    const params: Record<string, string> = {};
    if (search.trim()) {
      params.chatByText = search.trim();
    }
    return params;
  }, [search]);

  const {
    data: chatListData,
    isLoading: isLoadingChatList,
    error: chatListError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useChatList(chatListParams);

  // Transform API data to UI format
  const conversations = useMemo(() => {
    if (!chatListData?.pages) return [];
    return chatListData.pages.flatMap((page) =>
      page.content.map(transformChatListingToConversation)
    );
  }, [chatListData]);

  // State management
  const [selectedId, setSelectedId] = useState<string>(() => {
    if (defaultConversationId) return defaultConversationId;
    return conversations[0]?.id || "";
  });

  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [smartPanelOpen, setSmartPanelOpen] = useState(false);

  // Get selected conversation data
  const selectedChatListing = useMemo(() => {
    if (!chatListData?.pages || !selectedId) return null;
    for (const page of chatListData.pages) {
      const found = page.content.find((chat) => chat.bookingId === selectedId);
      if (found) return found;
    }
    return null;
  }, [chatListData, selectedId]);

  // Transform messages from selected conversation
  const messages = useMemo(() => {
    if (!selectedChatListing?.chatDTO) return [];

    const allMessages = [
      ...(selectedChatListing.chatDTO.readedMessages || []),
      ...(selectedChatListing.chatDTO.unreadMessages || []),
    ];

    // Transform and sort
    return allMessages
      .map((msg) => transformChatDataToMessage(msg, "You"))
      .sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
  }, [selectedChatListing]);

  // Update selected conversation when chat list loads
  React.useEffect(() => {
    if (conversations.length > 0 && !selectedId) {
      setSelectedId(conversations[0].id);
    }
  }, [conversations, selectedId]);

  // Mark messages as read when conversation is selected
  // React.useEffect(() => {
  //   if (selectedId && selectedChatListing?.chatDTO?.unreadMessages?.length) {
  //     markMessageAsRead(selectedId).catch(error => {
  //       console.error('Failed to mark messages as read:', error)
  //     })
  //   }
  // }, [selectedId, selectedChatListing, markMessageAsRead])

  const selectedConv = useMemo(
    () => conversations.find((c) => c.id === selectedId) || null,
    [conversations, selectedId]
  );

  const handleSmartToolsClick = useCallback(() => {
    setSmartPanelOpen((prev) => {
      return !prev;
    });
  }, []);

  const handleSmartAction = useCallback(
    async (actionType: SmartActionType) => {
      if (!selectedId || isSending) return;

      setIsSending(true);
      try {
        await sendMessage(selectedId, {
          messageType: actionType,
          message: {}, // no text payload
        });
        handleSmartToolsClick();
      } catch (error) {
        toast.error("Failed to send smart action.");
        console.error("Smart action error:", error);
      } finally {
        setIsSending(false);
      }
    },
    [selectedId, isSending, sendMessage, handleSmartToolsClick]
  );

  const handleSend = useCallback(
    async (
      uploadedImages: {
        id: string;
        originalFileName: string;
        relativePath: string;
      }[]
    ) => {
      if (!input.trim() && uploadedImages.length === 0) return;
      if (!selectedId || isSending) return;
      // setIsSending(true);
      try {
        await sendMessage(selectedId, {
          messageType: "TEXT_AND_FILE",
          message: {
            text: input.trim(),
            files: uploadedImages.map((file) => ({
              id: file.id,
              relativePath: file.relativePath,
              name: file.originalFileName, // or hardcode 'left' if needed
            })),
          },
        });

        setInput("");
        if (onSendMessage) onSendMessage(input.trim());
      } catch (error) {
        toast.error("Failed to send message. Please try again.");
        console.error("Send message error:", error);
      } finally {
        setIsSending(false);
      }
    },
    [input, selectedId, isSending, sendMessage, onSendMessage]
  );

  // const handleKeyPress = useCallback(
  //   (e: React.KeyboardEvent) => {
  //     if (e.key === "Enter" && !e.shiftKey) {
  //       e.preventDefault();
  //       handleSend([]);
  //     }
  //   },
  //   [handleSend]
  // );
  const handleKeyPress = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSend(uploadedImages); // now it has access to actual files
      }
    },
    [handleSend, uploadedImages]
  );

  // Handle emoji reactions to messages
  const handleReactToMessage = useCallback(
    async (messageId: string, reaction: string) => {
      console.log("handleReactToMessage called with:", {
        messageId,
        reaction,
        selectedId,
      });
      if (!selectedId) return;

      try {
        await reactToMessage(selectedId, {
          messageId,
          emoji: reaction,
        });
        toast.success("Reaction added!");
      } catch (error) {
        toast.error("Failed to add reaction. Please try again.");
        console.error("React to message error:", error);
      }
    },
    [selectedId, reactToMessage]
  );

  // Error handling
  if (chatListError) {
    return (
      <div className="flex h-full bg-white rounded-xl shadow overflow-hidden">
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-600 mb-2">Failed to load conversations</p>
            <button
              onClick={() => window.location.reload()}
              className="text-sm text-blue-600 hover:underline"
            >
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSelect = (id: string, position: number) => {
    setSelectedId(id);

    setTimeout(() => {
      console.log("selectedChatListing", conversations[position]);
      if (conversations[position]?.unreadCount > 0) {
        markMessageAsRead(id).catch((error) => {
          console.error("Failed to mark messages as read:", error);
        });
      }
    }, 2000);
  };

  return (
    <div className="flex h-full bg-white rounded-xl shadow overflow-hidden">
      {/* Left: Conversation List */}
      <ConversationList
        conversations={conversations}
        selectedId={selectedId}
        onSelect={handleSelect}
        hideFilters={hideFilters}
        onSearch={setSearch}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        fetchNextPage={fetchNextPage}
        searchValue={search}
        isSearching={isLoadingChatList && !!chatListData}
        isInitialLoading={isLoadingChatList && !chatListData}
      />
      {/* Right: Chat Thread */}
      <div className="flex h-full w-full relative overflow-hidden">
        <div
          className={`flex flex-col transition-all duration-300 ease-in-out ${
            smartPanelOpen ? "w-[calc(100%-20rem)]" : "w-full"
          }`}
        >
          {selectedConv ? (
            <>
              <ChatHeader conversation={selectedConv} />
              <MessageList
                messages={messages}
                bookingId={selectedId}
                onReactToMessage={handleReactToMessage}
                isLoading={false}
                error={null}
              />
              <MessageInput
                value={input}
                onChange={setInput}
                onSend={(attachments) => handleSend(attachments)}
                onKeyPress={handleKeyPress}
                uploadedImages={uploadedImages}
                setUploadedImages={setUploadedImages}
                disabled={isSending}
                isLoading={isSending}
                handleSmartTools={handleSmartToolsClick}
              />
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <p className="text-gray-500">
                  Select a conversation to start messaging
                </p>
              </div>
            </div>
          )}
        </div>
        {/* Right Sidebar: Smart Tools */}
        <div className="relative">
          <div
            className={`fixed right-0 top-0 h-full w-80 bg-gray-50 border-l border-gray-200 shadow-md transform transition-transform duration-300 ease-in-out z-50
      ${smartPanelOpen ? "translate-x-0" : "translate-x-full"}`}
          >
            <div className="p-4 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900">
                Smart Host Tools {smartPanelOpen ? "TRUE" : "FALSE"}
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                Organized actions for managing this trip
              </p>
            </div>
            <div className="p-4 space-y-6">
              <div>
                <div className="flex items-center space-x-2 mb-3">
                  <FileCheck2 />
                  <h4 className="font-medium text-gray-900 text-sm">
                    Verification
                  </h4>
                </div>
                <div className="space-y-2">
                  {actions.map(({ icon: Icon, title, subtitle, type }) => (
                    <button
                      key={title}
                      onClick={() => handleSmartAction(type)}
                      className="w-full h-[] p-3 rounded-lg border transition-all duration-200 text-left hover:shadow-sm bg-purple-50 text-purple-700 hover:bg-purple-100 border-purple-200 hover:cursor-pointer"
                    >
                      <div className="flex items-start space-x-3">
                        <Icon className="" />
                        <div>
                          <p className="font-medium text-sm">{title}</p>
                          <p className="text-xs opacity-75">{subtitle}</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ChatPanel;
