import React from "react";
import { CheckCheck } from "lucide-react";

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

        <div className="flex items-center justify-end gap-1">
          <span className="font-mono text-[10px] tabular-nums text-on-surface-variant">
            {new Date(message.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>

          {isOwnMessage && (
            <CheckCheck
              size={14}
              className={message.read ? "text-blue-500" : "text-gray-500"}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Message;
