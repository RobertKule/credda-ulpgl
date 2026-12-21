import React from "react";

import AboutHero from "@/components/about/AboutHero";
import AboutPillars from "@/components/about/AboutPillars";
import AboutMission from "@/components/about/AboutMission";
import AboutJourney from "@/components/about/AboutJourney";
import CliniqueCDESection from "@/components/about/CliniqueCDESection";
import AboutFilm from "@/components/about/AboutFilm";
import AboutTeamQuestion from "@/components/about/AboutTeamQuestion";
import AboutMore from "@/components/about/AboutMore";
import AboutWalker from "@/components/about/AboutWalker";

/**
 * Page « À propos », construite comme une suite de questions que se pose un
 * visiteur, chacune suivie de sa réponse en une phrase :
 *   1. Qui est le CREDDA ?   2. Ils font quoi ?   3. Depuis quand ?
 *   4. Qui est derrière ?    5. Et la clinique ?  6. Et en images ?
 *   7. Une autre question ?
 * Les chiffres, partenaires et publications récentes restent sur l'accueil et
 * dans leurs pages dédiées.
 */
export default function AboutPage() {
  return (
    <main className="bg-background text-foreground selection:bg-primary selection:text-primary-foreground overflow-x-clip">
      {/* Le personnage qui voyage d'une question à l'autre (gauche, droite, gauche…) */}
      <AboutWalker />

      {/* 1. OUVERTURE */}
      <AboutHero />

      {/* 2. GENÈSE, MÉTHODE, RÔLE */}
      <div id="centre" className="scroll-mt-24">
        <AboutPillars />
      </div>

      {/* 3. DOMAINES D'EXPERTISE ET THÉMATIQUES */}
      <div id="expertises" className="scroll-mt-24">
        <AboutMission />
      </div>

      {/* 4. PARCOURS ANNÉE PAR ANNÉE */}
      <AboutJourney question />

      {/* 4bis. QUI EST DERRIÈRE : mène à la page équipe */}
      <AboutTeamQuestion />

      {/* 5. CLINIQUE DE DROIT DE L'ENVIRONNEMENT */}
      <div id="cde" className="scroll-mt-24">
        <CliniqueCDESection />
      </div>

      {/* 6. FILM DE PRÉSENTATION : fin de page */}
      <AboutFilm />

      {/* 7. UNE AUTRE QUESTION ? */}
      <AboutMore />
    </main>
  );
}
