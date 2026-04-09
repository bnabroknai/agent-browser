"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useAtomValue, useSetAtom } from "jotai/react";
import { Send, Bot, User, Loader2, FileText, Search, MousePointer2, Camera } from "lucide-react";
import { cn } from "@/lib/utils";
import { execCommand, sessionArgs } from "@/lib/exec";
import { activeSessionNameAtom } from "@/store/sessions";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";

interface Message {
  role: "user" | "agent";
  content: string;
  timestamp: number;
}

export function AgentPanel() {
  const sessionName = useAtomValue(activeSessionNameAtom);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "agent",
      content: "Hello! I'm your browser agent. How can I help you today?",
      timestamp: Date.now(),
    },
  ]);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const executeAgentCommand = useCallback(async (command: string) => {
    const userMessage: Message = {
      role: "user",
      content: command,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    const lowerInput = command.toLowerCase();
    let result;
    let agentResponse = "";

    try {
      if (lowerInput.startsWith("go to ") || lowerInput.startsWith("open ")) {
        const parts = command.split(" ");
        const url = lowerInput.startsWith("go to ") ? parts.slice(2).join(" ") : parts.slice(1).join(" ");
        agentResponse = `Navigating to ${url}...`;
        result = await execCommand(sessionArgs(sessionName, "open", url));
      } else if (lowerInput === "snapshot" || lowerInput === "show interactive" || lowerInput === "scan page") {
        agentResponse = "Taking a snapshot of interactive elements...";
        result = await execCommand(sessionArgs(sessionName, "snapshot", "-i"));
      } else if (lowerInput.startsWith("click ")) {
        const ref = command.split(" ")[1];
        agentResponse = `Clicking ${ref}...`;
        result = await execCommand(sessionArgs(sessionName, "click", ref));
      } else if (lowerInput === "screenshot") {
        agentResponse = "Taking a screenshot...";
        result = await execCommand(sessionArgs(sessionName, "screenshot"));
      } else if (lowerInput.startsWith("type ") || lowerInput.startsWith("fill ")) {
        const parts = command.split(" ");
        const ref = parts[1];
        const text = parts.slice(2).join(" ");
        agentResponse = `Filling ${ref} with "${text}"...`;
        result = await execCommand(sessionArgs(sessionName, "fill", ref, text));
      } else {
        agentResponse = "I'm not sure how to do that yet. Try 'open google.com' or 'snapshot'.";
      }

      if (result && !result.success) {
        agentResponse = `Error: ${result.stderr || result.stdout || "Command failed"}`;
      } else if (result && result.success && result.stdout) {
        try {
          const json = JSON.parse(result.stdout);
          if (json.data && typeof json.data === "string" && json.data.length < 200) {
            agentResponse += `\n\nResult: ${json.data}`;
          }
        } catch {
          if (result.stdout.length < 200) {
            agentResponse += `\n\nResult: ${result.stdout}`;
          }
        }
      }
    } catch (e) {
      agentResponse = `Failed to execute command: ${e}`;
    }

    setMessages((prev) => [
      ...prev,
      {
        role: "agent",
        content: agentResponse,
        timestamp: Date.now(),
      },
    ]);
    setLoading(false);
  }, [sessionName]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const cmd = input;
    setInput("");
    await executeAgentCommand(cmd);
  };

  const quickActions = [
    { label: "Scan Page", icon: Search, cmd: "snapshot" },
    { label: "Screenshot", icon: Camera, cmd: "screenshot" },
    { label: "Find Links", icon: MousePointer2, cmd: "snapshot -i" },
  ];

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center gap-2 border-b bg-muted/10 p-2">
        {quickActions.map((action) => (
          <Button
            key={action.label}
            variant="outline"
            size="sm"
            className="h-7 gap-1.5 px-2 text-[10px] font-medium"
            onClick={() => executeAgentCommand(action.cmd)}
            disabled={loading}
          >
            <action.icon className="size-3" />
            {action.label}
          </Button>
        ))}
      </div>
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.map((m, i) => (
            <div
              key={i}
              className={cn(
                "flex max-w-[85%] flex-col gap-1",
                m.role === "user" ? "ml-auto items-end" : "items-start"
              )}
            >
              <div className="flex items-center gap-2">
                {m.role === "agent" && <Bot className="size-3.5 text-muted-foreground" />}
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
                  {m.role}
                </span>
                {m.role === "user" && <User className="size-3.5 text-muted-foreground" />}
              </div>
              <div
                className={cn(
                  "rounded-lg px-3 py-2 text-xs",
                  m.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-foreground"
                )}
              >
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="size-3.5 animate-spin" />
              <span className="text-[10px] uppercase tracking-wider">Agent is thinking...</span>
            </div>
          )}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      <div className="border-t p-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask the agent to do something..."
            className="h-8 flex-1 rounded-md border bg-transparent px-3 text-xs outline-none focus:ring-1 focus:ring-ring"
            disabled={loading}
          />
          <Button type="submit" size="icon" className="size-8" disabled={loading || !input.trim()}>
            <Send className="size-3.5" />
          </Button>
        </form>
        <p className="mt-2 text-[10px] text-muted-foreground">
          Try: "open google.com", "snapshot", "click @e1", "fill @e2 hello"
        </p>
      </div>
    </div>
  );
}
