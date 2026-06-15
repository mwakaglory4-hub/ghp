import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

// 1. FUNCTION TO CONVERT BUDGET TO THOUSANDS, MILLIONS (M), OR BILLIONS (B)
function fmt(n) {
  if (n === undefined || n === null || typeof n === 'object') return "TSh 0";
  const num = parseFloat(n);
  if (isNaN(num)) return "TSh 0";
  if (num >= 1e9) return `TSh ${(num / 1e9).toFixed(1)}B`;
  if (num >= 1e6) return `TSh ${(num / 1e6).toFixed(0)}M`;
  return `TSh ${num.toLocaleString()}`;
}

// 2. FUNCTION TO CLEAN DATE BY REMOVING TRAILING ZEROS COMING FROM THE DATABASE
function formatDate(dateStr) {
  if (!dateStr) return "N/A";
  if (dateStr.includes("T")) {
    return dateStr.split("T")[0];
  }
  return dateStr.split(" ")[0];
}

export default function CoordinatorUpdateProject() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  // Form States
  const [progress, setProgress] = useState(0);
  const [description, setDescription] = useState("");
  const [challenges, setChallenges] = useState("");
  const [budgetUsed, setBudgetUsed] = useState(""); 
  const [updateDate, setUpdateDate] = useState(new Date().toISOString().split("T")[0]);

  // Fetch projects assigned to this coordinator
  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const res = await api.get("/projects");
      if (res.data.success) {
        const activeProjects = res.data.projects.filter(p => p.status !== "completed");
        setProjects(activeProjects);
      }
    } catch (err) {
      setMessage({ type: "error", text: "Failed to load projects. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const handleProjectSelect = (e) => {
    const projectId = e.target.value;
    if (!projectId) {
      setSelectedProject(null);
      return;
    }
    const proj = projects.find(p => p.id === parseInt(projectId));
    setSelectedProject(proj);
    if (proj) {
      setProgress(proj.progress || 0);
      setDescription("");
      setChallenges("");
      setBudgetUsed(""); 
    }
  };

  // --- SAFE BUDGET PARSING CRASH FIX ---
  let budgetObj = null;
  if (selectedProject && selectedProject.budget) {
    if (typeof selectedProject.budget === "string") {
      try {
        budgetObj = JSON.parse(selectedProject.budget);
      } catch (e) {
        budgetObj = { allocated_amount: parseFloat(selectedProject.budget), spent_amount: 0 };
      }
    } else if (typeof selectedProject.budget === "object") {
      budgetObj = selectedProject.budget;
    }
  }

  const allocated = budgetObj ? parseFloat(budgetObj.allocated_amount || 0) : 0;
  const spentSoFar = budgetObj ? parseFloat(budgetObj.spent_amount || 0) : 0;
  
  const currentInputAmount = budgetUsed !== "" ? parseFloat(budgetUsed) : 0;
  const totalSpentCalculated = spentSoFar + currentInputAmount;
  const remainingBudget = allocated - totalSpentCalculated;
  // ------------------------------------------

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedProject) return;

    // 1. Progress validation
    if (parseInt(progress) < selectedProject.progress) {
      setMessage({ 
        type: "error", 
        text: `Progress cannot be lower than the current stage (${selectedProject.progress}%).` 
      });
      return;
    }

    // 2. Budget validation: Stop submission if they exceed the remaining budget
    if (remainingBudget < 0) {
      setMessage({
        type: "error",
        text: `Submission blocked! The amount entered exceeds the remaining project budget by ${fmt(Math.abs(remainingBudget))}.`
      });
      return;
    }

    try {
      setSubmitting(true);
      setMessage({ type: "", text: "" });

      // PAYLOAD YA KUTATUA MKANGANYIKO WA STRING KULE CONTROLLER
      const payload = {
        project_id: selectedProject.id,
        progress_percentage: parseInt(progress),
        update_description: description,
        challenges: challenges || null,
        budget_used: budgetUsed !== "" ? parseFloat(budgetUsed) : 0, 
        update_date: updateDate
      };

      const res = await api.post("/project-updates", payload);

      if (res.data.success) {
        setMessage({ type: "success", text: "Project update submitted successfully!" });
        setDescription("");
        setChallenges("");
        setBudgetUsed("");
        await fetchProjects();
        setSelectedProject(null);
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || "Failed to submit project update.";
      setMessage({ type: "error", text: errMsg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ padding: "1.5rem", maxWidth: "1200px", margin: "0 auto", fontFamily: "'Segoe UI', Roboto, sans-serif", backgroundColor: "#F4F7F4", minHeight: "100vh" }}>
      
      {/* HEADER SECTION */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", borderBottom: "2px solid #E2E8E2", paddingBottom: "1rem" }}>
        <div>
          <h1 style={{ fontSize: "1.8rem", color: "#0D1F0F", margin: 0, fontWeight: "700" }}>Update Project Progress</h1>
          <p style={{ color: "#556B55", margin: "0.2rem 0 0 0", fontSize: "0.9rem" }}>Enter progress details regarding project implementation and financial expenditure.</p>
        </div>
        <button 
          onClick={() => navigate(-1)} 
          style={{ backgroundColor: "#FFFFFF", color: "#1E3A1E", border: "1px solid #C2D1C2", padding: "0.5rem 1rem", borderRadius: "6px", cursor: "pointer", fontWeight: "650", display: "flex", alignItems: "center", gap: "0.5rem", boxShadow: "0 1px 3px rgba(0,0,0,0.05)", transition: "all 0.2s" }}
        >
          ← Go Back
        </button>
      </div>

      {/* ALERT MESSAGE */}
      {message.text && (
        <div style={{ padding: "1rem", borderRadius: "8px", marginBottom: "1.5rem", fontWeight: "500", fontSize: "0.95rem", backgroundColor: message.type === "success" ? "#E8F5E9" : "#FFEBEE", color: message.type === "success" ? "#2E7D32" : "#C62828", border: `1px solid ${message.type === "success" ? "#C8E6C9" : "#FFCDD2"}` }}>
          {message.text}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: "center", padding: "3rem", color: "#556B55", fontSize: "1.1rem", fontWeight: "500" }}>Loading your projects...</div>
      ) : projects.length === 0 ? (
        <div style={{ textAlign: "center", padding: "4rem 2rem", backgroundColor: "#FFFFFF", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.03)", border: "1px solid #E2E8E2" }}>
          <p style={{ fontSize: "1.2rem", color: "#2E3D2E", fontWeight: "600", margin: 0 }}>You do not have any ongoing projects assigned to you at the moment.</p>
          <p style={{ color: "#778B77", marginTop: "0.5rem", fontSize: "0.95rem" }}>All projects are either completed or have not been assigned yet.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: "1.5rem", alignItems: "start" }}>
          
          {/* LEFT COLUMN: FORM */}
          <form onSubmit={handleSubmit} style={{ backgroundColor: "#FFFFFF", padding: "2rem", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.03)", border: "1px solid #E2E8E2" }}>
            
            {/* SELECT PROJECT */}
            <div style={{ marginBottom: "1.5rem" }}>
              <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600", color: "#0D1F0F", fontSize: "0.95rem" }}>Select Project to Report On</label>
              <select 
                onChange={handleProjectSelect}
                value={selectedProject ? selectedProject.id : ""}
                required
                style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #C2D1C2", backgroundColor: "#FFFFFF", fontSize: "0.95rem", color: "#1A2E1A", outline: "none" }}
              >
                <option value="">-- Select project here --</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.project_name} ({p.ward} Ward)</option>
                ))}
              </select>
            </div>

            {selectedProject && (
              <>
                {/* PROGRESS PERCENTAGE */}
                <div style={{ marginBottom: "1.5rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                    <label style={{ fontWeight: "600", color: "#0D1F0F", fontSize: "0.95rem" }}>Current Progress Percentage</label>
                    <span style={{ fontWeight: "700", color: "#2D5A27", fontSize: "1rem", backgroundColor: "#E8F5E9", padding: "0.1rem 0.6rem", borderRadius: "4px" }}>{progress}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={progress}
                    onChange={(e) => setProgress(e.target.value)}
                    style={{ width: "100%", accentColor: "#2D5A27", cursor: "pointer", height: "6px", borderRadius: "3px" }}
                  />
                  <p style={{ fontSize: "0.82rem", color: "#667A66", margin: "0.4rem 0 0 0" }}>
                    Previous progress was: <strong>{selectedProject.progress}%</strong>. Drag to increase to the current percentage.
                  </p>
                </div>

                {/* BUDGET USED THIS UPDATE */}
                <div style={{ marginBottom: "1.5rem" }}>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600", color: "#0D1F0F", fontSize: "0.95rem" }}>Amount of Funds Spent in this Phase (TSh)</label>
                  <input 
                    type="number"
                    min="0"
                    placeholder="Enter the amount spent for this report (e.g., 500000)"
                    value={budgetUsed}
                    onChange={(e) => setBudgetUsed(e.target.value)}
                    style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: `1px solid ${remainingBudget < 0 ? "#C62828" : "#C2D1C2"}`, fontSize: "0.95rem", backgroundColor: "#FFFFFF", color: "#1A2E1A", boxSizing: "border-box" }}
                  />
                  {remainingBudget < 0 && (
                    <p style={{ fontSize: "0.85rem", color: "#C62828", margin: "0.4rem 0 0 0", fontWeight: "500" }}>
                      ⚠️ Error: This amount exceeds your available budget!
                    </p>
                  )}
                  <p style={{ fontSize: "0.82rem", color: "#667A66", margin: "0.4rem 0 0 0" }}>
                    If this update does not involve any payments or financial expenditures, enter <strong>0</strong> or leave it blank.
                  </p>
                </div>

                {/* UPDATE DATE */}
                <div style={{ marginBottom: "1.5rem" }}>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600", color: "#0D1F0F", fontSize: "0.95rem" }}>Report Date</label>
                  <input 
                    type="date"
                    value={updateDate}
                    onChange={(e) => setUpdateDate(e.target.value)}
                    required
                    style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #C2D1C2", fontSize: "0.95rem", backgroundColor: "#FFFFFF", color: "#1A2E1A", boxSizing: "border-box" }}
                  />
                </div>

                {/* DESCRIPTION */}
                <div style={{ marginBottom: "1.5rem" }}>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600", color: "#0D1F0F", fontSize: "0.95rem" }}>Description of Work Done</label>
                  <textarea 
                    rows="4"
                    placeholder="Write detailed information about the milestones reached and completed works..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                    style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #C2D1C2", fontSize: "0.95rem", backgroundColor: "#FFFFFF", color: "#1A2E1A", fontFamily: "inherit", resize: "vertical", boxSizing: "border-box" }}
                  ></textarea>
                </div>

                {/* CHALLENGES */}
                <div style={{ marginBottom: "2rem" }}>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600", color: "#0D1F0F", fontSize: "0.95rem" }}>Project Challenges Faced (If any)</label>
                  <textarea 
                    rows="3"
                    placeholder="Mention any technical challenges, weather conditions, or equipment delays..."
                    value={challenges}
                    onChange={(e) => setChallenges(e.target.value)}
                    style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #C2D1C2", fontSize: "0.95rem", backgroundColor: "#FFFFFF", color: "#1A2E1A", fontFamily: "inherit", resize: "vertical", boxSizing: "border-box" }}
                  ></textarea>
                </div>

                {/* SUBMIT BUTTON */}
                <button
                  type="submit"
                  disabled={submitting || remainingBudget < 0}
                  style={{ width: "100%", backgroundColor: remainingBudget < 0 ? "#A0A0A0" : "#2D5A27", color: "#FFFFFF", border: "none", padding: "0.9rem", borderRadius: "8px", fontSize: "1rem", fontWeight: "600", cursor: (submitting || remainingBudget < 0) ? "not-allowed" : "pointer", boxShadow: "0 2px 6px rgba(45,90,39,0.2)" }}
                >
                  {submitting ? "Submitting Report..." : remainingBudget < 0 ? "Fix Budget Over-allocation" : "Submit Progress Report"}
                </button>
              </>
            )}
          </form>

          {/* RIGHT COLUMN: PROJECT LIVE PREVIEW */}
          <div style={{ position: "sticky", top: "1.5rem" }}>
            {selectedProject ? (
              <div style={{ backgroundColor: "#FFFFFF", borderRadius: "12px", border: "1px solid #E2E8E2", boxShadow: "0 4px 12px rgba(0,0,0,0.03)", overflow: "hidden" }}>
                
                {/* PREVIEW HEADER */}
                <div style={{ backgroundColor: "#1E3A1E", padding: "1.2rem 1.5rem", color: "#FFFFFF" }}>
                  <span style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.05em", backgroundColor: "rgba(255,255,255,0.15)", padding: "0.2rem 0.5rem", borderRadius: "4px", fontWeight: "600" }}>
                    {selectedProject.project_type}
                  </span>
                  <h3 style={{ margin: "0.5rem 0 0 0", fontSize: "1.25rem", fontWeight: "600", lineHeight: "1.3" }}>
                    {selectedProject.project_name}
                  </h3>
                </div>

                {/* PREVIEW BODY */}
                <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1.2rem" }}>
                  
                  {/* SUMMARY INFO */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", backgroundColor: "#F9FBF9", padding: "1rem", borderRadius: "8px", border: "1px solid #EAF0EA" }}>
                    <div>
                      <strong style={{ color: "#0D1F0F", display: "block", fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.03em" }}>Ward:</strong>
                      <span style={{ fontSize: "0.9rem", color: "#3A4F3C" }}>{selectedProject.ward}</span>
                    </div>
                    <div>
                      <strong style={{ color: "#0D1F0F", display: "block", fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.03em" }}>Facility:</strong>
                      <span style={{ fontSize: "0.9rem", color: "#3A4F3C" }}>{selectedProject.facility?.facility_name || "N/A"}</span>
                    </div>
                    <div>
                      <strong style={{ color: "#0D1F0F", display: "block", fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.03em" }}>Start Date:</strong>
                      <span style={{ fontSize: "0.9rem", color: "#3A4F3C" }}>{formatDate(selectedProject.start_date)}</span>
                    </div>
                    <div>
                      <strong style={{ color: "#0D1F0F", display: "block", fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.03em" }}>End Date:</strong>
                      <span style={{ fontSize: "0.9rem", color: "#3A4F3C" }}>{formatDate(selectedProject.end_date)}</span>
                    </div>
                  </div>

                  {/* AMENDED FINANCIAL METRICS CARD (CLEAN UPDATE) */}
                  <div style={{ border: "1px solid #E2E8E2", borderRadius: "8px", overflow: "hidden" }}>
                    <div style={{ backgroundColor: "#F5F5F5", padding: "0.6rem 1rem", borderBottom: "1px solid #E2E8E2", fontWeight: "600", fontSize: "0.85rem", color: "#333" }}>
                      Financial Summary (Live Update)
                    </div>
                    <div style={{ padding: "1rem", display: "flex", flexDirection: "column", gap: "0.8rem" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem" }}>
                        <span style={{ color: "#555" }}>Total Allocated Budget:</span>
                        <span style={{ fontWeight: "600", color: "#000" }}>{fmt(allocated)}</span>
                      </div>
                      
                      {/* MBADILISHO YA JINA KULINGANA NA MAOMBI YAKO */}
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem", paddingBottom: "0.5rem", borderBottom: "1px dashed #E0E0E0" }}>
                        <span style={{ color: "#555" }}>New Amount Spent:</span>
                        <span style={{ fontWeight: "600", color: remainingBudget < 0 ? "#C62828" : "#388E3C" }}>
                          {fmt(currentInputAmount)}
                        </span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.95rem", fontWeight: "700" }}>
                        <span style={{ color: "#111" }}>Total Spent (Calculated):</span>
                        <span style={{ color: remainingBudget < 0 ? "#C62828" : "#000" }}>{fmt(totalSpentCalculated)}</span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.95rem", fontWeight: "700", paddingTop: "0.4rem", borderTop: "1px solid #E2E8E2" }}>
                        <span style={{ color: "#111" }}>Remaining Budget:</span>
                        <span style={{ color: remainingBudget < 0 ? "#C62828" : "#2E7D32" }}>
                          {remainingBudget < 0 ? `-${fmt(Math.abs(remainingBudget))}` : fmt(remainingBudget)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* AMENDED ENGLISH DESCRIPTION PREVIEW */}
                  <div>
                    <strong style={{ color: "#0D1F0F", display: "block", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.03em", marginBottom: "0.3rem" }}>About Project:</strong>
                    <p style={{ margin: 0, fontSize: "0.88rem", color: "#4A5A4A", lineHeight: "1.5" }}>
                      The project will be implemented at Sekei Health Center, due to a lack of standard, high-quality laboratories.
                    </p>
                  </div>

                </div>
              </div>
            ) : (
              <div style={{ border: "2px dashed #C2D1C2", borderRadius: "12px", padding: "3rem 1.5rem", textAlign: "center", color: "#778B77", backgroundColor: "#FFFFFF" }}>
                <p style={{ margin: 0, fontSize: "1rem", fontWeight: "500" }}>Select a project on the left to see its budget summary and description details here.</p>
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}