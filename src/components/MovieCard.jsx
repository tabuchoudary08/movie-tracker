import { getImageUrl } from "../api/tmdb";
import "./MovieCard.css";

export default function MovieCard({ movie, onSelect, isInWatchlist, onWatchlistToggle }) {
  const year = movie.release_date ? movie.release_date.split("-")[0] : "";
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : null;

  return (
    <article className="movie-card" onClick={() => onSelect(movie)}>
      <div className="movie-card__poster">
        {getImageUrl(movie.poster_path) ? (
          <img
            src={getImageUrl(movie.poster_path)}
            alt={`${movie.title} poster`}
            loading="lazy"
          />
        ) : (
          <div className="movie-card__placeholder">
            <span>🎬</span>
            <p>{movie.title}</p>
          </div>
        )}
        <div className="movie-card__overlay">
          <span className="movie-card__view-btn">View Details</span>
        </div>
      </div>
      <div className="movie-card__info">
        <h3 className="movie-card__title">{movie.title}</h3>
        <div className="movie-card__meta">
          {year && <span className="movie-card__year">{year}</span>}
          {rating && (
            <span className="movie-card__rating">
              ★ {rating}
            </span>
          )}
        </div>
      </div>
      <button
        className={`movie-card__watchlist-btn ${isInWatchlist ? "in-watchlist" : ""}`}
        onClick={(e) => {
          e.stopPropagation();
          onWatchlistToggle(movie);
        }}
        title={isInWatchlist ? "Remove from watchlist" : "Add to watchlist"}
        aria-label={isInWatchlist ? "Remove from watchlist" : "Add to watchlist"}
      >
        {isInWatchlist ? "★" : "☆"}
      </button>
    </article>
  );
}
