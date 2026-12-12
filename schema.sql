-- PostgreSQL / Supabase starter schema.
create extension if not exists pgcrypto;

create table communities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  language_name text not null default 'Ekpeye',
  variety_label text not null,
  description text,
  created_at timestamptz not null default now()
);

create table speakers (
  id uuid primary key default gen_random_uuid(),
  display_name text not null,
  community_id uuid references communities(id),
  reviewer_status text not null default 'pending'
    check (reviewer_status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create table phrases (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references communities(id),
  english_meaning text not null,
  ekpeye_text text not null,
  context_notes text,
  keywords text[] not null default '{}',
  dialect_notes text,
  review_status text not null default 'pending'
    check (review_status in ('pending','approved','rejected')),
  created_by uuid references speakers(id),
  reviewed_by uuid references speakers(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table phrase_audio (
  id uuid primary key default gen_random_uuid(),
  phrase_id uuid not null references phrases(id) on delete cascade,
  speaker_id uuid references speakers(id),
  storage_url text not null,
  recording_notes text,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table lessons (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references communities(id),
  title text not null,
  level text not null check (level in ('beginner','intermediate','advanced')),
  topic text not null,
  lesson_order integer not null default 0,
  published boolean not null default false
);

create table lesson_phrases (
  lesson_id uuid references lessons(id) on delete cascade,
  phrase_id uuid references phrases(id) on delete cascade,
  position integer not null default 0,
  primary key (lesson_id, phrase_id)
);

create table learner_profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique not null,
  community_id uuid references communities(id),
  self_assessed_level text not null default 'beginner',
  preferred_mode text not null default 'voice',
  created_at timestamptz not null default now()
);

create table practice_sessions (
  id uuid primary key default gen_random_uuid(),
  learner_id uuid not null references learner_profiles(id),
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  input_mode text not null default 'voice',
  topic text
);

create table practice_turns (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references practice_sessions(id) on delete cascade,
  learner_text text not null,
  detected_language text,
  intended_meaning text,
  phrase_id uuid references phrases(id),
  feedback text,
  outcome text not null default 'needs_review',
  created_at timestamptz not null default now()
);

create table learner_phrase_progress (
  learner_id uuid references learner_profiles(id) on delete cascade,
  phrase_id uuid references phrases(id) on delete cascade,
  attempts integer not null default 0,
  successful_recalls integer not null default 0,
  last_practised_at timestamptz,
  next_review_at timestamptz,
  primary key (learner_id, phrase_id)
);

create index phrases_community_status_idx on phrases(community_id, review_status);
create index phrases_keywords_idx on phrases using gin(keywords);

-- Production security note:
-- Enable RLS on all tables. Learners may read approved community phrases.
-- Only authenticated, approved reviewers may approve phrases/audio.
-- Learners may read/write only their own profile, sessions and progress.