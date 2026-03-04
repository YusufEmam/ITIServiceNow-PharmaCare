app.directive('appNavbar', function () {
    return {
        templateUrl: 'directives/navbar1.html',
        controller: function ($scope, $location) {
            $scope.menuOpen = false;
            $scope.isActive = function (path) { return $location.path() === path; };
            $scope.toggleMenu = function () { $scope.menuOpen = !$scope.menuOpen; };
            $scope.closeMenu = function () { $scope.menuOpen = false; };
        }
    };
});