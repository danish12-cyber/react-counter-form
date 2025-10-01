import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { toast } from "react-toastify";

export default function SimpleForm({ darkMode }) {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submissions, setSubmissions] = useState([]);
  const [errors, setErrors] = useState({});
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");

  useEffect(() => {
    const saved = localStorage.getItem("submissions");
    if (saved) setSubmissions(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("submissions", JSON.stringify(submissions));
  }, [submissions]);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: !value ? `${name} is required` : "" }));
  };

  const handleSubmit = e => {
    e.preventDefault();
    const errs = {};
    Object.keys(form).forEach(key => {
      if (!form[key]) errs[key] = `${key} is required`;
      else if (key === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
        errs.email = "Invalid email";
    });

    setErrors(errs);

    if (Object.keys(errs).length === 0) {
      const newSubmission = { ...form, submittedAt: new Date().toISOString() };
      setSubmissions(prev => [newSubmission, ...prev]); // append to existing submissions
      setForm({ name: "", email: "", message: "" });
      toast.success("Form submitted!");
    }
  };

  const filteredSubmissions = useMemo(() => {
    let list = submissions.filter(
      s => s.name.toLowerCase().includes(search.toLowerCase()) ||
           s.email.toLowerCase().includes(search.toLowerCase())
    );
    if (sortOrder === "newest") list.sort((a,b)=> new Date(b.submittedAt)-new Date(a.submittedAt));
    else list.sort((a,b)=> new Date(a.submittedAt)-new Date(b.submittedAt));
    return list;
  }, [search, sortOrder, submissions]);

  const exportCSV = () => {
    if(submissions.length===0) return toast.warn("No submissions to export");
    const csv = [
      ["Name","Email","Message","Submitted At"],
      ...submissions.map(s=>[s.name,s.email,s.message,new Date(s.submittedAt).toLocaleString()])
    ].map(e=>e.join(",")).join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "submissions.csv";
    link.click();
    toast.success("CSV exported successfully");
  };

  return (
    <div>
      <h2>Contact Form</h2>

      <div style={{ display:"flex", gap:"12px", flexWrap:"wrap", marginBottom:"10px" }}>
        <input type="text" placeholder="Search by name/email" value={search} onChange={e=>setSearch(e.target.value)} style={{ padding:"8px", borderRadius:"8px", border:"1px solid #ccc", flex:"1 1 200px", background: darkMode ? "#3a3a50" : "#fff", color: darkMode ? "#fff" : "#111" }} />
        <select value={sortOrder} onChange={e=>setSortOrder(e.target.value)} style={{ padding:"8px", borderRadius:"8px", border:"1px solid #ccc", background: darkMode ? "#3a3a50" : "#fff", color: darkMode ? "#fff" : "#111" }}>
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
        <button onClick={exportCSV} style={{ background:"#4facfe", color:"#fff" }}>Export CSV</button>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: "14px" }}>
        {["name","email","message"].map(field => (
          <div key={field}>
            {field!=="message" ? (
              <input
                name={field}
                value={form[field]}
                onChange={handleChange}
                placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
                style={{ padding:"12px", borderRadius:"10px", border:"1px solid #ccc", background: darkMode ? "#3a3a50" : "#fff", color: darkMode ? "#fff" : "#111" }}
              />
            ) : (
              <textarea
                name={field}
                value={form[field]}
                onChange={handleChange}
                placeholder="Message"
                rows="4"
                style={{ padding:"12px", borderRadius:"10px", border:"1px solid #ccc", background: darkMode ? "#3a3a50" : "#fff", color: darkMode ? "#fff" : "#111" }}
              />
            )}
            {errors[field] && <motion.div style={{ color:"crimson", fontSize:"12px" }} initial={{opacity:0}} animate={{opacity:1}}>{errors[field]}</motion.div>}
          </div>
        ))}

        <div style={{ display:"flex", gap:"10px", flexWrap:"wrap" }}>
          <button type="submit" style={{ background:"#4facfe", color:"#fff" }}>Send</button>
          <button type="button" onClick={()=>setForm({ name:"", email:"", message:"" })} style={{ background:"#f39c12", color:"#fff" }}>Clear</button>
          <button type="button" onClick={()=>{ setSubmissions([]); localStorage.removeItem("submissions"); toast.info("Submissions cleared"); }} style={{ background:"#e74c3c", color:"#fff" }}>Clear Submissions</button>
        </div>
      </form>

      <div style={{ marginTop:"20px" }}>
        <h3>Submissions ({filteredSubmissions.length})</h3>
        <ul style={{ listStyle:"none", padding:0 }}>
          {filteredSubmissions.map((s,i)=>(
            <motion.li key={i} style={{ border:"1px solid #eee", padding:"12px", borderRadius:"10px", marginBottom:"10px", background: darkMode ? "#2c2a3f" : "#f9f9f9" }} initial={{opacity:0,x:-40}} animate={{opacity:1,x:0}} transition={{ duration:0.4, delay:i*0.1 }}>
              <div><strong>{s.name}</strong> ({new Date(s.submittedAt).toLocaleString()})</div>
              <div>{s.email}</div>
              <div>{s.message}</div>
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  );
}
