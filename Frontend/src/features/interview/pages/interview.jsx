import "../style/interview.scss";
import { useInterview } from "../hooks/useinterview.js";

const InterviewReport = () => {
    // Report hook ke useEffect se khud fetch hoti hai (URL ke interviewId se),
    // isliye yahan alag useEffect / getReportById ki zaroorat nahi.
    const { report, loading } = useInterview();

    if (loading || !report) {
        return (
            <main className="loading-screen">
                <h1>Loading your interview plan...</h1>
            </main>
        );
    }

    const technicalQuestions = report.technicalQuestions || [];
    const behavioralQuestions = report.behavioralQuestions || [];
    const preparationPlan = report.preparationPlan || [];
    const skillGaps = report.skillGaps || [];

    const scoreColor = report.matchScore >= 80 ? 'score-high' :
        report.matchScore >= 60 ? 'score--mid' : 'score--low';

    const createdDate = report.createdAt
        ? new Date(report.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
        })
        : "";

    return (
        <main className="report-layout">
            <aside className="report-sidebar report-navigation">
                <a className="report-brand" href="/" aria-label="ResumeForge home">
                    <span className="brand-mark">R</span>
                    <span>Resume<span className="brand-accent">Forge</span></span>
                </a>

                <p className="sidebar-caption">YOUR INTERVIEW PLAN</p>

                <nav aria-label="Interview report sections">
                    <a className="report-nav-link" href="#technical-questions">
                        <span aria-hidden="true">⌘</span>
                        Technical questions
                    </a>

                    <a className="report-nav-link" href="#behavioral-questions">
                        <span aria-hidden="true">◉</span>
                        Behavioral questions
                    </a>

                    <a className="report-nav-link" href="#preparation-plan">
                        <span aria-hidden="true">▤</span>
                        Road map
                    </a>
                </nav>

                <div className="sidebar-bottom">
                    <a className="back-link" href="/interview">
                        <span aria-hidden="true">←</span> Create another plan
                    </a>
                </div>
            </aside>

            <section className="report-main" aria-label="Interview preparation report">
                <header className="report-topbar">
                    <div>
                        <p className="eyebrow">YOUR PERSONALIZED REPORT</p>
                        <h1>Interview preparation</h1>
                    </div>

                    <span className="report-date">Created {createdDate}</span>
                </header>

                <div className="report-content">

                    <section className="report-intro" aria-labelledby="report-summary-title">
                        <div>
                            <p className="eyebrow">{(report.tittle || "").toUpperCase()}</p>
                            <h2 id="report-summary-title">Your interview roadmap</h2>

                            <p>
                                A focused plan to help you prepare with confidence and close your
                                most important skill gaps.
                            </p>
                        </div>

                        <div
                            className={`match-score ${scoreColor}`}
                            role="img"
                            aria-label={`Profile match score: ${report.matchScore}%`}
                        >
                            <span className="score-value">{report.matchScore}%</span>
                            <span className="score-label">Match score</span>
                        </div>
                    </section>

                    <section
                        className="report-section"
                        id="technical-questions"
                        aria-labelledby="technical-title"
                    >
                        <div className="section-heading">
                            <div>
                                <p className="eyebrow">PRACTICE & PREPARE</p>
                                <h2 id="technical-title">Technical questions</h2>
                            </div>

                            <span className="section-count">
                                {technicalQuestions.length} questions
                            </span>
                        </div>

                        <div className="question-list">
                            {technicalQuestions.map((item, index) => (
                                <details className="question-card" key={index}>
                                    <summary>
                                        <span className="question-number">
                                            {String(index + 1).padStart(2, "0")}
                                        </span>

                                        <span className="question-text">{item.question}</span>

                                        {item.difficulty && (
                                            <span
                                                className={`difficulty difficulty-${item.difficulty.toLowerCase()}`}
                                            >
                                                {item.difficulty}
                                            </span>
                                        )}

                                        <span className="disclosure-icon" aria-hidden="true">⌄</span>
                                    </summary>

                                    <div className="question-answer">
                                        <span className="answer-label">SUGGESTED ANSWER</span>
                                        <p>{item.answer}</p>
                                    </div>
                                </details>
                            ))}
                        </div>
                    </section>

                    <section
                        className="report-section"
                        id="behavioral-questions"
                        aria-labelledby="behavioral-title"
                    >
                        <div className="section-heading">
                            <div>
                                <p className="eyebrow">TELL YOUR STORY</p>
                                <h2 id="behavioral-title">Behavioral questions</h2>
                            </div>

                            <span className="section-count">
                                {behavioralQuestions.length} questions
                            </span>
                        </div>

                        <div className="question-list">
                            {behavioralQuestions.map((item, index) => (
                                <details className="question-card" key={index}>
                                    <summary>
                                        <span className="question-number">
                                            {String(index + 1).padStart(2, "0")}
                                        </span>

                                        <span className="question-text">{item.question}</span>

                                        {item.category && (
                                            <span className="category-tag">{item.category}</span>
                                        )}

                                        <span className="disclosure-icon" aria-hidden="true">⌄</span>
                                    </summary>

                                    <div className="question-answer">
                                        <span className="answer-label">SUGGESTED ANSWER</span>
                                        <p>{item.answer}</p>
                                    </div>
                                </details>
                            ))}
                        </div>
                    </section>

                    <section
                        className="report-section roadmap-section"
                        id="preparation-plan"
                        aria-labelledby="roadmap-title"
                    >
                        <div className="section-heading">
                            <div>
                                <p className="eyebrow">A WEEK TO FEEL READY</p>
                                <h2 id="roadmap-title">Your 7-day road map</h2>
                            </div>
                        </div>

                        <div className="roadmap-list">
                            {preparationPlan.map((day) => (
                                <article className="roadmap-day" key={day.day}>
                                    <div className="day-marker">
                                        <span>DAY</span>
                                        <strong>{String(day.day).padStart(2, "0")}</strong>
                                    </div>

                                    <div className="day-details">
                                        {/* schema mein field ka naam `focus` hai, `topic` nahi */}
                                        <h3>{day.focus}</h3>

                                        <ul>
                                            {(day.tasks || []).map((task, taskIndex) => (
                                                <li key={taskIndex}>{task}</li>
                                            ))}
                                        </ul>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </section>

                </div>
            </section>

            <aside className="report-sidebar skill-sidebar">
                <section className="skill-panel" aria-labelledby="skill-gaps-title">
                    <div className="skill-heading">
                        <div>
                            <p className="eyebrow">FOCUS AREAS</p>
                            <h2 id="skill-gaps-title">Skill gaps</h2>
                        </div>

                        <span className="skill-count">{skillGaps.length}</span>
                    </div>

                    <p className="skill-description">
                        Skills to strengthen for your next interview.
                    </p>

                    <ul className="skill-list">
                        {skillGaps.map((item, index) => (
                            <li className="skill-item" key={index}>
                                <div className="skill-item-heading">
                                    <span>{item.skill}</span>

                                    {/* schema mein field ka naam `severity` hai, `importance` nahi */}
                                    <span className={`importance importance-${(item.severity || "").toLowerCase()}`}>
                                        {item.severity} priority
                                    </span>
                                </div>

                                {item.level && (
                                    <span className="skill-level">{item.level}</span>
                                )}
                            </li>
                        ))}
                    </ul>
                </section>

                <section className="sidebar-tip">
                    <span className="tip-icon" aria-hidden="true">✦</span>
                    <h3>Small steps add up</h3>

                    <p>
                        Follow your daily road map and revisit these focus areas as you practice.
                    </p>

                    <a href="#preparation-plan">
                        View road map <span aria-hidden="true">→</span>
                    </a>
                </section>
            </aside>
        </main>
    );
};

export default InterviewReport;