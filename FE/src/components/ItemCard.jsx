
import { SERVER_URL } from "../api";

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

export default function ItemCard({
  item,
  owner = false,
  onDelete,
}) {
  return (
    <article className="item-card">

      {item.imageUrl && (
        <img
          src={`${SERVER_URL}${item.imageUrl}`}
          alt={item.title}
          className="item-photo"
          loading="lazy"
        />
      )}

      <div className="card-top">
        <div className={`item-symbol ${item.type}`}>
          {icons[item.category] || "•"}
        </div>

        <span className={`type-pill ${item.type}`}>
          {item.type}
        </span>
      </div>

      <span className="card-category">
        {item.category} · {item.color}
      </span>

      <h3>{item.title}</h3>

      <p>{item.description}</p>

      <div className="card-meta">
        <span>⌖ {item.zone}</span>
        <span>◷ {item.date?.slice(0, 10)}</span>
      </div>

      <div className="card-foot">
        <span>
          Reported by {item.reporterName || "Student"}
        </span>
        <b>{item.status}</b>
      </div>

      {owner && (
        <div className="owner-actions">
          <button
            className="delete-report-btn"
            type="button"
            onClick={() => onDelete(item.id)}
          >
            Delete report
          </button>
        </div>
      )}

    </article>
  );
}
