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
        if (!oldData?.data?.data) return oldData;

        const alreadyExists = oldData.data.data.some(
          (msg) => String(msg._id) === String(newMessage._id)
        );

        if (alreadyExists) return oldData;

        return {
          ...oldData,
          data: {
            ...oldData.data,
            data: [...oldData.data.data, newMessage],
          },
        };
      });

      // Refresh Sidebar data
      queryClient.invalidateQueries({
        queryKey: queryKeys.contacts(),
      });
    }

    function handleMessagesRead(payload) {
      if (!payload?.readerId || String(payload.readerId) === String(userId)) {
        return;
      }

      const hasMessageIds = Array.isArray(payload.messageIds);
      if (hasMessageIds && payload.messageIds.length === 0) {
        return;
      }

      const readIdSet = hasMessageIds
        ? new Set(payload.messageIds.map(String))
        : null;

      queryClient.setQueryData(queryKeys.messages(contactId), (oldData) => {
        if (!oldData?.data?.data) return oldData;
        return {
          ...oldData,
          data: {
            ...oldData.data,
            data: oldData.data.data.map((message) => {
              const isOwnMessage =
                String(message.sender?._id || message.sender) ===
                String(userId);
              const isTargeted =
                !readIdSet || readIdSet.has(String(message._id));

              return isOwnMessage && isTargeted
                ? { ...message, read: true }
                : message;
            }),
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
  }, [conversationId, contactId, queryClient, userId]);
};
