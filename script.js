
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

        const id = escapeHTML(t.id);

        return `
            <li>
                <article class="task-card">
                    <header class="task-heading">
                        <div>
                            <p class="task-course">${escapeHTML(t.course)}</p>
                            <h3>${escapeHTML(t.topic)}</h3>
                        </div>
                        <span class="badge ${statusClass}">${escapeHTML(t.status)}</span>
                    </header>

                    <dl class="task-meta">
                        <div><dt>Tanggal Info</dt><dd>${formatDate(t.announced)}</dd></div>
                        <div><dt>Deadline</dt><dd>${formatDate(t.deadline)}</dd></div>
                        ${t.type ? `<div><dt>Bentuk Tugas</dt><dd>${escapeHTML(t.type)}</dd></div>` : ""}
                        ${t.group ? `<div><dt>Kelompok / PJ</dt><dd>${escapeHTML(t.group)}</dd></div>` : ""}
                    </dl>

                    ${t.details ? `<p class="task-details">${escapeHTML(t.details)}</p>` : ""}
                    ${t.link ? `
                        <a class="task-link" href="${escapeHTML(t.link)}" target="_blank" rel="noopener">
                            <svg class="icon" aria-hidden="true"><use href="#i-external"/></svg>
                            Buka Referensi
                        </a>
                    ` : ""}

                    <div class="actions">
                        <button type="button" data-edit="${id}">
                            <svg class="icon" aria-hidden="true"><use href="#i-edit"/></svg> Edit
                        </button>
                        <button type="button" class="delete-button" data-delete="${id}">
                            <svg class="icon" aria-hidden="true"><use href="#i-trash"/></svg> Hapus
                        </button>
                    </div>
                </article>
            </li>
        `;

    }).join("");

    $("empty").hidden = filtered.length > 0;
    $("emptyAdd").hidden = tasks.length > 0;
    $("emptyMessage").textContent = tasks.length
        ? "Tidak ada tugas yang cocok dengan pencarian atau filter."
        : "Belum ada tugas yang ditambahkan.";

    document.querySelectorAll("[data-edit]").forEach(button => {
        button.onclick = () => editTask(button.dataset.edit);
    });

    document.querySelectorAll("[data-delete]").forEach(button => {
        button.onclick = () => deleteTask(button.dataset.delete);
    });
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
    $("taskForm").reset();
    $("formFeedback").textContent = id ? "Perubahan disimpan." : "Tugas ditambahkan.";

});

// EDIT TUGAS
function editTask(id) {

    const task = tasks.find(t => t.id === id);

    if (!task) return;

    fields.forEach(field => {
        $(field).value = task[field] || "";
    });

    $("editId").value = id;

    $("formTitleText").textContent = "Edit Tugas";
    $("saveBtn").textContent = "Simpan Perubahan";
    $("formFeedback").textContent = "";

    $("formTitle").focus({ preventScroll: true });
    $("tambah").scrollIntoView();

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
$("taskForm").addEventListener("reset", () => {
    $("editId").value = "";
    $("formTitleText").textContent = "Tambah Tugas Baru";
    $("saveBtn").textContent = "Simpan Tugas";
    $("formFeedback").textContent = "";
});

// EKSPOR CSV
$("exportBtn").addEventListener("click", () => {

    const csv = [
        fields.join(","),

        ...tasks.map(task =>
            fields.map(key =>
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

    document.body.append(a);
    a.click();
    a.remove();

    URL.revokeObjectURL(url);

});

$("printBtn").addEventListener("click", () => window.print());

const navLinks = Array.from(document.querySelectorAll(".bottom-nav a"));
const navSections = navLinks.map(link => $(link.hash.slice(1)));

function updateNavigation() {
    const atBottom = window.scrollY > 0 &&
        Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight;
    const active = atBottom ? navLinks.length - 1 : navSections.findLastIndex(
        section => section.getBoundingClientRect().top <= window.innerHeight / 3
    );

    navLinks.forEach((link, index) => {
        if (index === active) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }
    });
}

window.addEventListener("scroll", updateNavigation, { passive: true });
window.addEventListener("resize", updateNavigation);

// JALANKAN WEBSITE
render();
updateNavigation();
