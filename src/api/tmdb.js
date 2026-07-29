const API_BASE = "https://api.themoviedb.org/3";
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const IMAGE_BASE = "https://image.tmdb.org/t/p";

async function fetchJson(endpoint, params = {}) {
  if (!API_KEY || API_KEY === "your_tmdb_api_key_here") {
    throw new Error(
      "TMDB API key is missing. Create a .env file in the project root with VITE_TMDB_API_KEY=your_key"
    );
  }

  const url = new URL(`${API_BASE}${endpoint}`);
  url.searchParams.set("api_key", API_KEY);
  url.searchParams.set("language", "en-US");
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null) url.searchParams.set(key, val);
  });

  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new Error(`TMDB API error: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

export function getImageUrl(path, size = "w500") {
  if (!path) return null;
  return `${IMAGE_BASE}/${size}${path}`;
}

export function getPopularMovies(page = 1) {
  return fetchJson("/movie/popular", { page });
}

export function searchMovies(query, page = 1) {
  return fetchJson("/search/movie", { query, page });
}

export function getMovieDetails(movieId) {
  return fetchJson(`/movie/${movieId}`);
}

export function getMovieCredits(movieId) {
  return fetchJson(`/movie/${movieId}/credits`);
}

export function getSimilarMovies(movieId) {
  return fetchJson(`/movie/${movieId}/similar`);
}

export function getNowPlayingMovies(page = 1) {
  return fetchJson("/movie/now_playing", { page });
}

export function getGenres() {
  return fetchJson("/genre/movie/list");
}
