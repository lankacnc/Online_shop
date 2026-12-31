
// =====================================
// LOAD PRODUCTS FROM GOOGLE SHEETS
// RANDOM PRODUCT + PAGINATION
// =====================================

const productContainer =
    document.getElementById("product-list");

const paginationContainer =
    document.getElementById("pagination");

// PRODUCTS PER PAGE
const PRODUCTS_PER_PAGE = 12;

// Change to 50 if you want 50 products per page.

let allProducts = [];
let currentPage = 1;


// =====================================
// SAFE HTML
// =====================================

function safeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);

}


// =====================================
// RANDOMIZE PRODUCTS
// =====================================

function shuffleProducts(products) {

    const shuffled = [...products];

    for (let i = shuffled.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [shuffled[i], shuffled[j]] =
            [shuffled[j], shuffled[i]];

    }

    return shuffled;

}

// =====================================
// SEARCH + FILTER SETTINGS
// =====================================

let activeSearchTerm = "";
let activeCategory = "all";


// =====================================
// GET FILTERED PRODUCTS
// =====================================

function getFilteredProducts() {

    return allProducts.filter(product => {

        // Search all product information
        const searchText = [
            product.name,
            product.category,
            product.description,
            product.id
        ].join(" ").toLowerCase();

        const matchesSearch =
            searchText.includes(activeSearchTerm);

        const category =
            String(product.category || "").trim().toLowerCase();

        const matchesCategory =
            activeCategory === "all" ||
            category === activeCategory;

        return matchesSearch && matchesCategory;

    });

}



// =====================================
// SHOP NOW BUTTON
// =====================================

function shopNow() {

    const productSection =
        document.getElementById("product-list");

    if (productSection) {

        productSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    }

}


// =====================================
// LOAD PRODUCTS
// =====================================

async function displayProducts() {

    try {

        productContainer.innerHTML =
            "<p>Loading products...</p>";

        const products = await getLankaCNCProducts();

        if (!products.length) {

            productContainer.innerHTML =
                "<p>No products available.</p>";

            return;

        }

        // RANDOM PRODUCT ORDER
        allProducts = shuffleProducts(products);

        currentPage = 1;

        // DISPLAY FIRST PAGE
        renderProducts();

    } catch (error) {

        console.error(error);

        productContainer.innerHTML =
            "<p>Products could not be loaded.</p>";

    }

}


// =====================================
// RENDER PRODUCTS
// =====================================

function renderProducts() {

    const filteredProducts = getFilteredProducts();

    const totalProducts = filteredProducts.length;

    const totalPages =
        Math.ceil(totalProducts / PRODUCTS_PER_PAGE);

    // Reset page if outside available range
    if (totalPages === 0) {
        currentPage = 1;
    } else if (currentPage > totalPages) {
        currentPage = totalPages;
    }

    const startIndex =
        (currentPage - 1) * PRODUCTS_PER_PAGE;

    const endIndex =
        Math.min(
            startIndex + PRODUCTS_PER_PAGE,
            totalProducts
        );

    const currentProducts =
        filteredProducts.slice(startIndex, endIndex);

 
    // =====================================
    // PRODUCT CARDS
    // =====================================

    productContainer.innerHTML =
        currentProducts.map(product => {

            const slug = createSlug(product.name);

            const image = safeHTML(product.image);
            const name = safeHTML(product.name);
            const category = safeHTML(product.category);

            const price = Number(product.price) || 0;

            const oldPrice =
                Number(product.oldPrice) || 0;

            const stock =
                Number(product.stock) || 0;


            // DISCOUNT
            const discountValue =
                Number(product.discount) || 0;

            const discountPercent =
                discountValue <= 1
                    ? Math.round(discountValue * 100)
                    : Math.round(discountValue);

            const discountBadge =
                discountPercent > 0
                    ? `<span class="discount">
                        -${discountPercent}% Off
                       </span>`
                    : "";


            return `

                <div class="card"

                    data-id="${safeHTML(product.id)}"
                    data-name="${name}"
                    data-price="${price}"
                    data-image="${image}"
                    data-category="${category}">

                    ${discountBadge}

                    <a href="product-details.html?product=${encodeURIComponent(slug)}">

                        <img
                            src="${image}"
                            alt="${name}"
                            loading="lazy"
                        >

                    </a>

                    <h3>${name}</h3>

                    <p class="category">
                        ${category}
                    </p>

                    <div class="price">

                        <strong>
                            Rs. ${price.toLocaleString()}
                        </strong>

                        ${
                            oldPrice > price
                                ? `<del>
                                    Rs. ${oldPrice.toLocaleString()}
                                   </del>`
                                : ""
                        }

                    </div>

                    <p class="stock">

                        ${stock > 0
                            ? "In Stock"
                            : "Out of Stock"}

                    </p>

                    <button
                        class="add-cart"

                        data-id="${safeHTML(product.id)}"
                        data-name="${name}"
                        data-price="${price}"
                        data-image="${image}"

                        ${stock <= 0 ? "disabled" : ""}>

                        Add To Cart

                    </button>

                </div>

            `;

        }).join("");


    // UPDATE PAGINATION
    renderPagination(totalProducts, totalPages);

}


// =====================================
// RENDER PAGINATION
// =====================================

function renderPagination(totalProducts, totalPages) {

    const start =
        (currentPage - 1) * PRODUCTS_PER_PAGE + 1;

    const end =
        Math.min(
            currentPage * PRODUCTS_PER_PAGE,
            totalProducts
        );

    let buttons = "";

    // PREVIOUS BUTTON
    buttons += `
        <button
            class="page-btn previous-btn"
            ${currentPage === 1 ? "disabled" : ""}
            onclick="changePage(${currentPage - 1})">

            ‹ Previous

        </button>
    `;


    // PAGE NUMBERS
    for (let i = 1; i <= totalPages; i++) {

        buttons += `

            <button

                class="page-btn ${currentPage === i ? "active" : ""}"

                onclick="changePage(${i})">

                ${i}

            </button>

        `;

    }


    // NEXT BUTTON
    buttons += `
        <button
            class="page-btn next-btn"
            ${currentPage === totalPages ? "disabled" : ""}
            onclick="changePage(${currentPage + 1})">

            Next ›

        </button>
    `;


    paginationContainer.innerHTML = `

        <div class="pagination-info">

            Showing ${start} - ${end}
            of ${totalProducts} items

        </div>

        <div class="pagination-buttons">

            ${buttons}

        </div>

    `;

}


// =====================================
// CHANGE PAGE
// =====================================

function changePage(page) {

    const filteredProducts = getFilteredProducts();

    const totalPages =
        Math.ceil(
            filteredProducts.length / PRODUCTS_PER_PAGE
        );

    if (page < 1 || page > totalPages) {
        return;
    }

    currentPage = page;

    renderProducts();

    productContainer.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}

// =====================================
// START
// =====================================

displayProducts();
