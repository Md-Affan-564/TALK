import React, { useState } from "react";
import Message from "./Message";
import apiRequest from "../../services/api";

const ChatWindow = ({
  currentContact,
  setCurrentContact,
  messages,
  setMessages,
  user,
  setError,
}) => {
  // State
  const [input, setInput] = useState("");
  const [inProgress, setInProgress] = useState(false);

  // Handlers
  async function startConversation() {
    try {
      setInProgress(true);

      const conversation = await apiRequest(
        "POST",
        { text: input, receiverId: currentContact._id },
        "/api/message"
      );

      if (!conversation.data.success) {
        setError(conversation.data.messagae);
        setInProgress(false);

        return;
      }

      setInput("");
    } catch (err) {
      console.log(err.message);
      setError("something went wrong");
    } finally {
      setInProgress(false);
    }
  }

  // Empty State
  if (!currentContact) {
    return (
      <main className="flex h-full min-h-0 w-full flex-1 items-center justify-center overflow-hidden bg-surface px-4 py-6 text-on-surface sm:px-8">
        <div className="flex w-full max-w-md flex-col items-center gap-5 text-center sm:gap-6">
          {/* Illustration */}
          <img
            src="/images/talk-illustration.png"
            alt="Botanical TALK illustration"
            className="h-36 w-40 rounded-xl object-contain sm:h-44 sm:w-52"
          />

          {/* Heading and Description */}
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
      {/* Conversation Header */}
      <header className="z-10 flex h-[68px] shrink-0 items-center justify-between gap-3 border-b border-outline-variant bg-surface px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          {/* Mobile Back Button */}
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

          {/* Contact Avatar */}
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

          {/* Contact Details */}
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
      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-2 py-4 sm:px-4 sm:py-5">
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-2">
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
            messages.map((msg) => (
              <div key={msg._id} className="w-full">
                <Message message={msg} user={user} />
              </div>
            ))
          )}
        </div>
      </main>

      {/* Message Input */}
      <footer className="shrink-0 border-t border-outline-variant bg-surface px-3 py-3 sm:px-5 sm:py-4">
        <div className="mx-auto flex w-full max-w-2xl items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-3 py-1 transition-colors duration-state-change focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
          <input
            type="text"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key !== "Enter") {
                return;
              }
              if (input.trim() === "") return;
              if (inProgress) return;
              startConversation();
            }}
            placeholder={`Write a message to ${currentContact.username}...`}
            className="min-w-0 flex-1 border-0 bg-transparent px-1 py-2.5 font-body text-body-md text-on-surface outline-none placeholder:text-outline focus:ring-0"
          />

          <button
            type="button"
            onClick={() => {
              if (input.trim() === "") return;
              if (inProgress) return;
              startConversation();
            }}
            disabled={inProgress}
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
