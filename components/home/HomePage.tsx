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
import RecentWork from "../RecentWork";
import { BrandStrip } from "../USHero";
import { PHONE } from "@/lib/company";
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
      <BrandStrip />
      <Hero />
      <Stats />
      <Divisions />
      <Film />
      <TwoCountries />
      <WhyHbc />
      <Capabilities />
      {/* Shop-floor photos; the proposal button goes to the quote form further down. */}
      <RecentWork phone={PHONE} proposalHref="#quote" />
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
      {/* Christmas: cowboy intro and "N days until Christmas" bar (HBCXmas, 1 Dec to 6 Jan, ?xmas=1 to test) */}
      <XmasIntroGate />
      <CookieBanner />
      <BackgroundVideoController />
    </div>
  );
}
