import React from "react";

const Message = ({ message, user }) => {
  const isOwnMessage =
    String(message.sender?._id || message.sender) === String(user._id);

  return (
    <div
      className={`flex w-full ${
        isOwnMessage ? "justify-end" : "justify-start"
      }`}
    >
      <div
        className={`flex w-fit max-w-[85%] flex-col gap-1 rounded-lg px-3 py-2 sm:max-w-[75%] ${
          isOwnMessage
            ? "rounded-br-sm bg-sage-bubble text-on-sage-bubble"
            : "rounded-bl-sm bg-peach-bubble text-on-peach-bubble"
        }`}
      >
        <p className="break-words whitespace-pre-wrap font-body text-body-md leading-relaxed">
          {message.text}
        </p>

        <p
          className={`self-end font-mono text-[10px] tabular-nums ${
            isOwnMessage ? "text-on-surface-variant" : "text-on-surface-variant"
          }`}
        >
          {new Date(message.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      </div>
    </div>
  );
};

export default Message;
