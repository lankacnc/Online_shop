
 // =====================================
 // LANKACNC SEARCH ALL PRODUCTS
 // Search on Enter or Button Click Only
 // =====================================

const searchInput = document.getElementById("search");
const searchButton = document.getElementById("search-btn");


// =====================================
// SEARCH FUNCTION
// =====================================

function searchProducts() {

    if (!searchInput) return;

    // Get keyword
    activeSearchTerm = searchInput.value
        .trim()
        .toLowerCase();

    // Search all categories
    activeCategory = "all";

    // Reset pagination
    currentPage = 1;

    // Display search results
    renderProducts();

    // Scroll to products
    document.getElementById("product-list")
        ?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

}


// =====================================
// CLICK MAGNIFYING GLASS
// =====================================

if (searchButton) {

    searchButton.addEventListener("click", function(event) {

        event.preventDefault();

        searchProducts();

    });

}


// =====================================
// PRESS ENTER TO SEARCH
// =====================================

if (searchInput) {

    searchInput.addEventListener("keydown", function(event) {

        if (event.key === "Enter") {

            event.preventDefault();

            searchProducts();

        }

    });

}
