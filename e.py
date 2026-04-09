Price Verification si:

Script Type

DocType Event

Reference Document Type
Sales Invoice

DocType Event

Before Save



# start
for row in doc.items:

    qty = float(row.qty or 0)
    pl_rate = float(row.price_list_rate or 0)

    if not qty or not pl_rate:
        continue

    d1_pct = float(row.discount_1_ or 0)
    d2_pct = float(row.discount_2 or 0)

    rate_after_d1 = pl_rate - (pl_rate * d1_pct / 100)
    final_rate = rate_after_d1 - (rate_after_d1 * d2_pct / 100)

    effective_discount = ((pl_rate - final_rate) / pl_rate) * 100

    final_amount = final_rate * qty

    row.rate = final_rate
    row.discount_percentage = effective_discount
    row.amount = final_amount
    row.base_amount = final_amount
    row.net_amount = final_amount
    row.base_net_amount = final_amount

    row.pricing_rules = None

doc.calculate_taxes_and_totals()
