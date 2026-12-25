sap.ui.define([
    "sap/ui/core/mvc/Controller"
],
    function (Controller) {
        "use strict";

        return Controller.extend("todolistproject.controller.todoview", {
            onInit: function () {
                var oModel = this.getOwnerComponent().getModel();
                oModel.persist();
            }
        


        });
    });
