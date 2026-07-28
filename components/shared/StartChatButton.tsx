"use client";

import { useRouter } from "next/navigation";
import { MessageCircle } from "lucide-react";

interface StartChatButtonProps {
  bookingId: string;
  userId: string;
  companyId: string;
  otherPartyName: string;
  currentRole: "user" | "company";
}

export function StartChatButton({ bookingId, userId, companyId, otherPartyName, currentRole }: StartChatButtonProps) {
  const router = useRouter();

  const handleStartChat = () => {
    const basePath = currentRole === "company" ? "/company/chat" : "/user/chat";
    router.push(`${basePath}?bookingId=${bookingId}&companyId=${companyId}&userId=${userId}&name=${encodeURIComponent(otherPartyName)}`);
  };

  return (
    <button 
      onClick={handleStartChat}
      className="group flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-300 bg-white text-emerald-600 shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-500 hover:bg-emerald-500 hover:text-white hover:shadow-md hover:shadow-emerald-500/20 active:scale-95"
      aria-label={`Chat with ${otherPartyName}`}
      title={`Chat with ${otherPartyName}`}
    >
      <MessageCircle size={18} className="transition-transform group-hover:scale-110" />
    </button>
  );
}
