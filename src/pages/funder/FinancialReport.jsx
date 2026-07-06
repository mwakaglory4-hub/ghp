import { useState, useEffect } from "react";
import api from "../../api/axios"; // Hakikisha path ya axios ipo sahihi

export default function FinancialReport() {
  const [disbursements, setDisbursements] = useState([]);
  const [requisitions, setRequisitions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Mchanganuo wa Robo Mwaka (Quarterly Burn Rate)
  const quarterlyData = [
    { quarter: "Q1 2026", allocated: 50000000, spent: 45000000, rate: 90 },
    { quarter: "Q2 2026", allocated: 50000000, spent: 35000000, rate: 70 },
  ];

  useEffect(() => {
    fetchFinancialData();
  }, []);

  const fetchFinancialData = async () => {
    setLoading(true);
    try {
      // 1. UTARATIBU WA UKWELI (Zitakapokuwa tayari Backend, fanya hivi):
      // const [disbRes, reqRes] = await Promise.all([
      //   api.get("/funder/my-disbursements"), // Inaleta tu fedha zilizotolewa na huyu funder
      //   api.get("/funder/my-pending-requisitions") // Inaleta maombi ya miradi yake tu
      // ]);
      // setDisbursements(disbRes.data.disbursements);
      // setRequisitions(reqRes.data.requisitions);

      // 2. DATA ZA MFANO (ZINAZOENDANA NA PROJECT YAKO YA ARUSHA TU KWA SASA):
      setDisbursements([
        { id: 1, date: "2026-01-10", project: "Arusha Health Monitoring System", tranche: "Tranche 1", amount: 45000000, status: "Released" },
        { id: 2, date: "2026-05-20", project: "Arusha Health Monitoring System", tranche: "Tranche 2", amount: 35000000, status: "Released" },
      ]);

      setRequisitions([
        { id: 101, project: "Arusha Health Monitoring System", requested_by: "Jacky Mwaka", amount: 12000000, purpose: "Kununua Tablets za Maafisa Afya wa Ndani", date: "2026-07-02" },
      ]);

    } catch (err) {
      console.error("Error fetching financial data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveRequisition = async (id) => {
    if (window.confirm("Je, una uhakika unataka kuidhinisha ombi hili la fedha?")) {
      try {
        // await api.post(`/funder/requisitions/${id}/approve`);
        alert("Ombi limeidhinishwa vizuri na fedha zimekatwa!");
        setRequisitions(requisitions.filter(r => r.id !== id));
      } catch (err) {
        alert("Imeshindwa kuidhinisha, jaribu tena.");
      }
    }
  };

  function fmt(n) {
    return "TSh " + n.toLocaleString();
  }

  if (loading) return <div style={{ padding: "2rem", textAlign: "center", color: "#6B8070" }}>Inapakia Ripoti za Kifedha za Arusha Health...</div>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", width: "100%", fontFamily: "'DM Sans', sans-serif", boxSizing: "border-box" }}>
      
      {/* SEHEMU YA CHATI NA MATUMIZI */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "1.5rem" }}>
        
        {/* Grafu ya Matumizi */}
        <div style={{ background: "#fff", borderRadius: 14, padding: "1.2rem", border: "1px solid #E0E8E0" }}>
          <div style={{ fontSize: "0.95rem", fontWeight: 600, color: "#0D1F0F", marginBottom: "1.2rem" }}>
            <i className="fas fa-chart-bar" style={{ color: "#E65100", marginRight: 8 }}></i>
            Mulinganisho wa Bajeti dhidi ya Matumizi (Arusha Health - 2026)
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {quarterlyData.map(q => (
              <div key={q.quarter} style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <div style={{ width: 70, fontSize: "0.78rem", fontWeight: 600, color: "#5F7463" }}>{q.quarter}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", marginBottom: 3 }}>
                    <span style={{ color: "#1B5E20" }}>Imetumika: {fmt(q.spent)}</span>
                    <span style={{ color: "#757575" }}>Bajeti: {fmt(q.allocated)}</span>
                  </div>
                  <div style={{ height: 12, background: "#E8EDE8", borderRadius: 6, overflow: "hidden", position: "relative" }}>
                    <div style={{ 
                      height: "100%", 
                      width: `${q.rate}%`, 
                      background: q.rate > 85 ? "#C62828" : "#1B5E20", 
                      borderRadius: 6,
                      transition: "width 0.5s ease"
                    }} />
                  </div>
                </div>
                <div style={{ width: 45, textAlign: "right", fontSize: "0.78rem", fontWeight: 700, color: "#0D1F0F" }}>
                  {q.rate}%
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Viwandani/Risiti */}
        <div style={{ background: "#fff", borderRadius: 14, padding: "1.2rem", border: "1px solid #E0E8E0", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: "0.95rem", fontWeight: 600, color: "#0D1F0F", marginBottom: "0.8rem" }}>
              <i className="fas fa-file-invoice-dollar" style={{ color: "#1B5E20", marginRight: 8 }}></i>
              Ripoti za Ukaguzi
            </div>
            <p style={{ fontSize: "0.74rem", color: "#6B8070", margin: "0 0 1rem 0", lineHeight: 1.4 }}>
              Pakua ripoti zilizothibitishwa za hesabu na risiti za kielektroniki.
            </p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <button style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.6rem 0.8rem", background: "#F3F6F3", border: "1px solid #E0E8E0", borderRadius: 8, cursor: "pointer", width: "100%", fontSize: "0.78rem", fontWeight: 600, color: "#0D3B1F" }}>
              <span><i className="far fa-file-pdf" style={{ color: "#C62828", marginRight: 6 }}></i> Audit_Report_Arusha_Q1.pdf</span>
              <i className="fas fa-download"></i>
            </button>
          </div>
        </div>
      </div>

      {/* OMBI LA FEDHA (FUND REQUISITION STATUS) */}
      <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #E0E8E0", overflow: "hidden" }}>
        <div style={{ padding: "1rem 1.2rem", borderBottom: "1px solid #F0F4F0", background: "#FFF8F0" }}>
          <span style={{ fontSize: "0.92rem", fontWeight: 600, color: "#BF360C" }}>
            <i className="fas fa-hand-holding-usd" style={{ marginRight: 8 }}></i>
            Maombi ya Fedha Yanayosubiri Kuidhinishwa (Pending Requisitions)
          </span>
        </div>
        <div>
          {requisitions.length === 0 ? (
            <div style={{ padding: "1.5rem", textAlign: "center", color: "#6B8070", fontSize: "0.8rem" }}>
              Hakuna maombi mapya ya fedha kwa sasa.
            </div>
          ) : (
            requisitions.map(req => (
              <div key={req.id} style={{ padding: "1rem 1.2rem", borderBottom: "1px solid #F3F6F3", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
                <div style={{ flex: 1, minWidth: 250 }}>
                  <div style={{ fontSize: "0.85rem", fontWeight: 600, color: "#0D1F0F" }}>{req.project}</div>
                  <div style={{ fontSize: "0.74rem", color: "#5F7463", marginTop: 4 }}>
                    <strong>Sababu:</strong> {req.purpose} | <strong>Muombaji:</strong> {req.requested_by}
                  </div>
                  <div style={{ fontSize: "0.68rem", color: "#9E9E9E", marginTop: 2 }}>Tarehe ya Ombi: {req.date}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <span style={{ fontSize: "1rem", fontWeight: 700, color: "#E65100" }}>{fmt(req.amount)}</span>
                  <button 
                    onClick={() => handleApproveRequisition(req.id)}
                    style={{ background: "#1B5E20", color: "#fff", border: "none", padding: "0.45rem 1rem", borderRadius: 6, fontSize: "0.78rem", fontWeight: 600, cursor: "pointer" }}
                  >
                    Idhinisha (Approve)
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* MCHANGANUO WA MALIPO (DISBURSEMENT HISTORY) */}
      <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #E0E8E0", overflow: "hidden" }}>
        <div style={{ padding: "1rem 1.2rem", borderBottom: "1px solid #F0F4F0" }}>
          <span style={{ fontSize: "0.92rem", fontWeight: 600, color: "#0D1F0F" }}>
            <i className="fas fa-history" style={{ color: "#1565C0", marginRight: 8 }}></i>
            Historia ya Utoaji wa Fedha (Disbursement History)
          </span>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "0.82rem" }}>
            <thead>
              <tr style={{ background: "#F9FBF9", borderBottom: "1px solid #E0E8E0", color: "#5F7463" }}>
                <th style={{ padding: "0.75rem 1.2rem", fontWeight: 600 }}>Tarehe</th>
                <th style={{ padding: "0.75rem 1.2rem", fontWeight: 600 }}>Mradi Husika</th>
                <th style={{ padding: "0.75rem 1.2rem", fontWeight: 600 }}>Awamu (Tranche)</th>
                <th style={{ padding: "0.75rem 1.2rem", fontWeight: 600 }}>Kiasi Kilichotolewa</th>
                <th style={{ padding: "0.75rem 1.2rem", fontWeight: 600 }}>Hali</th>
              </tr>
            </thead>
            <tbody>
              {disbursements.map(d => (
                <tr key={d.id} style={{ borderBottom: "1px solid #F3F6F3" }}>
                  <td style={{ padding: "0.75rem 1.2rem", color: "#6B8070" }}>{d.date}</td>
                  <td style={{ padding: "0.75rem 1.2rem", fontWeight: 600, color: "#0D1F0F" }}>{d.project}</td>
                  <td style={{ padding: "0.75rem 1.2rem" }}>
                    <span style={{ background: "#E3F2FD", color: "#1565C0", padding: "2px 8px", borderRadius: 10, fontSize: "0.68rem", fontWeight: 600 }}>
                      {d.tranche}
                    </span>
                  </td>
                  <td style={{ padding: "0.75rem 1.2rem", fontWeight: 700, color: "#1B5E20" }}>{fmt(d.amount)}</td>
                  <td style={{ padding: "0.75rem 1.2rem" }}>
                    <span style={{ 
                      color: d.status === "Released" ? "#1B5E20" : "#E65100",
                      fontSize: "0.74rem", fontWeight: 600 
                    }}>
                      ● {d.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}