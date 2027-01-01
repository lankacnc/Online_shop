/* ==========================================
   LANKACNC - PROFESSIONAL PRODUCT DETAILS
   Google Sheets + Gallery + Cart + SEO
========================================== */

let currentProduct = null;
let selectedOption = null;
let productImages = [];

// ==========================================
// GET PRODUCT FROM URL
// ==========================================

const urlParams = new URLSearchParams(window.location.search);
const productSlug = urlParams.get("product");

const productContainer =
    document.getElementById("product-details");

// ==========================================
// HTML SECURITY
// ==========================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);

}

// ==========================================
// SAFE URL
// ==========================================

function safeURL(value) {

    const url = String(value || "").trim();

    if (
        /^https?:\/\//i.test(url) ||
        /^images\//i.test(url) ||
        /^manuals\//i.test(url)
    ) {
        return url;
    }

    return "";

}

// ==========================================
// PARSE JSON DATA
// Supports arrays and JSON strings
// ==========================================

function parseProductData(value) {

    if (Array.isArray(value)) {
        return value;
    }

    if (typeof value === "string") {

        try {

            const parsed = JSON.parse(value);

            return Array.isArray(parsed)
                ? parsed
                : [];

        } catch (error) {

            return [];

        }

    }

    return [];

}

// ==========================================
// FORMAT PRICE
// ==========================================

function formatPrice(value) {

    return Number(value || 0).toLocaleString("en-US");

}

// ==========================================
// PRODUCT IMAGES
// ==========================================

function getProductImages(product) {

    let images = [];

    // Main image

    if (product.image) {
        images.push(product.image);
    }

    // Additional images

    let extraImages = product.images || [];

    if (typeof extraImages === "string") {

        try {

            extraImages = JSON.parse(extraImages);

        } catch (error) {

            extraImages = extraImages
                .split(/[\n,]+/)
                .map(url => url.trim());

        }

    }

    if (Array.isArray(extraImages)) {

        images.push(...extraImages);

    }

    // Remove invalid and duplicate images

    return [...new Set(

        images
            .map(url => safeURL(url))
            .filter(Boolean)

    )];

}

// ==========================================
// SHOW LOADING ANIMATION
// ==========================================

function showProductLoading() {

    if (!productContainer) return;

    productContainer.innerHTML = `

        <div class="product-loading">

            <div class="loading-spinner"></div>

            <h3>Loading Product Details</h3>

            <p>
                Please wait while we load product information...
            </p>

            <div class="loading-progress">
                <span></span>
            </div>

        </div>

    `;

}

// ==========================================
// LOAD PRODUCT
// ==========================================

async function loadProductDetails() {

    try {

        if (!productContainer) {
            throw new Error("Product container not found.");
        }

        showProductLoading();

        if (!productSlug) {
            throw new Error("Product link is missing.");
        }

        // Only ONE API call

        if (typeof getLankaCNCProducts !== "function") {
            throw new Error("Product API function not found.");
        }

        const products = await getLankaCNCProducts();

        if (!Array.isArray(products)) {
            throw new Error("Unable to load product data.");
        }

        currentProduct = products.find(product =>

            createSlug(product.name) === productSlug

        );

        if (!currentProduct) {
            throw new Error("Product not found.");
        }

        // Load images

        productImages = getProductImages(currentProduct);

        // Render product

        renderProductDetails();

    } catch (error) {

        console.error("LankaCNC Product Error:", error);

        if (productContainer) {

            productContainer.innerHTML = `

                <div class="product-error">

                    <h2>Product Not Found</h2>

                    <p>${escapeHTML(error.message)}</p>

                    <a href="index.html">
                        Back to Products
                    </a>

                </div>

            `;

        }

    }

}

// ==========================================
// GET PRODUCT OPTIONS
// ==========================================

function getProductOptions(product) {

    return parseProductData(product.options);

}

// ==========================================
// GET CURRENT PRICE
// ==========================================

function getCurrentPrice() {

    if (selectedOption) {

        return Number(selectedOption.price) || 0;

    }

    return Number(currentProduct?.price) || 0;

}

// ==========================================
// GET CURRENT STOCK
// ==========================================

function getCurrentStock() {

    if (!currentProduct) return 0;

    const rawStock = selectedOption
        ? selectedOption.stock ?? currentProduct.stock
        : currentProduct.stock;

    // Missing stock field means stock is not specified.
    // Do not incorrectly mark such products as out of stock.

    if (
        rawStock === undefined ||
        rawStock === null ||
        String(rawStock).trim() === ""
    ) {
        return Infinity;
    }

    const stock = Number(rawStock);

    return Number.isFinite(stock)
        ? Math.max(0, stock)
        : Infinity;

}

// ==========================================
// GET STOCK TEXT (HIDE STOCK NUMBER)
// ==========================================

function getStockText() {

    const stock = getCurrentStock();

    if (stock === Infinity) {
        return "In Stock";
    }

    return stock > 0
        ? "In Stock"
        : "Out of Stock";

}

// ==========================================
// RENDER PRODUCT DETAILS
// ==========================================

function renderProductDetails() {

    const product = currentProduct;

    const image = productImages[0] || "images/no-image.png";

    const options = getProductOptions(product);

    selectedOption = options.length
        ? options[0]
        : null;

    const oldPrice = Number(product.oldPrice) || 0;

    const currentPrice = getCurrentPrice();

    const discount = Number(product.discount) || 0;

    const rating = product.rating || "★★★★★";

    const manual1 = safeURL(product.manualPdf1);

    const manual2 = safeURL(product.manualPdf2);

    // Optional features and specifications

    const features = parseProductData(product.features);

    const specifications = parseProductData(
        product.specifications
    );

    productContainer.innerHTML = `

        <div class="product-details">

            <!-- IMAGE GALLERY -->

            <div class="product-details-image">

                <div class="main-product-image">

                    <img
                        src="${escapeHTML(image)}"
                        alt="${escapeHTML(product.name)}"
                        id="details-image"
                    >

                </div>

                ${
                    productImages.length > 1
                    ? `

                        <div class="product-image-thumbnails">

                            ${productImages.map((url, index) => `

                                <button
                                    type="button"
                                    class="product-thumbnail ${index === 0 ? "active" : ""}"
                                    data-image-index="${index}"
                                    aria-label="View product image ${index + 1}"
                                >

                                    <img
                                        src="${escapeHTML(url)}"
                                        alt="${escapeHTML(product.name)} image ${index + 1}"
                                    >

                                </button>

                            `).join("")}

                        </div>

                    `
                    : ""
                }

            </div>

            <!-- PRODUCT INFORMATION -->

            <div class="product-details-info">

                <h1>
                    ${escapeHTML(product.name)}
                </h1>

                <p class="product-category">
                    ${escapeHTML(product.category || "")}
                </p>

                <div class="product-rating">
                    ${escapeHTML(rating)}
                </div>

                ${
                    discount > 0
                    ? `
                        <div class="product-discount">
                            ${discount <= 1
                                ? Math.round(discount * 100)
                                : Math.round(discount)
                            }% Off
                        </div>
                    `
                    : ""
                }

                <!-- PRICE -->

                <div class="product-details-price">

                    ${
                        oldPrice > currentPrice
                        ? `
                            <del>
                                Rs. ${formatPrice(oldPrice)}
                            </del>
                        `
                        : ""
                    }

                    <strong id="details-price">
                        Rs. ${formatPrice(currentPrice)}
                    </strong>

                </div>

                <!-- OPTIONS -->

                ${
                    options.length
                    ? `

                        <div class="product-option-box">

                            <label for="details-option">
                                Select Size / Option
                            </label>

                            <select id="details-option">

                                ${options.map((option, index) => `

                                    <option value="${index}">

                                        ${escapeHTML(option.size || option.name || "Option " + (index + 1))}
                                        - Rs. ${formatPrice(option.price)}

                                    </option>

                                `).join("")}

                            </select>

                        </div>

                    `
                    : ""
                }

                <!-- STOCK -->

                <div
                    class="product-stock"
                    id="details-stock"
                ></div>

                <!-- PRODUCT MANUALS -->

                ${
                    manual1 || manual2
                    ? `

                        <div class="product-manuals">

                            ${
                                manual1
                                ? `
                                    <a
                                        href="${escapeHTML(manual1)}"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        class="manual-download"
                                    >
                                        <i class="fa-solid fa-file-pdf"></i>
                                        View / Download Manual 1
                                    </a>
                                `
                                : ""
                            }

                            ${
                                manual2
                                ? `
                                    <a
                                        href="${escapeHTML(manual2)}"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        class="manual-download"
                                    >
                                        <i class="fa-solid fa-file-pdf"></i>
                                        View / Download Manual 2
                                    </a>
                                `
                                : ""
                            }

                        </div>

                    `
                    : ""
                }

                <!-- QUANTITY -->

                <div class="product-quantity">

                    <label for="details-quantity">
                        Quantity
                    </label>

                    <div class="quantity-controls">

                        <button
                            type="button"
                            id="quantity-minus"
                            aria-label="Decrease quantity"
                        >
                            −
                        </button>

                        <input
                            type="number"
                            id="details-quantity"
                            value="1"
                            min="1"
                            step="1"
                            inputmode="numeric"
                        >

                        <button
                            type="button"
                            id="quantity-plus"
                            aria-label="Increase quantity"
                        >
                            +
                        </button>

                    </div>

                </div>

                <!-- TOTAL -->

                <div
                    class="product-total"
                    id="product-total"
                >
                    Rs. ${formatPrice(currentPrice)}
                </div>

                <!-- ADD TO CART -->

                <button
                    type="button"
                    id="details-add-cart"
                    class="add-cart"
                >

                    <i class="fa-solid fa-cart-shopping"></i>
                    Add To Cart

                </button>

            </div>

        </div>

        <!-- DESCRIPTION -->

        <div class="product-description">

            <h3>Product Description</h3>

            <div class="description-content">${escapeHTML(
                product.description ||
                "No description available."
            )}</div>

        </div>

        <!-- KEY FEATURES -->

        ${
            features.length
            ? `

                <div class="product-description">

                    <h3>Key Features</h3>

                    <ul class="product-feature-list">

                        ${features.map(feature => `

                            <li>
                                ${escapeHTML(
                                    typeof feature === "object"
                                        ? feature.name || feature.value || ""
                                        : feature
                                )}
                            </li>

                        `).join("")}

                    </ul>

                </div>

            `
            : ""
        }

        <!-- SPECIFICATIONS -->

        ${
            specifications.length
            ? `

                <div class="product-specifications">

                    <h3>Product Specifications</h3>

                    <table>

                        <tbody>

                            ${specifications.map(spec => `

                                <tr>

                                    <td>
                                        ${escapeHTML(spec.name || spec.key || "")}
                                    </td>

                                    <td>
                                        ${escapeHTML(spec.value || "")}
                                    </td>

                                </tr>

                            `).join("")}

                        </tbody>

                    </table>

                </div>

            `
            : ""
        }

    `;

    // Initialize product events

    initializeProductGallery();

    initializeProductEvents();

    updateProductOptionDisplay();

    updateProductSEO(product);

}

// ==========================================
// PRODUCT IMAGE GALLERY
// ==========================================

function initializeProductGallery() {

    const mainImage =
        document.getElementById("details-image");

    const thumbnails =
        document.querySelectorAll(".product-thumbnail");

    if (!mainImage) return;

    // Main image error handling

    mainImage.onerror = function () {

        this.onerror = null;

        this.src = "images/no-image.png";

    };

    // Thumbnail click

    thumbnails.forEach(button => {

        button.addEventListener("click", () => {

            const index =
                Number(button.dataset.imageIndex);

            if (!productImages[index]) return;

            mainImage.src = productImages[index];

            thumbnails.forEach(item => {

                item.classList.remove("active");

            });

            button.classList.add("active");

        });

    });

    // Thumbnail image error handling

    thumbnails.forEach(button => {

        const img = button.querySelector("img");

        if (img) {

            img.onerror = function () {

                this.onerror = null;

                this.src = "images/no-image.png";

            };

        }

    });

}

// ==========================================
// INITIALIZE PRODUCT EVENTS
// ==========================================

function initializeProductEvents() {

    const optionSelect =
        document.getElementById("details-option");

    const quantityInput =
        document.getElementById("details-quantity");

    const minusButton =
        document.getElementById("quantity-minus");

    const plusButton =
        document.getElementById("quantity-plus");

    const addButton =
        document.getElementById("details-add-cart");

    // OPTION CHANGE

    if (optionSelect) {

        optionSelect.addEventListener("change", () => {

            const index = Number(optionSelect.value);

            const options = getProductOptions(currentProduct);

            selectedOption = options[index] || null;

            quantityInput.value = 1;

            updateProductOptionDisplay();

            updateProductSEO(currentProduct);

        });

    }

    // QUANTITY MINUS

    minusButton.addEventListener("click", () => {

        let quantity = Number(quantityInput.value) || 1;

        if (quantity > 1) {

            quantityInput.value = quantity - 1;

            updateProductTotal();

        }

    });

    // QUANTITY PLUS

    plusButton.addEventListener("click", () => {

        let quantity = Number(quantityInput.value) || 1;

        const stock = getCurrentStock();

        if (quantity < stock) {

            quantityInput.value = quantity + 1;

            updateProductTotal();

        } else {

            alert("Maximum available stock reached.");

        }

    });

    // MANUAL QUANTITY INPUT

    quantityInput.addEventListener("input", updateProductTotal);

    quantityInput.addEventListener("change", updateProductTotal);

    // ADD TO CART

    addButton.addEventListener("click", addProductToCart);

}

// ==========================================
// UPDATE PRICE AND STOCK
// ==========================================

function updateProductOptionDisplay() {

    if (!currentProduct) return;

    const price = getCurrentPrice();

    const stock = getCurrentStock();

    const priceElement =
        document.getElementById("details-price");

    const stockElement =
        document.getElementById("details-stock");

    const addButton =
        document.getElementById("details-add-cart");

    if (priceElement) {

        priceElement.textContent =
            "Rs. " + formatPrice(price);

    }

    if (stockElement) {

        stockElement.textContent = getStockText();

        stockElement.classList.toggle(
            "out-of-stock",
            stock <= 0
        );

    }

    if (addButton) {

        addButton.disabled = stock <= 0;

    }

    updateProductTotal();

}

// ==========================================
// UPDATE TOTAL PRICE
// ==========================================

function updateProductTotal() {

    if (!currentProduct) return;

    const quantityInput =
        document.getElementById("details-quantity");

    const totalElement =
        document.getElementById("product-total");

    if (!quantityInput || !totalElement) return;

    let quantity = Number(quantityInput.value);

    const stock = getCurrentStock();

    const price = getCurrentPrice();

    if (!Number.isInteger(quantity) || quantity < 1) {

        quantity = 1;

    }

    if (stock !== Infinity && quantity > stock) {

        quantity = stock;

    }

    quantityInput.value = quantity;

    const total = price * quantity;

    totalElement.textContent =
        "Rs. " + formatPrice(total);

}

// ==========================================
// ADD PRODUCT TO CART
// ==========================================

function addProductToCart() {

    if (!currentProduct) return;

    const quantityInput =
        document.getElementById("details-quantity");

    const quantity = Number(quantityInput.value);

    const stock = getCurrentStock();

    const price = getCurrentPrice();

    if (!Number.isInteger(quantity) || quantity < 1) {

        alert("Please enter a valid quantity.");

        return;

    }

    if (quantity > stock) {

        alert("Sorry! Requested quantity is not available.");

        return;

    }

    if (stock <= 0) {

        alert("Sorry! This product is out of stock.");

        return;

    }

    let cart = [];

    try {

        cart = JSON.parse(
            localStorage.getItem("cart") || "[]"
        );

        if (!Array.isArray(cart)) {
            cart = [];
        }

    } catch (error) {

        cart = [];

    }

    const size = selectedOption
        ? selectedOption.size || selectedOption.name || ""
        : "";

    // Find existing product with same option

    const existingProduct = cart.find(item =>

        String(item.id) === String(currentProduct.id) &&

        String(item.size || "") === String(size)

    );

    if (existingProduct) {

        const newQuantity =
            Number(existingProduct.quantity || 0) + quantity;

        if (newQuantity > stock) {

            alert("Not enough stock available.");

            return;

        }

        existingProduct.quantity = newQuantity;

        existingProduct.price = price;

        existingProduct.name = currentProduct.name;

        existingProduct.image = productImages[0] || "";

    } else {

        cart.push({

            id: currentProduct.id,

            name: currentProduct.name,

            price: price,

            image: productImages[0] || "",

            images: productImages,

            size: size,

            quantity: quantity

        });

    }

    // SAVE CART

    try {

        localStorage.setItem(
            "cart",
            JSON.stringify(cart)
        );

    } catch (error) {

        alert("Unable to save cart. Please check browser storage.");

        console.error(error);

        return;

    }

    // Update cart count if homepage function exists

    if (typeof updateCartCount === "function") {

        updateCartCount();

    }

    alert("Product added to cart successfully!");

    window.location.href = "cart.html";

}

// ==========================================
// SEO INFORMATION
// ==========================================

function updateProductSEO(product) {

    const pageURL = window.location.href;

    const images = getProductImages(product);

    const imageURL = images[0] || "";

    document.title =
        product.name + " | LankaCNC.LK";

    const description =
        String(product.description || "")
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 300) ||
        "Buy " + product.name + " from LankaCNC Sri Lanka.";

    // META DESCRIPTION

    let metaDescription =
        document.querySelector('meta[name="description"]');

    if (!metaDescription) {

        metaDescription = document.createElement("meta");

        metaDescription.name = "description";

        document.head.appendChild(metaDescription);

    }

    metaDescription.content = description;

    // CANONICAL URL

    let canonical =
        document.getElementById("canonical-url");

    if (!canonical) {

        canonical = document.createElement("link");

        canonical.id = "canonical-url";

        canonical.rel = "canonical";

        document.head.appendChild(canonical);

    }

    canonical.href = pageURL;

    // OPEN GRAPH

    function setMeta(property, content) {

        let element = document.querySelector(
            `meta[property="${property}"]`
        );

        if (!element) {

            element = document.createElement("meta");

            element.setAttribute("property", property);

            document.head.appendChild(element);

        }

        element.content = content;

    }

    setMeta("og:title", product.name);

    setMeta("og:description", description);

    setMeta("og:url", pageURL);

    setMeta("og:type", "product");

    if (imageURL) {

        setMeta(
            "og:image",
            new URL(imageURL, window.location.href).href
        );

    }

    // PRODUCT STRUCTURED DATA

    const schema = {

        "@context": "https://schema.org",

        "@type": "Product",

        "name": product.name,

        "image": images.map(url =>

            new URL(url, window.location.href).href

        ),

        "description": description,

        "sku": String(product.id),

        "brand": {

            "@type": "Brand",

            "name": "LankaCNC"

        },

        "offers": {

            "@type": "Offer",

            "url": pageURL,

            "priceCurrency": "LKR",

            "price": String(getCurrentPrice()),

            "availability": getCurrentStock() > 0

                ? "https://schema.org/InStock"

                : "https://schema.org/OutOfStock"

        }

    };

    let schemaElement =
        document.getElementById("product-schema");

    if (!schemaElement) {

        schemaElement = document.createElement("script");

        schemaElement.id = "product-schema";

        schemaElement.type = "application/ld+json";

        document.head.appendChild(schemaElement);

    }

    schemaElement.textContent =
        JSON.stringify(schema);

}

// ==========================================
// START PRODUCT DETAILS
// ==========================================

loadProductDetails();                
