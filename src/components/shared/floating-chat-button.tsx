"use client";

import { useState } from "react";
import { MessageCircle, MessageSquareText } from "lucide-react";
import { FACEBOOK_CHAT_URL, ZALO_CHAT_URL } from "@/constants/app";

export function FloatingChatButton() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2">
      {open ? (
        <div className="w-56 space-y-2 rounded-2xl border border-primary/20 bg-white/95 p-3 shadow-xl backdrop-blur">
          <a
            href={FACEBOOK_CHAT_URL}
            target="_blank"
            rel="noreferrer"
            className="block rounded-xl border border-primary/25 px-3 py-2 text-sm font-medium hover:bg-[#f8efe4]"
          >
            Chat Facebook
          </a>
          <a
            href={ZALO_CHAT_URL}
            target="_blank"
            rel="noreferrer"
            className="block rounded-xl border border-primary/25 px-3 py-2 text-sm font-medium hover:bg-[#f8efe4]"
          >
            Chat Zalo
          </a>
        </div>
      ) : null}

      <button
        type="button"
        aria-label="Chat Ngay"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg"
      >
        {open ? (
          <MessageSquareText className="size-4" />
        ) : (
          <MessageCircle className="size-4" />
        )}
        Chat Ngay
      </button>
    </div>
  );
}
