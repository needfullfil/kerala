
/* =========================================================
   KERALA VILLAGES
   SEARCH.JS
========================================================= */

/* =========================================================
   ELEMENTS
========================================================= */

const form = document.getElementById("searchForm");
const input = document.getElementById("searchInput");
const button = document.getElementById("searchButton");
const results = document.getElementById("results");
const status = document.getElementById("statusArea");
const empty = document.getElementById("emptyState");

/* =========================================================
   DATA
========================================================= */

let villages = [];

/* =========================================================
   LOAD JSON
========================================================= */

async function loadVillages() {
  try {
    const response = await fetch("kerala.json");

    if (!response.ok) {
      throw new Error(`Failed to load kerala.json: HTTP ${response.status}`);
    }

    villages = await response.json();

    if (!Array.isArray(villages)) {
      throw new Error("kerala.json must contain a JSON array.");
    }

    console.log(`Loaded ${villages.length} Kerala villages.`);
  } catch (error) {
    console.error(error);
    status.textContent = "Unable to load Kerala village database.";
    throw error;
  }
}

/* =========================================================
   FOLDER NAME
========================================================= */

function folderName(village, pincode) {
  return (
    village
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^\w]/g, "") + pincode
  );
}

/* =========================================================
   DESCRIPTION
========================================================= */

function description(village, pincode, mandal, district) {
  return `${village} village is located in ${mandal} Mandal, ${district} District, Kerala, India. Digital village portal for ${village} (${pincode}), Kerala. Access government services, education, emergency contacts, marketplace, employment opportunities and community resources in one place.`;
}

/* =========================================================
   SCORE
========================================================= */

function score(village, query) {
  const name = String(village.n || "").toLowerCase();
  const pin = String(village.p || "");

  if (name === query) return 1000;
  if (name.startsWith(query)) return 800;
  if (name.includes(query)) return 600;
  if (pin.startsWith(query)) return 400;
  if (pin.includes(query)) return 200;

  return 0;
}

/* =========================================================
   SEARCH
========================================================= */

function searchVillages(text) {
  const query = text.trim().toLowerCase();

  if (query.length < 3) {
    status.innerHTML =
      "Please enter at least <strong>3 characters</strong>.";

    results.hidden = true;
    empty.hidden = true;
    return;
  }

  results.hidden = true;
  empty.hidden = true;

  requestAnimationFrame(() => {
    const found = villages
      .map(v => ({
        ...v,
        score: score(v, query)
      }))
      .filter(v => v.score > 0)
      .sort(
        (a, b) =>
          b.score - a.score ||
          String(a.n || "").localeCompare(String(b.n || ""))
      )
      .slice(0, 50);

    renderResults(found, query);
  });
}

/* =========================================================
   HIGHLIGHT
========================================================= */

function highlight(text, query) {
  const safeText = String(text ?? "");

  if (!query) return safeText;

  const escaped = query.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );

  return safeText.replace(
    new RegExp(`(${escaped})`, "ig"),
    "<mark>$1</mark>"
  );
}

/* =========================================================
   RESULT CARD
========================================================= */

function createResult(village, query) {
  const name = String(village.n || "");
  const pincode = String(village.p || "");
  const mandal = String(village.m || "");
  const district = String(village.d || "");

  const folder = folderName(name, pincode);

  return `
    <article
      class="resultItem fadeIn"
      tabindex="0"
      role="link"
      data-url="/${folder}/"
    >
      <h2 class="resultTitle">
        ${highlight(name, query)}
      </h2>

      <div class="resultMeta">
        ${mandal} Mandal •
        ${district} District •
        Kerala •
        Pincode ${pincode}
      </div>

      <p class="resultDescription">
        ${description(name, pincode, mandal, district)}
      </p>
    </article>
  `;
}

/* =========================================================
   RENDER
========================================================= */

function renderResults(found, query) {
  if (found.length === 0) {
    results.hidden = true;
    empty.hidden = false;
    status.textContent = "No matching Kerala villages found.";
    return;
  }

  empty.hidden = true;
  results.hidden = false;

  status.innerHTML =
    `Showing <strong>${found.length}</strong> matching villages`;

  results.innerHTML = `
    <div class="resultCount">
      Search Results
    </div>

    ${found
      .map(item => createResult(item, query))
      .join("")}
  `;
}

/* =========================================================
   OPEN RESULT
========================================================= */

results.addEventListener("click", event => {
  const card = event.target.closest(".resultItem");

  if (!card) return;

  window.location.href = card.dataset.url;
});

/* =========================================================
   KEYBOARD
========================================================= */

results.addEventListener("keydown", event => {
  if (event.key !== "Enter") return;

  const card = event.target.closest(".resultItem");

  if (!card) return;

  window.location.href = card.dataset.url;
});

/* =========================================================
   SEARCH FORM
========================================================= */

form.addEventListener("submit", event => {
  event.preventDefault();
  searchVillages(input.value);
});

/* =========================================================
   ENTER KEY
========================================================= */

input.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    event.preventDefault();
    searchVillages(input.value);
  }
});

/* =========================================================
   SEARCH BUTTON
========================================================= */

button.addEventListener("click", event => {
  event.preventDefault();
  searchVillages(input.value);
});

/* =========================================================
   URL SEARCH (?q=)
========================================================= */

window.addEventListener("load", () => {
  const params = new URLSearchParams(window.location.search);
  const query = params.get("q");

  if (query) {
    input.value = query;
    searchVillages(query);
  }
});

/* =========================================================
   INITIALIZE
========================================================= */

async function init() {
  results.hidden = true;
  empty.hidden = true;

  button.disabled = true;
  input.disabled = true;

  status.textContent = "Loading Kerala village database...";

  try {
    await loadVillages();

    button.disabled = false;
    input.disabled = false;

    status.innerHTML =
      `Search <strong>${villages.length.toLocaleString()}</strong> Kerala village records by name or pincode.`;

    input.focus();
  } catch (error) {
    button.disabled = true;
    input.disabled = true;
    status.textContent =
      "Unable to load Kerala village database. Please try again later.";
  }
}

init();

/* =========================================================
   CONSOLE
========================================================= */

console.log(
  "%cKERALA VILLAGES",
  "color:#0f8a5f;font-size:18px;font-weight:bold;"
);

console.log("Powered by VIDHWAAN");
