import React, { useEffect, useState } from "react";
import Sidebar from "./Sidebar";
import ChatWindow from "./ChatWindow";
import socket from "../../../services/socket";
import Logout from "../../auth/components/Logout";
import { useChatStore } from "../services/chatStore";
import useAuth from "../../../Hooks/useAuth";
import Loading from "../../../components/Loading";

const Home = () => {
  const { user, loading } = useAuth();

  const [logout, setLogout] = useState(false);

  const currentContact = useChatStore((state) => state.currentContact);
  const setCurrentContact = useChatStore((state) => state.setCurrentContact);

  useEffect(() => {
    function handleConnect() {
      console.log("SOCKET CONNECTED:", socket.id);
    }

    function handleConnectError(err) {
      console.log("SOCKET ERROR:", err.message);
    }

    socket.on("connect", handleConnect);
    socket.on("connect_error", handleConnectError);

    if (socket.connected) handleConnect();

    return () => {
      socket.off("connect", handleConnect);
      socket.off("connect_error", handleConnectError);
    };
  }, []);

  if (loading) return <Loading />;

  return (
    <>
      <div className="flex h-dvh w-full overflow-hidden bg-background text-white md:gap-4 md:p-4">
        <div
          className={`${
            currentContact ? "hidden" : "flex"
          } w-full md:flex md:w-1/4 md:min-w-[280px] md:max-w-[360px]`}
        >
          <Sidebar setLogout={setLogout} />
        </div>

        <div
          className={`${
            currentContact ? "flex" : "hidden"
          } w-full min-w-0 md:flex md:flex-1`}
        >
          <ChatWindow
            user={user}
            currentContact={currentContact}
            setCurrentContact={setCurrentContact}
          />
        </div>
      </div>

      {logout && <Logout setLogout={setLogout} />}
    </>
  );
};

export default Home;
