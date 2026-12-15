
import { useState } from "react";
import ItemCard from "./ItemCard";

const categories = [
  "Electronics",
  "Bag",
  "ID / Cards",
  "Keys",
  "Books",
  "Clothing",
  "Accessories",
  "Bottle",
  "Other",
];

const zones = [
  "Main Gate",
  "Admin Block",
  "Academic Block",
  "Library",
  "Cafeteria",
  "Sports Complex",
  "Hostel A",
  "Hostel B",
  "Parking",
];

export default function BrowseReports({
  items = [],
  setView,
}) {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [category, setCategory] = useState("all");
  const [zone, setZone] = useState("all");

  const filteredItems = items.filter((item) => {
    const text = (
      item.title + " " + item.description
    ).toLowerCase();

    return (
      item.status === "open" &&
      (type === "all" || item.type === type) &&
      (category === "all" ||
        item.category === category) &&
      (zone === "all" || item.zone === zone) &&
      text.includes(search.toLowerCase())
    );
  });

  return (
    <section
      id="browseView"
      className="view active-view"
    >
      <div className="section-intro row-intro">
        <div>
          <span className="eyebrow">
            CAMPUS REPORTS
          </span>
          <h1>Browse all active reports.</h1>
        </div>

        <button
          className="primary-btn narrow"
          onClick={() => setView("report")}
        >
          + New report
        </button>
      </div>

      <div className="filter-bar panel">

        <input
          id="searchInput"
          type="search"
          placeholder="Search title or description..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          id="filterType"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="all">Lost &amp; found</option>
          <option value="lost">Lost only</option>
          <option value="found">Found only</option>
        </select>

        <select
          id="filterCategory"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="all">All categories</option>

          {categories.map((category) => (
            <option key={category}>
              {category}
            </option>
          ))}
        </select>

        <select
          id="filterZone"
          value={zone}
          onChange={(e) => setZone(e.target.value)}
        >
          <option value="all">All zones</option>

          {zones.map((zone) => (
            <option key={zone}>{zone}</option>
          ))}
        </select>

      </div>

      <div id="browseGrid" className="cards-grid">

        {filteredItems.length ? (
          filteredItems.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
            />
          ))
        ) : (
          <div className="empty-state">
            <div>✦</div>
            <strong>No matching reports</strong>
            <p>
              Try changing your filters or create
              a new report.
            </p>
          </div>
        )}

      </div>
    </section>
  );
}
