

// Categories Service
app.service("categoriesService", function ($http, ENV) {
	this.getCategories = function () {
		return $http.get(ENV.API_URL + "categories", { 
			headers: ENV.HEADER 
		});
	};

	this.getCategoryById = function (categoryId) {
		return $http.get(ENV.API_URL + "categories?id=eq." + categoryId, { 
			headers: ENV.HEADER 
		});
	};
});

// Home Controller
app.controller("HomeController", function ($scope, $sce, $http, $location, ENV, categoriesService, productService, cartService, userService, toastrService) {

    // Get logged-in user from localStorage (set by authController on login)
    var stored = localStorage.getItem("activeUser");
    $scope.currentUser = stored ? JSON.parse(stored) : null;

    // Promo bar
    $scope.promo = {
        text: "New customers save 25% + Free shipping over $50",
        code: "WELCOME25"
    };

    // Hero content — image fetched from Supabase storage
    $scope.hero = {
        title: $sce.trustAsHtml("Premium Health<br>Essentials at your<br>Doorstep"),
        subtitle: "Feel Your Best, Every Single Day. From trusted vitamins to personal care, we've got your wellness covered.",
        ctaText: "Shop Wellness",
        ctaLink: "#!/products",
        image: "https://lmqqwfgajkohdokznkrv.supabase.co/storage/v1/object/sign/uiImages/herohome2.png?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV9kNWM1NDg0Zi05ZmM3LTQ3MzUtYTI0YS1kMjZlMmNhYTkxMDciLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJ1aUltYWdlcy9oZXJvaG9tZTIucG5nIiwiaWF0IjoxNzcyNzU5NTk0LCJleHAiOjE4MDQyOTU1OTR9.nhMNUC8dYmjXai4tylEU1tNGVseaoo6Po-ZXB2id_7s"
    };

    // Satisfaction badge
    $scope.badge = {
        percent: 98,
        label: "Customer satisfaction rating",
        avatars: [
            { src: "images/avatar1.jpg", color: "#3BC1A8" },
            { src: "images/avatar2.jpg", color: "#249e94" },
            { src: "images/avatar3.jpg", color: "#0C7779" }
        ]
    };

    // FAQs
    $scope.faqs = [
        {
            question: "How quickly will I receive my order?",
            answer: "Most orders are delivered within 24-48 hours in major cities. We offer express delivery options for faster service. You'll receive a tracking number once your order ships.",
            open: false
        },
        {
            question: "Are all products 100% authentic?",
            answer: "Yes! Every product we sell is verified authentic and sourced directly from authorized distributors. We guarantee authenticity or your money back.",
            open: false
        },
        {
            question: "What is your return policy?",
            answer: "We offer a 30-day money-back guarantee on all products. If you're not satisfied, simply contact our support team and we'll process a full refund or replacement.",
            open: false
        },
        {
            question: "Do you offer international shipping?",
            answer: "Currently, we ship to most countries in Asia and Middle East. Shipping costs and delivery times vary by location. Check our shipping page for your specific area.",
            open: false
        },
        {
            question: "How can I track my order?",
            answer: "Once your order ships, you'll receive a tracking link via email. You can also check your order status anytime from your account dashboard.",
            open: false
        }
    ];

    // ─── Fetch Bestselling Products ───────────────────────────────────────────
    $scope.featuredProducts = [];
    $scope.featuredLoading = true;
    $scope.featuredError = null;

    productService.getBestsellers().then(
        function (response) {
            $scope.featuredProducts = response.data.slice(0, 4);
            $scope.featuredLoading = false;
        },
        function (error) {
            console.error("Error fetching bestsellers:", error);
            $scope.featuredError = "Failed to load featured products.";
            $scope.featuredLoading = false;
        }
    );

    // ─── Fetch Flash Sale Products ────────────────────────────────────────────
    $scope.flashSaleProducts = [];
    $scope.flashLoading = true;
    $scope.flashError = null;

    productService.getFlashSales().then(
        function (response) {
            // Calculate discount percentage relative to a synthetic original price
            // (original_price = price * 1.4, rounded to 2 decimals)
            $scope.flashSaleProducts = response.data.slice(0, 4).map(function (product) {
                var originalPrice = parseFloat((product.price * 1.4).toFixed(2));
                var discount = Math.round(((originalPrice - product.price) / originalPrice) * 100);
                return angular.extend({}, product, {
                    originalPrice: originalPrice,
                    discount: discount
                });
            });
            $scope.flashLoading = false;
        },
        function (error) {
            console.error("Error fetching flash sales:", error);
            $scope.flashError = "Failed to load flash sale products.";
            $scope.flashLoading = false;
        }
    );

    // ─── Fetch Categories ─────────────────────────────────────────────────────
    $scope.categories = [];
    $scope.categoriesLoading = true;
    $scope.categoriesError = null;

    categoriesService.getCategories().then(
        function (response) {
            $scope.categories = response.data;
            $scope.categoriesLoading = false;
        },
        function (error) {
            console.error("Error fetching categories:", error);
            $scope.categoriesError = error;
            $scope.categoriesLoading = false;
            $scope.categories = [];
        }
    );

    // ─── Navigate to product detail ───────────────────────────────────────────
    $scope.viewProduct = function (productId) {
        window.location.href = "#!/product/" + productId;
    };

    $scope.addToCart = function (product) {
    if (!product || product.stock === 0) return;

    var user = userService.activeUser;
    if (!user) {
        toastrService.info("Please log in to add items to your cart.");
        $location.path("/auth");
        return;
    }

    cartService.addItem(user.id, product.id, 1).then(
        function () {
            toastrService.success(product.name + " added to cart.");
        },
        function (err) {
            console.error("Add to cart failed:", err);
            toastrService.error("Failed to add item. Please try again.");
        }
    );
};
});
