import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
export const useMarkMessagesAsRead = (conversationId, contactId, userId) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (messageIds) => markMessagesAsRead(conversationId, messageIds),

    onSuccess: (result, messageIds) => {
      if (!result.ok || !result.data?.success) return;

      const updatedIds = new Set(
        (result.data?.data?.messageIds || messageIds || []).map(String)
      );
      if (updatedIds.size === 0) return;

      queryClient.setQueryData(queryKeys.messages(contactId), (oldData) => {
        const messages = oldData?.data?.data;

        if (!Array.isArray(messages)) return oldData;

        return {
          ...oldData,
          data: {
            ...oldData.data,
            data: messages.map((message) =>
              String(message.sender?._id ?? message.sender) !==
                String(userId) && updatedIds.has(String(message._id))
                ? { ...message, read: true }
                : message
            ),
          },
        };
      });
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
      }
    },
  });
};
