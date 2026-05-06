import React, { useState } from "react";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Diary from "./pages/Diary";
import "./theme.css";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [page, setPage] = useState("login");

  // 🔐 AUTH FLOW
  if (!token) {
    return page === "login" ? (
      <Login setToken={setToken} switchPage={setPage} />
    ) : (
      <Register switchPage={setPage} />
    );
  }

  // 🌲 MAIN APP
  return (
    <div className="app-container">
      <button
        className="btn"
        style={{ float: "right" }}
        onClick={() => {
          localStorage.removeItem("token");
          setToken(null);
        }}
      >
        Logout
      </button>

      <Diary token={token} />
    </div>
  );
}

export default App;