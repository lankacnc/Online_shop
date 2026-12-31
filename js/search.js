
 // =====================================
 // LANKACNC SEARCH ALL PRODUCTS
 // Independent of Category Filter
 // =====================================

const searchInput = document.getElementById("search");
const searchButton = document.getElementById("search-btn");


// =====================================
// SEARCH ALL PRODUCTS
// =====================================

function searchProducts() {

    if (!searchInput) return;

    // Get search keyword
    activeSearchTerm = searchInput.value
        .trim()
        .toLowerCase();

    // Reset pagination
    currentPage = 1;

    // Reset category filter
    activeCategory = "all";

    // Display matching products
    renderProducts();

}


// =====================================
// SEARCH BUTTON
// =====================================

if (searchButton) {

    searchButton.addEventListener("click", function () {

        searchProducts();

        document.getElementById("product-list")
            ?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

    });

}


// =====================================
// SEARCH WHILE TYPING
// =====================================

if (searchInput) {

    searchInput.addEventListener("input", searchProducts);

    searchInput.addEventListener("keydown", function(event) {

        if (event.key === "Enter") {

            event.preventDefault();

            searchProducts();

        }

    });

}
