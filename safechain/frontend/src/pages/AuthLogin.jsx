import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Shield, LockKeyhole, ArrowRight, Loader2 } from 'lucide-react';

export default function AuthLogin() {
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState('');
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setConnecting(true);
    setError('');
    
    try {
      const response = await fetch(`/api/authority/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });
      
      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.message);
      }
      
      localStorage.setItem('auth_token', result.token);
      navigate('/authority/dashboard');
    } catch (err) {
      setError(err.message || 'Authentication failed');
      setConnecting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card max-w-md w-full p-8 text-center"
      >
        <div className="w-20 h-20 bg-teal-500/10 rounded-full flex items-center justify-center mx-auto mb-6 relative">
          <Shield className="w-10 h-10 text-teal-400 absolute" />
          <LockKeyhole className="w-4 h-4 text-navy-900 absolute mt-1" />
        </div>
        
        <h2 className="text-3xl font-bold mb-2 text-text-primary">Authority Login</h2>
        <p className="text-text-secondary mb-8 text-sm">
          Strictly restricted to authorized law enforcement and cyber-cell personnel.
        </p>

        {error && (
          <div className="mb-6 p-3 bg-crimson-600/10 border border-crimson-600/20 text-crimson-500 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4 mb-6 text-left">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Agent ID / Username</label>
            <input 
              type="text" 
              required
              className="w-full bg-navy-950 border border-glass-border rounded-lg px-4 py-3 text-text-primary focus:outline-none focus:border-teal-500 transition-all"
              value={credentials.username}
              onChange={(e) => setCredentials({...credentials, username: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Passkey</label>
            <input 
              type="password" 
              required
              className="w-full bg-navy-950 border border-glass-border rounded-lg px-4 py-3 text-text-primary focus:outline-none focus:border-teal-500 transition-all"
              value={credentials.password}
              onChange={(e) => setCredentials({...credentials, password: e.target.value})}
            />
          </div>
          
          <button 
            type="submit"
            disabled={connecting}
            className="btn-primary w-full flex justify-center items-center gap-3 py-4 text-lg mt-4"
          >
            {connecting ? (
               <><Loader2 className="w-5 h-5 animate-spin" /> Authenticating...</>
            ) : (
               <>Login to Dashboard <ArrowRight className="w-5 h-5" /></>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
