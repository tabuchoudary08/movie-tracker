import { useState, useEffect, useCallback } from "react";
import { getMovieDetails, getMovieCredits, getSimilarMovies, getImageUrl } from "../api/tmdb";
import "./MovieDetail.css";

export default function MovieDetail({ movieId, onClose, isInWatchlist, onWatchlistToggle, onSelectMovie }) {
  const [movie, setMovie] = useState(null);
  const [credits, setCredits] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [details, creditsData, similarData] = await Promise.all([
        getMovieDetails(movieId),
        getMovieCredits(movieId),
        getSimilarMovies(movieId),
      ]);
      setMovie(details);
      setCredits(creditsData);
      setSimilar(similarData.results?.slice(0, 6) || []);
    } catch (err) {
      console.error("Failed to load movie details:", err);
    } finally {
      setLoading(false);
    }
  }, [movieId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  if (!movie) {
    return (
      <div className="detail-overlay" onClick={onClose}>
        <div className="detail-modal" onClick={(e) => e.stopPropagation()}>
          {loading ? (
            <div className="detail-loading">
              <div className="spinner" />
              <p>Loading movie details...</p>
            </div>
          ) : (
            <div className="detail-error">
              <p>Could not load movie details.</p>
              <button onClick={onClose}>Close</button>
            </div>
          )}
        </div>
      </div>
    );
  }

  const director = credits?.crew?.find((p) => p.job === "Director");
  const cast = credits?.cast?.slice(0, 8) || [];
  const rating = movie.vote_average?.toFixed(1);
  const year = movie.release_date?.split("-")[0] || "";
  const runtime = movie.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m` : "";
  const genres = movie.genres || [];

  return (
    <div className="detail-overlay" onClick={onClose}>
      <div className="detail-modal" onClick={(e) => e.stopPropagation()}>
        <button className="detail-close" onClick={onClose} aria-label="Close">
          ✕
        </button>

        {/* Hero Section */}
        <div
          className="detail-hero"
          style={{
            backgroundImage: movie.backdrop_path
              ? `url(${getImageUrl(movie.backdrop_path, "original")})`
              : undefined,
          }}
        >
          <div className="detail-hero__overlay" />
          <div className="detail-hero__content">
            <div className="detail-hero__poster">
              {getImageUrl(movie.poster_path) ? (
                <img src={getImageUrl(movie.poster_path)} alt={movie.title} />
              ) : (
                <div className="detail-hero__placeholder">🎬</div>
              )}
            </div>
            <div className="detail-hero__info">
              <h2 className="detail-hero__title">{movie.title}</h2>
              <div className="detail-hero__subtitle">
                {movie.tagline && <p className="detail-hero__tagline">"{movie.tagline}"</p>}
                <div className="detail-hero__meta">
                  {year && <span>{year}</span>}
                  {runtime && <span>{runtime}</span>}
                  {rating && (
                    <span className="detail-hero__rating">★ {rating}/10</span>
                  )}
                </div>
                <div className="detail-hero__genres">
                  {genres.map((g) => (
                    <span key={g.id} className="detail-hero__genre-tag">{g.name}</span>
                  ))}
                </div>
              </div>
              <button
                className={`detail-hero__watchlist-btn ${isInWatchlist ? "in-watchlist" : ""}`}
                onClick={() => onWatchlistToggle(movie)}
              >
                {isInWatchlist ? "★ In Watchlist" : "☆ Add to Watchlist"}
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="detail-tabs">
          <button
            className={`detail-tab ${activeTab === "overview" ? "active" : ""}`}
            onClick={() => setActiveTab("overview")}
          >
            Overview
          </button>
          <button
            className={`detail-tab ${activeTab === "cast" ? "active" : ""}`}
            onClick={() => setActiveTab("cast")}
          >
            Cast
          </button>
          {similar.length > 0 && (
            <button
              className={`detail-tab ${activeTab === "similar" ? "active" : ""}`}
              onClick={() => setActiveTab("similar")}
            >
              Similar
            </button>
          )}
        </div>

        {/* Tab Content */}
        <div className="detail-body">
          {activeTab === "overview" && (
            <div className="detail-overview">
              <p className="detail-overview__text">{movie.overview || "No overview available."}</p>
              {director && (
                <div className="detail-overview__director">
                  <strong>Director:</strong> {director.name}
                </div>
              )}
              <div className="detail-overview__stats">
                <div className="detail-stat">
                  <span className="detail-stat__label">Budget</span>
                  <span className="detail-stat__value">
                    {movie.budget ? `$${(movie.budget / 1_000_000).toFixed(0)}M` : "N/A"}
                  </span>
                </div>
                <div className="detail-stat">
                  <span className="detail-stat__label">Revenue</span>
                  <span className="detail-stat__value">
                    {movie.revenue ? `$${(movie.revenue / 1_000_000).toFixed(0)}M` : "N/A"}
                  </span>
                </div>
                <div className="detail-stat">
                  <span className="detail-stat__label">Status</span>
                  <span className="detail-stat__value">{movie.status}</span>
                </div>
                {movie.homepage && (
                  <div className="detail-stat detail-stat--full">
                    <span className="detail-stat__label">Website</span>
                    <a
                      href={movie.homepage}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="detail-stat__link"
                    >
                      Visit official site ↗
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "cast" && (
            <div className="detail-cast">
              {cast.length > 0 ? (
                <div className="detail-cast__grid">
                  {cast.map((person) => (
                    <div key={person.id} className="detail-cast__card">
                      <div className="detail-cast__photo">
                        {getImageUrl(person.profile_path, "w185") ? (
                          <img src={getImageUrl(person.profile_path, "w185")} alt={person.name} />
                        ) : (
                          <div className="detail-cast__placeholder">🎭</div>
                        )}
                      </div>
                      <p className="detail-cast__name">{person.name}</p>
                      <p className="detail-cast__character">{person.character}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="detail-empty">No cast information available.</p>
              )}
            </div>
          )}

          {activeTab === "similar" && similar.length > 0 && (
            <div className="detail-similar">
              <div className="detail-similar__grid">
                {similar.map((s) => (
                  <div
                    key={s.id}
                    className="detail-similar__card"
                    onClick={() => onSelectMovie?.(s)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === "Enter" && onSelectMovie?.(s)}
                    title={`View ${s.title}`}
                  >
                    {getImageUrl(s.poster_path, "w185") ? (
                      <img src={getImageUrl(s.poster_path, "w185")} alt={s.title} />
                    ) : (
                      <div className="detail-similar__placeholder">🎬</div>
                    )}
                    <p className="detail-similar__title">{s.title}</p>
                    <p className="detail-similar__rating">★ {s.vote_average?.toFixed(1)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
