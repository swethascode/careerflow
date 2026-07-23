import "./Dashboard.css";

const stats = [
  { title: "Applications", value: "12", change: "↑ 3 this week" },
  { title: "Interviews", value: "4", change: "↑ 2 this week" },
  { title: "Offers", value: "1", change: "↑ 3 this week" },
  { title: "Success Rate", value: "67%", change: "↑ 12%" },
];

const applications = [
  {
    logo: "G",
    company: "Google",
    role: "Software Engineer",
    status: "Applied",
    type: "applied",
  },
  {
    logo: "M",
    company: "Meta",
    role: "Product Designer",
    status: "Interview",
    type: "interview",
  },
  {
    logo: "N",
    company: "Notion",
    role: "Marketing Intern",
    status: "Applied",
    type: "applied",
  },
  {
    logo: "S",
    company: "Stripe",
    role: "Backend Developer",
    status: "Offer",
    type: "offer",
  },
];

function Dashboard() {
  return (
    <div className="dashboard-preview">
      <aside className="dashboard-preview__sidebar">
        <div className="dashboard-preview__brand">CF</div>

        <nav>
          <button className="dashboard-preview__active">▣ Overview</button>
          <button>▦ Applications</button>
          <button>▣ Jobs</button>
          <button>▤ Resume</button>
          <button>✦ AI Assistant</button>
          <button>▦ Calendar</button>
          <button>▥ Analytics</button>
          <button>⚙ Settings</button>
        </nav>
      </aside>

      <section className="dashboard-preview__main">
        <header className="dashboard-preview__header">
          <div>
            <h2>Good Morning,</h2>
            <p>Let's make today productive</p>
          </div>

          <div className="dashboard-preview__actions">
            <button>Jun 30, 2026⌄</button>
            <span>♧</span>
            <span>◉</span>
          </div>
        </header>

        <div className="dashboard-preview__stats">
          {stats.map((item) => (
            <article className="dashboard-stat-card" key={item.title}>
              <p>{item.title}</p>
              <h3>{item.value}</h3>
              <span>{item.change}</span>

              <svg viewBox="0 0 100 25" aria-hidden="true">
                <polyline
                  points="0,20 15,18 25,21 40,15 52,17 65,10 78,12 100,4"
                  fill="none"
                  stroke="#54ACBF"
                  strokeWidth="2"
                />
              </svg>
            </article>
          ))}
        </div>

        <div className="dashboard-preview__bottom">
          <article className="applications-card">
            <h3>Recent Applications</h3>

            <div className="applications-card__list">
              {applications.map((item) => (
                <div className="application-row" key={item.company}>
                  <span className={`application-logo ${item.type}`}>
                    {item.logo}
                  </span>

                  <div>
                    <strong>{item.company}</strong>
                    <p>{item.role}</p>
                  </div>

                  <span className={`application-status ${item.type}`}>
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </article>

          <article className="assistant-card">
            <h3>AI Career Assistant</h3>

            <div className="assistant-card__message">
              Need help with your next interview or resume?
              <br />
              I'm here for you! 🚀
            </div>

            <div className="assistant-card__orb">
              <span>✦</span>
              <span>✦</span>
              <span>✦</span>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;