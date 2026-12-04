import apiRequest from "../../../services/api";

export const getContacts = () => {
  return apiRequest("GET", {}, "/api/contact");
};

export const getMessages = (contactId) => {
  return apiRequest("GET", null, `/api/message?receiverId=${contactId}`);
};

export const sendMessage = (payload) => {
  return apiRequest("POST", payload, "/api/message");
};

export const removeContact = (contactId) => {
  return apiRequest("DELETE", {}, `/api/contact/${contactId}`);
};
export const markMessagesAsRead = (conversationId, messageIds) => {
  return apiRequest(
    "PATCH",
    Array.isArray(messageIds) ? { messageIds } : {},
    `/api/message/${conversationId}/read`
  );
};
export const addContact = (email) => {
  return apiRequest("POST", { email }, "/api/contact");
};
