
/* ==================== SHOP FILTERS AND SORTING ==================== */

(() => {
  const shop = document.querySelector(".shop");

  if (!shop) return;

  const cards = Array.from(
    shop.querySelectorAll(".shop-product-card")
  );

  const categoryButtons = Array.from(
    shop.querySelectorAll(".shop-category-button")
  );

  const searchInput = shop.querySelector(".shop-search");
  const sortSelect = shop.querySelector(".shop-sort-select");
  const priceRange = shop.querySelector(".shop-price-range");
  const priceOutput = shop.querySelector(".shop-price-value");
  const resultCount = shop.querySelector(".shop-results-count");
  const emptyState = shop.querySelector(".shop-empty-state");
  const grid = shop.querySelector(".shop-product-grid");

  let activeCategory = "All";

  const formatMoney = value =>
    "$" + Number(value).toLocaleString("en-US");


  /* Calculate category counts from product data. */

  ["All", "Watches", "Audio", "Phones", "Cameras", "Accessories"]
    .forEach(category => {

      const count = category === "All"
        ? cards.length
        : cards.filter(
            card => card.dataset.category === category
          ).length;

      const countElement = shop.querySelector(
        `[data-count-for="${category}"]`
      );

      if (countElement) {
        countElement.textContent = count;
      }
    });


  /* Search by full phrase or first letters of product name words. */

  function matchesSearch(productName, queryValue) {

    const query = queryValue.trim().toLocaleLowerCase();

    if (!query) return true;

    const normalizedName = productName.toLocaleLowerCase();

    const nameWords = normalizedName.split(/\s+/);

    return normalizedName.includes(query) ||
      nameWords.some(word => word.startsWith(query));
  }


  /* Apply category, search and price filters. */

  function applyFilters() {

    const query = searchInput.value;

    const maxPrice = Number(priceRange.value);

    let visibleCount = 0;

    cards.forEach(card => {

      const categoryMatch =
        activeCategory === "All" ||
        card.dataset.category === activeCategory;

      const priceMatch =
        Number(card.dataset.price) <= maxPrice;

      const searchMatch =
        matchesSearch(card.dataset.name, query);

      const shouldShow =
        categoryMatch && priceMatch && searchMatch;

      card.hidden = !shouldShow;

      if (shouldShow) {
        visibleCount++;
      }
    });

    resultCount.textContent =
      `Showing ${visibleCount} product${visibleCount === 1 ? "" : "s"}`;

    emptyState.classList.toggle(
      "is-visible",
      visibleCount === 0
    );

    sortVisibleCards();
  }


  /* Sort visible products. */

  function sortVisibleCards() {

    const mode = sortSelect.value;

    const visibleCards = cards.filter(
      card => !card.hidden
    );

    const hiddenCards = cards.filter(
      card => card.hidden
    );

    visibleCards.sort((first, second) => {

      if (mode === "low-high") {
        return Number(first.dataset.price) -
          Number(second.dataset.price);
      }

      if (mode === "high-low") {
        return Number(second.dataset.price) -
          Number(first.dataset.price);
      }

      if (mode === "a-z") {
        return first.dataset.name.localeCompare(
          second.dataset.name
        );
      }

      return Number(second.dataset.featured) -
        Number(first.dataset.featured);
    });

    [...visibleCards, ...hiddenCards, emptyState]
      .forEach(card => grid.appendChild(card));
  }


  /* Category buttons. */

  categoryButtons.forEach(button => {

    button.addEventListener("click", () => {

      activeCategory = button.dataset.filter;

      categoryButtons.forEach(categoryButton => {

        categoryButton.classList.toggle(
          "is-active",
          categoryButton === button
        );

      });

      applyFilters();
    });

  });


  /* Search input. */

  searchInput.addEventListener(
    "input",
    applyFilters
  );


  /* Sorting menu. */

  sortSelect.addEventListener(
    "change",
    sortVisibleCards
  );


  /* Update the black slider track according to its value. */

  function updateRangeTrack() {

    const min = Number(priceRange.min);
    const max = Number(priceRange.max);
    const value = Number(priceRange.value);

    const progress =
      ((value - min) / (max - min)) * 100;

    priceRange.style.setProperty(
      "--shop-range-progress",
      `${progress}%`
    );
  }


  /* Update price and filter products while moving the slider. */

  priceRange.addEventListener("input", () => {

    priceOutput.textContent =
      formatMoney(priceRange.value);

    updateRangeTrack();

    applyFilters();
  });


  /* Initial setup. */

  updateRangeTrack();

  applyFilters();

})();
