export async function findBirthLocations(query, signal) {
  const search = query.trim();
  if (search.length < 2) {
    throw new Error("Enter at least two characters for the birth location.");
  }

  const params = new URLSearchParams({
    q: search,
    format: "jsonv2",
    limit: "5",
  });
  const response = await fetch(
    `https://nominatim.openstreetmap.org/search?${params.toString()}`,
    { signal }
  );
  if (!response.ok) {
    throw new Error(`Location search failed (${response.status}).`);
  }

  const results = await response.json();
  return results.map((result) => ({
    label: result.display_name,
    latitude: Number(result.lat),
    longitude: Number(result.lon),
  }));
}
