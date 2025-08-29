import React, { useRef, useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Paperclip, Send, XCircle } from "lucide-react";
import { useBookingChat } from "@/lib/hooks/use-booking-chat";
import { ChatData } from "@/lib/services/api/models/booking.models";
import { MessageItem } from "@/components/messages/MessageItem";
import { transformChatDataToMessage } from "@/lib/utils/chat";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useFileUpload } from "@/lib/hooks/use-file-upload";

interface ChatTabProps {
  bookingId: string;
}

type UploadedFile = {
  file: File;
  id: string;
  originalFileName: string;
  relativePath: string;
};

export function ChatTab({ bookingId }: ChatTabProps) {
  const [input, setInput] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);

  const {
    useChat,
    useUnreadMessages,
    sendMessage,
    markMessageAsRead,
    reactToMessage,
  } = useBookingChat();

  const router = useRouter();
  const { uploadMultipleFiles, isUploading } = useFileUpload();

  // Fetch chat data
  const { data: chatData, isLoading } = useChat(bookingId);
  // Poll for unread messages every 5 seconds
  const { data: unreadData } = useUnreadMessages(bookingId);

  // Online status logic: unreadData has highest priority
  const isOnline =
    unreadData?.senderDetails?.isOnline ?? chatData?.senderDetails?.isOnline;
  console.log("isOnline", isOnline, unreadData, chatData);

  // Mark messages as read only once when the component mounts or bookingId changes
  useEffect(() => {
    if (bookingId) {
      markMessageAsRead(bookingId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingId]);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatData?.readedMessages, chatData?.unreadMessages]);

  const handleSend = async () => {
    if (!input.trim() && uploadedFiles.length === 0) return;
    console.log("Sending message:", input, uploadedFiles);

    try {
      await sendMessage(bookingId, {
        messageType: "TEXT_AND_FILE",
        message: {
          text: input.trim(),
          files: uploadedFiles.map((file) => ({
            id: file.id,
            relativePath: file.relativePath,
            name: file.originalFileName, // or hardcode 'left' if needed
          })),
        },
      });
      setInput("");
      setUploadedFiles([]);
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  // Optimize allMessages with useMemo using Set for deduplication
  const allMessages: ChatData[] = useMemo(() => {
    const messages = [
      ...(chatData?.readedMessages || []),
      ...(chatData?.unreadMessages || []),
      ...(unreadData?.unreadMessages || []), // Access unreadMessages property
    ];

    const seenIds = new Set<string>();
    const uniqueMessages = messages.filter((message) => {
      if (!message.messageId || seenIds.has(message.messageId)) {
        return false;
      }
      seenIds.add(message.messageId);
      return true;
    });

    return uniqueMessages.sort((a, b) => {
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return timeA - timeB;
    });
  }, [chatData?.readedMessages, chatData?.unreadMessages, unreadData]);

  // Handler for emoji reaction
  const handleReactToMessage = async (messageId: string, emoji: string) => {
    try {
      await reactToMessage(bookingId, { messageId, emoji });
      toast.success("Reaction added!");
    } catch (error) {
      toast.error("Failed to add reaction. Please try again.");
      console.error("React to message error:", error);
    }
  };

  // Handle file/image upload
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    try {
      const uploaded = await uploadMultipleFiles({
        files,
        fileType: "CHAT_ATTACHMENTS",
      });

      const merged = uploaded.map((meta, idx) => ({
        file: files[idx],
        id: meta.id,
        originalFileName: meta.originalFileName,
        relativePath: meta.relativePath,
      }));

      setUploadedFiles((prev) => [...prev, ...merged]);
    } catch (error) {
      console.error("Image upload failed", error);
    }
  };

  // Remove Uploaded items from the preview
  const handleRemoveFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="flex flex-col h-[70vh] min-h-[400px] bg-white rounded-xl shadow-sm border border-gray-200 w-full max-w-full md:max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between px-4 md:px-6 py-4 border-b border-gray-100">
        <div className="text-base md:text-lg font-semibold text-gray-900">
          Messages & Smart Actions
        </div>
        <div className="flex items-center gap-2 md:gap-3">
          <span
            className={`flex items-center gap-1.5 md:gap-2 text-xs md:text-sm font-medium ${
              isOnline ? "text-green-600" : "text-gray-400"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isOnline ? "bg-green-500" : "bg-gray-400"
              } inline-block`}
            />{" "}
            {isOnline ? "Online" : "Offline"}
          </span>
          <Button
            variant="outline"
            size="sm"
            className="text-purple-700 border-purple-200 bg-purple-50 hover:bg-purple-100 px-2 md:px-3 py-1 text-xs md:text-sm"
            onClick={() => router.push("/host/dashboard/messages")}
          >
            Open Smart Inbox
          </Button>
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 overflow-y-auto px-2 md:px-4 py-4 md:py-6 space-y-4 min-h-[200px] max-h-[400px]">
        {isLoading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : allMessages.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 text-sm">
              No messages yet. Start the conversation!
            </p>
          </div>
        ) : (
          allMessages.map((msg: ChatData) => (
            <MessageItem
              key={msg.messageId}
              message={transformChatDataToMessage(
                msg,
                msg.source === "HOST" || msg.source === "CO_HOST"
                  ? "Host"
                  : "Renter"
              )}
              bookingId={bookingId}
              onReactToMessage={handleReactToMessage}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="px-4 py-4 border-t bg-white rounded-b-xl shadow-md sticky bottom-0 w-full z-10 space-y-3">
        {/* Preview images (if any) */}
        {uploadedFiles.length > 0 && (
          <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
            {uploadedFiles.map((item, index) => (
              <div key={index} className="relative group">
                <div className="aspect-square rounded-lg overflow-hidden border border-gray-200 bg-gray-100">
                  <img
                    src={URL.createObjectURL(item.file)}
                    alt={item.originalFileName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <button
                  onClick={() => handleRemoveFile(index)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center hover:bg-red-600 shadow opacity-0 group-hover:opacity-100 transition-opacity"
                  title={`Remove ${item.originalFileName}`}
                  aria-label={`Remove ${item.originalFileName}`}
                >
                  <XCircle className="h-3 w-3" />
                </button>
                <p className="text-xs text-gray-500 mt-1 truncate">
                  {item.originalFileName}
                </p>
              </div>
            ))}
          </div>
        )}
        {/* Input bar */}
        <div className="border-t border-gray-100 px-2 md:px-4 py-2 md:py-3 bg-white flex items-center gap-1 md:gap-2 sticky bottom-0 w-full">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
          <Button
            title="Attach file"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading || isUploading}
            variant="ghost"
            size="icon"
            className="text-gray-400 hover:text-blue-600"
          >
            <Paperclip className="w-5 h-5" />
          </Button>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Send a message..."
            rows={1}
            className="flex-1 resize-none min-h-[36px] md:min-h-[40px] max-h-[100px] md:max-h-[120px] border-gray-200 text-xs md:text-sm"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
          />
          <Button
            onClick={handleSend}
            disabled={!input.trim()}
            className="ml-1 md:ml-2 px-3 md:px-4 text-xs md:text-sm"
          >
            <Send className="w-4 h-4 mr-1" /> Send
          </Button>
        </div>
      </div>
    </div>
  );
}
