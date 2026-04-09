// stop the new entry in the work order:

// DocType
// Work Order



// start
frappe.ui.form.on('Work Order', {
    refresh(frm) {

        // check table has data
        let table = frm.doc.custom_post_production_adjustment || [];

        if (frm.doc.docstatus === 1 && table.length === 0) {

            //  show button only if NO data
            frm.add_custom_button("Adjust Items", () => {
                frappe.call({
                    method: "fc_food.api.get_work_order_stock_items",
                    args: { work_order: frm.doc.name },
                    callback(r) {
                        if (!r.message || !r.message.length) {
                            frappe.msgprint("No Stock Entries found");
                            return;
                        }
                        open_items_popup(frm, r.message);
                    }
                });
            });

        } else {
            //  force hide (extra safety)
            frm.remove_custom_button("Adjust Items");
        }
    }
});
