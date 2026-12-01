export const WORDPRESS_REST_API =
  "https://front6.edukacija.online/backend/wp-json";
export const WORDPRESS_API = `${WORDPRESS_REST_API}/wp/v2`;

export function wordpressUrl(endpoint, params = {}, apiRoot = WORDPRESS_API) {
  const path = endpoint.replace(/^\/+/, "");
  const searchParams =
    params instanceof URLSearchParams ? params : new URLSearchParams();

  if (!(params instanceof URLSearchParams)) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.set(key, String(value));
      }
    });
  }

  const query = searchParams.toString();
  return `${apiRoot}/${path}${query ? `?${query}` : ""}`;
}

export function getWordPressTerms(resource) {
  return (resource?._embedded?.["wp:term"] || []).flat();
}

export function getWordPressTermsByTaxonomy(resource, taxonomy) {
  return getWordPressTerms(resource).filter(
    (term) => term.taxonomy === taxonomy
  );
}

export function getWordPressTerm(resource, taxonomy) {
  return getWordPressTerms(resource).find(
    (term) => term.taxonomy === taxonomy
  );
}
