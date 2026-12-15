
const API_URL = "http://localhost:5001/api";

export const SERVER_URL = "http://localhost:5001";

const ZONE_GROUPS = [
  ["Main Gate", "Admin Block", "Parking"],
  ["Academic Block", "Library", "Cafeteria"],
  ["Sports Complex", "Hostel A", "Hostel B"],
];

// Common API request function
async function request(endpoint, options = {}) {
  const response = await fetch(
    `${API_URL}${endpoint}`,
    options
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Something went wrong"
    );
  }

  return data;
}

// Normalize MongoDB report data
function normalizeItem(item) {
  return {
    ...item,
    id: item._id || item.id,
    date: item.date ? item.date.slice(0, 10) : "",
    createdAt: item.createdAt
      ? new Date(item.createdAt).getTime()
      : 0,
  };
}

// Fetch all reports
export async function getItems() {
  const items = await request("/items");

  return items.map(normalizeItem);
}

// Calculate date difference
function daysBetween(a, b) {
  const first = a.split("-");
  const second = b.split("-");

  const n1 =
    Number(first[0]) * 365 +
    Number(first[1]) * 30 +
    Number(first[2]);

  const n2 =
    Number(second[0]) * 365 +
    Number(second[1]) * 30 +
    Number(second[2]);

  return Math.abs(n1 - n2);
}

// Compare campus zones
function zoneGroupLevel(start, end) {
  if (start === end) return 0;

  for (const group of ZONE_GROUPS) {
    if (
      group.includes(start) &&
      group.includes(end)
    ) {
      return 1;
    }
  }

  return 2;
}

// Fetch smart matches from backend
export async function getMatches(items) {
  const lostItems = items.filter(
    (item) =>
      item.type === "lost" &&
      item.status === "open"
  );

  const results = await Promise.all(
    lostItems.map((item) =>
      request(`/items/${item.id}/matches`)
    )
  );

  return results
    .flatMap((matches, index) =>
      matches.map((match) => {
        const lost = lostItems[index];
        const found = normalizeItem(match.item);

        return {
          lost,
          found,
          score: match.score,
          signals: match.signals,
          zoneLevel: zoneGroupLevel(
            lost.zone,
            found.zone
          ),
          dayDifference: daysBetween(
            lost.date,
            found.date
          ),
        };
      })
    )
    .sort((a, b) => b.score - a.score);
}

// Create lost or found report
export async function createItem(formData, token) {
  return request("/items", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });
}

// Delete own report
export async function deleteItem(id, token) {
  return request(`/items/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

// Get logged-in user session
export function getSession() {
  try {
    return JSON.parse(
      localStorage.getItem("findly_session_v1") ||
      sessionStorage.getItem("findly_session_v1") ||
      "null"
    );
  } catch {
    return null;
  }
}

// Clear login session
export function clearSession() {
  localStorage.removeItem("findly_session_v1");
  sessionStorage.removeItem("findly_session_v1");
}
