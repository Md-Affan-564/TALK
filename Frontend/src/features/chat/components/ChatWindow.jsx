import React, { useState, useEffect, useRef, useCallback } from "react";
import Message from "./Message";
import { useChatStore } from "../services/chatStore";
import { useMessages } from "../hooks/useMessages";
import { useAutoScroll } from "../hooks/useAutoScroll";
import socket from "../../../services/socket";
import { useReceiveMessages } from "../hooks/useReceiveMessages";

const ChatWindow = ({ user }) => {
  const currentContact = useChatStore((state) => state.currentContact);
  const setCurrentContact = useChatStore((state) => state.setCurrentContact);

  const [input, setInput] = useState("");
  const [isTabVisible, setIsTabVisible] = useState(
    () =>
      typeof document === "undefined" || document.visibilityState === "visible"
  );

  const scrollContainerRef = useRef(null);
  const visibleUnreadIdsRef = useRef(new Set());
  const inFlightReadIdsRef = useRef(new Set());

  const {
    messages,
    isLoading,
    handleSendMessage,
    isSending,
    conversationId,
    handleMarkAsRead,
    isMarkingAsRead,
  } = useMessages(currentContact?._id);

  const setCurrentConversationId = useChatStore(
    (state) => state.setCurrentConversationId
  );

  useEffect(() => {
    setCurrentConversationId(conversationId ?? null);
  }, [conversationId, setCurrentConversationId]);

  const { bottomRef } = useAutoScroll([messages, currentContact?._id]);

  useReceiveMessages(conversationId, currentContact?._id);

  async function startConversation() {
    if (!input.trim() || isSending) return;

    try {
      await handleSendMessage({
        text: input,
        receiverId: currentContact._id,
      });

      setInput("");
    } catch (err) {
      console.log(err.message);
    }
  }

  useEffect(() => {
    if (!conversationId) return;

    function joinRoom() {
      socket.emit("join-conversation", conversationId);
    }

    joinRoom();
    socket.on("connect", joinRoom);

    return () => {
      socket.off("connect", joinRoom);
      socket.emit("leave-conversation", conversationId);
    };
  }, [conversationId]);

  useEffect(() => {
    visibleUnreadIdsRef.current.clear();
    inFlightReadIdsRef.current.clear();
  }, [conversationId]);

  useEffect(() => {
    function handleVisibilityChange() {
      setIsTabVisible(document.visibilityState === "visible");
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  const flushVisibleReadMessages = useCallback(() => {
    if (
      !isTabVisible ||
      isLoading ||
      !conversationId ||
      !currentContact ||
      !user?._id ||
      isMarkingAsRead
    ) {
      return;
    }

    const idsToMark = Array.from(visibleUnreadIdsRef.current).filter(
      (id) => !inFlightReadIdsRef.current.has(id)
    );

    if (idsToMark.length === 0) return;

    idsToMark.forEach((id) => inFlightReadIdsRef.current.add(id));

    handleMarkAsRead(idsToMark).catch(() => {
      idsToMark.forEach((id) => inFlightReadIdsRef.current.delete(id));
    });
  }, [
    isTabVisible,
    isLoading,
    conversationId,
    currentContact,
    user?._id,
    isMarkingAsRead,
    handleMarkAsRead,
  ]);

  useEffect(() => {
    flushVisibleReadMessages();
  }, [flushVisibleReadMessages]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || isLoading || !conversationId || !user?._id) return;

    const unreadElements = container.querySelectorAll(
      '[data-unread-incoming="true"]'
    );
    if (unreadElements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        let hasNewVisible = false;

        entries.forEach((entry) => {
          const messageId = entry.target.dataset.messageId;
          if (!messageId) return;

          if (entry.isIntersecting) {
            if (!visibleUnreadIdsRef.current.has(messageId)) {
              visibleUnreadIdsRef.current.add(messageId);
              hasNewVisible = true;
            }
          } else {
            visibleUnreadIdsRef.current.delete(messageId);
          }
        });

        if (hasNewVisible) {
          flushVisibleReadMessages();
        }
      },
      {
        root: container,
        threshold: 0.5,
      }
    );

    unreadElements.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
    };
  }, [
    messages,
    isLoading,
    conversationId,
    user?._id,
    flushVisibleReadMessages,
  ]);
  if (!currentContact) {
    return (
      <main className="flex h-full min-h-0 w-full flex-1 items-center justify-center overflow-hidden bg-surface px-4 py-6 text-on-surface sm:px-8">
        <div className="flex w-full max-w-md flex-col items-center gap-5 text-center sm:gap-6">
          <img
            src="/images/talk-illustration.png"
            alt="Botanical TALK illustration"
            className="h-36 w-40 rounded-xl object-contain sm:h-44 sm:w-52"
          />

          <div className="flex flex-col gap-2">
            <h1 className="font-headline text-headline-md text-on-surface">
              Quiet room, ready for a good conversation.
            </h1>

            <p className="mx-auto max-w-sm font-body text-body-sm text-on-surface-variant">
              Select a contact from the left to pick up where you left off, or
              start a fresh thread with someone new.
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-surface text-on-surface">
      <header className="z-10 flex h-[68px] shrink-0 items-center justify-between gap-3 border-b border-outline-variant bg-surface px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <button
            onClick={() => setCurrentContact(null)}
            aria-label="Back to contacts"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary md:hidden"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>

          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full">
            <img
              src={
                currentContact.profilePic
                  ? currentContact.profilePic
                  : "https://img.icons8.com/nolan/1200/user-default.jpg"
              }
              alt={currentContact.username}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="truncate font-headline text-headline-sm text-on-surface">
              {currentContact.username}
            </h2>

            <span className="font-body text-body-sm text-on-surface-variant">
              Conversation
            </span>
          </div>
        </div>
      </header>

      {/* Messages */}
      <main
        ref={scrollContainerRef}
        className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-2 py-4 sm:px-4 sm:py-5"
      >
        {isLoading ? (
          <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-end gap-6 py-4">
            <div className="flex justify-start">
              <div className="flex w-3/4 max-w-sm animate-pulse flex-col gap-3 rounded-2xl rounded-bl-md bg-surface-container p-4">
                <div className="h-3 w-32 rounded-full bg-outline-variant/50" />
                <div className="h-3 w-48 max-w-full rounded-full bg-outline-variant/50" />
              </div>
            </div>

            <div className="flex justify-end">
              <div className="flex w-3/4 max-w-sm animate-pulse flex-col gap-3 rounded-2xl rounded-br-md bg-primary/10 p-4">
                <div className="h-3 w-40 rounded-full bg-primary/20" />
                <div className="h-3 w-24 rounded-full bg-primary/20" />
              </div>
            </div>

            <div className="flex justify-start">
              <div className="flex w-2/3 max-w-xs animate-pulse flex-col gap-3 rounded-2xl rounded-bl-md bg-surface-container p-4">
                <div className="h-3 w-28 rounded-full bg-outline-variant/50" />
              </div>
            </div>

            <div className="flex justify-end">
              <div className="flex w-3/4 max-w-sm animate-pulse flex-col gap-3 rounded-2xl rounded-br-md bg-primary/10 p-4">
                <div className="h-3 w-32 rounded-full bg-primary/20" />
              </div>
            </div>
          </div>
        ) : (
          <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-2">
            {messages.length === 0 ? (
              <div className="flex flex-1 items-center justify-center text-center">
                <div className="flex flex-col items-center gap-2">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-peach-bubble text-accent-text">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5"
                      aria-hidden="true"
                    >
                      <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
                    </svg>
                  </div>

                  <p className="font-title text-title-sm text-on-surface">
                    No messages yet
                  </p>

                  <p className="font-body text-body-sm text-outline">
                    Start the conversation with a message.
                  </p>
                </div>
              </div>
            ) : (
              messages.map((msg) => {
                const isUnreadIncoming =
                  String(msg.sender?._id || msg.sender) !== String(user?._id) &&
                  !msg.read;

                return (
                  <div
                    key={msg._id}
                    data-message-id={msg._id}
                    data-unread-incoming={isUnreadIncoming ? "true" : "false"}
                    className="w-full"
                  >
                    <Message message={msg} user={user} />
                  </div>
                );
              })
            )}
          </div>
        )}

        <div ref={bottomRef} />
      </main>

      {/* Message Input */}
      <footer className="shrink-0 border-t border-outline-variant bg-surface px-3 py-3 sm:px-5 sm:py-4">
        <div className="mx-auto flex w-full max-w-2xl items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-3 py-1 transition-colors duration-state-change focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") startConversation();
            }}
            placeholder={`Write a message to ${currentContact.username}...`}
            className="min-w-0 flex-1 border-0 bg-transparent px-1 py-2.5 font-body text-body-md text-on-surface outline-none placeholder:text-outline focus:ring-0"
          />

          <button
            type="button"
            onClick={startConversation}
            disabled={isSending}
            aria-label="Send message"
            className="flex shrink-0 items-center gap-1.5 rounded-full bg-primary px-4 py-2 font-label text-label-md text-on-primary transition-colors duration-state-change hover:bg-secondary active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span>Send</span>

            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M12 19V5" />
              <path d="m5 12 7-7 7 7" />
            </svg>
          </button>
        </div>
      </footer>
    </div>
  );
};

export default ChatWindow;
