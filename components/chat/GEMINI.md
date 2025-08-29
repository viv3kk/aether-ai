
# Gemini Code Assist Configuration for Chat Components

This document provides instructions and context for the Gemini Code Assist extension, enabling it to understand and effectively assist with the chat components in this project.

## Overview

This directory contains the React components for the chat feature, allowing users to communicate with each other in real-time. These components are built using TypeScript and styled with Tailwind CSS.

### Key Components

- **`ChatWidget.tsx`**: The main component for the chat interface.
- **`ChatModal.tsx`**: A modal that contains the chat widget.
- **`ChatMessage.tsx`**: Renders a single chat message.
- **`ChatBubble.tsx`**: A styled container for chat messages.
- **`EmojiReaction.tsx`**: Allows users to react to messages with emojis.
- **`FileUpload.tsx`**: A component for uploading files in the chat.

### Real-Time Communication

The chat feature uses a WebSocket connection to provide real-time communication between users. The client-side implementation for the WebSocket connection can be found in `client.ts`.

### State Management

Chat state is managed using Zustand. The `useChat` hook, located in `hooks/use-chat.ts`, provides access to the chat messages, connection status, and other related information.

### Styling

Styling is done using Tailwind CSS. Custom styles for these components can be found in the respective component files.
