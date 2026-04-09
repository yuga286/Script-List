// stock entry

// DocType
// Stock Entry

// start

frappe.ui.form.on('Stock Entry', {

    onload: function(frm) {
        // console.log("=== ONLOAD ===");

        // run only once when form opens
        frm._initial_load = true;

        store_base_qty(frm);
        fetch_and_apply(frm);
    },

    refresh: function(frm) {
        // console.log("=== REFRESH ===");

        // skip on save refresh
        if (!frm._initial_load) {
            // console.log("Skipping refresh run");
            return;
        }

        frm._initial_load = false;
    },

    work_order: function(frm) {
        // console.log("=== WORK ORDER CHANGE ===");

        store_base_qty(frm);
        fetch_and_apply(frm);
    }
});


//  STORE BASE QTY
function store_base_qty(frm) {
    frm.doc.items.forEach(row => {
        if (row.is_finished_item) {
            row._base_qty = row.qty || 0;
        }
    });
}


function fetch_and_apply(frm) {

    // STOP after submit
    if (frm.doc.docstatus === 1) return;

    if (!frm.doc.work_order) return;

    frappe.db.get_doc('Work Order', frm.doc.work_order)
        .then(wo => {
            if (!wo.bom_no) return null;
            return frappe.db.get_doc('BOM', wo.bom_no);
        })
        .then(bom => {
            if (!bom) return;

            let percent = bom.custom_extra_production || 0;

            //  take current FG qty from document
            let fg_qty = frm.doc.fg_completed_qty || 0;

            //  calculate extra qty
            let extra_qty = fg_qty * (percent / 100);

            // console.log("FG Qty:", fg_qty);
            // console.log("Percent:", percent);
            // console.log("Calculated Extra Qty:", extra_qty);

            // set calculated value
            frm.set_value('custom_extra_production_qty', extra_qty);
            frm.set_value('custom_extra_production', percent);
            

            // apply to FG
            apply_extra(frm, extra_qty);
        });
}


function apply_extra(frm, extra_qty) {

    //  STOP after submit
    if (frm.doc.docstatus === 1) return;

    if (frm.doc.purpose !== "Manufacture") return;
    if (!extra_qty) return;

    let fg_items = frm.doc.items.filter(i => i.is_finished_item);
    if (!fg_items.length) return;

    let per_item_extra = extra_qty / fg_items.length;

    let total_fg_qty = 0;

    fg_items.forEach(row => {
        let base = row._base_qty || 0;
        row.qty = base + per_item_extra;

        total_fg_qty += row.qty;
    });

    frm.set_value("fg_completed_qty", total_fg_qty);

    frm.refresh_field('items');
}
frappe.ui.form.on('Stock Entry', {
    validate: function(frm) {

        if (frm.doc.purpose !== "Manufacture") return;

        //  force sync before submit
        let fg_items = frm.doc.items.filter(i => i.is_finished_item);

        let total = 0;

        fg_items.forEach(row => {
            total += row.qty || 0;
        });

        frm.doc.fg_completed_qty = total;

        // console.log("Locked fg_completed_qty:", total);
    }
});

