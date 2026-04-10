import { useState, useRef, useEffect, type ReactElement } from "react";
import { motion } from "framer-motion";
import { Send, Menu, X, Home } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { chatAPI, resetChatAPI } from "../utils/api";
import { generateBotResponse } from "../utils/chatbot";

interface Message {
  id: string;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
}

const QUICK_LINKS = [
  { label: "Courses & Programs", prompt: "Tell me about courses and programs." },
  { label: "Fee Structure", prompt: "What is the fee structure?" },
  { label: "Placements", prompt: "Tell me about placements." },
  { label: "Hostel Info", prompt: "Share hostel information." },
  { label: "Admission", prompt: "Tell me about admission requirements." },
] as const;

function renderBotMessage(text: string) {
  const lines = text.split("\n");
  const nodes: ReactElement[] = [];
  let bulletGroup: string[] = [];

  const flushBulletGroup = (key: string) => {
    if (bulletGroup.length === 0) {
      return;
    }

    nodes.push(
      <ul key={key} className="space-y-2 pl-5 list-disc marker:text-blue-500">
        {bulletGroup.map((item, index) => (
          <li key={`${key}-${index}`} className="text-sm leading-6 text-gray-800">
            {item}
          </li>
        ))}
      </ul>,
    );

    bulletGroup = [];
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();

    if (line === "") {
      flushBulletGroup(`bullets-${index}`);
      return;
    }

    const bulletMatch = line.match(/^[-*+]\s+(.*)$/);
    if (bulletMatch) {
      bulletGroup.push(bulletMatch[1]);
      return;
    }

    flushBulletGroup(`bullets-${index}`);

    if (line.endsWith(":")) {
      nodes.push(
        <p key={`heading-${index}`} className="text-sm font-semibold text-slate-900 mt-1">
          {line}
        </p>,
      );
      return;
    }

    nodes.push(
      <p key={`text-${index}`} className="text-sm leading-6 text-gray-800">
        {line}
      </p>,
    );
  });

  flushBulletGroup("bullets-last");

  return <div className="space-y-3">{nodes}</div>;
}

export default function ChatPage() {
  const navigate = useNavigate();

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "Hello! I'm CampusMitra. Ask me anything about the campus - courses, fees, placements, hostel, or admission!",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);

  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const isAuthenticated = localStorage.getItem("campusmitra_auth") === "1";
    const token = localStorage.getItem("campusmitra_token");

    if (!isAuthenticated || !token) {
      localStorage.removeItem("campusmitra_auth");
      localStorage.removeItem("campusmitra_token");
      localStorage.removeItem("campusmitra_user");
      navigate("/auth");
    }
  }, [navigate]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getBotResponse = async (message: string) => {
    try {
      const data = await chatAPI(message);
      return data.message || "No response from server.";
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Server error. Please try again.";

      if (errorMessage.toLowerCase().includes("unauthorized")) {
        localStorage.removeItem("campusmitra_auth");
        localStorage.removeItem("campusmitra_token");
        localStorage.removeItem("campusmitra_user");
        navigate("/auth");
        return "Your session has expired. Please login again.";
      }

      return errorMessage;
    }
  };

  const submitMessage = async (messageText: string) => {
    const trimmedMessage = messageText.trim();
    if (!trimmedMessage) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: trimmedMessage,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    const botReply = await getBotResponse(trimmedMessage);

    const botMessage: Message = {
      id: (Date.now() + 1).toString(),
      text: botReply,
      sender: "bot",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, botMessage]);
    setIsLoading(false);
  };

  const handleSendMessage = async () => {
    await submitMessage(inputValue);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const clearChat = async () => {
    try {
      await resetChatAPI();
    } catch (_error) {
      // Resetting the local UI is still useful even if the backend reset fails.
    }

    setMessages([
      {
        id: "1",
        text: "Chat cleared! Ask me anything about the campus.",
        sender: "bot",
        timestamp: new Date(),
      },
    ]);
  };

  const handleQuickLinkClick = (prompt: string) => {
    if (isLoading) {
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      text: prompt,
      sender: "user",
      timestamp: new Date(),
    };

    const botMessage: Message = {
      id: (Date.now() + 1).toString(),
      text: generateBotResponse(prompt),
      sender: "bot",
      timestamp: new Date(),
    };

    setInputValue("");
    setMessages((prev) => [...prev, userMessage, botMessage]);
  };

  return (
    <div className="flex h-screen bg-white">

      {/* Sidebar */}
      <motion.div
        initial={false}
        animate={{ width: sidebarOpen ? 280 : 0 }}
        transition={{ duration: 0.3 }}
        className="bg-primary-900 text-white overflow-hidden flex flex-col"
      >

        <div className="p-4 border-b border-blue-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
              <span className="text-primary-900 font-bold">CM</span>
            </div>
            <span className="font-bold">CampusMitra</span>
          </div>
        </div>

        <div className="flex-1 p-4 space-y-3">

          <button
            onClick={clearChat}
            className="w-full text-left px-4 py-2 bg-blue-800 hover:bg-blue-700 rounded-lg transition"
          >
            New Chat
          </button>

          <div className="pt-4 border-t border-blue-800">

            <p className="text-xs text-blue-200 mb-3">Quick Links</p>

            <ul className="space-y-2 text-sm">
              {QUICK_LINKS.map((link) => (
                <li key={link.label}>
                  <button
                    type="button"
                    onClick={() => handleQuickLinkClick(link.prompt)}
                    disabled={isLoading}
                    className="text-blue-300 hover:text-white transition disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {link.label}
                  </button>
                </li>
              ))}

            </ul>
          </div>
        </div>

        <div className="p-4 border-t border-blue-800">

          <Link
            to="/"
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-700 rounded-lg transition text-sm"
          >
            <Home size={16} />
            Back to Home
          </Link>

        </div>

      </motion.div>


      {/* CHAT AREA */}
      <div className="flex-1 flex flex-col">

        {/* HEADER */}
        <div className="bg-white border-b border-gray-200 p-4 flex items-center justify-between">

          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden p-2 hover:bg-gray-100 rounded-lg"
          >
            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          <h1 className="text-xl font-bold text-primary-900">
            Chat with CampusMitra
          </h1>

          <div className="w-10"></div>

        </div>


        {/* MESSAGES */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">

          {messages.map((message, index) => (

            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className={`flex ${message.sender === "user"
                ? "justify-end"
                : "justify-start"
                }`}
            >

              <div
                className={`max-w-xs lg:max-w-md xl:max-w-lg px-4 py-3 rounded-lg ${message.sender === "user"
                  ? "bg-blue-900 text-white rounded-br-none"
                  : "bg-white text-gray-800 border border-gray-200 rounded-bl-none"
                  }`}
              >

                {message.sender === "bot" ? (
                  renderBotMessage(message.text)
                ) : (
                  <p className="text-sm whitespace-pre-wrap">
                    {message.text}
                  </p>
                )}

                <p
                  className={`text-xs mt-1 ${message.sender === "user"
                    ? "text-blue-100"
                    : "text-gray-500"
                    }`}
                >
                  {message.timestamp.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>

              </div>

            </motion.div>

          ))}


          {isLoading && (

            <div className="flex justify-start">

              <div className="bg-white px-4 py-3 rounded-lg border border-gray-200 rounded-bl-none">

                <div className="flex gap-2">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.4s" }}></div>
                </div>

              </div>

            </div>

          )}

          <div ref={messagesEndRef}></div>

        </div>


        {/* INPUT */}
        <div className="bg-white border-t border-gray-200 p-4">

          <div className="flex gap-2">

            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Ask about courses, fees, placements, hostel, or admission..."
              className="flex-1 resize-none border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-900 outline-none"
              rows={1}
            />

            <button
              onClick={handleSendMessage}
              disabled={isLoading || !inputValue.trim()}
              className="bg-blue-900 text-white p-3 rounded-lg hover:bg-blue-800 transition disabled:opacity-50"
            >
              <Send size={20} />
            </button>

          </div>

          <p className="text-xs text-gray-500 mt-2">
            Press Enter to send, Shift+Enter for new line
          </p>

        </div>

      </div>

    </div>
  );
}
