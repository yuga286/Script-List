customer accout addition

Script Type

API

API Method
customer_account_api


# start


customers = frappe.get_all("Customer", pluck="name")

company = frappe.db.get_single_value("Global Defaults", "default_company")

results = []

for cust in customers:

    try:
        doc = frappe.get_doc("Customer", cust)

        # Skip if no customer group
        if not doc.customer_group:
            results.append(f"{cust}: Skipped (No Customer Group)")
            continue

        # STEP 1: Find parent account
        parent_account = frappe.db.sql("""
            SELECT name FROM `tabAccount`
            WHERE account_name = %s AND company = %s
            LIMIT 1
        """, (doc.customer_group, company))

        parent_account = parent_account[0][0] if parent_account else None

        if not parent_account:
            results.append(f"{cust}: Skipped (Parent not found)")
            continue

        # STEP 2: Prepare account name
        account_name = f"{doc.customer_name} - {company}"

        # STEP 3: Create account if not exists
        if not frappe.db.exists("Account", account_name):

            account = frappe.get_doc({
                "doctype": "Account",
                "account_name": doc.customer_name,
                "parent_account": parent_account,
                "company": company,
                "account_type": "Receivable"
            })

            account.insert(ignore_permissions=True)
            frappe.db.commit()

            account_name = account.name

            created = True
        else:
            created = False

        # STEP 4: Link account
        already_linked = frappe.db.exists("Party Account", {
            "parent": doc.name,
            "parenttype": "Customer",
            "company": company,
            "account": account_name
        })

        if not already_linked:

            pa = frappe.get_doc({
                "doctype": "Party Account",
                "parent": doc.name,
                "parenttype": "Customer",
                "parentfield": "accounts",
                "company": company,
                "account": account_name
            })

            pa.insert(ignore_permissions=True)
            frappe.db.commit()

            linked = True
        else:
            linked = False

        results.append(f"{cust}: Created={created}, Linked={linked}")

    except Exception as e:
        frappe.log_error(str(e), "Bulk Customer Account Error")
        results.append(f"{cust}: ERROR - {str(e)}")


# FINAL OUTPUT
frappe.response["message"] = results