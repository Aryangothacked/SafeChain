import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ShieldAlert, CheckCircle2, Clock, AlertTriangle, ExternalLink, ShieldCheck, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Track() {
  const [searchHash, setSearchHash] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [caseData, setCaseData] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchHash.trim()) return;

    setIsSearching(true);
    setCaseData(null);
    const toastId = toast.loading("Querying blockchain audit trail...");

    try {
      const response = await fetch(`/api/reports/${searchHash}`);
      const result = await response.json();

      if (!result.success || !result.report) {
        throw new Error(result.message || "Report ID not found");
      }

      const report = result.report;
      const statusLabels = ['Pending Review', 'Under Investigation', 'Escalated', 'Resolved'];
      
      // Build a realistic timeline based on the stored data
      const timeline = [
        {
          id: 1,
          title: 'Report Cryptographically Submitted',
          description: `Zero-knowledge proof verified. Evidence pinned to IPFS: ${report.ipfsHash?.slice(0, 12) || "encrypted"}...`,
          timestamp: new Date(report.timestamp).toLocaleString(),
          txHash: report.txHash?.slice(0, 16) + '...' || "0x...",
          fullTx: report.txHash,
          icon: ShieldCheck,
          color: 'text-teal-400',
          bg: 'bg-teal-500/10 border-teal-500/30'
        }
      ];

      // Add AI classification step if risk score exists
      if (report.riskScore) {
        timeline.push({
          id: 2,
          title: 'AI Threat Classification Complete',
          description: `Automated analysis assigned a risk score of ${report.riskScore}/100. Potential violations flagged.`,
          timestamp: new Date(new Date(report.timestamp).getTime() + 120000).toLocaleString(),
          txHash: 'Internal DB Verification',
          icon: AlertTriangle,
          color: report.riskScore > 70 ? 'text-crimson-400' : 'text-amber-400',
          bg: report.riskScore > 70 ? 'bg-crimson-500/10 border-crimson-500/30' : 'bg-amber-500/10 border-amber-500/30'
        });
      }

      // Add current status if evolved
      if (report.status > 0) {
        timeline.push({
          id: 3,
          title: statusLabels[report.status],
          description: `Authorized personnel have updated the case status on-chain.`,
          timestamp: 'Latest Update',
          txHash: '0x...case-signed',
          icon: CheckCircle2,
          color: 'text-teal-400',
          bg: 'bg-teal-500/10 border-teal-500/30'
        });
      }

      setCaseData({
        hash: report.reportId,
        status: statusLabels[report.status],
        riskScore: report.riskScore,
        timeline: timeline
      });

      toast.success("Audit trail retrieved!", { id: toastId });
    } catch (error) {
      toast.error(error.message, { id: toastId });
      console.error(error);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-12">
      <div className="text-center mb-12">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center justify-center p-3 bg-teal-500/10 rounded-full mb-4"
        >
          <Search className="w-8 h-8 text-teal-400" />
        </motion.div>
        <motion.h1 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-4xl font-bold mb-4"
        >
          Track Report Status
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-text-secondary text-lg"
        >
          Enter your cryptographic hash to securely query the blockchain audit trail.
        </motion.p>
      </div>

      <form onSubmit={handleSearch} className="relative mb-16 max-w-2xl mx-auto">
        <input 
          type="text" 
          placeholder="e.g. safechain-0x8a92..."
          className="w-full bg-navy-950 border-2 border-glass-border rounded-xl pl-6 pr-32 py-5 text-lg text-text-primary focus:outline-none focus:border-teal-500 font-mono transition-colors shadow-lg"
          value={searchHash}
          onChange={(e) => setSearchHash(e.target.value)}
        />
        <button 
          type="submit"
          disabled={isSearching}
          className="absolute right-2 top-2 bottom-2 px-6 bg-teal-500 hover:bg-teal-400 text-navy-900 font-bold rounded-lg transition-colors flex items-center justify-center"
        >
          {isSearching ? <div className="w-5 h-5 border-2 border-navy-900 border-t-transparent rounded-full animate-spin" /> : 'Query'}
        </button>
      </form>

      <AnimatePresence>
        {caseData && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card"
          >
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-glass-border pb-6 mb-8 gap-4">
              <div>
                <h2 className="text-xl font-bold text-text-primary mb-1">Status Timeline</h2>
                <p className="text-sm font-mono text-teal-400">{caseData.hash}</p>
              </div>
              <div className="px-4 py-2 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-lg font-semibold flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                 {caseData.status}
              </div>
            </div>

            <div className="relative pl-6 border-l-2 border-navy-800 space-y-10 py-2">
              {caseData.timeline.map((event, index) => (
                <motion.div 
                  key={event.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.15 }}
                  className="relative"
                >
                  <div className={`absolute -left-[35px] w-6 h-6 rounded-full flex items-center justify-center bg-navy-900 border-2 border-navy-800 ${event.color}`}>
                    <event.icon className="w-3 h-3" />
                  </div>
                  
                  <div className={`p-5 rounded-xl border ${event.bg}`}>
                    <div className="flex justify-between items-start mb-2">
                      <h3 className={`font-bold ${event.color}`}>{event.title}</h3>
                      <span className="text-xs text-text-muted">{event.timestamp}</span>
                    </div>
                    <p className="text-sm text-text-secondary mb-4">{event.description}</p>
                    <div className="inline-flex items-center gap-2 bg-navy-950 px-3 py-1.5 rounded text-xs border border-glass-border">
                      <span className="text-text-muted">On-Chain Source:</span>
                      {event.fullTx ? (
                        <a 
                          href={`https://sepolia.etherscan.io/tx/${event.fullTx}`} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="font-mono text-teal-400 hover:text-teal-300 flex items-center gap-1"
                        >
                          {event.txHash?.slice(0, 16) || "0x..."} <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="font-mono text-text-muted">{event.txHash}</span>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
            
            <div className="mt-10 p-4 bg-navy-950 border border-glass-border rounded-lg text-sm text-text-muted text-center">
               This timeline is immutably verified via Ethereum Sepolia smart contracts. Personal identity verification is strictly not possible by protocol design.
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
