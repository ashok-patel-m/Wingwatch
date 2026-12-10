import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDownRight, ArrowUpRight, BookOpen, Crosshair, MapPinned, ScanLine } from "lucide-react";
import { api } from "../services/api";
import { ObservationStats } from "../types";

export const LandingPage: React.FC = () => {
  const [stats, setStats] = useState<ObservationStats | null>(null);
  useEffect(() => { api.getDashboardStats().then(setStats).catch(() => undefined); }, []);
  return <div className="landing-page">
    <section className="landing-hero">
      <img className="hero-backdrop" src="/species/osprey.jpg" alt="Osprey scanning the water from a high perch" />
      <div className="hero-shade" />
      <div className="hero-scanline" />
      <div className="hero-headline">
        <p className="eyebrow"><span className="live-dot"/> LIVE FIELD INDEX <b>·</b> SOUTH ASIA</p>
        <h1>Track the<br/><span>unseen.</span></h1>
        <p className="hero-description">A field observatory for raptors. Identify a bird, learn the marks that set it apart, and map each encounter.</p>
        <div className="hero-links"><Link to="/identify" className="hero-cta"><ScanLine size={17}/> Open the identification lab <ArrowUpRight size={16}/></Link><Link to="/species" className="hero-secondary">Browse the species index</Link></div>
      </div>
      <div className="hero-radar" aria-hidden="true">
        <div className="radar-circle radar-circle-outer"/><div className="radar-circle radar-circle-middle"/><div className="radar-circle radar-circle-inner"/><div className="radar-axis radar-axis-x"/><div className="radar-axis radar-axis-y"/><div className="radar-sweep"/><span className="radar-contact radar-contact-one"/><span className="radar-contact radar-contact-two"/><span className="radar-contact radar-contact-three"/><span className="radar-center"><Crosshair size={18}/></span>
        <span className="radar-coord">13°04' N&nbsp; / &nbsp;77°35' E</span>
      </div>
      <div className="hero-specimen"><span>TRACKING OBJECT <b>RW—001</b></span><strong>Osprey</strong><i>Pandion haliaetus</i><small><span className="live-dot"/> SIGNAL LOCKED</small></div>
      <div className="hero-bottomline"><span>OBSERVATION SYSTEM <b>ACTIVE</b></span><span>MODEL CONFIDENCE GATE <b>ENABLED</b></span><span>SCROLL TO EXPLORE <ArrowDownRight size={15}/></span></div>
    </section>

    <section className="telemetry-strip" aria-label="Observation totals">
      <div className="telemetry-label"><span className="live-dot"/> FIELD TELEMETRY</div>
      <div><strong>{stats?.total_observations ?? "—"}</strong><span>OBSERVATIONS LOGGED</span></div>
      <div><strong>{stats?.unique_species ?? 20}</strong><span>SPECIES IN CATALOG</span></div>
      <div><strong>{stats?.total_bird_count ?? "—"}</strong><span>INDIVIDUALS COUNTED</span></div>
      <Link to="/dashboard">OPEN LIVE INSIGHTS <ArrowUpRight size={14}/></Link>
    </section>

    <section className="operations-section">
      <div className="operations-intro"><p className="eyebrow">FIELD OPERATIONS <b>01—04</b></p><h2>Choose your<br/><em>next move.</em></h2><p>Each encounter becomes a little more useful when it is identified, checked, and recorded with care.</p></div>
      <div className="operations-list">
        <Link to="/identify" className="operation-row"><span className="operation-index">01</span><span className="operation-icon"><ScanLine size={20}/></span><span className="operation-copy"><strong>Run an identification</strong><small>Upload a photograph for a catalog match.</small></span><ArrowUpRight className="operation-arrow" size={18}/></Link>
        <Link to="/species" className="operation-row"><span className="operation-index">02</span><span className="operation-icon"><Crosshair size={20}/></span><span className="operation-copy"><strong>Study the field guide</strong><small>Compare plumage, range, and habitat cues.</small></span><ArrowUpRight className="operation-arrow" size={18}/></Link>
        <Link to="/journal" className="operation-row"><span className="operation-index">03</span><span className="operation-icon"><BookOpen size={20}/></span><span className="operation-copy"><strong>Open your field journal</strong><small>Keep a record of place, behavior, and date.</small></span><ArrowUpRight className="operation-arrow" size={18}/></Link>
        <Link to="/map" className="operation-row"><span className="operation-index">04</span><span className="operation-icon"><MapPinned size={20}/></span><span className="operation-copy"><strong>Review the sightings map</strong><small>Explore observations across habitats.</small></span><ArrowUpRight className="operation-arrow" size={18}/></Link>
      </div>
    </section>
    <section className="ethics-ribbon"><span>OBSERVE WITHOUT DISTURBING</span><p>Predictions are field notes, not proof. Verify each result with local range and visible field marks.</p><Link to="/about">READ THE ETHICS GUIDE <ArrowUpRight size={14}/></Link></section>
  </div>;
};
