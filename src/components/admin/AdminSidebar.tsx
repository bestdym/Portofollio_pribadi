import React from 'react';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  BookOpen,
  MessageSquare,
  FolderKanban,
  Mail,
  Database,
  ArrowUpRight,
  Sparkles,
  ShieldCheck,
  LogOut,
  X,
} from 'lucide-react';
import type { AdminTab } from '../../types/admin';
import { siteProfile } from '../../config/siteProfile';

interface AdminSidebarProps {
  currentTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  isOpen: boolean;
  onClose: () => void;
  blogCount: number;
  commentCount: number;
  projectCount: number;
  messageCount: number;
  isSupabaseConnected: boolean;
  onLogout: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  currentTab,
  onSelectTab,
  isOpen,
  onClose,
  blogCount,
  commentCount,
  projectCount,
  messageCount,
  isSupabaseConnected,
  onLogout,
}) => {
  const navItems = [
    {
      id: 'dashboard' as AdminTab,
      label: 'Ringkasan',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'blogs' as AdminTab,
      label: 'Kelola Blog',
      icon: BookOpen,
      badge: blogCount > 0 ? blogCount : null,
    },
    {
      id: 'comments' as AdminTab,
      label: 'Diskusi Blog',
      icon: MessageSquare,
      badge: commentCount > 0 ? commentCount : null,
    },
    {
      id: 'projects' as AdminTab,
      label: 'Kelola Project',
      icon: FolderKanban,
      badge: projectCount > 0 ? projectCount : null,
    },
    {
      id: 'messages' as AdminTab,
      label: 'Pesan Masuk',
      icon: Mail,
      badge: messageCount > 0 ? messageCount : null,
    },
    {
      id: 'database' as AdminTab,
      label: 'Database & SQL',
      icon: Database,
      badge: isSupabaseConnected ? 'Live' : 'Warning',
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-neutral-950/25 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      {/* Light Monochrome Liquid-Glass Sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-white/80 backdrop-blur-2xl text-neutral-800 border-r border-neutral-200/80 shadow-[8px_0_32px_rgba(0,0,0,0.03)] flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="p-6 border-b border-neutral-200/70 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-neutral-950 flex items-center justify-center shadow-[0_8px_20px_rgba(0,0,0,0.16)] text-white">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="font-display font-black text-neutral-950 text-base tracking-tight">
                Admin Studio
              </h2>
              <p className="text-[11px] text-neutral-400 font-medium">
                Portfolio Control Center
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-neutral-400 hover:text-neutral-950 hover:bg-neutral-100 lg:hidden transition-colors cursor-pointer"
            aria-label="Tutup Menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Database Status Indicator */}
        <div className="mx-4 my-3.5 px-3.5 py-2.5 rounded-2xl bg-neutral-50/90 border border-neutral-200/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5">
              {isSupabaseConnected ? (
                <>
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </>
              ) : (
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
              )}
            </span>
            <span className="text-xs font-semibold text-neutral-700">
              {isSupabaseConnected ? 'Supabase Terhubung' : 'Mode Offline/Demo'}
            </span>
          </div>
          <ShieldCheck
            className={`w-4 h-4 ${isSupabaseConnected ? 'text-emerald-600' : 'text-amber-500'}`}
          />
        </div>

        {/* Navigation Menu (Liquid Glass Active Pill matching front Navbar) */}
        <div className="flex-1 px-4 py-3 space-y-1 overflow-y-auto">
          <div className="text-[10px] font-semibold text-neutral-400 uppercase tracking-[0.2em] px-3 mb-2">
            Menu Utama
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  onClose();
                }}
                className={`relative w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-sm transition-colors cursor-pointer ${
                  isActive
                    ? 'text-neutral-950 font-semibold'
                    : 'text-neutral-500 hover:text-neutral-950 hover:bg-neutral-100/70 font-medium'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="adminSidebarGlassPill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-2xl bg-gradient-to-b from-white via-neutral-100/80 to-neutral-200/55 border border-white ring-1 ring-neutral-900/[0.09] shadow-[0_6px_18px_rgba(0,0,0,0.07),inset_0_1.5px_1px_rgba(255,255,255,1)]"
                  />
                )}

                <div className="relative z-10 flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? 'text-neutral-950' : 'text-neutral-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>

                {item.badge !== null && (
                  <span
                    className={`relative z-10 text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                      item.badge === 'Live'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80'
                        : item.badge === 'Warning'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200/80'
                        : isActive
                        ? 'bg-neutral-950 text-white'
                        : 'bg-neutral-100 text-neutral-600 border border-neutral-200/80'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom Profile & Public Site Link */}
        <div className="p-4 border-t border-neutral-200/70 bg-neutral-50/60 space-y-3">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between w-full px-3.5 py-2.5 rounded-full text-xs font-semibold text-neutral-700 bg-white hover:bg-neutral-950 hover:text-white border border-neutral-200/90 hover:border-neutral-950 shadow-[0_4px_12px_rgba(0,0,0,0.03)] transition-all group"
          >
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-neutral-950 group-hover:bg-white transition-colors"></span>
              Lihat Web Portofolio
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-white transition-colors" />
          </a>

          <div className="flex items-center justify-between gap-2 px-1 pt-1">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-neutral-950 text-white flex items-center justify-center text-xs font-bold shrink-0">
                {siteProfile.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-neutral-950 truncate">
                  {siteProfile.name}
                </p>
                <p className="text-[11px] text-neutral-500 truncate">
                  {siteProfile.title}
                </p>
              </div>
            </div>
            <button
              onClick={onLogout}
              className="p-2 rounded-full text-neutral-400 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0 cursor-pointer"
              title="Keluar dari Admin"
              aria-label="Keluar dari Admin"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
