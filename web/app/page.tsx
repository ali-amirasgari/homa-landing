// web/app/page.tsx
import { JoinSection } from "@/features/join/JoinSection";
import { Closing } from "@/features/landing/Closing";
import { Header } from "@/features/landing/Header";
import { Opening } from "@/features/landing/Opening";
import { PartnersSection, PrizesSection, PurposeSection, TodaySection } from "@/features/landing/Sections";
import { SiteFooter } from "@/features/landing/SiteFooter";

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <Opening />
        <TodaySection />
        <PurposeSection />
        <PrizesSection />
        <PartnersSection />
        <JoinSection />
        <Closing />
      </main>
      <SiteFooter />
    </>
  );
}
