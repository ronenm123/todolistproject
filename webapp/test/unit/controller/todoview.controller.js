/*global QUnit*/

sap.ui.define([
	"todolistproject/controller/todoview.controller"
], function (Controller) {
	"use strict";

	QUnit.module("todoview Controller");

	QUnit.test("I should test the todoview controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
