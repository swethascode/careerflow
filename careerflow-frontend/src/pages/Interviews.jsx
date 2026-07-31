import { API_BASE_URL } from "../api";
import {
  useEffect,
  useMemo,
  useState,
} from "react";
import { Link, useNavigate,} from "react-router-dom";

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
  CheckCircle2,
  Clock3,
  Crosshair,
  Filter,
  Plus,
  Video,
  Pencil,
  MoreVertical,
  ArrowRight,
  MessagesSquare,
} from "lucide-react";

import "./Interviews.css";


function Interviews() {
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

const [editingId, setEditingId] = useState(null);
const [openMenuId, setOpenMenuId] = useState(null);

const [selectedInterview, setSelectedInterview] = useState(null);
const [isPrepOpen, setIsPrepOpen] = useState(false);
const [interviews, setInterviews] = useState([]);
const[isModalOpen, setIsModalOpen]= useState(false);
const [isMockOpen, setIsMockOpen] = useState(false);
const [mockQuestionIndex, setMockQuestionIndex] = useState(0);
const [mockAnswers, setMockAnswers] = useState([]);
const [currentAnswer, setCurrentAnswer] = useState("");
const [mockHistory, setMockHistory] = useState(() => {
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
const[formData,setFormData]= useState({
    company:"",
    role:"",
    type:"Technical Interview",
    date: "",
    time: "",
    platform: "",

});

  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");

  const greeting = useMemo(() => {
    const hour = new Date().getHours();

    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";

    return "Good evening";
  }, []);

useEffect(() => {
  async function loadInterviews() {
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
        throw new Error("Failed to load interviews");
      }

      const data = await response.json();

      const formattedInterviews = data.map(
        (interview) => {
          const dateObject = interview.scheduled_at
            ? new Date(interview.scheduled_at)
            : null;

          let typeClass = "technical";

          if (
            interview.interview_type ===
            "Behavioral Interview"
          ) {
            typeClass = "behavioral";
          }

          if (
            interview.interview_type ===
            "HR Interview"
          ) {
            typeClass = "hr";
          }

          return {
            ...interview,

            type: interview.interview_type,

            typeClass,

            logo: interview.company
              .charAt(0)
              .toUpperCase(),

            logoClass: "default",

            date: dateObject
              ? dateObject.toLocaleDateString(
                  "en-US",
                  {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  }
                )
              : "",

            time: dateObject
              ? dateObject.toLocaleTimeString(
                  "en-US",
                  {
                    hour: "numeric",
                    minute: "2-digit",
                  }
                )
              : "",

            scheduledAt:
              interview.scheduled_at,
          };
        }
      );

      setInterviews(formattedInterviews);
    } catch (error) {
      console.error(
        "Could not load interviews:",
        error
      );
    }
  }

  loadInterviews();
}, []);

useEffect(() => {
  localStorage.setItem(
    "careerflow-mock-interviews",
    JSON.stringify(mockHistory)
  );
}, [mockHistory]);

  const filteredInterviews = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return interviews.filter((interview) => {
      const matchesSearch =
        interview.company.toLowerCase().includes(search) ||
        interview.role.toLowerCase().includes(search);

      const matchesType =
        typeFilter === "All" ||
        interview.type === typeFilter;

      return matchesSearch && matchesType;
    });
  }, [interviews, searchTerm, typeFilter]);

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
    type: "Technical Interview",
    date: "",
    time: "",
    platform: "",
  });
  setEditingId(null);
}

async function handleAddInterview(event) {
  event.preventDefault();
  const token = localStorage.getItem(
  "careerflow-token"
);

  if (
    !formData.company.trim() ||
    !formData.role.trim() ||
    !formData.date ||
    !formData.time
  ) {
    console.log("Missing form fields:", formData);
    return;
  }

  const scheduledAt = new Date(
    `${formData.date}T${formData.time}`
  ).toISOString();

  const existingInterview =
  editingId !== null
    ? interviews.find(
        (interview) =>
          interview.id === editingId
      )
    : null;

  const payload = {
  company: formData.company.trim(),
  role: formData.role.trim(),
  interview_type: formData.type,
  scheduled_at: scheduledAt,
  platform:
    formData.platform.trim() ||
    "Not specified",
};

if (existingInterview?.application) {
  payload.application =
    existingInterview.application;
}
  console.log("Sending interview:", payload);

  try {
    const url =
      editingId !== null
        ? `${API_BASE_URL}/api/interviews/${editingId}/`
        : `${API_BASE_URL}/api/interviews/`;

    const response = await fetch(url, {
      method:
        editingId !== null
          ? "PUT"
          : "POST",

      headers: {
        "Content-Type": "application/json",
        Authorization: `Token ${token}`,
      },

      body: JSON.stringify(payload),
    });

    const data = await response.json();

    console.log(
      "Interview API response:",
      response.status,
      data
    );

    if (!response.ok) {
      console.error(
        "Interview API error:",
        data
      );

      return;
    }

    const dateObject = data.scheduled_at
      ? new Date(data.scheduled_at)
      : null;

    let typeClass = "technical";

    if (
      data.interview_type ===
      "Behavioral Interview"
    ) {
      typeClass = "behavioral";
    }

    if (
      data.interview_type ===
      "HR Interview"
    ) {
      typeClass = "hr";
    }

    const formattedInterview = {
      ...data,

      type: data.interview_type,
      typeClass,

      logo:
        data.company
          ?.charAt(0)
          .toUpperCase() || "C",

      logoClass: "default",

      date: dateObject
        ? dateObject.toLocaleDateString(
            "en-US",
            {
              month: "short",
              day: "numeric",
              year: "numeric",
            }
          )
        : "Not scheduled",

      time: dateObject
        ? dateObject.toLocaleTimeString(
            "en-US",
            {
              hour: "numeric",
              minute: "2-digit",
            }
          )
        : "Not scheduled",

      scheduledAt: data.scheduled_at,
    };

    if (editingId !== null) {
      setInterviews((current) =>
        current.map((interview) =>
          interview.id === editingId
            ? formattedInterview
            : interview
        )
      );
    } else {
      setInterviews((current) => [
        ...current,
        formattedInterview,
      ]);
    }

    resetForm();
    setIsModalOpen(false);
  } catch (error) {
    console.error(
      "Interview request failed:",
      error
    );
  }
}

const now = new Date();

const upcomingInterviews = interviews.filter((interview) => {
  if (!interview.scheduledAt) return true;

  const interviewDate = new Date(interview.scheduledAt);

  return interviewDate >= now;
});

const completedInterviews = interviews.filter((interview) => {
  if (!interview.scheduledAt) return false;

  const interviewDate = new Date(interview.scheduledAt);

  return interviewDate < now;
});

const thisWeekInterviews = interviews.filter((interview) => {
  if (!interview.scheduledAt) return false;

  const interviewDate = new Date(interview.scheduledAt);

  const startOfWeek = new Date(now);
  const day = startOfWeek.getDay();

  const diff =
    day === 0
      ? 6
      : day - 1;

  startOfWeek.setDate(
    startOfWeek.getDate() - diff
  );

  startOfWeek.setHours(0, 0, 0, 0);

  const endOfWeek = new Date(startOfWeek);

  endOfWeek.setDate(
    startOfWeek.getDate() + 7
  );

  return (
    interviewDate >= startOfWeek &&
    interviewDate < endOfWeek
  );
});

async function handleDeleteInterview(id) {
  const token = localStorage.getItem(
    "careerflow-token"
  );
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/interviews/${id}/`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Token ${token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(
        "Failed to delete interview"
      );
    }

    setInterviews((current) =>
      current.filter(
        (interview) =>
          interview.id !== id
      )
    );

    if (
      selectedInterview?.id === id
    ) {
      setSelectedInterview(null);
      setIsPrepOpen(false);
    }
  } catch (error) {
    console.error(
      "Interview delete failed:",
      error
    );
  }
}

const nextInterview = [...upcomingInterviews]
  .filter((interview) => interview.scheduledAt)
  .sort(
    (a, b) =>
      new Date(a.scheduledAt) -
      new Date(b.scheduledAt)
  )[0];
function handleEditInterview(interview) {
  setEditingId(interview.id);

  let dateValue = "";
  let timeValue = "";

  if (interview.scheduledAt) {
    const scheduledDate = new Date(interview.scheduledAt);

    if (!Number.isNaN(scheduledDate.getTime())) {
      dateValue = scheduledDate.toISOString().split("T")[0];
      timeValue = scheduledDate
        .toTimeString()
        .slice(0, 5);
    }
  }

  setFormData({
    company: interview.company,
    role: interview.role,
    type: interview.type,
    date: dateValue,
    time: timeValue,
    platform:
      interview.platform === "Not specified"
        ? ""
        : interview.platform,
  });

  setIsModalOpen(true);
}

function getInterviewPreparation(interview) {
  if (!interview) {
    return {
      focusAreas: [],
      questions: [],
    };
  }

  const role = interview.role.toLowerCase();
  const type = interview.type.toLowerCase();

  let focusAreas = [];
  let questions = [];

  // FRONTEND
  if (
    role.includes("frontend") ||
    role.includes("front end") ||
    role.includes("react")
  ) {
    focusAreas = [
      "JavaScript fundamentals",
      "React components and hooks",
      "HTML & CSS",
      "REST APIs",
      "Frontend performance",
    ];

    questions = [
      "What is the difference between props and state in React?",
      "Explain useState and useEffect.",
      "What is event bubbling in JavaScript?",
      "How would you improve the performance of a React application?",
      "How do you consume a REST API in React?",
    ];
  }

  // FULL STACK
  else if (
    role.includes("full stack") ||
    role.includes("fullstack")
  ) {
    focusAreas = [
      "Frontend fundamentals",
      "Backend development",
      "REST APIs",
      "Database design",
      "Authentication",
    ];

    questions = [
      "How does data flow from the frontend to the backend?",
      "What makes an API RESTful?",
      "How would you design authentication for a web application?",
      "Explain SQL joins.",
      "How would you structure a full-stack application?",
    ];
  }

  // BACKEND
  else if (
    role.includes("backend") ||
    role.includes("back end")
  ) {
    focusAreas = [
      "Server-side programming",
      "REST APIs",
      "Databases",
      "Authentication",
      "Performance and security",
    ];

    questions = [
      "How would you design a REST API?",
      "What is the difference between authentication and authorization?",
      "How do database indexes improve performance?",
      "How would you handle errors in a backend service?",
      "How would you secure an API?",
    ];
  }

  // SOFTWARE / GENERAL DEVELOPER
  else {
    focusAreas = [
      "Programming fundamentals",
      "Object-oriented programming",
      "Data structures",
      "Problem solving",
      "Software development lifecycle",
    ];

    questions = [
      "Explain object-oriented programming.",
      "What is the difference between an array and a linked list?",
      "How do you approach debugging a problem?",
      "Explain a project you have built.",
      "How do you write maintainable code?",
    ];
  }

  // INTERVIEW TYPE
  if (type.includes("behavioral")) {
    focusAreas = [
      "Self introduction",
      "STAR method",
      "Communication",
      "Teamwork",
      "Problem solving",
    ];

    questions = [
      "Tell me about yourself.",
      "Tell me about a challenging project you worked on.",
      "Describe a disagreement you had with a teammate.",
      "Tell me about a time you made a mistake.",
      "Why are you interested in this role?",
    ];
  }

  if (type.includes("hr")) {
    focusAreas = [
      "Self introduction",
      "Career goals",
      "Company research",
      "Strengths and weaknesses",
      "Role expectations",
    ];

    questions = [
      "Tell me about yourself.",
      "Why do you want to join this company?",
      "What are your strengths?",
      "What is one area you are improving?",
      "Where do you see yourself in three years?",
    ];
  }

  return {
    focusAreas,
    questions,
  };
}

const preparation = getInterviewPreparation(selectedInterview);

function startMockInterview() {
  setMockQuestionIndex(0);
  setMockAnswers([]);
  setCurrentAnswer("");

  setIsPrepOpen(false);
  setIsMockOpen(true);
}

function handleNextMockQuestion() {
  const trimmedAnswer = currentAnswer.trim();

  if (!trimmedAnswer) return;

  const updatedAnswers = [
    ...mockAnswers,
    {
      question: preparation.questions[mockQuestionIndex],
      answer: trimmedAnswer,
    },
  ];

  setMockAnswers(updatedAnswers);
  setCurrentAnswer("");

  if (
    mockQuestionIndex <
    preparation.questions.length - 1
  ) {
    setMockQuestionIndex(
      (current) => current + 1
    );
  }
}

function closeMockInterview() {
  setIsMockOpen(false);
  setMockQuestionIndex(0);
  setMockAnswers([]);
  setCurrentAnswer("");
}

function finishMockInterview() {
  const completedMock = {
    id: Date.now(),

    interviewId:
      selectedInterview?.id ?? null,

    company:
      selectedInterview?.company ||
      "Unknown Company",

    role:
      selectedInterview?.role ||
      "Unknown Role",

    type:
      selectedInterview?.type ||
      "Interview",

    questionsAnswered:
      mockAnswers.length,

    completedAt:
      new Date().toISOString(),
  };

  setMockHistory((current) => [
    completedMock,
    ...current,
  ]);

  closeMockInterview();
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
    <div className="interviews-page">

      {/* SIDEBAR */}

      <aside className="interviews-sidebar">
        <div className="interviews-brand">
          <div className="interviews-brand-logo">
            CF
          </div>

          <div>
            <h2>CareerFlow</h2>
            <p>Your career, our AI</p>
          </div>
        </div>

        <nav className="interviews-nav">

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

          <Link
            to="/interviews"
            className="interviews-nav-active"
          >
            <CalendarDays size={19} />
            <span>Interviews</span>
          </Link>

          <div className="interviews-nav-divider" />

            <Link to="/analytics">
            <PieChart size={19} />
            <span>Analytics</span>
          </Link>

          <Link to="/settings">
            <Settings size={19} />
            <span>Settings</span>
          </Link>

        </nav>

        <div className="interviews-sidebar-bottom">

          <Link
          to="/settings"
          className="interviews-profile">

            <div className="interviews-profile-avatar">
              {user.name?.charAt(0).toUpperCase() || "U"}
            </div>

            <div className="interviews-profile-text">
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

      <main className="interviews-main">

        {/* TOPBAR */}

        <section className="interviews-topbar">

          <div className="interviews-greeting">

            <div className="interviews-greeting-icon">
              <Sun size={20} />
            </div>

            <div>
              <h3>
                {greeting}, {user.name || "User"} 👋
              </h3>

              <p>
                Stay prepared and turn interviews into offers.
              </p>
            </div>

          </div>

         <div className="interviews-top-actions">

  <form
    className="interviews-global-search"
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


  <div className="interviews-notification-wrap">

    <button
      type="button"
      className="interviews-top-button"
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
      <div className="interviews-notification-menu">
        <strong>Notifications</strong>
        <p>No new notifications yet.</p>
      </div>
    )}

  </div>


  <button
    type="button"
    className="interviews-top-button interviews-top-ai"
    onClick={() =>
      navigate("/ai-coach")
    }
    aria-label="AI Coach"
  >
    <Sparkles size={19} />
  </button>


  <div
    className="interviews-top-avatar"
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


        {/* HEADING */}

        <section className="interviews-heading">

          <h1>Interviews</h1>

          <p>
            Prepare, schedule and track your upcoming interviews.
          </p>

        </section>


        {/* MAIN GRID */}

        <section className="interviews-layout">

          <div className="interviews-left">

            {/* KPI CARDS */}

            <section className="interviews-stats">

              <article className="interview-stat interview-stat-blue">

                <div className="interview-stat-icon">
                  <CalendarDays size={25} />
                </div>

                <div>
                  <span>Upcoming Interviews</span>
                 <strong>
  {upcomingInterviews.length}
</strong>
                </div>

                <small>
  {nextInterview
    ? `Next: ${nextInterview.date}, ${nextInterview.time}`
    : "No upcoming interviews"}
</small>

              </article>


              <article className="interview-stat interview-stat-green">

                <div className="interview-stat-icon">
                  <CheckCircle2 size={25} />
                </div>

                <div>
                  <span>Completed</span>
                 <strong>
  {completedInterviews.length}
</strong>
                </div>

                <small>
                  This month
                </small>

              </article>


              <article className="interview-stat interview-stat-purple">

                <div className="interview-stat-icon">
                  <Clock3 size={25} />
                </div>

                <div>
                  <span>This Week</span>
                 <strong>
  {thisWeekInterviews.length}
</strong>
                </div>

                <small>
                  Interviews scheduled
                </small>

              </article>


              <article className="interview-stat interview-stat-orange">

                <div className="interview-stat-icon">
                  <Crosshair size={25} />
                </div>

                <div>
                  <span>Preparation</span>
                  <strong>-</strong>
                </div>

                <small>
  Complete AI practice to get a score
</small>

              </article>

            </section>


            {/* INTERVIEW CARD AREA */}

            <section className="interviews-card">

              {/* TOOLBAR */}

              <div className="interviews-toolbar">

                <div className="interviews-search">

                  <Search size={19} />

                  <input
                    type="search"
                    placeholder="Search interviews..."
                    value={searchTerm}
                    onChange={(event) =>
                      setSearchTerm(event.target.value)
                    }
                  />

                </div>


                <div className="interviews-filter">

                  <Filter size={18} />

                  <select
                    value={typeFilter}
                    onChange={(event) =>
                      setTypeFilter(event.target.value)
                    }
                  >

                    <option value="All">
                      All Types
                    </option>

                    <option value="Technical Interview">
                      Technical
                    </option>

                    <option value="Behavioral Interview">
                      Behavioral
                    </option>

                    <option value="HR Interview">
                      HR
                    </option>

                  </select>

                </div>


                <button
  type="button"
  className="interviews-add-button"
  onClick={() => setIsModalOpen(true)}
>
  <Plus size={18} />
  Add Interview
</button>

              </div>


              <div className="interviews-card-content">

                <h2>
                  Upcoming Interviews
                </h2>


                <div className="interviews-list">

                  {filteredInterviews.map((interview) => (

                    <article
                      className="interview-item"
                      key={interview.id}
                    >

                      <div className="interview-company">

                        <div
                          className={`interview-logo interview-logo-${interview.logoClass}`}
                        >
                          {interview.logo}
                        </div>

                        <div>

                          <h3>
                            {interview.company}
                          </h3>

                          <p>
                            {interview.role}
                          </p>

                          <span
                            className={`interview-type interview-type-${interview.typeClass}`}
                          >
                            {interview.type}
                          </span>

                        </div>

                      </div>


                      <div className="interview-details">

                        <div>
                          <CalendarDays size={17} />
                          <span>{interview.date}</span>
                        </div>

                        <div>
                          <Clock3 size={17} />
                          <span>{interview.time}</span>
                        </div>

                        <div>
                          <Video size={17} />
                          <span>{interview.platform}</span>
                        </div>

                      </div>


                      <div className="interview-actions">

                       <button
  type="button"
  className="interview-ai-button"
  onClick={() => {
    setSelectedInterview(interview);
    setIsPrepOpen(true);
  }}
>
  <Sparkles size={17} />
  Prepare with AI
</button>

                        <button
  type="button"
  className="interview-edit-button"
  onClick={() =>
    handleEditInterview(interview)
  }
>
  <Pencil size={16} />
  Edit
</button>

                      </div>


                     <div className="interview-more-wrapper">

  <button
    type="button"
    className="interview-more-button"
    onClick={() =>
      setOpenMenuId(
        openMenuId === interview.id
          ? null
          : interview.id
      )
    }
  >
    <MoreVertical size={19} />
  </button>

  {openMenuId === interview.id && (
    <div className="interview-more-menu">

      <button
        type="button"
        onClick={() => {
          handleEditInterview(interview);
          setOpenMenuId(null);
        }}
      >
        <Pencil size={15} />
        Edit
      </button>

      <button
        type="button"
        onClick={() => {
          // We will add completed status next
          setOpenMenuId(null);
        }}
      >
        <CheckCircle2 size={15} />
        Mark Completed
      </button>

      <button
        type="button"
        className="interview-menu-delete"
        onClick={() => {
          handleDeleteInterview(interview.id);
          setOpenMenuId(null);
        }}
      >
        Delete
      </button>

    </div>
  )}

</div>

                    </article>

                  ))}

                </div>


                <button
                  type="button"
                  className="view-all-interviews"
                >
                  View All Interviews

                  <ArrowRight size={18} />
                </button>

              </div>

            </section>

          </div>


          {/* AI COACH */}

          <aside className="interview-coach">

            <div className="interview-coach-title">

              <Sparkles size={22} />

              <h2>
                AI Interview Coach
              </h2>

            </div>

            <p className="interview-coach-subtitle">
              Your personal interview assistant
            </p>


            <div className="interview-coach-visual">

              <div className="coach-circle">

                <div className="coach-antenna">
                  <span />
                </div>

                <div className="coach-head">

                  <div className="coach-face">
                    <span />
                    <span />
                  </div>

                </div>

                <div className="coach-body" />

              </div>

            </div>


            <section className="coach-section">

              <h3>
                Preparation tips
              </h3>

              <p>
                Get AI-powered tips based on the job role and company.
              </p>

              <button type="button">

                <span>View Tips</span>

                <ArrowRight size={18} />

              </button>

            </section>


            <div className="coach-divider" />


            <section className="coach-section">

              <h3>
                Practice Interview
              </h3>

              <p>
                Simulate real interview questions and improve your answers.
              </p>

              <button type="button">

                <span>Start Practice</span>

                <ArrowRight size={18} />

              </button>

            </section>


            <blockquote className="coach-quote">

              <span>“</span>

              <p>
                Well prepared is half the victory.
              </p>

              <small>
                – Miguel de Cervantes
              </small>

            </blockquote>

          </aside>

        </section>

      </main>
{isModalOpen && (
  <div
    className="interview-modal"
    onMouseDown={() => {
      setIsModalOpen(false);
      resetForm();
    }}
  >
    <section
      className="interview-modal-card"
      onMouseDown={(event) =>
        event.stopPropagation()
      }
    >
      <div className="interview-modal-header">

        <div>
        <span>
  {editingId !== null
    ? "EDIT INTERVIEW"
    : "NEW INTERVIEW"}
</span>

<h2>
  {editingId !== null
    ? "Edit interview"
    : "Schedule an interview"}
</h2>

          <p>
            Add the interview details and keep your
            hiring process organized.
          </p>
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


      <form onSubmit={handleAddInterview}>

        <label>
          Company

          <input
            type="text"
            name="company"
            value={formData.company}
            onChange={handleFormChange}
            placeholder="Example: Google"
            required
          />
        </label>


        <label>
          Job Role

          <input
            type="text"
            name="role"
            value={formData.role}
            onChange={handleFormChange}
            placeholder="Example: Frontend Developer"
            required
          />
        </label>


        <label>
          Interview Type

          <select
            name="type"
            value={formData.type}
            onChange={handleFormChange}
          >
            <option>
              Technical Interview
            </option>

            <option>
              Behavioral Interview
            </option>

            <option>
              HR Interview
            </option>
          </select>
        </label>


        <div className="interview-modal-row">

          <label>
            Date

            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleFormChange}
              required
            />
          </label>


          <label>
            Time

            <input
              type="time"
              name="time"
              value={formData.time}
              onChange={handleFormChange}
              required
            />
          </label>

        </div>


        <label>
          Platform / Location

          <input
            type="text"
            name="platform"
            value={formData.platform}
            onChange={handleFormChange}
            placeholder="Google Meet, Teams, Office..."
          />
        </label>


        <div className="interview-modal-actions">

          <button
            type="button"
            className="interview-modal-cancel"
            onClick={() => {
              setIsModalOpen(false);
              resetForm();
            }}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="interview-modal-save"
          >
           {editingId !== null
  ? "Save Changes"
  : "Schedule Interview"}
          </button>

        </div>

      </form>

    </section>
  </div>
)}
{isPrepOpen && selectedInterview && (
  <div
    className="prep-modal"
    onMouseDown={() => {
      setIsPrepOpen(false);
      setSelectedInterview(null);
    }}
  >
    <section
      className="prep-modal-card"
      onMouseDown={(event) =>
        event.stopPropagation()
      }
    >

      {/* HEADER */}

      <div className="prep-header">

        <div className="prep-header-icon">
          <Sparkles size={22} />
        </div>

        <div className="prep-header-text">
          <span>CAREERFLOW PREP</span>

          <h2>
            Interview Preparation
          </h2>

          <p>
            Personalized preparation based on your
            role and interview type.
          </p>
        </div>

        <button
          type="button"
          className="prep-close"
          onClick={() => {
            setIsPrepOpen(false);
            setSelectedInterview(null);
          }}
        >
          ×
        </button>

      </div>


      {/* INTERVIEW INFO */}

      <div className="prep-interview-info">

        <div className="prep-company-logo">
          {selectedInterview.logo ||
            selectedInterview.company
              .charAt(0)
              .toUpperCase()}
        </div>

        <div>
          <h3>
            {selectedInterview.company}
          </h3>

          <p>
            {selectedInterview.role}
          </p>

          <span>
            {selectedInterview.type}
          </span>
        </div>

      </div>


      {/* FOCUS AREAS */}

      <section className="prep-section">

        <div className="prep-section-heading">
          <Target size={18} />

          <div>
            <h3>Focus Areas</h3>
            <p>
              Topics worth reviewing before your interview.
            </p>
          </div>
        </div>

        <div className="prep-focus-grid">

          {preparation.focusAreas.map(
            (area, index) => (
              <div
                className="prep-focus-item"
                key={`${area}-${index}`}
              >
                <CheckCircle2 size={17} />

                <span>{area}</span>
              </div>
            )
          )}

        </div>

      </section>


      {/* QUESTIONS */}

      <section className="prep-section">

        <div className="prep-section-heading">
          <MessagesSquare size={18} />

          <div>
            <h3>Likely Questions</h3>

            <p>
              Practice these before your interview.
            </p>
          </div>
        </div>


        <div className="prep-questions">

          {preparation.questions.map(
            (question, index) => (
              <div
                className="prep-question"
                key={`${question}-${index}`}
              >

                <span className="prep-question-number">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <p>
                  {question}
                </p>

              </div>
            )
          )}

        </div>

      </section>


      {/* ACTION */}

      <div className="prep-footer">

        <div>
          <Sparkles size={17} />

          <span>
            Practice each question before the interview.
          </span>
        </div>

        <button
  type="button"
  className="prep-practice-button"
  onClick={startMockInterview}
>
  Start Mock Interview
  <span>→</span>
</button>

      </div>

    </section>
  </div>
)}
{isMockOpen && selectedInterview && (
  <div
    className="mock-modal"
    onMouseDown={closeMockInterview}
  >
    <section
      className="mock-card"
      onMouseDown={(event) =>
        event.stopPropagation()
      }
    >
      {mockAnswers.length ===
      preparation.questions.length ? (
        <div className="mock-complete">

          <div className="mock-complete-icon">
            <CheckCircle2 size={32} />
          </div>

          <span>MOCK INTERVIEW COMPLETE</span>

          <h2>
            Nice work 🎉
          </h2>

          <p>
            You answered all{" "}
            {preparation.questions.length} questions
            for the {selectedInterview.role} interview.
          </p>

          <div className="mock-complete-stats">

            <div>
              <strong>
                {mockAnswers.length}
              </strong>

              <span>
                Questions Answered
              </span>
            </div>

            <div>
              <strong>
                100%
              </strong>

              <span>
                Practice Completed
              </span>
            </div>

          </div>

         <button
  type="button"
  className="mock-finish-button"
  onClick={finishMockInterview}
>
  Finish Practice
</button>

        </div>
      ) : (
        <>
          <div className="mock-header">

            <div>
              <span>MOCK INTERVIEW</span>

              <h2>
                {selectedInterview.role}
              </h2>

              <p>
                {selectedInterview.company}
                {" • "}
                {selectedInterview.type}
              </p>
            </div>

            <button
              type="button"
              className="mock-close"
              onClick={closeMockInterview}
            >
              ×
            </button>

          </div>


          <div className="mock-progress">

            <div className="mock-progress-top">

              <span>
                Question{" "}
                {mockQuestionIndex + 1}
                {" of "}
                {preparation.questions.length}
              </span>

              <strong>
                {Math.round(
                  ((mockQuestionIndex + 1) /
                    preparation.questions.length) *
                    100
                )}
                %
              </strong>

            </div>

            <div className="mock-progress-bar">
              <span
                style={{
                  width: `${
                    ((mockQuestionIndex + 1) /
                      preparation.questions.length) *
                    100
                  }%`,
                }}
              />
            </div>

          </div>


          <div className="mock-question">

            <span className="mock-question-label">
              INTERVIEWER
            </span>

            <h3>
              {
                preparation.questions[
                  mockQuestionIndex
                ]
              }
            </h3>

          </div>


          <div className="mock-answer">

            <label htmlFor="mock-answer-input">
              Your answer
            </label>

            <textarea
              id="mock-answer-input"
              value={currentAnswer}
              onChange={(event) =>
                setCurrentAnswer(
                  event.target.value
                )
              }
              placeholder="Type your answer as if you were speaking to the interviewer..."
              rows={7}
            />

            <div className="mock-answer-bottom">

              <span>
                Take your time and structure your answer clearly.
              </span>

              <button
                type="button"
                onClick={handleNextMockQuestion}
                disabled={!currentAnswer.trim()}
              >
                {mockQuestionIndex ===
                preparation.questions.length - 1
                  ? "Complete Interview"
                  : "Next Question"}

                <ArrowRight size={17} />
              </button>

            </div>

          </div>
        </>
      )}
    </section>
  </div>
)}

    </div>
    
  );
}

export default Interviews;