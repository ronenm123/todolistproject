sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
],
    function (Controller, Fragment, JSONModel, Filter, FilterOperator, MessageBox, MessageToast) {
        "use strict";

        return Controller.extend("todolistproject.controller.todoview", {
            onInit: function () {
                var oModel = this.getOwnerComponent().getModel();
                oModel.persist();

                var sText = this._i18n("ronen", ["Ronen", 56]);
                console.log(sText); // Output: The best counsultant in the world is Ronen and he is 56 years old.
                console.log(this._oModel().getProperty("/tasks")[0].done); // Output: To Do list Application
                this._oForm = new JSONModel({});
                this.getView().setModel(this._oForm, "form");
                this._oList = this.byId("taskList");
                this._oList.attachUpdateFinished(this._updateCount, this);

            },
            _i18n: function (sKey, aArgs) {
                var oBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
                return oBundle.getText(sKey, aArgs);
            },

            _oModel: function () { return this.getOwnerComponent().getModel(); },
            _tasks: function () { return this._oModel().getProperty("/tasks"); },

            _commit: function () { this._oModel().refresh(); this._oModel().persist(); },
            _nextId: function () {
                return this._tasks().reduce(function (m, t) { return Math.max(m, t.id); }, 0) + 1;
            },

            _nextId2: function () {
                var aTasks = this._tasks();
                var iMaxId = 0;
                for (var i = 0; i < aTasks.length; i++) {
                    if (aTasks[i].id > iMaxId) {
                        iMaxId = aTasks[i].id;
                    }
                }
                return iMaxId + 1;



            },
            /* ---------- formatters ---------- */
            priorityState: function (sPrio) {
                return { High: "Error", Medium: "Warning", Low: "Success" }[sPrio] || "None";
            },
            _taskFromEvent: function (oEvent) {
                var oCtx = oEvent.getSource().getBindingContext();
                return { ctx: oCtx, task: oCtx.getObject(), index: +oCtx.getPath().split("/").pop() };
            },

            _updateCount: function () {
                var aTasks = this._tasks();
                var iOpen = aTasks.filter(function (t) { return !t.done; }).length;
                this.byId("count").setText(this._i18n("countText", [iOpen, aTasks.length]));
            },

            /* ---------- filtering ---------- */
            onFilter: function () {
                var aFilters = [];
                var sQuery = this.byId("search").getValue();
                var sTab = this.byId("tabs").getSelectedKey();

                if (sQuery) { aFilters.push(new Filter("title", FilterOperator.Contains, sQuery)); }
                if (sTab === "open") { aFilters.push(new Filter("done", FilterOperator.EQ, false)); }
                if (sTab === "done") { aFilters.push(new Filter("done", FilterOperator.EQ, true)); }

                this._oList.getBinding("items").filter(aFilters);
            },

            onToggle: function () {
                this._oModel().persist();
                this._updateCount();
                this.onFilter();
            },

            /* ---------- create / edit ---------- */
            onCreate: function () {
                this._openDialog({
                    dialogTitle: this._i18n("createTask"), id: null,
                    title: "", due: "", priority: "Medium", titleState: "None"
                });
            },

            onEdit: function (oEvent) {
                var t = this._taskFromEvent(oEvent).task;
                this._openDialog({
                    dialogTitle: this._i18n("editTask"), id: t.id,
                    title: t.title, due: t.due, priority: t.priority, titleState: "None"
                });
            },

            _openDialog: function (oData) {
                this._oForm.setData(oData);
                if (!this._pDialog) {
                    this._pDialog = Fragment.load({
                        id: this.getView().getId(),
                        name: "todolistproject.view.TaskDialog",
                        controller: this
                    }).then(function (oDialog) {
                        this.getView().addDependent(oDialog);
                        return oDialog;
                    }.bind(this));
                }
                this._pDialog.then(function (oDialog) { oDialog.open(); });
            },

            onTitleChange: function () {
                this._oForm.setProperty("/titleState", "None");
            },

            onSave: function () {
                var oData = this._oForm.getData();
                var sTitle = (oData.title || "").trim();
                if (!sTitle) {
                    this._oForm.setProperty("/titleState", "Error");
                    return;
                }

                if (oData.id) {
                    var oTask = this._tasks().find(function (t) { return t.id === oData.id; });
                    Object.assign(oTask, { title: sTitle, due: oData.due, priority: oData.priority });
                    MessageToast.show(this._i18n("msgUpdated"));
                } else {
                    this._tasks().unshift({
                        id: this._nextId(), title: sTitle, due: oData.due,
                        priority: oData.priority, done: false
                    });
                    MessageToast.show(this._i18n("msgCreated"));
                }
                this._commit();
                this._pDialog.then(function (d) { d.close(); });
            },

            onCancel: function () {
                this._pDialog.then(function (d) { d.close(); });
            },

            /* ---------- copy ---------- */
            onCopy: function (oEvent) {
                var o = this._taskFromEvent(oEvent);
                var oCopy = Object.assign({}, o.task, {
                    id: this._nextId(),
                    title: o.task.title + " " + this._i18n("copySuffix"),
                    done: false
                });
                this._tasks().splice(o.index + 1, 0, oCopy);
                this._commit();
                MessageToast.show(this._i18n("msgCopied"));
            },

            /* ---------- delete ---------- */
            onDelete: function (oEvent) {
                var o = this._taskFromEvent(oEvent);
                MessageBox.confirm(this._i18n("confirmDelete", [o.task.title]), {
                    title: this._i18n("delete"),
                    emphasizedAction: MessageBox.Action.DELETE,
                    actions: [MessageBox.Action.DELETE, MessageBox.Action.CANCEL],
                    onClose: function (sAction) {
                        if (sAction === MessageBox.Action.DELETE) {
                            this._tasks().splice(o.index, 1);
                            this._commit();
                            MessageToast.show(this._i18n("msgDeleted"));
                        }
                    }.bind(this)
                });
            },
            onTestButton: function () {
                //MessageToast.show(this._i18n("testbutton", ["John Doe"]));
                var sTasb = this.byId("tabs").getSelectedKey();
                var aFilters = [];

                if (sTasb === "all") {
                    aFilters.push(new Filter("done", FilterOperator.EQ, false));
                    this._oList.getBinding("items").filter(aFilters);


                }
            },
            onRefreshButton: function () {
                var sTasb = this.byId("tabs").getSelectedKey();
                var aFilters = [];

                if (sTasb === "all") {
                    // aFilters.push(new Filter("done", FilterOperator.EQ, false));
                    this._oList.getBinding("items").filter(aFilters);


                }

            }

        });
    });
