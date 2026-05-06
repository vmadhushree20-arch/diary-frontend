import React, { useEffect, useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";

const API = "https://diary-backend-89ws.onrender.com";

export default function Diary({ token }) {
  const [entries, setEntries] = useState([]);
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(false);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const [date, setDate] = useState(new Date());

  const colors = [
    "#99cdd8",
    "#dae8e3",
    "#fde8d3",
    "#f3c3b2",
    "#cfd6c4"
  ];

  const quotes = [
    "Grow through what you go through.",
    "Every day is a fresh start.",
    "Small steps matter.",
    "Stay rooted and rise."
  ];

  const quote = quotes[new Date().getDate() % quotes.length];

  const fetchEntries = async () => {
    const res = await fetch(`${API}/get_entries`, {
      headers: { Authorization: token }
    });
    const data = await res.json();
    setEntries(data);
  };

  useEffect(() => {
    fetchEntries();
  }, []);

  const addEntry = async () => {
    await fetch(`${API}/add_entry`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: token
      },
      body: JSON.stringify({ title, content })
    });

    setShowForm(false);
    setTitle("");
    setContent("");
    fetchEntries();
  };

  const editEntry = async () => {
    await fetch(`${API}/edit_entry/${selected._id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: token
      },
      body: JSON.stringify({ title, content })
    });

    setEditing(false);
    fetchEntries();
  };

  const deleteEntry = async (id) => {
    await fetch(`${API}/delete_entry/${id}`, {
      method: "DELETE",
      headers: { Authorization: token }
    });

    setSelected(null);
    fetchEntries();
  };

  // ✅ filter by selected date
  const filteredEntries = entries.filter((e) => {
    if (!e.created_at) return false;
    return new Date(e.created_at).toDateString() === date.toDateString();
  });

  return (
    <div>

      <center><h1>Your Diary</h1></center>

      {/* ✅ TOP CARDS (FULL WIDTH 3 COL) */}
      <div className="top-cards">
        <div className="card">
          <h3>Today</h3>
          <p>{new Date().toDateString()}</p>
        </div>

        <div className="card">
          <h3>Entries</h3>
          <p>{entries.length}</p>
        </div>

        <div className="card">
          <h3>Quote</h3>
          <p>{quote}</p>
        </div>
      </div>

      {/* ADD BUTTON */}
      <button className="btn add-btn" onClick={() => setShowForm(true)}>
        Add Entry
      </button>

      {/* ADD FORM */}
      {showForm && (
        <div className="card">
          <input
            placeholder="Title"
            value={title}
            onChange={e => setTitle(e.target.value)}
          />

          <textarea
            placeholder="Content"
            value={content}
            onChange={e => setContent(e.target.value)}
          />

          <button className="btn" onClick={addEntry}>Save</button>
        </div>
      )}

      {/* ✅ MAIN SPLIT LAYOUT */}
      <div className="main-layout">

        {/* 📝 LEFT → ENTRIES */}
        <div className="entries-section">
          <h3 style={{ marginBottom: "10px" }}>
            Entries for: {date.toDateString()}
          </h3>

          <div className="entry-grid">
            {filteredEntries.map((e, i) => (
              <div
                key={e._id}
                className="card entry-card"
                style={{ background: colors[i % colors.length] }}
                onClick={() => {
                  setSelected(e);
                  setTitle(e.title);
                  setContent(e.content);
                  setEditing(false);
                }}
              >
                <h4>{e.title}</h4>
                <p style={{ fontSize: "12px" }}>{e.created_at}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 📆 RIGHT → CALENDAR */}
        <div className="calendar-section">
          <div className="card">
            <h3>Calendar</h3>

            <Calendar
              onChange={setDate}
              value={date}
              tileClassName={({ date: d, view }) => {
                if (view === "month") {
                  const hasEntry = entries.find(
                    (e) =>
                      new Date(e.created_at).toDateString() ===
                      d.toDateString()
                  );
                  return hasEntry ? "highlight" : null;
                }
              }}
            />
          </div>
        </div>

      </div>

      {/* DETAIL VIEW */}
      {selected && (
        <div className="card detail-box">

          <h2>{selected.title}</h2>

          {!editing ? (
            <>
              <p>{selected.content}</p>

              <p style={{ fontSize: "12px" }}>
                Created: {selected.created_at} <br />
                Updated: {selected.last_modified}
              </p>

              <div className="btn-group">
                <button
                  className="btn btn-warning"
                  onClick={() => setEditing(true)}
                >
                  Edit
                </button>

                <button
                  className="btn btn-danger"
                  onClick={() => deleteEntry(selected._id)}
                >
                  Delete
                </button>
              </div>
            </>
          ) : (
            <>
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
              />

              <textarea
                value={content}
                onChange={e => setContent(e.target.value)}
              />

              <button className="btn" onClick={editEntry}>
                Save Changes
              </button>
            </>
          )}

        </div>
      )}

    </div>
  );
}