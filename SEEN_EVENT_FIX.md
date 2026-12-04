# Seen (`messages-read`) Event Fixes & Visibility-Based Read Tracking

## What Was Wrong

1. **Inverted sender check in `handleMessagesRead` (`Frontend/src/features/chat/hooks/useReceiveMessages.js`)**
   - `handleMessagesRead` checked `String(message.sender?._id || message.sender) !== String(userId)`, which marked the *other* user's messages as `read: true` instead of the current user's own sent messages.
   - Because `Message.jsx` only renders the read-receipt `CheckCheck` icon for `isOwnMessage`, the sender's ticks never turned blue when `messages-read` arrived.
   - It only appeared to work intermittently when `useSendMessageMutation`'s `invalidateQueries` refetch happened to complete *after* the receiver marked the message as read in the database.

2. **Room membership lost on Socket.IO reconnect (`Frontend/src/features/chat/components/ChatWindow.jsx`)**
   - `socket.emit("join-conversation", conversationId)` only ran when `conversationId` changed.
   - If Socket.IO disconnected and reconnected (new `socket.id`), the client was no longer in the `conversationId` room on the server and missed subsequent `messages-read` and `new-message` events.

3. **Stale `userId` closure in `useReceiveMessages` (`Frontend/src/features/chat/hooks/useReceiveMessages.js`)**
   - `userId` was used inside `handleMessagesRead` but omitted from the `useEffect` dependency array (`[conversationId, contactId, queryClient]`).

4. **Seen event emitted unconditionally on chat open (`Frontend/src/features/chat/components/ChatWindow.jsx`)**
   - A `useEffect` called `handleMarkAsRead()` as soon as `messages` loaded, even if the browser tab was in the background or the unread messages were scrolled out of view.

5. **No per-message read filtering on the backend (`Backend/src/modules/message/message.service.js`, `message.controller.js`)**
   - `PATCH /api/message/:conversationId/read` always marked every unread incoming message in the conversation as read and emitted `messages-read` without `messageIds` (even if 0 messages were updated).

---

## What Was Fixed

1. **Per-message read tracking on the backend**
   - `markMessagesAsRead(userId, conversationId, messageIds)` in `Backend/src/modules/message/message.service.js` now accepts an optional `messageIds` array, finds only matching unread incoming messages, updates them, and returns the exact `messageIds` that transitioned to `read: true`.
   - `markMessageAsReadController` in `Backend/src/modules/message/message.controller.js` passes `req.body?.messageIds` and only emits `messages-read` (`{ readerId, messageIds }`) when `messageIds.length > 0`.

2. **Accurate `messages-read` receiver & deduplication**
   - `handleMessagesRead(payload)` in `Frontend/src/features/chat/hooks/useReceiveMessages.js` ignores events where `payload.readerId === userId`, and marks the current user's own messages matching `payload.messageIds` as `read: true`.
   - `userId` is now included in the `useEffect` dependency array.
   - `handleNewMessage` deduplicates incoming messages by `_id`.

3. **Automatic room re-joining on reconnect**
   - `ChatWindow.jsx` now attaches a `socket.on("connect", joinRoom)` listener (and cleans it up on unmount/conversation change) so room membership is restored after any reconnect.

4. **Visibility-based seen emission**
   - Removed the automatic "on chat open" `handleMarkAsRead()` `useEffect` in `ChatWindow.jsx`.
   - Added an `IntersectionObserver` rooted at the scrollable messages container (`<main>`) watching unread incoming message elements (`data-unread-incoming="true"`), combined with a `document.visibilityState === "visible"` (`visibilitychange`) check.
   - `handleMarkAsRead(idsToMark)` is now only triggered for unread incoming messages that are actually visible in the viewport while the tab is active, with in-flight ID tracking to prevent duplicate requests.
