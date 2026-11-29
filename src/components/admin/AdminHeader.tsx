import React from 'react';
import { Menu, RefreshCw, Plus, ExternalLink } from 'lucide-react';
import type { AdminTab } from '../../types/admin';

interface AdminHeaderProps {
  currentTab: AdminTab;
  onToggleSidebar: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  onOpenAddProjectModal: () => void;
  onOpenAddBlogModal: () => void;
}

const tabTitles: Record<AdminTab, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Ringkasan Dashboard',
    subtitle: 'Gambaran umum performa, statistik portofolio, dan aktivitas terkini',
  },
  blogs: {
    title: 'Manajemen Blog',
    subtitle: 'Tulis dan kelola pengalaman, cerita, atau tanya jawab beserta galeri foto',
  },
  comments: {
    title: 'Diskusi & Tanya Jawab Blog',
    subtitle: 'Balas pertanyaan dan komentar pengunjung secara langsung sebagai Penulis',
  },
  projects: {
    title: 'Manajemen Project',
    subtitle: 'Kelola seluruh daftar proyek, thumbnail, tag, dan link demo Anda',
  },
  messages: {
    title: 'Kotak Masuk Pesan',
    subtitle: 'Pesan dan pertanyaan yang dikirim oleh pengunjung melalui formulir kontak',
  },
  database: {
    title: 'Status Database & SQL Tool',
    subtitle: 'Koneksi Supabase, status tabel, dan skrip SQL pembantu',
  },
};

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  currentTab,
  onToggleSidebar,
  onRefresh,
  isRefreshing,
  onOpenAddProjectModal,
  onOpenAddBlogModal,
}) => {
  const info = tabTitles[currentTab] || {
    title: 'Admin Dashboard',
    subtitle: 'Kelola website portofolio Anda',
  };

  return (
    <header className="sticky top-0 z-30 bg-white/75 backdrop-blur-2xl border-b border-neutral-200/80 px-4 sm:px-8 py-4 transition-all">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left: Mobile hamburger & Page Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="w-9 h-9 rounded-full flex items-center justify-center bg-gradient-to-b from-white via-neutral-100/70 to-neutral-200/50 border border-white ring-1 ring-neutral-900/[0.09] shadow-xs text-neutral-800 lg:hidden cursor-pointer"
            aria-label="Buka navigasi menu"
          >
            <Menu className="w-4 h-4" />
          </button>

          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-neutral-950 tracking-tight">
              {info.title}
            </h1>
            <p className="text-xs sm:text-sm text-neutral-500 hidden sm:block">
              {info.subtitle}
            </p>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5 self-end sm:self-auto">
          {/* Liquid Glass Refresh Button */}
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-neutral-700 hover:text-neutral-950 bg-gradient-to-b from-white/95 via-neutral-100/60 to-neutral-200/45 border border-white ring-1 ring-neutral-900/[0.09] rounded-full shadow-[0_4px_12px_rgba(0,0,0,0.05),inset_0_1px_1px_rgba(255,255,255,1)] transition-all disabled:opacity-50 cursor-pointer"
            title="Muat Ulang Data"
          >
            <RefreshCw className={`w-3.5 h-3.5 sm:w-4 sm:h-4 text-neutral-500 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          {/* Primary Monochrome Pill Action Button */}
          <button
            onClick={currentTab === 'blogs' ? onOpenAddBlogModal : onOpenAddProjectModal}
            className="flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-neutral-950 hover:bg-neutral-800 rounded-full shadow-[0_10px_24px_rgba(0,0,0,0.14)] transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{currentTab === 'blogs' ? 'Tulis Blog' : 'Tambah Project'}</span>
          </button>

          {/* View Website */}
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-9 h-9 flex items-center justify-center text-neutral-600 hover:text-neutral-950 bg-gradient-to-b from-white/95 via-neutral-100/60 to-neutral-200/45 border border-white ring-1 ring-neutral-900/[0.09] rounded-full shadow-[0_4px_12px_rgba(0,0,0,0.05),inset_0_1px_1px_rgba(255,255,255,1)] transition-all hover:scale-105"
            title="Buka Website Portofolio"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </header>
  );
};
