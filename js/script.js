// Sends the user to the login page if the server says they are not logged in.
function authFetch(url, options) {
    return fetch(url, options).then(function (res) {
        if (res.status === 401) {
            window.location.href = "login.html";
            return new Promise(function () {});
        }
        return res;
    });
}

document.addEventListener("DOMContentLoaded", function () {
    highlightActiveNav();
    setupLoginStatus();
    setupLoginForm();
    setupBooksPage();
    setupBorrowPage();
    setupReportsPage();
    setupContactForm();
});

function highlightActiveNav() {
    const current = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".sidebar nav a[data-page]").forEach(function (link) {
        if (link.getAttribute("data-page") === current) {
            link.classList.add("active");
        }
    });
}

function setupLoginStatus() {
    const loginLink = document.getElementById("loginNavLink");
    if (!loginLink) return;

    fetch("php/checkSession.php")
        .then(function (res) { return res.json(); })
        .then(function (data) {
            if (data.loggedIn) {
                loginLink.querySelector(".nav-label").textContent = "Logout (" + data.username + ")";
                loginLink.setAttribute("href", "#");
                loginLink.addEventListener("click", function (e) {
                    e.preventDefault();
                    fetch("php/logout.php").then(function () {
                        window.location.href = "login.html";
                    });
                });
            }
        })
        .catch(function () { /* PHP not running yet — ignore on a static preview */ });
}

function setupLoginForm() {
    const form = document.getElementById("loginForm");
    if (!form) return;

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        const formData = new FormData(form);
        const msg = document.getElementById("loginMessage");

        fetch("php/login.php", { method: "POST", body: formData })
            .then(function (res) { return res.json(); })
            .then(function (data) {
                showMessage(msg, data.message, data.success);
                if (data.success) {
                    setTimeout(function () { window.location.href = "index.html"; }, 600);
                }
            })
            .catch(function () { showMessage(msg, "Could not reach the server.", false); });
    });
}

function setupBooksPage() {
    const tableBody = document.getElementById("booksTableBody");
    if (!tableBody) return;

    const searchInput = document.getElementById("bookSearch");
    const addForm = document.getElementById("addBookForm");
    const modal = document.getElementById("addBookModal");

    function loadBooks(term) {
        const url = "php/getBooks.php" + (term ? "?search=" + encodeURIComponent(term) : "");
        fetch(url)
            .then(function (res) { return res.json(); })
            .then(renderBooks)
            .catch(function () {
                tableBody.innerHTML = "<tr><td colspan='5' class='empty-state'>Could not load books. Is XAMPP running?</td></tr>";
            });
    }

    function renderBooks(books) {
        if (!books || books.length === 0) {
            tableBody.innerHTML = "<tr><td colspan='5' class='empty-state'>No books found.</td></tr>";
            return;
        }
        tableBody.innerHTML = books.map(function (b) {
            return "<tr>" +
                "<td>" + escapeHtml(b.Title) + "</td>" +
                "<td>" + escapeHtml(b.Author) + "</td>" +
                "<td>" + escapeHtml(b.Category) + "</td>" +
                "<td>" + b.Quantity + "</td>" +
                "<td><button class='btn btn-danger' data-id='" + b.BookID + "' onclick='deleteBook(this)'>Delete</button></td>" +
                "</tr>";
        }).join("");
    }

    if (searchInput) {
        searchInput.addEventListener("input", function () {
            loadBooks(searchInput.value.trim());
        });
    }

    if (addForm) {
        addForm.addEventListener("submit", function (e) {
            e.preventDefault();
            const formData = new FormData(addForm);
            authFetch("php/addBook.php", { method: "POST", body: formData })
                .then(function (res) { return res.json(); })
                .then(function (data) {
                    if (data.success) {
                        addForm.reset();
                        if (modal) modal.classList.remove("show");
                        loadBooks(searchInput ? searchInput.value.trim() : "");
                    } else {
                        alert(data.message);
                    }
                });
        });
    }

    loadBooks("");
}

function deleteBook(button) {
    if (!confirm("Delete this book?")) return;
    const formData = new FormData();
    formData.append("bookId", button.getAttribute("data-id"));

    authFetch("php/deleteBook.php", { method: "POST", body: formData })
        .then(function (res) { return res.json(); })
        .then(function () { window.location.reload(); });
}

function openAddBookModal() {
    const modal = document.getElementById("addBookModal");
    if (modal) modal.classList.add("show");
}

function closeAddBookModal() {
    const modal = document.getElementById("addBookModal");
    if (modal) modal.classList.remove("show");
}

function setupBorrowPage() {
    const recordsBody = document.getElementById("recordsTableBody");
    const borrowForm = document.getElementById("borrowForm");
    if (!recordsBody && !borrowForm) return;

    if (borrowForm) {
        fetch("php/getBooks.php")
            .then(function (res) { return res.json(); })
            .then(function (books) {
                const select = document.getElementById("bookSelect");
                select.innerHTML = books.map(function (b) {
                    return "<option value='" + b.BookID + "'>" + escapeHtml(b.Title) + " (" + b.Quantity + " available)</option>";
                }).join("");
            });

        borrowForm.addEventListener("submit", function (e) {
            e.preventDefault();
            const formData = new FormData(borrowForm);
            authFetch("php/borrowBook.php", { method: "POST", body: formData })
                .then(function (res) { return res.json(); })
                .then(function (data) {
                    alert(data.message);
                    if (data.success) window.location.reload();
                });
        });
    }

    function loadRecords() {
        authFetch("php/getBorrowRecords.php")
            .then(function (res) { return res.json(); })
            .then(renderRecords)
            .catch(function () {
                recordsBody.innerHTML = "<tr><td colspan='6' class='empty-state'>Could not load records. Is XAMPP running?</td></tr>";
            });
    }

    function renderRecords(records) {
        if (!records || records.length === 0) {
            recordsBody.innerHTML = "<tr><td colspan='6' class='empty-state'>No borrow records yet.</td></tr>";
            return;
        }
        recordsBody.innerHTML = records.map(function (r) {
            const badge = r.Status === "Issued"
                ? "<span class='badge badge-issued'>Issued</span>"
                : "<span class='badge badge-returned'>Returned</span>";
            const action = r.Status === "Issued"
                ? "<button class='btn btn-purple' onclick='returnBook(" + r.BorrowID + ")'>Return</button>"
                : "—";
            return "<tr>" +
                "<td>" + escapeHtml(r.StudentName) + "</td>" +
                "<td>" + escapeHtml(r.BookTitle) + "</td>" +
                "<td>" + r.IssueDate + "</td>" +
                "<td>" + (r.ReturnDate || "—") + "</td>" +
                "<td>" + badge + "</td>" +
                "<td>" + action + "</td>" +
                "</tr>";
        }).join("");
    }

    if (recordsBody) loadRecords();
}

function returnBook(borrowId) {
    const formData = new FormData();
    formData.append("borrowId", borrowId);
    authFetch("php/returnBook.php", { method: "POST", body: formData })
        .then(function (res) { return res.json(); })
        .then(function () { window.location.reload(); });
}

function setupReportsPage() {
    const el = document.getElementById("reportStats");
    if (!el) return;

    authFetch("php/getReports.php")
        .then(function (res) { return res.json(); })
        .then(function (data) {
            document.getElementById("statTotalTitles").textContent = data.totalTitles;
            document.getElementById("statTotalBooks").textContent = data.totalBooks;
            document.getElementById("statIssued").textContent = data.issued;
            document.getElementById("statReturned").textContent = data.returned;
        })
        .catch(function () { /* leave placeholders if PHP isn't running */ });
}

function setupContactForm() {
    const form = document.getElementById("contactForm");
    if (!form) return;

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        const formData = new FormData(form);
        const msg = document.getElementById("contactMessage");

        fetch("php/contact.php", { method: "POST", body: formData })
            .then(function (res) { return res.json(); })
            .then(function (data) {
                showMessage(msg, data.message, data.success);
                if (data.success) form.reset();
            })
            .catch(function () { showMessage(msg, "Could not reach the server.", false); });
    });
}

function showMessage(el, text, success) {
    if (!el) return;
    el.textContent = text;
    el.classList.remove("success", "error");
    el.classList.add("show", success ? "success" : "error");
}

function escapeHtml(str) {
    if (str === null || str === undefined) return "";
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}
