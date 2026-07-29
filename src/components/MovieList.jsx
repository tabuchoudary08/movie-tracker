import MovieCard from "./MovieCard";
import "./MovieList.css";

export default function MovieList({
  movies,
  isLoading,
  error,
  onSelect,
  watchlist,
  onWatchlistToggle,
  hasMore,
  onLoadMore,
  title,
}) {
  if (isLoading && movies.length === 0) {
    return (
      <section className="movie-list">
        {title && <h2 className="movie-list__title">{title}</h2>}
        <div className="movie-list__grid movie-list__grid--loading">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="movie-list__skeleton">
              <div className="movie-list__skeleton-poster" />
              <div className="movie-list__skeleton-info">
                <div className="movie-list__skeleton-line" />
                <div className="movie-list__skeleton-line movie-list__skeleton-line--short" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="movie-list">
        {title && <h2 className="movie-list__title">{title}</h2>}
        <div className="movie-list__error">
          <p>Something went wrong while loading movies.</p>
          <p className="movie-list__error-detail">{error}</p>
        </div>
      </section>
    );
  }

  if (movies.length === 0) {
    return (
      <section className="movie-list">
        {title && <h2 className="movie-list__title">{title}</h2>}
        <div className="movie-list__empty">
          <span>🎬</span>
          <p>No movies found. Try a different search term.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="movie-list">
      {title && <h2 className="movie-list__title">{title}</h2>}
      <div className="movie-list__grid">
        {movies.map((movie) => (
          <MovieCard
            key={movie.id}
            movie={movie}
            onSelect={onSelect}
            isInWatchlist={watchlist.some((m) => m.id === movie.id)}
            onWatchlistToggle={onWatchlistToggle}
          />
        ))}
      </div>
      {hasMore && (
        <div className="movie-list__load-more">
          <button
            className="movie-list__load-btn"
            onClick={onLoadMore}
            disabled={isLoading}
          >
            {isLoading ? "Loading..." : "Load More"}
          </button>
        </div>
      )}
      {isLoading && movies.length > 0 && (
        <div className="movie-list__loading-more">
          <div className="spinner" />
        </div>
      )}
    </section>
  );
}
