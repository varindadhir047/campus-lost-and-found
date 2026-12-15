
import { useState } from "react";
import { createItem } from "../api";
import Camera from "./Camera";

const categories = [
  "Electronics", "Bag", "ID / Cards",
  "Keys", "Books", "Clothing",
  "Accessories", "Bottle", "Other",
];

const colors = [
  "Black", "White", "Blue", "Red",
  "Green", "Grey", "Brown", "Yellow",
  "Pink", "Silver", "Gold", "Multicolor",
];

const zones = [
  "Main Gate", "Admin Block", "Academic Block",
  "Library", "Cafeteria", "Sports Complex",
  "Hostel A", "Hostel B", "Parking",
];

export default function ReportForm({
  session,
  refreshData,
  setView,
  setMessage,
}) {
  const today = new Date().toLocaleDateString("en-CA");

  const [form, setForm] = useState({
    type: "lost",
    category: "",
    color: "",
    zone: "",
    date: today,
    title: "",
    description: "",
    contact: "Contact through registered email",
  });

  const [loading, setLoading] = useState(false);
  const [photo, setPhoto] = useState(null);

  function update(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  let quality = 20;

  if (form.category) quality += 20;
  if (form.color) quality += 10;
  if (form.zone) quality += 15;
  if (form.date) quality += 10;
  if (form.title.trim().length > 8) quality += 10;
  if (form.description.trim().length > 25) quality += 8;
  if (form.description.trim().length > 80) quality += 7;

  quality = Math.min(quality, 100);

  const qualityText =
    quality >= 85
      ? "Excellent detail — strong matching potential."
      : quality >= 65
      ? "Good report. Add one more unique clue."
      : "Start adding specific clues.";

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    try {
      const data = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        data.append(key, value);
      });

      if (photo) {
  data.append("photo", photo);
}

await createItem(data, session.token);
      await refreshData();

      setMessage("Report saved successfully!");
      setView("overview");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      id="reportView"
      className="view active-view"
    >
      <div className="section-intro">
        <div>
          <span className="eyebrow">NEW REPORT</span>

          <h1>
            Describe the item. We'll compare the clues.
          </h1>

          <p>
            Add clear item details to improve matching.
          </p>
        </div>
      </div>

      <div className="report-layout">
        <form
          id="itemForm"
          className="panel report-form"
          onSubmit={handleSubmit}
        >
          <div className="type-toggle">
            <button
              type="button"
              className={`type-btn ${
                form.type === "lost" ? "active" : ""
              }`}
              onClick={() => update("type", "lost")}
            >
              I lost an item
            </button>

            <button
              type="button"
              className={`type-btn ${
                form.type === "found" ? "active" : ""
              }`}
              onClick={() => update("type", "found")}
            >
              I found an item
            </button>
          </div>

          <div className="form-grid">
            <label>
              Category
              <select
                value={form.category}
                onChange={(e) =>
                  update("category", e.target.value)
                }
                required
              >
                <option value="">Choose category</option>
                {categories.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>

            <label>
              Primary color
              <select
                value={form.color}
                onChange={(e) =>
                  update("color", e.target.value)
                }
                required
              >
                <option value="">Choose color</option>
                {colors.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>

            <label>
              Campus zone
              <select
                value={form.zone}
                onChange={(e) =>
                  update("zone", e.target.value)
                }
                required
              >
                <option value="">Choose zone</option>
                {zones.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>

            <label>
              Date
              <input
                type="date"
                value={form.date}
                max={today}
                onChange={(e) =>
                  update("date", e.target.value)
                }
                required
              />
            </label>
          </div>

          <label>
            Short title
            <input
              type="text"
              maxLength={70}
              minLength={3}
              placeholder="e.g. Black HP laptop backpack"
              value={form.title}
              onChange={(e) =>
                update("title", e.target.value)
              }
              required
            />
          </label>

          <label>
            Description
            <textarea
              rows={5}
              maxLength={420}
              minLength={10}
              placeholder="Add brand, stickers, scratches, keychain or other details..."
              value={form.description}
              onChange={(e) =>
                update("description", e.target.value)
              }
              required
            />

            <span className="char-count">
              <b>{form.description.length}</b>/420
            </span>
          </label>

          <Camera photo={photo} setPhoto={setPhoto} />

          <label>
            Contact preference
            <select
              value={form.contact}
              onChange={(e) =>
                update("contact", e.target.value)
              }
            >
              <option>
                Contact through registered email
              </option>

              <option>
                Meet at campus security desk
              </option>

              <option>
                Contact through class representative
              </option>
            </select>
          </label>

          <button
            className="primary-btn"
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Publishing report..."
              : "Publish report & find matches"}
            <span>✦</span>
          </button>
        </form>

        <aside className="panel tips-panel">
          <span className="eyebrow">
            MATCH QUALITY
          </span>

          <h3>Make your report easier to match</h3>

          <div className="quality-score">
            <div
              id="qualityRing"
              className="quality-ring"
              style={{
                "--q": `${quality * 3.6}deg`,
              }}
            >
              <span>{quality}</span>
              <small>/100</small>
            </div>

            <p>{qualityText}</p>
          </div>

          <div className="tips-list">
            <p>
              <b>01</b>
              <span>
                <strong>Use the exact category</strong>
                <small>Important matching field</small>
              </span>
            </p>

            <p>
              <b>02</b>
              <span>
                <strong>Choose the closest zone</strong>
                <small>Helps compare locations</small>
              </span>
            </p>

            <p>
              <b>03</b>
              <span>
                <strong>
                  Add unique description words
                </strong>
                <small>
                  Brand, sticker, damage or contents
                </small>
              </span>
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
