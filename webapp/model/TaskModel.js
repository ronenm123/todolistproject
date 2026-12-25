sap.ui.define([
    "sap/ui/model/json/JSONModel",
], function (JSONModel) {
    "use strict";

    var KEY = "to.do.tasks";

    var DEFAULT = [
        { id: 1, title: "Prepare sales report", due: "2026-12-20", priority: "High", done: false },
        { id: 2, title: "Book team meeting room", due: "2026-12-18", priority: "Medium", done: false },
        { id: 3, title: "Submit expense claim", due: "2026-12-10", priority: "Low", done: true }
    ];

    function loadTasks() {
        try { return JSON.parse(localStorage.getItem(KEY)) || DEFAULT; } catch (e) { return DEFAULT; }

    }

    return {
        createTaskModel: function () {
          var oModel = new JSONModel({ tasks: loadTasks() });
          oModel.persist = function () {
              localStorage.setItem(KEY, JSON.stringify(oModel.getProperty("/tasks")));
          };
          return oModel;

        }

    }
});
