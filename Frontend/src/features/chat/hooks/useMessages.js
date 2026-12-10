import {
  useMarkMessagesAsRead,
  useMessagesQuery,
  useSendMessageMutation,
} from "../services/chatQueries";
import { useAuthStore } from "../../auth/services/authStore";

export const useMessages = (contactId) => {
  const messageQuery = useMessagesQuery(contactId);
  const sendMessageMutation = useSendMessageMutation();
  const userId = useAuthStore((state) => state.user?._id);
  const conversationId = messageQuery.data?.data?.conversationId;
  const markMessagesAsReadMutation = useMarkMessagesAsRead(
    conversationId,
    contactId,
    userId
  );
  async function handleSendMessage(payload) {
    const result = await sendMessageMutation.mutateAsync(payload);
    if (!result.ok || !result.data.success) {
      throw new Error(result.data?.message || "Failed to send message");
    }
    return result;
  }

  async function handleMarkAsRead(messageIds) {
    if (!conversationId) return;
    if (Array.isArray(messageIds) && messageIds.length === 0) return;
    await markMessagesAsReadMutation.mutateAsync(messageIds);
  }
  return {
    handleMarkAsRead,
    isMarkingAsRead: markMessagesAsReadMutation.isPending,
    handleSendMessage,
    isLoading: messageQuery.isLoading,
    isSending: sendMessageMutation.isPending,
    messages: messageQuery.data?.data?.data || [],
    conversationId: messageQuery.data?.data?.conversationId,
  };
};
