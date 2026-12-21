import { notFound } from "next/navigation";
import { ChatView } from "@/components/chat-view";
import { CHATS } from "@/lib/demo-data";

export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const chat = CHATS.find((c) => c.id === id);
  if (!chat) notFound();
  return <ChatView chat={chat} />;
}
