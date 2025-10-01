import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";

export default function Counter({ darkMode }) {
  const [count, setCount] = useState(0);
  const [step, setStep] = useState(1);
  const [history, setHistory] = useState([]);
  const [undoStack, setUndoStack] = useState([]);

  useEffect(() => {
    const savedHistory = localStorage.getItem("counterHistory");
    if (savedHistory) setHistory(JSON.parse(savedHistory));
  }, []);

  useEffect(() => {
    localStorage.setItem("counterHistory", JSON.stringify(history));
  }, [history]);

  function changeCount(amount) {
    setUndoStack(prev => [count, ...prev]);
    setCount(prev => {
      const newCount = prev + amount;
      setHistory(prevHist => [newCount, ...prevHist].slice(0, 5));
      return newCount;
    });
    toast.info(`Counter changed by ${amount}`);
  }

  function undo() {
    if (undoStack.length === 0) return toast.warn("Nothing to undo");
    const [last, ...rest] = undoStack;
    setCount(last);
    setUndoStack(rest);
    toast.success("Undo successful");
  }

  function reset() {
    setUndoStack(prev => [count, ...prev]);
    setCount(0);
    setHistory([]);
    toast.info("Counter reset");
  }

  return (
    <div>
      <h2>Counter</h2>
      <div
        style={{
          fontSize: "44px",
          textAlign: "center",
          padding: "16px",
          borderRadius: "12px",
          margin: "14px 0",
          background: darkMode
            ? "linear-gradient(90deg, #6a11cb, #2575fc)"
            : "linear-gradient(90deg, #43e97b, #38f9d7)",
          color: "#fff",
          fontWeight: "bold",
          boxShadow: "0 5px 16px rgba(0,0,0,0.15)",
        }}
      >
        <AnimatePresence mode="popLayout">
          <motion.span
            key={count}
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            {count}
          </motion.span>
        </AnimatePresence>
      </div>

      <div style={{ display: "flex", gap: "10px", justifyContent: "center", marginBottom: "12px" }}>
        {[1, 5, 10].map(num => (
          <button
            key={num}
            onClick={() => setStep(num)}
            style={{ background: step === num ? "#f39c12" : "#4facfe" }}
          >
            Step {num}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", gap: "12px", justifyContent: "center", marginTop: "12px" }}>
        <button onClick={undo} style={{ background: "#f39c12", color: "#fff" }}>Undo</button>
        <button onClick={() => changeCount(-step)}>-</button>
        <button onClick={() => changeCount(step)}>+</button>
        <button onClick={reset}>Reset</button>
      </div>

      <div style={{ textAlign: "center", marginTop: "12px" }}>
        <h4>Last 5 counts:</h4>
        <div>{history.join(", ")}</div>
      </div>
    </div>
  );
}
