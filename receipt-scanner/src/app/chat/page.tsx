import { ChatInterface } from "@/components/chat/chat-interface";

export default function ChatPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-navy">
          Budget Chat
        </h1>
        <p className="text-sm text-muted-foreground">
          Ask questions about your spending in plain English.
        </p>
      </div>
      <ChatInterface />
    </div>
  );
}
