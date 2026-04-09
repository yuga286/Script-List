// Sales Invoice UOM Conversion

// DocType
// Sales Invoice

// start

// frappe.ui.form.on("Sales Invoice Item", {

//     item_code(frm, cdt, cdn) {
//         fetch_secondary_uom_dn(frm, cdt, cdn);
//     },

//     alternate_qty(frm, cdt, cdn) {

//         let row = locals[cdt][cdn];

//         if (row._updating_qty) return;

//         if (row.alternate_qty && row.alternate_uom_conversion_factor) {

//             row._updating_qty = true;

//             frappe.model.set_value(
//                 cdt,
//                 cdn,
//                 "qty",
//                 flt(row.alternate_qty) *
//                 flt(row.alternate_uom_conversion_factor)
//             );

//             row._updating_qty = false;
//         }
//     },

//     qty(frm, cdt, cdn) {

//         let row = locals[cdt][cdn];

//         if (row._updating_qty) return;

//         if (row.qty && row.alternate_uom_conversion_factor) {

//             row._updating_qty = true;

//             frappe.model.set_value(
//                 cdt,
//                 cdn,
//                 "alternate_qty",
//                 flt(row.qty) /
//                 flt(row.alternate_uom_conversion_factor)
//             );

//             row._updating_qty = false;
//         }
//     }
// });


// function fetch_secondary_uom_dn(frm, cdt, cdn) {

//     let row = locals[cdt][cdn];
//     if (!row.item_code) return;

//     frappe.call({
//         method: "multiple_dis.api.get_secondary_uom",
//         args: { item_code: row.item_code },
//         callback: function(r) {

//             if (!r.message) return;

//             frappe.model.set_value(cdt, cdn, "alternate_uom", r.message.uom);

//             frappe.model.set_value(
//                 cdt,
//                 cdn,
//                 "alternate_uom_conversion_factor",
//                 r.message.conversion_factor
//             );
//         }
//     });
// }


 
 
 frappe.ui.form.on("Sales Invoice Item", {

    item_code(frm, cdt, cdn) {
        // console.log("item_code triggered");

        let row = locals[cdt][cdn];
        // console.log("Row Data:", row);

        fetch_secondary_uom(frm, cdt, cdn);
    },

    alternate_qty(frm, cdt, cdn) {

        // console.log("alternate_qty triggered");

        let row = locals[cdt][cdn];
        // console.log("Row before calculation:", row);

        if (row._updating_qty) {
            // console.log("Skipping because _updating_qty flag is true");
            return;
        }

        if (row.alternate_qty && row.alternate_uom_conversion_factor) {

            let calculated_qty = flt(row.alternate_qty) * flt(row.alternate_uom_conversion_factor);

            // console.log("Alternate Qty:", row.alternate_qty);
            // console.log("Conversion Factor:", row.alternate_uom_conversion_factor);
            // console.log("Calculated Qty:", calculated_qty);

            row._updating_qty = true;

            frappe.model.set_value(
                cdt,
                cdn,
                "qty",
                calculated_qty
            );

            row._updating_qty = false;
        } else {
            // console.log("Missing alternate_qty or conversion_factor");
        }

    },

    qty(frm, cdt, cdn) {

        // console.log("qty triggered");

        let row = locals[cdt][cdn];
        // console.log("Row before calculation:", row);

        if (row._updating_qty) {
            // console.log("Skipping because _updating_qty flag is true");
            return;
        }

        if (row.qty && row.alternate_uom_conversion_factor) {

            let calculated_alt_qty = flt(row.qty) / flt(row.alternate_uom_conversion_factor);

            // console.log("Qty:", row.qty);
            // console.log("Conversion Factor:", row.alternate_uom_conversion_factor);
            // console.log("Calculated Alternate Qty:", calculated_alt_qty);

            row._updating_qty = true;

            frappe.model.set_value(
                cdt,
                cdn,
                "alternate_qty",
                calculated_alt_qty
            );

            row._updating_qty = false;
        } else {
            // console.log("Missing qty or conversion_factor");
        }

    }

});


function fetch_secondary_uom(frm, cdt, cdn) {

    // console.log("Fetching secondary UOM");

    let row = locals[cdt][cdn];
    // console.log("Item Code:", row.item_code);

    if (!row.item_code) {
        // console.log("No item_code found");
        return;
    }
   

  frappe.call({
        method: "frappe.client.get",
        args: {
            doctype: "Item",
            name: row.item_code
        },
        callback: function(r) {
    
            if (!r.message) return;
    
            let uoms = r.message.uoms || [];
    
            for (let i = 0; i < uoms.length; i++) {
                if (uoms[i].conversion_factor != 1) {
    
                    frappe.model.set_value(cdt, cdn, "alternate_uom", uoms[i].uom);
                    frappe.model.set_value(
                        cdt,
                        cdn,
                        "alternate_uom_conversion_factor",
                        uoms[i].conversion_factor
                    );
    
                    break;
                }
            }
    
            // console.log(uoms);
        }
    });

}