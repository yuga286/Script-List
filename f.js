// bom custom

// DocType
// BOM

// start


// frappe.ui.form.on("BOM", {

//     refresh(frm) {
//         calculate_totals(frm);
//     },

//     quantity(frm) {
//         calculate_totals(frm);
//     },

//     total_cost(frm) {
//         calculate_totals(frm);
//     }
// });


// frappe.ui.form.on("BOM Item", {

//     qty(frm, cdt, cdn) {
//         calculate_totals(frm);
//     },

//     items_remove(frm) {
//         calculate_totals(frm);
//     }
// });


// function calculate_totals(frm) {

//     let total_raw_qty = 0;

//     if (frm.doc.items && frm.doc.items.length) {
//         frm.doc.items.forEach(row => {
//             total_raw_qty += flt(row.qty);
//         });
//     }

//     frm.set_value("custom_total_raw_material_quantity", total_raw_qty);

//     let finished_qty = flt(frm.doc.quantity);
//     let total_cost = flt(frm.doc.total_cost);

//     if (finished_qty > 0) {
//         frm.set_value(
//             "custom_cost_per_finished_qty",
//             total_cost / finished_qty
//         );
//     } else {
//         frm.set_value("custom_cost_per_finished_qty", 0);
//     }
// }




frappe.ui.form.on("BOM", {

    validate(frm) {
        calculate_totals(frm);
    },

    before_save(frm) {
        calculate_totals(frm);
    }
});


frappe.ui.form.on("BOM Item", {

    qty(frm) {
        calculate_totals(frm);
    },

    items_remove(frm) {
        calculate_totals(frm);
    }
});


function calculate_totals(frm) {

    let total_raw_qty = 0;

    (frm.doc.items || []).forEach(row => {
        total_raw_qty += flt(row.qty);
    });

    frm.doc.custom_total_raw_material_quantity = total_raw_qty;

    let finished_qty = flt(frm.doc.quantity);
    let total_cost = flt(frm.doc.total_cost);

    frm.doc.custom_cost_per_finished_qty =
        finished_qty > 0 ? total_cost / finished_qty : 0;

    frm.refresh_field("custom_total_raw_material_quantity");
    frm.refresh_field("custom_cost_per_finished_qty");
}
