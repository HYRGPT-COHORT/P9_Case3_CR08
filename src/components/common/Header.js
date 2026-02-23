import React, { useState } from "react";

function Header({ onSearch }) {
  const [q, setQ] = useState("");

  const submit = (e) => {
    e.preventDefault();
    onSearch?.(q);
  };

  return (
    <header className="border-bottom bg-white">
      <div className="container-fluid py-2">
        <div className="d-flex align-items-center justify-content-between gap-3">
          {/* Search (left) */}
          <form onSubmit={submit} className="flex-grow-1" style={{ maxWidth: 520 }}>
            <input
              className="form-control"
              type="search"
              placeholder="Search issues, projects..."
              value={q}
              onChange={(e) => {
                const v = e.target.value;
                setQ(v);
                onSearch?.(v); 
              }}
            />
          </form>

          <div className="fw-semibold text-nowrap" style={{ letterSpacing: 0.2 }}>
            Issue Tracking System
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;