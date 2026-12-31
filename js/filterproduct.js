
// =====================================
// LANKACNC CATEGORY FILTER
// Works with Search + Pagination
// =====================================

function filterProducts(category) {

    activeCategory = String(category || "All")
        .trim()
        .toLowerCase();

    currentPage = 1;

    renderProducts();

    document.getElementById("product-list")
        ?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

}
