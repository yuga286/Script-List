Expense Approval

Script Type

DocType Event



Reference Document Type
Expense Claim


DocType Event
Before Validate


# start

if doc.workflow_state in ["Approved"]:
    doc.approval_status = "Approved"

elif doc.workflow_state in ["Rejected"]:
    doc.approval_status = "Rejected"

else:
    doc.approval_status = "Draft"