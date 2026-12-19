# EduPay — School Fee Management Website

A responsive school fee management starter project built with **HTML, CSS and vanilla JavaScript**.

## 1. Run the website

1. Download and extract `school-fee-management.zip`.
2. Open the `school-fee-management` folder.
3. Double-click `index.html` to open it in Chrome, Edge, Firefox or Safari.
4. For a local development server, open the folder in VS Code and use the Live Server extension.

No build tools or npm packages are required.

## 2. Included features

- Dashboard with student count, collections, outstanding balance and collection rate.
- Student directory: add, edit, search and filter students.
- Fee structure: create and edit fee types.
- Payment recording with receipt numbers, payment dates and methods.
- Student balances update automatically when payments are recorded.
- Reports with CSV export.
- School settings and currency selection.
- JSON data backup and demo-data reset.
- Responsive layout for desktop, tablet and mobile.
- Browser `localStorage` persistence.

## 3. Project structure

```text
school-fee-management/
├── index.html    # Website structure and page sections
├── styles.css    # Responsive styling and visual design
├── app.js        # Data, rendering, forms and interactions
└── README.md     # Setup and customization guide
```

## 4. Step-by-step customization

### Step 1 — School identity
Open `index.html` and change `Greenfield School`, the `GS` initials and the EduPay branding. You can also update the initial school information in the `demo.settings` object in `app.js`.

### Step 2 — Currency
Open Settings in the website and choose USD, KHR or THB. The currency selector controls how amounts are displayed.

### Step 3 — Student and fee data
Use the Students page to add real student records and the Fee structure page to define your school's fee types. The included records are sample data.

### Step 4 — Record payments
Choose **Record a payment**, select a student, enter the amount, date and payment method, then save. The app checks that a payment does not exceed the student's remaining balance.

### Step 5 — Reports and backup
Use Reports to export a payment CSV. Use Settings → Download data backup to download a JSON copy of the current browser data.

## 5. Important production notes

This is a **front-end demonstration**, not a production financial system. Data is stored in the current browser only. It is not synchronized between computers and can be lost if browser storage is cleared.

Before using it with real student or financial information, add:
- A secure backend API and database (for example, Node.js + PostgreSQL or MySQL).
- Authentication, roles and permissions for administrators, accountants and teachers.
- Server-side validation and audit logs for every payment change.
- Secure backups, HTTPS and a privacy/data-retention policy.
- Server-generated receipt numbers and printable/PDF receipts.
- Tested payment-provider integration if accepting online payments.

Do not store passwords, card numbers or sensitive payment credentials in `localStorage`.
