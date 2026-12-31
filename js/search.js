
// =====================================
// LANKACNC PRODUCT SEARCH
// Works with Pagination + Category Filter
// =====================================

const searchInput = document.getElementById("search");
const searchButton = document.getElementById("search-btn");

// =====================================
// SEARCH PRODUCTS
// =====================================

function searchProducts() {

    if (!searchInput) return;

    activeSearchTerm = searchInput.value
        .trim()
        .toLowerCase();

    currentPage = 1;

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

    // ENTER KEY
    searchInput.addEventListener("keydown", function (event) {

        if (event.key === "Enter") {

            event.preventDefault();

            searchProducts();

        }

    });

}
