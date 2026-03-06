var app = angular.module("myApp", ["ngRoute"]);
app.config(function($routeProvider) {
    $routeProvider
    .when('/', {
        templateUrl: 'views/home.html',
        controller: 'HomeController'
    })
    
    .when("/auth", {
			templateUrl: "views/auth.html",
			controller: "authController",
		})
    .when('/about', {
        templateUrl: 'views/about.html',
        controller: 'AboutController'
    })
    .when("/", {
    templateUrl: "views/home.html",
    controller: "HomeController"
}).otherwise({ redirectTo: '/' });
});
