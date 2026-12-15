
import ItemCard from "./ItemCard";

export default function MyReports({
  items = [],
  session,
  setView,
  onDelete,
}) {
  const myItems = items.filter(
    (item) =>
      item.reportedBy &&
      String(item.reportedBy) === String(session.userId)
  );

  return (
    <section
      id="myreportsView"
      className="view active-view"
    >
      <div className="section-intro row-intro">
        <div>
          <span className="eyebrow">
            YOUR ACTIVITY
          </span>

          <h1>My reports</h1>
        </div>

        <button
          className="primary-btn narrow"
          onClick={() => setView("report")}
        >
          + Add report
        </button>
      </div>

      <div id="myReportsGrid" className="cards-grid">
        {myItems.length ? (
          myItems.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              owner={true}
              onDelete={onDelete}
            />
          ))
        ) : (
          <div className="empty-state">
            <div>✦</div>

            <strong>You have not posted yet</strong>

            <p>
              Create your first lost or found report.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
