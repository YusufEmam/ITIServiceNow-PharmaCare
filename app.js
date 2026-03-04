var app = angular.module("myApp", ["ngRoute"]);

// app.config(function($routeProvider){
//     $routeProvider
//     .when('/product/:id',{
//         templateUrl:'views/product.html',
//         controller:'ProductController'
//     }).otherwise({
//         redirectTo:'/product/101'
//     })
// })

app.config(function ($routeProvider) {
	$routeProvider
		.when("/auth", {
			templateUrl: "views/auth.html",
			controller: "authController",
		})
		.otherwise({
			redirectTo: "/",
		});
});
