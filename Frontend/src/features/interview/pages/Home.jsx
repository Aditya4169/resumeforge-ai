import { useState, useRef } from "react";
import "../style/home.scss";
import { useInterview } from "../hooks/useinterview";
import { useNavigate } from "react-router";

const Home = () => {

    const {loading, generateReport, reports} =  useInterview();
    const [jobDescription, setJobDescription] = useState("");
    const [selfDescription, setSelfDescription] = useState("")
    const [error, setError] = useState("");
    const resumeInputRef = useRef(null); 

    const navigate = useNavigate();

    const wordCount = jobDescription.trim()
        ? jobDescription.trim().split(/\s+/).length
        : 0;

    const handleGenerateReport = async ()=>{
        setError("");

        // Job description required hai
        if(!jobDescription.trim()){
            setError("Please paste the job description first.");
            return;
        }

        const resumeFile = resumeInputRef.current?.files[0]

        // Backend sirf PDF leta hai (max 3MB)
        if(resumeFile){
            if(resumeFile.type !== "application/pdf"){
                setError("Only PDF resumes are allowed.");
                return;
            }
            if(resumeFile.size > 3 * 1024 * 1024){
                setError("Resume must be smaller than 3MB.");
                return;
            }
        }

        const data = await generateReport({jobDescription, selfDescription, resumeFile})

        // generateReport fail hone par null aata hai, tab navigate mat karo
        if(!data || !data._id){
            setError("Could not generate the interview plan. Please try again.");
            return;
        }

        navigate(`/interview/${data._id}`)
    } 
    if(loading){
        return(
            <main className="loading-screen">
                <h1>Loading your interview plan...</h1>
            </main>
        )
    }
    return (
        <main className="interview-home">
            <header className="interview-heading">
                <h1>
                    Create Your Custom <span>Interview Plan</span>
                </h1>
                <p>
                    Let our AI analyze the job requirements and your unique profile to build a
                    <br className="desktop-break" /> winning strategy.
                </p>
            </header>

            <form className="interview-form" onSubmit={(e)=>e.preventDefault()}>
                <section className="job-description-panel">
                    <label className="field-label" htmlFor="jobDescription">
                        <span className="label-icon" aria-hidden="true">◆</span>
                        Target Job Description
                        <span className="required-mark" aria-label="required">*</span>
                    </label>
                    <p className="field-hint">
                        Paste the full job description here...
                    </p>
                    <textarea
                        value={jobDescription}
                        onChange={(e)=>(setJobDescription(e.target.value))}

                        id="jobDescription"
                        name="jobDescription"
                        placeholder="e.g. Senior Frontend Engineer at Google... Include key responsibilities, technologies, and experience requirements."
                    />
                    <span className="character-count">{wordCount} / 2000 words</span>
                </section>

                <section className="profile-panel" aria-label="Your profile">
                    <h2 className="field-label">
                        <span className="label-icon warning-icon" aria-hidden="true">▲</span>
                        Your Profile
                    </h2>

                    <div className="resume-field">
                        <label className="subfield-label" htmlFor="resume">
                            Upload Resume <span className="optional-mark">(Optional)</span>
                        </label>
                        <label className="resume-upload" htmlFor="resume">
                            <input
                            ref={resumeInputRef}
                                id="resume"
                                name="resume"
                                type="file"
                                accept=".pdf"
                            />
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 14.5v4A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-4" />
                            </svg>
                            <strong>Click to upload or drag and drop</strong>
                            <span>PDF only (MAX. 3MB)</span>
                        </label>
                    </div>

                    <div className="description-field">
                        <label className="subfield-label" htmlFor="selfDescription">
                            Quick Self-Description
                        </label>
                        <textarea
                            value={selfDescription}
                            onChange={(e)=>(setSelfDescription(e.target.value))}
                            id="selfDescription"
                            name="selfDescription"
                            placeholder="Tell us about your experience, key skills, and areas of expertise..."
                        />
                    </div>

                    <p className="profile-tip">
                        <span aria-hidden="true">i</span>
                        The more context you provide, the more personalized your interview plan will be.
                    </p>

                    {error && (
                        <p className="form-error" role="alert" style={{ color: "#ef4444" }}>
                            {error}
                        </p>
                    )}

                    <button 
                    onClick={handleGenerateReport}
                    className="generate-button" type="button">
                        <span aria-hidden="true">✦</span>
                        Generate My Interview Strategy
                        <span aria-hidden="true">→</span>
                    </button>
                </section>
            </form>

            {/* recent report */}
            {reports.length > 0 && (
                <section className="recent-reports">
                    <h2>My Recent Interview Plans</h2>
                    <ul className="reports-list">
                        {reports.map(report => (
                            <li
                                key={report._id}
                                className="report-item"
                                onClick={() => navigate(`/interview/${report._id}`)}
                            >
                                <h3>{report.tittle || 'Untitled Postion'}</h3>

                                <p className="report-meta">
                                    Generated on {new Date(report.createdAt).toLocaleDateString()}
                                </p>

                                {report.matchScore != null && (
                                    <p className={`match-score ${report.matchScore >= 80 ? 'score-high' : report.matchScore >= 60 ? 'score--mid' : 'score--low'}`}>
                                        Match Core: {report.matchScore}%
                                    </p>
                                )}
                            </li>
                        ))}
                    </ul>
                </section>
            )}


            <footer className="interview-footer">
                <a href="#privacy">Privacy Policy</a>
                <span>·</span>
                <a href="#terms">Terms of Service</a>
                <span>·</span>
                <a href="#help">Help Center</a>
            </footer>
        </main>
    );
};

export default Home;