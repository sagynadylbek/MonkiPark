import { AttractionsSection } from './components/AttractionsSection';
import { BirthdaySection } from './components/BirthdaySection';
import { ContactFooter } from './components/ContactFooter';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { HoursAndInfoSection } from './components/HoursAndInfoSection';
import { MobileBottomNav } from './components/MobileBottomNav';
import { PricingSection } from './components/PricingSection';

export default function App() {
  return (
    <div className="min-h-screen bg-[#FAFBF8] text-[#102A1E]">
      <a
        href="#hauptinhalt"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#144A33] focus:text-white focus:rounded-lg focus:text-sm focus:font-semibold"
      >
        Zum Hauptinhalt springen
      </a>

      <Header />

      <main id="hauptinhalt">
        <HeroSection />
        <AttractionsSection />
        <PricingSection />
        <BirthdaySection />
        <HoursAndInfoSection />
      </main>

      <ContactFooter />
      <MobileBottomNav />
    </div>
  );
}
