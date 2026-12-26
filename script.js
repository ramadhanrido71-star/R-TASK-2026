
const KEY = "tasktrack_semester1";

let tasks = JSON.parse(localStorage.getItem(KEY) || "[]");

const $ = (id) => document.getElementById(id);

const fields = [
    "course",
    "topic",
    "announced",
    "deadline",
    "type",
    "details",
    "link",
    "status",
    "group"
];

// SIMPAN DATA
function save() {
    localStorage.setItem(KEY, JSON.stringify(tasks));
    render();
}

// FORMAT TANGGAL
function formatDate(date) {
    if (!date) return "-";

    return new Date(date + "T00:00:00")
        .toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
}

// MENGAMANKAN TEKS HTML
function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// TAMPILKAN DATA
function render() {

    $("total").textContent = tasks.length;

    $("todo").textContent = tasks.filter(
        t => t.status === "Belum dikerjakan"
    ).length;

    $("doing").textContent = tasks.filter(
        t => t.status === "Sedang dikerjakan"
    ).length;

    $("done").textContent = tasks.filter(
        t => ["Selesai", "Sudah dikumpulkan"].includes(t.status)
    ).length;

    const search = $("search").value.toLowerCase();
    const course = $("filterCourse").value;
    const status = $("filterStatus").value;

    const filtered = tasks.filter(t => {

        const matchSearch =
            (t.topic + " " + t.course + " " + t.details)
            .toLowerCase()
            .includes(search);

        const matchCourse =
            !course || t.course === course;

        const matchStatus =
            !status || t.status === status;

        return matchSearch && matchCourse && matchStatus;

    }).sort((a, b) =>
        (a.deadline || "9999").localeCompare(
            b.deadline || "9999"
        )
    );

    $("taskRows").innerHTML = filtered.map(t => {

        let statusClass = "belum";

        if (t.status === "Sedang dikerjakan") {
            statusClass = "proses";
        }

        if (
            t.status === "Selesai" ||
            t.status === "Sudah dikumpulkan"
        ) {
            statusClass = "selesai";
        }

        return `
        <tr>
            <td>
                <strong>${escapeHTML(t.course)}</strong>
                <br>
                ${escapeHTML(t.topic)}
                <br>
                <small>${escapeHTML(t.type)}</small>
            </td>

            <td>${formatDate(t.announced)}</td>

            <td>${formatDate(t.deadline)}</td>

            <td>
                ${escapeHTML(t.details || "-")}
                ${t.link ? `
                    <br>
                    <a href="${escapeHTML(t.link)}"
                       target="_blank"
                       rel="noopener"
                       style="color:#29c6d3">
                       Buka Referensi
                    </a>
                ` : ""}
            </td>

            <td>
                <span class="badge ${statusClass}">
                    ${escapeHTML(t.status)}
                </span>
            </td>

            <td>
                <div class="actions">
                    <button data-edit="${t.id}">
                        Edit
                    </button>

                    <button data-delete="${t.id}">
                        Hapus
                    </button>
                </div>
            </td>
        </tr>
        `;

    }).join("");

    $("empty").style.display =
        filtered.length ? "none" : "block";

    document.querySelectorAll("[data-edit]").forEach(button => {
        button.onclick = () => editTask(button.dataset.edit);
    });

    document.querySelectorAll("[data-delete]").forEach(button => {
        button.onclick = () => deleteTask(button.dataset.delete);
    });
}

// RESET FORM
function clearForm() {
    $("taskForm").reset();

    $("editId").value = "";

    $("formTitle").textContent = "+ Tambah Tugas Baru";

    $("saveBtn").textContent = "Simpan Tugas";
}

// TAMBAH DAN EDIT TUGAS
$("taskForm").addEventListener("submit", function(e) {

    e.preventDefault();

    const id = $("editId").value;

    const task = {
        id: id || String(Date.now())
    };

    fields.forEach(field => {
        task[field] = $(field).value.trim();
    });

    if (id) {

        tasks = tasks.map(t =>
            t.id === id ? task : t
        );

    } else {

        tasks.push(task);

    }

    save();
    clearForm();

});

// EDIT TUGAS
function editTask(id) {

    const task = tasks.find(t => t.id === id);

    if (!task) return;

    fields.forEach(field => {
        $(field).value = task[field] || "";
    });

    $("editId").value = id;

    $("formTitle").textContent = "Edit Tugas";

    $("saveBtn").textContent = "Simpan Perubahan";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}

// HAPUS TUGAS
function deleteTask(id) {

    if (!confirm("Yakin ingin menghapus tugas ini?")) {
        return;
    }

    tasks = tasks.filter(t => t.id !== id);

    save();

}

// PENCARIAN DAN FILTER
["search", "filterCourse", "filterStatus"].forEach(id => {

    $(id).addEventListener("input", render);

});

// BERSIHKAN FORM
$("resetBtn").addEventListener("click", () => {

    setTimeout(clearForm, 0);

});

// EKSPOR CSV
$("exportBtn").addEventListener("click", () => {

    const columns = [
        "course",
        "topic",
        "announced",
        "deadline",
        "type",
        "details",
        "link",
        "status",
        "group"
    ];

    const csv = [
        columns.join(","),

        ...tasks.map(task =>
            columns.map(key =>
                '"' + String(task[key] || "")
                    .replace(/"/g, '""') + '"'
            ).join(",")
        )

    ].join("\n");

    const blob = new Blob(
        ["\ufeff" + csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;
    a.download = "rekap-tugas-kuliah.csv";

    a.click();

    URL.revokeObjectURL(url);

});

// JALANKAN WEBSITE
render();
