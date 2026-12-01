import { useState, useEffect, useRef } from "react";
import { createSocket } from "../socket";

function Chat({ user, onLogout }) {
  const [socket, setSocket] = useState(null);
  const [room, setRoom] = useState("general");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUser, setTypingUser] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const s = createSocket(user.token);
    setSocket(s);

    s.on("connect", () => {
      s.emit("join_room", room);
    });

    s.on("previous_messages", (msgs) => setMessages(msgs));
    s.on("receive_message", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });
    s.on("online_users", (users) => setOnlineUsers(users));
    s.on("user_typing", (username) => {
      if (username !== user.username) setTypingUser(username);
    });
    s.on("user_stop_typing", () => setTypingUser(null));

    return () => s.disconnect();
  }, [user.token]);

  useEffect(() => {
    if (socket) {
      socket.emit("join_room", room);
      setMessages([]);
    }
  }, [room]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!message.trim() || !socket) return;

    socket.emit("send_message", { room, content: message });
    socket.emit("stop_typing", room);
    setMessage("");
  };

  const handleTyping = (e) => {
    setMessage(e.target.value);
    if (socket) {
      socket.emit("typing", room);
    }
  };

  return (
    <div style={styles.container}>
      {/* Sidebar */}
      <div style={styles.sidebar}>
        <div style={styles.header}>
          <h3>Chat Rooms</h3>
          <button onClick={onLogout} style={styles.logoutBtn}>
            Logout
          </button>
        </div>

        <div style={styles.roomList}>
          {["general", "random", "tech", "gaming"].map((r) => (
            <div
              key={r}
              onClick={() => setRoom(r)}
              style={{
                ...styles.roomItem,
                background: room === r ? "#3b82f6" : "transparent",
              }}
            >
              # {r}
            </div>
          ))}
        </div>

        <div style={styles.onlineSection}>
          <h4>Online ({onlineUsers.length})</h4>
          {onlineUsers.map((u) => (
            <div key={u} style={styles.onlineUser}>
              <span style={styles.dot}></span> {u}
            </div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div style={styles.chatArea}>
        <div style={styles.chatHeader}>
          <h2>#{room}</h2>
          <span>Logged in as {user.username}</span>
        </div>

        <div style={styles.messages}>
          {messages.map((msg, i) => (
            <div
              key={i}
              style={{
                ...styles.message,
                alignSelf:
                  msg.username === user.username ? "flex-end" : "flex-start",
                background:
                  msg.username === user.username ? "#3b82f6" : "#1e293b",
              }}
            >
              <div style={styles.msgUser}>{msg.username}</div>
              <div>{msg.content}</div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {typingUser && (
          <div style={styles.typing}>{typingUser} is typing...</div>
        )}

        <form onSubmit={sendMessage} style={styles.inputArea}>
          <input
            type="text"
            value={message}
            onChange={handleTyping}
            placeholder="Type a message..."
            style={{ flex: 1 }}
          />
          <button type="submit" style={styles.sendBtn}>
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    height: "100vh",
  },
  sidebar: {
    width: "260px",
    background: "#1e293b",
    display: "flex",
    flexDirection: "column",
    borderRight: "1px solid #334155",
  },
  header: {
    padding: "16px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "1px solid #334155",
  },
  logoutBtn: {
    background: "#ef4444",
    color: "white",
    fontSize: "12px",
    padding: "6px 10px",
  },
  roomList: {
    padding: "12px",
    flex: 1,
  },
  roomItem: {
    padding: "10px 12px",
    borderRadius: "8px",
    cursor: "pointer",
    marginBottom: "4px",
  },
  onlineSection: {
    padding: "16px",
    borderTop: "1px solid #334155",
  },
  onlineUser: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginTop: "8px",
    fontSize: "14px",
  },
  dot: {
    width: "8px",
    height: "8px",
    background: "#22c55e",
    borderRadius: "50%",
  },
  chatArea: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
  },
  chatHeader: {
    padding: "16px 24px",
    borderBottom: "1px solid #334155",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  messages: {
    flex: 1,
    padding: "20px",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  message: {
    maxWidth: "70%",
    padding: "10px 14px",
    borderRadius: "12px",
  },
  msgUser: {
    fontSize: "12px",
    opacity: 0.7,
    marginBottom: "4px",
  },
  typing: {
    padding: "0 24px 8px",
    fontSize: "13px",
    color: "#94a3b8",
  },
  inputArea: {
    padding: "16px 24px",
    borderTop: "1px solid #334155",
    display: "flex",
    gap: "12px",
  },
  sendBtn: {
    background: "#3b82f6",
    color: "white",
  },
};

export default Chat;
