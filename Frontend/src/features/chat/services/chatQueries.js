import { useEffect } from "react";
import socket from "../../../services/socket";
import { useAuthStore } from "../../auth/services/authStore";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useChatStore } from "./chatStore";
import {
  getContacts,
  getMessages,
  sendMessage,
  removeContact,
  addContact,
  markMessagesAsRead,
} from "./chatApi";
export const queryKeys = {
  all: ["chats"],
  contacts: () => [...queryKeys.all, "contacts"],
  messages: (contactId) => [...queryKeys.all, "messages", contactId],
};

export const useContactsQuery = () => {
  return useQuery({
    queryKey: queryKeys.contacts(),
    queryFn: getContacts,
  });
};

export const useContactMessageListener = () => {
  const queryClient = useQueryClient();
  const userId = useAuthStore((state) => state.user?._id);
  const currentConversationId = useChatStore(
    (state) => state.currentConversationId
  );

  useEffect(() => {
    if (!userId) return;

    const handleContactMessage = ({ senderId, conversationId, message }) => {
      queryClient.setQueryData(queryKeys.contacts(), (oldData) => {
        const contacts = oldData?.data?.data;
        if (!Array.isArray(contacts)) return oldData;

        return {
          ...oldData,
          data: {
            ...oldData.data,
            data: contacts.map((contact) => {
              if (String(contact._id) !== String(senderId)) return contact;

              const isOwnMessage =
                String(message.sender?._id || message.sender) ===
                String(userId);

              if (isOwnMessage) {
                // Sender side — only refresh the preview, never bump the badge
                return { ...contact, lastMessage: message };
              }

              const isOpenChat =
                currentConversationId != null &&
                String(currentConversationId) === String(conversationId);

              return {
                ...contact,
                lastMessage: message,
                unreadCount: isOpenChat
                  ? contact.unreadCount || 0
                  : (contact.unreadCount || 0) + 1,
              };
            }),
          },
        };
      });
    };

    socket.on("contact-message", handleContactMessage);
    return () => socket.off("contact-message", handleContactMessage);
  }, [userId, queryClient, currentConversationId]);
};

export const useMarkMessagesAsRead = (conversationId, contactId, userId) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (messageIds) => markMessagesAsRead(conversationId, messageIds),

    onSuccess: (result, messageIds) => {
      if (!result.ok || !result.data?.success) return;

      const messageIdsFromServer = result.data?.data?.messageIds || [];
      const modifiedCount = result.data?.data?.modifiedCount ?? 0;

      // Always update messages cache — idempotent, marks everything that's now read
      const idSet = new Set(
        (messageIdsFromServer.length
          ? messageIdsFromServer
          : messageIds || []
        ).map(String)
      );
      if (idSet.size > 0) {
        queryClient.setQueryData(queryKeys.messages(contactId), (oldData) => {
          const messages = oldData?.data?.data;
          if (!Array.isArray(messages)) return oldData;
          return {
            ...oldData,
            data: {
              ...oldData.data,
              data: messages.map((message) =>
                String(message.sender?._id ?? message.sender) !==
                  String(userId) && idSet.has(String(message._id))
                  ? { ...message, read: true }
                  : message
              ),
            },
          };
        });
      }

      // Decrement ONLY by modifiedCount — the actual server-side delta
      if (modifiedCount > 0) {
        queryClient.setQueryData(queryKeys.contacts(), (oldData) => {
          const contacts = oldData?.data?.data;
          if (!Array.isArray(contacts)) return oldData;
          return {
            ...oldData,
            data: {
              ...oldData.data,
              data: contacts.map((contact) =>
                String(contact._id) === String(contactId)
                  ? {
                      ...contact,
                      unreadCount: Math.max(
                        0,
                        (contact.unreadCount || 0) - modifiedCount
                      ),
                    }
                  : contact
              ),
            },
          };
        });
      }

      // Server is now authoritative — reconcile in background
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: queryKeys.contacts() });
      }, 800);
    },
  });
};

export const useMessagesQuery = (contactId) => {
  return useQuery({
    queryKey: queryKeys.messages(contactId),
    queryFn: () => {
      return getMessages(contactId);
    },
    enabled: !!contactId,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });
};
export const useRemoveContactMutation = () => {
  return useMutation({
    mutationFn: removeContact,
  });
};

export const useAddContactMutation = () => {
  return useMutation({
    mutationFn: addContact,
  });
};
export const useSendMessageMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: sendMessage,

    onSuccess: (result, variables) => {
      if (result.ok && result.data?.success) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.messages(variables.receiverId),
        });

        queryClient.invalidateQueries({
          queryKey: queryKeys.contacts(),
        });
      }
    },
  });
};
