import { useState, useRef, useEffect } from "react";
import {
  MessageCircle, X, Send, Loader2, Trash2, Leaf, Globe, Mic, Volume2, VolumeX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useChatStream, useFarmChat } from "@/hooks/useFarmAssistant";
import { useSpeechRecognition, useSpeechSynthesis } from "@/hooks/useVoice";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "te", label: "తెలుగు" },
  { code: "ta", label: "தமிழ்" },
  { code: "bn", label: "বাংলা" },
  { code: "mr", label: "मराठी" },
];

const SUGGESTIONS = [
  "How to prevent leaf blight?",
  "Best fertilizer for tomato crop?",
  "What to do if crop turns yellow?",
];

const FarmAssistantChat = () => {
  const { isChatOpen: isOpen, setIsChatOpen: setIsOpen } = useFarmChat();
  const [input, setInput] = useState("");
  const [language, setLanguage] = useState("en");
  const [autoSpeak, setAutoSpeak] = useState(true);
  const { messages, isLoading, sendMessage, clearMessages } = useChatStream();
  const { diseaseContext } = useFarmChat();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const prevMsgCountRef = useRef(0);

  const {
    isListening,
    isSupported: sttSupported,
    startListening,
    stopListening,
  } = useSpeechRecognition();

  const {
    isSpeaking,
    speak,
    stopSpeaking,
  } = useSpeechSynthesis();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  // Auto-speak assistant responses when they finish streaming
  useEffect(() => {
    if (!autoSpeak || isLoading) return;
    if (messages.length > prevMsgCountRef.current) {
      const last = messages[messages.length - 1];
      if (last?.role === "assistant" && last.content) {
        speak(last.content, language);
      }
    }
    prevMsgCountRef.current = messages.length;
  }, [messages, isLoading, autoSpeak, speak, language]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    setInput("");
    sendMessage(trimmed, language);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleMicClick = () => {
    if (isListening) {
      stopListening();
      return;
    }
    stopSpeaking();
    startListening(language, (transcript) => {
      setInput(transcript);
      // Auto-send after recognition
      setTimeout(() => {
        if (transcript.trim()) {
          sendMessage(transcript.trim(), language);
          setInput("");
        }
      }, 300);
    });
  };

  return (
    <>
      {/* Floating button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-nature shadow-nature flex items-center justify-center hover-lift cursor-pointer group"
          aria-label="Open farming assistant"
        >
          <MessageCircle className="w-6 h-6 text-primary-foreground group-hover:scale-110 transition-transform" />
          {diseaseContext && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-destructive animate-pulse" />
          )}
        </button>
      )}

      {/* Chat window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[380px] max-w-[calc(100vw-2rem)] h-[560px] max-h-[calc(100vh-4rem)] flex flex-col rounded-2xl border border-border/50 bg-card shadow-lg overflow-hidden animate-fade-in-up">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-gradient-nature text-primary-foreground shrink-0">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                <Leaf className="w-4 h-4" />
              </div>
              <div>
                <p className="font-heading font-semibold text-sm">SmartFarm Assistant</p>
                <p className="text-xs opacity-80">Your farming advisor</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-primary-foreground hover:bg-primary-foreground/20"
                onClick={() => setAutoSpeak(!autoSpeak)}
                title={autoSpeak ? "Mute voice responses" : "Enable voice responses"}
              >
                {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-primary-foreground hover:bg-primary-foreground/20"
                onClick={() => { clearMessages(); stopSpeaking(); }}
                title="Clear chat"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-primary-foreground hover:bg-primary-foreground/20"
                onClick={() => { setIsOpen(false); stopSpeaking(); }}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Language selector */}
          <div className="flex items-center gap-2 px-4 py-2 border-b border-border/50 bg-secondary/30 shrink-0">
            <Globe className="w-4 h-4 text-muted-foreground" />
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger className="h-7 w-auto text-xs border-none bg-transparent shadow-none px-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LANGUAGES.map((lang) => (
                  <SelectItem key={lang.code} value={lang.code} className="text-xs">
                    {lang.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {diseaseContext && (
              <Badge variant="outline" className="text-xs bg-destructive/10 text-destructive border-destructive/30 ml-auto">
                {diseaseContext.diseaseName}
              </Badge>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-4 px-2">
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                  <Leaf className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <p className="font-heading font-semibold text-foreground text-sm">
                    Namaste! 🙏
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    I'm your smart farming assistant. Ask me anything about crops, diseases, or farming practices.
                  </p>
                  {sttSupported && (
                    <p className="text-xs text-primary mt-2 font-medium">
                      🎙️ Tap the mic to speak your question!
                    </p>
                  )}
                </div>
                <div className="w-full space-y-2">
                  <p className="text-xs text-muted-foreground font-medium">Try asking:</p>
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => {
                        setInput("");
                        sendMessage(s, language);
                      }}
                      className="block w-full text-left text-xs px-3 py-2 rounded-lg border border-border/50 bg-secondary/30 hover:bg-secondary/60 text-foreground transition-colors"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground rounded-br-md"
                        : "bg-secondary/60 text-foreground rounded-bl-md"
                    }`}
                  >
                    {msg.content}
                    {msg.role === "assistant" && isLoading && i === messages.length - 1 && (
                      <span className="inline-block w-1.5 h-4 bg-primary/60 ml-0.5 animate-pulse rounded-sm" />
                    )}
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Listening indicator */}
          {isListening && (
            <div className="px-4 py-2 bg-primary/10 border-t border-border/50 flex items-center gap-2 shrink-0">
              <span className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
              <span className="text-xs text-primary font-medium">Listening... Speak now</span>
            </div>
          )}

          {/* Speaking indicator */}
          {isSpeaking && (
            <div className="px-4 py-2 bg-accent/30 border-t border-border/50 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Volume2 className="w-3.5 h-3.5 text-primary animate-pulse" />
                <span className="text-xs text-muted-foreground font-medium">Speaking...</span>
              </div>
              <button onClick={stopSpeaking} className="text-xs text-destructive hover:underline">
                Stop
              </button>
            </div>
          )}

          {/* Input */}
          <div className="px-3 py-3 border-t border-border/50 bg-card shrink-0">
            <div className="flex items-center gap-2">
              {sttSupported && (
                <Button
                  size="icon"
                  variant={isListening ? "destructive" : "outline"}
                  className={`h-10 w-10 rounded-xl shrink-0 transition-colors ${
                    isListening ? "animate-pulse" : ""
                  }`}
                  onClick={handleMicClick}
                  disabled={isLoading}
                  title={isListening ? "Stop listening" : "Speak your question"}
                >
                  <Mic className="w-4 h-4" />
                </Button>
              )}
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={isListening ? "Listening..." : "Ask about farming..."}
                disabled={isLoading || isListening}
                className="flex-1 bg-secondary/40 border border-border/50 rounded-xl px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50"
              />
              <Button
                size="icon"
                className="h-10 w-10 rounded-xl bg-gradient-nature hover:opacity-90 shrink-0"
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default FarmAssistantChat;
