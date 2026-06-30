/* ============================================================
   movies.js — Movie Search module
   Uses the OMDB API to search for movies by title.

   ┌──────────────────────────────────────────────────────┐
   │  STEP 1: Get a free API key from:                      │
   │          https://www.omdbapi.com/apikey.aspx           │
   │  STEP 2: Paste it below in place of YOUR_API_KEY_HERE  │
   └──────────────────────────────────────────────────────┘
   ============================================================ */

const OMDB_API_KEY = "b519c7dc"; // <-- Your OMDB API key
const OMDB_BASE_URL = "https://www.omdbapi.com/";

// DOM references
const movieForm = document.querySelector("#movie-form");
const movieInput = document.querySelector("#movie-input");
const movieStatus = document.querySelector("#movie-status");
const movieResult = document.querySelector("#movie-result");

// Handle the search form submission
movieForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // stop page reload

  const query = movieInput.value.trim();

  // Guard: empty input
  if (!query) {
    setStatus(movieStatus, "Please enter a movie title.", "error");
    movieResult.innerHTML = "";
    return;
  }

  await searchMovies(query);
});

/* ------------------------------------------------------------
   Search movies using async/await + try/catch.
   OMDB's "s" (search) endpoint returns a list of matches.
   ------------------------------------------------------------ */
async function searchMovies(query) {
  setStatus(movieStatus, "Searching movies...", "loading");
  movieResult.innerHTML = "";

  const url = `${OMDB_BASE_URL}?s=${encodeURIComponent(query)}&apikey=${OMDB_API_KEY}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Something went wrong while contacting the movie API.");
    }

    const data = await response.json();

    // OMDB returns { Response: "False", Error: "..." } when nothing matches
    if (data.Response === "False") {
      throw new Error(
        data.Error === "Movie not found!"
          ? "No movies found. Try a different title."
          : data.Error
      );
    }

    // Fetch full details for each result so we get plot + rating
    await displayMovies(data.Search);
    setStatus(movieStatus, ""); // clear status on success
  } catch (error) {
    const message =
      error instanceof TypeError
        ? "Network error. Please check your internet connection."
        : error.message;
    setStatus(movieStatus, message, "error");
    movieResult.innerHTML = "";
  }
}

/* ------------------------------------------------------------
   Fetch full details for each movie (by IMDb ID) and render
   them as a responsive grid of cards.
   Uses array methods (map) + Promise.all for parallel fetches.
   ------------------------------------------------------------ */
async function displayMovies(movies) {
  // Request detailed info for every search result in parallel
  const detailRequests = movies.map((movie) =>
    fetch(`${OMDB_BASE_URL}?i=${movie.imdbID}&plot=short&apikey=${OMDB_API_KEY}`)
      .then((res) => res.json())
      .catch(() => movie) // fall back to basic info if a detail call fails
  );

  const detailedMovies = await Promise.all(detailRequests);

  // Build the cards using template literals
  movieResult.innerHTML = detailedMovies
    .map((movie) => {
      const poster =
        movie.Poster && movie.Poster !== "N/A"
          ? movie.Poster
          : "https://via.placeholder.com/300x440?text=No+Poster";

      const rating =
        movie.imdbRating && movie.imdbRating !== "N/A"
          ? `⭐ ${movie.imdbRating}`
          : "Not rated";

      const plot =
        movie.Plot && movie.Plot !== "N/A"
          ? movie.Plot
          : "Plot not available.";

      return `
        <article class="movie-card">
          <img src="${poster}" alt="${movie.Title} poster" />
          <div class="info">
            <h3 class="title">${movie.Title}</h3>
            <div class="meta">
              <span>${movie.Year || "—"}</span>
              <span>${rating}</span>
            </div>
            <p class="plot">${plot}</p>
          </div>
        </article>
      `;
    })
    .join("");
}
