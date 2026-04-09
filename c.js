// extra production

// DocType
// BOM

// start

frappe.ui.form.on('BOM', {
    quantity: function(frm) {
        calculate_extra(frm);
    },
    custom_extra_production: function(frm) {
        calculate_extra(frm);
    }
});

function calculate_extra(frm) {
    let base_qty = frm.doc.quantity || 0;
    let extra_percent = frm.doc.custom_extra_production || 0;

    if (extra_percent) {
        let extra_qty = base_qty * (extra_percent / 100);
        frm.set_value('custom_extra_production_qty', extra_qty);
    } else {
        frm.set_value('custom_extra_production_qty', 0);
    }
}