import { useEffect } from "react";
import socket from "./socket";
import { useContactMessageListener } from "../features/chat/services/chatQueries";

function SocketManager({ user }) {
  useContactMessageListener();

  useEffect(() => {
    if (!user?._id) return;

    function onConnect() {
      console.log("[0] client socket up:", socket.id);
    }

    function onConnectError(err) {
      console.log("[0!] connect_error:", err.message);
    }

    socket.on("connect", onConnect);
    socket.on("connect_error", onConnectError);
    socket.connect();

    return () => {
      socket.off("connect", onConnect);
      socket.off("connect_error", onConnectError);
      socket.disconnect();
    };
  }, [user?._id]);

  return null;
}

export default SocketManager;
