
const menuItems = [
  { id: "overview", icon: "⌂", title: "Overview" },
  { id: "report", icon: "＋", title: "Report item" },
  { id: "browse", icon: "⌕", title: "Browse reports" },
  { id: "matches", icon: "✦", title: "Smart matches" },
  { id: "myreports", icon: "▤", title: "My reports" },
];

export default function Sidebar({ view, setView, logout }) {
  return (
    <aside className="sidebar">

      <a
        className="brand"
        href="#overview"
        onClick={(e) => {
          e.preventDefault();
          setView("overview");
        }}
      >
        <span className="brand-mark">F</span>
        <span>Findly</span>
      </a>

      <nav>
        {menuItems.map((item) => (
          <a
            key={item.id}
            className={`nav-item ${
              view === item.id ? "active" : ""
            }`}
            href={`#${item.id}`}
            onClick={(e) => {
              e.preventDefault();
              setView(item.id);
            }}
          >
            <span>{item.icon}</span> {item.title}
          </a>
        ))}
      </nav>

      <div className="sidebar-card">
        <div className="sidebar-spark">✦</div>

        <strong>Findly Match System</strong>

        <p>
          Matches reports using simple JavaScript
          conditions and scores.
        </p>
      </div>

      <button
        id="logoutBtn"
        className="logout-btn"
        onClick={logout}
      >
        <span>↪</span> Sign out
      </button>

    </aside>
  );
}
