app.controller("searchbarController", function ($scope) {
    var stored = localStorage.getItem("activeUser");
    var user = stored ? JSON.parse(stored) : null;

    if (user) {
        var nameParts = user.name.trim().split(" ");
        user.initials = nameParts.map(function (n) { return n[0].toUpperCase(); }).join("").slice(0, 2);
        $scope.currentUser = user;
    } else {
        $scope.currentUser = null;
    }

    $scope.deliveryCity = "Cairo";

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

    document.addEventListener("click", function () {
        $scope.$apply(function () {
            $scope.dropdownOpen = false;
        });
    });

});