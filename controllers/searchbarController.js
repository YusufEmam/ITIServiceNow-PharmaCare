app.controller("searchbarController", function ($scope) {

    // Get logged-in user from localStorage
    var stored = localStorage.getItem("activeUser");
    var user = stored ? JSON.parse(stored) : null;

    if (user) {
        // Build initials from name e.g. "Jacob Jones" -> "JJ"
        var nameParts = user.name.trim().split(" ");
        user.initials = nameParts.map(function (n) { return n[0].toUpperCase(); }).join("").slice(0, 2);
        $scope.currentUser = user;
    } else {
        $scope.currentUser = null;
    }

    // Delivery city
    $scope.deliveryCity = "Cairo";

    // Category dropdown
    $scope.categories = [
        "All Categories",
        "Vitamins & Supplements",
        "Pain Relief",
        "Cold & Flu",
        "Skin Care",
        "Baby & Child",
        "Medical Devices"
    ];
    $scope.selectedCategory = "All Categories";
    $scope.dropdownOpen = false;

    $scope.toggleDropdown = function () {
        $scope.dropdownOpen = !$scope.dropdownOpen;
    };

    $scope.selectCategory = function (cat, $event) {
        $event.stopPropagation();
        $scope.selectedCategory = cat;
        $scope.dropdownOpen = false;
    };

    // Close dropdown when clicking outside
    document.addEventListener("click", function () {
        $scope.$apply(function () {
            $scope.dropdownOpen = false;
        });
    });

});