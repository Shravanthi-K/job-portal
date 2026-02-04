const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");

const {
  applyJob,
  getMyApplications,
  getApplications,
  updateStatus,
  createJob,
  getAllJobs
} = require("../controllers/jobController");

/* =========================
   EMPLOYER ONLY
========================= */

// Post a job
router.post("/create", auth, role("employer"), createJob);

// View applications for employer's jobs
router.get("/applications", auth, role("employer"), getApplications);

// Accept / Reject application
router.put(
  "/applications/:id/status",
  auth,
  role("employer"),
  updateStatus
);

/* =========================
   SEEKER ONLY
========================= */

// Apply to job
router.post("/:jobId/apply", auth, role("seeker"), applyJob);

// View my applications
router.get("/my-applications", auth, role("seeker"), getMyApplications);

/* =========================
   AUTHENTICATED USERS
========================= */

// Get all jobs
router.get("/", auth, getAllJobs);

module.exports = router;
