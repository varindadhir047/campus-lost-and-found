
export default function MatchModal({
  pair,
  confidence,
  onClose,
}) {
  const p = pair;

  const signals = [
    {
      label: "Category",
      value: p.signals.category,
      weight: 30,
    },
    {
      label: "Color",
      value: p.signals.color,
      weight: 20,
    },
    {
      label: "Zone proximity",
      value: p.signals.zone,
      weight: 20,
    },
    {
      label: "Date window",
      value: p.signals.date,
      weight: 15,
    },
    {
      label: "Description similarity",
      value: p.signals.description,
      weight: 15,
    },
  ];

  let zoneText = "in different campus groups";

  if (p.zoneLevel === 0) {
    zoneText = "the same";
  } else if (p.zoneLevel === 1) {
    zoneText = "in the same campus group";
  }

  return (
    <div
      id="matchModal"
      className="modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="modal-card match-modal-card">
        <button
          id="closeMatchModal"
          className="modal-close"
          onClick={onClose}
        >
          ×
        </button>

        <span className="eyebrow">
          MATCH EXPLANATION
        </span>

        <h3 id="modalMatchTitle">
          {p.score}% match — {confidence}
        </h3>

        <div id="modalMatchBody">
          <div className="compare-box">
            <div>
              <span>LOST</span>
              <strong>{p.lost.title}</strong>
              <small>
                {p.lost.zone} · {p.lost.date}
              </small>
            </div>

            <div className="compare-arrow">↔</div>

            <div>
              <span>FOUND</span>
              <strong>{p.found.title}</strong>
              <small>
                {p.found.zone} · {p.found.date}
              </small>
            </div>
          </div>

          <div className="signals">
            {signals.map((signal) => (
              <div
                className="signal-row"
                key={signal.label}
              >
                <span>
                  {signal.label}
                  <small>
                    {signal.weight}% weight
                  </small>
                </span>

                <div className="signal-track">
                  <i
                    style={{
                      width: `${signal.value}%`,
                    }}
                  ></i>
                </div>

                <b>{signal.value}%</b>
              </div>
            ))}
          </div>

          <div className="explanation-note">
            Zones are <b>{zoneText}</b> and report
            dates differ by{" "}
            <b>{Math.round(p.dayDifference)} day(s)</b>.
            The description score compares common
            words using loops and arrays.
          </div>
        </div>
      </div>
    </div>
  );
}
