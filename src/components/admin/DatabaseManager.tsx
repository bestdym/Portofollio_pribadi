import React, { useState } from 'react';
import { Database, CheckCircle2, AlertCircle, Copy, Check, ExternalLink, Shield, Server, RefreshCw } from 'lucide-react';

interface DatabaseManagerProps {
  supabaseUrl: string;
  isPlaceholder: boolean;
  blogCount: number;
  isBlogsReady: boolean;
  commentCount: number;
  isCommentsReady: boolean;
  projectCount: number;
  isProjectsReady: boolean;
  messageCount: number;
  isMessagesReady: boolean;
  onRefresh: () => void;
}

export const DatabaseManager: React.FC<DatabaseManagerProps> = ({
  supabaseUrl,
  isPlaceholder,
  blogCount,
  isBlogsReady,
  commentCount,
  isCommentsReady,
  projectCount,
  isProjectsReady,
  messageCount,
  isMessagesReady,
  onRefresh,
}) => {
  const [copiedScript, setCopiedScript] = useState<string | null>(null);

  const fullSchemaSql = `-- ==========================================
-- SKRIP SETUP SUPABASE LENGKAP - PORTOFOLIO
-- ==========================================

-- 1. Tabel Proyek (projects)
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  thumbnail_url TEXT,
  tags TEXT[] DEFAULT '{}',
  demo_url TEXT,
  github_url TEXT,
  featured BOOLEAN DEFAULT false,
  weight NUMERIC DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabel Pesan Masuk (messages)
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Tabel Blog (blogs)
CREATE TABLE IF NOT EXISTS public.blogs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL DEFAULT 'Cerita',
  excerpt TEXT,
  content TEXT NOT NULL,
  cover_image TEXT,
  gallery_images TEXT[] DEFAULT '{}',
  published BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Tabel Diskusi / Tanya Jawab Blog (blog_comments)
CREATE TABLE IF NOT EXISTS public.blog_comments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  blog_id UUID NOT NULL REFERENCES public.blogs(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES public.blog_comments(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  content TEXT NOT NULL,
  is_admin BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blogs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_comments ENABLE ROW LEVEL SECURITY;

-- Publik bisa melihat proyek & admin bisa kelola
DROP POLICY IF EXISTS "Public projects read" ON public.projects;
DROP POLICY IF EXISTS "Public projects all" ON public.projects;
CREATE POLICY "Public projects read" ON public.projects FOR SELECT USING (true);
CREATE POLICY "Public projects all" ON public.projects FOR ALL USING (true) WITH CHECK (true);

-- Publik bisa membaca blog & admin bisa kelola
DROP POLICY IF EXISTS "Public blogs read" ON public.blogs;
DROP POLICY IF EXISTS "Public blogs all" ON public.blogs;
CREATE POLICY "Public blogs read" ON public.blogs FOR SELECT USING (true);
CREATE POLICY "Public blogs all" ON public.blogs FOR ALL USING (true) WITH CHECK (true);

-- Publik bisa baca & kirim tanya jawab di blog, admin bisa balas/hapus
DROP POLICY IF EXISTS "Public blog comments read" ON public.blog_comments;
DROP POLICY IF EXISTS "Public blog comments insert" ON public.blog_comments;
DROP POLICY IF EXISTS "Public blog comments delete" ON public.blog_comments;
CREATE POLICY "Public blog comments read" ON public.blog_comments FOR SELECT USING (true);
CREATE POLICY "Public blog comments insert" ON public.blog_comments FOR INSERT WITH CHECK (true);
CREATE POLICY "Public blog comments delete" ON public.blog_comments FOR DELETE USING (true);

-- Publik bisa kirim pesan kontak, dan admin bisa baca/hapus
DROP POLICY IF EXISTS "Public messages insert" ON public.messages;
DROP POLICY IF EXISTS "Public messages read" ON public.messages;
DROP POLICY IF EXISTS "Public messages delete" ON public.messages;
CREATE POLICY "Public messages insert" ON public.messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Public messages read" ON public.messages FOR SELECT USING (true);
CREATE POLICY "Public messages delete" ON public.messages FOR DELETE USING (true);
`;

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedScript(label);
    setTimeout(() => setCopiedScript(null), 2500);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Connection Info Card */}
      <div className="bg-white rounded-3xl border border-neutral-200/90 shadow-[0_8px_28px_rgba(0,0,0,0.04)] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-neutral-100 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-neutral-950 text-white flex items-center justify-center">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-neutral-950">
                Informasi Supabase Backend
              </h3>
              <p className="text-xs text-neutral-500">
                Parameter koneksi database PostgreSQL &amp; Supabase API
              </p>
            </div>
          </div>

          <button
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-neutral-700 hover:text-neutral-950 bg-neutral-100 hover:bg-neutral-200 rounded-full transition-colors self-start sm:self-auto cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Uji Ulang Koneksi
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/80 space-y-1">
            <span className="text-neutral-500 font-medium">Supabase URL</span>
            <p className="font-mono text-neutral-950 font-semibold break-all">
              {supabaseUrl || 'https://placeholder.supabase.co'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/80 space-y-1">
            <span className="text-neutral-500 font-medium">Status Kunci Anonim</span>
            <div className="flex items-center gap-2">
              <span className={`inline-block w-2 h-2 rounded-full ${!isPlaceholder ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              <span className="font-semibold text-neutral-900">
                {!isPlaceholder ? 'Varian Anon Key Terkonfigurasi' : 'Menggunakan Kunci Dummy / Demo'}
              </span>
            </div>
          </div>
        </div>

        {/* Tables Health Grid */}
        <div className="pt-2">
          <h4 className="text-[11px] font-bold text-neutral-500 uppercase tracking-[0.18em] mb-3 flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-neutral-800" />
            Status Tabel Database
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl border border-neutral-200 flex items-center justify-between bg-neutral-50/70">
              <div>
                <p className="font-mono text-xs font-semibold text-neutral-950">blogs</p>
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  {isBlogsReady ? `${blogCount} tulisan` : 'Belum dibuat'}
                </p>
              </div>
              {isBlogsReady ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              ) : (
                <AlertCircle className="w-5 h-5 text-amber-500" />
              )}
            </div>

            <div className="p-4 rounded-2xl border border-neutral-200 flex items-center justify-between bg-neutral-50/70">
              <div>
                <p className="font-mono text-xs font-semibold text-neutral-950">blog_comments</p>
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  {isCommentsReady ? `${commentCount} diskusi` : 'Belum dibuat'}
                </p>
              </div>
              {isCommentsReady ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              ) : (
                <AlertCircle className="w-5 h-5 text-amber-500" />
              )}
            </div>

            <div className="p-4 rounded-2xl border border-neutral-200 flex items-center justify-between bg-neutral-50/70">
              <div>
                <p className="font-mono text-xs font-semibold text-neutral-950">projects</p>
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  {isProjectsReady ? `${projectCount} baris data` : 'Belum dibuat'}
                </p>
              </div>
              {isProjectsReady ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              ) : (
                <AlertCircle className="w-5 h-5 text-amber-500" />
              )}
            </div>

            <div className="p-4 rounded-2xl border border-neutral-200 flex items-center justify-between bg-neutral-50/70">
              <div>
                <p className="font-mono text-xs font-semibold text-neutral-950">messages</p>
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  {isMessagesReady ? `${messageCount} pesan` : 'Belum dibuat'}
                </p>
              </div>
              {isMessagesReady ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              ) : (
                <AlertCircle className="w-5 h-5 text-amber-500" />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* SQL Script Generator Card */}
      <div className="bg-neutral-950 text-white rounded-3xl border border-neutral-800 p-6 space-y-4 shadow-[0_18px_46px_rgba(0,0,0,0.14)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-800">
          <div>
            <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
              <Database className="w-4 h-4 text-neutral-300" />
              Skrip SQL Struktur Database Lengkap
            </h3>
            <p className="text-xs text-neutral-400">
              Salin dan jalankan di SQL Editor Supabase untuk memastikan semua tabel dan RLS aktif sempurna
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => copyToClipboard(fullSchemaSql, 'all')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-neutral-200 text-neutral-950 text-xs font-semibold transition-all shadow-xs cursor-pointer"
            >
              {copiedScript === 'all' ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Tersalin!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Salin Skrip SQL
                </>
              )}
            </button>
            <a
              href="https://supabase.com/dashboard"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-full text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
              title="Buka Supabase Dashboard"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div className="relative rounded-2xl bg-black/60 p-4 font-mono text-xs overflow-x-auto max-h-72 text-neutral-300 border border-neutral-800">
          <pre>{fullSchemaSql}</pre>
        </div>
      </div>
    </div>
  );
};
