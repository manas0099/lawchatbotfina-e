import { useState, useEffect, useRef } from "react";
import { Send, Check, XCircle, BookOpen, RotateCcw, Info } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { checkLegalAssistantStatus, sendLegalQuery } from "@/api/legalAssistantApi";
import { Link } from "react-router-dom";

interface Message {
  content: string;
  sender: "user" | "assistant";
}

const LegalAssistant = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [backendStatus, setBackendStatus] = useState<"checking" | "active" | "inactive">("checking");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const initialMessageSent = useRef(false);

  const checkBackend = async () => {
    try {
      const isActive = await checkLegalAssistantStatus();
      setBackendStatus(isActive ? "active" : "inactive");
    } catch {
      setBackendStatus("inactive");
    }
  };

  useEffect(() => {
    checkBackend();
    const interval = setInterval(checkBackend, 30000);
    return () => clearInterval(interval);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (backendStatus === "active" && !initialMessageSent.current) {
      setMessages([
        {
          content: "Namaste! I'm VAKIL, your AI legal assistant for Indian law. Ask me about IPC/BNS sections, legal definitions, or penalties. How can I help you today?",
          sender: "assistant",
        },
      ]);
      initialMessageSent.current = true;
    }
  }, [backendStatus]);

  const handleSend = async (text: string = input) => {
    if (!text.trim() || isLoading) return;

    setIsLoading(true);
    const userMessage: Message = { content: text, sender: "user" };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");

    try {
      // Send conversation history for context
      const history = messages.map((m) => ({
        role: m.sender === "user" ? "user" : "assistant",
        content: m.content,
      }));

      const data = await sendLegalQuery(text, history);

      const assistantMessage: Message = {
        content: data.response,
        sender: "assistant",
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Error:", error);
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    setMessages([
      {
        content: "Chat cleared. How can I assist you with legal questions today?",
        sender: "assistant",
      },
    ]);
  };

  return (
    <div className="container mx-auto p-4 max-w-5xl">
      <Card className="h-[80vh] flex flex-col">
        <CardHeader className="bg-gradient-to-r from-[#6E59A5] to-[#9b87f5] text-white rounded-t-lg">
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center">
                <BookOpen className="mr-2" />
                AI Legal Assistant
              </CardTitle>
              <CardDescription className="text-gray-200">
                Your AI-powered legal guide for Indian law
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to="/"
                className="flex items-center gap-2 bg-white/20 hover:bg-white/30 transition-colors backdrop-blur-sm px-3 py-1 rounded-lg text-sm"
              >
                Back to Home
              </Link>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
                <span>Status:</span>
                {backendStatus === "checking" ? (
                  <span className="flex items-center gap-1">
                    <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" />
                    Checking
                  </span>
                ) : backendStatus === "active" ? (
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
        </CardHeader>

        <CardContent className="flex-grow overflow-auto p-4">
          {backendStatus === "inactive" ? (
            <div className="flex-1 flex items-center justify-center text-center h-full">
              <div className="max-w-md">
                <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">AI Service Unavailable</h3>
                <p className="text-gray-600 mb-4">
                  Unable to connect to the AI legal assistant service. Please ensure the backend server is running.
                </p>
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertTitle>Backend Required</AlertTitle>
                  <AlertDescription>
                    The backend API must be running for the chat to work. Check server status and try again.
                  </AlertDescription>
                </Alert>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${
                    message.sender === "user" ? "justify-end" : "justify-start"
                  } animate-in fade-in`}
                >
                  {message.sender === "assistant" && (
                    <Avatar className="h-8 w-8 mr-2">
                      <AvatarFallback className="bg-[#6E59A5] text-white">AI</AvatarFallback>
                    </Avatar>
                  )}

                  <div
                    className={`max-w-[75%] px-4 py-3 rounded-lg ${
                      message.sender === "user"
                        ? "bg-gradient-to-r from-[#6E59A5] to-[#9b87f5] text-white"
                        : "bg-[#F6F6F7] text-[#1A1F2C]"
                    }`}
                  >
                    {message.content}
                  </div>

                  {message.sender === "user" && (
                    <Avatar className="h-8 w-8 ml-2">
                      <AvatarFallback className="bg-gray-300">YOU</AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <Avatar className="h-8 w-8 mr-2">
                    <AvatarFallback className="bg-[#6E59A5] text-white">AI</AvatarFallback>
                  </Avatar>
                  <div className="bg-[#F6F6F7] text-[#1A1F2C] px-4 py-3 rounded-lg">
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
          )}
        </CardContent>

        <CardFooter className="border-t p-4">
          <div className="flex gap-2 w-full">
            <Button
              variant="outline"
              size="icon"
              onClick={clearChat}
              disabled={isLoading || backendStatus !== "active"}
              title="Clear chat"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>

            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Type your legal question here..."
              className="flex-1 resize-none min-h-10"
              disabled={isLoading || backendStatus !== "active"}
            />

            <Button
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading || backendStatus !== "active"}
              className="bg-gradient-to-r from-[#6E59A5] to-[#9b87f5] text-white"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-gray-500 mt-2 text-center">
            Disclaimer: VAKIL provides legal information only, not legal advice. Always consult a qualified lawyer for legal matters.
          </p>
        </CardFooter>
      </Card>
    </div>
  );
};

export default LegalAssistant;