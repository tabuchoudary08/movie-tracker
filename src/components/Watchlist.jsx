import MovieCard from "./MovieCard";
import "./Watchlist.css";

export default function Watchlist({ movies, onSelect, onWatchlistToggle }) {
  if (movies.length === 0) {
    return (
      <section className="watchlist">
        <h2 className="watchlist__title">Your Watchlist</h2>
        <div className="watchlist__empty">
          <span className="watchlist__empty-icon">★</span>
          <p className="watchlist__empty-text">Your watchlist is empty</p>
          <p className="watchlist__empty-hint">
            Browse popular movies and click the ☆ icon to save them here.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="watchlist">
      <div className="watchlist__header">
        <h2 className="watchlist__title">
          Your Watchlist
          <span className="watchlist__count">{movies.length}</span>
        </h2>
      </div>
      <div className="watchlist__grid">
        {movies.map((movie) => (
          <MovieCard
            key={movie.id}
            movie={movie}
            onSelect={onSelect}
            isInWatchlist={true}
            onWatchlistToggle={onWatchlistToggle}
          />
        ))}
      </div>
    </section>
  );
}
