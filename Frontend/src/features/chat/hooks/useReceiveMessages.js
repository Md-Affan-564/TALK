import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import socket from "../../../services/socket";
import { queryKeys } from "../services/chatQueries";
import { useAuthStore } from "../../auth/services/authStore";

export const useReceiveMessages = (conversationId, contactId) => {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?._id);
  useEffect(() => {
    if (!conversationId || !contactId) return;

    function handleNewMessage(newMessage) {
      queryClient.setQueryData(queryKeys.messages(contactId), (oldData) => {
        if (!oldData) return oldData;

        return {
          ...oldData,
          data: {
            ...oldData.data,
            data: [...oldData.data.data, newMessage],
          },
        };
      });
    }

    function handleMessagesRead() {
      queryClient.setQueryData(queryKeys.messages(contactId), (oldData) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          data: {
            ...oldData.data,
            data: oldData.data.data.map((message) =>
              String(message.sender?._id || message.sender) !== String(userId)
                ? { ...message, read: true }
                : message
            ),
          },
        };
      });
    }

    socket.on("new-message", handleNewMessage);
    socket.on("messages-read", handleMessagesRead);

    return () => {
      socket.off("new-message", handleNewMessage);
      socket.off("messages-read", handleMessagesRead);
    };
  }, [conversationId, contactId, queryClient]);
};
