import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ChatRoom from "@/components/chat/chat-room";

export const dynamic = "force-dynamic";

export default async function ProjectChatPage({ params }) {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth?error=Please%20login%20first");
  }

  const projectId = params.projectId;

  const { data: project } = await supabase
    .from("projects")
    .select("id, title, owner_id, builder_id, status")
    .eq("id", projectId)
    .maybeSingle();

  if (!project) {
    notFound();
  }

  const isParticipant = project.owner_id === user.id || project.builder_id === user.id;
  if (!isParticipant) {
    redirect("/dashboard?error=You%20cannot%20access%20this%20chat");
  }

  const { data: messages = [] } = await supabase
    .from("messages")
    .select("id, sender_id, body, created_at")
    .eq("project_id", projectId)
    .order("created_at", { ascending: true });

  return (
    <section className="space-y-5 rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Project Chat</h1>
          <p className="mt-1 text-sm text-slate-600">
            <span className="font-medium">Project:</span> {project.title}
          </p>
          <p className="text-sm text-slate-600">
            <span className="font-medium">Status:</span> {project.status}
          </p>
        </div>

        <Link href="/projects" className="text-sm text-brand-700 hover:underline">
          ← Back to Projects
        </Link>
      </div>

      <ChatRoom projectId={projectId} currentUserId={user.id} initialMessages={messages} />
    </section>
  );
}
