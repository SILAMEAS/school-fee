const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const money = (n) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: state.settings.currency || "USD",
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);
const initials = (name) =>
  name
    .split(" ")
    .map((x) => x[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
const today = () => new Date().toISOString().slice(0, 10);

const demo = {
  settings: {
    schoolName: "Greenfield School",
    academicYear: "2026–27",
    currency: "USD",
    email: "accounts@greenfield.edu",
    address: "Phnom Penh, Cambodia",
  },
  students: [],
  fees: [],
  payments: [],
};
let state = loadState();
let modalMode = "";
let editingId = null;

function loadState() {
  try {
    return (
      JSON.parse(localStorage.getItem("edupay_data")) || structuredClone(demo)
    );
  } catch {
    return structuredClone(demo);
  }
}
function save() {
  localStorage.setItem("edupay_data", JSON.stringify(state));
  renderAll();
}
function notify(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2600);
}
function studentStatus(s) {
  return s.paid <= 0 ? "Unpaid" : s.paid >= s.total ? "Paid" : "Partial";
}
function statusClass(s) {
  return studentStatus(s).toLowerCase();
}
function studentById(id) {
  return state.students.find((s) => s.id === id);
}
function amountCollected() {
  return state.payments.reduce((a, p) => a + Number(p.amount), 0);
}
function totalBilled() {
  return state.students.reduce((a, s) => a + Number(s.total), 0);
}
function outstanding() {
  return state.students.reduce((a, s) => a + Math.max(0, s.total - s.paid), 0);
}
function escapeHTML(v) {
  return String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}
function studentMarkup(s) {
  return `<div class="student-cell"><span class="student-avatar">${initials(s.name)}</span>${escapeHTML(s.name)}</div>`;
}
function statusMarkup(s) {
  return `<span class="status ${statusClass(s)}">${studentStatus(s)}</span>`;
}

function renderDashboard() {
  $("#statStudents").textContent = state.students.length;
  $("#statCollected").textContent = money(amountCollected());
  $("#statOutstanding").textContent = money(outstanding());
  $("#statRate").textContent =
    (totalBilled()
      ? Math.round((amountCollected() / totalBilled()) * 100)
      : 0) + "%";
  const paid = state.students.filter((s) => s.paid >= s.total).length,
    partial = state.students.filter(
      (s) => s.paid > 0 && s.paid < s.total,
    ).length,
    unpaid = state.students.filter((s) => s.paid <= 0).length;
  $("#paidCount").textContent = paid;
  $("#partialCount").textContent = partial;
  $("#unpaidCount").textContent = unpaid;
  $("#paidPercent").textContent =
    (state.students.length
      ? Math.round((paid / state.students.length) * 100)
      : 0) + "%";
  const percent = state.students.length
    ? (paid / state.students.length) * 100
    : 0;
  $("#statusDonut").style.background =
    `conic-gradient(#4b88eb 0 ${percent}%,#e9a34d ${percent}% ${percent + ((partial / state.students.length) * 100 || 0)}%,#e3e8ef 0 100%)`;
  const rows = [...state.payments]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);
  $("#recentPayments").innerHTML = rows.length
    ? rows
        .map((p) => {
          const s = studentById(p.studentId);
          return `<tr><td>${s ? studentMarkup(s) : "Deleted student"}</td><td>${escapeHTML(p.studentId)}</td><td>${escapeHTML(p.fee)}</td><td>${p.date}</td><td><strong>${money(p.amount)}</strong></td><td><span class="status paid">Completed</span></td></tr>`;
        })
        .join("")
    : `<tr><td colspan="6" class="empty-state">No payments recorded yet.</td></tr>`;
  renderChart();
}
function renderChart() {
  const labels = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const values = [
    3200,
    4100,
    3600,
    5200,
    4800,
    6100,
    5700,
    6800,
    5900,
    7200,
    6400,
    amountCollected(),
  ];
  const shown = $("#chartPeriod").value === "six" ? labels.slice(6) : labels;
  const vals = $("#chartPeriod").value === "six" ? values.slice(6) : values;
  const max = Math.max(...vals, 1);
  $("#collectionChart").innerHTML = shown
    .map(
      (l, i) =>
        `<div class="chart-column"><div class="bar secondary" style="height:${Math.max(5, ((max - vals[i] * 0.28) / max) * 90)}%"></div><div class="bar" style="height:${Math.max(5, (vals[i] / max) * 90)}%"></div><span class="chart-label">${l}</span></div>`,
    )
    .join("");
}
function renderStudents() {
  const q = $("#studentSearch").value.toLowerCase(),
    cls = $("#classFilter").value;
  const list = state.students.filter(
    (s) =>
      (!cls || s.className === cls) &&
      [s.name, s.id, s.className, s.guardian]
        .join(" ")
        .toLowerCase()
        .includes(q),
  );
  $("#studentCount").textContent = `${list.length} students`;
  $("#studentsTable").innerHTML = list.length
    ? list
        .map(
          (s) =>
            `<tr><td>${studentMarkup(s)}</td><td>${escapeHTML(s.id)}</td><td>${escapeHTML(s.className)}</td><td>${escapeHTML(s.guardian)}</td><td>${escapeHTML(s.phone)}</td><td>${statusMarkup(s)}</td><td><button class="table-action" data-edit-student="${s.id}" aria-label="Edit student">•••</button></td></tr>`,
        )
        .join("")
    : `<tr><td colspan="7" class="empty-state">No students match your search.</td></tr>`;
  const current = $("#classFilter").value;
  $("#classFilter").innerHTML =
    '<option value="">All classes</option>' +
    [...new Set(state.students.map((s) => s.className))]
      .sort()
      .map(
        (c) =>
          `<option ${c === current ? "selected" : ""}>${escapeHTML(c)}</option>`,
      )
      .join("");
}
function renderFees() {
  $("#feeCards").innerHTML =
    `<div class="fee-summary"><span>Fee categories</span><strong>${state.fees.length}</strong><small>Active fee types</small></div><div class="fee-summary"><span>Lowest fee</span><strong>${money(Math.min(...state.fees.map((f) => f.amount), 0))}</strong><small>Across fee types</small></div><div class="fee-summary"><span>Highest fee</span><strong>${money(Math.max(...state.fees.map((f) => f.amount), 0))}</strong><small>Across fee types</small></div>`;
  $("#feesTable").innerHTML =
    state.fees
      .map(
        (f) =>
          `<tr><td><strong>${escapeHTML(f.name)}</strong></td><td>${escapeHTML(f.category)}</td><td>${escapeHTML(f.frequency)}</td><td><strong>${money(f.amount)}</strong></td><td><button class="table-action" data-edit-fee="${f.id}">•••</button></td></tr>`,
      )
      .join("") ||
    '<tr><td colspan="5" class="empty-state">No fee types yet.</td></tr>';
}
function renderPayments() {
  const q = $("#paymentSearch").value.toLowerCase(),
    method = $("#paymentMethodFilter").value;
  const list = [...state.payments]
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((p) => {
      const s = studentById(p.studentId);
      return (
        (!method || p.method === method) &&
        `${p.receipt} ${s?.name || ""} ${p.studentId}`.toLowerCase().includes(q)
      );
    });
  $("#paymentsTable").innerHTML = list.length
    ? list
        .map((p) => {
          const s = studentById(p.studentId);
          return `<tr><td><strong>${escapeHTML(p.receipt)}</strong></td><td>${s ? studentMarkup(s) : escapeHTML(p.studentId)}</td><td>${escapeHTML(p.fee)}</td><td>${p.date}</td><td>${escapeHTML(p.method)}</td><td><strong>${money(p.amount)}</strong></td><td><button class="table-action" data-receipt="${p.receipt}">↗</button></td></tr>`;
        })
        .join("")
    : '<tr><td colspan="7" class="empty-state">No matching payments.</td></tr>';
  const total = amountCollected();
  $("#paymentTotal").textContent = money(total);
  $("#transactionCount").textContent = state.payments.length;
  $("#averagePayment").textContent = money(
    state.payments.length ? total / state.payments.length : 0,
  );
}
function renderReports() {
  $("#reportBilled").textContent = money(totalBilled());
  $("#reportCollected").textContent = money(amountCollected());
  $("#reportDue").textContent = money(outstanding());
  $("#reportTransactions").textContent = state.payments.length;
  $("#reportTable").innerHTML =
    [...state.payments]
      .sort((a, b) => b.date.localeCompare(a.date))
      .map(
        (p) =>
          `<tr><td>${p.date}</td><td>${escapeHTML(p.receipt)}</td><td>${escapeHTML(studentById(p.studentId)?.name || p.studentId)}</td><td>${escapeHTML(p.method)}</td><td><strong>${money(p.amount)}</strong></td></tr>`,
      )
      .join("") ||
    '<tr><td colspan="5" class="empty-state">No data to report yet.</td></tr>';
}
function renderAll() {
  renderDashboard();
  renderStudents();
  renderFees();
  renderPayments();
  renderReports();
  $("#settingsForm").elements.schoolName.value = state.settings.schoolName;
  $("#settingsForm").elements.academicYear.value = state.settings.academicYear;
  $("#settingsForm").elements.currency.value = state.settings.currency;
  $("#settingsForm").elements.email.value = state.settings.email;
  $("#settingsForm").elements.address.value = state.settings.address;
  $("#breadcrumbCurrent").textContent =
    $(".page.active h1")?.textContent || "Dashboard";
}

function navigate(page) {
  $$(".page").forEach((p) =>
    p.classList.toggle("active", p.id === `page-${page}`),
  );
  $$(".nav-item").forEach((b) =>
    b.classList.toggle("active", b.dataset.page === page),
  );
  $("#breadcrumbCurrent").textContent =
    $(`#page-${page} h1`)?.textContent || page;
  $("#sidebar").classList.remove("open");
}
$$(".nav-item").forEach((b) =>
  b.addEventListener("click", () => navigate(b.dataset.page)),
);
$$("[data-page-link]").forEach((b) =>
  b.addEventListener("click", () => navigate(b.dataset.pageLink)),
);
$("#mobileMenu").addEventListener("click", () =>
  $("#sidebar").classList.toggle("open"),
);
$("#chartPeriod").addEventListener("change", renderChart);
$("#studentSearch").addEventListener("input", renderStudents);
$("#classFilter").addEventListener("change", renderStudents);
$("#paymentSearch").addEventListener("input", renderPayments);
$("#paymentMethodFilter").addEventListener("change", renderPayments);

function openModal(title, fields, mode, record = null) {
  modalMode = mode;
  editingId = record?.id || null;
  $("#modalTitle").textContent = title;
  $("#modalFields").innerHTML = fields;
  $("#modalBackdrop").classList.add("open");
  $("#modalBackdrop").setAttribute("aria-hidden", "false");
  if (record) {
    Object.entries(record).forEach(([k, v]) => {
      const el = $(`#modalFields [name="${k}"]`);
      if (el) el.value = v;
    });
  }
}
function closeModal() {
  $("#modalBackdrop").classList.remove("open");
  $("#modalBackdrop").setAttribute("aria-hidden", "true");
  $("#modalForm").reset();
}
$("#closeModal").addEventListener("click", closeModal);
$("#cancelModal").addEventListener("click", closeModal);
$("#modalBackdrop").addEventListener("click", (e) => {
  if (e.target === $("#modalBackdrop")) closeModal();
});
const field = (label, name, type = "text", value = "", extra = "") =>
  `<label>${label}<input name="${name}" type="${type}" value="${escapeHTML(value)}" ${extra} required></label>`;
function studentFields(s = {}) {
  return (
    field("Student full name", "name", "text", s.name || "") +
    field(
      "Student ID",
      "id",
      "text",
      s.id || `ST-${Math.floor(1000 + Math.random() * 8999)}`,
    ) +
    field("Class / grade", "className", "text", s.className || "") +
    field("Guardian name", "guardian", "text", s.guardian || "") +
    field("Phone number", "phone", "tel", s.phone || "") +
    field("Total fees", "total", "number", s.total ?? 1200, 'min="0"') +
    field("Amount paid", "paid", "number", s.paid ?? 0, 'min="0"')
  );
}
$("#addStudentBtn").addEventListener("click", () =>
  openModal("Add student", studentFields(), "student"),
);
$("#addFeeBtn").addEventListener("click", () =>
  openModal(
    "Add fee type",
    field("Fee name", "name") +
      field("Category", "category") +
      `<label>Frequency<select name="frequency"><option>Annual</option><option>Per term</option><option>Monthly</option><option>One-time</option></select></label>` +
      field("Amount", "amount", "number", 0, 'min="0"'),
    "fee",
  ),
);
function paymentFields() {
  return (
    `<label>Student<select name="studentId" required>${state.students.map((s) => `<option value="${s.id}">${escapeHTML(s.name)} (${s.id})</option>`).join("")}</select></label><label>Fee type<select name="fee">${state.fees.map((f) => `<option>${escapeHTML(f.name)}</option>`).join("")}</select></label>` +
    field("Amount received", "amount", "number", "", 'min="1" step="0.01"') +
    field("Payment date", "date", "date", today()) +
    `<label>Payment method<select name="method"><option>Cash</option><option>Bank transfer</option><option>Card</option><option>Mobile payment</option></select></label>`
  );
}
function showPaymentModal() {
  openModal("Record a payment", paymentFields(), "payment");
}
$$('[data-action="add-payment"]').forEach((b) =>
  b.addEventListener("click", showPaymentModal),
);
$("#modalForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.currentTarget).entries());
  if (modalMode === "student") {
    data.total = Number(data.total);
    data.paid = Number(data.paid);
    if (data.paid > data.total) {
      notify("Amount paid cannot exceed total fees.");
      return;
    }
    if (editingId) {
      const i = state.students.findIndex((s) => s.id === editingId);
      state.students[i] = data;
    } else {
      if (state.students.some((s) => s.id === data.id)) {
        notify("That student ID already exists.");
        return;
      }
      state.students.push(data);
    }
    notify(editingId ? "Student updated" : "Student added");
  } else if (modalMode === "fee") {
    data.amount = Number(data.amount);
    data.id = editingId || `F-${Date.now().toString().slice(-5)}`;
    if (editingId) {
      const i = state.fees.findIndex((f) => f.id === editingId);
      state.fees[i] = data;
    } else state.fees.push(data);
    notify(editingId ? "Fee type updated" : "Fee type added");
  } else if (modalMode === "payment") {
    const amount = Number(data.amount),
      s = studentById(data.studentId);
    if (!s) {
      notify("Please select a student.");
      return;
    }
    if (amount <= 0) {
      notify("Enter a valid payment amount.");
      return;
    }
    if (s.paid + amount > s.total) {
      notify(`Payment exceeds remaining balance (${money(s.total - s.paid)}).`);
      return;
    }
    s.paid += amount;
    state.payments.push({
      receipt: `RC-${Date.now().toString().slice(-6)}`,
      ...data,
      amount,
    });
    notify("Payment recorded successfully");
  }
  save();
  closeModal();
});
document.addEventListener("click", (e) => {
  const editStudent = e.target.closest("[data-edit-student]");
  if (editStudent) {
    const s = studentById(editStudent.dataset.editStudent);
    openModal("Edit student", studentFields(s), "student", s);
    editingId = s.id;
    return;
  }
  const editFee = e.target.closest("[data-edit-fee]");
  if (editFee) {
    const f = state.fees.find((x) => x.id === editFee.dataset.editFee);
    openModal(
      "Edit fee type",
      field("Fee name", "name") +
        field("Category", "category") +
        `<label>Frequency<select name="frequency"><option>Annual</option><option>Per term</option><option>Monthly</option><option>One-time</option></select></label>` +
        field("Amount", "amount", "number", 0, 'min="0"'),
      "fee",
      f,
    );
    editingId = f.id;
    return;
  }
  const receipt = e.target.closest("[data-receipt]");
  if (receipt) {
    const p = state.payments.find((x) => x.receipt === receipt.dataset.receipt);
    const s = studentById(p.studentId);
    alert(
      `PAYMENT RECEIPT\\n${state.settings.schoolName}\\n\\nReceipt: ${p.receipt}\\nStudent: ${s?.name || p.studentId}\\nFee: ${p.fee}\\nDate: ${p.date}\\nMethod: ${p.method}\\nAmount: ${money(p.amount)}\\n\\nThank you.`,
    );
  }
});
$("#settingsForm").addEventListener("submit", (e) => {
  e.preventDefault();
  state.settings = Object.fromEntries(new FormData(e.currentTarget).entries());
  save();
  notify("School settings saved");
});
function download(filename, content, type = "text/plain") {
  const blob = new Blob([content], { type }),
    url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
function csvCell(v) {
  return `"${String(v ?? "").replace(/"/g, '""')}"`;
}
$("#exportReportBtn").addEventListener("click", () => {
  const rows = [
    ["Date", "Receipt", "Student", "Student ID", "Fee", "Method", "Amount"],
    ...state.payments.map((p) => [
      p.date,
      p.receipt,
      studentById(p.studentId)?.name || "",
      p.studentId,
      p.fee,
      p.method,
      p.amount,
    ]),
  ];
  download(
    "edupay-payment-report.csv",
    rows.map((r) => r.map(csvCell).join(",")).join("\n"),
    "text/csv",
  );
  notify("Report exported");
});
$("#backupBtn").addEventListener("click", () =>
  download(
    "edupay-backup.json",
    JSON.stringify(state, null, 2),
    "application/json",
  ),
);
$("#resetDemoBtn").addEventListener("click", () => {
  if (
    confirm(
      "Reset all data to the original demo records? This cannot be undone.",
    )
  ) {
    state = structuredClone(demo);
    save();
    notify("Demo data restored");
  }
});
$("#helpBtn").addEventListener("click", () =>
  alert(
    "QUICK START\\n1. Add your students in Students.\\n2. Set your standard charges in Fee structure.\\n3. Record payments as money is received.\\n4. Review balances in Dashboard and Reports.\\n5. Export a CSV report or download a data backup from Settings.",
  ),
);
$("#notificationBtn").addEventListener("click", () =>
  notify("You are all caught up!"),
);
renderAll();
