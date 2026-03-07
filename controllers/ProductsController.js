app.controller("ProductsController", function ($scope, $location, productService) {

    // ── State ──────────────────────────────────────────────────────────────
    $scope.products         = [];
    $scope.filteredProducts = [];
    $scope.categories       = [];
    $scope.loading          = true;
    $scope.error            = null;
    $scope.selectedProduct  = null;

    $scope.searchQuery      = "";
    $scope.selectedCategory = "";
    $scope.sortOption       = "name_asc";

    $scope.currentPage = 1;
    $scope.pageSize    = 12;
    $scope.totalPages  = 1;
    $scope.pages       = [];

    // ── Init ───────────────────────────────────────────────────────────────
    function init() {
        var params = $location.search();
        if (params.category) $scope.selectedCategory = params.category;
        if (params.search)   $scope.searchQuery      = params.search;

        loadCategories();
        loadProducts();
    }

    function loadCategories() {
        productService.getCategories().then(
            function (res) { $scope.categories = res.data; },
            function (err) { console.error("Categories fetch failed:", err); }
        );
    }

    function loadProducts() {
        $scope.loading = true;
        $scope.error   = null;

        productService.getAllMedicines().then(
            function (res) {
                $scope.products = res.data.filter(function (p) { return !p.is_deleted; });
                $scope.loading  = false;
                applyFilters();
            },
            function (err) {
                console.error("Products fetch failed:", err);
                $scope.error   = "Failed to load products. Please try again.";
                $scope.loading = false;
            }
        );
    }

    // ── Filter + Sort + Paginate ───────────────────────────────────────────
    function applyFilters() {
        var result = $scope.products.slice();

        if ($scope.searchQuery && $scope.searchQuery.trim() !== "") {
            var q = $scope.searchQuery.trim().toLowerCase();
            result = result.filter(function (p) {
                return p.name.toLowerCase().indexOf(q) !== -1 ||
                       (p.description && p.description.toLowerCase().indexOf(q) !== -1);
            });
        }

        if ($scope.selectedCategory !== "") {
            result = result.filter(function (p) {
                return String(p.category_id) === String($scope.selectedCategory);
            });
        }

        result.sort(function (a, b) {
            switch ($scope.sortOption) {
                case "name_asc":   return a.name.localeCompare(b.name);
                case "name_desc":  return b.name.localeCompare(a.name);
                case "price_asc":  return a.price - b.price;
                case "price_desc": return b.price - a.price;
                default:           return 0;
            }
        });

        $scope.totalResults = result.length;
        $scope.totalPages   = Math.max(1, Math.ceil(result.length / $scope.pageSize));
        $scope.currentPage  = Math.min($scope.currentPage, $scope.totalPages);
        $scope.buildPageRange();

        var start = ($scope.currentPage - 1) * $scope.pageSize;
        $scope.filteredProducts = result.slice(start, start + $scope.pageSize);

        $location.search({
            category: $scope.selectedCategory || null,
            search:   $scope.searchQuery      || null
        });
    }

    $scope.buildPageRange = function () {
        var pages = [];
        var total = $scope.totalPages;
        var cur   = $scope.currentPage;
        var delta = 2;

        for (var i = 1; i <= total; i++) {
            if (i === 1 || i === total || (i >= cur - delta && i <= cur + delta)) {
                pages.push(i);
            } else if (pages[pages.length - 1] !== "...") {
                pages.push("...");
            }
        }
        $scope.pages = pages;
    };

    // ── Modal ──────────────────────────────────────────────────────────────
    $scope.openModal = function (product) {
        $scope.selectedProduct = product;
        var modal = new bootstrap.Modal(document.getElementById("productModal"));
        modal.show();
    };

    // ── Cart ───────────────────────────────────────────────────────────────
    $scope.addToCart = function (product) {
        if (!product || product.stock === 0) return;
        // Wire up to your cart service here
        console.log("Add to cart:", product.id, product.name);
    };

    // ── Filter actions ─────────────────────────────────────────────────────
    $scope.onSearchChange   = function () { $scope.currentPage = 1; applyFilters(); };
    $scope.clearSearch      = function () { $scope.searchQuery = ""; $scope.currentPage = 1; applyFilters(); };
    $scope.onCategoryChange = function () { $scope.currentPage = 1; applyFilters(); };
    $scope.onSortChange     = function () { $scope.currentPage = 1; applyFilters(); };

    $scope.clearFilters = function () {
        $scope.searchQuery      = "";
        $scope.selectedCategory = "";
        $scope.sortOption       = "name_asc";
        $scope.currentPage      = 1;
        applyFilters();
    };

    // ── Pagination ─────────────────────────────────────────────────────────
    $scope.goToPage = function (page) {
        if (page === "..." || page < 1 || page > $scope.totalPages) return;
        $scope.currentPage = page;
        applyFilters();
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    $scope.prevPage = function () { $scope.goToPage($scope.currentPage - 1); };
    $scope.nextPage = function () { $scope.goToPage($scope.currentPage + 1); };

    // ── Helpers ────────────────────────────────────────────────────────────
    $scope.hasActiveFilters = function () {
        return $scope.searchQuery !== "" || $scope.selectedCategory !== "";
    };

    $scope.getCategoryName = function (categoryId) {
        var cat = $scope.categories.find(function (c) {
            return String(c.id) === String(categoryId);
        });
        return cat ? cat.name : "";
    };

    init();
});