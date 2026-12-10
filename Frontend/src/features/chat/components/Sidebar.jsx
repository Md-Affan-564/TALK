import AddForm from "./AddForm";
import { useContacts } from "../hooks/useContact";
import { useAuthStore } from "../../auth/services/authStore";
import { useChatStore } from "../services/chatStore";

const Sidebar = ({ setLogout }) => {
  const user = useAuthStore((state) => state.user);

  const {
    email,
    setEmail,
    queryError,
    contacts,
    handleRemoveContact,
    isRemoving,
    formError,
    setError,
  } = useContacts();

  const currentContact = useChatStore((state) => state.currentContact);
  const setCurrentContact = useChatStore((state) => state.setCurrentContact);

  function formatMessageTime(date) {
    if (!date) return "";

    return new Date(date).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <aside className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-surface-container-low text-on-surface md:border-r md:border-outline-variant">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary">
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-[18px] w-[18px]"
              aria-hidden="true"
            >
              <path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2Z" />
            </svg>
          </div>

          <h1 className="font-headline text-headline-md tracking-tight text-primary">
            TALK
          </h1>
        </div>

        <button
          onClick={() => {
            setLogout(true);
          }}
          title="Logout"
          aria-label="Logout"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-terracotta-soft text-accent-text transition-colors duration-state-change hover:bg-accent hover:text-on-accent"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-[18px] w-[18px]"
            aria-hidden="true"
          >
            <path d="M10 17l5-5-5-5" />
            <path d="M15 12H3" />
            <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
          </svg>
        </button>
      </div>

      {/* User Profile */}
      <div className="mx-3 mb-3 flex items-center gap-2.5 rounded-md border border-outline-variant bg-surface-container-lowest p-2">
        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full">
          <img
            src={
              user.profilePic ||
              "https://img.icons8.com/nolan/1200/user-default.jpg"
            }
            alt={user.username}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-title text-title-sm text-on-surface">
            {user.username}
          </span>
          <span className="font-body text-body-sm text-primary">Signed in</span>
        </div>
      </div>

      {/* Conversations Heading */}
      <div className="px-4 pb-2 pt-1">
        <h2 className="font-label text-label-sm text-outline">Conversations</h2>
      </div>

      {/* Contact List */}
      <nav
        aria-label="Contacts"
        className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overscroll-contain px-2 pb-3"
      >
        {contacts.map((contact) => {
          const isActive = String(currentContact?._id) === String(contact._id);

          return (
            <div
              key={contact._id}
              onClick={() => {
                setCurrentContact(contact);
              }}
              className={`group flex min-w-0 cursor-pointer items-center gap-2 rounded-md border p-2 transition-colors duration-state-change ${
                isActive
                  ? "border-accent/40 bg-peach-bubble"
                  : "border-transparent hover:bg-surface-container"
              }`}
            >
              {/* Avatar */}
              <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full">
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
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <div className="flex items-center justify-between gap-1">
                  <div className="flex min-w-0 items-center gap-2">
                    <h3
                      className={`truncate font-title text-title-sm ${
                        isActive ? "text-on-peach-bubble" : "text-on-surface"
                      }`}
                    >
                      {contact.username}
                    </h3>

                    {Number(contact.unreadCount) > 0 && (
                      <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 font-label text-[10px] text-on-primary">
                        {Number(contact.unreadCount) > 99
                          ? "99+"
                          : Number(contact.unreadCount)}
                      </span>
                    )}
                  </div>

                  <span
                    className={`shrink-0 font-mono text-[10px] tabular-nums ${
                      isActive ? "text-primary" : "text-outline"
                    }`}
                  >
                    {contact.lastMessage
                      ? formatMessageTime(contact.lastMessage.createdAt)
                      : ""}
                  </span>
                </div>

                <div className="flex min-w-0 items-center justify-between gap-1">
                  <p
                    className={`truncate font-body text-body-sm ${
                      isActive ? "text-on-surface-variant" : "text-outline"
                    }`}
                  >
                    {contact.lastMessage
                      ? `${
                          String(contact.lastMessage.sender) ===
                          String(user._id)
                            ? "You"
                            : contact.username
                        }: ${contact.lastMessage.text}`
                      : "No messages yet"}
                  </p>

                  <button
                    onClick={async (e) => {
                      e.stopPropagation();

                      try {
                        setError("");
                        await handleRemoveContact(contact.contactId);

                        if (currentContact?._id === contact._id) {
                          setCurrentContact(null);
                        }
                      } catch (err) {
                        setError(err.message || "Could not remove contact");
                      }
                    }}
                    disabled={isRemoving}
                    title="Remove contact"
                    aria-label={`Remove ${contact.username}`}
                    className="shrink-0 rounded-md p-1 text-outline opacity-100 transition-colors hover:bg-error-container hover:text-error sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                    >
                      <path d="M3 6h18" />
                      <path d="M8 6V4h8v2" />
                      <path d="m19 6-1 14H6L5 6" />
                      <path d="M10 11v5M14 11v5" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {contacts.length === 0 && (
          <div className="flex flex-1 flex-col items-center justify-center px-5 text-center">
            <p className="font-title text-title-sm text-on-surface-variant">
              No conversations yet
            </p>
            <p className="mt-1 font-body text-body-sm text-outline">
              Add a contact to start chatting.
            </p>
          </div>
        )}
      </nav>

      {/* Add Contact */}
      <div className="shrink-0 border-t border-outline-variant p-3">
        <AddForm />
      </div>
    </aside>
  );
};

export default Sidebar;
