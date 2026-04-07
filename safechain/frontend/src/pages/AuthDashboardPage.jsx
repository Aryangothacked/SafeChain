import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useWallet } from "../context/WalletContext";

const STATUS_LABELS = ["Pending", "Under Review", "Escalated", "Resolved"];
const STATUS_COLORS = ["#FFB020", "#378ADD", "#FF3B57", "#00D4AA"];
const CONTENT_TYPES = ["CSAM", "Grooming", "Exploitation", "Distribution", "Other"];

function RiskBadge({ score }) {
  const level = score > 80 ? "HIGH" : score > 30 ? "MEDIUM" : "LOW";
  const colors = { HIGH: "#FF3B57", MEDIUM: "#FFB020", LOW: "#00D4AA" };
  const bgs = { HIGH: "rgba(255,59,87,0.12)", MEDIUM: "rgba(255,176,32,0.12)", LOW: "rgba(0,212,170,0.12)" };
  return (
    <span style={{
      color: colors[level], background: bgs[level],
      padding: "3px 10px", borderRadius: "20px",
      fontSize: "11px", fontWeight: 600,
      animation: level === "HIGH" ? "pulse 2s infinite" : "none",
    }}>
      {level} {score}
    </span>
  );
}

function StatusBadge({ status }) {
  return (
    <span style={{
      color: STATUS_COLORS[status] || "#8B9BB4",
      background: `${STATUS_COLORS[status]}18`,
      padding: "3px 10px", borderRadius: "20px",
      fontSize: "11px", fontWeight: 500,
    }}>
      {STATUS_LABELS[status] || "Unknown"}
    </span>
  );
}

function StatCard({ label, value, sub, color = "#00D4AA" }) {
  return (
    <div style={{
      background: "rgba(255,255,255,0.03)",
      border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: "12px", padding: "20px",
      flex: 1, minWidth: "140px",
    }}>
      <p style={{ color: "#8B9BB4", fontSize: "12px", margin: "0 0 8px" }}>{label}</p>
      <p style={{ color, fontSize: "28px", fontWeight: 700, margin: "0 0 4px" }}>{value}</p>
      {sub && <p style={{ color: "#4A5B7A", fontSize: "11px", margin: 0 }}>{sub}</p>}
    </div>
  );
}

function ResolutionChart({ stats }) {
  const resolved = stats.totalByStatus?.resolved || 0;
  const pending = stats.totalByStatus?.pending || 0;
  const underReview = stats.totalByStatus?.underReview || 0;
  const escalated = stats.totalByStatus?.escalated || 0;
  const total = (resolved + pending + underReview + escalated) || 1;
  
  const segments = [
    { label: "Resolved", val: resolved, color: "#00D4AA" },
    { label: "Under Review", val: underReview, color: "#378ADD" },
    { label: "Escalated", val: escalated, color: "#FF3B57" },
    { label: "Pending", val: pending, color: "#FFB020" },
  ];

  return (
    <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "12px", padding: "24px", marginBottom: "32px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "20px" }}>
        <div>
          <h3 style={{ color: "#E8EDF5", fontSize: "14px", fontWeight: 600, margin: "0 0 4px" }}>Resolution Analytics</h3>
          <p style={{ color: "#8B9BB4", fontSize: "12px", margin: 0 }}>Case distribution by status</p>
        </div>
        <p style={{ color: "#00D4AA", fontSize: "12px", fontWeight: 700, margin: 0 }}>{Math.round((resolved/total)*100)}% SUCCESS RATE</p>
      </div>
      
      <div style={{ height: "12px", width: "100%", background: "rgba(255,255,255,0.05)", borderRadius: "6px", display: "flex", overflow: "hidden", marginBottom: "20px" }}>
        {segments.map(s => (
          <div key={s.label} style={{ height: "100%", width: `${(s.val/total)*100}%`, background: s.color, transition: "width 1s ease-in-out" }} />
        ))}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "24px" }}>
        {segments.map(s => (
          <div key={s.label} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{ width: "8px", height: "8px", borderRadius: "2px", background: s.color }} />
            <span style={{ color: "#8B9BB4", fontSize: "11px", fontWeight: 500 }}>{s.label}: </span>
            <span style={{ color: "#E8EDF5", fontSize: "11px", fontWeight: 600 }}>{s.val}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CaseModal({ report, onClose, onAction }) {
  const [actioning, setActioning] = useState(false);

  if (!report) return null;

  async function handleAction(newStatus) {
    setActioning(true);
    await onAction(report.reportId, newStatus);
    setActioning(false);
    onClose();
  }

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 1000,
      background: "rgba(4,7,16,0.85)",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: "20px",
    }} onClick={onClose}>
      <div style={{
        background: "#111827", border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: "16px", padding: "28px", maxWidth: "580px", width: "100%",
        maxHeight: "80vh", overflowY: "auto",
      }} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <div>
            <h2 style={{ color: "#E8EDF5", fontSize: "16px", fontWeight: 600, margin: "0 0 6px" }}>
              Case Details
            </h2>
            <span style={{ fontFamily: "monospace", fontSize: "12px", color: "#00D4AA", background: "rgba(0,212,170,0.08)", padding: "2px 8px", borderRadius: "4px" }}>
              {report.reportId?.slice(0, 18)}...
            </span>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#8B9BB4", fontSize: "20px", cursor: "pointer", padding: "4px" }}>✕</button>
        </div>

        {/* Risk + Status row */}
        <div style={{ display: "flex", gap: "12px", marginBottom: "20px" }}>
          <RiskBadge score={report.riskScore} />
          <StatusBadge status={report.status} />
        </div>

        {/* AI Analysis */}
        <div style={{ background: "rgba(255,255,255,0.02)", borderRadius: "10px", padding: "16px", marginBottom: "16px" }}>
          <p style={{ color: "#8B9BB4", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em", margin: "0 0 10px" }}>AI Analysis</p>
          <p style={{ color: "#E8EDF5", fontSize: "14px", margin: "0 0 8px" }}>Category: <span style={{ color: "#FF3B57" }}>{report.aiCategory}</span></p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {(report.aiFlags || []).map(flag => (
              <span key={flag} style={{ background: "rgba(255,59,87,0.1)", color: "#FF5C73", fontSize: "11px", padding: "2px 8px", borderRadius: "4px", fontFamily: "monospace" }}>
                {flag}
              </span>
            ))}
          </div>
        </div>

        {/* Evidence */}
        <div style={{ background: "rgba(255,255,255,0.02)", borderRadius: "10px", padding: "16px", marginBottom: "16px" }}>
          <p style={{ color: "#8B9BB4", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em", margin: "0 0 10px" }}>Evidence & Blockchain</p>
          <p style={{ color: "#8B9BB4", fontSize: "12px", margin: "0 0 6px" }}>
            IPFS: <span style={{ fontFamily: "monospace", color: "#00D4AA" }}>{report.ipfsHash?.slice(0, 20)}...</span>
          </p>
          <p style={{ color: "#8B9BB4", fontSize: "12px", margin: 0 }}>
            TX: <a href={`https://sepolia.etherscan.io/tx/${report.txHash}`} target="_blank" rel="noreferrer"
              style={{ fontFamily: "monospace", color: "#00D4AA", textDecoration: "none" }}>
              {report.txHash?.slice(0, 20)}...↗
            </a>
          </p>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          {report.status === 0 && (
            <button onClick={() => handleAction(1)} disabled={actioning} style={{ background: "#378ADD", color: "white", border: "none", padding: "10px 18px", borderRadius: "8px", cursor: "pointer", fontSize: "13px", fontWeight: 500 }}>
              {actioning ? "..." : "Mark Under Review"}
            </button>
          )}
          {report.status < 2 && (
            <button onClick={() => handleAction(2)} disabled={actioning} style={{ background: "#FF3B57", color: "white", border: "none", padding: "10px 18px", borderRadius: "8px", cursor: "pointer", fontSize: "13px", fontWeight: 500 }}>
              {actioning ? "..." : "Escalate to Cyber Cell"}
            </button>
          )}
          {report.status !== 3 && (
            <button onClick={() => handleAction(3)} disabled={actioning} style={{ background: "#00D4AA", color: "#0A0E1A", border: "none", padding: "10px 18px", borderRadius: "8px", cursor: "pointer", fontSize: "13px", fontWeight: 600 }}>
              {actioning ? "..." : "Mark Resolved"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AuthDashboardPage() {
  const { account, isAuthority } = useWallet();
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState({ totalReports: 0, totalByStatus: { pending: 0, underReview: 0, escalated: 0, resolved: 0 }, totalByRisk: { HIGH: 0, MEDIUM: 0, LOW: 0 } });
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);
  const [activeTab, setActiveTab] = useState("all");

  const MOCK_REPORTS = [
    { reportId: "0xabc123def456abc1", riskScore: 95, riskLevel: "HIGH", contentType: 0, status: 2, aiCategory: "Child Sexual Abuse Material", aiFlags: ["TOR_DETECTED", "KNOWN_OFFENDER"], createdAt: new Date(Date.now() - 3600000).toISOString(), txHash: "0x" + "a1b2c3".repeat(10) + "ab", ipfsHash: "QmABC123XYZ456" },
    { reportId: "0xdef456ghi789def4", riskScore: 67, riskLevel: "MEDIUM", contentType: 1, status: 1, aiCategory: "Grooming Attempt", aiFlags: ["SUSPICIOUS_DOMAIN"], createdAt: new Date(Date.now() - 7200000).toISOString(), txHash: "0x" + "d4e5f6".repeat(10) + "de", ipfsHash: "QmDEF456XYZ789" },
    { reportId: "0xghi789jkl012ghi7", riskScore: 88, riskLevel: "HIGH", contentType: 0, status: 0, aiCategory: "Child Sexual Abuse Material", aiFlags: ["KNOWN_OFFENDER", "ENCRYPTED_CONTENT"], createdAt: new Date(Date.now() - 10800000).toISOString(), txHash: "0x" + "g7h8i9".repeat(10) + "gh", ipfsHash: "QmGHI789XYZ012" },
    { reportId: "0xjkl012mno345jkl0", riskScore: 22, riskLevel: "LOW", contentType: 4, status: 3, aiCategory: "General Harmful Content", aiFlags: [], createdAt: new Date(Date.now() - 86400000).toISOString(), txHash: "0x" + "j0k1l2".repeat(10) + "jk", ipfsHash: "QmJKL012XYZ345" },
    { reportId: "0xmno345pqr678mno3", riskScore: 78, riskLevel: "HIGH", contentType: 1, status: 2, aiCategory: "Exploitation Content", aiFlags: ["OBFUSCATED", "TOR_DETECTED"], createdAt: new Date(Date.now() - 172800000).toISOString(), txHash: "0x" + "m3n4o5".repeat(10) + "mn", ipfsHash: "QmMNO345XYZ678" },
    { reportId: "0xpqr678stu901pqr6", riskScore: 91, riskLevel: "HIGH", contentType: 0, status: 0, aiCategory: "Child Sexual Abuse Material", aiFlags: ["TOR_DETECTED"], createdAt: new Date(Date.now() - 259200000).toISOString(), txHash: "0x" + "p6q7r8".repeat(10) + "pq", ipfsHash: "QmPQR678XYZ901" },
    { reportId: "0xstu901vwx234stu9", riskScore: 45, riskLevel: "MEDIUM", contentType: 3, status: 1, aiCategory: "Distribution Network", aiFlags: ["SUSPICIOUS_TLD"], createdAt: new Date(Date.now() - 345600000).toISOString(), txHash: "0x" + "s9t0u1".repeat(10) + "st", ipfsHash: "QmSTU901XYZ234" },
  ];

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const authAddress = account || "0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266";
        const res = await fetch("/api/authority/reports", {
          headers: { "x-authority-address": authAddress, "x-authority-signature": "" },
        });
        if (res.ok) {
          const data = await res.json();
          setReports(data.reports?.length > 0 ? data.reports : MOCK_REPORTS);
        } else {
          setReports(MOCK_REPORTS);
        }

        const statsRes = await fetch("/api/authority/stats", {
          headers: { "x-authority-address": authAddress, "x-authority-signature": "" },
        });
        if (statsRes.ok) {
          const s = await statsRes.json();
          setStats(s);
        } else {
          setStats({ totalReports: 15, totalByStatus: { pending: 6, underReview: 4, escalated: 3, resolved: 2 }, totalByRisk: { HIGH: 7, MEDIUM: 5, LOW: 3 } });
        }
      } catch {
        setReports(MOCK_REPORTS);
        setStats({ totalReports: 15, totalByStatus: { pending: 6, underReview: 4, escalated: 3, resolved: 2 }, totalByRisk: { HIGH: 7, MEDIUM: 5, LOW: 3 } });
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [account]);

  async function handleAction(reportId, newStatus) {
    try {
      await fetch(`/api/authority/reports/${reportId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "x-authority-address": account || "0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266", "x-authority-signature": "" },
        body: JSON.stringify({ newStatus }),
      });
      setReports(prev => prev.map(r => r.reportId === reportId ? { ...r, status: newStatus } : r));
    } catch (err) {
      console.error("Action failed:", err);
    }
  }

  const filteredReports = reports.filter(r => {
    if (activeTab === "high") return r.riskLevel === "HIGH";
    if (activeTab === "pending") return r.status === 0;
    if (activeTab === "resolved") return r.status === 3;
    return true;
  });

  const sidebarItems = [
    { id: "all", label: "All Reports", count: reports.length },
    { id: "high", label: "High Risk", count: reports.filter(r => r.riskLevel === "HIGH").length },
    { id: "pending", label: "Pending", count: reports.filter(r => r.status === 0).length },
    { id: "resolved", label: "Resolved", count: reports.filter(r => r.status === 3).length },
  ];

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "#0A0E1A", display: "flex", alignItems: "center", justifyCenter: "center" }}>
        <div style={{ textAlign: "center", margin: "auto" }}>
          <div style={{ width: "40px", height: "40px", border: "3px solid rgba(0,212,170,0.2)", borderTop: "3px solid #00D4AA", borderRadius: "50%", animation: "spin 1s linear infinite", margin: "0 auto 16px" }} />
          <p style={{ color: "#8B9BB4", fontFamily: "sans-serif" }}>Loading dashboard...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } } @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.6} }`}</style>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0A0E1A", display: "flex", fontFamily: "'Space Grotesk', sans-serif" }}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100%{box-shadow:0 0 0 0 rgba(255,59,87,0.4)} 50%{box-shadow:0 0 0 6px rgba(255,59,87,0)} }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: transparent; } ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 2px; }
        tr:hover td { background: rgba(255,255,255,0.03) !important; cursor: pointer; }
      `}</style>

      {/* Sidebar */}
      <div style={{ width: "220px", background: "#111827", borderRight: "1px solid rgba(255,255,255,0.06)", padding: "24px 16px", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "32px" }}>
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <path d="M14 2L4 7V14C4 19.5 8.5 24.7 14 26C19.5 24.7 24 19.5 24 14V7L14 2Z" fill="none" stroke="#00D4AA" strokeWidth="2" strokeLinejoin="round"/>
            <path d="M10 14L13 17L18 11" stroke="#00D4AA" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span style={{ color: "#E8EDF5", fontWeight: 700, fontSize: "16px" }}>SafeChain</span>
        </div>

        <p style={{ color: "#4A5B7A", fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 8px" }}>Authority Portal</p>

        {sidebarItems.map(item => (
          <button key={item.id} onClick={() => setActiveTab(item.id)} style={{
            width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "10px 12px", borderRadius: "8px", border: "none",
            background: activeTab === item.id ? "rgba(0,212,170,0.1)" : "transparent",
            color: activeTab === item.id ? "#00D4AA" : "#8B9BB4",
            fontSize: "13px", fontWeight: activeTab === item.id ? 600 : 400,
            cursor: "pointer", marginBottom: "4px",
            borderLeft: activeTab === item.id ? "2px solid #00D4AA" : "2px solid transparent",
          }}>
            <span>{item.label}</span>
            {item.count > 0 && (
              <span style={{ background: item.id === "high" ? "rgba(255,59,87,0.2)" : "rgba(255,255,255,0.1)", color: item.id === "high" ? "#FF3B57" : "#8B9BB4", fontSize: "10px", padding: "2px 7px", borderRadius: "10px" }}>
                {item.count}
              </span>
            )}
          </button>
        ))}

        <div style={{ marginTop: "auto", paddingTop: "32px", borderTop: "1px solid rgba(255,255,255,0.06)", marginTop: "32px" }}>
          <p style={{ color: "#4A5B7A", fontSize: "10px", margin: "0 0 4px" }}>Connected as</p>
          <p style={{ fontFamily: "monospace", fontSize: "11px", color: "#00D4AA", margin: 0 }}>
            {account ? account.slice(0, 6) + "..." + account.slice(-4) : "Demo Authority"}
          </p>
          <p style={{ color: "#4A5B7A", fontSize: "11px", margin: "4px 0 0" }}>Mumbai Cyber Cell</p>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, overflowY: "auto", padding: "32px" }}>
        {/* Demo banner */}
        <div style={{ background: "rgba(255,176,32,0.08)", border: "1px solid rgba(255,176,32,0.2)", borderRadius: "8px", padding: "10px 16px", marginBottom: "24px", display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ color: "#FFB020", fontSize: "12px" }}>⚡ Demo Mode — Hardhat Localhost | {reports.length} reports loaded</span>
        </div>

        {/* Stats */}
        <div style={{ display: "flex", gap: "16px", marginBottom: "24px", flexWrap: "wrap" }}>
          <StatCard label="Total Reports" value={stats.totalReports || reports.length} sub="blockchain verified" color="#00D4AA" />
          <StatCard label="High Risk" value={stats.totalByRisk?.HIGH || reports.filter(r => r.riskLevel === "HIGH").length} sub="AI score > 80" color="#FF3B57" />
          <StatCard label="Pending Action" value={stats.totalByStatus?.pending || reports.filter(r => r.status === 0).length} sub="awaiting review" color="#FFB020" />
        </div>

        {/* Analytics Chart (Feature 2) */}
        <ResolutionChart stats={stats} />

        {/* Table */}
        <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "12px", overflow: "hidden" }}>
          <div style={{ padding: "16px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <h2 style={{ color: "#E8EDF5", fontSize: "15px", fontWeight: 600, margin: 0 }}>
              {activeTab === "all" ? "All Reports" : activeTab === "high" ? "High Risk Reports" : activeTab === "pending" ? "Pending Reports" : "Resolved Reports"}
              <span style={{ color: "#4A5B7A", fontSize: "12px", fontWeight: 400, marginLeft: "8px" }}>({filteredReports.length})</span>
            </h2>
            <span style={{ color: "#4A5B7A", fontSize: "12px" }}>Click any row to view details</span>
          </div>

          {filteredReports.length === 0 ? (
            <div style={{ padding: "60px", textAlign: "center" }}>
              <p style={{ color: "#4A5B7A", fontSize: "14px" }}>No reports found</p>
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                    {["Report ID", "Submitted", "Risk", "Category", "Status", "Actions"].map(h => (
                      <th key={h} style={{ padding: "12px 16px", textAlign: "left", color: "#4A5B7A", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 500 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredReports.map((report, i) => (
                    <tr key={report.reportId || i} onClick={() => setSelectedReport(report)} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                      <td style={{ padding: "14px 16px" }}>
                        <span style={{ fontFamily: "monospace", fontSize: "12px", color: "#00D4AA", background: "rgba(0,212,170,0.06)", padding: "2px 8px", borderRadius: "4px" }}>
                          {String(report.reportId || "").slice(0, 10)}...
                        </span>
                      </td>
                      <td style={{ padding: "14px 16px", color: "#8B9BB4", fontSize: "12px" }}>
                        {new Date(report.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                      </td>
                      <td style={{ padding: "14px 16px" }}>
                        <RiskBadge score={report.riskScore} />
                      </td>
                      <td style={{ padding: "14px 16px", color: "#E8EDF5", fontSize: "12px", maxWidth: "180px" }}>
                        <div style={{ margin: "0 0 4px" }}>{report.aiCategory}</div>
                        <div style={{ display: "flex", gap: "4px" }}>
                          {(report.aiFlags || []).slice(0, 2).map(f => (
                            <span key={f} style={{ fontSize: "9px", background: "rgba(255,255,255,0.06)", color: "#8B9BB4", padding: "1px 6px", borderRadius: "10px", textTransform: "uppercase", letterSpacing: "0.04em" }}>{f.replace("_", " ")}</span>
                          ))}
                        </div>
                      </td>
                      <td style={{ padding: "14px 16px" }}>
                        <StatusBadge status={report.status} />
                      </td>
                      <td style={{ padding: "14px 16px" }}>
                        <button onClick={e => { e.stopPropagation(); setSelectedReport(report); }} style={{ background: "rgba(0,212,170,0.1)", color: "#00D4AA", border: "1px solid rgba(0,212,170,0.2)", padding: "5px 12px", borderRadius: "6px", fontSize: "11px", cursor: "pointer", fontWeight: 500 }}>
                          Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Case Modal */}
      {selectedReport && (
        <CaseModal
          report={selectedReport}
          onClose={() => setSelectedReport(null)}
          onAction={handleAction}
        />
      )}
    </div>
  );
}
