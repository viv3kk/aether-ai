import React, { useRef, useState } from "react";
import { Button } from "../ui/button";
import { Settings } from "lucide-react";
import { useFileUpload } from "@/lib/hooks/use-file-upload";
import { Paperclip, Smile, XCircle } from "lucide-react";

interface MessageInputProps {
  value: string;
  onChange: (v: string) => void;
  handleSmartTools: () => void;
  onSend: (attachments: UploadedImage[]) => void;
  onKeyPress?: (e: React.KeyboardEvent) => void;
  uploadedImages: UploadedImage[];
  setUploadedImages: React.Dispatch<React.SetStateAction<UploadedImage[]>>;
  disabled?: boolean;
  isLoading?: boolean;
}

type UploadedImage = {
  id: string;
  originalFileName: string;
  relativePath: string;
};

type UploadedFile = {
  file: File;
  id: string;
  originalFileName: string;
  relativePath: string;
};

export function MessageInput({
  value,
  onChange,
  onSend,
  onKeyPress,
  disabled,
  isLoading,
  handleSmartTools,
}: MessageInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { uploadMultipleFiles, isUploading } = useFileUpload();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);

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

  const handleRemoveFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  return (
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

      {/* Message input row */}
      <div className="flex items-center gap-2">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
        <button
          className="text-gray-400 hover:text-blue-600"
          title="Attach file"
          onClick={() => fileInputRef.current?.click()}
          disabled={isLoading || isUploading}
        >
          <Paperclip className="w-5 h-5" />
        </button>
        <button className="text-gray-400 hover:text-blue-600" title="Emoji">
          <Smile className="w-5 h-5" />
        </button>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Type a message..."
          rows={1}
          className="flex-1 resize-none min-h-[36px] max-h-[100px] border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none bg-gray-50"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              onSend(
                uploadedFiles.map(({ id, originalFileName, relativePath }) => ({
                  id,
                  originalFileName,
                  relativePath,
                }))
              );
              setUploadedFiles([]);
            }
            onKeyPress?.(e);
          }}
          disabled={disabled}
        />
        <button
          // onClick={onSend}
          onClick={() => {
            onSend(
              uploadedFiles.map(({ id, originalFileName, relativePath }) => ({
                id,
                originalFileName,
                relativePath,
              }))
            );
            setUploadedFiles([]);
          }}
          disabled={
            disabled ||
            (value.trim() === "" && uploadedFiles.length === 0) ||
            isLoading ||
            isUploading
          }
          className="ml-2 px-6 py-2 rounded-lg bg-blue-600 text-white text-base font-semibold disabled:bg-blue-200 shadow flex items-center gap-2"
        >
          {isLoading || isUploading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Sending...
            </>
          ) : (
            "Send"
          )}
        </button>
      </div>
      <div className="flex justify-end">
        <Button onClick={handleSmartTools} className="mb-2 bg-purple-100 hover:bg-purple-200 hover:cursor-pointer rounded shadow space-x-2 text-purple-600" ><Settings/> Smart Tools</Button>
      </div>
    </div>
  );
}
