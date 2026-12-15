
import { useState, useEffect, useCallback } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import SmartMatches from "../components/SmartMatches";
import ReportForm from "../components/ReportForm";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import Overview from "../components/Overview";
import BrowseReports from "../components/BrowseReports";
import MyReports from "../components/MyReports";

import {
  getItems,
  getMatches,
  getSession,
  clearSession,
  deleteItem,
} from "../api";

export default function Dashboard() {
  const navigate = useNavigate();

  const [session] = useState(getSession);
  const [view, setView] = useState("overview");
  const [items, setItems] = useState([]);
  const [pairs, setPairs] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    document.body.classList.add("app-body");

    return () => {
      document.body.classList.remove(
        "app-body",
        "menu-open"
      );
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle(
      "menu-open",
      menuOpen
    );
  }, [menuOpen]);

  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      setMessage("");
    }, 3500);

    return () => clearTimeout(timer);
  }, [message]);

  const refreshData = useCallback(async () => {
    try {
      const reports = await getItems();
      setItems(reports);

      try {
        const matches = await getMatches(reports);
        setPairs(matches);
      } catch (error) {
        setPairs([]);
        setMessage("Could not load smart matches.");
        console.error(error);
      }
    } catch (error) {
      console.error(error);
      setMessage("Could not load reports from server.");
    }
  }, []);

  useEffect(() => {
    if (session?.token) {
      refreshData();
    }
  }, [session, refreshData]);

  function switchView(nextView) {
    setView(nextView);
    setMenuOpen(false);
  }

  function logout() {
    clearSession();
    navigate("/login", { replace: true });
  }

  async function handleDelete(id) {
    const item = items.find((x) => x.id === id);

    if (
      !item ||
      !item.reportedBy ||
      String(item.reportedBy) !== String(session.userId)
    ) {
      setMessage("You can only delete your own reports.");
      return;
    }

    const confirmed = window.confirm(
      `Delete "${item.title}"?`
    );

    if (!confirmed) return;

    try {
      await deleteItem(id, session.token);

      setMessage("Report deleted successfully.");
      await refreshData();
    } catch (error) {
      setMessage("Error: " + error.message);
    }
  }

  if (!session?.token) {
    return <Navigate to="/login" replace />;
  }

  return (
    <>
      <Sidebar
        view={view}
        setView={switchView}
        logout={logout}
      />

      <main className="app-main">
        <Topbar
          view={view}
          session={session}
          toggleMenu={() =>
            setMenuOpen((previous) => !previous)
          }
        />

        {view === "overview" && (
          <Overview
            items={items}
            pairs={pairs}
            setView={switchView}
          />
        )}

        {view === "browse" && (
          <BrowseReports
            items={items}
            setView={switchView}
          />
        )}

        {view === "myreports" && (
          <MyReports
            items={items}
            session={session}
            setView={switchView}
            onDelete={handleDelete}
          />
        )}

        {view === "matches" && (
  <SmartMatches pairs={pairs} />
)}

{view === "report" && (
  <ReportForm
    session={session}
    refreshData={refreshData}
    setView={switchView}
    setMessage={setMessage}
  />
)}

      </main>

      <div
        id="toast"
        className={`toast ${message ? "show" : ""}`}
      >
        {message}
      </div>
    </>
  );
}
