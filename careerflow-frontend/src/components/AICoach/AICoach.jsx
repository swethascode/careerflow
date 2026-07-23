import "./AICoach.css";

function AICoach() {
  return (
    <section className="ai-coach" id="solutions">
      <div className="ai-coach__chat">
        <div className="ai-coach__label">✦ Ask CareerFlow AI</div>

        <div className="ai-coach__question">
          How can I improve my resume
          <br />
          for a Data Analyst role?
        </div>

        <div className="ai-coach__answer">
          Great question! Here are some key improvements for your resume...
          <button aria-label="Open AI assistant">+</button>
        </div>

        <span className="spark spark-one">✦</span>
        <span className="spark spark-two">✦</span>
        <span className="spark spark-three">✦</span>
      </div>

      <div className="ai-coach__content">
        <h2>Your AI Career Coach</h2>

        <p>
          Get instant feedback, personalized tips, and expert advice—anytime
          you need it.
        </p>

        <ul>
          <li>✅ Resume improvements</li>
          <li>✅ Interview preparation</li>
          <li>✅ Career path recommendations</li>
          <li>✅ Job search strategies</li>
        </ul>

        <a href="#top">Learn More →</a>
      </div>

      <div className="career-path" aria-hidden="true">
  <div className="ai-core">✦</div>
</div>
    </section>
  );
}

export default AICoach;