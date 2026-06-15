<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>{{ config('app.name', 'Laravel Monitoring') }}</title>

        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Playfair+Display:wght@400;600;700&display=swap" rel="stylesheet">

        <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>

        <style>
            body { font-family: 'DM Sans', sans-serif; background-color: #F3F6F3; }
            .font-serif { font-family: 'Playfair Display', serif; }
        </style>
    </head>
    <body class="antialiased min-h-screen flex flex-col">

        <div class="flex-1 flex flex-col">
            <div class="bg-white border-b border-[#e3e3e0] px-6 h-14 flex items-center justify-between sticky top-0 z-50">
                <div class="font-serif text-lg font-semibold text-[#1b1b18] flex items-center gap-2">
                    <i class="fas fa-chart-line text-[#6A1B9A]"></i> Public Project Monitoring Dashboard
                </div>
                <div class="flex items-center gap-4">
                    <span class="text-sm text-gray-500"><i class="far fa-calendar-alt"></i> Live Data</span>
                </div>
            </div>

            <div class="p-6 w-full max-w-7xl mx-auto space-y-6">
                <div class="bg-gradient-to-r from-[#4A148C] via-[#6A1B9A] to-[#9C27B0] rounded-xl p-6 text-white shadow-md">
                    <h1 class="font-serif text-2xl font-bold mb-2">Arusha Health & Infrastructure Portal 👋</h1>
                    <p class="text-sm text-white/80 max-w-2xl">Fuatilia kwa urahisi ujenzi, ununuzi wa vifaa vya matibabu, bajeti na maendeleo ya miradi ya afya katika mkoa wetu.</p>
                </div>

                <div class="bg-white border border-[#e3e3e0] rounded-xl p-6 shadow-sm">
                    <h3 class="font-serif font-bold text-lg text-[#1b1b18] mb-4">Facility Projects Portal</h3>

                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse text-sm">
                            <thead>
                                <tr class="border-b-2 border-gray-100 bg-gray-50/70">
                                    <th class="p-3 text-xs font-bold uppercase text-[#706f6c]">Project Name</th>
                                    <th class="p-3 text-xs font-bold uppercase text-[#706f6c]">Budget</th>
                                    <th class="p-3 text-xs font-bold uppercase text-[#706f6c]">Timeline</th>
                                    <th class="p-3 text-xs font-bold uppercase text-[#706f6c]">Progress</th>
                                    <th class="p-3 text-xs font-bold uppercase text-[#706f6c]">Status</th>
                                    <th class="p-3 text-xs font-bold uppercase text-[#706f6c] text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody id="projectsTableBody">
                                <tr>
                                    <td colSpan="6" class="p-8 text-center text-gray-500">
                                        <i class="fas fa-spinner animate-spin text-[#6A1B9A] text-xl mb-2 block"></i> Loading projects from backend...
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>

        <div id="detailsModal" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center hidden opacity-0 transition-opacity duration-300 overflow-y-auto">
            <div class="bg-white w-full max-w-xl rounded-xl shadow-xl overflow-hidden my-8 transform translate-y-4 transition-transform duration-300 max-h-[90vh] flex flex-col">
                <div class="bg-gradient-to-r from-[#0D3B1F] to-[#1B5E20] p-4 text-white flex justify-between items-center shrink-0">
                    <h3 class="font-serif font-bold text-lg flex items-center gap-2">
                        <i class="fas fa-info-circle text-[#F8B803]"></i> Project Details & Feedback
                    </h3>
                    <button onclick="closeModal()" class="text-white hover:text-gray-200 text-xl font-bold cursor-pointer">&times;</button>
                </div>

                <div class="p-6 space-y-4 overflow-y-auto flex-1">
                    <div>
                        <span class="text-xs font-bold uppercase text-gray-400 block">Project Title</span>
                        <h4 id="modalProjectName" class="text-[#1b1b18] font-bold text-lg">-</h4>
                    </div>

                    <div class="grid grid-cols-2 gap-4 border-t border-gray-100 pt-3">
                        <div>
                            <span class="text-xs font-bold uppercase text-gray-400 block"><i class="fas fa-wallet text-green-600 mr-1"></i> Budget Allocation</span>
                            <span id="modalProjectBudget" class="text-green-700 font-bold text-base">-</span>
                        </div>
                        <div>
                            <span class="text-xs font-bold uppercase text-gray-400 block"><i class="fas fa-user-tie text-purple-600 mr-1"></i> Coordinator Name</span>
                            <span id="modalCoordinatorName" class="px-2 py-0.5 rounded text-sm font-semibold">-</span>
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-4 border-t border-gray-100 pt-3">
                        <div>
                            <span class="text-xs font-bold uppercase text-gray-400 block"><i class="far fa-calendar-check mr-1"></i> Launch Date</span>
                            <span id="modalStartDate" class="text-gray-700 text-sm">-</span>
                        </div>
                        <div>
                            <span class="text-xs font-bold uppercase text-gray-400 block"><i class="far fa-calendar-times mr-1"></i> Completion Date</span>
                            <span id="modalEndDate" class="text-gray-700 text-sm">-</span>
                        </div>
                    </div>

                    <div class="border-t border-gray-100 pt-3 mb-4">
                        <span class="text-xs font-bold uppercase text-gray-400 block mb-1">Implementation Progress</span>
                        <div class="flex items-center gap-3">
                            <div class="flex-1 bg-gray-200 h-2.5 rounded-full overflow-hidden">
                                <div id="modalProgressBar" class="bg-[#4CAF50] h-full" style="width: 0%"></div>
                            </div>
                            <span id="modalProgressValue" class="text-sm font-bold text-gray-700">0%</span>
                        </div>
                    </div>

                    <div class="border-t border-gray-200 pt-4 bg-gray-50/50 p-4 rounded-xl border">
                        <h5 class="font-serif font-bold text-[#1b1b18] mb-3 text-sm flex items-center gap-1">
                            <i class="fas fa-comment-dots text-orange-600"></i> Give Your Feedback
                        </h5>

                        <form id="feedbackForm" onsubmit="submitFeedback(event)" class="space-y-3">
                            <input type="hidden" id="db_project_id">

                            <div>
                                <label class="text-xs font-bold text-gray-500 block mb-1">Your Name (Optional)</label>
                                <input type="text" id="db_citizen_name" class="w-full text-xs p-2 border border-gray-300 rounded bg-white" placeholder="e.g. John Mwangi or leave blank">
                            </div>

                            <div class="grid grid-cols-2 gap-2">
                                <div>
                                    <label class="text-xs font-bold text-gray-500 block mb-1">Category *</label>
                                    <select id="db_category" class="w-full text-xs p-2 border border-gray-300 rounded bg-white" required>
                                        <option value="general">general</option>
                                        <option value="issue">issue</option>
                                        <option value="question">question</option>
                                    </select>
                                </div>
                                <div>
                                    <label class="text-xs font-bold text-gray-500 block mb-1">Rating (1-5)</label>
                                    <select id="db_rating" class="w-full text-xs p-2 border border-gray-300 rounded bg-white">
                                        <option value="">Select Rating</option>
                                        <option value="5">5 - Excellent</option>
                                        <option value="4">4 - Very Good</option>
                                        <option value="3">3 - Good</option>
                                        <option value="2">2 - Fair</option>
                                        <option value="1">1 - Poor</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label class="text-xs font-bold text-gray-500 block mb-1">Your Comment *</label>
                                <textarea id="db_comment" rows="3" class="w-full text-xs p-2 border border-gray-300 rounded bg-white" placeholder="Write your feedback message here..." required></textarea>
                            </div>

                            <button type="submit" id="submitBtn" class="w-full bg-[#d9531e] hover:bg-[#c44517] text-white text-xs font-bold py-2 rounded shadow transition flex items-center justify-center gap-1 cursor-pointer">
                                <i class="fa fa-paper-plane"></i> Submit Feedback
                            </button>
                        </form>
                    </div>
                </div>

                <div class="bg-gray-50 px-6 py-3 flex justify-end border-t border-gray-100 shrink-0">
                    <button onclick="closeModal()" class="bg-gray-200 hover:bg-gray-300 text-gray-800 text-xs font-bold px-4 py-2 rounded-md cursor-pointer">
                        Close
                    </button>
                </div>
            </div>
        </div>

        <script>
            let loadedProjects = [];

            function formatBudget(value) {
                if (value === undefined || value === null || String(value).includes('[object Object]')) {
                    return "TSh 0";
                }
                const parsed = parseFloat(value);
                return isNaN(parsed) ? "TSh 0" : "TSh " + parsed.toLocaleString();
            }

            function formatDate(dateStr) {
                if (!dateStr || String(dateStr).startsWith("0000") || dateStr === "null") {
                    return "No Date";
                }
                try {
                    const d = new Date(dateStr);
                    if (isNaN(d.getTime())) return "No Date";
                    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
                } catch (e) {
                    return "No Date";
                }
            }

            function getStatusStyles(status) {
                const s = String(status).toLowerCase();
                if (s === "ongoing") return { bg: "bg-green-100", text: "text-green-800", bar: "bg-green-500" };
                if (s === "completed") return { bg: "bg-purple-100", text: "text-purple-800", bar: "bg-purple-600" };
                if (s === "overdue") return { bg: "bg-red-100", text: "text-red-800", bar: "bg-red-500" };
                return { bg: "bg-blue-100", text: "text-blue-800", bar: "bg-blue-600" };
            }

            async function fetchProjectsFromServer() {
                const tbody = document.getElementById("projectsTableBody");
                try {
                    const response = await fetch('/api/public-projects');
                    const data = await response.json();

                    if (data.success && data.projects) {
                        loadedProjects = data.projects;
                        renderProjectsTable(loadedProjects);
                    } else {
                        tbody.innerHTML = `<tr><td colSpan="6" class="p-6 text-center text-red-500">Imeshindwa kupakia data kutoka backend.</td></tr>`;
                    }
                } catch (error) {
                    console.error("Error loading projects:", error);
                    tbody.innerHTML = `<tr><td colSpan="6" class="p-6 text-center text-red-500">Hitilafu imetokea wakati wa kuwasiliana na server.</td></tr>`;
                }
            }

            function renderProjectsTable(projects) {
                const tbody = document.getElementById("projectsTableBody");
                tbody.innerHTML = "";

                if (projects.length === 0) {
                    tbody.innerHTML = `<tr><td colSpan="6" class="p-6 text-center text-gray-500">Hakuna mradi uliosajiliwa kwa sasa.</td></tr>`;
                    return;
                }

                projects.forEach((project, idx) => {
                    const styles = getStatusStyles(project.status);
                    const budgetValue = project.budget;

                    const tr = document.createElement("tr");
                    tr.className = "border-b border-gray-100 hover:bg-gray-50/50 transition text-[#1b1b18]";
                    tr.innerHTML = `
                        <td class="p-3 font-semibold">${project.project_name || 'N/A'}</td>
                        <td class="p-3 font-bold text-emerald-700">${formatBudget(budgetValue)}</td>
                        <td class="p-3 text-xs text-gray-600">
                            <span>${formatDate(project.start_date)}</span> <i class="fas fa-long-arrow-alt-right text-gray-300 mx-1"></i> <span>${formatDate(project.end_date)}</span>
                        </td>
                        <td class="p-3">
                            <div class="flex items-center gap-2">
                                <div class="flex-1 bg-gray-200 h-1.5 rounded-full overflow-hidden">
                                    <div class="${styles.bar} h-full" style="width: ${project.progress || 0}%"></div>
                                </div>
                                <span class="text-xs font-bold text-gray-500">${project.progress || 0}%</span>
                            </div>
                        </td>
                        <td class="p-3">
                            <span class="${styles.bg} ${styles.text} text-[11px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">${project.status}</span>
                        </td>
                        <td class="p-3 text-center">
                            <button onclick="openProjectDetails(${idx})" class="bg-[#0D3B1F] hover:bg-[#1B5E20] text-white text-xs font-semibold px-3 py-1 rounded shadow-sm transition cursor-pointer">
                                View Details
                            </button>
                        </td>
                    `;
                    tbody.appendChild(tr);
                });
            }

            function openProjectDetails(index) {
                const project = loadedProjects[index];
                if (!project) return;

                // Anika id ya mradi kwenye uwanja wa siri
                document.getElementById("db_project_id").value = project.id;

                document.getElementById("modalProjectName").innerText = project.project_name || "N/A";
                document.getElementById("modalProjectBudget").innerText = formatBudget(project.budget);
                document.getElementById("modalStartDate").innerText = formatDate(project.start_date);
                document.getElementById("modalEndDate").innerText = formatDate(project.end_date);

                const coordField = document.getElementById("modalCoordinatorName");
                if (project.coordinator && project.coordinator.name) {
                    coordField.innerText = project.coordinator.name;
                    coordField.className = "text-gray-900 font-semibold text-sm bg-purple-50 border border-purple-200 px-2 py-0.5 rounded";
                } else {
                    coordField.innerText = "Not Assigned";
                    coordField.className = "text-red-700 font-medium text-xs bg-red-50 border border-red-100 px-2 py-0.5 rounded";
                }

                document.getElementById("modalProgressValue").innerText = (project.progress || 0) + "%";
                document.getElementById("modalProgressBar").style.width = (project.progress || 0) + "%";

                // Kusafisha fomu kila ikifunguka upya
                document.getElementById("feedbackForm").reset();

                const modal = document.getElementById("detailsModal");
                modal.classList.remove("hidden");
                setTimeout(() => {
                    modal.classList.add("opacity-100");
                    modal.querySelector(".transform").classList.remove("translate-y-4");
                }, 10);
            }

            function closeModal() {
                const modal = document.getElementById("detailsModal");
                modal.classList.remove("opacity-100");
                modal.querySelector(".transform").classList.add("translate-y-4");
                setTimeout(() => modal.classList.add("hidden"), 300);
            }

            // KAZI KUU YA UTUMAJI WA DATA SAHIHI KWENYE DATABASE MAP
            async function submitFeedback(event) {
                event.preventDefault();

                const submitBtn = document.getElementById("submitBtn");
                submitBtn.disabled = true;
                submitBtn.innerHTML = `<i class="fas fa-spinner animate-spin"></i> Submitting...`;

                // TUNAJENGA MAP INAYOENDA MOJA KWA MOJA NA COLS ZA DATABASE
                const payload = {
                    project_id: document.getElementById("db_project_id").value,
                    citizen_name: document.getElementById("db_citizen_name").value || 'Anonymous',
                    category: document.getElementById("db_category").value,
                    rating: document.getElementById("db_rating").value || null,
                    comment: document.getElementById("db_comment").value // <- Hapa sasa hivi inabeba maandishi bila kukosa!
                };

                try {
                    const response = await fetch('/api/feedback/adduser', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Accept': 'application/json'
                        },
                        body: JSON.stringify(payload)
                    });

                    const result = await response.json();

                    if (result.success) {
                        alert('Thank you! Your feedback has been submitted successfully.');
                        closeModal();
                        window.location.reload();
                    } else {
                        alert('Mfumo umeshindwa kuhifadhi: ' + (result.message || 'Unknown error'));
                    }
                } catch (error) {
                    console.error("Error sending data to API:", error);
                    alert('Hitilafu imetokea wakati wa kuwasiliana na Server backend.');
                } finally {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = `<i class="fa fa-paper-plane"></i> Submit Feedback`;
                }
            }

            document.addEventListener("DOMContentLoaded", fetchProjectsFromServer);
        </script>
    </body>
</html>
