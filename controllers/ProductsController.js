app.controller("ProductsController", function ($scope, $location, productService, cartService, userService, toastrService) {

    $scope.products         = [];
    $scope.filteredProducts = [];
    $scope.categories       = [];
    $scope.loading          = true;
    $scope.error            = null;
    $scope.selectedProduct  = null;

    $scope.searchQuery      = "";
    $scope.selectedCategory = "";
    $scope.sortOption       = "name_asc";
    var searchTimeout = null;

    $scope.currentPage = 1;
    $scope.pageSize    = 12;
    $scope.totalPages  = 1;
    $scope.pages       = [];

    // cartQty[productId] = qty in cart (0 = not in cart)
    $scope.cartQty = {};

    // ── Init ───────────────────────────────────────────────────────────────
    function init() {
        var params = $location.search();
        if (params.category) $scope.selectedCategory = params.category;
        if (params.search)   $scope.searchQuery      = params.search;

        loadCategories();
        loadProducts();

        var user = userService.activeUser;
        if (user) { loadCartQtys(user.id); }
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

    // ── Cart ───────────────────────────────────────────────────────────────
    function loadCartQtys(userId) {
        cartService.getCartItems(userId).then(function (res) {
            var map = {};
            res.data.forEach(function (item) { map[item.medicine_id] = item.quantity; });
            $scope.cartQty = map;
        });
    }

    $scope.addToCart = function (product) {
        if (!product || product.stock === 0) return;

        var user = userService.activeUser;
        if (!user) {
            toastrService.info("Please log in to add items to your cart.");
            $location.path("/auth");
            return;
        }

        $scope.cartQty[product.id] = 1;  // optimistic
        cartService.addItem(user.id, product.id, 1).then(
            function () { toastrService.success(product.name + " added to cart."); },
            function (err) {
                console.error("Add to cart failed:", err);
                $scope.cartQty[product.id] = 0;
                toastrService.error("Failed to add item. Please try again.");
            }
        );
    };

    $scope.changeQty = function (product, delta) {
        var user = userService.activeUser;
        if (!user) return;

        var current = $scope.cartQty[product.id] || 0;
        var newQty  = current + delta;

        if (newQty <= 0) {
            cartService.getCartItems(user.id).then(function (res) {
                var item = res.data.find(function (i) { return i.medicine_id === product.id; });
                if (!item) return;
                cartService.removeItem(item.id).then(function () {
                    $scope.cartQty[product.id] = 0;
                });
            });
        } else if (newQty > product.stock) {
            toastrService.warning("Only " + product.stock + " units available.");
        } else {
            $scope.cartQty[product.id] = newQty;  // optimistic
            cartService.getCartItems(user.id).then(function (res) {
                var item = res.data.find(function (i) { return i.medicine_id === product.id; });
                if (!item) return;
                cartService.updateQuantity(item.id, newQty).then(null, function () {
                    $scope.cartQty[product.id] = current;
                    toastrService.error("Failed to update quantity.");
                });
            });
        }
    };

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

    // ── Filter actions ─────────────────────────────────────────────────────
    $scope.onSearchChange = function () {
        if (searchTimeout) clearTimeout(searchTimeout);
        searchTimeout = setTimeout(function () {
            $scope.currentPage = 1;
            $scope.$apply(function () { applyFilters(); });
        }, 400);
    };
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