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
  ChevronDown,
  Bell,
  Sun,
  Search,
  Trophy,
  Users,
  ShieldCheck,
  Flame,
} from "lucide-react";

import "./Dashboard.css";

function Dashboard() {
    const navigate = useNavigate();

const [searchText, setSearchText] = useState("");
const [showNotifications, setShowNotifications] = useState(false);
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
  useEffect(() => {
  async function loadDashboardData() {
    const token = localStorage.getItem(
      "careerflow-token"
    );

    try {
      const [
        applicationsResponse,
        interviewsResponse,
      ] = await Promise.all([
        fetch(
          "http://127.0.0.1:8000/api/applications/",
          {
            headers: {
              Authorization: `Token ${token}`,
            },
          }
        ),

        fetch(
          "http://127.0.0.1:8000/api/interviews/",
          {
            headers: {
              Authorization: `Token ${token}`,
            },
          }
        ),
      ]);

      if (
        !applicationsResponse.ok ||
        !interviewsResponse.ok
      ) {
        throw new Error(
          "Failed to load dashboard data"
        );
      }

      const applicationsData =
        await applicationsResponse.json();

      const interviewsData =
        await interviewsResponse.json();

      setApplications(applicationsData);

      setInterviews(
        interviewsData.map((item) => ({
          ...item,
          scheduledAt: item.scheduled_at,
          type: item.interview_type,
        }))
      );
    } catch (error) {
      console.error(
        "Dashboard data load failed:",
        error
      );
    }
  }

  loadDashboardData();
}, []);

  const [weeklyGoal, setWeeklyGoal] = useState(() => {
    const savedGoal = Number(localStorage.getItem("careerflow-weekly-goal"));
    return Number.isInteger(savedGoal) && savedGoal > 0 ? savedGoal : 0;
  });
  const [interviews, setInterviews] = useState([]);

  const [goalInput, setGoalInput] = useState("");
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
 const [resumeAnalysis, setResumeAnalysis] = useState(null);

useEffect(() => {
  async function loadLatestResumeAnalysis() {
    const token = localStorage.getItem(
  "careerflow-token"
);
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/resume-analyses/",
        {
          header: {
            Authorization: `Token ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          "Failed to load resume analysis"
        );
      }

      const data = await response.json();

      if (!data.length) {
        setResumeAnalysis(null);
        return;
      }

      const latest = data[0];

      setResumeAnalysis({
        overallScore: latest.overall_score,
        fileName: latest.file_name,
        atsReadiness: latest.ats_readiness,
        skillsScore: latest.skills_score,
        experienceScore: latest.experience_score,
        formattingScore: latest.formatting_score,
        wordCount: latest.word_count,
        breakdown: latest.breakdown,
        detectedSkills: latest.detected_skills,
        strengths: latest.strengths,
        issues: latest.issues,
        analyzedAt: latest.analyzed_at,
      });
    } catch (error) {
      console.error(
        "Could not load resume analysis:",
        error
      );
    }
  }

  loadLatestResumeAnalysis();
}, []);


   const interviewCount = useMemo(
    () =>
      applications.filter(
        (application) => application.status === "Interview"
      ).length,
    [applications]
  );

  const offerCount = useMemo(
    () =>
      applications.filter((application) => application.status === "Offer")
        .length,
    [applications]
  );
const interviewApplication = useMemo(
  () =>
    applications.find(
      (application) => application.status === "Interview"
    ) ?? null,
  [applications]
);
  const dailyActivity = useMemo(() => {
    const today = new Date();

    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today);
      date.setHours(0, 0, 0, 0);
      date.setDate(today.getDate() - (6 - index));

      return {
        key: date.toDateString(),
        label: date.toLocaleDateString("en-US", { weekday: "short" }),
        count: 0,
      };
    });

    applications.forEach((application) => {
      if (!application.createdAt) return;

      const createdDate = new Date(application.createdAt);
      if (Number.isNaN(createdDate.getTime())) return;

      const day = days.find(
        (item) => item.key === createdDate.toDateString()
      );

      if (day) {
        day.count += 1;
      }
    });

    return days;
  }, [applications]);

  const maxDailyApplications = Math.max(
    ...dailyActivity.map((day) => day.count),
    1
  );

  const activeDays = useMemo(
    () => dailyActivity.filter((day) => day.count > 0).length,
    [dailyActivity]
  );

  const currentStreak = useMemo(() => {
    let streak = 0;

    for (let index = dailyActivity.length - 1; index >= 0; index -= 1) {
      if (dailyActivity[index].count > 0) {
        streak += 1;
      } else {
        break;
      }
    }

    return streak;
  }, [dailyActivity]);

  const weeklyApplicationCount = useMemo(() => {
    const now = new Date();
    const startOfWeek = new Date(now);
    const day = startOfWeek.getDay();
    const diff = day === 0 ? 6 : day - 1;

    startOfWeek.setDate(startOfWeek.getDate() - diff);
    startOfWeek.setHours(0, 0, 0, 0);

    return applications.filter((application) => {
      if (!application.createdAt) return false;

      const createdAt = new Date(application.createdAt);
      if (Number.isNaN(createdAt.getTime())) return false;

      return createdAt >= startOfWeek && createdAt <= now;
    }).length;
  }, [applications]);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();

    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  }, []);

  function openGoalModal() {
    setGoalInput(weeklyGoal > 0 ? String(weeklyGoal) : "");
    setIsGoalModalOpen(true);
  }

  function closeGoalModal() {
    setGoalInput("");
    setIsGoalModalOpen(false);
  }

  function handleSaveWeeklyGoal(event) {
    event.preventDefault();

    const goal = Number(goalInput);

    if (!Number.isInteger(goal) || goal < 1) {
      return;
    }

    setWeeklyGoal(goal);
    localStorage.setItem("careerflow-weekly-goal", String(goal));
    closeGoalModal();
  }
  function handleRemoveWeeklyGoal() {
  setWeeklyGoal(0);
  setGoalInput("");
  setIsGoalModalOpen(false);

  localStorage.removeItem("careerflow-weekly-goal");
}

  const goalProgress =
    weeklyGoal > 0
      ? Math.min((weeklyApplicationCount / weeklyGoal) * 100, 100)
      : 0;

function handleTopSearch(event) {
  event.preventDefault();

  const text = searchText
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
   }else if 
    (text.includes("interview")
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
    <div className="dash-shell">
      <aside className="dash-sidebar">
        <div className="dash-brand">
          <div className="dash-brand__logo">CF</div>

          <div>
            <h2>CareerFlow</h2>
            <p>Your career, our AI</p>
          </div>
        </div>

        <nav className="dash-nav">
          <Link to="/dashboard" className="dash-nav__active">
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

          <div className="dash-nav__divider" />


          <Link to="/analytics">
            <PieChart size={19} />
            <span>Analytics</span>
          </Link>

          <Link to="/settings">
            <Settings size={19} />
            <span>Settings</span>
          </Link>
        </nav>

        <div className="dash-sidebar__bottom">
          <Link
          to="/settings"
          className="dash-profile">
           <div
  className="dash-profile__avatar"
  onClick={() => navigate("/settings")}
  role="button"
  tabIndex={0}
>
  {user.name?.charAt(0).toUpperCase() || "U"}
</div>

            <div className="dash-profile__text">
              <strong>{user.name || "User"}</strong>
              <span>{user.role || "Job Seeker"}</span>
            </div>

            <ChevronDown size={18} />
          </Link>
        </div>
      </aside>

      <main className="dash-main">
        <section className="dash-topbar">
          <div className="dash-greeting">
            <span className="dash-greeting__icon">
              <Sun size={20} />
            </span>

            <div>
              <h2>
                {greeting}, {user.name || "User"} 👋
              </h2>
              <p>Stay consistent and great opportunities will follow.</p>
            </div>
          </div>

          <div className="dash-topbar__actions">
           <form
  className="dash-search"
  onSubmit={handleTopSearch}
>
  <input
    type="search"
    placeholder="Search anything..."
    value={searchText}
    onChange={(event) =>
      setSearchText(event.target.value)
    }
  />
     <Search size={19}
     className="dash-search-icon"
     onClick={handleTopSearch} />
 </form>

           <div className="dash-notification-wrap">

  <button
    type="button"
    className="dash-top-button"
    onClick={() =>
      setShowNotifications(
        (current) => !current
      )
    }
  >
    <Bell size={19} />
  </button>

  {showNotifications && (
    <div className="dash-notification-menu">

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
              className="dash-round-button dash-round-button--ai"
             onClick={() =>
                    navigate("/ai-coach")
             }
            >
              <Sparkles size={19} />
            </button>

            <div
  className="dash-user-dot"
  onClick={() => navigate("/settings")}
  role="button"
  tabIndex={0}
  onKeyDown={(event) => {
    if (event.key === "Enter" || event.key === " ") {
      navigate("/settings");
    }
  }}
>
  {user.name?.charAt(0).toUpperCase() || "U"}
</div>
          </div>
        </section>

        <section className="dash-kpis">
          <article className="dash-kpi dash-kpi--blue">
            <div className="dash-kpi__icon">
              <BriefcaseBusiness size={24} />
            </div>

            <div>
              <span>Total Applications</span>
              <strong>{applications.length}</strong>
            </div>

            <small>
              {applications.length > 0
                ? "Your current total"
                : "No applications yet"}
            </small>
          </article>

          <article className="dash-kpi dash-kpi--green">
            <div className="dash-kpi__icon">
              <Users size={24} />
            </div>

            <div>
              <span>Interviews</span>
              <strong>{interviewCount}</strong>
            </div>

            <small>
              {interviewCount > 0 ? "Interview stage" : "No interviews yet"}
            </small>
          </article>

          <article className="dash-kpi dash-kpi--purple">
            <div className="dash-kpi__icon">
              <Trophy size={24} />
            </div>

            <div>
              <span>Offers</span>
              <strong>{offerCount}</strong>
            </div>

            <small>{offerCount > 0 ? "Great progress" : "No offers yet"}</small>
          </article>

          <article className="dash-kpi dash-kpi--orange">
  <div className="dash-kpi__icon">
    <FileText size={24} />
  </div>

  <div>
    <span>Resume Score</span>

    <strong>
      {resumeAnalysis
        ? `${resumeAnalysis.overallScore}%`
        : "—"}
    </strong>
  </div>

  {resumeAnalysis ? (
    <small>
  {resumeAnalysis?.fileName
    ? resumeAnalysis.fileName
    : "Latest resume analysis"}
</small>
  ) : (
    <Link
      to="/resume-analyzer"
      className="dash-kpi__action"
    >
      Analyze Resume
    </Link>
  )}
</article>
        </section>

        <section className="dash-primary-grid">
          <article className="dash-activity-chart">
            <div className="dash-section-header">
              <div>
                <h3>Application Activity</h3>
                <p>Applications added during the last 7 days.</p>
              </div>

              <span className="dash-chart-period">Last 7 days</span>
            </div>

            <div className="dash-chart">
              <div className="dash-chart__plot">
                {dailyActivity.map((day) => {
                  const height =
                    day.count === 0
                      ? 4
                      : Math.max(
                          (day.count / maxDailyApplications) * 100,
                          12
                        );

                  return (
                    <div className="dash-chart__column" key={day.key}>
                      <div className="dash-chart__value">
                        {day.count > 0 && <span>{day.count}</span>}

                        <div
                          className={`dash-chart__bar ${
                            day.count === 0 ? "dash-chart__bar--empty" : ""
                          }`}
                          style={{ height: `${height}%` }}
                        />
                      </div>

                      <span className="dash-chart__label">{day.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {dailyActivity.every((day) => day.count === 0) && (
              <div className="dash-chart__empty">
                Add a new application to start tracking daily activity.
              </div>
            )}
          </article>

         <article className="dash-interview-card">
  <div className="dash-section-header">
    <div className="dash-title-row">
      <CalendarDays size={20} />
      <h3>Next Interview</h3>
    </div>

    <Link to="/interviews">View All</Link>
  </div>

  {interviewApplication ? (
    <div className="dash-interview-live">
      <div className="dash-interview-live__icon">
        <CalendarDays size={28} />
      </div>

      <div className="dash-interview-live__content">
        <strong>{interviewApplication.company}</strong>

        <span>{interviewApplication.role}</span>

        <p>
          This application is currently in the interview stage.
        </p>

        <Link to="/interviews">
          Manage Interview
        </Link>
      </div>
    </div>
  ) : (
    <div className="dash-interview-empty">
      <div className="dash-interview-empty__icon">
        <CalendarDays size={28} />
      </div>

      <h4>No upcoming interviews</h4>

      <p>
        Applications moved to the Interview stage will appear here.
      </p>
    </div>
  )}
</article>
        </section>

        <section className="dash-secondary-grid">
          <article className="dash-goal-card">
            <div className="dash-section-header">
              <div className="dash-title-row">
                <Target size={19} />
                <h3>Weekly Goal</h3>
              </div>

             <button
  type="button"
  className="dash-goal-button"
  onClick={() => {
    setGoalInput(weeklyGoal > 0 ? String(weeklyGoal) : "");
    setIsGoalModalOpen(true);
  }}
>
  <Target size={14} />

  {weeklyGoal > 0 ? "Edit Goal" : "Set Goal"}
</button>
            </div>

            {weeklyGoal > 0 ? (
              <div className="dash-goal-content">
               <div
  className="dash-goal-ring"
  style={{
    background: `
      radial-gradient(circle, #ffffff 63%, transparent 65%),
      conic-gradient(
        #3479f0 0% ${goalProgress}%,
        #e7edf6 ${goalProgress}% 100%
      )
    `,
  }}
>
  <strong>{weeklyApplicationCount}</strong>
  <span>/ {weeklyGoal}</span>
  <small>Applications</small>
</div>

                <div className="dash-goal-info">
                  <strong>Apply to {weeklyGoal} jobs this week</strong>

                  <span>
                    {Math.max(weeklyGoal - weeklyApplicationCount, 0)} left this
                    week
                  </span>

                  <div className="dash-progress">
                    <span style={{ width: `${goalProgress}%` }} />
                  </div>
                  <small className="dash-goal-percentage">
  {Math.round(goalProgress)}% complete
</small>
                </div>
              </div>
            ) : (
              <div className="dash-simple-empty">
                <div className="dash-simple-empty__icon dash-simple-empty__icon--blue">
                  <Target size={26} />
                </div>

                <h4>No weekly goal yet</h4>
                <p>
                  Set a target for how many applications you want to submit this
                  week.
                </p>
              </div>
            )}
          </article>

          <article className="dash-profile-strength">
            <div className="dash-section-header">
              <div className="dash-title-row">
                <ShieldCheck size={19} />
                <h3>Profile Strength</h3>
              </div>

              <Link to="/settings">Complete Profile</Link>
            </div>

            <div className="dash-simple-empty">
              <div className="dash-simple-empty__icon dash-simple-empty__icon--green">
                <ShieldCheck size={26} />
              </div>

              <h4>Profile score unavailable</h4>
              <p>
                Complete your profile before CareerFlow calculates your profile
                strength.
              </p>
            </div>
          </article>

          <article className="dash-ai-card">
            <div className="dash-section-header">
              <div className="dash-title-row">
                <Sparkles size={19} />
                <h3>AI Career Coach</h3>
              </div>

              <span className="dash-new-tip">AI</span>
            </div>

            <div className="dash-ai-card__content">
              <div>
                <p>
                  Ask CareerFlow for help with applications, resumes, interviews,
                  or your job search strategy.
                </p>

                <Link to="/ai-coach" className="dash-ai-link">
                  Ask AI Coach
                  <Sparkles size={16} />
                </Link>
              </div>

              <div className="dash-ai-bot">
                <span />
                <span />
              </div>
            </div>
          </article>
        </section>

        <section className="dash-bottom-grid dash-bottom-grid--single">
         <article className="dash-streak-card">
  <div className="dash-section-header">
    <div className="dash-title-row">
      <Flame size={20} />
      <h3>Activity Streak</h3>
    </div>
  </div>

  <div className="dash-streak-content">
    <div className="dash-week">
      {dailyActivity.map((day) => (
        <div className="dash-day" key={day.key}>
          <div
            className={`dash-day__circle ${
              day.count > 0 ? "dash-day__circle--done" : ""
            }`}
          >
            {day.count > 0 ? "✓" : ""}
          </div>

          <span>{day.label}</span>
        </div>
      ))}
    </div>

    <div className="dash-streak-count">
      <Flame size={27} />

      <strong>{currentStreak}</strong>

      <span>
        {currentStreak === 1 ? "Day Streak" : "Day Streak"}
      </span>
    </div>
  </div>

  <div className="dash-streak-summary">
    Active on {activeDays} of the last 7 days
  </div>
</article>
        </section>
      </main>

     {isGoalModalOpen && (
  <div
    className="dash-modal"
    onMouseDown={() => setIsGoalModalOpen(false)}
  >
    <div
      className="dash-goal-modal"
      onMouseDown={(event) => event.stopPropagation()}
    >
      <div className="dash-goal-modal__icon">
        <Target size={24} />
      </div>

      <div className="dash-goal-modal__header">
        <div>
          <span>WEEKLY GOAL</span>
          <h2>Set your application target</h2>
          <p>
            Choose how many jobs you want to apply to this week.
          </p>
        </div>

        <button
          type="button"
          className="dash-goal-modal__close"
          onClick={() => setIsGoalModalOpen(false)}
        >
          ×
        </button>
      </div>

      <form onSubmit={handleSaveWeeklyGoal}>
        <div className="dash-goal-selector">
          <button
            type="button"
            onClick={() =>
              setGoalInput((current) =>
                String(Math.max(Number(current || 1) - 1, 1))
              )
            }
          >
            −
          </button>

          <div className="dash-goal-selector__value">
            <strong>{goalInput || 1}</strong>
            <span>applications</span>
          </div>

          <button
            type="button"
            onClick={() =>
              setGoalInput((current) =>
                String(Number(current || 0) + 1)
              )
            }
          >
            +
          </button>
        </div>

        <div className="dash-goal-preview">
          <div>
            <span>This week</span>
            <strong>{weeklyApplicationCount}</strong>
          </div>

          <div className="dash-goal-preview__line" />

          <div>
            <span>Target</span>
            <strong>{goalInput || 1}</strong>
          </div>
        </div>

        <div className="dash-goal-modal__actions">
          {weeklyGoal > 0 && (
            <button
              type="button"
              className="dash-goal-modal__remove"
              onClick={handleRemoveWeeklyGoal}
            >
              Remove Goal
            </button>
          )}

          <div className="dash-goal-modal__right">
            <button
              type="button"
              className="dash-goal-modal__cancel"
              onClick={() => setIsGoalModalOpen(false)}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="dash-goal-modal__save"
            >
              Save Goal
            </button>
          </div>
        </div>
      </form>
    </div>
  </div>
)}
    </div>
  );
}

export default Dashboard;