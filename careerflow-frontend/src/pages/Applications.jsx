import { API_BASE_URL } from "../api";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  BriefcaseBusiness,
  FileText,
  Sparkles,
  CalendarDays,
  Target,
  PieChart,
  Settings,
  Bell,
  Sun,
  Search,
  MapPin,
  Trash2,
  Pencil,
  ChevronDown,
  SlidersHorizontal,
  Files,
  MessagesSquare,
  Trophy,
  CircleX,
} from "lucide-react";

import "./Applications.css";

const initialApplications = [];

function Applications() {
  const navigate = useNavigate();
  const [user] = useState(() => {
  const savedUser = localStorage.getItem("careerflow-user");

  if (!savedUser) {
    return {
      name: "User",
      role: "Job Seeker",
    };
  }

  try {
    return JSON.parse(savedUser);
  } catch {
    return {
      name: "User",
      role: "Job Seeker",
    };
  }
});

  const [applications, setApplications] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [topSearch, setTopSearch] = useState("");
const [showNotifications, setShowNotifications] =
  useState(false);
  const [formData, setFormData] = useState({
    company: "",
    role: "",
    location: "",
    status: "Applied",
    source: "LinkedIn",
  });
    const greeting = useMemo(() => {
    const hour = new Date().getHours();

    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";

    return "Good evening";
  }, []);

 useEffect(() => {
  async function loadApplications() {
    try {
     const token = localStorage.getItem(
  "careerflow-token"
);

const response = await fetch(
  `${API_BASE_URL}/api/applications/`,
  {
    headers: {
      Authorization: `Token ${token}`,
    },
  }
);

      if (!response.ok) {
        throw new Error("Failed to load applications");
      }

      const data = await response.json();

      const formattedApplications = data.map(
        (application) => ({
          ...application,

          date: new Date(
            application.created_at
          ).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),

          logo: application.company
            .charAt(0)
            .toUpperCase(),

          logoClass: "default",
        })
      );

      setApplications(formattedApplications);
    } catch (error) {
      console.error(
        "Could not load applications:",
        error
      );
    }
  }

  loadApplications();
}, []);

    const filteredApplications = useMemo(() => {
    const searchValue = searchTerm.trim().toLowerCase();

    return applications.filter((application) => {
      const matchesSearch =
        application.company.toLowerCase().includes(searchValue) ||
        application.role.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" ||
        application.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [applications, searchTerm, statusFilter]);

  const interviewCount = applications.filter(
    (item) => item.status === "Interview"
  ).length;

  const offerCount = applications.filter(
    (item) => item.status === "Offer"
  ).length;

  const rejectedCount = applications.filter(
    (item) => item.status === "Rejected"
  ).length;

  function handleFormChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function resetForm() {
    setFormData({
      company: "",
      role: "",
      location: "",
      status: "Applied",
      source: "LinkedIn",
    });

    setEditingId(null);
  }

  function openAddModal() {
    resetForm();
    setIsModalOpen(true);
  }

  function handleEditApplication(application) {
    setEditingId(application.id);

    setFormData({
      company: application.company,
      role: application.role,
      location: application.location,
      status: application.status,
      source: application.source || "LinkedIn",
    });

    setIsModalOpen(true);
  }
async function syncInterviewFromApplication(application) {
  const token = localStorage.getItem(
    "careerflow-token"
  );

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/interviews/`,
      {
        headers: {
          Authorization: `Token ${token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(
        "Could not load interviews"
      );
    }

    const interviews = await response.json();

    const linkedInterview = interviews.find(
      (interview) =>
        interview.application === application.id
    );

    if (application.status === "Interview") {
      const payload = {
        application: application.id,
        company: application.company,
        role: application.role,
        interview_type:
          linkedInterview?.interview_type ||
          "Technical Interview",
        scheduled_at:
          linkedInterview?.scheduled_at ||
          null,
        platform:
          linkedInterview?.platform ||
          "Not specified",
      };

      if (linkedInterview) {
        await fetch(
          `${API_BASE_URL}/api/interviews/${linkedInterview.id}/`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Token ${token}`,
            },
            body: JSON.stringify(payload),
          }
        );

        return;
      }

      const createResponse = await fetch(
        `${API_BASE_URL}/api/interviews/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (!createResponse.ok) {
        const errorData =
          await createResponse.json();

        console.error(
          "Interview creation failed:",
          errorData
        );
      }

      return;
    }

    if (linkedInterview) {
      await fetch(
        `${API_BASE_URL}/api/interviews/${linkedInterview.id}/`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Token ${token}`,
          },
        }
      );
    }
  } catch (error) {
    console.error(
      "Interview sync failed:",
      error
    );
  }
}


 async function handleSubmitApplication(event) {
  event.preventDefault();
  const token = localStorage.getItem(
    "careerflow-token"
  );
  
  if (
    !formData.company.trim() ||
    !formData.role.trim()
  ) {
    return;
  }

  const payload = {
    company: formData.company.trim(),
    role: formData.role.trim(),
    location:
      formData.location.trim() || "Remote",
    status: formData.status,
    source: formData.source,
  };

  try {
    if (editingId !== null) {
      const response = await fetch(
        `${API_BASE_URL}/api/applications/${editingId}/`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );
      

      if (!response.ok) {
        throw new Error(
          "Failed to update application"
        );
      }

      const updated = await response.json();

      const formattedUpdated = {
        ...updated,

        date: new Date(
          updated.created_at
        ).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),

        logo: updated.company
          .charAt(0)
          .toUpperCase(),

        logoClass: "default",
      };

      setApplications((current) =>
        current.map((application) =>
          application.id === editingId
            ? formattedUpdated
            : application
        )
      );

      await syncInterviewFromApplication(
  formattedUpdated
);
    } else {
      const response = await fetch(
        `${API_BASE_URL}/api/applications/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        throw new Error(
          "Failed to create application"
        );
      }

      const created = await response.json();

      const formattedCreated = {
        ...created,

        date: new Date(
          created.created_at
        ).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),

        logo: created.company
          .charAt(0)
          .toUpperCase(),

        logoClass: "default",
      };

      setApplications((current) => [
        formattedCreated,
        ...current,
      ]);
      await syncInterviewFromApplication(
  formattedCreated
);
    }

    resetForm();
    setIsModalOpen(false);
  } catch (error) {
    console.error(
      "Application save failed:",
      error
    );
  }
}
 async function handleDeleteApplication(id) {
  const token = localStorage.getItem(
    "careerflow-token"
  );
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/applications/${id}/`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Token ${token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(
        "Failed to delete application"
      );
    }

    setApplications((current) =>
      current.filter(
        (application) =>
          application.id !== id
      )
    );
  } catch (error) {
    console.error(
      "Application delete failed:",
      error
    );
  }
}
function handleTopSearch(event) {
  event?.preventDefault();

  const text = topSearch
    .trim()
    .toLowerCase();

  if (!text) return;

  if (
    text.includes("application") ||
    text.includes("job")
  ) {
    navigate("/applications");
  } else if (
    text.includes("resume") ||
    text.includes("cv")
  ) {
    navigate("/resume-analyzer");
  } else if (
    text.includes("interview")
  ) {
    navigate("/interviews");
  } else if (
    text.includes("ai") ||
    text.includes("coach")
  ) {
    navigate("/ai-coach");
  } else if (
    text.includes("analytic") ||
    text.includes("progress")
  ) {
    navigate("/analytics");
  } else if (
    text.includes("setting") ||
    text.includes("profile")
  ) {
    navigate("/settings");
  }
}

  return (
    <div className="cf-applications-page">
     <aside className="cf-sidebar">
  <div className="cf-brand">
    <div className="cf-brand__logo">CF</div>

    <div className="cf-brand__text">
      <h2>CareerFlow</h2>
      <p>Your career, our AI</p>
    </div>
  </div>

  <nav className="cf-nav">
    <Link to="/dashboard">
      <LayoutDashboard size={19} />
      <span>Dashboard</span>
    </Link>

    <Link
      to="/applications"
      className="cf-nav__active"
    >
      <BriefcaseBusiness size={19} />
      <span>Applications</span>
    </Link>

    <Link to="/resume-analyzer">
      <FileText size={19} />
      <span>Resume Analyzer</span>
    </Link>

    <Link to="/ai-coach">
      <Sparkles size={19} />
      <span>AI Coach</span>
    </Link>

    <Link to="/interviews">
      <CalendarDays size={19} />
      <span>Interviews</span>
    </Link>

    <div className="cf-nav__divider" />

       <Link to="/analytics">
      <PieChart size={19} />
      <span>Analytics</span>
    </Link>

    <Link to="/settings">
      <Settings size={19} />
      <span>Settings</span>
    </Link>
  </nav>

  <div className="cf-sidebar__bottom">

    <Link
    to="/settings"
    className="cf-profile-card">
      <div className="cf-profile-avatar">
        {user.name?.charAt(0).toUpperCase() || "U"}
      </div>

      <div className="cf-profile-info">
        <strong>{user.name || "User"}</strong>
        <span>{user.role || "Job Seeker"}</span>
      </div>

      <ChevronDown size={18} />
    </Link>
  </div>
</aside>

      <main className="cf-main">
       <section className="cf-topbar">
  <div className="cf-greeting">
    <span className="cf-greeting__icon">
      <Sun size={20} />
    </span>

    <div className="cf-greeting__content">
      <h2>
        {greeting}, {user.name || "User"} 👋
      </h2>

      <p>
        Stay consistent and great opportunities will follow.
      </p>
    </div>
  </div>

<div className="cf-topbar-actions">

  <form
    className="cf-global-search"
    onSubmit={handleTopSearch}
  >
    <input
      type="search"
      placeholder="Search anything..."
      value={topSearch}
      onChange={(event) =>
        setTopSearch(event.target.value)
      }
    />

    <Search
      size={19}
      onClick={handleTopSearch}
      style={{ cursor: "pointer" }}
    />
  </form>


  <div className="cf-notification-wrap">

    <button
      type="button"
      className="cf-icon-button"
      aria-label="Notifications"
      onClick={() =>
        setShowNotifications(
          (current) => !current
        )
      }
    >
      <Bell size={19} />
    </button>

    {showNotifications && (
      <div className="cf-notification-menu">

        <strong>
          Notifications
        </strong>

        <p>
          No new notifications yet.
        </p>

      </div>
    )}

  </div>


  <button
    type="button"
    className="cf-icon-button cf-ai-button"
    aria-label="AI Coach"
    onClick={() =>
      navigate("/ai-coach")
    }
  >
    <Sparkles size={19} />
  </button>


  <div
    className="cf-topbar-avatar"
    onClick={() =>
      navigate("/settings")
    }
    role="button"
    tabIndex={0}
    onKeyDown={(event) => {
      if (
        event.key === "Enter" ||
        event.key === " "
      ) {
        navigate("/settings");
      }
    }}
  >
    {user.name?.charAt(0).toUpperCase() || "U"}
  </div>

</div>
</section>

        <section className="cf-page-heading">
          <div>
            <h1>Applications</h1>

            <p>
              Track and manage your job
              applications in one place.
            </p>
          </div>

          <button
            type="button"
            className="cf-add-button"
            onClick={openAddModal}
          >
            + Add Application
          </button>
        </section>

        <section className="cf-stats">
          <article className="cf-stat-card cf-stat-card--blue">
            <div className="cf-stat-card__top">
              <div className="cf-stat-icon">
                <Files size={24} />
              </div>

              <div>
                <span>Total Applications</span>
                <strong>
                  {applications.length}
                </strong>
              </div>
            </div>

            <div className="cf-stat-bottom">
              <span>
                {applications.length > 0
                  ? "Your current applications"
                  : "No applications yet"}
              </span>

              <div className="cf-mini-chart cf-mini-chart--blue" />
            </div>
          </article>

          <article className="cf-stat-card cf-stat-card--green">
            <div className="cf-stat-card__top">
              <div className="cf-stat-icon">
                <MessagesSquare size={24} />
              </div>

              <div>
                <span>Interviews</span>
                <strong>
                  {interviewCount}
                </strong>
              </div>
            </div>

            <div className="cf-stat-bottom">
              <span>
                {interviewCount > 0
                  ? "Interview stage"
                  : "No interviews yet"}
              </span>

              <div className="cf-mini-chart cf-mini-chart--green" />
            </div>
          </article>

          <article className="cf-stat-card cf-stat-card--orange">
            <div className="cf-stat-card__top">
              <div className="cf-stat-icon">
                <Trophy size={24} />
              </div>

              <div>
                <span>Offers</span>
                <strong>
                  {offerCount}
                </strong>
              </div>
            </div>

            <div className="cf-stat-bottom">
              <span>
                {offerCount > 0
                  ? "Offers received"
                  : "No offers yet"}
              </span>

              <div className="cf-mini-chart cf-mini-chart--orange" />
            </div>
          </article>

          <article className="cf-stat-card cf-stat-card--red">
            <div className="cf-stat-card__top">
              <div className="cf-stat-icon">
                <CircleX size={24} />
              </div>

              <div>
                <span>Rejected</span>
                <strong>
                  {rejectedCount}
                </strong>
              </div>
            </div>

            <div className="cf-stat-bottom">
              <span>
                {rejectedCount > 0
                  ? "Rejected applications"
                  : "No rejections"}
              </span>

              <div className="cf-mini-chart cf-mini-chart--red" />
            </div>
          </article>
        </section>

        <section className="cf-dashboard-grid">
          <div className="cf-content-column">
            <div className="cf-toolbar">
              <div className="cf-search-box">
                <Search size={20} />

                <input
                  type="search"
                  placeholder="Search company or role..."
                  value={searchTerm}
                  onChange={(event) =>
                    setSearchTerm(
                      event.target.value
                    )
                  }
                />
              </div>

              <div className="cf-filter-box">
                <SlidersHorizontal size={18} />

                <select
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(
                      event.target.value
                    )
                  }
                >
                  <option value="All">
                    All Status
                  </option>
                  <option value="Applied">
                    Applied
                  </option>
                  <option value="Interview">
                    Interview
                  </option>
                  <option value="In Review">
                    In Review
                  </option>
                  <option value="Offer">
                    Offer
                  </option>
                  <option value="Rejected">
                    Rejected
                  </option>
                </select>
              </div>
            </div>

            <section className="cf-table-card">
              <div className="cf-table-title">
                <BriefcaseBusiness
                  size={20}
                />

                <h2>
                  Recent Applications
                </h2>
              </div>

              <div className="cf-table-head">
                <span>Company</span>
                <span>Role</span>
                <span>Location</span>
                <span>Status</span>
                <span>Applied On</span>
                <span>Actions</span>
              </div>

              {filteredApplications.length ===
              0 ? (
                <div className="cf-empty-state">
                  <BriefcaseBusiness
                    size={34}
                  />

                  <h3>
                    No applications found
                  </h3>

                  <p>
                    Add your first application
                    or change your search/filter.
                  </p>
                </div>
              ) : (
                filteredApplications.map(
                  (application) => (
                    <article
                      className="cf-table-row"
                      key={application.id}
                    >
                      <div className="cf-company-cell">
                        <div
                          className={`cf-company-logo cf-company-logo--${
                            application.logoClass ||
                            "default"
                          }`}
                        >
                          {application.logo ||
                            application.company
                              .charAt(0)
                              .toUpperCase()}
                        </div>

                        <strong>
                          {application.company}
                        </strong>
                      </div>

                      <span>
                        {application.role}
                      </span>

                      <span className="cf-location">
                        <MapPin size={16} />
                        {application.location}
                      </span>

                      <span
                        className={`cf-status cf-status--${application.status
                          .toLowerCase()
                          .replaceAll(
                            " ",
                            "-"
                          )}`}
                      >
                        {application.status}
                      </span>

                      <span>
                        {application.date}
                      </span>

                      <div className="cf-row-actions">
                        <button
                          type="button"
                          className="cf-edit-button"
                          onClick={() =>
                            handleEditApplication(
                              application
                            )
                          }
                          aria-label={`Edit ${application.company}`}
                        >
                          <Pencil
                            size={16}
                          />
                        </button>

                        <button
                          type="button"
                          className="cf-delete-button"
                          onClick={() =>
                            handleDeleteApplication(
                              application.id
                            )
                          }
                          aria-label={`Delete ${application.company}`}
                        >
                          <Trash2
                            size={16}
                          />
                        </button>
                      </div>
                    </article>
                  )
                )
              )}

              <div className="cf-table-footer">
                <span>
                  Showing{" "}
                  {
                    filteredApplications.length
                  }{" "}
                  result
                  {filteredApplications.length ===
                  1
                    ? ""
                    : "s"}
                </span>
              </div>
            </section>
          </div>

          <aside className="cf-ai-tip">
            <div className="cf-ai-tip__title">
              <Sparkles size={20} />
              <h3>AI Career Tip</h3>
            </div>

            <div className="cf-target-graphic">
              <div className="cf-target-ring cf-target-ring--one" />
              <div className="cf-target-ring cf-target-ring--two" />
              <div className="cf-target-ring cf-target-ring--three" />

              <div className="cf-target-center">
                <Sparkles size={24} />
              </div>
            </div>

            <h4>
              Stay consistent with your
              applications.
            </h4>

            <p>
              Track every opportunity and
              update statuses as you move
              through each hiring process.
            </p>

            <div className="cf-bot">
              <div className="cf-bot__face">
                <span />
                <span />
              </div>

              <div className="cf-bot__glow" />
            </div>

           <button
  type="button"
  onClick={() =>
    navigate("/ai-coach")
  }
>
              <span className="cf-ai-ask">
                <Sparkles size={17} />
                Ask AI Coach
              </span>

              <span>→</span>
            </button>
          </aside>
        </section>
      </main>

      {isModalOpen && (
        <div
          className="cf-modal"
          onMouseDown={() => {
            setIsModalOpen(false);
            resetForm();
          }}
        >
          <section
            className="cf-modal-card"
            onMouseDown={(event) =>
              event.stopPropagation()
            }
          >
            <div className="cf-modal-header">
              <div>
                <span>
                  {editingId !== null
                    ? "EDIT APPLICATION"
                    : "NEW APPLICATION"}
                </span>

                <h2>
                  {editingId !== null
                    ? "Edit job application"
                    : "Add job application"}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsModalOpen(false);
                  resetForm();
                }}
              >
                ×
              </button>
            </div>

            <form
              onSubmit={
                handleSubmitApplication
              }
            >
              <label>
                Company name
                <input
                  type="text"
                  name="company"
                  value={formData.company}
                  onChange={
                    handleFormChange
                  }
                  placeholder="Example: Google"
                  required
                />
              </label>

              <label>
                Job role
                <input
                  type="text"
                  name="role"
                  value={formData.role}
                  onChange={
                    handleFormChange
                  }
                  placeholder="Example: Software Engineer"
                  required
                />
              </label>

              <label>
                Location
                <input
                  type="text"
                  name="location"
                  value={
                    formData.location
                  }
                  onChange={
                    handleFormChange
                  }
                  placeholder="Example: Bengaluru or Remote"
                />
              </label>
              <label>
                Job Source

                <select
                  name="source"
                  value={formData.source}
                  onChange={handleFormChange}
                  >
                    <option>LinkedIn</option>
                    <option>Naukri</option>
                    <option>Company Careers</option>
                    <option>Referral</option>
                    <option>Indeed</option>
                    <option>Other</option>
                </select>
              </label>

              <label>
                Status
                <select
                  name="status"
                  value={formData.status}
                  onChange={
                    handleFormChange
                  }
                >
                  <option>Applied</option>
                  <option>Interview</option>
                  <option>In Review</option>
                  <option>Offer</option>
                  <option>Rejected</option>
                </select>
              </label>

              <div className="cf-modal-actions">
                <button
                  type="button"
                  className="cf-modal-cancel"
                  onClick={() => {
                    setIsModalOpen(false);
                    resetForm();
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="cf-modal-save"
                >
                  {editingId !== null
                    ? "Save Changes"
                    : "Save Application"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default Applications;