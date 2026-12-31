// =====================================
// SEARCH ALL PRODUCTS
// =====================================

const searchInput = document.getElementById("search");
const searchButton = document.getElementById("search-btn");

function searchProducts() {

    if (!searchInput) return;

    activeSearchTerm =
        searchInput.value.trim().toLowerCase();

    // Search independently of category
    activeCategory = "all";

    currentPage = 1;

    renderProducts();

}

if (searchButton) {

    searchButton.addEventListener("click", searchProducts);

}

if (searchInput) {

    searchInput.addEventListener("input", searchProducts);

    searchInput.addEventListener("keydown", function(event) {

        if (event.key === "Enter") {
            event.preventDefault();
            searchProducts();
        }

    });

}
