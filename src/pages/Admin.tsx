import React, { useState, useEffect } from 'react';
import { supabase, isPlaceholder } from '../lib/supabase';
import type { ProjectItem, BlogPostItem, BlogCommentItem, ContactMessageItem, AdminTab, ToastMessage } from '../types/admin';
import { siteProfile } from '../config/siteProfile';
import { AdminSidebar } from '../components/admin/AdminSidebar';
import { AdminHeader } from '../components/admin/AdminHeader';
import { DashboardOverview } from '../components/admin/DashboardOverview';
import { BlogsManager } from '../components/admin/BlogsManager';
import { BlogModal } from '../components/admin/BlogModal';
import { BlogCommentsManager } from '../components/admin/BlogCommentsManager';
import { ProjectsManager } from '../components/admin/ProjectsManager';
import { ProjectModal } from '../components/admin/ProjectModal';
import { MessagesManager } from '../components/admin/MessagesManager';
import { DatabaseManager } from '../components/admin/DatabaseManager';
import { ToastNotification } from '../components/admin/ToastNotification';
import { AdminLogin } from '../components/admin/AdminLogin';
import {
  getValidAdminSession,
  isAdminSessionValid,
  clearAdminSession,
} from '../utils/adminAuth';
import { subscribeToBlogComments } from '../services/blogCommentService';
import { Loader2 } from 'lucide-react';

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    isAdminSessionValid()
  );
  const [currentTab, setCurrentTab] = useState<AdminTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Data states
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [isProjectsReady, setIsProjectsReady] = useState(false);
  const [blogs, setBlogs] = useState<BlogPostItem[]>([]);
  const [isBlogsReady, setIsBlogsReady] = useState(false);
  const [blogComments, setBlogComments] = useState<BlogCommentItem[]>([]);
  const [isCommentsReady, setIsCommentsReady] = useState(false);
  const [messages, setMessages] = useState<ContactMessageItem[]>([]);
  const [isMessagesReady, setIsMessagesReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Modals & Toasts
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [projectToEdit, setProjectToEdit] = useState<ProjectItem | null>(null);
  const [isBlogModalOpen, setIsBlogModalOpen] = useState(false);
  const [blogToEdit, setBlogToEdit] = useState<BlogPostItem | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: 'success' | 'error' | 'info', title: string, message?: string) => {
    const id = Date.now().toString() + Math.random().toString().slice(2, 6);
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Fetch all initial admin data
  const fetchData = async (silent = false) => {
    if (!silent) setLoading(true);
    setIsRefreshing(true);

    try {
      // 1. Fetch projects
      try {
        const { data: projData, error: projError } = await supabase
          .from('projects')
          .select('*')
          .order('weight', { ascending: true })
          .order('created_at', { ascending: false });

        if (!projError && projData) {
          setProjects(projData as ProjectItem[]);
          setIsProjectsReady(true);
        } else {
          if (projError) console.error('Projects fetch error:', projError);
          setIsProjectsReady(false);
        }
      } catch {
        setIsProjectsReady(false);
      }

      // 2. Fetch messages (if table exists)
      try {
        const { data: msgData, error: msgError } = await supabase
          .from('messages')
          .select('*')
          .order('created_at', { ascending: false });

        if (!msgError && msgData) {
          setMessages(msgData as ContactMessageItem[]);
          setIsMessagesReady(true);
        } else {
          // Table probably doesn't exist yet
          setIsMessagesReady(false);
        }
      } catch {
        setIsMessagesReady(false);
      }

      // 4. Fetch blogs (if table exists)
      try {
        const { data: blogData, error: blogError } = await supabase
          .from('blogs')
          .select('*')
          .order('created_at', { ascending: false });

        if (!blogError && blogData) {
          setBlogs(blogData as BlogPostItem[]);
          setIsBlogsReady(true);
        } else {
          setIsBlogsReady(false);
        }
      } catch {
        setIsBlogsReady(false);
      }

      // 5. Fetch blog comments / Q&A (if table exists)
      try {
        const { data: commentData, error: commentError } = await supabase
          .from('blog_comments')
          .select('*')
          .order('created_at', { ascending: false });

        if (!commentError && commentData) {
          setBlogComments(commentData as BlogCommentItem[]);
          setIsCommentsReady(true);
        } else {
          setIsCommentsReady(false);
        }
      } catch {
        setIsCommentsReady(false);
      }
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) return;

    fetchData();

    // Auto-logout right when the 24-hour session expires (even if tab stays open or returns from sleep)
    const checkExpiry = () => {
      const session = getValidAdminSession();
      if (!session) {
        setIsAuthenticated(false);
      }
    };

    const session = getValidAdminSession();
    const remainingMs = session ? Math.max(0, session.expiresAt - Date.now()) : 0;
    const expiryTimer = window.setTimeout(checkExpiry, remainingMs + 500);
    const intervalId = window.setInterval(checkExpiry, 60_000);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        checkExpiry();
        syncLiveComments();
      }
    };

    // Live sync blog comments in Admin (Realtime + 5s visible-tab polling) so no Refresh click is needed
    const syncLiveComments = async () => {
      try {
        const { data: commentData, error: commentError } = await supabase
          .from('blog_comments')
          .select('*')
          .order('created_at', { ascending: false });

        if (!commentError && commentData) {
          setIsCommentsReady(true);
          setBlogComments((prev) => {
            const next = commentData as BlogCommentItem[];
            const prevSig = prev.map((c) => c.id).join('|');
            const nextSig = next.map((c) => c.id).join('|');
            return prevSig === nextSig ? prev : next;
          });
        }
      } catch {
        // Ignore transient network errors during background sync
      }
    };

    const unsubscribeComments = subscribeToBlogComments(syncLiveComments);
    const commentsPollId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        syncLiveComments();
      }
    }, 5000);

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      window.clearTimeout(expiryTimer);
      window.clearInterval(intervalId);
      window.clearInterval(commentsPollId);
      unsubscribeComments();
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [isAuthenticated]);

  const handleLogout = () => {
    clearAdminSession();
    setIsAuthenticated(false);
  };

  // Handlers for Projects
  const handleOpenAddModal = () => {
    setProjectToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (proj: ProjectItem) => {
    setProjectToEdit(proj);
    setIsModalOpen(true);
  };

  const handleSaveProject = async (projectData: Partial<ProjectItem>) => {
    if (projectToEdit) {
      // Update (avoid sending updated_at so it stays compatible with current projects table schema)
      const { error } = await supabase
        .from('projects')
        .update(projectData)
        .eq('id', projectToEdit.id);

      if (error) throw error;
      addToast('success', 'Proyek Berhasil Diperbarui', `Proyek "${projectData.title}" telah disimpan.`);
    } else {
      // Create
      const { error } = await supabase
        .from('projects')
        .insert([projectData]);

      if (error) throw error;
      addToast('success', 'Proyek Baru Ditambahkan', `Proyek "${projectData.title}" berhasil dibuat.`);
    }

    fetchData(true);
  };

  const handleDeleteProject = async (id: string, title: string) => {
    if (!window.confirm(`Yakin ingin menghapus proyek "${title}"?`)) return;

    // Optimistic UI update
    setProjects((prev) => prev.filter((p) => p.id !== id));

    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) {
      addToast('error', 'Gagal Menghapus Proyek', error.message);
      fetchData(true);
    } else {
      addToast('info', 'Proyek Dihapus', `Proyek "${title}" telah dihapus.`);
    }
  };

  const handleToggleFeatured = async (project: ProjectItem) => {
    const nextFeatured = !project.featured;

    // Optimistic UI update
    setProjects((prev) =>
      prev.map((p) => (p.id === project.id ? { ...p, featured: nextFeatured } : p))
    );

    const { error } = await supabase
      .from('projects')
      .update({ featured: nextFeatured })
      .eq('id', project.id);

    if (error) {
      addToast('error', 'Gagal Memperbarui Featured', error.message);
      fetchData(true);
    } else {
      addToast(
        'success',
        nextFeatured ? 'Proyek Diunggulkan ⭐' : 'Proyek Non-Featured',
        `Status featured "${project.title}" telah diperbarui.`
      );
    }
  };

  // Handlers for Blogs
  const handleOpenAddBlogModal = () => {
    setBlogToEdit(null);
    setIsBlogModalOpen(true);
  };

  const handleOpenEditBlogModal = (post: BlogPostItem) => {
    setBlogToEdit(post);
    setIsBlogModalOpen(true);
  };

  const handleSaveBlog = async (blogData: Partial<BlogPostItem>) => {
    if (blogToEdit) {
      const { error } = await supabase
        .from('blogs')
        .update({
          ...blogData,
          updated_at: new Date().toISOString(),
        })
        .eq('id', blogToEdit.id);

      if (error) throw error;
      addToast('success', 'Blog Berhasil Diperbarui', `Tulisan "${blogData.title}" telah disimpan.`);
    } else {
      const { error } = await supabase
        .from('blogs')
        .insert([blogData]);

      if (error) throw error;
      addToast('success', 'Blog Baru Ditambahkan', `Tulisan "${blogData.title}" berhasil dibuat.`);
    }

    fetchData(true);
  };

  const handleDeleteBlog = async (id: string, title: string) => {
    if (!window.confirm(`Yakin ingin menghapus tulisan "${title}"?`)) return;

    setBlogs((prev) => prev.filter((b) => b.id !== id));

    const { error } = await supabase.from('blogs').delete().eq('id', id);
    if (error) {
      addToast('error', 'Gagal Menghapus Blog', error.message);
      fetchData(true);
    } else {
      addToast('info', 'Blog Dihapus', `Tulisan "${title}" telah dihapus.`);
    }
  };

  const handleToggleBlogPublished = async (post: BlogPostItem) => {
    const nextPublished = !post.published;

    setBlogs((prev) =>
      prev.map((b) => (b.id === post.id ? { ...b, published: nextPublished } : b))
    );

    const { error } = await supabase
      .from('blogs')
      .update({ published: nextPublished, updated_at: new Date().toISOString() })
      .eq('id', post.id);

    if (error) {
      addToast('error', 'Gagal Memperbarui Status Blog', error.message);
      fetchData(true);
    } else {
      addToast(
        'success',
        nextPublished ? 'Tulisan Dipublikasikan' : 'Disimpan sebagai Draft',
        `Status "${post.title}" telah diperbarui.`
      );
    }
  };

  // Handlers for Blog Comments / Q&A
  const handleReplyBlogComment = async (
    blogId: string,
    parentId: string,
    replyContent: string
  ) => {
    const { error } = await supabase.from('blog_comments').insert([
      {
        blog_id: blogId,
        parent_id: parentId,
        author_name: siteProfile.name || 'Author',
        content: replyContent,
        is_admin: true,
      },
    ]);

    if (error) {
      addToast('error', 'Gagal Mengirim Balasan', error.message);
      throw error;
    }

    addToast('success', 'Balasan Terkirim', 'Jawaban Anda langsung tampil di halaman blog.');
    fetchData(true);
  };

  const handleDeleteBlogComment = async (id: string) => {
    if (!window.confirm('Yakin ingin menghapus komentar/pertanyaan ini?')) return;

    setBlogComments((prev) => prev.filter((c) => c.id !== id && c.parent_id !== id));

    const { error } = await supabase.from('blog_comments').delete().eq('id', id);
    if (error) {
      addToast('error', 'Gagal Menghapus Komentar', error.message);
      fetchData(true);
    } else {
      addToast('info', 'Komentar Dihapus', 'Diskusi telah dihapus.');
    }
  };

  // Handlers for Messages
  const handleDeleteMessage = async (id: string) => {
    if (!window.confirm('Yakin ingin menghapus pesan ini?')) return;

    setMessages((prev) => prev.filter((m) => m.id !== id));

    const { error } = await supabase.from('messages').delete().eq('id', id);
    if (error) {
      addToast('error', 'Gagal Menghapus Pesan', error.message);
      fetchData(true);
    } else {
      addToast('info', 'Pesan Dihapus', 'Pesan kontak telah berhasil dihapus.');
    }
  };

  if (!isAuthenticated) {
    return <AdminLogin onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen bg-white text-neutral-950 font-sans selection:bg-neutral-900 selection:text-white flex relative overflow-x-clip">
      {/* Subtle monochrome ambient backdrop matching front page */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      >
        <div
          className="absolute -top-32 right-0 w-[34rem] h-[34rem] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(229,229,229,0.5) 0%, rgba(229,229,229,0) 70%)',
          }}
        />
        <div
          className="absolute bottom-0 left-60 w-[28rem] h-[28rem] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(240,240,240,0.55) 0%, rgba(240,240,240,0) 70%)',
          }}
        />
      </div>

      {/* Sidebar Component */}
      <AdminSidebar
        currentTab={currentTab}
        onSelectTab={(tab) => setCurrentTab(tab)}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        blogCount={blogs.length}
        commentCount={blogComments.filter((c) => !c.parent_id).length}
        projectCount={projects.length}
        messageCount={messages.length}
        isSupabaseConnected={!isPlaceholder}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0 lg:pl-72 transition-all">
        {/* Top Header */}
        <AdminHeader
          currentTab={currentTab}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          onRefresh={() => fetchData(true)}
          isRefreshing={isRefreshing}
          onOpenAddProjectModal={handleOpenAddModal}
          onOpenAddBlogModal={handleOpenAddBlogModal}
        />

        {/* Dynamic Body Content */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center min-h-[50vh] text-neutral-400 gap-3">
              <Loader2 className="w-7 h-7 animate-spin text-neutral-900" />
              <p className="text-xs uppercase tracking-[0.2em] font-semibold text-neutral-400">
                Memuat data admin...
              </p>
            </div>
          ) : (
            <>
              {currentTab === 'dashboard' && (
                <DashboardOverview
                  projects={projects}
                  blogs={blogs}
                  isBlogsTableReady={isBlogsReady}
                  messages={messages}
                  isMessagesTableReady={isMessagesReady}
                  onNavigateTab={(tab) => setCurrentTab(tab)}
                  onOpenAddModal={handleOpenAddModal}
                  onOpenAddBlogModal={handleOpenAddBlogModal}
                  onOpenEditModal={handleOpenEditModal}
                />
              )}

              {currentTab === 'blogs' && (
                <BlogsManager
                  blogs={blogs}
                  isTableReady={isBlogsReady}
                  onOpenAddModal={handleOpenAddBlogModal}
                  onOpenEditModal={handleOpenEditBlogModal}
                  onDeleteBlog={handleDeleteBlog}
                  onTogglePublished={handleToggleBlogPublished}
                  onNavigateToDatabase={() => setCurrentTab('database')}
                />
              )}

              {currentTab === 'comments' && (
                <BlogCommentsManager
                  comments={blogComments}
                  blogs={blogs}
                  isTableReady={isCommentsReady}
                  onReplyComment={handleReplyBlogComment}
                  onDeleteComment={handleDeleteBlogComment}
                  onNavigateToDatabase={() => setCurrentTab('database')}
                />
              )}

              {currentTab === 'projects' && (
                <ProjectsManager
                  projects={projects}
                  onOpenAddModal={handleOpenAddModal}
                  onOpenEditModal={handleOpenEditModal}
                  onDeleteProject={handleDeleteProject}
                  onToggleFeatured={handleToggleFeatured}
                />
              )}

              {currentTab === 'messages' && (
                <MessagesManager
                  messages={messages}
                  isTableReady={isMessagesReady}
                  onDeleteMessage={handleDeleteMessage}
                  onRefresh={() => fetchData(true)}
                />
              )}

              {currentTab === 'database' && (
                <DatabaseManager
                  supabaseUrl={import.meta.env.VITE_SUPABASE_URL || ''}
                  isPlaceholder={isPlaceholder}
                  blogCount={blogs.length}
                  isBlogsReady={isBlogsReady}
                  commentCount={blogComments.length}
                  isCommentsReady={isCommentsReady}
                  projectCount={projects.length}
                  isProjectsReady={isProjectsReady}
                  messageCount={messages.length}
                  isMessagesReady={isMessagesReady}
                  onRefresh={() => fetchData(true)}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Add / Edit Project Modal */}
      <ProjectModal
        isOpen={isModalOpen}
        projectToEdit={projectToEdit}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveProject}
      />

      {/* Add / Edit Blog Modal */}
      <BlogModal
        isOpen={isBlogModalOpen}
        blogToEdit={blogToEdit}
        onClose={() => setIsBlogModalOpen(false)}
        onSave={handleSaveBlog}
      />

      {/* Floating Notifications */}
      <ToastNotification toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}
