
import { useEffect, useState } from "react";
import axios from "axios";
import socket from "../socket";

function Chat() {
    const [receiverId, setReceiverId] = useState("");
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState([]);
    const [status, setStatus] = useState("Disconnected");
    const [error, setError] = useState("");

    useEffect(() => {
        socket.connect();

        socket.on("connect", () => {
            setStatus("Connected");
        });

        socket.on("connect_error", () => {
            setStatus("Connection failed. Please login again.");
        });

        socket.on("disconnect", () => {
            setStatus("Disconnected");
        });

        socket.on("private_message", (newMessage) => {
            setMessages((previous) => [...previous, newMessage]);
        });

        return () => {
            socket.off("connect");
            socket.off("connect_error");
            socket.off("disconnect");
            socket.off("private_message");
            socket.disconnect();
        };
    }, []);

    const loadMessages = async () => {
        try {
            setError("");

            if (!/^[0-9a-fA-F]{24}$/.test(receiverId)) {
                setError("Enter a valid receiver MongoDB ID.");
                return;
            }

            const response = await axios.get(
                `http://localhost:5000/api/chat/${receiverId}`,
                { withCredentials: true }
            );

            setMessages(response.data.messages);
        } catch (error) {
            setError(
                error.response?.data?.message || "Unable to load messages"
            );
        }
    };

    const sendMessage = () => {
        if (!receiverId || !message.trim()) {
            setError("Enter receiver ID and message.");
            return;
        }

        setError("");

        socket.emit(
            "private_message",
            {
                receiverId,
                message
            },
            (response) => {
                if (response.success) {
                    setMessages((previous) => [
                        ...previous,
                        response.data
                    ]);
                    setMessage("");
                } else {
                    setError(response.message);
                }
            }
        );
    };

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <div className="mx-auto max-w-3xl rounded-xl bg-white p-6 shadow">
                <h1 className="text-2xl font-bold text-gray-800">
                    PulseWorks AI - Chat
                </h1>

                <p className="mt-2 text-sm text-gray-600">
                    Socket Status: {status}
                </p>

                <div className="mt-5 flex gap-2">
                    <input
                        className="min-w-0 flex-1 rounded-lg border p-3"
                        placeholder="Enter receiver MongoDB ID"
                        value={receiverId}
                        onChange={(e) => setReceiverId(e.target.value)}
                    />

                    <button
                        onClick={loadMessages}
                        className="rounded-lg bg-blue-600 px-4 text-white"
                    >
                        Load
                    </button>
                </div>

                <div className="mt-5 h-80 overflow-y-auto rounded-lg border bg-gray-50 p-4">
                    {messages.length === 0 ? (
                        <p className="text-center text-gray-500">
                            No messages yet
                        </p>
                    ) : (
                        messages.map((item) => (
                            <div
                                key={item._id}
                                className="mb-3 rounded-lg bg-blue-50 p-3"
                            >
                                <p className="text-xs text-gray-500">
                                    {item.sender?.name || "User"}
                                </p>
                                <p className="mt-1 text-gray-800">
                                    {item.message}
                                </p>
                            </div>
                        ))
                    )}
                </div>

                <div className="mt-4 flex gap-2">
                    <input
                        className="min-w-0 flex-1 rounded-lg border p-3"
                        placeholder="Type your message..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") sendMessage();
                        }}
                    />

                    <button
                        onClick={sendMessage}
                        className="rounded-lg bg-green-600 px-5 text-white"
                    >
                        Send
                    </button>
                </div>

                {error && (
                    <p className="mt-3 text-sm text-red-600">
                        {error}
                    </p>
                )}
            </div>
        </div>
    );
}

export default Chat;
