var app = angular.module("myApp", ["ngRoute"]);
app.config(function ($routeProvider) {
    $routeProvider
        .when("/", {
            templateUrl: "views/home.html",
            controller: "HomeController",
        })
        .when("/auth", {
            templateUrl: "views/auth.html",
            controller: "authController",
        })
        .when("/about", {
            templateUrl: "views/about.html",
            controller: "AboutController",
        })
        .when("/products", {
            templateUrl: "views/products.html",
            controller: "ProductsController",
        })
        .when("/admin/", {
            templateUrl: "views/admin panel/adminHome.html",
            controller: "adminHomeController",
        })
        .when('/cart', {
            templateUrl: 'views/cart.html',
            controller: 'CartController'
        })
        .when("/admin/customers", {
            templateUrl: "views/admin panel/customersManagement.html",
            controller: "customersManagementController",
        })
        .when("/admin/orders", {
            templateUrl: "views/admin panel/ordersManagement.html",
            controller: "ordersManagementController",
        })
        .when("/admin/medicines", {
            templateUrl: "views/admin panel/medicinesManagement.html",
            controller: "medicinesManagementController",
        })
        .otherwise({ redirectTo: "/" });
});
