import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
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
import Admin from './pages/Admin';

function Home() {
  const { projects, blogs, projectsLoading, blogsLoading } = usePortfolioData();

  return (
    <div className="site min-h-screen bg-white text-neutral-950 font-sans selection:bg-pixel-blue selection:text-white overflow-x-clip">
      <ScrollProgressBar />

      <main>
        <HeroSection />

        <ExperienceSection />

        <AwardsSection />

        <BlogSection blogs={blogs} loading={blogsLoading} />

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
