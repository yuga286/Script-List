supplier account


Script Type

API
script_type


API Method
test1234



# start

suppliers = frappe.get_all("Supplier", pluck="name")

company = frappe.db.get_single_value("Global Defaults", "default_company")

results = []

for supp in suppliers:

    try:
        doc = frappe.get_doc("Supplier", supp)

        # Skip if no supplier group
        if not doc.supplier_group:
            results.append(f"{supp}: Skipped (No Supplier Group)")
            continue

        # STEP 1: Find parent account
        parent_account = frappe.db.sql("""
            SELECT name FROM `tabAccount`
            WHERE account_name = %s AND company = %s
            LIMIT 1
        """, (doc.supplier_group, company))

        parent_account = parent_account[0][0] if parent_account else None

        if not parent_account:
            results.append(f"{supp}: Skipped (Parent not found)")
            continue

        # STEP 2: Prepare account name
        account_name = f"{doc.supplier_name} - {company}"

        # STEP 3: Create account if not exists
        if not frappe.db.exists("Account", account_name):

            account = frappe.get_doc({
                "doctype": "Account",
                "account_name": doc.supplier_name,
                "parent_account": parent_account,
                "company": company,
                "account_type": "Payable"   #  THIS IS IMPORTANT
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
            "parenttype": "Supplier",
            "company": company,
            "account": account_name
        })

        if not already_linked:

            pa = frappe.get_doc({
                "doctype": "Party Account",
                "parent": doc.name,
                "parenttype": "Supplier",
                "parentfield": "accounts",
                "company": company,
                "account": account_name
            })

            pa.insert(ignore_permissions=True)
            frappe.db.commit()
            linked = True

        else:
            linked = False

        results.append(f"{supp}: Created={created}, Linked={linked}")

    except Exception as e:
        frappe.log_error(str(e), "Bulk Supplier Account Error")
        results.append(f"{supp}: ERROR - {str(e)}")


frappe.response["message"] = results
