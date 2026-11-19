
import { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { io } from "socket.io-client";
import {
  ArrowLeft,
  Send,
  MessageCircle,
  Loader2,
  AlertCircle,
} from "lucide-react";

import API from "../services/api";
import { useAuth } from "../context/AuthContext";

function GroupChat() {
  const { id: tripId } = useParams();
  const { user } = useAuth();

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  // Reference to the bottom of the message list
  const bottomRef = useRef(null);

  // Get the logged-in user's ID
  const currentUserId =
    user?._id || user?.id || user?.userId;

  // Automatically scroll to the latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages]);

  useEffect(() => {
    const token = localStorage.getItem("travelcircle_token");

    if (!token) {
      setError("Please log in to access the chat.");
      setLoading(false);
      return;
    }

    let active = true;

    const socket = io("http://localhost:5001", {
      auth: { token },
    });

    // Load existing messages
    const loadMessages = async () => {
      try {
        const response = await API.get(
          `/chat/${tripId}/messages`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (active) {
          setMessages(response.data);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Could not load messages."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    // Join the trip's Socket.IO room
    socket.on("connect", () => {
      socket.emit("chat:join", { tripId }, (result) => {
        if (!active) return;

        if (!result?.ok) {
          setError(
            result?.message || "Could not join this trip chat."
          );
        } else {
          setError("");
        }
      });
    });

    socket.on("connect_error", (err) => {
      if (active) {
        setError(err.message || "Chat connection failed.");
      }
    });

    // Receive new messages in real time
    socket.on("chat:message", (message) => {
      if (!active) return;

      setMessages((previous) => {
        if (previous.some((item) => item._id === message._id)) {
          return previous;
        }

        return [...previous, message];
      });
    });

    loadMessages();

    return () => {
      active = false;
      socket.emit("chat:leave", { tripId });
      socket.disconnect();
    };
  }, [tripId]);

  // Send a message
  const sendMessage = async (event) => {
    event.preventDefault();

    const messageText = text.trim();

    if (!messageText || sending) return;

    const token = localStorage.getItem("travelcircle_token");

    try {
      setSending(true);
      setError("");

      await API.post(
        `/chat/${tripId}/messages`,
        { text: messageText },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setText("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not send message."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-sky-50 px-3 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-4xl">

        {/* Back navigation */}
        <Link
          to={`/trips/${tripId}`}
          className="mb-5 inline-flex items-center gap-2 rounded-lg px-2 py-2 font-medium text-gray-600 transition hover:bg-white hover:text-indigo-600"
        >
          <ArrowLeft size={18} />
          Back to Trip
        </Link>

        {/* Chat container */}
        <div className="overflow-hidden rounded-3xl border border-indigo-100 bg-white shadow-xl shadow-indigo-100/50">

          {/* Header */}
          <div className="flex items-center gap-3 bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-5 text-white sm:px-7">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20">
              <MessageCircle size={25} />
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="text-xl font-bold sm:text-2xl">
                Trip Group Chat
              </h1>
              <p className="mt-1 text-sm text-indigo-100">
                Your travel plans, all in one place ✈️
              </p>
            </div>

            <span className="hidden rounded-full bg-white/15 px-3 py-1 text-xs font-medium sm:inline-flex">
              Group chat
            </span>
          </div>

          {/* Messages */}
          <div className="h-[55vh] min-h-[320px] space-y-5 overflow-y-auto bg-slate-50/80 px-3 py-5 sm:px-6">

            {loading && (
              <div className="flex h-full flex-col items-center justify-center gap-3 text-gray-500">
                <Loader2
                  size={30}
                  className="animate-spin text-indigo-600"
                />
                <p>Loading your conversation...</p>
              </div>
            )}

            {!loading && messages.length === 0 && !error && (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                  <MessageCircle size={30} />
                </div>

                <h2 className="text-lg font-bold text-gray-800">
                  Start your travel conversation!
                </h2>

                <p className="mt-2 max-w-xs text-sm text-gray-500">
                  Say hello to your group and start planning your adventure.
                </p>
              </div>
            )}

            {messages.map((message) => {
              const senderId =
                message.sender?._id || message.sender?.id;

              const isOwnMessage =
                Boolean(currentUserId && senderId) &&
                String(currentUserId) === String(senderId);

              return (
                <div
                  key={message._id}
                  className={`flex w-full ${
                    isOwnMessage
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] sm:max-w-[75%] ${
                      isOwnMessage
                        ? "items-end"
                        : "items-start"
                    } flex flex-col`}
                  >
                    {/* Sender name */}
                    {!isOwnMessage && (
                      <p className="mb-1 ml-2 text-xs font-semibold text-indigo-700">
                        {message.sender?.name || "Trip member"}
                      </p>
                    )}

                    {isOwnMessage && (
                      <p className="mb-1 mr-2 text-xs font-semibold text-gray-500">
                        You
                      </p>
                    )}

                    {/* Message bubble */}
                    <div
                      className={`rounded-2xl px-4 py-3 shadow-sm ${
                        isOwnMessage
                          ? "rounded-br-md bg-indigo-600 text-white"
                          : "rounded-bl-md border border-gray-100 bg-white text-gray-800"
                      }`}
                    >
                      <p className="whitespace-pre-wrap break-words text-sm leading-6 sm:text-base">
                        {message.text}
                      </p>

                      <p
                        className={`mt-2 text-right text-[10px] sm:text-xs ${
                          isOwnMessage
                            ? "text-indigo-100"
                            : "text-gray-400"
                        }`}
                      >
                        {message.createdAt
                          ? new Date(
                              message.createdAt
                            ).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : ""}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Auto-scroll target */}
            <div ref={bottomRef} />
          </div>

          {/* Error message */}
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 border-t border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Message composer */}
          <form
            onSubmit={sendMessage}
            className="border-t border-gray-100 bg-white p-3 sm:p-5"
          >
            <div className="flex items-end gap-2 rounded-2xl border border-gray-200 bg-gray-50 p-2 transition focus-within:border-indigo-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-50">
              <textarea
                value={text}
                onChange={(event) => setText(event.target.value)}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey &&
                    !event.nativeEvent.isComposing
                  ) {
                    event.preventDefault();
                    event.currentTarget.form?.requestSubmit();
                  }
                }}
                placeholder="Message your travel group..."
                maxLength={2000}
                rows={1}
                disabled={loading || sending}
                className="max-h-32 min-w-0 flex-1 resize-y bg-transparent px-3 py-3 text-sm text-gray-800 outline-none placeholder:text-gray-400 sm:text-base"
              />

              <button
                type="submit"
                disabled={
                  loading || sending || !text.trim()
                }
                aria-label="Send message"
                className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-300"
              >
                {sending ? (
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />
                ) : (
                  <Send size={18} />
                )}
                <span className="hidden sm:inline">Send</span>
              </button>
            </div>

            <p className="mt-2 px-2 text-[11px] text-gray-400">
              Press Enter to send · Shift + Enter for a new line
            </p>
          </form>
        </div>

        <p className="mt-4 text-center text-xs text-gray-400">
          Travel together. Make memories together. 💜
        </p>
      </div>
    </div>
  );
}

export default GroupChat;
