import {
  useEffect,
  useMemo,
  useState,
} from "react";
import { Link,
    useNavigate,
 } from "react-router-dom";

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
  Users,
  BookOpen,
  Heart,
  Zap,
  Clock3,
  MessageSquare,
  BarChart3,
  ArrowRight,
  Paperclip,
  Send,
  Lightbulb,
} from "lucide-react";

import "./AICoach.css";
import { API_BASE_URL } from "../api";

const careerTips = [
  "Tailor your resume for each application and mirror the important keywords from the job description.",

  "Apply to roles where you match most of the core requirements instead of waiting to match everything.",

  "Keep project descriptions outcome-focused: problem, solution, technologies, and result.",

  "Before an interview, prepare a 60–90 second introduction about your background, skills, and goals.",

  "Track your applications consistently so you know when to follow up and what stage each role is in.",

  "Build fewer but stronger portfolio projects that clearly demonstrate real-world problem solving.",

  "For behavioral interviews, structure answers using Situation, Task, Action, and Result.",

  "Review your GitHub regularly and make sure your best projects have clear README files.",
];

function AICoach() {
    const [topSearch, setTopSearch] = useState("");
const [showNotifications, setShowNotifications] =
  useState(false);
 const [user, setUser] = useState({
  name: "User",
  email: "",
  role: "Job Seeker",
});
useEffect(() => {
  async function loadCurrentUser() {
    const token = localStorage.getItem(
      "careerflow-token"
    );

    if (!token) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/profile/`,
        {
          headers: {
            Authorization: `Token ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          "Could not load current user."
        );
      }

      const data = await response.json();

      const currentUser = {
        name: data.name || "User",
        email: data.email || "",
        role: data.role || "Job Seeker",
      };

      setUser(currentUser);

      localStorage.setItem(
        "careerflow-user",
        JSON.stringify(currentUser)
      );
    } catch (error) {
      console.error(
        "AI Coach profile load failed:",
        error
      );
    }
  }

  loadCurrentUser();
}, []);


  const [message, setMessage] = useState("");
  const navigate = useNavigate();

 const [messages, setMessages] = useState(() => {
  const savedMessages = localStorage.getItem(
    "careerflow-ai-messages"
  );

  if (savedMessages) {
    try {
      return JSON.parse(savedMessages);
    } catch {
      // fall back to welcome message
    }
  }

  return [
    {
      id: 1,
      sender: "coach",
      text: `Hi ${user.name || "User"}! I’m your CareerFlow career coach. 🎉

I can help you with:

• Resume improvement
• Interview preparation
• Application strategies
• Skill development
• Career guidance

What would you like help with today?`,
    },
  ];
});

const [chatHistory, setChatHistory] = useState(() => {
  const savedHistory = localStorage.getItem(
    "careerflow-ai-chat-history"
  );

  if (!savedHistory) {
    return [];
  }

  try {
    return JSON.parse(savedHistory);
  } catch {
    return [];
  }
});

const [isHistoryOpen, setHistoryOpen] = useState(false);
const [applications] = useState(() => {
  const savedApplications = localStorage.getItem(
    "careerflow-applications"
  );

  if (!savedApplications) {
    return [];
  }

  try {
    return JSON.parse(savedApplications);
  } catch {
    return [];
  }
});

const [interviews] = useState(() => {
  const savedInterviews = localStorage.getItem(
    "careerflow-interviews"
  );

  if (!savedInterviews) {
    return [];
  }

  try {
    return JSON.parse(savedInterviews);
  } catch {
    return [];
  }
});

  const greeting = useMemo(() => {
    const hour = new Date().getHours();

    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";

    return "Good evening";
  }, []);

  useEffect(() => {
  localStorage.setItem(
    "careerflow-ai-chat-history",
    JSON.stringify(chatHistory)
  );
}, [chatHistory]);
useEffect(() => {
    localStorage.setItem(
        "careerflow-ai-messages",
        JSON.stringify(messages)
    );
}, [messages]);

  function generateCoachResponse(input) {
    const text = input.toLowerCase();

    if (text.includes("resume")) {
      return `Here are some ways to improve your resume:

1. Highlight measurable impact
Show results instead of only listing responsibilities.

2. Showcase your tech stack
Clearly mention your frontend, backend, database, and tools.

3. Add strong projects
Include 3–5 projects with the problem, solution, technologies, and result.

4. Include soft skills naturally
Communication, teamwork, problem-solving, and ownership matter.

5. Keep it ATS-friendly
Use clear headings, simple formatting, and relevant keywords.`;
    }

    if (
      text.includes("interview") ||
      text.includes("prepare")
    ) {
      return `For interview preparation, focus on:

1. Review the job description carefully.
2. Prepare your self-introduction.
3. Review your core technical skills.
4. Practice project explanations.
5. Prepare behavioral answers using the STAR method.
6. Research the company.
7. Prepare questions to ask the interviewer.`;
    }

    if (
      text.includes("application") ||
      text.includes("job")
    ) {
      return `For a stronger application strategy:

1. Tailor your resume for each role.
2. Apply to roles that match at least 60–70% of your skills.
3. Track every application in CareerFlow.
4. Follow up when appropriate.
5. Focus on fewer, higher-quality applications instead of mass applying.`;
    }

    if (
      text.includes("skill") ||
      text.includes("roadmap") ||
      text.includes("learn")
    ) {
      return `A strong full-stack learning roadmap:

1. HTML, CSS, JavaScript
2. React
3. REST APIs
4. Backend development
5. SQL databases
6. Authentication
7. Git & GitHub
8. Deployment
9. Testing
10. Build real projects

Focus on building while learning rather than studying everything first.`;
    }

    if (
      text.includes("hr") ||
      text.includes("tell me about yourself")
    ) {
      return `For HR questions, prepare concise and confident answers.

For “Tell me about yourself”:

Start with your education or current role, mention your strongest technical skills, briefly describe your best projects, and finish with the type of role you are looking for.

Keep it around 60–90 seconds.`;
    }

    return `I can help you with resume improvement, interviews, application strategy, skill development, projects, and career planning.

Try asking:

“How can I improve my resume?”
“How should I prepare for a technical interview?”
“What should I learn for full-stack development?”`;
  }

  function handleSendMessage() {
    const cleanMessage = message.trim();

    if (!cleanMessage) return;

    const userMessage = {
      id: Date.now(),
      sender: "user",
      text: cleanMessage,
    };

    const coachMessage = {
      id: Date.now() + 1,
      sender: "coach",
      text: generateCoachResponse(cleanMessage),
    };

    setMessages((current) => [
      ...current,
      userMessage,
      coachMessage,
    ]);

    setChatHistory((current) => [
  {
    id: Date.now(),
    title: cleanMessage,
    time: new Date().toLocaleTimeString(
      "en-US",
      {
        hour: "numeric",
        minute: "2-digit",
      }
    ),
  },
  ...current,
].slice(0, 8));

    setMessage("");
  }

  function handleQuickPrompt(prompt) {
    const coachMessage = {
      id: Date.now(),
      sender: "coach",
      text: generateCoachResponse(prompt),
    };

    setMessages((current) => [
      ...current,
      {
        id: Date.now() - 1,
        sender: "user",
        text: prompt,
      },
      coachMessage,
    ]);
    
    setChatHistory((current) => [
  {
    id: Date.now(),
    title: prompt,
    time: new Date().toLocaleTimeString(
      "en-US",
      {
        hour: "numeric",
        minute: "2-digit",
      }
    ),
  },
  ...current,
].slice(0, 8));

  }
const applicationsSent = applications.length;

const interviewsScheduled = interviews.filter(
  (interview) => interview.scheduledAt
).length;

function handleNewChat() {
  const welcomeMessage = {
    id: Date.now(),
    sender: "coach",
    text: `Hi ${user.name || "User"}! I’m your CareerFlow career coach. 🎉

I can help you with:

• Resume improvement
• Interview preparation
• Application strategies
• Skill development
• Career guidance

What would you like help with today?`,
  };

  setMessages([welcomeMessage]);

  setMessage("");

  localStorage.setItem(
    "careerflow-ai-messages",
    JSON.stringify([welcomeMessage])
  );
}
const todaysTip = useMemo(() => {
  const today = new Date();

  const dayNumber = Math.floor(
    Date.UTC(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    ) / 86400000
  );

  return careerTips[
    dayNumber % careerTips.length
  ];
}, []);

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
    <div className="coach-page">

      {/* SIDEBAR */}

      <aside className="coach-sidebar">

        <div className="coach-brand">
          <div className="coach-brand-logo">
            CF
          </div>

          <div>
            <h2>CareerFlow</h2>
            <p>Your career, our AI</p>
          </div>
        </div>

        <nav className="coach-nav">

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

          <Link
            to="/ai-coach"
            className="coach-nav-active"
          >
            <Sparkles size={19} />
            <span>AI Coach</span>
          </Link>

          <Link to="/interviews">
            <CalendarDays size={19} />
            <span>Interviews</span>
          </Link>

          <div className="coach-nav-divider" />

          <Link to="/analytics">
            <PieChart size={19} />
            <span>Analytics</span>
          </Link>

          <Link to="/settings">
            <Settings size={19} />
            <span>Settings</span>
          </Link>

        </nav>

            
        <div className="coach-sidebar-bottom">

          <Link
          to="/settings"
          className="coach-profile">

            <div className="coach-profile-avatar">
              {user.name?.charAt(0).toUpperCase() || "U"}
            </div>

            <div className="coach-profile-text">
              <strong>{user.name || "User"}</strong>
              <span>{user.role || "Job Seeker"}</span>
            </div>

            <ChevronDown size={18} />

          </Link>

        </div>

      </aside>


      {/* MAIN */}

      <main className="coach-main">

        {/* TOP BAR */}

        <section className="coach-topbar">

          <div className="coach-greeting">

            <div className="coach-greeting-icon">
              <Sun size={20} />
            </div>

            <div>
              <h3>
                {greeting}, {user.name || "User"} 👋
              </h3>

              <p>
                Let’s work on your career goals today.
              </p>
            </div>

          </div>

         <div className="coach-top-actions">

  <form
    className="coach-global-search"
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


  <div className="coach-notification-wrap">

    <button
      type="button"
      className="coach-top-button"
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
      <div className="coach-notification-menu">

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
    className="coach-top-button coach-top-ai"
    onClick={() =>
      navigate("/ai-coach")
    }
    aria-label="AI Coach"
  >
    <Sparkles size={19} />
  </button>


  <div
    className="coach-top-avatar"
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

       <section className="coach-heading coach-heading-row">

  <div>
    <h1>AI Coach</h1>

    <p>
      Your personal career coach powered by CareerFlow.
    </p>
  </div>

  <button
    type="button"
    className="coach-new-chat"
    onClick={handleNewChat}
  >
    <MessageSquare size={17} />
    New Chat
  </button>

</section>


        {/* CATEGORY BUTTONS */}

        <section className="coach-categories">

          <button
            type="button"
            onClick={() =>
              handleQuickPrompt(
                "How can I improve my resume?"
              )
            }
          >
            <FileText size={18} />
            Resume Help
          </button>

          <button
            type="button"
            onClick={() =>
              handleQuickPrompt(
                "How should I prepare for an interview?"
              )
            }
          >
            <Users size={18} />
            Interview Prep
          </button>

          <button
            type="button"
            onClick={() =>
              handleQuickPrompt(
                "How can I improve my application strategy?"
              )
            }
          >
            <Users size={18} />
            Application Strategy
          </button>

          <button
            type="button"
            onClick={() =>
              handleQuickPrompt(
                "Build me a full-stack skill roadmap"
              )
            }
          >
            <BookOpen size={18} />
            Skill Roadmap
          </button>

          <button
            type="button"
            onClick={() =>
              handleQuickPrompt(
                "Give me career advice"
              )
            }
          >
            <Heart size={18} />
            Career Advice
          </button>

        </section>


        {/* BODY */}

        <section className="coach-layout">

          {/* CHAT */}

          <section className="coach-chat">

            <div className="coach-chat-messages">

              {messages.map((item) => (
                <div
                  key={item.id}
                  className={`coach-message-row ${
                    item.sender === "user"
                      ? "coach-message-row-user"
                      : ""
                  }`}
                >

                  {item.sender === "coach" && (
                    <div className="coach-bot-avatar">
                      <Sparkles size={18} />
                    </div>
                  )}

                  <div
                    className={`coach-message ${
                      item.sender === "user"
                        ? "coach-message-user"
                        : "coach-message-ai"
                    }`}
                  >

                    {item.sender === "coach" && (
                      <div className="coach-message-name">
                        CareerFlow Coach
                      </div>
                    )}

                    <p>{item.text}</p>

                  </div>

                  {item.sender === "user" && (
                    <div className="coach-user-avatar">
                      {user.name
                        ?.charAt(0)
                        .toUpperCase() || "U"}
                    </div>
                  )}

                </div>
              ))}

            </div>


            {/* INPUT */}

            <div className="coach-input-wrapper">

              <textarea
                placeholder="Type your message..."
                value={message}
                onChange={(event) =>
                  setMessage(event.target.value)
                }
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey
                  ) {
                    event.preventDefault();
                    handleSendMessage();
                  }
                }}
              />

              <div className="coach-input-bottom">

                <button
                  type="button"
                  className="coach-attach-button"
                >
                  <Paperclip size={18} />
                </button>

                <button
                  type="button"
                  className="coach-send-button"
                  onClick={handleSendMessage}
                >
                  Send
                  <Send size={16} />
                </button>

              </div>

            </div>

            <p className="coach-disclaimer">
              CareerFlow Coach provides guidance based on general
              career best practices. Use your judgment.
            </p>

          </section>


          {/* RIGHT COLUMN */}

          <aside className="coach-right">

            {/* QUICK ACTIONS */}

            <section className="coach-side-card">

              <div className="coach-side-title">
                <Zap size={19} />
                <h3>Quick Actions</h3>
              </div>

              <div className="coach-quick-actions">

                <button
                  type="button"
                  onClick={() =>
                    navigate("/resume-analyzer")
                  }
                >
                  <FileText size={17} />
                  <span>Improve my resume</span>
                  <ArrowRight size={16} />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    navigate("/interviews")
                    
                  }
                >
                  <Users size={17} />
                  <span>Prepare for interview</span>
                  <ArrowRight size={16} />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleQuickPrompt(
                      "Build a learning roadmap"
                    )
                  }
                >
                  <BookOpen size={17} />
                  <span>Build a learning roadmap</span>
                  <ArrowRight size={16} />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    navigate("/applications")
                  }
                >
                  <Target size={17} />
                  <span>
                    Review application strategy
                  </span>
                  <ArrowRight size={16} />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleQuickPrompt(
                        "Practice HR questions"
                    )
                  }
                >
                  <MessageSquare size={17} />
                  <span>Practice HR questions</span>
                  <ArrowRight size={16} />
                </button>

              </div>

            </section>


            {/* CHAT HISTORY */}

            <section className="coach-side-card">

              <div className="coach-side-title coach-side-title-between">

                <div>
                  <Clock3 size={19} />
                  <h3>Chat History</h3>
                </div>

                
<button
  type="button"
  onClick={() => setIsHistoryOpen(true)}
>
  View all
</button>
              </div>

             <div className="coach-history">

  {chatHistory.length === 0 ? (

    <p className="coach-history-empty">
      No conversations yet.
    </p>

  ) : (

    chatHistory.map((item) => (

      <div key={item.id}>

        <MessageSquare size={15} />

        <span>
          {item.title.length > 32
            ? `${item.title.slice(0, 32)}...`
            : item.title}
        </span>

        <small>
          {item.time}
        </small>

      </div>

    ))

  )}

</div>

            </section>


            {/* TIP */}

            <section className="coach-tip-card">

              <div className="coach-side-title">
                <Lightbulb size={19} />
                <h3>Today's Tip</h3>
              </div>

              <p>
               {todaysTip}
              </p>

            </section>


            {/* PROGRESS */}

            <section className="coach-side-card">

              <div className="coach-side-title coach-side-title-between">

                <div>
                  <BarChart3 size={19} />
                  <h3>Your Progress</h3>
                </div>

                <span>This Week</span>

              </div>

              <div className="coach-progress-content">

                <div className="coach-progress-ring coach-progress-ring-empty">
  <strong>—</strong>
  <span>Progress</span>
</div>
                <div className="coach-progress-list">

                  <p>
                    <span>Goals Completed</span>
                    <strong>-</strong>
                  </p>

                  <p>
                    <span>Applications Sent</span>
                    <strong>{applicationsSent}</strong>
                  </p>

                  <p>
                    <span>Interviews Scheduled</span>
                    <strong>{interviewsScheduled}</strong>
                  </p>

                </div>

              </div>

            </section>

          </aside>

        </section>

      </main>
      {isHistoryOpen && (
  <div
    className="coach-history-modal"
    onMouseDown={() => setIsHistoryOpen(false)}
  >
    <section
      className="coach-history-modal-card"
      onMouseDown={(event) =>
        event.stopPropagation()
      }
    >
      <div className="coach-history-modal-header">
        <div>
          <span>CHAT HISTORY</span>
          <h2>Your conversations</h2>
        </div>

        <button
          type="button"
          onClick={() => setIsHistoryOpen(false)}
        >
          ×
        </button>
      </div>

      <div className="coach-history-modal-list">

        {chatHistory.length === 0 ? (
          <p className="coach-history-modal-empty">
            No conversations yet.
          </p>
        ) : (
          chatHistory.map((item) => (
            <div
              className="coach-history-modal-item"
              key={item.id}
            >
              <MessageSquare size={17} />

              <div>
                <strong>{item.title}</strong>
                <span>{item.time}</span>
              </div>
            </div>
          ))
        )}

      </div>
    </section>
  </div>
)}

    </div>
  );
}

export default AICoach;