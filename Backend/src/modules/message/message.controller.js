const {
  getMessages,
  sendMessage,
  fetchMessage,
  markMessagesAsRead,
} = require("./message.service");
const { isParticipant } = require("../conversation/conversation.service");
const { incrementUnreadCount } = require("../contact/contact.service");

const sendMessageController = async (req, res) => {
  try {
    const senderId = req.user._id;
    const { text, receiverId } = req.body;
    const result = await sendMessage(senderId, receiverId, text);

    if (result.success) {
      await incrementUnreadCount(senderId, receiverId);

      const io = req.app.get("io");
      const conversationId = String(result.data.conversation);

      // Both participants in the open conversation get the message
      io.to(conversationId).emit("new-message", result.data);

      // Receiver: bump sidebar badge (client decides if chat is open)
      io.to(`user:${receiverId}`).emit("contact-message", {
        senderId: String(senderId),
        conversationId,
        message: result.data,
      });

      // Sender: update their own sidebar preview instantly (no badge bump —
      // client guard sees currentConversationId === conversationId)
      io.to(`user:${senderId}`).emit("contact-message", {
        senderId: String(receiverId),
        conversationId,
        message: result.data,
      });
    }
    return res.status(result.statusCode).json(result);
  } catch (err) {
    console.log(err.message);
    return res.status(500).json({
      success: false,
      statusCode: 500,
      message: "internal server error",
    });
  }
};
const markMessageAsReadController = async (req, res) => {
  try {
    const conversationId = req.params.conversationId;
    const messageIds = req.body?.messageIds;

    const result = await markMessagesAsRead(
      req.user._id,
      conversationId,
      messageIds
    );

    if (!result.success) {
      return res.status(result.statusCode).json(result);
    }

    if (result.data?.messageIds?.length > 0) {
      const io = req.app.get("io");

      io.to(String(conversationId)).emit("messages-read", {
        readerId: String(req.user._id),
        messageIds: result.data.messageIds,
      });
    }
    return res.status(result.statusCode).json(result);
  } catch (err) {
    console.log(err.message);

    return res.status(500).json({
      success: false,
      statusCode: 500,
      message: "internal server error",
    });
  }
};
const fetchMessageController = async (req, res) => {
  try {
    const senderId = req.user._id;
    const receiverId = req.query.receiverId;

    const result = await fetchMessage(senderId, receiverId);

    return res.status(result.statusCode).json(result);
  } catch (err) {
    console.log(err.message);
    return res.status(500).json({
      success: false,
      statusCode: 500,
      message: "internal server error",
    });
  }
};

const getMessageController = async (req, res) => {
  try {
    const conversationId = req.params.conversationId;
    if (!(await isParticipant(conversationId, req.user._id))) {
      return res.status(403).json({
        success: false,
        statusCode: 403,
        message: "Conversation not found or access denied",
      });
    }
    const result = await getMessages(conversationId);

    return res.status(result.statusCode).json(result);
  } catch (err) {
    console.log(err.message);
    return res.status(500).json({
      success: false,
      statusCode: 500,
      message: "internal server error",
    });
  }
};

module.exports = {
  fetchMessageController,
  sendMessageController,
  getMessageController,
  markMessageAsReadController,
};
