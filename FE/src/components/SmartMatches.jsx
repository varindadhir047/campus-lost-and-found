
import { useState } from "react";
import MatchModal from "./MatchModal";

export function confidenceLabel(score) {
  if (score >= 80) return "Excellent match";
  if (score >= 70) return "Strong match";
  if (score >= 55) return "Possible match";
  return "Weak match";
}

export default function SmartMatches({ pairs = [] }) {
  const [selectedMatch, setSelectedMatch] = useState(null);

  const meaningful = pairs
    .filter((pair) => pair.score >= 30)
    .slice(0, 12);

  return (
    <section
      id="matchesView"
      className="view active-view"
    >
      <div className="section-intro">
        <div>
          <span className="eyebrow">
            SMART MATCHING
          </span>

          <h1>Possible lost ↔ found matches.</h1>

          <p>
            Reports are compared using category,
            color, zone, date and description.
          </p>
        </div>
      </div>

      <div id="matchPairs" className="match-pairs">
        {meaningful.length ? (
          meaningful.map((p) => (
            <article
              className="match-card"
              key={`${p.lost.id}-${p.found.id}`}
            >
              <div
                className="match-score-ring"
                style={{
                  "--score": `${p.score * 3.6}deg`,
                }}
              >
                <div>
                  <b>{p.score}%</b>
                  <span>
                    {confidenceLabel(p.score)}
                  </span>
                </div>
              </div>

              <div className="pair-side">
                <span className="type-pill lost">
                  lost
                </span>

                <strong>{p.lost.title}</strong>

                <p>
                  {p.lost.zone} · {p.lost.date}
                </p>
              </div>

              <div className="pair-connector">
                <span>✦</span>
                <i></i>
                <small>weighted match</small>
              </div>

              <div className="pair-side">
                <span className="type-pill found">
                  found
                </span>

                <strong>{p.found.title}</strong>

                <p>
                  {p.found.zone} · {p.found.date}
                </p>
              </div>

              <button
                className="explain-btn"
                onClick={() => setSelectedMatch(p)}
              >
                Explain score →
              </button>
            </article>
          ))
        ) : (
          <div className="empty-state">
            <div>✦</div>
            <strong>No smart matches yet</strong>
            <p>
              Add both lost and found reports
              to demonstrate ranking.
            </p>
          </div>
        )}
      </div>

      {selectedMatch && (
        <MatchModal
          pair={selectedMatch}
          confidence={confidenceLabel(selectedMatch.score)}
          onClose={() => setSelectedMatch(null)}
        />
      )}
    </section>
  );
}
