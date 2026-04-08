import { useState, useEffect, useRef } from "react";
import "./App.css";

type Message = {
  username: string;
  text: string;
  time: string;
};

function App() {
  const socketRef = useRef<WebSocket | null>(null);

  const [message, setMessage] = useState<string>("");
  const [chat, setChat] = useState<Message[]>([]);

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:5000");

    ws.onopen = () => {
      console.log("connected to websocket server");
    };

    ws.onmessage = (event: MessageEvent) => {
      const parsed: Message = JSON.parse(event.data); // ✅ FIXED
      setChat((prev) => [...prev, parsed]);
    };

    ws.onclose = () => {
      console.log("Chat closed");
    };

    socketRef.current = ws;

    return () => {
      ws.close();
    };
  }, []);

  const sendMessage = () => {
    const socket = socketRef.current;

    if (!socket || socket.readyState !== WebSocket.OPEN) return;
    if (!message.trim()) return;

    const msg: Message = {
      username: "Chinmay",
      text: message,
      time: new Date().toLocaleTimeString(),
    };

    socket.send(JSON.stringify(msg)); // ✅ FIXED
    setMessage("");
  };

  return (
    <div className="h-screen flex flex-col bg-gray-100">
  
      <div className="bg-blue-600 text-white p-4 text-lg font-semibold shadow">
        WebSocket Chat
      </div>

  
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {chat.map((msg, index) => (
          <div
            key={index}
            className={`flex ${
              msg.username === "Chinmay"
                ? "justify-end"
                : "justify-start"
            }`}
          >
            <div
              className={`max-w-xs px-4 py-2 rounded-2xl shadow ${
                msg.username === "Chinmay"
                  ? "bg-blue-500 text-white"
                  : "bg-white text-black"
              }`}
            >
              <div className="text-xs opacity-70">
                {msg.username}
              </div>
              <div className="text-sm">{msg.text}</div>
              <div className="text-[10px] text-right opacity-60">
                {msg.time}
              </div>
            </div>
          </div>
        ))}
      </div>


      <div className="p-4 bg-white flex gap-2 border-t">
        <input
          className="flex-1 border rounded-full px-4 py-2"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type a message..."
        />

        <button
          onClick={sendMessage}
          className="bg-blue-600 text-white px-5 py-2 rounded-full"
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default App;