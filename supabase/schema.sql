-- PING Production PostgreSQL Schema (Supabase)
-- Run this script in the Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text unique,
  full_name text not null default 'PING User',
  bio text not null default 'Hey there! I am using PING',
  avatar_url text,
  cover_url text,
  status_text text not null default 'Available',
  last_seen timestamptz not null default now(),
  is_online boolean not null default false,
  privacy_settings jsonb not null default '{
    "readReceipts": true,
    "strictSecurityMode": false,
    "showLastSeen": true
  }'::jsonb,
  push_token text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. CONVERSATIONS
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('direct', 'group', 'community')),
  title text,
  avatar_url text,
  created_by uuid references public.profiles (id) on delete set null,
  disappearing_seconds integer not null default 0,
  created_at timestamptz not null default now()
);

-- 3. CONVERSATION MEMBERS
create table if not exists public.conversation_members (
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'admin', 'member')),
  is_pinned boolean not null default false,
  is_muted boolean not null default false,
  is_archived boolean not null default false,
  is_locked boolean not null default false,
  unread_count integer not null default 0,
  last_read_at timestamptz not null default now(),
  joined_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

-- 4. MESSAGES
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  type text not null default 'text' check (
    type in ('text', 'image', 'video', 'audio', 'file', 'poll', 'event', 'view_once')
  ),
  content text not null default '',
  media_url text,
  media_meta jsonb not null default '{}'::jsonb,
  reply_to_id uuid references public.messages (id) on delete set null,
  reactions jsonb not null default '{}'::jsonb,
  is_edited boolean not null default false,
  is_deleted boolean not null default false,
  is_starred_by uuid[] not null default '{}',
  is_pinned boolean not null default false,
  created_at timestamptz not null default now()
);

-- 5. CALLS
create table if not exists public.calls (
  id uuid primary key default gen_random_uuid(),
  caller_id uuid not null references public.profiles (id) on delete cascade,
  callee_id uuid references public.profiles (id) on delete set null,
  conversation_id uuid references public.conversations (id) on delete set null,
  type text not null check (type in ('voice', 'video')),
  status text not null default 'ringing' check (
    status in ('ringing', 'connected', 'missed', 'ended')
  ),
  duration_sec integer not null default 0,
  started_at timestamptz not null default now(),
  ended_at timestamptz
);

-- 6. STATUSES
create table if not exists public.statuses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  media_url text,
  caption text,
  bg_color text not null default '#087F5B',
  viewers uuid[] not null default '{}',
  expires_at timestamptz not null default (now() + interval '24 hours'),
  created_at timestamptz not null default now()
);

-- 7. CHANNELS & POSTS
create table if not exists public.channels (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  avatar_url text,
  owner_id uuid references public.profiles (id) on delete set null,
  follower_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.channel_posts (
  id uuid primary key default gen_random_uuid(),
  channel_id uuid not null references public.channels (id) on delete cascade,
  content text not null,
  media_url text,
  reactions jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 8. COMMUNITY EVENTS & RSVPS
create table if not exists public.community_events (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  title text not null,
  location text,
  starts_at timestamptz not null,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.community_event_rsvps (
  event_id uuid not null references public.community_events (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  status text not null check (status in ('going', 'maybe', 'declined')),
  updated_at timestamptz not null default now(),
  primary key (event_id, user_id)
);

-- INDEXES
create index if not exists idx_conversation_members_user on public.conversation_members (user_id);
create index if not exists idx_messages_conversation_created on public.messages (conversation_id, created_at desc);
create index if not exists idx_calls_caller_callee on public.calls (caller_id, callee_id, started_at desc);
create index if not exists idx_statuses_expires_at on public.statuses (expires_at desc);
create index if not exists idx_channel_posts_channel on public.channel_posts (channel_id, created_at desc);

-- ROW LEVEL SECURITY (RLS)
alter table public.profiles enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.calls enable row level security;
alter table public.statuses enable row level security;
alter table public.channels enable row level security;
alter table public.channel_posts enable row level security;
alter table public.community_events enable row level security;
alter table public.community_event_rsvps enable row level security;

-- Profiles policies
create policy "Profiles are viewable by authenticated users"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id);

-- Conversations policies
create policy "Members can view their conversations"
  on public.conversations for select
  to authenticated
  using (
    exists (
      select 1 from public.conversation_members cm
      where cm.conversation_id = id and cm.user_id = auth.uid()
    )
  );

create policy "Authenticated users can create conversations"
  on public.conversations for insert
  to authenticated
  with check (auth.uid() = created_by);

-- Conversation members policies
create policy "Members can view membership of their conversations"
  on public.conversation_members for select
  to authenticated
  using (
    user_id = auth.uid() or exists (
      select 1 from public.conversation_members cm
      where cm.conversation_id = conversation_id and cm.user_id = auth.uid()
    )
  );

create policy "Users can update their own conversation preferences"
  on public.conversation_members for update
  to authenticated
  using (user_id = auth.uid());

-- Messages policies
create policy "Members can read conversation messages"
  on public.messages for select
  to authenticated
  using (
    exists (
      select 1 from public.conversation_members cm
      where cm.conversation_id = conversation_id and cm.user_id = auth.uid()
    )
  );

create policy "Members can send messages"
  on public.messages for insert
  to authenticated
  with check (
    sender_id = auth.uid() and exists (
      select 1 from public.conversation_members cm
      where cm.conversation_id = conversation_id and cm.user_id = auth.uid()
    )
  );

create policy "Senders can update their own messages"
  on public.messages for update
  to authenticated
  using (sender_id = auth.uid());

-- Calls policies
create policy "Participants can view their calls"
  on public.calls for select
  to authenticated
  using (caller_id = auth.uid() or callee_id = auth.uid());

create policy "Users can initiate calls"
  on public.calls for insert
  to authenticated
  with check (caller_id = auth.uid());

create policy "Participants can update call status"
  on public.calls for update
  to authenticated
  using (caller_id = auth.uid() or callee_id = auth.uid());

-- Statuses policies
create policy "Active statuses are viewable by authenticated users"
  on public.statuses for select
  to authenticated
  using (expires_at > now());

create policy "Users can publish their own status"
  on public.statuses for insert
  to authenticated
  with check (user_id = auth.uid());

-- Channels & Events policies
create policy "Channels are publicly readable to authenticated users"
  on public.channels for select to authenticated using (true);

create policy "Channel posts are readable to authenticated users"
  on public.channel_posts for select to authenticated using (true);

create policy "Community events readable by conversation members"
  on public.community_events for select
  to authenticated
  using (
    exists (
      select 1 from public.conversation_members cm
      where cm.conversation_id = conversation_id and cm.user_id = auth.uid()
    )
  );

create policy "Users can manage their own event RSVPs"
  on public.community_event_rsvps for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- REALTIME PUBLICATION
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.conversations;
alter publication supabase_realtime add table public.conversation_members;
alter publication supabase_realtime add table public.calls;
alter publication supabase_realtime add table public.statuses;
