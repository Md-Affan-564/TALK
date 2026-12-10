const userModel = require("../../models/user.model");
const contactModel = require("../../models/contact.model");
const conversationModel = require("../../models/conversation.model");
async function removeContact(userId, contactId) {
  try {
    const contact = await contactModel.findOneAndDelete({
      _id: contactId,
      $or: [{ owner: userId }, { receiver: userId }],
    });

    if (!contact) {
      return {
        success: false,
        statusCode: 404,
        message: "contact not found",
      };
    }

    return {
      success: true,
      statusCode: 200,
      message: "contact removed successfully",
    };
  } catch (error) {
    console.log("removeContact error:", error.message);

    return {
      success: false,
      statusCode: 500,
      message: "internal server error",
    };
  }
}
const addContact = async (userId, email) => {
  try {
    const receiver = await userModel.findOne({ email });
    if (!receiver) {
      return {
        success: false,
        message: "user not found",
        statusCode: 404,
      };
    }
    if (userId === receiver._id.toString()) {
      return {
        success: false,
        message: "cannot add yourself",
        statusCode: 400,
      };
    }
    const duplicateCheck = await contactModel.find({
      $or: [
        { owner: userId, receiver: receiver._id },
        { owner: receiver._id, receiver: userId },
      ],
    });
    if (duplicateCheck.length > 0) {
      return {
        success: false,
        message: "duplicate contact found/contact already exists",
        statusCode: 409,
      };
    }
    const contact = await contactModel.create({
      owner: userId,
      receiver: receiver._id,
    });
    const conversation = await conversationModel.create({
      participants: [userId, receiver._id],
    });
    return {
      success: true,
      data: contact,
      statusCode: 201,
    };
  } catch (error) {
    console.log(error.messaeg);
    return {
      success: false,
      message: "internal server error",
      statusCode: 500,
    };
  }
};
const decrementUnreadCount = async (userId, otherUserId, count, session) => {
  if (count <= 0) return;

  const contact = await contactModel
    .findOne({
      $or: [
        { owner: userId, receiver: otherUserId },
        { owner: otherUserId, receiver: userId },
      ],
    })
    .session(session);

  if (!contact) {
    throw new Error("Contact not found");
  }

  const unreadField =
    String(contact.owner) === String(userId)
      ? "unreadByOwner"
      : "unreadByReceiver";

  await contactModel.updateOne(
    { _id: contact._id },
    [
      {
        $set: {
          [unreadField]: {
            $max: [0, { $subtract: [`$${unreadField}`, count] }],
          },
        },
      },
    ],
    { session, updatePipeline: true }
  );
};
const incrementUnreadCount = async (senderId, receiverId) => {
  const contact = await contactModel.findOne({
    $or: [
      { owner: senderId, receiver: receiverId },
      { owner: receiverId, receiver: senderId },
    ],
  });

  if (!contact) {
    console.log("CONTACT NOT FOUND");
    return;
  }

  const unreadField =
    String(contact.owner) === String(receiverId)
      ? "unreadByOwner"
      : "unreadByReceiver";

  const result = await contactModel.updateOne(
    { _id: contact._id },
    { $inc: { [unreadField]: 1 } }
  );

  const updatedContact = await contactModel.findById(contact._id);
};

const getContacts = async (userId) => {
  try {
    const contacts = await contactModel
      .find({
        $or: [{ owner: userId }, { receiver: userId }],
      })
      .populate("owner", "username email profilePic")
      .populate("receiver", "username email profilePic");
    const updatedContacts = await Promise.all(
      contacts.map(async (contact) => {
        const conversation = await conversationModel
          .findOne({
            $and: [
              { participants: contact.owner._id },
              { participants: contact.receiver._id },
              { deletedBy: { $ne: userId } },
            ],
          })
          .populate("lastMessage");
        return {
          ...contact.toObject(),
          lastMessage: conversation?.lastMessage || null,
        };
      })
    );
    return {
      statusCode: 200,
      success: true,
      data: updatedContacts,
    };
  } catch (error) {
    return {
      statusCode: 500,
      success: false,
      message: "internal server error",
    };
  }
};

module.exports = {
  addContact,
  getContacts,
  incrementUnreadCount,
  decrementUnreadCount,
  removeContact,
};
