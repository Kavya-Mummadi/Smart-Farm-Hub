import { useState, useCallback, createContext, useContext, type ReactNode } from "react";

export interface DiseaseContext {
  cropType: string;
  diseaseName: string;
  severity: string;
  confidenceScore: number;
}

interface FarmChatContextType {
  diseaseContext: DiseaseContext | null;
  setDiseaseContext: (ctx: DiseaseContext | null) => void;
  isChatOpen: boolean;
  setIsChatOpen: (open: boolean) => void;
}

const FarmChatContext = createContext<FarmChatContextType>({
  diseaseContext: null,
  setDiseaseContext: () => {},
  isChatOpen: false,
  setIsChatOpen: () => {},
});

export const FarmChatProvider = ({ children }: { children: ReactNode }) => {
  const [diseaseContext, setDiseaseContext] = useState<DiseaseContext | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <FarmChatContext.Provider value={{ diseaseContext, setDiseaseContext, isChatOpen, setIsChatOpen }}>
      {children}
    </FarmChatContext.Provider>
  );
};

export const useFarmChat = () => useContext(FarmChatContext);

export type ChatMessage = { role: "user" | "assistant"; content: string };

export function useChatStream() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { diseaseContext } = useFarmChat();

  const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/farm-assistant`;

  const sendMessage = useCallback(async (input: string, language: string) => {
    const userMsg: ChatMessage = { role: "user", content: input };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    let assistantSoFar = "";

    const upsertAssistant = (chunk: string) => {
      assistantSoFar += chunk;
      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last?.role === "assistant") {
          return prev.map((m, i) => (i === prev.length - 1 ? { ...m, content: assistantSoFar } : m));
        }
        return [...prev, { role: "assistant", content: assistantSoFar }];
      });
    };

    try {
      const allMessages = [...messages, userMsg];
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          messages: allMessages.map(m => ({ role: m.role, content: m.content })),
          language,
          diseaseContext,
        }),
      });

      if (!resp.ok || !resp.body) {
        const errorData = await resp.json().catch(() => ({ error: "Failed to connect" }));
        throw new Error(errorData.error || `Error ${resp.status}`);
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = "";
      let streamDone = false;

      while (!streamDone) {
        const { done, value } = await reader.read();
        if (done) break;
        textBuffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);

          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") {
            streamDone = true;
            break;
          }

          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) upsertAssistant(content);
          } catch {
            textBuffer = line + "\n" + textBuffer;
            break;
          }
        }
      }

      // Flush remaining buffer
      if (textBuffer.trim()) {
        for (let raw of textBuffer.split("\n")) {
          if (!raw) continue;
          if (raw.endsWith("\r")) raw = raw.slice(0, -1);
          if (raw.startsWith(":") || raw.trim() === "") continue;
          if (!raw.startsWith("data: ")) continue;
          const jsonStr = raw.slice(6).trim();
          if (jsonStr === "[DONE]") continue;
          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) upsertAssistant(content);
          } catch { /* ignore */ }
        }
      }
    } catch (error) {
      console.error("Chat error:", error);
      upsertAssistant(
        error instanceof Error
          ? `Sorry, I encountered an error: ${error.message}. Please try again.`
          : "Sorry, something went wrong. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }, [messages, diseaseContext, CHAT_URL]);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return { messages, isLoading, sendMessage, clearMessages };
}
