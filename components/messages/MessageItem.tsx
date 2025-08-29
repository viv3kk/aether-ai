import React from "react";
import { Message, MessageSource } from "./types";
import { formatChatTimestamp } from "@/lib/utils/time";
import { EmojiReaction } from "@/components/chat/EmojiReaction";
import { Smile } from "lucide-react";
import { getFirstImageUrl } from "@/lib/utils";

interface MessageItemProps {
  message: Message;
  bookingId: string;
  onReactToMessage: (messageId: string, reaction: string) => Promise<void>;
}

export function MessageItem({ message, onReactToMessage }: MessageItemProps) {
  const isHost =
    message.source === MessageSource.HOST ||
    message.source === MessageSource.CO_HOST;

  const handleEmojiSelect = async (emoji: string) => {
    try {
      await onReactToMessage(message.id, emoji);
    } catch (error) {
      console.error("Error adding reaction:", error);
    }
  };

  const handleMessageClick = () => {
    console.log("Message clicked:", message.id);
  };

  return (
    <div
      className={`flex ${
        isHost ? "justify-end" : "justify-start"
      } mb-4 items-center group`}
    >
      {isHost && (
        <div className="w-8 flex justify-center items-start mr-1 invisible group-hover:visible">
          <EmojiReaction onEmojiSelect={handleEmojiSelect} side="top">
            <button
              type="button"
              className="bg-gray-200 hover:bg-gray-300 rounded-full p-1 text-gray-500 shadow"
              aria-label="Add reaction"
              tabIndex={-1}
            >
              <Smile size={18} />
            </button>
          </EmojiReaction>
        </div>
      )}

      <div className="relative max-w-[75%]">
        <div
          className={`rounded-2xl px-5 py-3 whitespace-pre-line shadow relative cursor-pointer transition-all hover:shadow-md ${
            isHost
              ? "bg-blue-600 text-white ml-4 hover:bg-blue-700"
              : "bg-gray-100 text-gray-800 mr-4 border border-gray-200 hover:bg-gray-200"
          }`}
          onClick={handleMessageClick}
        >
          {/* Sender and timestamp */}
          <div className="flex items-center gap-2 mb-1">
            <span
              className={`font-semibold text-xs mr-1 ${
                isHost ? "text-white" : "text-gray-600"
              }`}
            >
              {message.senderName}
            </span>
            <span
              className={`text-xs ${isHost ? "text-white" : "text-gray-500"}`}
            >
              {formatChatTimestamp(message.createdAt)}
            </span>
          </div>

          {/* Attached Images */}
          <div className="inline-block">
            {message.files && message.files.length > 0 && (
              <div className="grid grid-cols-1 gap-2 mb-2">
                {message.files.map((file, index) => {
                  const imageUrl = getFirstImageUrl([file]);
                  return (
                    <img
                      key={file.id || index}
                      src={imageUrl}
                      alt={file.name}
                      className="rounded-lg max-w-xs object-cover border h-auto"
                    />
                  );
                })}
              </div>
            )}
            {/* <div className="text-sm text-white mt-2">{message.text}</div> */}
            <div
              className={`text-sm mt-2 ${
                isHost ? "text-white" : "text-gray-800"
              }`}
            >
              {message.text}
            </div>
          </div>
        </div>

        {/* Reactions */}
        {message.reactions && message.reactions.length > 0 && (
          <div className="mt-[2px] flex gap-1 justify-end">
            {message.reactions.map((reaction, index) => (
              <span
                key={index}
                className={`text-xs px-2 py-1 rounded-full border flex items-center gap-1 ${
                  isHost
                    ? "bg-blue-50 text-blue-700 border-blue-200"
                    : "bg-gray-100 text-gray-700 border-gray-200"
                }`}
              >
                <span>{reaction.emoji}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      {!isHost && (
        <div className="w-8 flex justify-center items-start ml-1 invisible group-hover:visible">
          <EmojiReaction onEmojiSelect={handleEmojiSelect} side="top">
            <button
              type="button"
              className="bg-gray-200 hover:bg-gray-300 rounded-full p-1 text-gray-500 shadow"
              aria-label="Add reaction"
              tabIndex={-1}
            >
              <Smile size={18} />
            </button>
          </EmojiReaction>
        </div>
      )}
    </div>
  );
}
