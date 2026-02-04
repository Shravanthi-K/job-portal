const API = "http://localhost:5000";

/* =========================
   AUTH GUARD + ROLE UI
========================= */
document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const path = window.location.pathname;

  // Block unauthenticated access
  if (
    !token &&
    !path.includes("login") &&
    !path.includes("register")
  ) {
    window.location.href = "login.html";
    return;
  }

  // Hide navbar links (UX only)
  if (role === "seeker") {
    document.querySelector('a[href="employer.html"]')?.remove();
  }

  if (role === "employer") {
    document.querySelector('a[href="index.html"]')?.remove();
    document.querySelector('a[href="my-applications.html"]')?.remove();
  }

  // Auto-load data on pages
  if (role === "seeker" && path.includes("index")) {
    loadJobs();
  }

  if (role === "seeker" && path.includes("my-applications")) {
    loadMyApplications();
  }

  if (role === "employer" && path.includes("employer")) {
    loadApplications();
  }
});

/* =========================
   LOGIN
========================= */
async function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const msg = document.getElementById("msg");

  if (!email || !password) {
    msg.innerText = "All fields required";
    return;
  }

  const res = await fetch(API + "/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  const data = await res.json();

  if (res.ok) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("role", data.user.role);

    window.location.href =
      data.user.role === "employer"
        ? "employer.html"
        : "index.html";
  } else {
    msg.innerText = data.message;
  }
}

/* =========================
   REGISTER
========================= */
async function register() {
  const name = document.getElementById("regName").value;
  const email = document.getElementById("regEmail").value;
  const password = document.getElementById("regPassword").value;
  const role = document.getElementById("role").value;
  const employerCode = document.getElementById("employerCode").value;
  const msg = document.getElementById("regMsg");

  if (!name || !email || !password) {
    msg.innerText = "All fields are required";
    msg.style.color = "red";
    return;
  }

  if (role === "employer" && !employerCode) {
    msg.innerText = "Employer code is required";
    msg.style.color = "red";
    return;
  }

  const body = {
    name,
    email,
    password,
    role,
    employerCode: role === "employer" ? employerCode : undefined
  };

  try {
    const res = await fetch(`${API}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    const data = await res.json();

    if (res.ok) {
      msg.style.color = "green";
      msg.innerText = "Registered successfully. Please login.";
    } else {
      msg.style.color = "red";
      msg.innerText = data.message;
    }
  } catch (err) {
    msg.style.color = "red";
    msg.innerText = "Server error";
  }
}

function toggleEmployerCode() {
  const role = document.getElementById("role").value;
  const codeInput = document.getElementById("employerCode");

  codeInput.style.display = role === "employer" ? "block" : "none";
}

/* =========================
   LOGOUT
========================= */
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  window.location.href = "login.html";
}

/* =========================
   LOAD JOBS (SEEKER ONLY)
========================= */
async function loadJobs() {
  if (localStorage.getItem("role") !== "seeker") return;

  const token = localStorage.getItem("token");
  const div = document.getElementById("jobs");
  if (!div) return;

  div.innerHTML = "Loading jobs...";

  const res = await fetch(API + "/api/jobs", {
    headers: { Authorization: "Bearer " + token }
  });

  const jobs = await res.json();
  div.innerHTML = "";

  if (!jobs.length) {
    div.innerHTML = "<p>No jobs available</p>";
    return;
  }

  jobs.forEach(job => {
    div.innerHTML += `
      <div class="job">
        <h3>${job.title}</h3>
        <p>${job.company}</p>
        ${
          job.applied
            ? `<button disabled>Applied</button>`
            : `<button onclick="applyJob('${job._id}')">Apply</button>`
        }
      </div>
    `;
  });
}

/* =========================
   APPLY JOB (SEEKER ONLY)
========================= */
async function applyJob(jobId) {
  if (localStorage.getItem("role") !== "seeker") return;

  const token = localStorage.getItem("token");

  const res = await fetch(`${API}/api/jobs/${jobId}/apply`, {
    method: "POST",
    headers: { Authorization: "Bearer " + token }
  });

  const data = await res.json();
  alert(data.message || "Applied");

  loadJobs();
}

/* =========================
   EMPLOYER: LOAD APPLICATIONS
========================= */
async function loadApplications() {
  if (localStorage.getItem("role") !== "employer") return;

  const token = localStorage.getItem("token");
  const div = document.getElementById("applications");
  if (!div) return;

  div.innerHTML = "Loading...";

  const res = await fetch(API + "/api/jobs/applications", {
    headers: { Authorization: "Bearer " + token }
  });

  const apps = await res.json();
  div.innerHTML = "";

  if (apps.length === 0) {
    div.innerHTML = "<p>No applications yet</p>";
    return;
  }

  // 🔹 Group applications by job
  const grouped = {};
  apps.forEach(app => {
    const jobTitle = app.job?.title || "Unknown Job";
    if (!grouped[jobTitle]) grouped[jobTitle] = [];
    grouped[jobTitle].push(app);
  });

  // 🔹 Render grouped applications
  Object.keys(grouped).forEach(jobTitle => {
    div.innerHTML += `<h3 class="employer-job-title">${jobTitle}</h3>`;


    grouped[jobTitle].forEach(app => {
      div.innerHTML += `
        <div class="job">
          <p><b>Applicant:</b> ${app.applicant.email}</p>
          <p><b>Status:</b> ${app.status}</p>

          ${
            app.status === "pending"
              ? `
                <button onclick="updateStatus('${app._id}','accepted')">Accept</button>
                <button onclick="updateStatus('${app._id}','rejected')">Reject</button>
              `
              : `<p><i>Decision made</i></p>`
          }
        </div>
      `;
    });
  });
}
function toggleJobForm() {
  const form = document.getElementById("jobForm");
  if (!form) return;

  form.style.display =
    form.style.display === "none" ? "block" : "none";
}

async function createJobFromEmployer() {
  if (localStorage.getItem("role") !== "employer") return;

  const title = document.getElementById("jobTitle").value;
  const company = document.getElementById("jobCompany").value;
  const location = document.getElementById("jobLocation").value;
  const salary = document.getElementById("jobSalary").value;
  const description = document.getElementById("jobDescription").value;
  const msg = document.getElementById("jobMsg");

  if (!title || !company || !location || !description) {
    msg.innerText = "Please fill all required fields";
    msg.style.color = "red";
    return;
  }

  const token = localStorage.getItem("token");

  const res = await fetch(API + "/api/jobs/create", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      title,
      company,
      location,
      salary,
      description
    })
  });

  const data = await res.json();

  if (res.ok) {
    msg.style.color = "green";
    msg.innerText = "Job posted successfully!";

    // Clear form
    document.getElementById("jobTitle").value = "";
    document.getElementById("jobCompany").value = "";
    document.getElementById("jobLocation").value = "";
    document.getElementById("jobSalary").value = "";
    document.getElementById("jobDescription").value = "";

    // Refresh applications list
    loadApplications();
  } else {
    msg.style.color = "red";
    msg.innerText = data.message || "Failed to post job";
  }
}



/* =========================
   EMPLOYER: UPDATE STATUS
========================= */
async function updateStatus(id, status) {
  const token = localStorage.getItem("token");

  const res = await fetch(
    `${API}/api/jobs/applications/${id}/status`,
    {
      method: "PUT",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ status })
    }
  );

  const data = await res.json();

  if (!res.ok) {
    alert(data.message || "Failed to update status");
    return;
  }

  alert("Status updated to " + status);
  loadApplications(); // 🔥 reload list
}

/* =========================
   SEEKER: MY APPLICATIONS
========================= */
async function loadMyApplications() {
  if (localStorage.getItem("role") !== "seeker") return;

  const token = localStorage.getItem("token");
  const div = document.getElementById("myApps");
  if (!div) return;

  div.innerHTML = "Loading applications...";

  const res = await fetch(API + "/api/jobs/my-applications", {
    headers: { Authorization: "Bearer " + token }
  });

  const apps = await res.json();
  div.innerHTML = "";

  if (!apps.length) {
    div.innerHTML = "<p>No applications found</p>";
    return;
  }

  apps.forEach(app => {
  // 🛑 Skip broken applications
  if (!app.job) return;

  div.innerHTML += `
    <div class="job">
      <h3>${app.job.title}</h3>
      <p><b>Company:</b> ${app.job.company || "-"}</p>
      <p class="app-status ${app.status}">
        ${app.status.toUpperCase()}
      </p>
    </div>
  `;
});


}
async function createJob() {
  if (localStorage.getItem("role") !== "employer") return;

  const title = document.getElementById("jobTitle").value;
  const company = document.getElementById("jobCompany").value;
  const location = document.getElementById("jobLocation").value;
  const salary = document.getElementById("jobSalary").value;
  const description = document.getElementById("jobDescription").value;
  const msg = document.getElementById("jobMsg");

  if (!title || !company || !location || !description) {
    msg.innerText = "All required fields must be filled";
    msg.style.color = "red";
    return;
  }

  const token = localStorage.getItem("token");

  const res = await fetch(API + "/api/jobs/create", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      title,
      company,
      location,
      salary,
      description
    })
  });

  const data = await res.json();

  if (res.ok) {
    msg.style.color = "green";
    msg.innerText = "Job posted successfully!";
    document.getElementById("jobTitle").value = "";
    document.getElementById("jobCompany").value = "";
    document.getElementById("jobLocation").value = "";
    document.getElementById("jobSalary").value = "";
    document.getElementById("jobDescription").value = "";
  } else {
    msg.style.color = "red";
    msg.innerText = data.message || "Failed to post job";
  }
}
