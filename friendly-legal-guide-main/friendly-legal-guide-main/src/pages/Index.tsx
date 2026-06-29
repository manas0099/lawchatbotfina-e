import { useState, useEffect, useRef } from "react";
import { Send, Check, XCircle, BookOpen } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Link } from "react-router-dom";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

interface Message {
  content: string;
  sender: "user" | "assistant";
}

interface ChatResponse {
  
  response: string;
  suggestions: string[];
  typing_duration: number;
  session_id: string;
}

const Index = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [backendStatus, setBackendStatus] = useState<'checking' | 'active' | 'inactive'>('checking');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const initialMessageSent = useRef(false);

  const checkBackendStatus = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      if (!response.ok) {
        setBackendStatus('inactive');
        return;
      }
      const data = await response.json();
      setBackendStatus(data.status === "ok" ? 'active' : 'inactive');
    } catch (error) {
      setBackendStatus('inactive');
    }
  };

  useEffect(() => {
    checkBackendStatus();
    const interval = setInterval(checkBackendStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (backendStatus === 'active' && !initialMessageSent.current) {
      handleSendMessage("hello", true);
      initialMessageSent.current = true;
    }
  }, [backendStatus]);

  const handleSend = async (text: string = input) => {
    if (!text.trim()) return;

    setIsLoading(true);
    const userMessage: Message = {
      content: text,
      sender: "user",
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInput("");

    try {
      const response = await fetch(`${API_BASE_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(sessionId && { "X-Session-Id": sessionId }),
        },
        body: JSON.stringify({
          user_input: text,
        }),
      });

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }

      const data: ChatResponse = await response.json();
      
      if (data.session_id) {
        setSessionId(data.session_id);
      }

      setSuggestions(data.suggestions || []);

      setTimeout(() => {
        const assistantMessage: Message = {
          content: data.response,
          sender: "assistant",
        };
        setMessages(prev => [...prev, assistantMessage]);
        setIsLoading(false);
      }, data.typing_duration || 500);

    } catch (error) {
      console.error("Error:", error);
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  const handleSendMessage = (text: string, isInitial: boolean = false) => {
    if (isInitial) {
      handleSend(text);
    } else {
      setInput(text);
      handleSend(text);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F6F6F7] to-white">
      <header className="bg-gradient-to-r from-[#6E59A5] to-[#9b87f5] text-white py-4 px-6 shadow-lg">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-semibold">Indian Legal Assistant</h1>
              <p className="text-sm opacity-90">Your AI-powered legal guide</p>
              <p className="text-xs mt-1 opacity-75">Developed by Manas - MIT Alandi Campus</p>
            </div>
            <div className="flex items-center gap-3">
              <Link 
                to="/legal-assistant" 
                className="flex items-center gap-2 bg-white/20 hover:bg-white/30 transition-colors backdrop-blur-sm px-4 py-2 rounded-lg text-sm shadow-sm"
              >
                <BookOpen size={16} />
                Try AI Legal Assistant
              </Link>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full text-sm shadow-sm">
                <span>Status:</span>
                {backendStatus === 'checking' ? (
                  <span className="flex items-center gap-1">
                    <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                    Checking
                  </span>
                ) : backendStatus === 'active' ? (
                  <span className="flex items-center gap-1 text-green-300">
                    <Check size={16} />
                    Active
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-red-300">
                    <XCircle size={16} />
                    Inactive
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 sm:p-6 h-[calc(100vh-8rem)]">
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 h-full flex flex-col backdrop-blur-sm">
          {backendStatus === 'inactive' ? (
            <div className="flex-1 flex items-center justify-center text-center p-4">
              <div className="max-w-md">
                <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Backend Service Unavailable</h3>
                <p className="text-gray-600">
                  Unable to connect to the legal assistant service. Please try again later or contact support if the issue persists.
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex ${
                      message.sender === "user" ? "justify-end" : "justify-start"
                    } animate-message-appear`}
                  >
                    <div
                      className={`max-w-[80%] px-4 py-2 rounded-lg shadow-sm ${
                        message.sender === "user"
                          ? "bg-gradient-to-r from-[#6E59A5] to-[#9b87f5] text-white"
                          : "bg-[#F6F6F7] text-[#1A1F2C]"
                      }`}
                    >
                      {message.content}
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start animate-message-appear">
                    <div className="bg-[#F6F6F7] text-[#1A1F2C] px-4 py-2 rounded-lg shadow-sm">
                      <div className="flex space-x-2">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <div className="px-4 py-2 border-t border-gray-100">
                <div className="flex flex-wrap gap-2">
                  {suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => handleSendMessage(suggestion)}
                      className="bg-[#F6F6F7] text-[#6E59A5] px-4 py-2 rounded-full text-sm hover:bg-[#6E59A5] hover:text-white transition-colors shadow-sm"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-gray-100 p-4">
                <div className="flex gap-2">
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyPress}
                    placeholder="Type your legal question here..."
                    className="flex-1 resize-none rounded-lg border border-gray-200 p-3 focus:outline-none focus:ring-2 focus:ring-[#6E59A5] focus:border-transparent"
                    rows={1}
                    disabled={isLoading || backendStatus !== 'active'}
                  />
                  <button
                    onClick={() => handleSend()}
                    disabled={!input.trim() || isLoading || backendStatus !== 'active'}
                    className="bg-gradient-to-r from-[#6E59A5] to-[#9b87f5] text-white p-3 rounded-lg hover:opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default Index;
