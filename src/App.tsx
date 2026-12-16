import { useState } from 'react';
import { LoadingScreen } from './components/LoadingScreen';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { SkillsSection } from './components/SkillsSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ContactModal, ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ScrollToTop } from './components/ScrollToTop';
import { AMBIENT_AUDIO_SRC, useAmbientAudio } from './hooks/useAmbientAudio';

export default function App() {
  const [contactOpen, setContactOpen] = useState(false);
  const { audioRef, isPlaying, toggleAudio } = useAmbientAudio();

  return (
    <div className="min-h-screen bg-[#070B14] text-[#EAF5FF]">
      <audio
        ref={audioRef}
        src={AMBIENT_AUDIO_SRC}
        autoPlay
        loop
        preload="auto"
        playsInline
        aria-hidden="true"
      />
      <LoadingScreen />
      <Navbar
        onContactClick={() => setContactOpen(true)}
        soundPlaying={isPlaying}
        onToggleSound={toggleAudio}
      />
      <main>
        <HeroSection />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <ContactSection />
      </main>
      <Footer />
      <ScrollToTop />
      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
