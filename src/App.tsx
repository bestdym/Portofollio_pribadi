import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HeroSection from './components/sections/HeroSection';
import ExperienceSection from './components/sections/ExperienceSection';
import BlogSection from './components/sections/BlogSection';
import ProjectsSection from './components/sections/ProjectsSection';
import AboutSkillsSection from './components/sections/AboutSkillsSection';
import ContactSection from './components/sections/ContactSection';
import { ScrollProgressBar } from './components/motion/ScrollMotion';
import { SocialLinksBar } from './components/SocialLinksBar';
import Robot from './components/Robot';
import { usePortfolioData } from './hooks/usePortfolioData';
import { siteProfile } from './config/siteProfile';
import Admin from './pages/Admin';

function Home() {
  const { projects, blogs, loading, error } = usePortfolioData();

  return (
    <div className="min-h-screen bg-white text-neutral-950 font-sans selection:bg-pixel-blue selection:text-white overflow-x-clip">
      <ScrollProgressBar />

      <main>
        {/* Error Boundary / Status sederhana */}
        {error && (
          <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-neutral-50 text-neutral-800 px-6 py-3 rounded-full shadow-lg border border-neutral-200 text-sm">
            {error}
          </div>
        )}

        <HeroSection />

        <ExperienceSection />

        <BlogSection blogs={blogs} loading={loading} />

        <ProjectsSection projects={projects} loading={loading} />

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

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
