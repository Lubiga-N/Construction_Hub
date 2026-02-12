"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function formatTimestamp(timestamp) {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  return date.toLocaleString();
}

export default function ChatRoom({ projectId, currentUserId, initialMessages }) {
  const [messageText, setMessageText] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const sortedMessages = useMemo(
    () => [...initialMessages].sort((a, b) => new Date(a.created_at) - new Date(b.created_at)),
    [initialMessages]
  );

  const sendMessage = async (event) => {
    event.preventDefault();

    const body = messageText.trim();
    if (!body) return;

    setError("");
    const supabase = createClient();

    const { error: insertError } = await supabase.from("messages").insert({
      project_id: projectId,
      sender_id: currentUserId,
      body
    });

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setMessageText("");
  };

  // Realtime subscription for new messages in this project room
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`project-chat-${projectId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `project_id=eq.${projectId}`
        },
        () => {
          startTransition(() => {
            router.refresh();
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [projectId, router, startTransition]);

  return (
    <section className="space-y-4">
      <div className="h-[420px] space-y-3 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-4">
        {sortedMessages.length === 0 ? (
          <p className="text-sm text-slate-500">No messages yet. Start the conversation.</p>
        ) : (
          sortedMessages.map((message) => {
            const isMine = message.sender_id === currentUserId;
            return (
              <div key={message.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                <article
                  className={`max-w-[80%] rounded-xl px-3 py-2 text-sm shadow-sm ${
                    isMine ? "bg-brand-600 text-white" : "bg-white text-slate-800"
                  }`}
                >
                  <p>{message.body}</p>
                  <p className={`mt-1 text-xs ${isMine ? "text-brand-100" : "text-slate-500"}`}>
                    {formatTimestamp(message.created_at)}
                  </p>
                </article>
              </div>
            );
          })
        )}
      </div>

      {error ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}

      <form onSubmit={sendMessage} className="flex gap-2">
        <input
          value={messageText}
          onChange={(event) => setMessageText(event.target.value)}
          placeholder="Type your message"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-300 focus:ring"
        />
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
        >
          Send
        </button>
      </form>
    </section>
  );
}
