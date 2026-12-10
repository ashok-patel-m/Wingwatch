import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Radar } from "lucide-react";

export const Footer: React.FC = () => <footer className="site-footer">
  <div className="footer-inner"><div className="footer-identity"><Radar size={17}/><span>WINGWATCH <small>FIELD SYSTEMS</small></span></div>
    <p>Observe carefully. Record responsibly.</p>
    <nav><Link to="/about">Model notes <ArrowUpRight size={13}/></Link><Link to="/species">Species index</Link></nav>
    <span className="footer-copyright">© {new Date().getFullYear()} WINGWATCH</span>
  </div>
</footer>;
