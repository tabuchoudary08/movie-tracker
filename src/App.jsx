import { useState, useEffect, useCallback } from "react";
import { getPopularMovies, getNowPlayingMovies, searchMovies } from "./api/tmdb";
import { useLocalStorage } from "./hooks/useLocalStorage";
import SearchBar from "./components/SearchBar";
import MovieList from "./components/MovieList";
import MovieDetail from "./components/MovieDetail";
import Watchlist from "./components/Watchlist";
import "./App.css";

const TABS = [
  { key: "popular", label: "Popular", icon: "🔥" },
  { key: "now-playing", label: "Now Playing", icon: "🎬" },
  { key: "watchlist", label: "Watchlist", icon: "★" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("popular");
  const [movies, setMovies] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMovieId, setSelectedMovieId] = useState(null);
  const [watchlist, setWatchlist] = useLocalStorage("movie-tracker-watchlist", []);

  const fetchMovies = useCallback(async (pageNum, query) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = query
        ? await searchMovies(query, pageNum)
        : await getPopularMovies(pageNum);

      if (pageNum === 1) {
        setMovies(data.results || []);
      } else {
        setMovies((prev) => [...prev, ...(data.results || [])]);
      }
      setHasMore(data.page < data.total_pages);
    } catch (err) {
      setError(err.message || "Failed to fetch movies");
      if (pageNum === 1) setMovies([]);
    } finally {
      setIsLoading(false);
      setIsSearching(false);
    }
  }, []);

  const fetchNowPlaying = useCallback(async (pageNum = 1) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getNowPlayingMovies(pageNum);
      if (pageNum === 1) {
        setMovies(data.results || []);
      } else {
        setMovies((prev) => [...prev, ...(data.results || [])]);
      }
      setHasMore(data.page < data.total_pages);
    } catch (err) {
      setError(err.message || "Failed to fetch movies");
      if (pageNum === 1) setMovies([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load popular movies on mount
  useEffect(() => {
    if (movies.length === 0) {
      fetchMovies(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSearch(query) {
    setIsSearching(true);
    setSearchQuery(query);
    setPage(1);
    fetchMovies(1, query);
  }

  function handleSearchClear() {
    setSearchQuery("");
    setPage(1);
    fetchMovies(1);
  }

  function handleLoadMore() {
    const nextPage = page + 1;
    setPage(nextPage);
    if (activeTab === "now-playing") {
      fetchNowPlaying(nextPage);
    } else {
      fetchMovies(nextPage, searchQuery || null);
    }
  }

  function handleSelectMovie(movie) {
    setSelectedMovieId(movie.id);
  }

  function handleCloseDetail() {
    setSelectedMovieId(null);
  }

  function handleWatchlistToggle(movie) {
    setWatchlist((prev) => {
      const exists = prev.some((m) => m.id === movie.id);
      if (exists) {
        return prev.filter((m) => m.id !== movie.id);
      }
      return [...prev, movie];
    });
  }

  function handleTabChange(tab) {
    if (tab === activeTab) return;
    setActiveTab(tab);
    setMovies([]);
    setPage(1);
    setSearchQuery("");
    setError(null);
    if (tab === "popular") {
      fetchMovies(1);
    } else if (tab === "now-playing") {
      fetchNowPlaying(1);
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__inner">
          <div className="app-header__brand" onClick={() => handleTabChange("popular")}>
            <span className="app-header__brand-icon">🎬</span>
            <span>Movie Tracker</span>
          </div>
          <nav className="app-nav">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                className={`app-nav__btn ${activeTab === tab.key ? "active" : ""}`}
                onClick={() => handleTabChange(tab.key)}
              >
                <span className="app-nav__btn-icon">{tab.icon}</span>
                <span className="app-nav__btn-text">{tab.label}</span>
                {tab.key === "watchlist" && watchlist.length > 0 && (
                  <span className="app-nav__badge">{watchlist.length}</span>
                )}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="app-main">
        {activeTab === "popular" && (
          <section className="app-section">
            <SearchBar
              onSearch={handleSearch}
              onClear={handleSearchClear}
              isSearching={isSearching}
            />
            <div style={{ marginTop: 28 }}>
              <MovieList
                movies={movies}
                isLoading={isLoading}
                error={error}
                onSelect={handleSelectMovie}
                watchlist={watchlist}
                onWatchlistToggle={handleWatchlistToggle}
                hasMore={hasMore}
                onLoadMore={handleLoadMore}
                title={searchQuery ? `Results for "${searchQuery}"` : "Popular Movies"}
              />
            </div>
          </section>
        )}

        {activeTab === "now-playing" && (
          <section className="app-section">
            <MovieList
              movies={movies}
              isLoading={isLoading}
              error={error}
              onSelect={handleSelectMovie}
              watchlist={watchlist}
              onWatchlistToggle={handleWatchlistToggle}
              hasMore={hasMore}
              onLoadMore={handleLoadMore}
              title="Now Playing"
            />
          </section>
        )}

        {activeTab === "watchlist" && (
          <section className="app-section">
            <Watchlist
              movies={watchlist}
              onSelect={handleSelectMovie}
              onWatchlistToggle={handleWatchlistToggle}
            />
          </section>
        )}
      </main>

      {selectedMovieId && (
        <MovieDetail
          movieId={selectedMovieId}
          onClose={handleCloseDetail}
          isInWatchlist={watchlist.some((m) => m.id === selectedMovieId)}
          onWatchlistToggle={handleWatchlistToggle}
          onSelectMovie={handleSelectMovie}
        />
      )}
    </div>
  );
}
