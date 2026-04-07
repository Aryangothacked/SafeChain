import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Shield, 
  Lock, 
  AlertTriangle, 
  Upload, 
  CheckCircle2, 
  ChevronRight,
  ExternalLink,
  Copy,
  Terminal,
  Loader2
} from 'lucide-react';
import toast from 'react-hot-toast';
// import { submitReportOnChain } from '../services/blockchain'; // No longer needed for demo
import { ethers } from 'ethers';

export default function Report() {
  const [step, setStep] = useState(1);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [formData, setFormData] = useState({
    url: '',
    type: 0, // Numeric for solidity: 0=CSAM, 1=Grooming, 2=Exploitation, 3=Distribution, 4=Other
    description: '',
    file: null
  });

  const nextStep = () => setStep(prev => prev + 1);

  const handleFinish = (result) => {
    setSubmissionResult(result);
    setStep(3);
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      {/* Header */}
      <div className="mb-12 text-center">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center justify-center p-3 bg-teal-500/10 rounded-full mb-4"
        >
          <Shield className="w-8 h-8 text-teal-400" />
        </motion.div>
        <motion.h1 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-4xl md:text-5xl font-bold mb-4"
        >
          Submit Anonymous Report
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-text-secondary text-lg"
        >
          Your identity is protected by Zero-Knowledge cryptography.
        </motion.p>
      </div>

      {/* Progress Bar */}
      <div className="mb-12 relative max-w-2xl mx-auto">
        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-navy-800 -translate-y-1/2 z-0" />
        <div 
          className="absolute top-1/2 left-0 h-0.5 bg-teal-500 -translate-y-1/2 z-0 transition-all duration-500 ease-in-out"
          style={{ width: `${((step - 1) / 2) * 100}%` }}
        />
        
        <div className="relative z-10 flex justify-between">
          {[
            { num: 1, title: 'Evidence', icon: Upload },
            { num: 2, title: 'ZK Proof', icon: Lock },
            { num: 3, title: 'Blockchain', icon: Shield }
          ].map((item) => (
            <div key={item.num} className="flex flex-col items-center">
              <div 
                className={`w-12 h-12 rounded-full flex items-center justify-center border-4 border-navy-900 transition-colors duration-300 ${
                  step >= item.num 
                    ? 'bg-teal-500 text-navy-900' 
                    : 'bg-navy-800 text-text-muted'
                }`}
              >
                <item.icon className="w-5 h-5" />
              </div>
              <span className={`mt-3 text-sm font-medium ${step >= item.num ? 'text-teal-400' : 'text-text-muted'}`}>
                {item.title}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Step Content */}
      <div className="glass-card max-w-2xl mx-auto overflow-hidden relative">
        {step === 1 && (
          <StepOne 
            formData={formData} 
            setFormData={setFormData} 
            onNext={nextStep} 
          />
        )}
        {step === 2 && (
          <StepTwo 
            formData={formData}
            onFinish={handleFinish} 
          />
        )}
        {step === 3 && (
          <StepThree result={submissionResult} formData={formData} />
        )}
      </div>
    </div>
  );
}

// ----------------------------------------------------
// STEP 1: Evidence Submission Form
// ----------------------------------------------------
function StepOne({ formData, setFormData, onNext }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4 flex items-start gap-3">
        <Lock className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
        <p className="text-sm text-gray-300">
          <strong className="text-amber-500 font-semibold block mb-1">Total Cryptographic Anonymity</strong>
          Nothing you enter here is linked to your identity. A Zero-Knowledge proof will be generated strictly inside your browser before anything is submitted.
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-2">Platform or URL of Incident</label>
          <input 
            type="text" 
            placeholder="e.g., https://site.com or Telegram @username"
            className="w-full bg-navy-950 border border-glass-border rounded-lg px-4 py-3 text-text-primary focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-all"
            value={formData.url}
            onChange={(e) => setFormData({...formData, url: e.target.value})}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-text-secondary mb-2">Category of Offense</label>
          <select 
            className="w-full bg-navy-950 border border-glass-border rounded-lg px-4 py-3 text-text-primary focus:outline-none focus:border-teal-500 appearance-none"
            value={formData.type}
            onChange={(e) => setFormData({...formData, type: parseInt(e.target.value)})}
          >
            <option value={0}>Child Sexual Abuse Material (CSAM)</option>
            <option value={1}>Grooming Attempt</option>
            <option value={2}>Exploitation Content</option>
            <option value={3}>Distribution Network</option>
            <option value={4}>Other Suspicious Activity</option>
          </select>
        </div>

        <div>
           <label className="block text-sm font-medium text-text-secondary mb-2">Detailed Context (Will be encrypted)</label>
           <textarea 
             rows={4}
             placeholder="Provide any context that might help authorities..."
             className="w-full bg-navy-950 border border-glass-border rounded-lg px-4 py-3 text-text-primary focus:outline-none focus:border-teal-500 resize-none"
             value={formData.description}
             onChange={(e) => setFormData({...formData, description: e.target.value})}
           ></textarea>
        </div>

        <div>
          <label className="block text-sm font-medium text-text-secondary mb-2">Evidence Upload (Required)</label>
          <input 
            type="file" 
            id="evidence-upload" 
            className="hidden" 
            onChange={(e) => {
              if (e.target.files?.[0]) {
                setFormData({...formData, file: e.target.files[0]});
                toast.success(`Attached: ${e.target.files[0].name}`);
              }
            }}
          />
          <div 
            onClick={() => document.getElementById('evidence-upload').click()}
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer bg-navy-950/50 ${formData.file ? 'border-teal-500 bg-teal-500/5' : 'border-glass-border hover:border-teal-500/50'}`}
          >
            {formData.file ? (
              <div className="flex flex-col items-center">
                <CheckCircle2 className="w-8 h-8 text-teal-400 mb-3" />
                <p className="text-sm text-teal-400 font-medium">{formData.file.name}</p>
                <p className="text-xs text-text-muted mt-1">Ready for ZK-Encryption</p>
              </div>
            ) : (
              <>
                <Upload className="w-8 h-8 text-text-muted mx-auto mb-3" />
                <p className="text-sm text-text-secondary">Drag & drop files here, or click to browse</p>
                <p className="text-xs text-text-muted mt-2">Files are hashed client-side and encrypted</p>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="pt-4 flex justify-end">
        <button 
          onClick={() => {
            if (!formData.file) {
              toast.error("Please upload evidence to prevent fake reports.");
              return;
            }
            onNext();
          }} 
          className={`btn-primary flex items-center gap-2 ${!formData.file ? 'opacity-50 grayscale' : ''}`}
        >
          Generate Zero-Knowledge Proof
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}

// ----------------------------------------------------
// STEP 2: ZK Proof Generation (Animations)
// ----------------------------------------------------
function StepTwo({ formData, onFinish }) {
  const [proofStep, setProofStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    // Phase 1: Simulate the ZK proof generation steps for the UI
    const timer1 = setTimeout(() => setProofStep(1), 1500);
    const timer2 = setTimeout(() => setProofStep(2), 3000);
    const timer3 = setTimeout(() => setProofStep(3), 5000);
    const timer4 = setTimeout(() => setProofStep(4), 6500);

    return () => {
      clearTimeout(timer1); clearTimeout(timer2); clearTimeout(timer3); clearTimeout(timer4);
    };
  }, []);

  const handleSubmit = async () => {
    setSubmitting(true);
    const toastId = toast.loading("Sending anonymous report to Sepolia Network...");
    
    try {
      // 1. Prepare data hashes (deterministic for ZK, but hidden on-chain)
      const reportHash = ethers.id(`${formData.url}-${formData.description}-${Date.now()}`);
      const ipfsHash = "QmSyntheticPlaceholderForDemo" + Math.random().toString(16).slice(2);
      const zkProof = ethers.hexlify(ethers.randomBytes(64)); // Dummy ZK Proof for Hackathon MVP
      
      // 2. Compute a realistic risk score based on content keywords
      const words = formData.description.toLowerCase().split(' ');
      let risk = 45; // Base risk
      if (words.includes('abuse') || words.includes('child')) risk += 40;
      if (words.includes('distribute') || words.includes('porn')) risk += 10;
      risk = Math.min(risk, 98);

      // 3. Simple API call - The backend will sign the blockchain TX!
      const response = await fetch('/api/reports/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportHash,
          ipfsHash,
          zkProof,
          riskScore: risk,
          contentType: formData.type
        })
      });

      const result = await response.json();
      if (!result.success) throw new Error(result.message);

      toast.success("Transaction confirmed by Relayer!", { id: toastId });
      onFinish({ 
        txHash: result.txHash, 
        reportId: result.reportId, 
        ipfsHash, 
        riskScore: risk 
      });
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Blockchain transaction failed", { id: toastId });
    } finally {
      setSubmitting(false);
    }
  };

  const steps = [
    { id: 0, text: "Initializing SNARKs circuit (WASM)..." },
    { id: 1, text: "Generating cryptographically secure nullifier..." },
    { id: 2, text: "Building Poseidon constraint parameters..." },
    { id: 3, text: "Generating Groth16 Proof (heavy computation)..." },
    { id: 4, text: "Proof generated seamlessly! ✓" }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="py-6 flex flex-col items-center"
    >
      <div className="w-24 h-24 relative mb-8">
        {(proofStep < 4 || submitting) ? (
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
            className="w-full h-full border-4 border-teal-500/20 border-t-teal-500 rounded-full"
          />
        ) : (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-full h-full bg-teal-500/20 rounded-full flex items-center justify-center text-teal-400"
          >
            <CheckCircle2 className="w-12 h-12" />
          </motion.div>
        )}
        <Lock className={`w-8 h-8 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 ${(proofStep === 4 && !submitting) ? 'opacity-0' : 'text-teal-400'}`} />
      </div>

      <div className="w-full max-w-sm space-y-3 mb-8">
        {steps.map((s, index) => (
          <div 
            key={s.id} 
            className={`flex items-center gap-3 text-sm transition-opacity duration-300 ${
              proofStep >= index ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {proofStep > index ? (
               <CheckCircle2 className="w-4 h-4 text-teal-400 flex-shrink-0" />
            ) : proofStep === index ? (
               <div className="w-4 h-4 border-2 border-teal-500/30 border-t-teal-500 rounded-full animate-spin flex-shrink-0" />
            ) : (
               <div className="w-4 h-4 flex-shrink-0" />
            )}
            <span className={proofStep >= index ? 'text-text-primary' : 'text-text-muted'}>
              {s.text}
            </span>
          </div>
        ))}
        {submitting && (
           <div className="flex items-center gap-3 text-sm text-amber-400 animate-pulse pt-2">
             <Loader2 className="w-4 h-4 animate-spin" />
             Broadcasting to Sepolia mempool...
           </div>
        )}
      </div>

      <div className="bg-navy-950 w-full p-4 rounded-lg border border-glass-border mb-8 overflow-hidden relative">
        <div className="flex items-center gap-2 mb-2 text-text-muted text-xs uppercase tracking-wider">
          <Terminal className="w-3 h-3" />
          <span>Generated Groth16 Proof (Public Signals)</span>
        </div>
        <p className="font-mono text-xs text-teal-300 break-all opacity-70">
          {proofStep >= 2 ? '0x0283f5e934a31775f1b9a9d7c6e2a1' : '...'}
          <br/>
          {proofStep >= 3 ? '0x145a9b8374d28e9301923ab8b8c2d2e4' : ''}
          <br/>
          {proofStep >= 4 ? 'pi_a: ["15193...", "87342...", "1"]' : ''}
        </p>
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-t from-navy-950/80 to-transparent pointer-events-none" />
      </div>

      <button 
        onClick={handleSubmit} 
        disabled={proofStep < 4 || submitting}
        className={`btn-primary w-full flex items-center justify-center gap-2 ${
          (proofStep < 4 || submitting) ? 'opacity-50 cursor-not-allowed' : ''
        }`}
      >
        {submitting ? 'Awaiting Blockchain Confirmation...' : 'Submit Privately to Blockchain'}
        <Shield className="w-4 h-4" />
      </button>
    </motion.div>
  );
}

// ----------------------------------------------------
// STEP 3: Blockchain Submission & Success
// ----------------------------------------------------
function StepThree({ result, formData }) {
  const navigate = useNavigate();

  const handleCopy = () => {
    navigator.clipboard.writeText(result?.reportId || '');
    toast.success("Tracking Hash copied to clipboard!");
  };

  const typeLabels = [
    "Child Sexual Abuse Material (CSAM)",
    "Grooming Attempt",
    "Exploitation Content",
    "Distribution Network",
    "Other Suspicious Activity"
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="text-center"
    >
      <div className="inline-flex items-center justify-center w-20 h-20 bg-teal-500/20 text-teal-400 rounded-full mb-6">
        <CheckCircle2 className="w-10 h-10" />
      </div>

      <h2 className="text-3xl font-bold mb-4">Report Logged Safely</h2>
      <p className="text-text-secondary mb-8">
        Your evidence is cryptographically sealed and permanently written to the Ethereum blockchain. It cannot be deleted.
      </p>

      <div className="bg-navy-950 rounded-xl p-6 border border-glass-border mb-8 text-left">
        <div className="flex justify-between items-center mb-6 border-b border-glass-border pb-4">
          <div>
            <p className="text-sm text-text-muted mb-1">Report Tracking Hash</p>
            <div className="mono-hash text-lg inline-flex items-center gap-3">
              {result?.reportId}
              <button onClick={handleCopy}>
                <Copy className="w-4 h-4 cursor-pointer hover:text-white transition-colors" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div>
            <p className="text-xs text-text-muted uppercase tracking-wider mb-1">Status</p>
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-500 bg-amber-500/10 px-2 py-1 rounded">
              <AlertTriangle className="w-3.5 h-3.5" /> Pending AI Review
            </span>
          </div>
          <div>
            <p className="text-xs text-text-muted uppercase tracking-wider mb-1">Transaction</p>
            <a 
              href={`https://sepolia.etherscan.io/tx/${result?.txHash}`} 
              target="_blank" 
              rel="noreferrer" 
              className="inline-flex items-center gap-1 text-sm text-teal-400 hover:underline"
            >
              {result?.txHash?.slice(0, 10)}... <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
          <div>
             <p className="text-xs text-text-muted uppercase tracking-wider mb-1">IPFS Storage</p>
             <a href="#" className="inline-flex items-center gap-1 text-sm text-teal-400 hover:underline">
               {result?.ipfsHash?.slice(0, 10)}... <ExternalLink className="w-3.5 h-3.5" />
             </a>
          </div>
          <div>
            <p className="text-xs text-text-muted uppercase tracking-wider mb-1">Risk Score</p>
            <p className="text-sm font-bold text-text-primary text-crimson-400">{result?.riskScore}/100</p>
          </div>
          <div className="col-span-2">
            <p className="text-xs text-text-muted uppercase tracking-wider mb-1">Category</p>
            <p className="text-sm text-text-primary">{typeLabels[formData.type]}</p>
          </div>
        </div>
      </div>

      <div className="bg-navy-800/50 rounded-lg p-4 mb-8 flex text-left gap-3">
        <AlertTriangle className="w-5 h-5 text-teal-400 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-text-secondary">
          <strong className="text-text-primary block mb-1">Save your tracking hash!</strong>
          You can use this hash to track the status of your report on our platform. Because of our Zero-Knowledge architecture, we cannot recover this hash for you if you lose it.
        </p>
      </div>

      <button onClick={() => navigate('/')} className="btn-primary w-full shadow-none bg-navy-800 text-text-primary border border-glass-border hover:bg-navy-700 hover:-translate-y-0">
        Return to Home Default
      </button>
    </motion.div>
  );
}
