/* =========================================================
   CHRONICLE OF REALMS — PS5 CONSOLE DASHBOARD (STEP 3)
   ========================================================= */

// 1. STORAGE KEY & STARTER DATA
const STORAGE_KEY = "ps5_game_tracker";

// Fallback list of 5 starter games used only when localStorage has no saved data yet.
const STARTER_GAMES = [
  {
    id: 1,
    title: "God of War Ragnarök",
    platform: "PS5",
    status: "Completed",
    rating: 5,
    notes: "Completed the Nine Realms journey and cleared the Berserker King. Incredible combat and story.",
    coverImage: "images/gow-ragnarok.avif"
  },
  {
    id: 2,
    title: "Hades II",
    platform: "PS5",
    status: "Playing",
    rating: 5,
    notes: "Reached Chronos, testing Sister Blades and Witch's Staff builds on high fear runs.",
    coverImage: "images/hades_2.avif"
  },
  {
    id: 3,
    title: "Hogwarts Legacy",
    platform: "PS5",
    status: "Backlog",
    rating: null,
    notes: "Queued up for a quiet weekend—looking forward to exploring Hogwarts and the Forbidden Forest.",
    coverImage: "images/hogwarts_legacy.avif"
  },
  {
    id: 4,
    title: "The Last of Us Part II",
    platform: "PS5",
    status: "Completed",
    rating: 5,
    notes: "Brutal stealth encounters and unforgettable atmosphere from Seattle to Santa Barbara.",
    coverImage: "images/last_of_us.jpg"
  },
  {
    id: 5,
    title: "Red Dead Redemption II",
    platform: "PS5",
    status: "Playing",
    rating: 5,
    notes: "Taking Chapter 3 slow—hunting legendary animals and exploring the Heartlands on horseback.",
    coverImage: "images/rdr2.webp"
  }
];

// 2. LOCALSTORAGE HELPERS
// Reads the saved games array from localStorage, or falls back to STARTER_GAMES on first visit.
function loadGames() {
  const savedData = localStorage.getItem(STORAGE_KEY);
  if (savedData === null) {
    return STARTER_GAMES.map((game) => ({ ...game }));
  }

  try {
    const parsedGames = JSON.parse(savedData);
    return Array.isArray(parsedGames)
      ? parsedGames
      : STARTER_GAMES.map((game) => ({ ...game }));
  } catch (error) {
    return STARTER_GAMES.map((game) => ({ ...game }));
  }
}

// Converts the current games array into a JSON string and saves it to localStorage.
function saveGames() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(games));
}

// 3. APPLICATION STATE
let games = loadGames();
let currentFilter = "All";
let activeGameId = games.length > 0 ? games[0].id : null;
let currentBackdropImage = null;

// 4. DOM REFERENCES
const stageBackdrop = document.getElementById("stage-backdrop");
const filterButtons = document.querySelectorAll(".filter-tab");
const tileRail = document.getElementById("tile-rail");
const heroDetails = document.getElementById("hero-details");
const liveClock = document.getElementById("live-clock");

// Stats counters
const statTotal = document.getElementById("stat-total");
const statPlaying = document.getElementById("stat-playing");
const statBacklog = document.getElementById("stat-backlog");
const statCompleted = document.getElementById("stat-completed");

// Modal & Form elements
const addGameModal = document.getElementById("add-game-modal");
const openModalBtn = document.getElementById("open-modal-btn");
const closeModalBtn = document.getElementById("close-modal-btn");
const cancelModalBtn = document.getElementById("cancel-modal-btn");
const gameForm = document.getElementById("game-form");
const titleInput = document.getElementById("game-title");
const platformInput = document.getElementById("game-platform");
const statusInput = document.getElementById("game-status");
const ratingInput = document.getElementById("game-rating");
const coverInput = document.getElementById("game-cover");
const notesInput = document.getElementById("game-notes");

// Default console gradient used when a game has no cover image (or during empty states).
const DEFAULT_BACKDROP_GRADIENT =
  "radial-gradient(circle at 75% 25%, rgba(0, 112, 209, 0.32), transparent 55%), linear-gradient(135deg, #0b0e14 0%, #11192a 55%, #090c12 100%)";

// 5. HELPER FUNCTIONS

// Safely escapes HTML characters so user-entered titles or notes never break markup.
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// Returns the subset of games that match the currently active status tab.
function getFilteredGames() {
  if (currentFilter === "All") {
    return games;
  }
  return games.filter((game) => game.status === currentFilter);
}

// Creates short initials (up to 2 letters) for fallback square tiles with no cover art.
function getGameInitials(title) {
  return title
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

// Builds the star rating HTML for the hero details panel.
function buildRatingMarkup(rating) {
  if (!rating) {
    return `
      <div class="hero-rating" aria-label="Unrated">
        <span class="stars stars-unrated" aria-hidden="true">☆☆☆☆☆</span>
        <span class="rating-label">Unrated</span>
      </div>
    `;
  }

  const filledStars = "★".repeat(rating);
  const emptyStars = "☆".repeat(5 - rating);

  return `
    <div class="hero-rating" aria-label="Rated ${rating} out of 5 stars">
      <span class="stars" aria-hidden="true">${filledStars}${emptyStars}</span>
      <span class="rating-label">${rating} / 5</span>
    </div>
  `;
}

// Picks a fitting PS5-style pill button label based on the game's status.
function getActionButtonLabel(status) {
  if (status === "Playing") return "Resume Game";
  if (status === "Completed") return "Play Again";
  if (status === "Backlog") return "Start Quest";
  return "Revisit Game";
}

// Builds the <option> tags for the Change Status dropdown inside the "..." menu.
function buildStatusOptionsMarkup(currentStatus) {
  const statuses = ["Playing", "Backlog", "Completed", "Dropped"];
  return statuses
    .map(
      (statusOption) =>
        `<option value="${statusOption}" ${
          currentStatus === statusOption ? "selected" : ""
        }>${statusOption}</option>`
    )
    .join("");
}

// 6. LIVE DIGITAL CLOCK (HH:MM)
function updateClock() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  liveClock.textContent = `${hours}:${minutes}`;
}

// 7. STATS BAR UPDATER
// Counts total games and each main status across the entire library.
function updateStats() {
  statTotal.textContent = games.length;
  statPlaying.textContent = games.filter((g) => g.status === "Playing").length;
  statBacklog.textContent = games.filter((g) => g.status === "Backlog").length;
  statCompleted.textContent = games.filter((g) => g.status === "Completed").length;
}

// 8. FULL-SCREEN BACKDROP & HERO STAGE RENDERER
function updateBackdrop(coverImage) {
  const nextImage = coverImage || "";
  // Skip the fade transition if the same backdrop is already displayed.
  if (nextImage === currentBackdropImage) {
    return;
  }
  currentBackdropImage = nextImage;

  stageBackdrop.classList.add("is-transitioning");

  window.setTimeout(() => {
    if (nextImage) {
      stageBackdrop.style.backgroundImage = `url("${nextImage}")`;
    } else {
      stageBackdrop.style.backgroundImage = DEFAULT_BACKDROP_GRADIENT;
    }
    stageBackdrop.classList.remove("is-transitioning");
  }, 110);
}

function renderHeroStage(activeGame) {
  // If no game matches the active filter, show a clean frosted-glass empty state.
  if (!activeGame) {
    updateBackdrop("");
    heroDetails.innerHTML = `
      <div class="empty-stage-card">
        <h2 class="empty-stage-title">No ${escapeHtml(currentFilter)} Games Yet</h2>
        <p class="empty-stage-text">
          Your <strong>${escapeHtml(currentFilter)}</strong> shelf is currently empty. Add a new game or switch to another tab to explore your library.
        </p>
      </div>
    `;
    return;
  }

  updateBackdrop(activeGame.coverImage);

  const statusSlug = activeGame.status.toLowerCase();
  const safeTitle = escapeHtml(activeGame.title);
  const safePlatform = escapeHtml(activeGame.platform);
  const safeNotes = activeGame.notes
    ? escapeHtml(activeGame.notes)
    : "No personal notes added for this game yet.";

  heroDetails.innerHTML = `
    <div class="hero-badges">
      <span class="status-badge badge-${statusSlug}">${activeGame.status}</span>
      <span class="hero-platform-pill">${safePlatform}</span>
    </div>

    <h1 class="hero-title">${safeTitle}</h1>

    ${buildRatingMarkup(activeGame.rating)}

    <p class="hero-notes">${safeNotes}</p>

    <div class="hero-actions">
      <button type="button" class="btn-hero-pill">${getActionButtonLabel(activeGame.status)}</button>

      <div class="options-menu-container" id="options-menu-container">
        <button
          type="button"
          class="btn-options-circle"
          id="options-menu-btn"
          aria-haspopup="true"
          aria-expanded="false"
          aria-label="Game options"
          title="Game options"
        >
          &hellip;
        </button>

        <div class="options-dropdown" id="options-dropdown" role="menu" hidden>
          <div class="options-group">
            <label class="options-label" for="options-status-select">Change Status</label>
            <select class="options-status-select" id="options-status-select" data-id="${activeGame.id}">
              ${buildStatusOptionsMarkup(activeGame.status)}
            </select>
          </div>

          <div class="options-divider" aria-hidden="true"></div>

          <button
            type="button"
            class="btn-options-delete"
            id="options-delete-btn"
            data-id="${activeGame.id}"
            role="menuitem"
          >
            Delete Game
          </button>
        </div>
      </div>
    </div>
  `;
}

// 9. HORIZONTAL TILE RAIL RENDERER
function renderDashboard() {
  const filteredGames = getFilteredGames();

  // Make sure activeGameId points to a game in the filtered list;
  // otherwise automatically select the first matching game (or null if empty).
  let activeGame = filteredGames.find((game) => game.id === activeGameId) || null;
  if (!activeGame && filteredGames.length > 0) {
    activeGame = filteredGames[0];
    activeGameId = activeGame.id;
  } else if (filteredGames.length === 0) {
    activeGameId = null;
  }

  // Render the horizontal row of square game tiles.
  if (filteredGames.length === 0) {
    tileRail.innerHTML = "";
  } else {
    tileRail.innerHTML = filteredGames
      .map((game) => {
        const isActive = activeGame && game.id === activeGame.id;
        const safeTitle = escapeHtml(game.title);
        const safePlatform = escapeHtml(game.platform);

        const thumbnailMarkup = game.coverImage
          ? `<img src="${escapeHtml(game.coverImage)}" alt="${safeTitle} cover art" />`
          : `<div class="tile-fallback" aria-hidden="true">${escapeHtml(getGameInitials(game.title))}</div>`;

        return `
          <div class="game-tile-wrapper ${isActive ? "active" : ""}">
            <button
              type="button"
              class="game-tile"
              data-id="${game.id}"
              role="option"
              aria-selected="${isActive}"
              aria-label="${safeTitle} (${safePlatform})"
            >
              ${thumbnailMarkup}
            </button>
            <div class="tile-meta">
              <span class="tile-platform-pill">${safePlatform}</span>
              <span class="tile-title-label">${safeTitle}</span>
            </div>
          </div>
        `;
      })
      .join("");
  }

  // Update the full-screen background, lower-left hero panel, and bottom stats strip.
  renderHeroStage(activeGame);
  updateStats();
}

// 10. PS5 "..." OPTIONS MENU HANDLERS (STATUS UPDATE & DELETE)
function closeOptionsMenu() {
  const dropdown = document.getElementById("options-dropdown");
  const toggleBtn = document.getElementById("options-menu-btn");
  if (dropdown && !dropdown.hidden) {
    dropdown.hidden = true;
  }
  if (toggleBtn) {
    toggleBtn.setAttribute("aria-expanded", "false");
  }
}

function toggleOptionsMenu() {
  const dropdown = document.getElementById("options-dropdown");
  const toggleBtn = document.getElementById("options-menu-btn");
  if (!dropdown || !toggleBtn) {
    return;
  }

  const willOpen = dropdown.hidden;
  dropdown.hidden = !willOpen;
  toggleBtn.setAttribute("aria-expanded", String(willOpen));
}

// Updates the currently selected game's status, saves to localStorage, and refreshes the dashboard.
function handleStatusChange(gameId, newStatus) {
  const targetGame = games.find((game) => game.id === gameId);
  if (!targetGame) {
    return;
  }

  targetGame.status = newStatus;
  saveGames();
  closeOptionsMenu();
  renderDashboard();
}

// Confirms and deletes the currently selected game, saves to localStorage, and selects the next game.
function handleDeleteGame(gameId) {
  const targetGame = games.find((game) => game.id === gameId);
  if (!targetGame) {
    return;
  }

  const confirmed = window.confirm(`Remove "${targetGame.title}" from your library?`);
  if (!confirmed) {
    return;
  }

  // Find the game's current position in the visible list so we can pick the next neighbor cleanly.
  const visibleBeforeDelete = getFilteredGames();
  const removedIndex = visibleBeforeDelete.findIndex((game) => game.id === gameId);

  // Remove the game from the main array and persist the updated list.
  games = games.filter((game) => game.id !== gameId);
  saveGames();

  // Select the next available game in the active filter (or the previous one if it was the last item).
  const visibleAfterDelete = getFilteredGames();
  if (visibleAfterDelete.length === 0) {
    activeGameId = null;
  } else {
    const nextIndex = Math.min(removedIndex, visibleAfterDelete.length - 1);
    activeGameId = visibleAfterDelete[Math.max(0, nextIndex)].id;
  }

  closeOptionsMenu();
  renderDashboard();
}

// 11. ACTIVE-GAME SELECTION HANDLER
function handleTileClick(event) {
  const clickedTile = event.target.closest(".game-tile");
  if (!clickedTile) {
    return;
  }

  closeOptionsMenu();

  const selectedId = Number(clickedTile.dataset.id);
  if (selectedId === activeGameId) {
    return;
  }

  activeGameId = selectedId;
  renderDashboard();
}

// 12. FILTER TAB HANDLER
function setActiveFilterTab(filterName) {
  currentFilter = filterName;

  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === filterName;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-selected", String(isActive));
  });
}

function handleFilterClick(event) {
  closeOptionsMenu();

  const selectedFilter = event.currentTarget.dataset.filter;
  setActiveFilterTab(selectedFilter);

  // Automatically select the first game in the newly filtered category.
  const matchingGames = getFilteredGames();
  activeGameId = matchingGames.length > 0 ? matchingGames[0].id : null;

  renderDashboard();
}

// 13. ADD GAME MODAL POPUP HANDLERS
function openModal() {
  closeOptionsMenu();
  addGameModal.hidden = false;
  addGameModal.setAttribute("aria-hidden", "false");
  titleInput.focus();
}

function closeModal() {
  addGameModal.hidden = true;
  addGameModal.setAttribute("aria-hidden", "true");
}

function handleAddGame(event) {
  event.preventDefault();

  const title = titleInput.value.trim();
  if (!title) {
    return;
  }

  const newGame = {
    id: Date.now(),
    title: title,
    platform: platformInput.value,
    status: statusInput.value,
    rating: ratingInput.value ? Number(ratingInput.value) : null,
    notes: notesInput.value.trim(),
    coverImage: coverInput.value
  };

  // Add the new game to the start of the library, save to localStorage, and select it immediately.
  games.unshift(newGame);
  saveGames();
  activeGameId = newGame.id;

  // If the current filter would hide the newly added game, switch to "All" so it appears immediately.
  if (currentFilter !== "All" && currentFilter !== newGame.status) {
    setActiveFilterTab("All");
  }

  // Reset the form, close the modal, and refresh the dashboard.
  gameForm.reset();
  closeModal();
  renderDashboard();
}

// 14. EVENT LISTENERS & INITIALIZATION
tileRail.addEventListener("click", handleTileClick);

// Event delegation for the "..." button and Delete button inside the dynamic hero stage.
heroDetails.addEventListener("click", (event) => {
  if (event.target.closest("#options-menu-btn")) {
    event.stopPropagation();
    toggleOptionsMenu();
    return;
  }

  const deleteBtn = event.target.closest("#options-delete-btn");
  if (deleteBtn) {
    handleDeleteGame(Number(deleteBtn.dataset.id));
  }
});

// Event delegation for the Change Status dropdown inside the "..." menu.
heroDetails.addEventListener("change", (event) => {
  if (event.target.id === "options-status-select") {
    handleStatusChange(Number(event.target.dataset.id), event.target.value);
  }
});

// Clicking anywhere outside the "..." menu closes it cleanly.
document.addEventListener("click", (event) => {
  if (!event.target.closest("#options-menu-container")) {
    closeOptionsMenu();
  }
});

filterButtons.forEach((button) => {
  button.addEventListener("click", handleFilterClick);
});

openModalBtn.addEventListener("click", openModal);
closeModalBtn.addEventListener("click", closeModal);
cancelModalBtn.addEventListener("click", closeModal);

// Close modal when clicking the dark backdrop outside the dialog box.
addGameModal.addEventListener("click", (event) => {
  if (event.target === addGameModal) {
    closeModal();
  }
});

// Close open modal or options menu when pressing Escape.
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (!addGameModal.hidden) {
      closeModal();
    }
    closeOptionsMenu();
  }
});

gameForm.addEventListener("submit", handleAddGame);

// Start the live clock (updates immediately and every 15 seconds) and draw the dashboard.
updateClock();
window.setInterval(updateClock, 15000);
renderDashboard();
