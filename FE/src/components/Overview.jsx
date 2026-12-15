
const weights = [
  { label: "Category", value: 30 },
  { label: "Color", value: 20 },
  { label: "Zone", value: 20 },
  { label: "Date", value: 15 },
  { label: "Description", value: 15 },
];

const icons = {
  Electronics: "⌁",
  Bag: "▣",
  "ID / Cards": "▤",
  Keys: "⚿",
  Books: "▥",
  Clothing: "◇",
  Accessories: "◈",
  Bottle: "♙",
  Other: "•",
};

export default function Overview({
  items = [],
  pairs = [],
  setView,
}) {
  const openItems = items.filter(
    (item) => item.status === "open"
  );

  const lost = openItems.filter(
    (item) => item.type === "lost"
  ).length;

  const found = openItems.filter(
    (item) => item.type === "found"
  ).length;

  const high = pairs.filter(
    (pair) => pair.score >= 70
  ).length;

  const potential = openItems.length
    ? Math.min(
        99,
        Math.round(
          (high * 2 / openItems.length) * 100
        )
      )
    : 0;

  const recentItems = [...openItems]
    .sort(
      (a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
    )
    .slice(0, 5);

  return (
    <section
      id="overviewView"
      className="view active-view"
    >
      <div className="hero-panel">
        <div>
          <span className="eyebrow light">
            SMARTER THAN A NOTICE BOARD
          </span>

          <h1>
            Turn lost-item reports into{" "}
            <span>ranked leads.</span>
          </h1>

          <p>
            Findly compares category, color, campus
            zone, date and description to find
            possible matches.
          </p>

          <div className="hero-actions">
            <button
              className="light-btn"
              onClick={() => setView("report")}
            >
              Report an item
            </button>

            <button
              className="ghost-light-btn"
              onClick={() => setView("matches")}
            >
              View smart matches
            </button>
          </div>
        </div>

        <div className="match-orbit">
          <div className="orbit-core">
            <b id="heroMatchCount">
              {openItems.length}
            </b>
            <span>reports</span>
          </div>

          <div className="orbit-dot dot-a">⌖</div>
          <div className="orbit-dot dot-b">✦</div>
          <div className="orbit-dot dot-c">◈</div>
        </div>
      </div>

      <div className="stats-grid">

        <article className="stat-card">
          <div className="stat-icon lost">?</div>
          <div>
            <span>Open lost reports</span>
            <strong id="statLost">{lost}</strong>
          </div>
          <small>Need a match</small>
        </article>

        <article className="stat-card">
          <div className="stat-icon found">✓</div>
          <div>
            <span>Open found reports</span>
            <strong id="statFound">{found}</strong>
          </div>
          <small>Waiting for owner</small>
        </article>

        <article className="stat-card">
          <div className="stat-icon match">✦</div>
          <div>
            <span>Strong matches</span>
            <strong id="statMatches">{high}</strong>
          </div>
          <small>Score ≥ 70%</small>
        </article>

        <article className="stat-card">
          <div className="stat-icon recovery">↗</div>
          <div>
            <span>Recovery potential</span>
            <strong id="statRecovery">
              {potential}%
            </strong>
          </div>
          <small>Based on current reports</small>
        </article>

      </div>

      <div className="content-grid">

        <section className="panel">
          <div className="panel-head">
            <div>
              <span className="eyebrow">
                RECENT ACTIVITY
              </span>
              <h3>Latest campus reports</h3>
            </div>

            <button
              className="text-btn"
              onClick={() => setView("browse")}
            >
              See all →
            </button>
          </div>

          <div id="recentList" className="report-list">
            {recentItems.length ? (
              recentItems.map((item) => (
                <article
                  className="report-row"
                  key={item.id || item._id}
                >
                  <div
                    className={`report-thumb ${item.type}`}
                  >
                    {icons[item.category] || "•"}
                  </div>

                  <div className="report-main">
                    <div className="report-title-line">
                      <strong>{item.title}</strong>

                      <span
                        className={`type-pill ${item.type}`}
                      >
                        {item.type}
                      </span>
                    </div>

                    <p>
                      {item.category} · {item.color} ·{" "}
                      {item.zone}
                    </p>
                  </div>

                  <time>
                    {item.date?.slice(0, 10)}
                  </time>
                </article>
              ))
            ) : (
              <div className="empty-state">
                <div>✦</div>
                <strong>No reports yet</strong>
                <p>Add a lost or found report.</p>
              </div>
            )}
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <div>
              <span className="eyebrow">
                MATCH SYSTEM
              </span>
              <h3>How scoring works</h3>
            </div>

            <span className="live-pill">
              <i></i> Live
            </span>
          </div>

          <div className="weight-list">
            {weights.map((weight) => (
              <div key={weight.label}>
                <span>{weight.label}</span>

                <div className="weight-track">
                  <i
                    style={{
                      width: `${weight.value}%`,
                    }}
                  ></i>
                </div>

                <b>{weight.value}%</b>
              </div>
            ))}
          </div>

          <div className="formula-box">
            Final score = signal score × weight
          </div>
        </section>

      </div>
    </section>
  );
}
