import React from 'react';
import { 
  FolderKanban, 
  BookOpen,
  Star, 
  Code, 
  Mail, 
  Plus, 
  ArrowRight, 
  Database, 
  CheckCircle2, 
  ExternalLink,
  Edit3,
  Clock,
  Sparkles,
  Layers
} from 'lucide-react';
import type { ProjectItem, BlogPostItem, ContactMessageItem, AdminTab } from '../../types/admin';
import { siteProfile } from '../../config/siteProfile';

interface DashboardOverviewProps {
  projects: ProjectItem[];
  blogs: BlogPostItem[];
  isBlogsTableReady: boolean;
  messages: ContactMessageItem[];
  isMessagesTableReady: boolean;
  onNavigateTab: (tab: AdminTab) => void;
  onOpenAddModal: () => void;
  onOpenAddBlogModal: () => void;
  onOpenEditModal: (project: ProjectItem) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  projects,
  blogs,
  isBlogsTableReady,
  messages,
  isMessagesTableReady,
  onNavigateTab,
  onOpenAddModal,
  onOpenAddBlogModal,
  onOpenEditModal,
}) => {
  // Statistics calculations
  const totalProjects = projects.length;
  const featuredProjects = projects.filter(p => p.featured);
  const featuredCount = featuredProjects.length;
  
  // Extract all unique tags
  const allTags = projects.flatMap(p => p.tags || []);
  const tagCounts = allTags.reduce((acc, tag) => {
    acc[tag] = (acc[tag] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const uniqueTagsList = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  const recentProjects = [...projects].slice(0, 4);

  return (
    <div className="space-y-8">
      {/* Editorial Monochrome Welcome Banner (matching front page aesthetic) */}
      <div className="relative overflow-hidden rounded-3xl bg-neutral-950 text-white p-7 sm:p-9 shadow-[0_20px_50px_rgba(0,0,0,0.14)] border border-neutral-800">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-neutral-200 text-[11px] font-semibold uppercase tracking-[0.18em] mb-3">
            <Sparkles className="w-3.5 h-3.5 text-white" />
            Portfolio Control Center
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-black tracking-tight">
            Halo, {siteProfile.name}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-neutral-400 leading-relaxed">
            Selamat datang di pusat kendali portofolio Anda. Kelola tulisan blog, karya proyek, dan pantau pesan masuk dari pengunjung secara real-time.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={onOpenAddBlogModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-neutral-200 text-neutral-950 text-xs sm:text-sm font-semibold shadow-md transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              Tulis Blog Baru
            </button>
            <button
              onClick={onOpenAddModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs sm:text-sm font-medium backdrop-blur-sm transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4 text-neutral-200" />
              Tambah Project Baru
            </button>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-transparent hover:bg-white/10 text-neutral-300 hover:text-white border border-neutral-700 text-xs sm:text-sm font-medium transition-all"
            >
              <span>Kunjungi Website</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Subtle monochrome architectural ring & soft glow */}
        <div className="absolute -right-14 -top-14 w-72 h-72 rounded-full border border-white/10 pointer-events-none" />
        <div className="absolute right-8 -bottom-24 w-56 h-56 rounded-full border border-dashed border-white/10 pointer-events-none" />
        <div
          className="absolute top-0 right-0 w-96 h-96 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at top right, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 65%)',
          }}
        />
      </div>

      {/* 4 Monochrome Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* Card 1: Total Proyek */}
        <div
          onClick={() => onNavigateTab('projects')}
          className="bg-neutral-50/80 hover:bg-white p-5 rounded-3xl border border-neutral-200/90 hover:border-neutral-400 shadow-[0_6px_22px_rgba(0,0,0,0.03)] hover:shadow-[0_14px_34px_rgba(0,0,0,0.07)] transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-[0.16em]">
              Total Proyek
            </span>
            <div className="w-10 h-10 rounded-2xl bg-white group-hover:bg-neutral-950 border border-neutral-200 group-hover:border-neutral-950 text-neutral-700 group-hover:text-white flex items-center justify-center transition-colors">
              <FolderKanban className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-display text-3xl font-black text-neutral-950 tracking-tight">
              {totalProjects}
            </span>
            <span className="text-xs text-neutral-500">item terdaftar</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-neutral-700 group-hover:text-neutral-950 font-semibold">
            <span>Kelola semua proyek</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Card 2: Proyek Unggulan */}
        <div
          onClick={() => onNavigateTab('projects')}
          className="bg-neutral-50/80 hover:bg-white p-5 rounded-3xl border border-neutral-200/90 hover:border-neutral-400 shadow-[0_6px_22px_rgba(0,0,0,0.03)] hover:shadow-[0_14px_34px_rgba(0,0,0,0.07)] transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-[0.16em]">
              Proyek Unggulan
            </span>
            <div className="w-10 h-10 rounded-2xl bg-white group-hover:bg-neutral-950 border border-neutral-200 group-hover:border-neutral-950 text-neutral-700 group-hover:text-white flex items-center justify-center transition-colors">
              <Star className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-display text-3xl font-black text-neutral-950 tracking-tight">
              {featuredCount}
            </span>
            <span className="text-xs text-neutral-500">ditandai featured</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-neutral-700 group-hover:text-neutral-950 font-semibold">
            <span>{Math.round((featuredCount / (totalProjects || 1)) * 100)}% dari total proyek</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Card 3: Tulisan Blog */}
        <div
          onClick={() => onNavigateTab('blogs')}
          className="bg-neutral-50/80 hover:bg-white p-5 rounded-3xl border border-neutral-200/90 hover:border-neutral-400 shadow-[0_6px_22px_rgba(0,0,0,0.03)] hover:shadow-[0_14px_34px_rgba(0,0,0,0.07)] transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-[0.16em]">
              Tulisan Blog
            </span>
            <div className="w-10 h-10 rounded-2xl bg-white group-hover:bg-neutral-950 border border-neutral-200 group-hover:border-neutral-950 text-neutral-700 group-hover:text-white flex items-center justify-center transition-colors">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-display text-3xl font-black text-neutral-950 tracking-tight">
              {blogs.length}
            </span>
            <span className="text-xs text-neutral-500">
              {isBlogsTableReady ? 'artikel tersimpan' : 'siap diaktifkan'}
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-neutral-700 group-hover:text-neutral-950 font-semibold">
            <span>Kelola semua blog</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Card 4: Pesan Masuk */}
        <div
          onClick={() => onNavigateTab('messages')}
          className="bg-neutral-50/80 hover:bg-white p-5 rounded-3xl border border-neutral-200/90 hover:border-neutral-400 shadow-[0_6px_22px_rgba(0,0,0,0.03)] hover:shadow-[0_14px_34px_rgba(0,0,0,0.07)] transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-[0.16em]">
              Pesan Masuk
            </span>
            <div className="w-10 h-10 rounded-2xl bg-white group-hover:bg-neutral-950 border border-neutral-200 group-hover:border-neutral-950 text-neutral-700 group-hover:text-white flex items-center justify-center transition-colors">
              <Mail className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-display text-3xl font-black text-neutral-950 tracking-tight">
              {messages.length}
            </span>
            <span className="text-xs text-neutral-500">
              {isMessagesTableReady ? 'pesan diterima' : 'siap diaktifkan'}
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-neutral-700 group-hover:text-neutral-950 font-semibold">
            <span>Lihat kotak masuk</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>

      {/* Main Content Split: Recent Projects & Tech Stack distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Left Column (2 cols): Proyek Terbaru */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-neutral-200/90 p-6 shadow-[0_8px_28px_rgba(0,0,0,0.04)]">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-100 mb-5">
              <div>
                <h3 className="font-display text-base font-bold text-neutral-950">
                  Daftar Proyek Terbaru
                </h3>
                <p className="text-xs text-neutral-500">
                  Proyek yang saat ini tersimpan di database Anda
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={onOpenAddModal}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-neutral-950 hover:bg-neutral-800 rounded-full transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah
                </button>
                <button
                  onClick={() => onNavigateTab('projects')}
                  className="text-xs font-semibold text-neutral-500 hover:text-neutral-950 px-2.5 py-1.5 rounded-full hover:bg-neutral-100 transition-colors cursor-pointer"
                >
                  Semua ({totalProjects})
                </button>
              </div>
            </div>

            {recentProjects.length === 0 ? (
              <div className="text-center py-12 px-4 border border-dashed border-neutral-200 rounded-2xl">
                <FolderKanban className="w-12 h-12 text-neutral-300 mx-auto mb-3" />
                <h4 className="text-sm font-semibold text-neutral-800">Belum ada proyek</h4>
                <p className="text-xs text-neutral-500 mt-1 max-w-sm mx-auto">
                  Mulai tambahkan proyek portofolio Anda untuk memamerkan karya terbaik kepada pengunjung.
                </p>
                <button
                  onClick={onOpenAddModal}
                  className="mt-4 px-5 py-2.5 bg-neutral-950 text-white text-xs font-semibold rounded-full hover:bg-neutral-800 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Tambah Proyek Pertama
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {recentProjects.map((project) => (
                  <div
                    key={project.id}
                    className="p-4 rounded-2xl border border-neutral-200/80 hover:border-neutral-400 bg-neutral-50/70 hover:bg-white transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      {/* Project Thumbnail / Icon */}
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-neutral-200 shrink-0 flex items-center justify-center border border-neutral-200">
                        {project.thumbnail_url ? (
                          <img
                            src={project.thumbnail_url}
                            alt={project.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          <Layers className="w-5 h-5 text-neutral-400" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-bold text-neutral-950 text-sm truncate">
                            {project.title}
                          </h4>
                          {project.featured && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-neutral-900 bg-neutral-200/80 px-2 py-0.5 rounded-full">
                              <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" /> Featured
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-neutral-500 mt-1 line-clamp-1">
                          {project.description || 'Tidak ada deskripsi'}
                        </p>

                        {/* Tags */}
                        {project.tags && project.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {project.tags.slice(0, 3).map((tag, idx) => (
                              <span
                                key={idx}
                                className="text-[10px] bg-white border border-neutral-200 text-neutral-700 px-2 py-0.5 rounded-md font-medium"
                              >
                                {tag}
                              </span>
                            ))}
                            {project.tags.length > 3 && (
                              <span className="text-[10px] text-neutral-400">
                                +{project.tags.length - 3} lainnya
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Quick Edit Action */}
                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      <button
                        onClick={() => onOpenEditModal(project)}
                        className="px-3.5 py-1.5 text-xs font-semibold text-neutral-700 hover:text-neutral-950 bg-white hover:bg-neutral-100 border border-neutral-200 rounded-full transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-neutral-500" />
                        <span>Edit</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (1 col): Tech Stack Cloud & Database Status */}
        <div className="space-y-6">
          {/* Tech Stack Distribution Widget */}
          <div className="bg-white rounded-3xl border border-neutral-200/90 p-6 shadow-[0_8px_28px_rgba(0,0,0,0.04)]">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100 mb-4">
              <h3 className="font-display text-base font-bold text-neutral-950 flex items-center gap-2">
                <Code className="w-4 h-4 text-neutral-800" />
                Distribusi Tech Stack
              </h3>
              <span className="text-xs font-medium text-neutral-400">
                {uniqueTagsList.length} stack
              </span>
            </div>

            {uniqueTagsList.length === 0 ? (
              <p className="text-xs text-neutral-500 py-4 text-center">
                Belum ada tag/teknologi yang ditambahkan ke proyek.
              </p>
            ) : (
              <div className="space-y-3">
                {uniqueTagsList.map(([tag, count]) => {
                  const percentage = Math.round((count / (totalProjects || 1)) * 100);
                  return (
                    <div key={tag} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-neutral-800">{tag}</span>
                        <span className="text-neutral-400 text-[11px] font-mono">
                          {count} proyek ({percentage}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-neutral-950 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(percentage, 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Supabase Connection Health Widget */}
          <div className="bg-neutral-950 text-white rounded-3xl p-6 shadow-[0_16px_40px_rgba(0,0,0,0.14)] border border-neutral-800">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-white">
                  <Database className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Status Supabase</h4>
                  <p className="text-[11px] text-emerald-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Terhubung &amp; Siap
                  </p>
                </div>
              </div>
              <button
                onClick={() => onNavigateTab('database')}
                className="text-xs text-neutral-300 hover:text-white font-semibold flex items-center gap-1 cursor-pointer"
              >
                Detail <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-between">
                <span className="text-neutral-400">Tabel `blogs`</span>
                <span className={`font-medium flex items-center gap-1 ${isBlogsTableReady ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {isBlogsTableReady ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" /> {blogs.length} data
                    </>
                  ) : (
                    <>
                      <Clock className="w-3.5 h-3.5" /> Perlu Setup
                    </>
                  )}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-between">
                <span className="text-neutral-400">Tabel `projects`</span>
                <span className="text-emerald-400 font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {totalProjects} data
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-between">
                <span className="text-neutral-400">Tabel `messages`</span>
                <span className={`font-medium flex items-center gap-1 ${isMessagesTableReady ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {isMessagesTableReady ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" /> {messages.length} data
                    </>
                  ) : (
                    <>
                      <Clock className="w-3.5 h-3.5" /> Perlu Setup
                    </>
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
