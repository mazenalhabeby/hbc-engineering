import BackgroundVideoController from "./BackgroundVideoController";
import Capabilities from "./Capabilities";
import CareersBanner from "./CareersBanner";
import CookieBanner from "./CookieConsent";
import Divisions from "./Divisions";
import Film from "./Film";
import FlagHero from "./FlagHero";
import HbcField from "./HbcField";
import Hero from "./Hero";
import Industries from "./Industries";
import Intro from "./Intro";
import OpenPositions from "./OpenPositions";
import Process from "./Process";
import QuoteSection from "./QuoteSection";
import Safety from "./Safety";
import ServiceArea from "./ServiceArea";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import Stats from "./Stats";
import TwoCountries from "./TwoCountries";
import UtilityBar from "./UtilityBar";
import WhyHbc from "./WhyHbc";
import XmasIntroGate from "./XmasIntroGate";
import { C, FONT_BODY } from "./tokens";
import "./home.css";

/** The 2026 homepage, assembled in the same order as HBC-Website-2026/hbc-website/index.html. */
export default function HomePage() {
  return (
    <div className="hbc-home" id="top" style={{ fontFamily: FONT_BODY, color: C.navy, width: "100%" }}>
      <UtilityBar />
      <SiteHeader />
      <FlagHero />
      <Hero />
      <Stats />
      <Divisions />
      <Film />
      <TwoCountries />
      <WhyHbc />
      <Capabilities />
      <Industries />
      <Safety />
      <Process />
      <HbcField />
      <ServiceArea />
      <CareersBanner />
      <OpenPositions />
      <QuoteSection />
      <SiteFooter />
      <Intro />
      <XmasIntroGate />
      <CookieBanner />
      <BackgroundVideoController />
    </div>
  );
}
