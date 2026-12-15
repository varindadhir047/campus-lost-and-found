
const titles = {
  overview: "Overview",
  report: "Report an item",
  browse: "Browse reports",
  matches: "Smart matches",
  myreports: "My reports",
};

export default function Topbar({
  view,
  session,
  toggleMenu,
}) {
  return (
    <header className="topbar">
      <button
        id="mobileMenuBtn"
        className="mobile-menu"
        onClick={toggleMenu}
      >
        ☰
      </button>

      <div>
        <p className="top-kicker">
          CAMPUS LOST &amp; FOUND
        </p>

        <h2 id="pageTitle">
          {titles[view] || "Findly"}
        </h2>
      </div>

      <div className="top-actions">
        <div className="user-chip">
          <div className="avatar" id="userAvatar">
            {(session.name || "Student")
              .charAt(0)
              .toUpperCase()}
          </div>

          <div>
            <strong id="userName">
              {session.name || "Student"}
            </strong>

            <span id="userEmail">
              {session.email}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
