import { useMemo, useState, useEffect } from "react";
import { Link, useNavigate, } from "react-router-dom";
import { API_BASE_URL } from "../api";

import {
  LayoutDashboard,
  BriefcaseBusiness,
  FileText,
  Sparkles,
  CalendarDays,
  PieChart,
  Settings,
  ChevronDown,
  Bell,
  Sun,
  Search,
  CalendarRange,
  Users,
  Trophy,
  Lightbulb,
  TrendingUp,
} from "lucide-react";

import "./Analytics.css";

function Analytics() {
    const navigate = useNavigate();

const [topSearch, setTopSearch] = useState("");
const [showNotifications, setShowNotifications] =
  useState(false);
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

 const [interviews, setInterviews] = useState([]);

 const [resumeAnalysis, setResumeAnalysis] =
  useState(null);

const [resumeHistory, setResumeHistory] =
  useState([]);

useEffect(() => {
  async function loadAnalyticsData() {
    const token = localStorage.getItem(
      "careerflow-token"
    );
    try {
      const [
        applicationsResponse,
        interviewsResponse,
        resumeResponse,
      ] = await Promise.all([
        fetch(
          `${API_BASE_URL}/api/applications/`,
          {
    headers: {
      Authorization: `Token ${token}`,
    },
  }
        ),
        fetch(
          `${API_BASE_URL}/api/interviews/`,
          {
    headers: {
      Authorization: `Token ${token}`,
    },
  }
        ),
        fetch(
          `${API_BASE_URL}/api/resume-analyses/`,
          {
    headers: {
      Authorization: `Token ${token}`,
    },
  }
        ),
      ]);

      if (
        !applicationsResponse.ok ||
        !interviewsResponse.ok ||
        !resumeResponse.ok
      ) {
        throw new Error(
          "Failed to load analytics data"
        );
      }

      const applicationsData =
        await applicationsResponse.json();

      const interviewsData =
        await interviewsResponse.json();

      const resumeData =
        await resumeResponse.json();

      // Convert Django names to the names
      // your existing Analytics.jsx expects.
      const formattedApplications =
        applicationsData.map((item) => ({
          ...item,

          createdAt:
            item.created_at,

          updatedAt:
            item.updated_at,
        }));

      const formattedInterviews =
        interviewsData.map((item) => ({
          ...item,

          scheduledAt:
            item.scheduled_at,

          interviewType:
            item.interview_type,

          createdAt:
            item.created_at,
        }));

      const formattedResumeHistory =
        resumeData.map((item) => ({
          id: item.id,

          score:
            item.overall_score,

          overallScore:
            item.overall_score,

          atsReadiness:
            item.ats_readiness,

          skillsScore:
            item.skills_score,

          experienceScore:
            item.experience_score,

          formattingScore:
            item.formatting_score,

          wordCount:
            item.word_count,

          fileName:
            item.file_name,

          analyzedAt:
            item.analyzed_at,

          breakdown:
            item.breakdown,

          detectedSkills:
            item.detected_skills,

          strengths:
            item.strengths,

          issues:
            item.issues,
        }));

      setApplications(
        formattedApplications
      );

      setInterviews(
        formattedInterviews
      );

      setResumeHistory(
        formattedResumeHistory
      );

      if (
        formattedResumeHistory.length > 0
      ) {
        setResumeAnalysis(
          formattedResumeHistory[0]
        );
      } else {
        setResumeAnalysis(null);
      }
    } catch (error) {
      console.error(
        "Analytics data load failed:",
        error
      );
    }
  }

  loadAnalyticsData();
}, []);
  const greeting = useMemo(() => {
    const hour = new Date().getHours();

    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";

    return "Good evening";
  }, []);

  const interviewCount = applications.filter(
    (item) => item.status === "Interview"
  ).length;

  const offerCount = applications.filter(
    (item) => item.status === "Offer"
  ).length;

  const appliedCount = applications.filter(
    (item) =>
      item.status === "Applied" ||
      item.status === "In Review"
  ).length;

  const rejectedCount = applications.filter(
    (item) => item.status === "Rejected"
  ).length;

  const scheduledCount = interviews.filter(
    (item) => item.scheduledAt
  ).length;

  const [mockInterviews] = useState(() => {
  const saved = localStorage.getItem(
    "careerflow-mock-interviews"
  );

  if (!saved) return [];

  try {
    return JSON.parse(saved);
  } catch {
    return [];
  }
});

   const resumeScore =
    resumeAnalysis?.overallScore ?? 0;

  const totalApplications = applications.length;

  const funnelInterviewPercent =
    totalApplications > 0
      ? Math.round(
          (interviewCount / totalApplications) * 100
        )
      : 0;

  const funnelOfferPercent =
    totalApplications > 0
      ? Math.round(
          (offerCount / totalApplications) * 100
        )
      : 0;
const [dateFilter, setDateFilter] = useState("7days");
const activityHeatmap = useMemo(() => {
  const today = new Date();

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);

    date.setDate(
      today.getDate() - (6 - index)
    );

    date.setHours(0, 0, 0, 0);

    return {
      date,
      label: date.toLocaleDateString(
        "en-US",
        {
          weekday: "short",
        }
      ),
      applications: 0,
      interviews: 0,
      mockInterviews: 0,
    };
  });

  function findDay(dateValue) {
    if (!dateValue) return null;

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return null;
    }

    date.setHours(0, 0, 0, 0);

    return days.find(
      (day) =>
        day.date.getTime() === date.getTime()
    );
  }

  applications.forEach((application) => {
    const day = findDay(
      application.createdAt
    );

    if (day) {
      day.applications += 1;
    }
  });

  interviews.forEach((interview) => {
    const day = findDay(
      interview.scheduledAt
    );

    if (day) {
      day.interviews += 1;
    }
  });

  mockInterviews.forEach((mock) => {
    const day = findDay(
      mock.completedAt
    );

    if (day) {
      day.mockInterviews += 1;
    }
  });

  return days;
}, [
  applications,
  interviews,
  mockInterviews,
]);


function getHeatLevel(value) {
    if (value == 0) return 0;
    if (value == 1) return 1;
    if (value == 2) return 2;
    if (value == 3) return 3;

    return 4;
    }
   const sourceCounts = useMemo(() => {
  const counts = {
    LinkedIn: 0,
    Naukri: 0,
    "Company Careers": 0,
    Referral: 0,
    Indeed: 0,
    Other: 0,
  };

  applications.forEach((application) => {
    const source =
      application.source || "Other";

    if (counts[source] !== undefined) {
      counts[source] += 1;
    } else {
      counts.Other += 1;
    }
  });

  return counts;
}, [applications]); 

const resumeTrendData = useMemo(() => {
  return [...resumeHistory]
    .filter(
      (item) =>
        item.score !== undefined &&
        item.analyzedAt
    )
    .sort(
      (a, b) =>
        new Date(a.analyzedAt) -
        new Date(b.analyzedAt)
    )
    .slice(-5);
}, [resumeHistory]);

const resumeTrendPoints = useMemo(() => {
  if (resumeTrendData.length === 0) {
    return "";
  }

  if (resumeTrendData.length === 1) {
    const score = resumeTrendData[0].score;

    const y =
      150 - (score / 100) * 120;

    return `0,${y} 700,${y}`;
  }

  return resumeTrendData
    .map((item, index) => {
      const x =
        (index /
          (resumeTrendData.length - 1)) *
        700;

      const y =
        150 -
        (item.score / 100) * 120;

      return `${x},${y}`;
    })
    .join(" ");
}, [resumeTrendData]);

const getFilterStartDate = () => {
  if (dateFilter === "all") {
    return null;
  }

  const now = new Date();
  const startDate = new Date(now);

  if (dateFilter === "7days") {
    startDate.setDate(now.getDate() - 6);
  }

  if (dateFilter === "30days") {
    startDate.setDate(now.getDate() - 29);
  }

  if (dateFilter === "month") {
    startDate.setDate(1);
  }

  startDate.setHours(0, 0, 0, 0);

  return startDate;
};

const filteredApplicationsByDate = useMemo(() => {
  const startDate = getFilterStartDate();

  if (!startDate) {
    return applications;
  }

  return applications.filter((application) => {
    if (!application.createdAt) {
      return false;
    }

    const createdAt = new Date(application.createdAt);

    return (
      !Number.isNaN(createdAt.getTime()) &&
      createdAt >= startDate
    );
  });
}, [applications, dateFilter]);

const filteredInterviewsByDate = useMemo(() => {
  const startDate = getFilterStartDate();

  if (!startDate) {
    return interviews;
  }

  return interviews.filter((interview) => {
    if (!interview.scheduledAt) {
      return false;
    }

    const scheduledAt = new Date(interview.scheduledAt);

    return (
      !Number.isNaN(scheduledAt.getTime()) &&
      scheduledAt >= startDate
    );
  });
}, [interviews, dateFilter]);

const filteredMockInterviews = useMemo(() => {
  const startDate = getFilterStartDate();

  if (!startDate) {
    return mockInterviews;
  }

  return mockInterviews.filter((mock) => {
    if (!mock.completedAt) {
      return false;
    }

    const completedAt = new Date(mock.completedAt);

    return (
      !Number.isNaN(completedAt.getTime()) &&
      completedAt >= startDate
    );
  });
}, [mockInterviews, dateFilter]);

const filteredTotalApplications =
  filteredApplicationsByDate.length;

  const filteredAppliedCount =
  filteredApplicationsByDate.filter(
    (item) =>
      item.status === "Applied" ||
      item.status === "In Review"
  ).length;

const filteredInterviewCount =
  filteredApplicationsByDate.filter(
    (item) => item.status === "Interview"
  ).length;

const filteredOfferCount =
  filteredApplicationsByDate.filter(
    (item) => item.status === "Offer"
  ).length;

const filteredRejectedCount =
  filteredApplicationsByDate.filter(
    (item) => item.status === "Rejected"
  ).length;

const filteredScheduledCount =
  filteredInterviewsByDate.length;

  const filteredInterviewPercent =
  filteredTotalApplications > 0
    ? Math.round(
        (filteredInterviewCount /
          filteredTotalApplications) *
          100
      )
    : 0;

const filteredOfferPercent =
  filteredTotalApplications > 0
    ? Math.round(
        (filteredOfferCount /
          filteredTotalApplications) *
          100
      )
    : 0;

    const filteredSourceCounts = useMemo(() => {
  const counts = {
    LinkedIn: 0,
    Naukri: 0,
    "Company Careers": 0,
    Referral: 0,
    Indeed: 0,
    Other: 0,
  };

  filteredApplicationsByDate.forEach((application) => {
    const source =
      application.source || "Other";

    if (counts[source] !== undefined) {
      counts[source] += 1;
    } else {
      counts.Other += 1;
    }
  });

  return counts;
}, [filteredApplicationsByDate]);

  const chartApplicationData = useMemo(() => {
  const today = new Date();

  let numberOfDays = 7;

  if (dateFilter === "30days") {
    numberOfDays = 30;
  }

  if (dateFilter === "month") {
    numberOfDays = today.getDate();
  }

  if (dateFilter === "all") {
    numberOfDays = 30;
  }

  const days = Array.from(
    { length: numberOfDays },
    (_, index) => {
      const date = new Date(today);

      date.setDate(
        today.getDate() -
          (numberOfDays - 1 - index)
      );

      date.setHours(0, 0, 0, 0);

      return {
        date,

        label: date.toLocaleDateString(
          "en-US",
          numberOfDays <= 7
            ? { weekday: "short" }
            : {
                month: "short",
                day: "numeric",
              }
        ),

        applications: 0,
        interviews: 0,
        offers: 0,
      };
    }
  );

  filteredApplicationsByDate.forEach(
    (application) => {
      if (!application.createdAt) return;

      const createdDate = new Date(
        application.createdAt
      );

      createdDate.setHours(0, 0, 0, 0);

      const matchingDay = days.find(
        (day) =>
          day.date.getTime() ===
          createdDate.getTime()
      );

      if (!matchingDay) return;

      matchingDay.applications += 1;

      if (
        application.status === "Interview"
      ) {
        matchingDay.interviews += 1;
      }

      if (application.status === "Offer") {
        matchingDay.offers += 1;
      }
    }
  );

  return days;
}, [
  filteredApplicationsByDate,
  dateFilter,
]);
function makeChartPoints(key) {
  const maxValue = Math.max(
    1,
    ...chartApplicationData.map(
      (day) => day[key]
    )
  );

  if (chartApplicationData.length === 1) {
    const y =
      210 -
      (chartApplicationData[0][key] /
        maxValue) *
        170;

    return `0,${y} 700,${y}`;
  }

  return chartApplicationData
    .map((day, index) => {
      const x =
        (index /
          (chartApplicationData.length - 1)) *
        700;

      const y =
        210 -
        (day[key] / maxValue) *
          170;

      return `${x},${y}`;
    })
    .join(" ");
}
const applicationPoints=
makeChartPoints("applications");
const interviewPoints=
makeChartPoints("interviews");
const offerPoints=
makeChartPoints("offers");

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
    <div className="analytics-page">

      {/* SIDEBAR */}

      <aside className="analytics-sidebar">

        <div className="analytics-brand">
          <div className="analytics-brand-logo">
            CF
          </div>

          <div>
            <h2>CareerFlow</h2>
            <p>Your career, our AI</p>
          </div>
        </div>

        <nav className="analytics-nav">

          <Link to="/dashboard">
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </Link>

          <Link to="/applications">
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

          <div className="analytics-nav-divider" />

          <Link
            to="/analytics"
            className="analytics-nav-active"
          >
            <PieChart size={19} />
            <span>Analytics</span>
          </Link>

          <Link to="/settings">
            <Settings size={19} />
            <span>Settings</span>
          </Link>

        </nav>

        <div className="analytics-sidebar-bottom">

          <Link
          to="/settings"
          className="analytics-profile">

            <div className="analytics-profile-avatar">
              {user.name?.charAt(0).toUpperCase() || "U"}
            </div>

            <div className="analytics-profile-text">
              <strong>
                {user.name || "User"}
              </strong>

              <span>
                {user.role || "Job Seeker"}
              </span>
            </div>

            <ChevronDown size={18} />

          </Link>

        </div>

      </aside>


      {/* MAIN */}

      <main className="analytics-main">

        {/* TOPBAR */}

        <section className="analytics-topbar">

          <div className="analytics-greeting">

            <div className="analytics-greeting-icon">
              <Sun size={20} />
            </div>

            <div>
              <h3>
                {greeting}, {user.name || "User"} 👋
              </h3>

              <p>
                Track your progress and insights to accelerate your career journey.
              </p>
            </div>

          </div>

         <div className="analytics-top-actions">

  <form
    className="analytics-global-search"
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


  <div className="analytics-notification-wrap">

    <button
      type="button"
      className="analytics-top-button"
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
      <div className="analytics-notification-menu">
        <strong>Notifications</strong>
        <p>No new notifications yet.</p>
      </div>
    )}

  </div>


  <button
    type="button"
    className="analytics-top-button analytics-ai-button"
    onClick={() =>
      navigate("/ai-coach")
    }
    aria-label="AI Coach"
  >
    <Sparkles size={19} />
  </button>


  <div
    className="analytics-top-avatar"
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


        {/* HEADER */}

        <section className="analytics-heading">

          <div>
            <h1>Analytics</h1>

            <p>
              Track your progress and insights to accelerate your career journey.
            </p>
          </div>

          <div className="analytics-heading-actions">

           <div className="analytics-date-filter">
  <CalendarRange size={17} />

  <select
    value={dateFilter}
    onChange={(event) =>
      setDateFilter(event.target.value)
    }
  >
    <option value="7days">
      Last 7 Days
    </option>

    <option value="30days">
      Last 30 Days
    </option>

    <option value="month">
      This Month
    </option>

    <option value="all">
      All Time
    </option>
  </select>
</div>

            </div>

        </section>


        {/* KPI CARDS */}

        <section className="analytics-kpis">

          <article className="analytics-kpi analytics-kpi-blue">

            <div className="analytics-kpi-icon">
              <BriefcaseBusiness size={23} />
            </div>

            <div>
              <span>Applications Added</span>

              <strong>
                {filteredTotalApplications}
              </strong>
            </div>

            <small>
              <TrendingUp size={14} />
              Current total
            </small>

          </article>


          <article className="analytics-kpi analytics-kpi-green">

            <div className="analytics-kpi-icon">
              <CalendarDays size={23} />
            </div>

            <div>
              <span>Interviews Scheduled</span>

              <strong>
                {filteredScheduledCount}
              </strong>
            </div>

            <small>
              <TrendingUp size={14} />
              Scheduled interviews
            </small>

          </article>


          <article className="analytics-kpi analytics-kpi-purple">

            <div className="analytics-kpi-icon">
              <FileText size={23} />
            </div>

            <div>
              <span>Resume Score</span>

              <strong>
                {resumeScore || "—"}
                {resumeScore ? (
                  <em>/100</em>
                ) : null}
              </strong>
            </div>

            <small>
              Latest analysis
            </small>

          </article>


          <article className="analytics-kpi analytics-kpi-orange">

            <div className="analytics-kpi-icon">
              <Users size={23} />
            </div>

            <div>
              <span>Mock Interviews</span>

              <strong>
               {filteredMockInterviews.length}
              </strong>
            </div>

            <small>
              Practice sessions
            </small>

          </article>

        </section>


        {/* TOP ANALYTICS GRID */}

        <section className="analytics-top-grid">

          {/* APPLICATIONS OVERVIEW */}

          <article className="analytics-card analytics-overview">

            <div className="analytics-card-header">

              <div>
                <h3>
                  Applications Overview
                </h3>

                <div className="analytics-legend">

                  <span>
                    <i className="legend-blue" />
                    Applications Added
                  </span>

                  <span>
                    <i className="legend-green" />
                    Interviews
                  </span>

                  <span>
                    <i className="legend-purple" />
                    Offers
                  </span>

                </div>

              </div>

                         </div>


            <div className="analytics-line-chart">

              <div className="analytics-y-labels">
                <span>16</span>
                <span>12</span>
                <span>8</span>
                <span>4</span>
                <span>0</span>
              </div>

              <div className="analytics-chart-area">

                <div className="analytics-grid-line analytics-line-1" />
                <div className="analytics-grid-line analytics-line-2" />
                <div className="analytics-grid-line analytics-line-3" />
                <div className="analytics-grid-line analytics-line-4" />
                <div className="analytics-grid-line analytics-line-5" />

                <svg
                  viewBox="0 0 700 220"
                  preserveAspectRatio="none"
                  className="analytics-svg-chart"
                >

                 <polyline
  className="analytics-chart-applications"
  points={applicationPoints}
/>

                  <polyline
  className="analytics-chart-interviews"
  points={interviewPoints}
/>

                  <polyline
                    className="analytics-chart-offers"
                    points={offerPoints}
                  />

                </svg>


                <div className="analytics-x-labels">
                {chartApplicationData.map(
  (day, index) => (
    <span
      key={day.date.toISOString()}
      style={{
        display:
          chartApplicationData.length > 10 &&
          index % 5 !== 0 &&
          index !== chartApplicationData.length - 1
            ? "none"
            : "block",
      }}
    >
      {day.label}
    </span>
                    )
                 )}
                </div>

              </div>

            </div>

          </article>


          {/* FUNNEL */}

          <article className="analytics-card analytics-funnel-card">

            <div className="analytics-card-header">

              <h3>
                Application Funnel
              </h3>

              </div>

            <div className="analytics-funnel-list">

              <div className="analytics-funnel-row">

                <div className="analytics-funnel-label">
                  <BriefcaseBusiness size={17} />

                  <span>
                    Applications
                  </span>
                </div>

                <div className="analytics-funnel-shape funnel-1" />

                <div className="analytics-funnel-value">
                  <strong>
                    {filteredTotalApplications}
                  </strong>

                  <span>
                    100%
                  </span>
                </div>

              </div>


              <div className="analytics-funnel-row">

                <div className="analytics-funnel-label">
                  <Users size={17} />

                  <span>
                    In Review
                  </span>
                </div>

                <div className="analytics-funnel-shape funnel-2" />

                <div className="analytics-funnel-value">
                  <strong>
                    {filteredAppliedCount}
                  </strong>

                  <span>
                    {filteredTotalApplications > 0
  ? Math.round(
      (filteredAppliedCount /
        filteredTotalApplications) *
        100
    )
  : 0}
%
                  </span>
                </div>

              </div>


              <div className="analytics-funnel-row">

                <div className="analytics-funnel-label">
                  <CalendarDays size={17} />

                  <span>
                    Interviews
                  </span>
                </div>

                <div className="analytics-funnel-shape funnel-3" />

                <div className="analytics-funnel-value">
                  <strong>
                    {filteredInterviewCount}
                  </strong>

                  <span>
                   {filteredInterviewPercent}%
                  </span>
                </div>

              </div>


              <div className="analytics-funnel-row">

                <div className="analytics-funnel-label">
                  <Trophy size={17} />

                  <span>
                    Offers
                  </span>
                </div>

                <div className="analytics-funnel-shape funnel-4" />

                <div className="analytics-funnel-value">
                  <strong>
                    {filteredOfferCount}
                  </strong>

                  <span>
                    {filteredOfferPercent}%
                  </span>
                </div>

              </div>

            </div>

          </article>

        </section>


        {/* SECOND GRID */}

        <section className="analytics-second-grid">

          {/* TOP SOURCES */}

          <article className="analytics-card">

            <h3>
              Top Job Sources
            </h3>

            <div className="analytics-donut-layout">

              <div className="analytics-donut analytics-donut-sources">

                <div>
                  <strong>
                    {filteredTotalApplications}
                  </strong>

                  <span>
                    Total
                  </span>
                </div>

              </div>

              <div className="analytics-donut-legend">

                <p>
                  <i className="source-blue" />
                  <span>LinkedIn</span>
                  <strong>{filteredSourceCounts.LinkedIn}</strong>
                </p>

                <p>
                  <i className="source-green" />
                  <span>Naukri</span>
                  <strong>{filteredSourceCounts.Naukri}</strong>
                </p>

                <p>
                  <i className="source-orange" />
                  <span>Company Careers</span>
                  <strong>{filteredSourceCounts["Company Careers"]}</strong>
                </p>

                <p>
                  <i className="source-purple" />
                  <span>Referral</span>
                  <strong>{filteredSourceCounts.Referral}</strong>
                </p>

                <p>
                  <i className="source-gray" />
                  <span>Others</span>
                  <strong>
                       {
  filteredSourceCounts.Indeed +
  filteredSourceCounts.Other
}
                  </strong>
                </p>

              </div>

            </div>

          </article>


          {/* STATUS */}

          <article className="analytics-card">

            <h3>
              Application Status
            </h3>

            <div className="analytics-donut-layout">

              <div className="analytics-donut analytics-donut-status">

                <div>
                  <strong>
                    {filteredTotalApplications}
                  </strong>

                  <span>
                    Total
                  </span>
                </div>

              </div>


              <div className="analytics-donut-legend">

                <p>
                  <i className="source-blue" />
                  <span>Applied</span>
                  <strong>{filteredAppliedCount}</strong>
                </p>

                <p>
                  <i className="source-green" />
                  <span>Interview</span>
                  <strong>{filteredInterviewCount}</strong>
                </p>

                <p>
                  <i className="source-orange" />
                  <span>Offer</span>
                  <strong>{filteredOfferCount}</strong>
                </p>

                <p>
                    <i className="source-purple" />
                    <span>Rejected</span>
                    <strong>{filteredRejectedCount}</strong>
                </p>

              </div>

            </div>

          </article>


          {/* HEATMAP */}

          <article className="analytics-card analytics-heatmap-card">

            <div className="analytics-card-header">

              <h3>
                Activity Heatmap
              </h3>
            </div>


          <div className="analytics-heatmap">

  <div />

  {activityHeatmap.map((day) => (
    <span
      className="analytics-heatmap-day"
      key={day.date.toISOString()}
    >
      {day.label}
    </span>
  ))}


  <div className="analytics-heatmap-row">

    <strong>Applications</strong>

    {activityHeatmap.map((day) => (
      <span
        key={day.date.toISOString()}
        className={`heat-cell heat-level-${getHeatLevel(
          day.applications
        )}`}
        title={`${day.label}: ${day.applications} applications`}
      />
    ))}

  </div>


  <div className="analytics-heatmap-row">

    <strong>Interviews</strong>

    {activityHeatmap.map((day) => (
      <span
        key={day.date.toISOString()}
        className={`heat-cell heat-level-${getHeatLevel(
          day.interviews
        )}`}
        title={`${day.label}: ${day.interviews} interviews`}
      />
    ))}

  </div>


  <div className="analytics-heatmap-row">

    <strong>Mock Practice</strong>

    {activityHeatmap.map((day) => (
      <span
        key={day.date.toISOString()}
        className={`heat-cell heat-level-${getHeatLevel(
          day.mockInterviews
        )}`}
        title={`${day.label}: ${day.mockInterviews} mock interviews`}
      />
    ))}

  </div>

</div>

          </article>

        </section>


        {/* BOTTOM GRID */}

        <section className="analytics-bottom-grid">

          {/* RESUME TREND */}

          <article className="analytics-card analytics-resume-trend">

            <div className="analytics-card-header">

              <h3>
                Resume Score Trend
              </h3>

             </div>

            <div className="analytics-resume-chart">

              <div className="analytics-resume-y">
                <span>100</span>
                <span>50</span>
                <span>0</span>
              </div>

              <div className="analytics-resume-chart-area">

                <svg
                  viewBox="0 0 700 160"
                  preserveAspectRatio="none"
                >
                  {resumeTrendPoints && (
                    <polyline
                    points={resumeTrendPoints}
                    />
                  )}
                </svg>

                <div className="analytics-resume-x">
                  {resumeTrendData.length === 0 ? (
                    <span>No analysis history yet</span>
                  ) : (
                    resumeTrendData.map((item, index) => (
                        <span key={`${item.id}-${index}`}>
                            {new Date(
                                item.analyzedAt
                            ).toLocaleDateString(
                                "en-us",
                                {
                                    month: "short",
                                    day: "numeric",
                                }
                            )}
                        </span>
                    )
                )
                  )}
                </div>

              </div>

            </div>

          </article>


          {/* INSIGHT */}

          <article className="analytics-card analytics-insight">

            <div className="analytics-insight-title">
              <Lightbulb size={20} />
              <h3>
                CareerFlow Insight
              </h3>
            </div>

            <p>
              You’re building your job search data inside CareerFlow.
            </p>

            <p>
              Keep updating applications, interviews and your resume analysis to get more meaningful insights.
            </p>

            <Link
              to="/ai-coach"
              className="analytics-ai-link"
            >
              <Sparkles size={16} />
              Get AI Recommendation
            </Link>

          </article>

        </section>

      </main>

    </div>
  );
}

export default Analytics;