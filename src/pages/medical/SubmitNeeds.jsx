import React, { useState } from 'react';
// import { useNavigate } from "react-router-dom";


const SubmitNeed = () => {
  return (
    <div style={{ padding: "20px", maxWidth: "600px", fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ backgroundColor: "#fff", padding: "25px", borderRadius: "12px", boxShadow: "0 4px 10px rgba(0,0,0,0.05)" }}>
        <h3 style={{ marginBottom: "20px", color: "#2D3748" }}>Submit New Facility Need</h3>
        <form style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          <label style={{ fontWeight: 600, fontSize: "14px" }}>Type of Need</label>
          <select style={{ padding: "10px", borderRadius: "6px", border: "1px solid #CBD5E0" }}>
            <option>Medical Equipment</option>
            <option>Infrastructure Repair</option>
            <option>Medicine Supply</option>
          </select>

          <label style={{ fontWeight: 600, fontSize: "14px" }}>Description</label>
          <textarea placeholder="Explain what is needed..." style={{ padding: "10px", borderRadius: "6px", border: "1px solid #CBD5E0", minHeight: "100px" }}></textarea>

          <button type="submit" style={{ backgroundColor: "#2F855A", color: "#fff", padding: "12px", borderRadius: "6px", border: "none", cursor: "pointer", fontWeight: 700 }}>
            Send Request
          </button>
        </form>
      </div>
    </div>
  );
};

export default SubmitNeed;