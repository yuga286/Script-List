// discount

// DocType
// Sales Order

// start

frappe.ui.form.on("Sales Order Item", {

    item_code(frm, cdt, cdn) {
        fetch_discount(frm, cdt, cdn);
    },

    price_list_rate(frm, cdt, cdn) {
        fetch_discount(frm, cdt, cdn);
    }
});


function fetch_discount(frm, cdt, cdn) {

    let row = locals[cdt][cdn];
    if (!row.item_code) return;

    frappe.call({
        method: "multiple_dis.api.get_base_price_discount",
        args: {
            item_code: row.item_code,
            selling_price_list: frm.doc.selling_price_list,
            company: frm.doc.company
        },
        callback: function(r) {

            if (!r.message) return;
            console.log("row:" , r);

            frappe.model.set_value(cdt, cdn, "discount_1_", r.message.discount_percentage);
            // frappe.model.set_value(cdt, cdn, "discount_2", r.message.discount_2);

            calculate_row(cdt, cdn);
        }
    });
}
