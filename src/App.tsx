import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, matchPath, useLocation } from 'react-router-dom';
import HeroSection from './components/sections/HeroSection';
import ExperienceSection from './components/sections/ExperienceSection';
import AwardsSection from './components/sections/AwardsSection';
import BlogSection from './components/sections/BlogSection';
import ProjectsSection from './components/sections/ProjectsSection';
import AboutSkillsSection from './components/sections/AboutSkillsSection';
import ContactSection from './components/sections/ContactSection';
import { ScrollProgressBar } from './components/motion/ScrollMotion';
import { SocialLinksBar } from './components/SocialLinksBar';
import Robot from './components/Robot';
import { usePortfolioData } from './hooks/usePortfolioData';
import { siteProfile } from './config/siteProfile';
import { isOverlay } from './lib/blogRoute';
import BlogPostPage from './pages/BlogPostPage';

// Dimuat terpisah supaya pengunjung tidak ikut mengunduh halaman admin
const Admin = lazy(() => import('./pages/Admin'));

function Home({ openSlug }: { openSlug?: string }) {
  const { projects, blogs, projectsLoading, blogsLoading } = usePortfolioData();

  // Alamat seperti /#blog: section baru ada setelah React berjalan
  useEffect(() => {
    document.title = siteProfile.pageTitle;
    if (window.location.hash) {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    }
  }, []);

  return (
    <div className="site min-h-screen bg-white text-neutral-950 font-sans selection:bg-pixel-blue selection:text-white overflow-x-clip">
      <ScrollProgressBar />

      <main>
        <HeroSection />

        <ExperienceSection />

        <AwardsSection />

        <BlogSection blogs={blogs} loading={blogsLoading} openSlug={openSlug} />

        <ProjectsSection projects={projects} loading={projectsLoading} />

        <AboutSkillsSection />

        <ContactSection />
      </main>

      {/* Footer sederhana & rapi */}
      <footer className="relative pt-24 pb-10 text-center bg-pixel-ink">
        <div data-robot-ledge className="relative max-w-5xl mx-auto px-4 pt-6 border-t border-white/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm">
          <p className="text-neutral-300">
            © {new Date().getFullYear()} {siteProfile.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <SocialLinksBar variant="footer" />
            <span className="text-neutral-600 hidden sm:inline">•</span>
            <p className="text-neutral-400 hidden sm:block">Built with React & Supabase</p>
          </div>
        </div>
      </footer>

      <Robot projects={projects} />
    </div>
  );
}

function Pages() {
  const location = useLocation();
  // Tulisan yang diklik dari halaman utama dibuka sebagai jendela di atasnya
  const openSlug = isOverlay(location.state)
    ? matchPath('/blog/:slug', location.pathname)?.params.slug
    : undefined;

  return (
    <Suspense fallback={null}>
      <Routes location={openSlug ? '/' : location}>
        <Route path="/" element={<Home openSlug={openSlug} />} />
        <Route path="/blog/:slug" element={<BlogPostPage />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </Suspense>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Pages />
    </BrowserRouter>
  );
}

export default App;
