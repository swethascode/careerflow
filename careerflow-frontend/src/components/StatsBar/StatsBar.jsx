import "./StatsBar.css";

const stats = [
  { value: "10K+", label: "Active Users" },
  { value: "50K+", label: "Applications Tracked" },
  { value: "5K+", label: "Careers Launched" },
  { value: "90%", label: "User Satisfaction" },
];

function StatsBar() {
  return (
    <section className="stats-bar">
      {stats.map((item, index) => (
        <div className="stats-bar__item" key={item.label}>
          <strong>{item.value}</strong>
          <span>{item.label}</span>

          {index !== stats.length - 1 && (
            <div className="stats-bar__divider" />
          )}
        </div>
      ))}
    </section>
  );
}

export default StatsBar;