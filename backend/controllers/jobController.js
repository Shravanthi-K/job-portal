const Job = require("../models/Job");
const Application = require("../models/Application");

/* =========================
   SEEKER: APPLY FOR JOB
========================= */
exports.applyJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const userId = req.user.id;

    const exists = await Application.findOne({
      job: jobId,
      applicant: userId
    });

    if (exists) {
      return res.status(400).json({ message: "Already applied" });
    }

    await Application.create({
      job: jobId,
      applicant: userId,
      status: "pending"
    });

    res.json({ message: "Applied successfully" });
  } catch (err) {
    console.error("Apply job error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   SEEKER: MY APPLICATIONS
========================= */
exports.getMyApplications = async (req, res) => {
  try {
    const apps = await Application.find({
      applicant: req.user.id
    })
      .populate("job", "title company")
      .sort({ createdAt: -1 });

    res.json(apps);
  } catch (err) {
    console.error("My applications error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   EMPLOYER: VIEW APPLICATIONS
========================= */
exports.getApplications = async (req, res) => {
  try {
    const employerId = req.user.id;

    const jobs = await Job.find({ employer: employerId }).select("_id");
    const jobIds = jobs.map(j => j._id);

    if (jobIds.length === 0) return res.json([]);

    const applications = await Application.find({
      job: { $in: jobIds }
    })
      .populate("job", "title company")
      .populate("applicant", "email")
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (err) {
    console.error("Employer applications error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   EMPLOYER: UPDATE STATUS
========================= */
exports.updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["accepted", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const app = await Application.findById(id);
    if (!app) {
      return res.status(404).json({ message: "Application not found" });
    }

    app.status = status;
    await app.save();

    res.json(app);
  } catch (err) {
    console.error("Update status error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   EMPLOYER: CREATE JOB
========================= */
exports.createJob = async (req, res) => {
  try {
    const job = await Job.create({
      title: req.body.title,
      description: req.body.description,
      company: req.body.company,
      location: req.body.location,
      salary: req.body.salary,
      employer: req.user.id
    });

    res.status(201).json(job);
  } catch (err) {
    console.error("Create job error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   GET ALL JOBS
========================= */
exports.getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find().lean();

    if (req.user.role === "seeker") {
      const apps = await Application.find({
        applicant: req.user.id
      });

      const appliedIds = apps.map(a => a.job.toString());

      jobs.forEach(job => {
        job.applied = appliedIds.includes(job._id.toString());
      });
    }

    res.json(jobs);
  } catch (err) {
    console.error("Get jobs error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
