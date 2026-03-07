app.controller("medicinesManagementController", function ($scope, $timeout) {
	$scope.search = "";
	$scope.catFilter = "";
	$scope.deletedFilter = "";
	$scope.categories = [
		"Antibiotic",
		"Analgesic",
		"NSAID",
		"Diabetes",
		"Cardiac",
		"Gastric",
		"Antihistamine",
		"Respiratory",
		"Vitamin",
		"Other",
	];
	$scope.selectedMed = null;
	$scope.editMode = false;
	$scope.form = {};
	$scope.formError = "";
	$scope.toasts = [];

	var medsList = [
		{
			name: "Amoxicillin 500mg",
			category: "Antibiotic",
			manufacturer: "MedPharma",
			price: 8.99,
			stock: 200,
			description: "Broad-spectrum antibiotic for bacterial infections.",
			img_url: "",
			tag: "Prescription",
			is_deleted: false,
		},
		{
			name: "Paracetamol 500mg",
			category: "Analgesic",
			manufacturer: "HealthCo",
			price: 3.49,
			stock: 500,
			description: "Common pain reliever and fever reducer.",
			img_url: "",
			tag: "Popular",
			is_deleted: false,
		},
		{
			name: "Ibuprofen 400mg",
			category: "NSAID",
			manufacturer: "GenPharm",
			price: 5.25,
			stock: 320,
			description: "Anti-inflammatory for pain and swelling.",
			img_url: "",
			tag: "",
			is_deleted: false,
		},
		{
			name: "Metformin 850mg",
			category: "Diabetes",
			manufacturer: "BioMed",
			price: 12.0,
			stock: 150,
			description: "Oral medication for type 2 diabetes management.",
			img_url: "",
			tag: "Prescription",
			is_deleted: false,
		},
		{
			name: "Atorvastatin 20mg",
			category: "Cardiac",
			manufacturer: "CardioLab",
			price: 18.5,
			stock: 90,
			description: "Lowers cholesterol and triglycerides.",
			img_url: "",
			tag: "",
			is_deleted: true,
		},
		{
			name: "Omeprazole 20mg",
			category: "Gastric",
			manufacturer: "GastroPlus",
			price: 7.75,
			stock: 180,
			description: "Reduces stomach acid for GERD treatment.",
			img_url: "",
			tag: "Sale",
			is_deleted: false,
		},
		{
			name: "Cetirizine 10mg",
			category: "Antihistamine",
			manufacturer: "AllerFree",
			price: 4.5,
			stock: 400,
			description: "Relieves allergy symptoms like sneezing.",
			img_url: "",
			tag: "",
			is_deleted: false,
		},
		{
			name: "Azithromycin 250mg",
			category: "Antibiotic",
			manufacturer: "MedPharma",
			price: 14.99,
			stock: 120,
			description: "Used for respiratory and skin infections.",
			img_url: "",
			tag: "New",
			is_deleted: false,
		},
		{
			name: "Losartan 50mg",
			category: "Cardiac",
			manufacturer: "CardioLab",
			price: 10.25,
			stock: 210,
			description: "Treats high blood pressure (hypertension).",
			img_url: "",
			tag: "",
			is_deleted: false,
		},
		{
			name: "Salbutamol Inhaler",
			category: "Respiratory",
			manufacturer: "BreathEase",
			price: 22.0,
			stock: 60,
			description: "Relieves asthma and bronchospasm symptoms.",
			img_url: "",
			tag: "Popular",
			is_deleted: false,
		},
	];

	$scope.medicines = medsList.map(function (m, i) {
		return angular.extend({ id: "MED" + (100 + i) }, m);
	});

	$scope.filteredMeds = function () {
		var q = ($scope.search || "").toLowerCase();
		return $scope.medicines.filter(function (m) {
			var matchSearch =
				!q ||
				m.name.toLowerCase().includes(q) ||
				m.category.toLowerCase().includes(q) ||
				m.manufacturer.toLowerCase().includes(q);
			var matchCat = !$scope.catFilter || m.category === $scope.catFilter;
			var matchDeleted =
				!$scope.deletedFilter ||
				($scope.deletedFilter === "deleted" && m.is_deleted) ||
				($scope.deletedFilter === "active" && !m.is_deleted);
			return matchSearch && matchCat && matchDeleted;
		});
	};

	// ── Modals ────────────────────────────────────────
	var bsForm, bsToggle;
	angular.element(document).ready(function () {
		bsForm = new bootstrap.Modal(document.getElementById("medFormModal"));
		bsToggle = new bootstrap.Modal(
			document.getElementById("medToggleModal"),
		);
	});

	// ── Add / Edit form ───────────────────────────────
	$scope.openForm = function (m) {
		$scope.formError = "";
		if (m) {
			$scope.editMode = true;
			$scope.selectedMed = m;
			$scope.form = angular.copy(m);
		} else {
			$scope.editMode = false;
			$scope.selectedMed = null;
			$scope.form = {
				name: "",
				category: "",
				manufacturer: "",
				price: null,
				stock: null,
				description: "",
				img_url: "",
				tag: "",
				is_deleted: false,
			};
		}
		$timeout(function () {
			bsForm.show();
		});
	};

	$scope.saveForm = function () {
		if (
			!$scope.form.name ||
			!$scope.form.category ||
			!$scope.form.price ||
			!$scope.form.stock
		) {
			$scope.formError = "Name, category, price and stock are required.";
			return;
		}
		if ($scope.editMode) {
			angular.extend($scope.selectedMed, $scope.form);
			bsForm.hide();
			showToast(
				$scope.form.name + " updated successfully.",
				"success",
				"✏️",
			);
		} else {
			var n = angular.copy($scope.form);
			n.id = "MED" + Date.now();
			$scope.medicines.push(n);
			bsForm.hide();
			showToast(
				$scope.form.name + " added to catalogue.",
				"success",
				"💊",
			);
		}
	};

	// ── Soft delete toggle ────────────────────────────
	$scope.confirmToggleDelete = function (m) {
		$scope.selectedMed = m;
		$timeout(function () {
			bsToggle.show();
		});
	};

	$scope.executeToggleDelete = function () {
		$scope.selectedMed.is_deleted = !$scope.selectedMed.is_deleted;
		var action = $scope.selectedMed.is_deleted ? "deleted" : "restored";
		bsToggle.hide();
		showToast(
			$scope.selectedMed.name + " has been " + action + ".",
			$scope.selectedMed.is_deleted ? "danger" : "success",
			$scope.selectedMed.is_deleted ? "❌" : "♻️",
		);
	};

	// ── Toast helper ──────────────────────────────────
	function showToast(msg, type, icon) {
		var t = { msg: msg, type: type, icon: icon };
		$scope.toasts.push(t);
		$timeout(function () {
			$scope.toasts.splice($scope.toasts.indexOf(t), 1);
		}, 3000);
	}
});
