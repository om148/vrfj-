import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiUsers, FiUser, FiMail, FiPhone, FiHash, FiFilter, FiCalendar, FiMinimize2, FiMaximize2, FiTag } from "react-icons/fi";
import { toast } from "react-toastify";
import "../styles/pages/user.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tableSize, setTableSize] = useState("normal"); // "normal" | "compact"

  // Filter State
  const [filters, setFilters] = useState({
    search: "",
    dateFrom: "",
    dateTo: ""
  });

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${API_URL}/api/users`);
        const allUsers = res.data || [];
        setUsers(allUsers.filter(u => (u.role || "").toLowerCase() !== "admin"));
      } catch (error) {
        console.error("Failed to fetch users:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  // Filter Handlers
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleClearFilters = () => {
    setFilters({
      search: "",
      dateFrom: "",
      dateTo: ""
    });
  };

  // Apply filters
  const filteredUsers = users.filter(user => {
    // Search filter (by name, email, or role)
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matches = (user.name && user.name.toLowerCase().includes(searchLower)) ||
                      (user.email && user.email.toLowerCase().includes(searchLower));
      if (!matches) return false;
    }

    // Date range filter
    if (filters.dateFrom || filters.dateTo) {
      const userDate = user.createdAt ? new Date(user.createdAt) : new Date();
      if (filters.dateFrom) {
        const filterDate = new Date(filters.dateFrom);
        if (userDate < filterDate) return false;
      }
      if (filters.dateTo) {
        const filterDate = new Date(filters.dateTo);
        filterDate.setHours(23, 59, 59, 999);
        if (userDate > filterDate) return false;
      }
    }

    return true;
  });

  return (
    <div className="users-container">
      <div className="users-header-flex">
        <h2 className="users-title"><FiUsers className="title-icon" /> Registered Users ({filteredUsers.length})</h2>
        <button
            className="btn-size-toggle"
            onClick={() => setTableSize(s => s === "normal" ? "compact" : "normal")}
            title={tableSize === "normal" ? "Switch to Compact" : "Switch to Normal"}
          >
            {tableSize === "normal" ? <FiMinimize2 /> : <FiMaximize2 />}
            {tableSize === "normal" ? "Compact" : "Normal"}
          </button>
      </div>

      {/* FILTER SECTION */}
      <div className="filter-section">
        <div className="filter-header">
          <h3><FiFilter /> User Filters</h3>
          <button onClick={handleClearFilters} className="filter-clear-btn">Clear All</button>
        </div>

        <div className="filter-grid">
          <div className="filter-group search">
            <label>Search Users</label>
            <input 
              type="text" 
              name="search"
              placeholder="Search by name or email..."
              value={filters.search}
              onChange={handleFilterChange}
              className="filter-input"
            />
          </div>

          <div className="filter-group">
            <label>From Date</label>
            <input 
              type="date" 
              name="dateFrom"
              value={filters.dateFrom}
              onChange={handleFilterChange}
              className="filter-input"
            />
          </div>

          <div className="filter-group">
            <label>To Date</label>
            <input 
              type="date" 
              name="dateTo"
              value={filters.dateTo}
              onChange={handleFilterChange}
              className="filter-input"
            />
          </div>

          <button onClick={() => toast.info(`Applied! Showing ${filteredUsers.length} users`)} className="filter-apply-btn">
            Apply
          </button>
        </div>
      </div>

      <table className={`users-table users-table--${tableSize}`}>
        <thead>
          <tr>
            <th><FiHash /> #</th>
            <th><FiUser /> Name</th>
            <th><FiMail /> Email</th>
            <th><FiPhone /> Phone</th>
            <th><FiCalendar /> Joined Date</th>
          </tr>
        </thead>

        <tbody>
          {loading ? (
            <tr><td colSpan="5" className="loading-cell">Loading users...</td></tr>
          ) : filteredUsers.length > 0 ? (
            filteredUsers.map((user, index) => (
              <tr key={user.uid || user.id}>
                <td>{index + 1}</td>
                <td>{user.name || "-"}</td>
                <td>{user.email || "-"}</td>
                <td>{user.phone || "-"}</td>
                <td>
                  {(() => {
                    const fmt = (d) =>
                      d instanceof Date && !isNaN(d)
                        ? d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
                        : null;

                    const ca = user.createdAt;
                    // Firestore Timestamp: { _seconds, _nanoseconds } or has toDate()
                    if (ca) {
                      if (typeof ca.toDate === "function") return fmt(ca.toDate());
                      if (ca._seconds) return fmt(new Date(ca._seconds * 1000));
                      const d = new Date(ca);
                      if (!isNaN(d)) return fmt(d);
                    }
                    if (user.metadata?.creationTime) {
                      const d = new Date(user.metadata.creationTime);
                      if (!isNaN(d)) return fmt(d);
                    }
                    return "-";
                  })()}
                </td>

              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5">No Users Match Your Filters</td>
            </tr>
          )}
        </tbody>
      </table>

    </div>
  );
}

export default Users;
