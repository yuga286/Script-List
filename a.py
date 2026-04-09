process loss

Reference Document Type
Stock Entry


DocType Event

Before Validate



total_input=0
fg_com = doc.fg_completed_qty or 0
process_loss = doc.process_loss_qty or 0
fg_row = None 

# start
for row in doc.items:
    if row.is_finished_item:
        fg_row = row
    elif not row.is_scrap_item:
        total_input += row.qty or 0


if fg_row:
    new_fg_qty = fg_com - process_loss

    if new_fg_qty < 0:
        frappe.throw("Process loss cannot be greater than input qty")

    fg_row.qty = new_fg_qty