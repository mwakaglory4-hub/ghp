import React, { useState } from 'react';
import { useNavigate } from "react-router-dom";
const UpdateProgress = () => {
  return (
    <div style={{ padding: "2rem", maxWidth: "800px", fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ backgroundColor: "#fff", padding: "2rem", borderRadius: "15px", boxShadow: "0 10px 15px rgba(0,0,0,0.05)" }}>
        <h2 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "1.5rem", color: "#2D3748" }}>Submit Progress Update</h2>
        
        <form style={{ display: "flex", flexDirection: "column", gap: "1.2rem" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.5rem" }}>Select Project</label>
            <select style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #D1D5DB" }}>
              <option>Construction of Kaloleni Dispensary</option>
            </select>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.5rem" }}>Work Done Description</label>
            <textarea placeholder="Elezea kazi iliyofanyika..." style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #D1D5DB", minHeight: "100px" }}></textarea>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.5rem" }}>Progress (%)</label>
              <input type="number" max="100" style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #D1D5DB" }} />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.5rem" }}>Budget Used (TSh)</label>
              <input type="number" style={{ width: "100%", padding: "0.75rem", borderRadius: "8px", border: "1px solid #D1D5DB" }} />
            </div>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.5rem" }}>Upload Photo</label>
            <input type="file" style={{ fontSize: "0.8rem" }} />
          </div>

          <button style={{ backgroundColor: "#3182CE", color: "#fff", padding: "0.8rem", borderRadius: "8px", fontWeight: 600, border: "none", cursor: "pointer", marginTop: "1rem" }}>
            Submit Update
          </button>
        </form>
      </div>
    </div>
  );
};

export default UpdateProgress;