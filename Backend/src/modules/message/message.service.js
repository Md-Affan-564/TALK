const messageModel = require("../../models/message.model");
const conversationModel = require("../../models/conversation.model");
const {
  getConversation,
  getOrCreateConversation,
  isParticipant,
} = require("../conversation/conversation.service");

async function saveMessage(conversation, sender, text) {
  try {
    const message = await messageModel.create({
      conversation,
      sender,
      text,
    });
    return {
      success: true,
      statusCode: 201,
      data: message,
    };
  } catch (err) {
    console.log(err.message);
    return {
      success: false,
      statusCode: 500,
      message: "internal server error",
    };
  }
}

async function getMessages(conversation) {
  try {
    const messages = await messageModel
      .find({ conversation })
      .sort({ createdAt: 1 });
    return {
      success: true,
      statusCode: 200,
      data: messages,
    };
  } catch (err) {
    console.log(err.message);
    return {
      success: false,
      statusCode: 500,
      message: "internal server error",
    };
  }
}
async function sendMessage(sender, receiver, text) {
  try {
    const conversation = await getOrCreateConversation(sender, receiver);
    if (!conversation.success) {
      return conversation;
    }
    const result = await saveMessage(conversation.data._id, sender, text);
    if (!result.success) {
      return result;
    }
    const updateLastMsg = await conversationModel.updateOne(
      { _id: conversation.data._id },
      { lastMessage: result.data._id }
    );
    return result;
  } catch (err) {
    console.log(err.message);
    return {
      success: false,
      statusCode: 500,
      message: "internal server error",
    };
  }
}

async function markMessagesAsRead(userId, conversationId, messageIds) {
  try {
    if (!(await isParticipant(conversationId, userId))) {
      return {
        statusCode: 403,
        message: "unauthorized request",
        success: false,
      };
    }

    const filter = {
      conversation: conversationId,
      sender: { $ne: userId },
      read: false,
    };

    if (Array.isArray(messageIds) && messageIds.length > 0) {
      filter._id = { $in: messageIds };
    }

    const unreadDocs = await messageModel.find(filter).select("_id").lean();
    const updatedIds = unreadDocs.map((doc) => String(doc._id));

    if (updatedIds.length === 0) {
      return {
        success: true,
        statusCode: 200,
        data: { modifiedCount: 0, messageIds: [] },
      };
    }

    const markedMessages = await messageModel.updateMany(
      { _id: { $in: updatedIds }, read: false },
      {
        $set: {
          read: true,
        },
      }
    );
    if (!markedMessages.acknowledged) {
      return {
        success: false,
        statusCode: 500,
        message: "could'nt update the messages",
      };
    }
    return {
      success: true,
      statusCode: 200,
      data: { ...markedMessages, messageIds: updatedIds },
    };
  } catch (error) {
    console.log(error.message);
    return {
      success: false,
      statusCode: 500,
      message: "internal server error",
    };
  }
}

async function fetchMessage(sender, receiver) {
  try {
    const conversation = await getConversation(sender, receiver);
    if (!conversation.success) {
      return conversation;
    }
    const result = await getMessages(conversation.data._id);
    return { ...result, conversationId: conversation.data._id };
  } catch (err) {
    console.log(err.message);
    return {
      success: false,
      statusCode: 500,
      message: "internal server error",
    };
  }
}

module.exports = {
  saveMessage,
  getMessages,
  sendMessage,
  markMessagesAsRead,
  fetchMessage,
};
