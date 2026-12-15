import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

interface WebhookPayload {
  record?: {
    conversation_id: string;
    sender_id: string;
    content: string | null;
    type: string;
  };
  conversation_id?: string;
  sender_id?: string;
  content?: string | null;
  type?: string;
}

Deno.serve(async (req: Request) => {
  try {
    const body = (await req.json()) as WebhookPayload;
    const msg = body.record ?? body;
    if (!msg.conversation_id || !msg.sender_id) {
      return new Response(JSON.stringify({ ok: false, reason: "missing_fields" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const supabase = createClient(supabaseUrl, serviceKey);

    const { data: sender } = await supabase
      .from("profiles")
      .select("full_name, username")
      .eq("id", msg.sender_id)
      .maybeSingle();

    const senderName =
      (sender?.full_name as string | undefined) ||
      (sender?.username as string | undefined) ||
      "PING";

    const { data: members } = await supabase
      .from("conversation_members")
      .select("user_id, is_muted")
      .eq("conversation_id", msg.conversation_id)
      .neq("user_id", msg.sender_id);

    const targetIds = (members ?? [])
      .filter((m) => !m.is_muted)
      .map((m) => m.user_id as string);

    if (targetIds.length === 0) {
      return new Response(JSON.stringify({ ok: true, sent: 0 }), {
        headers: { "Content-Type": "application/json" },
      });
    }

    const { data: profiles } = await supabase
      .from("profiles")
      .select("push_token")
      .in("id", targetIds)
      .not("push_token", "is", null);

    const tokens = (profiles ?? [])
      .map((p) => p.push_token as string | null)
      .filter((t): t is string => Boolean(t && t.startsWith("ExponentPushToken")));

    if (tokens.length === 0) {
      return new Response(JSON.stringify({ ok: true, sent: 0 }), {
        headers: { "Content-Type": "application/json" },
      });
    }

    const previewBody =
      msg.type === "text"
        ? (msg.content ?? "New message")
        : `Sent a ${msg.type}`;

    const messages = tokens.map((to) => ({
      to,
      sound: "default",
      channelId: "ping_messages",
      title: senderName,
      body: previewBody,
      data: { conversationId: msg.conversation_id },
    }));

    const expoRes = await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(messages),
    });

    const expoJson = await expoRes.json();
    return new Response(JSON.stringify({ ok: true, expo: expoJson }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, error: String(err) }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
});
