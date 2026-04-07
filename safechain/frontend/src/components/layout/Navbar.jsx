import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="border-b border-glass-border bg-navy-950 px-6 py-4 sticky top-0 z-50 shadow-md">
      <div className="container mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <Shield className="text-teal-500 h-8 w-8 transition-transform group-hover:scale-110" />
          <span className="text-xl font-bold tracking-wider text-white">
            SAFECHAIN
          </span>
        </Link>
        <div className="flex items-center gap-6">
          <Link to="/track" className="text-text-secondary hover:text-teal-400 transition-colors font-medium">
            Track Report
          </Link>
          <Link to="/report">
            <button className="btn-primary py-2 px-5 text-sm">
              Report Anonymously
            </button>
          </Link>
        </div>
      </div>
    </nav>
  );
}
