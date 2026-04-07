import { motion } from "framer-motion";
import { Phone, Heart, Globe, ExternalLink } from "lucide-react";

export default function SupportHub() {
  const resources = [
    { name: "Childline India", phone: "1098", desc: "24/7 Emergency Support", color: "#FF3B57" },
    { name: "Cyber Crime Cell", phone: "1930", desc: "Report Online Abuse", color: "#378ADD" },
    { name: "NCPCR Help", phone: "011-23478200", desc: "National Child Rights", color: "#00D4AA" },
  ];

  return (
    <section className="py-24 relative overflow-hidden" id="support">
      <div className="container relative z-10">
        <div className="flex flex-col md:flex-row gap-12 items-center">
          <div className="flex-1">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="flex items-center gap-3 text-teal-400 mb-4">
                <Heart className="w-5 h-5 fill-current" />
                <span className="text-sm font-bold tracking-widest uppercase">Victim Resource Hub</span>
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
                You are not alone. <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-blue-500">
                  Help is a call away.
                </span>
              </h2>
              <p className="text-text-secondary text-lg mb-8 max-w-xl">
                SafeChain provides anonymity for reporting, but psychological support is paramount. 
                Contact these verified national helplines for immediate counseling and safety.
              </p>
              
              <div className="flex flex-wrap gap-4">
                <button className="flex items-center gap-2 px-6 py-3 rounded-full bg-navy-800 border border-glass-border text-white hover:bg-navy-700 transition-all text-sm font-medium">
                  <Globe className="w-4 h-4 text-teal-400" />
                  Available in 15+ Languages
                </button>
              </div>
            </motion.div>
          </div>

          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {resources.map((res, i) => (
              <motion.div
                key={res.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card p-6 group hover:border-teal-500/30 transition-all cursor-pointer"
                onClick={() => window.open(`tel:${res.phone}`)}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 rounded-xl bg-navy-950 border border-glass-border group-hover:scale-110 transition-transform" style={{ color: res.color }}>
                    <Phone className="w-6 h-6" />
                  </div>
                  <ExternalLink className="w-4 h-4 text-text-secondary opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <h4 className="text-white font-bold text-lg mb-1">{res.name}</h4>
                <p className="text-teal-400 font-mono text-xl mb-3">{res.phone}</p>
                <p className="text-text-secondary text-xs">{res.desc}</p>
              </motion.div>
            ))}
            
            <div className="glass-card p-6 bg-teal-500/5 border-teal-500/20 md:last:col-span-2 flex items-center justify-between">
              <div>
                <h4 className="text-white font-bold text-sm mb-1">Emotional Support</h4>
                <p className="text-text-secondary text-xs">Vetted counselors available 24/7</p>
              </div>
              <button className="bg-teal-400 text-navy-950 px-4 py-2 rounded-lg text-xs font-bold hover:bg-teal-500 transition-colors">
                Connect Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
