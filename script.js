/* ==========================================================================
   STUDENT ROLL LOGGER SYSTEM - JAVASCRIPT LOGIC
   ========================================================================== */

// ===== INITIAL STATE & DATASTRUCTURES =====
const DEFAULT_ADMIN = {
  rollNumber: "ADMIN001",
  password: "ADMIN001"
};

// Initial Mock Students Data (If localStorage is empty)
const DEFAULT_STUDENTS = [
  // 1st Year Students
  { rollNumber: "CS2601", name: "Aarav Sharma", department: "CSE", year: "1", section: "A", status: "Unmarked" },
  { rollNumber: "CS2602", name: "Ananya Patel", department: "CSE", year: "1", section: "A", status: "Unmarked" },
  { rollNumber: "EC2601", name: "Kabir Mehta", department: "ECE", year: "1", section: "B", status: "Unmarked" },
  { rollNumber: "ME2601", name: "Diya Iyer", department: "ME", year: "1", section: "A", status: "Unmarked" },
  { rollNumber: "CE2601", name: "Ishaan Nair", department: "CE", year: "1", section: "B", status: "Unmarked" },

  // 2nd Year Students
  { rollNumber: "CS2501", name: "Rohan Das", department: "CSE", year: "2", section: "B", status: "Unmarked" },
  { rollNumber: "CS2502", name: "Sneha Reddy", department: "CSE", year: "2", section: "A", status: "Unmarked" },
  { rollNumber: "EC2501", name: "Vihaan Gupta", department: "ECE", year: "2", section: "A", status: "Unmarked" },
  { rollNumber: "EE2501", name: "Aditi Rao", department: "EEE", year: "2", section: "B", status: "Unmarked" },
  { rollNumber: "ME2501", name: "Arjun Verma", department: "ME", year: "2", section: "A", status: "Unmarked" },

  // 3rd Year Students
  { rollNumber: "CS2401", name: "Devika Sen", department: "CSE", year: "3", section: "A", status: "Unmarked" },
  { rollNumber: "CS2402", name: "Rahul Krishnan", department: "CSE", year: "3", section: "B", status: "Unmarked" },
  { rollNumber: "EC2401", name: "Meera Nair", department: "ECE", year: "3", section: "A", status: "Unmarked" },
  { rollNumber: "EE2401", name: "Siddharth Joshi", department: "EEE", year: "3", section: "A", status: "Unmarked" },
  { rollNumber: "CE2401", name: "Riya Bose", department: "CE", year: "3", section: "B", status: "Unmarked" },

  // 4th Year Students
  { rollNumber: "CS2301", name: "Aditya Bhatt", department: "CSE", year: "4", section: "A", status: "Unmarked" },
  { rollNumber: "CS2302", name: "Kriti Deshmukh", department: "CSE", year: "4", section: "A", status: "Unmarked" },
  { rollNumber: "EC2301", name: "Yash Singhal", department: "ECE", year: "4", section: "B", status: "Unmarked" },
  { rollNumber: "ME2301", name: "Pooja Hegde", department: "ME", year: "4", section: "B", status: "Unmarked" },
  { rollNumber: "IT2301", name: "Varun Dhawan", department: "IT", year: "4", section: "A", status: "Unmarked" }
];

// Initial Mock Volunteers Data
const DEFAULT_VOLUNTEERS = [
  { id: "V01", name: "Rahul Kumar", email: "V01", password: "V01", yearAccess: "1", enabled: true },
  { id: "V02", name: "Priya Sharma", email: "V02", password: "V02", yearAccess: "2", enabled: true },
  { id: "V03", name: "Amit Patel", email: "V03", password: "V03", yearAccess: "3", enabled: true },
  { id: "V04", name: "Sneha Gupta", email: "V04", password: "V04", yearAccess: "4", enabled: true }
];

// Default Mock Attendance Log History
const DEFAULT_ATTENDANCE = [
  { date: "2026-06-08", time: "09:15 AM", volunteer: "Rahul Kumar", rollNumber: "CS2601", name: "Aarav Sharma", year: "1", department: "CSE", status: "Present" },
  { date: "2026-06-08", time: "09:18 AM", volunteer: "Rahul Kumar", rollNumber: "CS2602", name: "Ananya Patel", year: "1", department: "CSE", status: "Present" },
  { date: "2026-06-08", time: "09:20 AM", volunteer: "Priya Sharma", rollNumber: "CS2501", name: "Rohan Das", year: "2", department: "CSE", status: "Absent" },
  { date: "2026-06-08", time: "09:22 AM", volunteer: "Amit Patel", rollNumber: "CS2401", name: "Devika Sen", year: "3", department: "CSE", status: "Present" },
  { date: "2026-06-08", time: "09:25 AM", volunteer: "Sneha Gupta", rollNumber: "CS2301", name: "Aditya Bhatt", year: "4", department: "CSE", status: "Present" }
];

// Default Mock Volunteer Action Logs
const DEFAULT_LOGS = [
  { date: "2026-06-08", time: "09:15 AM", volunteer: "Rahul Kumar", action: "Marked Attendance", rollNumber: "CS2601", name: "Aarav Sharma", status: "Present" },
  { date: "2026-06-08", time: "09:18 AM", volunteer: "Rahul Kumar", action: "Marked Attendance", rollNumber: "CS2602", name: "Ananya Patel", status: "Present" },
  { date: "2026-06-08", time: "09:20 AM", volunteer: "Priya Sharma", action: "Marked Attendance", rollNumber: "CS2501", name: "Rohan Das", status: "Absent" },
  { date: "2026-06-08", time: "09:22 AM", volunteer: "Amit Patel", action: "Marked Attendance", rollNumber: "CS2401", name: "Devika Sen", status: "Present" },
  { date: "2026-06-08", time: "09:25 AM", volunteer: "Sneha Gupta", action: "Marked Attendance", rollNumber: "CS2301", name: "Aditya Bhatt", status: "Present" }
];

// App State Variables
let currentSession = null; // { role: 'admin'|'volunteer', user: {...} }
let chartInstances = {}; // Store Chart.js instances to destroy/update them later
let confirmCallback = null; // Stored callback for confirmation modal
let selectedStudentYearFilter = "All";

// ===== APPLICATION INITIALIZATION =====
document.addEventListener("DOMContentLoaded", () => {
  // Hide Loading Screen
  setTimeout(() => {
    document.getElementById("loading-screen").classList.add("hidden");
  }, 1000);

  // === Data Schema Version Check ===
  // Version "v2" uses roll numbers as login credentials.
  // If old data (pre-v2) exists, re-seed volunteers with roll-number credentials.
  const dataVersion = localStorage.getItem("srl_data_version");
  if (dataVersion !== "v2") {
    // Clear old volunteer data and re-seed with roll-number-based credentials
    localStorage.removeItem("srl_volunteers");
    localStorage.setItem("srl_data_version", "v2");
  }

  // Initialize LocalStorage if empty
  if (!localStorage.getItem("srl_students")) {
    localStorage.setItem("srl_students", JSON.stringify(DEFAULT_STUDENTS));
  }
  if (!localStorage.getItem("srl_volunteers")) {
    localStorage.setItem("srl_volunteers", JSON.stringify(DEFAULT_VOLUNTEERS));
  }
  if (!localStorage.getItem("srl_attendance")) {
    localStorage.setItem("srl_attendance", JSON.stringify(DEFAULT_ATTENDANCE));
  }
  if (!localStorage.getItem("srl_logs")) {
    localStorage.setItem("srl_logs", JSON.stringify(DEFAULT_LOGS));
  }

  // Restore Theme
  const savedTheme = localStorage.getItem("srl_theme") || "dark";
  document.documentElement.setAttribute("data-theme", savedTheme);
  updateThemeIcon(savedTheme);

  // Home Page Statistics Load
  loadHomePageStats();

  // Setup Date Displays
  updateTimeAndDate();
  setInterval(updateTimeAndDate, 1000);

  // Restore login session if available
  checkSession();

  // Autocomplete Close on click outside
  document.addEventListener("click", (e) => {
    const autoDiv = document.getElementById("roll-autocomplete");
    if (autoDiv && e.target.id !== "roll-input") {
      autoDiv.style.display = "none";
    }
  });

  // Handle Navbar Hamburger Toggle
  const hamburger = document.getElementById("nav-hamburger");
  const mobileNav = document.getElementById("mobile-nav");
  if (hamburger) {
    hamburger.addEventListener("click", () => {
      mobileNav.style.display = mobileNav.style.display === "flex" ? "none" : "flex";
    });
  }
});

// Update Clock & Date Badges
function updateTimeAndDate() {
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  // Update elements if they exist in active view
  const topbarTime = document.getElementById("topbar-time");
  if (topbarTime) topbarTime.textContent = `${dateStr} | ${timeStr}`;

  const volTopbarTime = document.getElementById("vol-topbar-time");
  if (volTopbarTime) volTopbarTime.textContent = `${dateStr} | ${timeStr}`;

  const adminDate = document.getElementById("admin-date");
  if (adminDate) adminDate.textContent = dateStr;

  const volDate = document.getElementById("vol-date");
  if (volDate) volDate.textContent = dateStr;
}

// ===== NAVIGATION SYSTEM =====
function showPage(pageId) {
  // Hide all pages
  const pages = document.querySelectorAll(".page");
  pages.forEach(p => p.classList.remove("active"));

  // Show selected page
  const selectedPage = document.getElementById(pageId);
  if (selectedPage) {
    selectedPage.classList.add("active");
    window.scrollTo(0, 0);

    // Initializations based on active page
    if (pageId === "page-home") {
      loadHomePageStats();
    } else if (pageId === "page-admin-dashboard") {
      // Set to overview section by default
      showAdminSection("overview");
      setActiveLink(document.getElementById("nav-overview"));
      updateAdminDashboard();
    } else if (pageId === "page-volunteer-dashboard") {
      showVolSection("mark");
      const volLinks = document.querySelectorAll("#vol-sidebar .sidebar-link");
      setActiveVolLink(volLinks[0]);
      updateVolunteerDashboard();
    }
  }
}

function closeMobileNav() {
  document.getElementById("mobile-nav").style.display = "none";
}

// Admin Section Navigation
function showAdminSection(sectionName) {
  const sections = document.querySelectorAll("#page-admin-dashboard .content-section");
  sections.forEach(s => s.classList.remove("active"));

  const target = document.getElementById(`admin-section-${sectionName}`);
  if (target) {
    target.classList.add("active");
  }

  // Update page title in Topbar
  const titleMap = {
    overview: "Dashboard Overview",
    volunteers: "Volunteer Management",
    students: "Student Management",
    attendance: "Attendance Records",
    reports: "Reports & Insights",
    logs: "System Activity Logs"
  };
  document.getElementById("admin-page-title").textContent = titleMap[sectionName] || "Dashboard";

  // Trigger chart renders / table loads as needed
  if (sectionName === "overview") {
    renderAdminOverviewStats();
  } else if (sectionName === "volunteers") {
    loadVolunteersTable();
  } else if (sectionName === "students") {
    loadStudentsTable();
  } else if (sectionName === "attendance") {
    // Default filter to today
    document.getElementById("att-filter-date").value = getTodayDateString();
    loadAttendanceTable();
  } else if (sectionName === "reports") {
    renderReportsDashboard();
  } else if (sectionName === "logs") {
    document.getElementById("log-filter-date").value = getTodayDateString();
    loadActivityLogs();
  }
}

function setActiveLink(activeEl) {
  if (!activeEl) return;
  const links = document.querySelectorAll("#admin-sidebar .sidebar-link");
  links.forEach(l => l.classList.remove("active"));
  activeEl.classList.add("active");

  // Close sidebar on mobile after clicking link
  if (window.innerWidth <= 768) {
    toggleSidebar();
  }
}

// Volunteer Section Navigation
function showVolSection(sectionName) {
  const sections = document.querySelectorAll("#page-volunteer-dashboard .content-section");
  sections.forEach(s => s.classList.remove("active"));

  const target = document.getElementById(`vol-section-${sectionName}`);
  if (target) {
    target.classList.add("active");
  }

  const titleMap = {
    mark: "Mark Attendance",
    students: "Assigned Year Students",
    history: "My Activity History"
  };
  document.getElementById("vol-page-title").textContent = titleMap[sectionName] || "Volunteer Portal";

  if (sectionName === "mark") {
    resetMarkingInterface();
    updateVolunteerDashboard();
  } else if (sectionName === "students") {
    loadVolunteerStudentsTable();
  } else if (sectionName === "history") {
    document.getElementById("vol-hist-date").value = getTodayDateString();
    loadVolunteerHistoryTable();
  }
}

function setActiveVolLink(activeEl) {
  if (!activeEl) return;
  const links = document.querySelectorAll("#vol-sidebar .sidebar-link");
  links.forEach(l => l.classList.remove("active"));
  activeEl.classList.add("active");

  if (window.innerWidth <= 768) {
    toggleVolSidebar();
  }
}

// Sidebar Toggles
function toggleSidebar() {
  document.getElementById("admin-sidebar").classList.toggle("active");
}

function toggleVolSidebar() {
  document.getElementById("vol-sidebar").classList.toggle("active");
}

// ===== THEME MANAGEMENT =====
function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme");
  const next = current === "light" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("srl_theme", next);
  updateThemeIcon(next);

  // Redraw charts if theme changes to update text color
  if (document.getElementById("page-admin-dashboard").classList.contains("active")) {
    const activeSection = document.querySelector("#page-admin-dashboard .content-section.active").id;
    if (activeSection === "admin-section-overview") {
      renderAdminOverviewCharts();
    } else if (activeSection === "admin-section-reports") {
      renderReportsDashboard();
    }
  }
}

function updateThemeIcon(theme) {
  const icons = document.querySelectorAll(".theme-icon");
  const toggles = document.querySelectorAll(".theme-toggle");

  toggles.forEach(btn => {
    btn.innerHTML = theme === "light" ? "🌙" : "☀️";
  });
}

// ===== SESSIONS AND LOGIN =====
function checkSession() {
  const session = sessionStorage.getItem("srl_session");
  if (session) {
    currentSession = JSON.parse(session);
    if (currentSession.role === "admin") {
      showPage("page-admin-dashboard");
    } else if (currentSession.role === "volunteer") {
      showPage("page-volunteer-dashboard");
    }
  }
}

// Admin Login
function handleAdminLogin(event) {
  event.preventDefault();
  const rollInput = document.getElementById("admin-roll").value.trim().toUpperCase();
  const password = document.getElementById("admin-password").value;
  const errDiv = document.getElementById("admin-login-error");
  const btn = document.getElementById("admin-login-btn");

  errDiv.classList.add("hidden");

  // Show loading indicator
  btn.querySelector(".btn-text").textContent = "Verifying...";
  btn.querySelector(".btn-loader").classList.remove("hidden");

  setTimeout(() => {
    if (rollInput !== DEFAULT_ADMIN.rollNumber) {
      errDiv.textContent = "Invalid Roll Number.";
      errDiv.classList.remove("hidden");
    } else if (password !== DEFAULT_ADMIN.password) {
      errDiv.textContent = "Incorrect Password.";
      errDiv.classList.remove("hidden");
    } else {
      currentSession = { role: "admin", user: { rollNumber: rollInput } };
      sessionStorage.setItem("srl_session", JSON.stringify(currentSession));
      showToast("Admin successfully logged in!", "success");
      showPage("page-admin-dashboard");
    }
    btn.querySelector(".btn-text").textContent = "Login as Admin";
    btn.querySelector(".btn-loader").classList.add("hidden");
  }, 800);
}

// Volunteer Login
function handleVolunteerLogin(event) {
  event.preventDefault();
  const rollInput = document.getElementById("vol-roll").value.trim().toUpperCase();
  const password = document.getElementById("vol-password").value;
  const errDiv = document.getElementById("vol-login-error");
  const btn = document.getElementById("vol-login-btn");

  errDiv.classList.add("hidden");

  // Show loading indicator
  btn.querySelector(".btn-text").textContent = "Verifying...";
  btn.querySelector(".btn-loader").classList.remove("hidden");

  setTimeout(() => {
    const volunteers = JSON.parse(localStorage.getItem("srl_volunteers") || "[]");
    // Find volunteer by roll number (stored as email field)
    const vol = volunteers.find(v => v.email.toUpperCase() === rollInput);

    if (!vol) {
      errDiv.textContent = "Invalid Roll Number.";
      errDiv.classList.remove("hidden");
    } else if (vol.password !== password) {
      errDiv.textContent = "Incorrect Password.";
      errDiv.classList.remove("hidden");
    } else if (!vol.enabled) {
      errDiv.textContent = "Your volunteer account has been disabled by Admin.";
      errDiv.classList.remove("hidden");
    } else {
      currentSession = { role: "volunteer", user: vol };
      sessionStorage.setItem("srl_session", JSON.stringify(currentSession));
      showToast(`Welcome back, ${vol.name}!`, "success");
      showPage("page-volunteer-dashboard");
    }
    btn.querySelector(".btn-text").textContent = "Login as Volunteer";
    btn.querySelector(".btn-loader").classList.add("hidden");
  }, 800);
}

function logout() {
  showConfirm("Logout Confirmation", "Are you sure you want to sign out?", () => {
    currentSession = null;
    sessionStorage.removeItem("srl_session");
    showToast("Signed out successfully", "warning");
    showPage("page-home");
  });
}

// ===== HOME PAGE LOADER =====
function loadHomePageStats() {
  const students = JSON.parse(localStorage.getItem("srl_students") || "[]");
  const volunteers = JSON.parse(localStorage.getItem("srl_volunteers") || "[]");
  const attendance = JSON.parse(localStorage.getItem("srl_attendance") || "[]");
  const today = getTodayDateString();

  const todayRecords = attendance.filter(a => a.date === today);
  const presentCount = todayRecords.filter(a => a.status === "Present").length;
  const absentCount = todayRecords.filter(a => a.status === "Absent").length;

  document.getElementById("stat-students").textContent = students.length;
  document.getElementById("stat-volunteers").textContent = volunteers.length;
  document.getElementById("stat-records").textContent = todayRecords.length;

  // Visual preview panel update
  document.getElementById("prev-total").textContent = students.length;
  document.getElementById("prev-present").textContent = presentCount;
  document.getElementById("prev-absent").textContent = absentCount;

  const rate = students.length > 0 ? Math.round((presentCount / students.length) * 100) : 0;
  document.getElementById("prev-pct").textContent = `${rate}%`;
}

// ===== ADMINISTRATIVE MODULE =====

// 1. Volunteer Management
function loadVolunteersTable() {
  const volunteers = JSON.parse(localStorage.getItem("srl_volunteers") || "[]");
  const tbody = document.getElementById("volunteers-tbody");
  tbody.innerHTML = "";

  if (volunteers.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="empty-row">No volunteers found.</td></tr>`;
    return;
  }

  volunteers.forEach((v, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td class="font-semibold">${v.name}</td>
      <td>${v.email}</td>
      <td><span class="year-access-badge">${v.yearAccess} Year</span></td>
      <td>
        <span class="status-badge ${v.enabled ? 'active' : 'disabled'}">
          ${v.enabled ? 'Enabled' : 'Disabled'}
        </span>
      </td>
      <td>
        <div class="actions-cell">
          <button class="btn btn-sm btn-outline" onclick="openEditVolunteerModal('${v.id}')" title="Edit">✏️</button>
          <button class="btn btn-sm ${v.enabled ? 'btn-ghost' : 'btn-outline'}" onclick="toggleVolunteerStatus('${v.id}')" title="${v.enabled ? 'Disable' : 'Enable'}">
            ${v.enabled ? '🚫' : '✅'}
          </button>
          <button class="btn btn-sm btn-danger" onclick="deleteVolunteerPrompt('${v.id}')" title="Delete">🗑️</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function filterVolunteers() {
  const query = document.getElementById("vol-search").value.toLowerCase();
  const volunteers = JSON.parse(localStorage.getItem("srl_volunteers") || "[]");
  const tbody = document.getElementById("volunteers-tbody");
  tbody.innerHTML = "";

  const filtered = volunteers.filter(v => 
    v.name.toLowerCase().includes(query) || 
    v.email.toLowerCase().includes(query) ||
    v.yearAccess.includes(query)
  );

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="empty-row">No matching volunteers found.</td></tr>`;
    return;
  }

  filtered.forEach((v, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td class="font-semibold">${v.name}</td>
      <td>${v.email}</td>
      <td><span class="year-access-badge">${v.yearAccess} Year</span></td>
      <td>
        <span class="status-badge ${v.enabled ? 'active' : 'disabled'}">
          ${v.enabled ? 'Enabled' : 'Disabled'}
        </span>
      </td>
      <td>
        <div class="actions-cell">
          <button class="btn btn-sm btn-outline" onclick="openEditVolunteerModal('${v.id}')" title="Edit">✏️</button>
          <button class="btn btn-sm ${v.enabled ? 'btn-ghost' : 'btn-outline'}" onclick="toggleVolunteerStatus('${v.id}')" title="${v.enabled ? 'Disable' : 'Enable'}">
            ${v.enabled ? '🚫' : '✅'}
          </button>
          <button class="btn btn-sm btn-danger" onclick="deleteVolunteerPrompt('${v.id}')" title="Delete">🗑️</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function addVolunteer(event) {
  event.preventDefault();
  const name = document.getElementById("vol-name").value.trim();
  const rollNumber = document.getElementById("vol-roll-add").value.trim().toUpperCase();
  const yearRadio = document.querySelector('input[name="vol-year-radio"]:checked');
  const errDiv = document.getElementById("vol-add-error");

  errDiv.classList.add("hidden");

  if (!yearRadio) {
    errDiv.textContent = "Please assign a year access.";
    errDiv.classList.remove("hidden");
    return;
  }

  const yearAccess = yearRadio.value;
  const volunteers = JSON.parse(localStorage.getItem("srl_volunteers") || "[]");

  // Check duplicate roll number
  if (volunteers.some(v => v.email.toUpperCase() === rollNumber)) {
    errDiv.textContent = "A volunteer with this Roll Number already exists.";
    errDiv.classList.remove("hidden");
    return;
  }

  // Auto-set username = rollNumber, password = rollNumber
  const newVol = {
    id: rollNumber,
    name,
    email: rollNumber,    // roll number is the login ID
    password: rollNumber, // roll number is also the password
    yearAccess,
    enabled: true
  };

  volunteers.push(newVol);
  localStorage.setItem("srl_volunteers", JSON.stringify(volunteers));

  // Write log record
  writeSystemLog("Admin", `Added Volunteer: ${name} (${rollNumber})`, "", "", "");

  showToast(`Volunteer ${name} added successfully! Login: ${rollNumber}`, "success");
  closeModal("add-volunteer-modal");
  document.getElementById("add-volunteer-form").reset();
  loadVolunteersTable();
}

function openEditVolunteerModal(id) {
  const volunteers = JSON.parse(localStorage.getItem("srl_volunteers") || "[]");
  const vol = volunteers.find(v => v.id === id);
  if (!vol) return;

  document.getElementById("edit-vol-id").value = vol.id;
  document.getElementById("edit-vol-name").value = vol.name;
  document.getElementById("edit-vol-roll").value = vol.email; // roll number stored as email

  const radio = document.querySelector(`input[name="edit-vol-year-radio"][value="${vol.yearAccess}"]`);
  if (radio) radio.checked = true;

  openModal("edit-volunteer-modal");
}

function saveEditVolunteer(event) {
  event.preventDefault();
  const id = document.getElementById("edit-vol-id").value;
  const name = document.getElementById("edit-vol-name").value.trim();
  const rollNumber = document.getElementById("edit-vol-roll").value.trim().toUpperCase();
  const yearRadio = document.querySelector('input[name="edit-vol-year-radio"]:checked');

  const volunteers = JSON.parse(localStorage.getItem("srl_volunteers") || "[]");
  const volIndex = volunteers.findIndex(v => v.id === id);

  if (volIndex > -1) {
    // Check roll number uniqueness amongst others
    const rollConflict = volunteers.some((v, idx) => v.email.toUpperCase() === rollNumber && idx !== volIndex);
    if (rollConflict) {
      showToast("This Roll Number is already in use by another volunteer.", "danger");
      return;
    }

    volunteers[volIndex].name = name;
    volunteers[volIndex].id = rollNumber;       // update id to new roll number
    volunteers[volIndex].email = rollNumber;     // roll number is the login ID
    volunteers[volIndex].password = rollNumber;  // roll number is also the password
    if (yearRadio) {
      volunteers[volIndex].yearAccess = yearRadio.value;
    }

    localStorage.setItem("srl_volunteers", JSON.stringify(volunteers));
    writeSystemLog("Admin", `Updated Volunteer: ${name} (${rollNumber})`, "", "", "");
    showToast(`Updated details for ${name}. Login: ${rollNumber}`, "success");
    closeModal("edit-volunteer-modal");
    loadVolunteersTable();
  }
}

function toggleVolunteerStatus(id) {
  const volunteers = JSON.parse(localStorage.getItem("srl_volunteers") || "[]");
  const volIndex = volunteers.findIndex(v => v.id === id);

  if (volIndex > -1) {
    const currentStatus = volunteers[volIndex].enabled;
    volunteers[volIndex].enabled = !currentStatus;
    localStorage.setItem("srl_volunteers", JSON.stringify(volunteers));

    const stateStr = volunteers[volIndex].enabled ? "Enabled" : "Disabled";
    writeSystemLog("Admin", `${stateStr} access for Volunteer: ${volunteers[volIndex].name}`, "", "", "");
    showToast(`Volunteer access has been ${stateStr.toLowerCase()}.`, "warning");
    loadVolunteersTable();
  }
}

function deleteVolunteerPrompt(id) {
  const volunteers = JSON.parse(localStorage.getItem("srl_volunteers") || "[]");
  const vol = volunteers.find(v => v.id === id);
  if (!vol) return;

  showConfirm(
    "Delete Volunteer",
    `Are you sure you want to delete volunteer <strong>${vol.name}</strong>? This action cannot be undone.`,
    () => {
      const updated = volunteers.filter(v => v.id !== id);
      localStorage.setItem("srl_volunteers", JSON.stringify(updated));
      writeSystemLog("Admin", `Deleted Volunteer account: ${vol.name}`, "", "", "");
      showToast(`${vol.name} deleted successfully.`, "danger");
      loadVolunteersTable();
    }
  );
}

// 2. Student Management
function loadStudentsTable() {
  const students = JSON.parse(localStorage.getItem("srl_students") || "[]");
  const tbody = document.getElementById("students-tbody");
  tbody.innerHTML = "";

  // Apply Year Tabs selection
  let filtered = students;
  if (selectedStudentYearFilter !== "All") {
    filtered = students.filter(s => s.year === selectedStudentYearFilter);
  }

  // Also apply live search filter if present
  const query = document.getElementById("student-search").value.toLowerCase();
  if (query) {
    filtered = filtered.filter(s => 
      s.name.toLowerCase().includes(query) || 
      s.rollNumber.toLowerCase().includes(query) ||
      s.department.toLowerCase().includes(query)
    );
  }

  document.getElementById("student-count-badge").textContent = `${filtered.length} students`;

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="empty-row">No students match the criteria.</td></tr>`;
    return;
  }

  filtered.forEach(s => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="font-semibold">${s.rollNumber}</td>
      <td>${s.name}</td>
      <td>${s.department}</td>
      <td>${s.year} Year</td>
      <td>${s.section}</td>
      <td>
        <span class="status-badge ${getTodayStatusClass(s.rollNumber)}">
          ${getTodayStatusString(s.rollNumber)}
        </span>
      </td>
      <td>
        <div class="actions-cell">
          <button class="btn btn-sm btn-danger" onclick="deleteStudentPrompt('${s.rollNumber}')">🗑️ Delete</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function getTodayStatusString(rollNo) {
  const attendance = JSON.parse(localStorage.getItem("srl_attendance") || "[]");
  const today = getTodayDateString();
  const record = attendance.find(a => a.date === today && a.rollNumber === rollNo);
  return record ? record.status : "Unmarked";
}

function getTodayStatusClass(rollNo) {
  const status = getTodayStatusString(rollNo);
  if (status === "Present") return "present";
  if (status === "Absent") return "absent";
  return "unmarked";
}

function filterStudentsByYear(year, btnEl) {
  selectedStudentYearFilter = year;
  const tabs = document.querySelectorAll("#student-year-tabs .year-tab");
  tabs.forEach(t => t.classList.remove("active"));
  btnEl.classList.add("active");
  loadStudentsTable();
}

function filterStudents() {
  loadStudentsTable();
}

function addStudent(event) {
  event.preventDefault();
  const rollNumber = document.getElementById("stu-roll").value.trim().toUpperCase();
  const name = document.getElementById("stu-name").value.trim();
  const department = document.getElementById("stu-dept").value.trim().toUpperCase();
  const section = document.getElementById("stu-section").value.trim().toUpperCase();
  const yearSelect = document.getElementById("stu-year");
  const errDiv = document.getElementById("stu-add-error");

  errDiv.classList.add("hidden");

  if (!yearSelect.value) {
    errDiv.textContent = "Please select an Academic Year.";
    errDiv.classList.remove("hidden");
    return;
  }

  const year = yearSelect.value;
  const students = JSON.parse(localStorage.getItem("srl_students") || "[]");

  // Check unique roll number
  if (students.some(s => s.rollNumber === rollNumber)) {
    errDiv.textContent = "Student with this Roll Number already exists.";
    errDiv.classList.remove("hidden");
    return;
  }

  const newStudent = { rollNumber, name, department, year, section, status: "Unmarked" };
  students.push(newStudent);
  localStorage.setItem("srl_students", JSON.stringify(students));

  writeSystemLog("Admin", `Added Student: ${name} (${rollNumber})`, rollNumber, name, "");

  showToast(`Student ${name} registered successfully.`, "success");
  closeModal("add-student-modal");
  document.getElementById("add-student-form").reset();
  loadStudentsTable();
}

function deleteStudentPrompt(rollNo) {
  showConfirm(
    "Delete Student",
    `Are you sure you want to remove student with Roll No. <strong>${rollNo}</strong>? This will keep historical logs but remove them from registers.`,
    () => {
      const students = JSON.parse(localStorage.getItem("srl_students") || "[]");
      const updated = students.filter(s => s.rollNumber !== rollNo);
      localStorage.setItem("srl_students", JSON.stringify(updated));

      writeSystemLog("Admin", `Deleted Student profile: ${rollNo}`, rollNo, "", "");
      showToast(`Student ${rollNo} deleted.`, "danger");
      loadStudentsTable();
    }
  );
}

// 3. Bulk CSV Import
function bulkImportStudents() {
  const rawData = document.getElementById("bulk-csv-input").value.trim();
  const msgDiv = document.getElementById("bulk-import-msg");
  msgDiv.classList.add("hidden");

  if (!rawData) {
    msgDiv.textContent = "Please paste some CSV data first.";
    msgDiv.classList.remove("hidden");
    return;
  }

  const lines = rawData.split("\n");
  const students = JSON.parse(localStorage.getItem("srl_students") || "[]");
  let importCount = 0;
  let errorCount = 0;

  lines.forEach(line => {
    if (!line.trim()) return;
    const parts = line.split(",").map(p => p.trim());
    if (parts.length >= 5) {
      const rollNumber = parts[0].toUpperCase();
      const name = parts[1];
      const department = parts[2].toUpperCase();
      const year = parts[3]; // '1', '2', '3', '4'
      const section = parts[4].toUpperCase();

      // Basic validations
      if (rollNumber && name && department && ["1", "2", "3", "4"].includes(year) && section) {
        // Prevent duplicate roll numbers
        if (!students.some(s => s.rollNumber === rollNumber)) {
          students.push({ rollNumber, name, department, year, section, status: "Unmarked" });
          importCount++;
        } else {
          errorCount++;
        }
      } else {
        errorCount++;
      }
    } else {
      errorCount++;
    }
  });

  if (importCount > 0) {
    localStorage.setItem("srl_students", JSON.stringify(students));
    writeSystemLog("Admin", `Bulk imported ${importCount} students`, "", "", "");
    showToast(`Successfully imported ${importCount} students!`, "success");
    closeModal("bulk-import-modal");
    document.getElementById("bulk-csv-input").value = "";
    loadStudentsTable();
  } else {
    msgDiv.textContent = `Failed to import. Check format. (${errorCount} lines skipped/invalid)`;
    msgDiv.classList.remove("hidden");
  }
}

// 4. Attendance History Log & Activity Log
function loadAttendanceTable() {
  const attendance = JSON.parse(localStorage.getItem("srl_attendance") || "[]");
  const tbody = document.getElementById("attendance-tbody");
  tbody.innerHTML = "";

  // Apply filters
  const dateVal = document.getElementById("att-filter-date").value;
  const yearVal = document.getElementById("att-filter-year").value;
  const statusVal = document.getElementById("att-filter-status").value;
  const rollVal = document.getElementById("att-filter-roll").value.trim().toUpperCase();

  let filtered = attendance;

  if (dateVal) {
    filtered = filtered.filter(a => a.date === dateVal);
  }
  if (yearVal) {
    filtered = filtered.filter(a => a.year === yearVal);
  }
  if (statusVal) {
    filtered = filtered.filter(a => a.status === statusVal);
  }
  if (rollVal) {
    filtered = filtered.filter(a => a.rollNumber.includes(rollVal));
  }

  // Sort by date/time descending (most recent first)
  filtered.sort((a, b) => {
    const dateComp = b.date.localeCompare(a.date);
    if (dateComp !== 0) return dateComp;
    return b.time.localeCompare(a.time); // Simple time comparison
  });

  document.getElementById("att-count-badge").textContent = `${filtered.length} records found`;

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="empty-row">No attendance records found matching filters.</td></tr>`;
    return;
  }

  filtered.forEach(a => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${a.date}</td>
      <td>${a.time}</td>
      <td>${a.volunteer}</td>
      <td class="font-semibold">${a.rollNumber}</td>
      <td>${a.name}</td>
      <td>${a.year} Yr</td>
      <td>${a.department}</td>
      <td>
        <span class="status-badge ${a.status === 'Present' ? 'present' : 'absent'}">
          ${a.status}
        </span>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function filterAttendance() {
  loadAttendanceTable();
}

function clearAttFilters() {
  document.getElementById("att-filter-date").value = "";
  document.getElementById("att-filter-year").value = "";
  document.getElementById("att-filter-status").value = "";
  document.getElementById("att-filter-roll").value = "";
  loadAttendanceTable();
}

// 5. Activity Log Management
function loadActivityLogs() {
  const logs = JSON.parse(localStorage.getItem("srl_logs") || "[]");
  const tbody = document.getElementById("logs-tbody");
  tbody.innerHTML = "";

  const dateVal = document.getElementById("log-filter-date").value;
  const volVal = document.getElementById("log-filter-vol").value.trim().toLowerCase();

  let filtered = logs;

  if (dateVal) {
    filtered = filtered.filter(l => l.date === dateVal);
  }
  if (volVal) {
    filtered = filtered.filter(l => l.volunteer.toLowerCase().includes(volVal));
  }

  // Sort descending
  filtered.reverse();

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="empty-row">No logs found matching filters.</td></tr>`;
    return;
  }

  filtered.forEach(l => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${l.date}</td>
      <td>${l.time}</td>
      <td class="font-semibold">${l.volunteer}</td>
      <td>${l.action}</td>
      <td>${l.rollNumber || '--'}</td>
      <td>${l.name || '--'}</td>
      <td>
        ${l.status ? `<span class="status-badge ${l.status === 'Present' ? 'present' : 'absent'}">${l.status}</span>` : '--'}
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function filterLogs() {
  loadActivityLogs();
}

function clearLogFilters() {
  document.getElementById("log-filter-date").value = "";
  document.getElementById("log-filter-vol").value = "";
  loadActivityLogs();
}

// Write Activity Log Helper
function writeSystemLog(volunteer, action, rollNo, name, status) {
  const logs = JSON.parse(localStorage.getItem("srl_logs") || "[]");
  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const newLog = {
    date: getTodayDateString(),
    time: timeStr,
    volunteer,
    action,
    rollNumber: rollNo,
    name,
    status
  };

  logs.push(newLog);
  localStorage.setItem("srl_logs", JSON.stringify(logs));
}

// ===== ADMIN OVERVIEW DATA =====
function updateAdminDashboard() {
  const students = JSON.parse(localStorage.getItem("srl_students") || "[]");
  const volunteers = JSON.parse(localStorage.getItem("srl_volunteers") || "[]");
  const attendance = JSON.parse(localStorage.getItem("srl_attendance") || "[]");
  const today = getTodayDateString();

  const todayRecords = attendance.filter(a => a.date === today);
  const presentToday = todayRecords.filter(a => a.status === "Present").length;
  const absentToday = todayRecords.filter(a => a.status === "Absent").length;
  const activeVolunteers = volunteers.filter(v => v.enabled).length;

  document.getElementById("kpi-total-students").textContent = students.length;
  document.getElementById("kpi-present-today").textContent = presentToday;
  document.getElementById("kpi-absent-today").textContent = absentToday;
  document.getElementById("kpi-active-volunteers").textContent = activeVolunteers;
}

function renderAdminOverviewStats() {
  const students = JSON.parse(localStorage.getItem("srl_students") || "[]");
  const attendance = JSON.parse(localStorage.getItem("srl_attendance") || "[]");
  const today = getTodayDateString();
  const todayRecords = attendance.filter(a => a.date === today);

  // Year breakdown Calculations
  for (let year = 1; year <= 4; year++) {
    const yearStudents = students.filter(s => s.year === year.toString());
    const totalYr = yearStudents.length;

    // Filter attendance records of these students for today
    const rollNumbers = yearStudents.map(s => s.rollNumber);
    const yrAttendance = todayRecords.filter(a => rollNumbers.includes(a.rollNumber));
    const presentYr = yrAttendance.filter(a => a.status === "Present").length;
    const absentYr = yrAttendance.filter(a => a.status === "Absent").length;

    document.getElementById(`ov-y${year}-total`).textContent = totalYr;
    document.getElementById(`ov-y${year}-present`).textContent = presentYr;
    document.getElementById(`ov-y${year}-absent`).textContent = absentYr;

    // Set Progress Bar width
    const bar = document.getElementById(`ov-y${year}-bar`);
    if (bar) {
      const percentage = totalYr > 0 ? (presentYr / totalYr) * 100 : 0;
      bar.style.width = `${percentage}%`;
    }
  }

  // Load Recent Activity (last 5 records of today)
  const recentTbody = document.getElementById("recent-activity-tbody");
  recentTbody.innerHTML = "";

  const recentRecords = [...todayRecords].reverse().slice(0, 5);

  if (recentRecords.length === 0) {
    recentTbody.innerHTML = `<tr><td colspan="5" class="empty-row">No attendance logged yet today.</td></tr>`;
  } else {
    recentRecords.forEach(r => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${r.time}</td>
        <td>${r.volunteer}</td>
        <td class="font-semibold">${r.rollNumber}</td>
        <td>${r.name}</td>
        <td><span class="status-badge ${r.status === 'Present' ? 'present' : 'absent'}">${r.status}</span></td>
      `;
      recentTbody.appendChild(tr);
    });
  }

  // Render Charts
  renderAdminOverviewCharts();
}

function renderAdminOverviewCharts() {
  const students = JSON.parse(localStorage.getItem("srl_students") || "[]");
  const attendance = JSON.parse(localStorage.getItem("srl_attendance") || "[]");
  const today = getTodayDateString();
  const todayRecords = attendance.filter(a => a.date === today);

  // Chart data calculations
  const presentCount = todayRecords.filter(a => a.status === "Present").length;
  const absentCount = todayRecords.filter(a => a.status === "Absent").length;
  const unmarkedCount = Math.max(0, students.length - (presentCount + absentCount));

  // Destruct existing charts if any
  if (chartInstances.overviewDonut) chartInstances.overviewDonut.destroy();
  if (chartInstances.yearBar) chartInstances.yearBar.destroy();

  // Styling helpers
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const textColor = isDark ? "#a9a9c6" : "#4b5563";
  const gridColor = isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)";

  // 1. Donut Chart - Today's Overview
  const donutCtx = document.getElementById("overviewDonutChart").getContext("2d");
  chartInstances.overviewDonut = new Chart(donutCtx, {
    type: 'doughnut',
    data: {
      labels: ['Present', 'Absent', 'Unmarked'],
      datasets: [{
        data: [presentCount, absentCount, unmarkedCount],
        backgroundColor: ['#10b981', '#ef4444', '#6b6b8c'],
        borderWidth: 1,
        borderColor: isDark ? '#121026' : '#ffffff'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: textColor, font: { family: 'Inter' } }
        }
      }
    }
  });

  // 2. Bar Chart - Attendance Rate by Year
  const barRates = [];
  for (let year = 1; year <= 4; year++) {
    const yrStudents = students.filter(s => s.year === year.toString());
    const rollNumbers = yrStudents.map(s => s.rollNumber);
    const yrAttendance = todayRecords.filter(a => rollNumbers.includes(a.rollNumber));
    const presentYr = yrAttendance.filter(a => a.status === "Present").length;

    const rate = yrStudents.length > 0 ? Math.round((presentYr / yrStudents.length) * 100) : 0;
    barRates.push(rate);
  }

  const barCtx = document.getElementById("yearAttendanceChart").getContext("2d");
  chartInstances.yearBar = new Chart(barCtx, {
    type: 'bar',
    data: {
      labels: ['1st Year', '2nd Year', '3rd Year', '4th Year'],
      datasets: [{
        label: 'Attendance %',
        data: barRates,
        backgroundColor: ['#8b5cf6', '#3b82f6', '#ec4899', '#06b6d4'],
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          grid: { color: gridColor },
          ticks: { color: textColor }
        },
        x: {
          grid: { display: false },
          ticks: { color: textColor }
        }
      },
      plugins: {
        legend: { display: false }
      }
    }
  });
}

// ===== REPORTS & ANALYTICS MODULE =====
function renderReportsDashboard() {
  const students = JSON.parse(localStorage.getItem("srl_students") || "[]");
  const attendance = JSON.parse(localStorage.getItem("srl_attendance") || "[]");

  // Destruct existing charts if any
  if (chartInstances.weeklyTrend) chartInstances.weeklyTrend.destroy();
  if (chartInstances.deptBar) chartInstances.deptBar.destroy();

  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const textColor = isDark ? "#a9a9c6" : "#4b5563";
  const gridColor = isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)";

  // 1. Weekly Attendance Trend (Last 5 Active Days)
  // Get all unique dates in logs
  const dates = [...new Set(attendance.map(a => a.date))].sort();
  const last5Dates = dates.slice(-5);

  const trendLabels = last5Dates.length > 0 ? last5Dates : [getTodayDateString()];
  const trendPresent = [];
  const trendAbsent = [];

  trendLabels.forEach(d => {
    const dayRecords = attendance.filter(a => a.date === d);
    trendPresent.push(dayRecords.filter(a => a.status === "Present").length);
    trendAbsent.push(dayRecords.filter(a => a.status === "Absent").length);
  });

  const weeklyCtx = document.getElementById("weeklyTrendChart").getContext("2d");
  chartInstances.weeklyTrend = new Chart(weeklyCtx, {
    type: 'line',
    data: {
      labels: trendLabels,
      datasets: [
        {
          label: 'Present Students',
          data: trendPresent,
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.15)',
          fill: true,
          tension: 0.3
        },
        {
          label: 'Absent Students',
          data: trendAbsent,
          borderColor: '#ef4444',
          backgroundColor: 'rgba(239, 68, 68, 0.15)',
          fill: true,
          tension: 0.3
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { grid: { color: gridColor }, ticks: { color: textColor } },
        x: { grid: { color: gridColor }, ticks: { color: textColor } }
      },
      plugins: {
        legend: { labels: { color: textColor } }
      }
    }
  });

  // 2. Department-wise Student Strength
  const depts = [...new Set(students.map(s => s.department))];
  const deptCounts = depts.map(d => students.filter(s => s.department === d).length);

  const deptCtx = document.getElementById("deptChart").getContext("2d");
  chartInstances.deptBar = new Chart(deptCtx, {
    type: 'bar',
    data: {
      labels: depts.length > 0 ? depts : ["CSE", "ECE", "ME"],
      datasets: [{
        label: 'Total Students',
        data: deptCounts.length > 0 ? deptCounts : [10, 6, 4],
        backgroundColor: '#a855f7',
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { grid: { color: gridColor }, ticks: { color: textColor } },
        x: { grid: { display: false }, ticks: { color: textColor } }
      },
      plugins: {
        legend: { display: false }
      }
    }
  });

  // 3. Frequently Absent Students
  const absentCounts = {};
  attendance.forEach(a => {
    if (a.status === "Absent") {
      absentCounts[a.rollNumber] = (absentCounts[a.rollNumber] || 0) + 1;
    }
  });

  const sortedAbsent = Object.keys(absentCounts)
    .map(roll => {
      const student = students.find(s => s.rollNumber === roll) || { name: "Unknown", year: "--", department: "--" };
      return {
        rollNumber: roll,
        name: student.name,
        year: student.year,
        department: student.department,
        absentCount: absentCounts[roll]
      };
    })
    .sort((a, b) => b.absentCount - a.absentCount)
    .slice(0, 5);

  const absentTbody = document.getElementById("absent-report-tbody");
  absentTbody.innerHTML = "";

  if (sortedAbsent.length === 0) {
    absentTbody.innerHTML = `<tr><td colspan="5" class="empty-row">No absent records found. Excellent!</td></tr>`;
  } else {
    sortedAbsent.forEach(sa => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td class="font-semibold">${sa.rollNumber}</td>
        <td>${sa.name}</td>
        <td>${sa.year} Year</td>
        <td>${sa.department}</td>
        <td class="font-bold text-danger">${sa.absentCount} Days</td>
      `;
      absentTbody.appendChild(tr);
    });
  }
}

// ===== VOLUNTEER DASHBOARD & MARKING MODULE =====
let selectedStudentForMarking = null;

function updateVolunteerDashboard() {
  if (!currentSession || currentSession.role !== "volunteer") return;
  const vol = currentSession.user;

  // Set Year UI Labels
  document.getElementById("vol-sidebar-name").textContent = vol.name;
  document.getElementById("vol-sidebar-year").textContent = `${vol.yearAccess} Year`;
  document.getElementById("vol-year-label").textContent = `Assigned: ${vol.yearAccess} Year Access`;

  const students = JSON.parse(localStorage.getItem("srl_students") || "[]");
  const attendance = JSON.parse(localStorage.getItem("srl_attendance") || "[]");
  const today = getTodayDateString();

  // Assigned Year Statistics
  const assignedStudents = students.filter(s => s.year === vol.yearAccess);
  const totalCount = assignedStudents.length;

  const rollNumbers = assignedStudents.map(s => s.rollNumber);
  const todayAttRecords = attendance.filter(a => a.date === today && rollNumbers.includes(a.rollNumber));

  const presentCount = todayAttRecords.filter(a => a.status === "Present").length;
  const absentCount = todayAttRecords.filter(a => a.status === "Absent").length;

  document.getElementById("vol-kpi-total").textContent = totalCount;
  document.getElementById("vol-kpi-present").textContent = presentCount;
  document.getElementById("vol-kpi-absent").textContent = absentCount;

  // Populate Recently Marked Table (for volunteer in current session today)
  const volRecentTbody = document.getElementById("vol-recent-tbody");
  volRecentTbody.innerHTML = "";

  const recentRecords = todayAttRecords
    .filter(a => a.volunteer === vol.name)
    .reverse()
    .slice(0, 5);

  if (recentRecords.length === 0) {
    volRecentTbody.innerHTML = `<tr><td colspan="4" class="empty-row">No attendance marked by you today yet.</td></tr>`;
  } else {
    recentRecords.forEach(r => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${r.time}</td>
        <td class="font-semibold">${r.rollNumber}</td>
        <td>${r.name}</td>
        <td><span class="status-badge ${r.status === 'Present' ? 'present' : 'absent'}">${r.status}</span></td>
      `;
      volRecentTbody.appendChild(tr);
    });
  }
}

function resetMarkingInterface() {
  document.getElementById("roll-input").value = "";
  document.getElementById("student-info-card").style.display = "none";
  document.getElementById("student-not-found").style.display = "none";
  document.getElementById("roll-autocomplete").style.display = "none";
  selectedStudentForMarking = null;
}

// Live lookup autocomplete search
function liveRollSearch() {
  if (!currentSession || currentSession.role !== "volunteer") return;
  const yearAccess = currentSession.user.yearAccess;
  const val = document.getElementById("roll-input").value.trim().toUpperCase();
  const autoDiv = document.getElementById("roll-autocomplete");

  autoDiv.innerHTML = "";

  if (!val) {
    autoDiv.style.display = "none";
    return;
  }

  const students = JSON.parse(localStorage.getItem("srl_students") || "[]");
  // Only search within assigned year
  const assigned = students.filter(s => s.year === yearAccess);

  const matched = assigned.filter(s => s.rollNumber.startsWith(val) || s.name.toUpperCase().includes(val)).slice(0, 5);

  if (matched.length === 0) {
    autoDiv.style.display = "none";
    return;
  }

  matched.forEach(s => {
    const item = document.createElement("div");
    item.className = "roll-autocomplete-item";
    item.innerHTML = `<span>${s.rollNumber}</span> <span style="font-size:0.8rem; color:var(--text-muted);">${s.name}</span>`;
    item.onclick = () => {
      document.getElementById("roll-input").value = s.rollNumber;
      autoDiv.style.display = "none";
      searchRoll();
    };
    autoDiv.appendChild(item);
  });

  autoDiv.style.display = "block";
}

// Search Roll manually or from autocomplete click
function searchRoll() {
  const val = document.getElementById("roll-input").value.trim().toUpperCase();
  const infoCard = document.getElementById("student-info-card");
  const notFoundCard = document.getElementById("student-not-found");

  infoCard.style.display = "none";
  notFoundCard.style.display = "none";

  if (!val) return;

  const students = JSON.parse(localStorage.getItem("srl_students") || "[]");
  const student = students.find(s => s.rollNumber === val);

  if (!student) {
    notFoundCard.style.display = "block";
    return;
  }

  // Security Check: Is this student assigned to this volunteer's year access?
  if (currentSession && currentSession.role === "volunteer") {
    if (student.year !== currentSession.user.yearAccess) {
      showToast("Access Denied: Student is not in your assigned Year.", "danger");
      return;
    }
  }

  selectedStudentForMarking = student;

  // Set Details
  document.getElementById("s-name").textContent = student.name;
  document.getElementById("s-roll").textContent = student.rollNumber;
  document.getElementById("s-roll-disp").textContent = student.rollNumber;
  document.getElementById("s-dept").textContent = student.department;
  document.getElementById("s-year").textContent = `${student.year} Year`;
  document.getElementById("s-section").textContent = student.section;

  // Check if already marked today
  const attendance = JSON.parse(localStorage.getItem("srl_attendance") || "[]");
  const today = getTodayDateString();
  const record = attendance.find(a => a.date === today && a.rollNumber === student.rollNumber);

  const badge = document.getElementById("s-status-badge");
  const actDiv = document.getElementById("attendance-actions");
  const msgDiv = document.getElementById("already-marked-msg");
  const statusDisp = document.getElementById("marked-status-disp");

  badge.className = "vol-status-pill";
  msgDiv.style.display = "none";
  actDiv.style.display = "flex";

  if (record) {
    badge.textContent = record.status;
    badge.style.background = record.status === "Present" ? "rgba(16,185,129,0.15)" : "rgba(239,68,68,0.15)";
    badge.style.color = record.status === "Present" ? "#10b981" : "#ef4444";
    statusDisp.textContent = `Status: ${record.status}`;
    statusDisp.className = `marked-status ${record.status === "Present" ? "green" : "red"}`;

    actDiv.style.display = "none";
    msgDiv.style.display = "flex";
  } else {
    badge.textContent = "Unmarked";
    badge.style.background = "var(--glass-border)";
    badge.style.color = "var(--text-muted)";
  }

  infoCard.style.display = "flex";
}

// Mark attendance
function markAttendance(status) {
  if (!selectedStudentForMarking || !currentSession) return;

  const attendance = JSON.parse(localStorage.getItem("srl_attendance") || "[]");
  const today = getTodayDateString();

  // Prevent duplicate double check
  if (attendance.some(a => a.date === today && a.rollNumber === selectedStudentForMarking.rollNumber)) {
    showToast("This student's attendance is already marked.", "warning");
    searchRoll();
    return;
  }

  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const record = {
    date: today,
    time: timeStr,
    volunteer: currentSession.user.name,
    rollNumber: selectedStudentForMarking.rollNumber,
    name: selectedStudentForMarking.name,
    year: selectedStudentForMarking.year,
    department: selectedStudentForMarking.department,
    status
  };

  attendance.push(record);
  localStorage.setItem("srl_attendance", JSON.stringify(attendance));

  // Write Log entry
  writeSystemLog(currentSession.user.name, "Marked Attendance", selectedStudentForMarking.rollNumber, selectedStudentForMarking.name, status);

  showToast(`Marked ${selectedStudentForMarking.name} as ${status}!`, "success");

  // Reset roll entry field and reload status
  document.getElementById("roll-input").value = "";
  document.getElementById("roll-input").focus();
  resetMarkingInterface();
  updateVolunteerDashboard();
}

// Load Assigned Year Students list for Volunteer
function loadVolunteerStudentsTable() {
  if (!currentSession || currentSession.role !== "volunteer") return;
  const vol = currentSession.user;

  const students = JSON.parse(localStorage.getItem("srl_students") || "[]");
  const tbody = document.getElementById("vol-students-tbody");
  tbody.innerHTML = "";

  let filtered = students.filter(s => s.year === vol.yearAccess);

  // Apply search filtering
  const query = document.getElementById("vol-student-search").value.trim().toLowerCase();
  if (query) {
    filtered = filtered.filter(s => s.name.toLowerCase().includes(query) || s.rollNumber.toLowerCase().includes(query));
  }

  document.getElementById("vol-student-count").textContent = `${filtered.length} students total`;

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="empty-row">No students match your query.</td></tr>`;
    return;
  }

  filtered.forEach(s => {
    const todayStatus = getTodayStatusString(s.rollNumber);
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="font-semibold">${s.rollNumber}</td>
      <td>${s.name}</td>
      <td>${s.department}</td>
      <td>Section ${s.section}</td>
      <td>
        <span class="status-badge ${getTodayStatusClass(s.rollNumber)}">
          ${todayStatus}
        </span>
      </td>
      <td>
        <button class="btn btn-sm btn-outline" onclick="quickMarkFromTable('${s.rollNumber}')">
          ✏️ Edit / Mark
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function filterVolStudents() {
  loadVolunteerStudentsTable();
}

function quickMarkFromTable(rollNo) {
  showVolSection("mark");
  document.getElementById("roll-input").value = rollNo;
  searchRoll();
}

// Volunteer History Page
function loadVolunteerHistoryTable() {
  if (!currentSession || currentSession.role !== "volunteer") return;
  const vol = currentSession.user;

  const attendance = JSON.parse(localStorage.getItem("srl_attendance") || "[]");
  const tbody = document.getElementById("vol-history-tbody");
  tbody.innerHTML = "";

  const dateVal = document.getElementById("vol-hist-date").value;

  let filtered = attendance.filter(a => a.volunteer === vol.name);

  if (dateVal) {
    filtered = filtered.filter(a => a.date === dateVal);
  }

  filtered.sort((a, b) => b.time.localeCompare(a.time)); // Latest time first

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty-row">No history records found.</td></tr>`;
    return;
  }

  filtered.forEach(a => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${a.date}</td>
      <td>${a.time}</td>
      <td class="font-semibold">${a.rollNumber}</td>
      <td>${a.name}</td>
      <td>
        <span class="status-badge ${a.status === 'Present' ? 'present' : 'absent'}">
          ${a.status}
        </span>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function filterVolHistory() {
  loadVolunteerHistoryTable();
}

function clearVolHistFilters() {
  document.getElementById("vol-hist-date").value = "";
  loadVolunteerHistoryTable();
}

// ===== UTILITIES / HELPERS =====
function getTodayDateString() {
  const today = new Date();
  const yyyy = today.getFullYear();
  let mm = today.getMonth() + 1; // Months start at 0!
  let dd = today.getDate();

  if (dd < 10) dd = '0' + dd;
  if (mm < 10) mm = '0' + mm;

  return `${yyyy}-${mm}-${dd}`;
}

// Modal Helpers
function openModal(id) {
  document.getElementById(id).classList.add("active");
}

function closeModal(id) {
  document.getElementById(id).classList.remove("active");
}

function closeModalOutside(event, modalId) {
  if (event.target.id === modalId) {
    closeModal(modalId);
  }
}

// Toast System
function showToast(message, type = "info") {
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;

  let icon = "ℹ️";
  if (type === "success") icon = "✅";
  if (type === "danger") icon = "❌";
  if (type === "warning") icon = "⚠️";

  toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = "toastIn 0.3s reverse forwards";
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// Confirm Dialog Modal
function showConfirm(title, message, callback) {
  document.getElementById("confirm-title").textContent = title;
  document.getElementById("confirm-message").innerHTML = message;
  confirmCallback = callback;
  openModal("confirm-modal");
}

function executeConfirmAction() {
  if (confirmCallback) {
    confirmCallback();
  }
  closeModal("confirm-modal");
  confirmCallback = null;
}

// Toggle Password Visibility
function togglePassword(inputId, btnEl) {
  const input = document.getElementById(inputId);
  if (input.type === "password") {
    input.type = "text";
    btnEl.textContent = "🙈";
  } else {
    input.type = "password";
    btnEl.textContent = "👁️";
  }
}

// ===== CSV EXPORT FUNCTIONALITIES =====
function exportAttendanceCSV() {
  const attendance = JSON.parse(localStorage.getItem("srl_attendance") || "[]");
  if (attendance.length === 0) {
    showToast("No attendance logs to export.", "warning");
    return;
  }

  // Create Headers
  let csvContent = "data:text/csv;charset=utf-8,Date,Time,Volunteer,Roll Number,Name,Year,Department,Status\n";

  attendance.forEach(a => {
    const row = [
      a.date,
      a.time,
      `"${a.volunteer}"`,
      a.rollNumber,
      `"${a.name}"`,
      a.year,
      a.department,
      a.status
    ].join(",");
    csvContent += row + "\n";
  });

  triggerCSVDownload(csvContent, "college_attendance_report.csv");
}

function exportLogsCSV() {
  const logs = JSON.parse(localStorage.getItem("srl_logs") || "[]");
  if (logs.length === 0) {
    showToast("No logs to export.", "warning");
    return;
  }

  let csvContent = "data:text/csv;charset=utf-8,Date,Time,Volunteer,Action,Roll Number,Student,Status\n";

  logs.forEach(l => {
    const row = [
      l.date,
      l.time,
      `"${l.volunteer}"`,
      `"${l.action}"`,
      l.rollNumber || "",
      l.name ? `"${l.name}"` : "",
      l.status || ""
    ].join(",");
    csvContent += row + "\n";
  });

  triggerCSVDownload(csvContent, "college_system_activity_logs.csv");
}

function exportVolHistory() {
  if (!currentSession || currentSession.role !== "volunteer") return;
  const vol = currentSession.user;

  const attendance = JSON.parse(localStorage.getItem("srl_attendance") || "[]");
  const myHistory = attendance.filter(a => a.volunteer === vol.name);

  if (myHistory.length === 0) {
    showToast("You don't have any activity logs to export.", "warning");
    return;
  }

  let csvContent = "data:text/csv;charset=utf-8,Date,Time,Roll Number,Student,Status\n";
  myHistory.forEach(a => {
    const row = [
      a.date,
      a.time,
      a.rollNumber,
      `"${a.name}"`,
      a.status
    ].join(",");
    csvContent += row + "\n";
  });

  triggerCSVDownload(csvContent, `my_attendance_history_${vol.name.replace(/\s+/g, '_')}.csv`);
}

function triggerCSVDownload(content, filename) {
  const encodedUri = encodeURI(content);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  showToast(`CSV downloaded: ${filename}`, "success");
}
