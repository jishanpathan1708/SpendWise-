// ==========================================
// SPENDWISE - COMPLETE JAVASCRIPT
// PDF REPORT + MULTIPLE ACCOUNTS
// ==========================================

// LOCAL STORAGE KEYS

const ACCOUNTS_KEY = "spendwiseAccounts";
const TRANSACTIONS_KEY = "spendwiseTransactions";
const ACTIVE_ACCOUNT_KEY = "spendwiseActiveAccountId";

// LOAD DATA SAFELY

function loadStoredData(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error("Unable to load saved data:", error);
        return [];
    }
}

let accounts = loadStoredData(ACCOUNTS_KEY);
let transactions = loadStoredData(TRANSACTIONS_KEY);

let activeAccountId =
    localStorage.getItem(ACTIVE_ACCOUNT_KEY);

let currentTransactionType = "expense";

// ==========================================
// INITIALIZE APPLICATION
// ==========================================

function initializeApp() {

    if (accounts.length === 0) {

        accounts.push({
            id: "jishan_default",
            name: "Jishan"
        });
    }

    const activeAccount = accounts.find(
        account =>
            String(account.id) === String(activeAccountId)
    );

    if (!activeAccount) {
        activeAccountId = accounts[0].id;
    }

    transactions.forEach(transaction => {

        if (!transaction.accountId) {
            transaction.accountId = accounts[0].id;
        }

    });

    saveData();

    updateWelcomeName();
    updateAccountName();
    renderAccounts();
    updateDashboard();

    document.getElementById("reportMonth").value =
        getCurrentMonth();
}

// ==========================================
// SAVE DATA
// ==========================================

function saveData() {

    localStorage.setItem(
        ACCOUNTS_KEY,
        JSON.stringify(accounts)
    );

    localStorage.setItem(
        TRANSACTIONS_KEY,
        JSON.stringify(transactions)
    );

    localStorage.setItem(
        ACTIVE_ACCOUNT_KEY,
        activeAccountId
    );
}

// ==========================================
// ACTIVE ACCOUNT
// ==========================================

function getActiveAccount() {

    return accounts.find(
        account =>
            String(account.id) === String(activeAccountId)
    );
}

// ==========================================
// WELCOME NAME
// ==========================================

function updateWelcomeName() {

    const welcomeTitle =
        document.getElementById("welcomeTitle");

    const account = getActiveAccount();

    if (welcomeTitle && account) {

        welcomeTitle.textContent =
            `Hello ${account.name}..! 👋`;

    }
}

// ==========================================
// PROFILE NAME
// ==========================================

function updateAccountName() {

    const profileBtn =
        document.getElementById("profileBtn");

    const account = getActiveAccount();

    if (profileBtn && account) {

        profileBtn.textContent =
            account.name + " 👤";

    }
}

// ==========================================
// CREATE ACCOUNT
// ==========================================

function createAccount() {

    const name = prompt("Enter your account name:");

    if (!name || !name.trim()) return;

    const newAccount = {

        id: "account_" + Date.now() + "_" +
            Math.random().toString(36).slice(2, 8),

        name: name.trim()

    };

    accounts.push(newAccount);

    activeAccountId = newAccount.id;

    saveData();

    updateWelcomeName();
    updateAccountName();
    renderAccounts();
    updateDashboard();

    document.getElementById("accountMenu").style.display =
        "none";

    alert("Account created successfully!");
}

// ==========================================
// SWITCH ACCOUNT
// ==========================================

function switchAccount(id) {

    activeAccountId = id;

    saveData();

    updateWelcomeName();
    updateAccountName();
    renderAccounts();
    updateDashboard();

    document.getElementById("accountMenu").style.display =
        "none";
}

// ==========================================
// DELETE ACCOUNT
// ==========================================

function deleteAccount(id) {

    if (accounts.length <= 1) {

        alert("You must keep at least one account.");
        return;

    }

    const account = accounts.find(
        item => String(item.id) === String(id)
    );

    if (!account) return;

    const confirmDelete = confirm(
        `Are you sure you want to delete ${account.name} and all its transactions?`
    );

    if (!confirmDelete) return;

    accounts = accounts.filter(
        item => String(item.id) !== String(id)
    );

    transactions = transactions.filter(
        transaction =>
            String(transaction.accountId) !== String(id)
    );

    if (String(activeAccountId) === String(id)) {

        activeAccountId = accounts[0].id;

    }

    saveData();

    updateWelcomeName();
    updateAccountName();
    renderAccounts();
    updateDashboard();
}

// ==========================================
// DISPLAY ACCOUNTS
// ==========================================

function renderAccounts() {

    const accountList =
        document.getElementById("accountList");

    if (!accountList) return;

    accountList.innerHTML = "";

    accounts.forEach(account => {

        const row = document.createElement("div");

        row.className = "account-item";

        const nameButton = document.createElement("button");

        nameButton.type = "button";

        nameButton.textContent =
            account.name +
            (String(account.id) === String(activeAccountId)
                ? " ✓"
                : "");

        nameButton.onclick = () =>
            switchAccount(account.id);

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.textContent = "✕";
        deleteButton.title = "Delete account";

        deleteButton.onclick = () =>
            deleteAccount(account.id);

        row.appendChild(nameButton);
        row.appendChild(deleteButton);

        accountList.appendChild(row);

    });
}

// ==========================================
// UPDATE DASHBOARD
// ==========================================

function updateDashboard() {

    let totalIncome = 0;
    let totalExpense = 0;

    const accountTransactions = transactions.filter(
        transaction =>
            String(transaction.accountId) ===
            String(activeAccountId)
    );

    accountTransactions.forEach(transaction => {

        const amount = Number(transaction.amount) || 0;

        if (transaction.type === "income") {

            totalIncome += amount;

        } else if (transaction.type === "expense") {

            totalExpense += amount;

        }

    });

    const balance = totalIncome - totalExpense;

    document.getElementById("balance").textContent =
        formatMoney(balance);

    document.getElementById("income").textContent =
        formatMoney(totalIncome);

    document.getElementById("expense").textContent =
        formatMoney(totalExpense);

    renderTransactions(accountTransactions);
}

// ==========================================
// MONEY FORMAT
// ==========================================

function formatMoney(amount) {

    return "₹" + Number(amount).toLocaleString("en-IN", {

        minimumFractionDigits: 2,
        maximumFractionDigits: 2

    });

}

// ==========================================
// DATE HELPERS
// ==========================================

function getTodayDate() {

    const now = new Date();

    const year = now.getFullYear();

    const month = String(now.getMonth() + 1).padStart(2, "0");

    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getCurrentMonth() {

    return getTodayDate().slice(0, 7);

}

// ==========================================
// ADD INCOME / EXPENSE
// ==========================================

const incomeBtn =
    document.getElementById("incomeBtn");

const addBtn =
    document.getElementById("addBtn");

const transactionForm =
    document.getElementById("transactionForm");

const formTitle =
    document.getElementById("formTitle");

const saveBtn =
    document.getElementById("saveBtn");

function openTransactionForm(type) {

    currentTransactionType = type;

    transactionForm.hidden = false;

    formTitle.textContent =
        type === "income" ? "Add Income" : "Add Expense";

    saveBtn.textContent =
        type === "income" ? "Save Income" : "Save Expense";

    transactionForm.reset();

    document.getElementById("dateInput").value =
        getTodayDate();
}

incomeBtn.addEventListener("click", () =>
    openTransactionForm("income")
);

addBtn.addEventListener("click", () =>
    openTransactionForm("expense")
);

// ==========================================
// SAVE TRANSACTION
// ==========================================

transactionForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const amount = Number(
        document.getElementById("amountInput").value
    );

    const category =
        document.getElementById("categoryInput").value;

    const date =
        document.getElementById("dateInput").value;

    const description =
        document.getElementById("descriptionInput").value.trim();

    if (!Number.isFinite(amount) || amount <= 0) {

        alert("Please enter a valid amount.");
        return;

    }

    if (!category || !date) {

        alert("Please fill all required fields.");
        return;

    }

    const newTransaction = {

        id: Date.now() + "_" +
            Math.random().toString(36).slice(2, 7),

        accountId: activeAccountId,

        type: currentTransactionType,

        amount: amount,

        category: category,

        date: date,

        description: description

    };

    transactions.push(newTransaction);

    saveData();

    transactionForm.reset();

    transactionForm.hidden = true;

    updateDashboard();

    alert("Transaction saved successfully!");

});

// ==========================================
// CANCEL FORM
// ==========================================

document.getElementById("cancelBtn").addEventListener(
    "click",
    () => {

        transactionForm.reset();

        transactionForm.hidden = true;

    }
);

// ==========================================
// DISPLAY TRANSACTIONS
// ==========================================

function renderTransactions(accountTransactions) {

    const transactionList =
        document.getElementById("transactionList");

    transactionList.innerHTML = "";

    if (accountTransactions.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.className = "empty";

        emptyMessage.textContent =
            "No transactions yet. Add your first transaction!";

        transactionList.appendChild(emptyMessage);

        return;

    }

    const sortedTransactions =
        [...accountTransactions].sort((a, b) => {

            const dateDifference =
                new Date(b.date) - new Date(a.date);

            return dateDifference ||
                String(b.id).localeCompare(String(a.id));

        });

    sortedTransactions.forEach(transaction => {

        const item = document.createElement("div");

        item.className = "transaction-item";

        const details = document.createElement("div");

        details.className = "transaction-details";

        const category = document.createElement("h3");

        category.textContent = transaction.category;

        const description = document.createElement("p");

        description.textContent =
            transaction.description || transaction.category;

        const date = document.createElement("small");

        date.textContent = transaction.date;

        details.appendChild(category);
        details.appendChild(description);
        details.appendChild(date);

        const amount = document.createElement("h3");

        amount.textContent =
            (transaction.type === "income" ? "+" : "-") +
            formatMoney(transaction.amount);

        amount.style.color =
            transaction.type === "income"
                ? "#16a34a"
                : "#dc2626";

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";

        deleteButton.textContent = "✕";

        deleteButton.title = "Delete transaction";

        deleteButton.onclick = () =>
            deleteTransaction(transaction.id);

        item.appendChild(details);
        item.appendChild(amount);
        item.appendChild(deleteButton);

        transactionList.appendChild(item);

    });
}

// ==========================================
// DELETE TRANSACTION
// ==========================================

function deleteTransaction(id) {

    if (!confirm("Do you want to delete this transaction?")) {
        return;
    }

    transactions = transactions.filter(
        transaction =>
            String(transaction.id) !== String(id)
    );

    saveData();

    updateDashboard();
}

// ==========================================
// RESET CURRENT ACCOUNT
// ==========================================

document.getElementById("resetBtn").addEventListener(
    "click",
    () => {

        const confirmReset = confirm(
            "Are you sure you want to reset all transactions of this account?"
        );

        if (!confirmReset) return;

        transactions = transactions.filter(
            transaction =>
                String(transaction.accountId) !==
                String(activeAccountId)
        );

        saveData();

        updateDashboard();

        alert("Current account transactions have been reset!");

    }
);

// ==========================================
// ACCOUNT MENU
// ==========================================

const profileBtn =
    document.getElementById("profileBtn");

const accountMenu =
    document.getElementById("accountMenu");

profileBtn.addEventListener("click", () => {

    accountMenu.style.display =
        accountMenu.style.display === "block"
            ? "none"
            : "block";

});

document.addEventListener("click", function(event) {

    if (
        !profileBtn.contains(event.target) &&
        !accountMenu.contains(event.target)
    ) {

        accountMenu.style.display = "none";

    }

});

// ==========================================
// PDF MONEY FORMAT
// ==========================================

function formatPdfMoney(amount) {

    return "INR " + Number(amount).toLocaleString("en-IN", {

        minimumFractionDigits: 2,
        maximumFractionDigits: 2

    });

}

// ==========================================
// DOWNLOAD PDF REPORT
// ==========================================

const downloadPdfBtn =
    document.getElementById("downloadPdfBtn");

downloadPdfBtn.addEventListener("click", downloadPDFReport);

function downloadPDFReport() {

    // CHECK PDF LIBRARY

    const PDFLibrary =
        window.jspdf?.jsPDF || window.jsPDF;

    if (!PDFLibrary) {

        alert(
            "PDF library is not loaded. Please refresh the page or check your browser's network settings."
        );

        return;
    }

    const selectedMonth =
        document.getElementById("reportMonth").value;

    if (!selectedMonth) {

        alert("Please select a month first.");

        return;
    }

    const account = getActiveAccount();

    if (!account) {

        alert("Please select an account.");

        return;
    }

    // GET ACTIVE ACCOUNT TRANSACTIONS

    const accountTransactions = transactions.filter(
        transaction =>
            String(transaction.accountId) ===
            String(activeAccountId)
    );

    // FILTER SELECTED MONTH

    const monthlyTransactions = accountTransactions
        .filter(transaction =>
            String(transaction.date || "").startsWith(selectedMonth)
        )
        .sort((a, b) =>
            String(a.date).localeCompare(String(b.date))
        );

    // CALCULATE TOTALS

    let monthlyIncome = 0;
    let monthlyExpense = 0;

    monthlyTransactions.forEach(transaction => {

        const amount = Number(transaction.amount) || 0;

        if (transaction.type === "income") {

            monthlyIncome += amount;

        } else if (transaction.type === "expense") {

            monthlyExpense += amount;

        }

    });

    const monthlySavings =
        monthlyIncome - monthlyExpense;

    // CREATE PDF

    const doc = new PDFLibrary();

    // REPORT MONTH

    const monthName = new Date(
        Number(selectedMonth.slice(0, 4)),
        Number(selectedMonth.slice(5, 7)) - 1
    ).toLocaleDateString("en-IN", {

        month: "long",
        year: "numeric"

    });

    // PDF HEADER

    doc.setFontSize(24);

    doc.setTextColor(35, 75, 145);

    doc.text("SpendWise.", 14, 20);

    doc.setFontSize(12);

    doc.setTextColor(80, 80, 80);

    doc.text("Monthly Financial Report", 14, 29);

    doc.setFontSize(10);

    doc.text(`Account: ${account.name}`, 14, 40);

    doc.text(`Report Month: ${monthName}`, 14, 47);

    doc.text(
        `Generated: ${new Date().toLocaleDateString("en-IN")}`,
        14,
        54
    );

    // DIVIDER

    doc.setDrawColor(200, 200, 200);

    doc.line(14, 59, 196, 59);

    // FINANCIAL SUMMARY

    doc.setFontSize(14);

    doc.setTextColor(35, 75, 145);

    doc.text("Financial Summary", 14, 70);

    doc.setFontSize(11);

    doc.setTextColor(40, 40, 40);

    doc.text(
        `Total Income: ${formatPdfMoney(monthlyIncome)}`,
        14,
        82
    );

    doc.text(
        `Total Expenses: ${formatPdfMoney(monthlyExpense)}`,
        14,
        91
    );

    doc.text(
        `Net Savings: ${formatPdfMoney(monthlySavings)}`,
        14,
        100
    );

    doc.text(
        `Total Transactions: ${monthlyTransactions.length}`,
        14,
        109
    );

    // TRANSACTION TABLE

    doc.setFontSize(14);

    doc.setTextColor(35, 75, 145);

    doc.text("Transaction Details", 14, 123);

    // CHECK AUTOTABLE PLUGIN

    if (typeof doc.autoTable !== "function") {

        alert(
            "PDF table library is not loaded. Please refresh the page and try again."
        );

        return;
    }

    const tableRows = monthlyTransactions.map(transaction => {

        return [

            transaction.date || "-",

            transaction.category || "-",

            transaction.description || "-",

            transaction.type === "income"
                ? "Income"
                : "Expense",

            formatPdfMoney(transaction.amount)

        ];

    });

    doc.autoTable({

        startY: 130,

        head: [[
            "Date",
            "Category",
            "Description",
            "Type",
            "Amount"
        ]],

        body: tableRows.length
            ? tableRows
            : [[
                "-",
                "-",
                "No transactions this month",
                "-",
                "-"
            ]],

        theme: "grid",

        styles: {

            fontSize: 8,

            cellPadding: 3,

            overflow: "linebreak"

        },

        headStyles: {

            fillColor: [35, 75, 145],

            textColor: 255

        },

        columnStyles: {

            0: { cellWidth: 25 },

            1: { cellWidth: 30 },

            2: { cellWidth: 65 },

            3: { cellWidth: 25 },

            4: { cellWidth: 35 }

        },

        margin: {

            left: 14,

            right: 14

        }

    });

    // FOOTER ON EVERY PAGE

    const pageCount =
        doc.internal.getNumberOfPages();

    for (let i = 1; i <= pageCount; i++) {

        doc.setPage(i);

        doc.setFontSize(8);

        doc.setTextColor(120, 120, 120);

        doc.text(

            `SpendWise | Page ${i} of ${pageCount}`,

            105,

            290,

            { align: "center" }

        );

    }

    // DOWNLOAD FILE

    const safeAccountName =
        account.name.replace(/[^a-z0-9]/gi, "_");

    doc.save(
        `SpendWise_${safeAccountName}_${selectedMonth}.pdf`
    );

}

// ==========================================
// START APPLICATION
// ==========================================

initializeApp();

// MAKE FUNCTIONS AVAILABLE TO HTML

window.createAccount = createAccount;
window.switchAccount = switchAccount;
window.deleteAccount = deleteAccount;