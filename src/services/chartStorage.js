import { WORDPRESS_REST_API, wordpressUrl } from "./wordpress";

function getToken() {
  let auth;
  try {
    auth = JSON.parse(sessionStorage.getItem("wp-auth") || "null");
  } catch {
    auth = null;
  }

  if (!auth?.token) {
    throw new Error("Sign in to save and manage your natal charts.");
  }
  return auth.token;
}

async function requestCharts(path = "", options = {}) {
  const token = getToken();
  const response = await fetch(
    wordpressUrl(`astro/v1/charts${path}`, {}, WORDPRESS_REST_API),
    {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    }
  );
  const body = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(body?.message || `Chart request failed (${response.status}).`);
  }
  return body;
}

export function listSavedCharts() {
  return requestCharts();
}

export function createSavedChart(name, data) {
  return requestCharts("", {
    method: "POST",
    body: JSON.stringify({ name, data }),
  });
}

export function updateSavedChart(id, name, data) {
  return requestCharts(`/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify({ name, data }),
  });
}

export function deleteSavedChart(id) {
  return requestCharts(`/${encodeURIComponent(id)}`, { method: "DELETE" });
}
