import React, { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Activity, Bird, BookOpen, ChartNoAxesColumn, Compass, Download, LogOut, MapPinned, ScanLine, ShieldCheck, UserRound } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { AuthModal } from "./AuthModal";

export const Navbar: React.FC = () => {
  const { user, signOut } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  useEffect(() => {
    const onInstall = (event: Event) => { event.preventDefault(); setInstallPrompt(event); };
    window.addEventListener("beforeinstallprompt", onInstall);
    return () => window.removeEventListener("beforeinstallprompt", onInstall);
  }, []);
  const links = [
    { label:"Identify", to:"/identify", icon:ScanLine },
    { label:"Species index", to:"/species", icon:Bird },
    { label:"Field journal", to:"/journal", icon:BookOpen },
    { label:"Sightings map", to:"/map", icon:MapPinned },
    { label:"Live insights", to:"/dashboard", icon:ChartNoAxesColumn },
    { label:"About & ethics", to:"/about", icon:ShieldCheck },
  ];
  const install = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === "accepted") setInstallPrompt(null);
  };
  return <>
    <aside className="site-header">
      <Link to="/" className="rail-brand" aria-label="Wingwatch home">
        <span className="rail-logo"><Compass size={21}/><i/></span>
        <span className="rail-wordmark">WING<span>WATCH</span><small>RAPTOR OBSERVATORY</small></span>
      </Link>
      <div className="rail-section-label"><span>CONTROL ROOM</span><Activity size={13}/></div>
      <nav className="rail-nav" aria-label="Main navigation">
        {links.map(({label,to,icon:Icon},index)=><NavLink key={to} to={to} className={({isActive})=>`rail-link${isActive?" is-active":""}`}>
          <span className="rail-link-index">0{index+1}</span><Icon size={17} strokeWidth={1.8}/><span className="rail-link-label">{label}</span><span className="rail-active-mark"/>
        </NavLink>)}
        <button className="mobile-account" onClick={()=>user ? signOut() : setAuthOpen(true)} aria-label={user ? "Sign out" : "Sign in"}>
          <UserRound size={17}/><span>{user ? "Account" : "Sign in"}</span>
        </button>
      </nav>
      <div className="rail-bottom">
        {installPrompt && <button className="rail-install" onClick={install}><Download size={15}/> Install field app</button>}
        {user ? <div className="rail-user"><span className="rail-user-dot"><UserRound size={15}/></span><span className="rail-user-name">{user.user_metadata?.full_name || user.email?.split("@")[0]}</span><button onClick={()=>signOut()} aria-label="Sign out"><LogOut size={15}/></button></div>
          : <button className="rail-signin" onClick={()=>setAuthOpen(true)}><UserRound size={15}/> Observer sign in <span>↗</span></button>}
        <p className="rail-status"><i/> FIELD INDEX ONLINE <span>v1.0</span></p>
      </div>
    </aside>
    <AuthModal isOpen={authOpen} onClose={()=>setAuthOpen(false)}/>
  </>;
};
