import React from "react";
import AddForm from "./AddForm";
import apiRequest from "../../services/api";
import { useNavigate } from "react-router-dom";

const Sidebar = ({
  email,
  currentContact,
  setCurrentContact,
  setEmail,
  setError,
  error,
  contacts,
  getContacts,
  user,
  setUser,
}) => {
  const navigate = useNavigate();

  function formatMessageTime(date) {
    if (!date) return "";

    return new Date(date).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  async function handleRemoveContact(contactId) {
    try {
      setError("");

      const response = await apiRequest(
        "DELETE",
        {},
        `/api/contact/${contactId}`
      );

      if (!response.ok) {
        return setError(response.data.message);
      }

      if (currentContact?.contactId === contactId) {
        setCurrentContact(null);
      }

      await getContacts();
    } catch (err) {
      console.log(err.message);
      setError("Could not remove contact");
    }
  }

  async function handleLogout() {
    try {
      setError("");

      const response = await apiRequest("POST", {}, "/api/auth/logout");

      console.log("Logout response:", response);

      if (!response.data.success) {
        return setError(response.data.message);
      }

      setUser(null);
      navigate("/login", { replace: true });
    } catch (err) {
      console.log(err.message);
      setError("something went wrong cannot logout");
    }
  }

  return (
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-panel text-white sm:rounded-xl sm:border sm:border-border">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-4 sm:px-5">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Talk
        </h1>

        <button
          onClick={handleLogout}
          className="rounded-lg px-3 py-2 text-xs font-medium text-muted transition hover:bg-danger/10 hover:text-danger"
        >
          Logout
        </button>
      </div>

      {/* User Profile */}
      <div className="flex items-center gap-3 border-b border-border px-4 py-4 sm:px-5">
        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full bg-surface">
          <img
            src={
              user.profilePic ||
              "https://img.icons8.com/nolan/1200/user-default.jpg"
            }
            alt={user.username}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted">Signed in as</p>
          <h2 className="truncate text-sm font-semibold">{user.username}</h2>
        </div>
      </div>

      {/* Chats Heading */}
      <div className="flex items-center justify-between px-4 pb-3 pt-5 sm:px-5">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-muted">
          Messages
        </h2>

        <span className="rounded-full bg-surface px-2.5 py-1 text-xs text-muted">
          {contacts.length}
        </span>
      </div>

      {/* Contact List */}
      <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overscroll-contain px-2">
        {contacts.map((contact) => {
          return (
            <div
              key={contact._id}
              onClick={() => {
                setCurrentContact(contact);
                navigate("/");
              }}
              className={`group flex min-w-0 cursor-pointer items-center gap-3 rounded-xl px-3 py-3 transition-colors ${
                currentContact?._id === contact._id
                  ? "bg-foreground/10"
                  : "hover:bg-surface"
              }`}
            >
              {/* Avatar */}
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-surface">
                <img
                  src={
                    contact.profilePic ||
                    "https://img.icons8.com/nolan/1200/user-default.jpg"
                  }
                  alt={contact.username}
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Contact Details */}
              <div className="min-w-0 flex-1 border-b border-border/60 pb-3 group-last:border-b-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate text-sm font-semibold text-white">
                    {contact.username}
                  </h3>

                  <span className="shrink-0 text-[10px] text-muted">
                    {contact.lastMessage
                      ? formatMessageTime(contact.lastMessage.createdAt)
                      : ""}
                  </span>
                </div>

                <div className="mt-1 flex items-center justify-between gap-2">
                  <p className="truncate text-xs text-muted">
                    {contact.lastMessage
                      ? `${
                          contact.lastMessage.sender === user._id
                            ? "You"
                            : contact.username
                        }: ${contact.lastMessage.text}`
                      : "No messages yet"}
                  </p>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveContact(contact.contactId);
                    }}
                    title="Remove contact"
                    className="shrink-0 rounded-md px-2 py-1 text-[10px] text-muted opacity-100 transition hover:bg-danger/10 hover:text-danger sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {contacts.length === 0 && (
          <div className="flex flex-1 flex-col items-center justify-center px-5 text-center">
            <p className="text-sm font-medium text-muted">
              No conversations yet
            </p>
            <p className="mt-1 text-xs text-muted/70">
              Add a contact to start chatting.
            </p>
          </div>
        )}
      </div>

      {/* Add Contact */}
      <div className="shrink-0 border-t border-border p-4 sm:p-5">
        <AddForm
          email={email}
          error={error}
          setError={setError}
          setEmail={setEmail}
          getContacts={getContacts}
        />
      </div>
    </div>
  );
};

export default Sidebar;
