import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Counter from "./Counter";
import SimpleForm from "./SimpleForm";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function App() {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const savedMode = localStorage.getItem("darkMode");
    setDarkMode(savedMode ? JSON.parse(savedMode) : false);
  }, []);

  useEffect(() => {
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
  }, [darkMode]);

  return (
    <motion.div
      style={{
        padding:"32px",
        maxWidth:"1000px",
        margin:"0 auto",
        minHeight:"100vh",
        background: darkMode ? "#1f1c2c" : "#f0f4f8",
        color: darkMode ? "#fff" : "#111",
      }}
    >
      <h1 style={{ textAlign:"center", marginBottom:"32px" }}>React Demo: Counter & Form</h1>

      <div style={{ textAlign:"center", marginBottom:"20px" }}>
        <button onClick={()=>setDarkMode(!darkMode)} style={{ padding:"8px 16px", borderRadius:"8px", border:"none", background: darkMode?"#f39c12":"#4facfe", color:"#fff" }}>
          {darkMode ? "Switch to Light Mode":"Switch to Dark Mode"}
        </button>
      </div>

      <div style={{ display:"flex", flexWrap:"wrap", gap:"24px", justifyContent:"center" }}>
        <div style={{ flex:"1 1 360px" }}>
          <Counter darkMode={darkMode} />
        </div>
        <div style={{ flex:"1 1 360px" }}>
          <SimpleForm darkMode={darkMode} />
        </div>
      </div>

      <ToastContainer theme={darkMode?"dark":"light"} />
    </motion.div>
  );
}
