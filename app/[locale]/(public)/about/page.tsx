import AboutRoad from "@/components/about/AboutRoad";
import AboutHero from "@/components/about/AboutHero";
import AboutTrades from "@/components/about/AboutTrades";
import AboutJourney from "@/components/about/AboutJourney";
import AboutTeamQuestion from "@/components/about/AboutTeamQuestion";
import CliniqueCDESection from "@/components/about/CliniqueCDESection";
import AboutFilm from "@/components/about/AboutFilm";
import AboutContact from "@/components/about/AboutContact";

/**
 * « L'Institution » : un chemin. Une seule ligne verte part de Goma, en 2008,
 * et relie les réponses à sept questions, jusqu'au contact.
 */
export default function AboutPage() {
  return (
    <AboutRoad>
      <AboutHero />
      <AboutTrades />
      <AboutJourney />
      <AboutTeamQuestion />
      <CliniqueCDESection />
      <AboutFilm />
      <AboutContact />
    </AboutRoad>
  );
}
