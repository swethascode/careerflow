import "./Features.css";

const features = [
  {
    icon: "▣",
    title: "Track Everything",
    description:
      "Manage applications, deadlines, and follow-ups in one place.",
  },
  {
    icon: "▤",
    title: "AI Resume Builder",
    description: "Create ATS-Friendly resumes that get noticed.",
  },
  {
    icon: "▦",
    title: "Interview Prep",
    description: "Practice with AI-generated questions and feedback.",
  },
  {
    icon: "▥",
    title: "Career Insights",
    description: "Get data-driven insights to make smarter career decisions.",
  },
];

function Features() {
  return (
    <section className="features" id="features">
      <div className="features__header">
        <h2>Everything You Need to Succeed</h2>
        <p>All the tools in one place. All the progress in one dashboard.</p>
      </div>

      <div className="features__grid">
        {features.map((feature) => (
          <article className="feature-card" key={feature.title}>
            <div className="feature-card__icon">{feature.icon}</div>
            <h3>{feature.title}</h3>
            <p>{feature.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default Features;