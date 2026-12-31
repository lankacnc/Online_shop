// =====================================
// CATEGORY FILTER
// =====================================

function filterProducts(category) {

    activeCategory = String(category || "all")
        .trim()
        .toLowerCase();

    // Clear previous search
    activeSearchTerm = "";

    const searchInput = document.getElementById("search");

    if (searchInput) {
        searchInput.value = "";
    }

    currentPage = 1;

    renderProducts();

    productContainer.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}
