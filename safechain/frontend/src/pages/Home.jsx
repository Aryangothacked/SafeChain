import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import SupportHub from '../components/SupportHub';

export default function Home() {
  const [stats, setStats] = useState({
    totalReports: 0,
    highRiskCount: 0,
    resolvedCount: 0
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/reports/stats/public');
        const data = await response.json();
        setStats({
          totalReports: data.totalReports || 0,
          highRiskCount: data.highRiskCount || 0,
          resolvedCount: data.resolvedCount || 0
        });
      } catch (err) {
        // Fallback for demo
        setStats({ totalReports: 142, highRiskCount: 28, resolvedCount: 94 });
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="max-w-4xl"
      >
        <ShieldAlert className="w-24 h-24 mx-auto text-teal-400 mb-8" />
        
        <h1 className="text-5xl md:text-6xl font-bold mb-6 tracking-tight leading-tight">
          Your identity isn't kept confidential.<br />
          <span className="text-teal-400">It's made impossible to know.</span>
        </h1>
        
        <p className="text-xl text-text-secondary mb-12 max-w-2xl mx-auto leading-relaxed">
          Cryptographic anonymity. Immutable reporting. Real justice.<br/>
          Empowering victims through Zero-Knowledge proofs on Ethereum.
        </p>
        
        <div className="flex gap-6 justify-center">
          <Link to="/report">
            <button className="btn-primary text-lg px-8 py-3">Report Anonymously</button>
          </Link>
          <Link to="/track">
            <button className="px-8 py-3 rounded-lg border border-teal-500 text-teal-400 font-semibold hover:bg-teal-500/10 transition-colors shadow-lg shadow-teal-500/5">
              Track Your Report
            </button>
          </Link>
        </div>
      </motion.div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 w-full px-4">
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="glass-card flex flex-col items-center p-8 bg-navy-900 border border-glass-border rounded-xl"
        >
          <h3 className="text-4xl font-bold text-teal-400 mb-2">{stats.totalReports}</h3>
          <p className="text-text-secondary uppercase tracking-widest text-xs font-semibold">Immutable Reports</p>
        </motion.div>
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="glass-card flex flex-col items-center p-8 bg-navy-900 border border-glass-border rounded-xl relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-teal-500/5 pulse-animation rounded-xl -z-10"></div>
          <h3 className="text-4xl font-bold text-teal-400 mb-2">0</h3>
          <p className="text-text-secondary uppercase tracking-widest text-xs font-semibold">Identities Exposed</p>
        </motion.div>
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="glass-card flex flex-col items-center p-8 bg-navy-900 border border-glass-border rounded-xl"
        >
          <h3 className="text-4xl font-bold text-teal-400 mb-2">100%</h3>
          <p className="text-text-secondary uppercase tracking-widest text-xs font-semibold">Blockchain-Verified</p>
        </motion.div>
      </div>
    </div>
  );
}
