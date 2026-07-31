import { useState, useEffect } from "react";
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
  Search,
  Upload,
  ShieldCheck,
  Star,
  Briefcase,
  ListChecks,
  Info,
  Lock,
  X,
  CheckCircle2,
  AlertCircle,
  } from "lucide-react";

import "./ResumeAnalyzer.css";
import { API_BASE_URL } from "../api";
import * as pdfjsLib from "pdfjs-dist";
import mammoth from "mammoth";

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

function ResumeAnalyzer() {
    const navigate = useNavigate();
    const [topSearch, setTopSearch]= useState("");
    const [showNotifications, setShowNotifications]=
    useState(false);
const [fileName, setFileName] = useState("");
const [selectedFile, setSelectedFile] = useState(null);
const [fileError, setFileError] = useState("");
const [isAnalyzing, setIsAnalyzing] = useState(false);
const [analysisComplete, setAnalysisComplete] =
  useState(false);

const [analysisResult, setAnalysisResult] =
  useState(null);

const [isLoadingAnalysis, setIsLoadingAnalysis] =
  useState(true);
const [analysisError, setAnalysisError] = useState("");
const [jobDescription, setJobDescription] = useState("");
const [jobMatch, setJobMatch] = useState(null);

 const [user] = useState(() => {
  const savedUser =
    localStorage.getItem("careerflow-user");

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

useEffect(() => {
  async function loadLatestAnalysis() {
    const token = localStorage.getItem(
      "careerflow-token"
    );

    if (!token) {
      setAnalysisResult(null);
      setAnalysisComplete(false);
      setIsLoadingAnalysis(false);
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/resume-analyses/`,
        {
          headers: {
            Authorization: `Token ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          "Could not load resume analysis."
        );
      }

      const data = await response.json();

      if (!Array.isArray(data) || data.length === 0) {
        setAnalysisResult(null);
        setAnalysisComplete(false);
        return;
      }

      const latest = data[0];

      const loadedResult = {
        overallScore: latest.overall_score,
        atsReadiness: latest.ats_readiness,
        skillsScore: latest.skills_score,
        experienceScore: latest.experience_score,
        formattingScore: latest.formatting_score,
        wordCount: latest.word_count,

        breakdown: latest.breakdown || {
          atsStructure: 0,
          contentQuality: 0,
          skillsScore: 0,
          experienceScore: 0,
          completenessScore: 0,
        },

        detectedSkills:
          latest.detected_skills || [],

        strengths:
          latest.strengths || [],

        issues:
          latest.issues || [],

        analyzedAt:
          latest.analyzed_at || null,

        fileName:
          latest.file_name || "Resume",
      };

      setAnalysisResult(loadedResult);
      setAnalysisComplete(true);
      setFileName(
        latest.file_name || ""
      );
    } catch (error) {
      console.error(
        "Resume analysis load failed:",
        error
      );

      setAnalysisResult(null);
      setAnalysisComplete(false);
    } finally {
      setIsLoadingAnalysis(false);
    }
  }

  loadLatestAnalysis();
}, []);

  function handleFileChange(event) {
  const file = event.target.files?.[0];

  if (!file) return;

  const allowedTypes = [
    "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];

  const maxSize = 10 * 1024 * 1024;

  if (!allowedTypes.includes(file.type)) {
    setFileError("Please upload a PDF or DOCX file.");
    setFileName("");
    setSelectedFile(null);
    return;
  }

  if (file.size > maxSize) {
    setFileError("Your resume must be smaller than 10 MB.");
    setFileName("");
    setSelectedFile(null);
    return;
  }

  setFileError("");
  setFileName(file.name);
  setSelectedFile(file);
  setAnalysisComplete(false);
}

 async function handleAnalyze() {
  if (!selectedFile) return;

  setIsAnalyzing(true);
  setAnalysisError("");
  setAnalysisResult(null);

  try {
    const extension = selectedFile.name.split(".").pop()?.toLowerCase();
    let resumeText = "";

    if (extension === "pdf") {
      resumeText = await extractPdfText(selectedFile);
    } else if (extension === "docx") {
      resumeText = await extractDocxText(selectedFile);
    } else {
      throw new Error("Only PDF and DOCX files are supported.");
    }

    if (!resumeText.trim()) {
      throw new Error("No readable text was found in this resume.");
    }

    const result = analyzeResumeText(resumeText);

    setAnalysisResult(result);
    setAnalysisComplete(true);

    const savedResult = {
        ...result,
        fileName: selectedFile.name,
    };
    try {
      const token = localStorage.getItem(
        "careerflow-token"
      );
  const response = await fetch(
    `${API_BASE_URL}/api/resume-analyses/`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Token ${token}`,
      },
      body: JSON.stringify({
        file_name: savedResult.fileName,
        overall_score: savedResult.overallScore,
        ats_readiness: savedResult.atsReadiness,
        skills_score: savedResult.skillsScore,
        experience_score: savedResult.experienceScore,
        formatting_score: savedResult.formattingScore,
        word_count: savedResult.wordCount,
        breakdown: savedResult.breakdown,
        detected_skills: savedResult.detectedSkills,
        strengths: savedResult.strengths,
        issues: savedResult.issues,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    console.error(
      "Resume analysis save failed:",
      data
    );
  } else {
    console.log(
      "Resume analysis saved to Django:",
      data
    );
  }
} catch (error) {
  console.error(
    "Could not save resume analysis:",
    error
  );
}
  } catch (error) {
    console.error(error);

    setAnalysisError(
      error instanceof Error
        ? error.message
        : "Resume analysis failed."
    );
  } finally {
    setIsAnalyzing(false);
  }
}

function handleRemoveFile(event) {
  event.preventDefault();
  event.stopPropagation();

  setFileName("");
  setSelectedFile(null);
  setFileError("");
  setAnalysisError("");
  setAnalysisResult(null);
  setAnalysisComplete(false);
}

async function extractPdfText(file) {
  const arrayBuffer = await file.arrayBuffer();

  const pdf = await pdfjsLib.getDocument({
    data: arrayBuffer,
  }).promise;

  let text = "";

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();

    const pageText = content.items
      .map((item) => item.str)
      .join(" ");

    text += `${pageText}\n`;
  }

  return text;
}

async function extractDocxText(file) {
  const arrayBuffer = await file.arrayBuffer();

  const result = await mammoth.extractRawText({
    arrayBuffer,
  });

  return result.value;
}

function analyzeResumeText(text) {
  const normalized = text.toLowerCase();
  const words = text.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  const hasEmail = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(text);
  const hasPhone =
    /(?:\+?\d[\d\s().-]{7,}\d)/.test(text) ||
    /\b\d{10}\b/.test(text.replace(/\D/g, ""));

  const sectionAliases = {
    education: ["education", "academic background", "academics", "qualification"],
    experience: [
      "experience",
      "work experience",
      "professional experience",
      "employment",
      "internship",
      "internships",
    ],
    skills: [
      "skills",
      "technical skills",
      "core skills",
      "technologies",
      "tech stack",
      "tools",
    ],
    projects: ["projects", "project experience", "academic projects", "personal projects"],
    summary: ["summary", "professional summary", "profile", "career objective", "objective"],
    certifications: ["certifications", "certificates", "courses"],
  };

  const sections = Object.fromEntries(
    Object.entries(sectionAliases).map(([key, aliases]) => [
      key,
      aliases.some((phrase) => normalized.includes(phrase)),
    ])
  );

  const actionWords = [
    "achieved", "automated", "built", "created", "delivered", "designed",
    "developed", "enhanced", "implemented", "improved", "increased", "launched",
    "led", "managed", "optimized", "reduced", "resolved", "streamlined",
    "tested", "deployed", "integrated"
  ];

  const actionWordCount = actionWords.filter((word) =>
    new RegExp(`\\\\b${word}\\\\b`, "i").test(text)
  ).length;

  const quantifiedAchievementCount = (
    text.match(/\b\d+(?:\.\d+)?%|\b\d+\+|\$\s?\d[\d,]*(?:\.\d+)?|\b\d{2,}\b/g) || []
  ).length;

  const hasDates =
    /\b(?:19|20)\d{2}\b/.test(text) ||
    /\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\s+(?:19|20)?\d{2}\b/i.test(text);

  const commonSkills = [
    "javascript", "typescript", "react", "node", "node.js", "python", "java",
    "c#", "c++", "html", "css", "sql", "mysql", "postgresql", "mongodb",
    "django", "flask", "spring", "git", "github", "docker", "kubernetes",
    "aws", "azure", "gcp", "rest", "api", "graphql", "figma", "agile",
    "scrum", "linux", "excel", "tableau", "power bi"
  ];

  const detectedSkills = commonSkills.filter((skill) =>
    normalized.includes(skill)
  );

  // Transparent 100-point CareerFlow score.
  let atsStructure = 0; // 25
  atsStructure += hasEmail ? 4 : 0;
  atsStructure += hasPhone ? 3 : 0;
  atsStructure += sections.skills ? 4 : 0;
  atsStructure += sections.education ? 4 : 0;
  atsStructure += sections.experience || sections.projects ? 5 : 0;
  atsStructure += sections.summary ? 2 : 0;
  atsStructure += wordCount >= 250 && wordCount <= 1100 ? 3 : 0;

  let contentQuality = 0; // 25
  contentQuality += Math.min(actionWordCount, 6) * 2;
  contentQuality += Math.min(quantifiedAchievementCount, 4) * 2;
  contentQuality += hasDates ? 3 : 0;
  contentQuality += wordCount >= 300 && wordCount <= 900 ? 2 : 0;
  contentQuality += sections.summary ? 2 : 0;
  contentQuality = Math.min(contentQuality, 25);

  let skillsScoreRaw = 0; // 20
  skillsScoreRaw += sections.skills ? 6 : 0;
  skillsScoreRaw += Math.min(detectedSkills.length, 10);
  skillsScoreRaw += detectedSkills.length >= 5 ? 4 : 0;
  skillsScoreRaw = Math.min(skillsScoreRaw, 20);

  let experienceScoreRaw = 0; // 20
  experienceScoreRaw += sections.experience ? 8 : 0;
  experienceScoreRaw += sections.projects ? 5 : 0;
  experienceScoreRaw += hasDates ? 2 : 0;
  experienceScoreRaw += Math.min(actionWordCount, 5);
  experienceScoreRaw = Math.min(experienceScoreRaw, 20);

  let completenessScore = 0; // 10
  completenessScore += hasEmail ? 1 : 0;
  completenessScore += hasPhone ? 1 : 0;
  completenessScore += sections.education ? 2 : 0;
  completenessScore += sections.skills ? 2 : 0;
  completenessScore += sections.experience || sections.projects ? 2 : 0;
  completenessScore += sections.summary ? 1 : 0;
  completenessScore += sections.certifications ? 1 : 0;
  completenessScore = Math.min(completenessScore, 10);

  const overallScore =
    atsStructure +
    contentQuality +
    skillsScoreRaw +
    experienceScoreRaw +
    completenessScore;

  const strengths = [];
  const issues = [];

  if (hasEmail && hasPhone) strengths.push("Contact details are clearly detectable");
  else issues.push("Make email and phone number easy to find");

  if (sections.skills) strengths.push("Dedicated skills section detected");
  else issues.push("Add a clear Skills or Technical Skills section");

  if (sections.education) strengths.push("Education section detected");
  else issues.push("Add an Education section");

  if (sections.experience) strengths.push("Experience section detected");
  else if (sections.projects) strengths.push("Projects provide practical experience evidence");
  else issues.push("Add experience, internships, or strong project work");

  if (detectedSkills.length >= 5) strengths.push(`${detectedSkills.length} relevant skills detected`);
  else issues.push("List more relevant technical or role-specific skills");

  if (actionWordCount >= 4) strengths.push("Uses strong action verbs");
  else issues.push("Start more bullets with strong action verbs");

  if (quantifiedAchievementCount >= 2) strengths.push("Includes measurable achievements");
  else issues.push("Add measurable impact such as percentages, counts, or time saved");

  if (wordCount < 250) issues.push("Resume may be too short to show enough evidence");
  else if (wordCount > 1100) issues.push("Resume may be too long; prioritize the most relevant content");
  else strengths.push("Resume length is within a practical range");

  return {
    overallScore,
    atsReadiness: Math.round((atsStructure / 25) * 100),
    skillsScore: Math.round((skillsScoreRaw / 20) * 100),
    experienceScore: Math.round((experienceScoreRaw / 20) * 100),
    formattingScore: Math.round(((atsStructure + completenessScore) / 35) * 100),
    wordCount,
    breakdown: {
      atsStructure,
      contentQuality,
      skillsScore: skillsScoreRaw,
      experienceScore: experienceScoreRaw,
      completenessScore,
    },
    detectedSkills,
    strengths,
    issues,
    analyzedAt: new Date().toISOString(),
  };
}
function calculateJobMatch() {
  if (!analysisResult || !jobDescription.trim()) {
    return;
  }

  const jd = jobDescription.toLowerCase();

  const skillKeywords = [
    "javascript",
    "typescript",
    "react",
    "node",
    "node.js",
    "python",
    "java",
    "c#",
    "c++",
    "html",
    "css",
    "sql",
    "mysql",
    "postgresql",
    "mongodb",
    "django",
    "flask",
    "spring",
    "git",
    "github",
    "docker",
    "kubernetes",
    "aws",
    "azure",
    "gcp",
    "rest",
    "api",
    "graphql",
    "agile",
    "scrum",
    "linux",
    "figma",
    "tableau",
    "power bi",
  ];

  const requirementKeywords = [
    "communication",
    "problem solving",
    "teamwork",
    "collaboration",
    "debugging",
    "testing",
    "deployment",
    "frontend",
    "backend",
    "full stack",
    "full-stack",
    "web development",
    "software development",
    "database",
    "object oriented",
    "oop",
  ];

  const requiredSkills = skillKeywords.filter((skill) =>
    jd.includes(skill)
  );

  const requiredRequirements = requirementKeywords.filter((item) =>
    jd.includes(item)
  );

  const resumeSkills = analysisResult.detectedSkills || [];

  const matchedSkills = requiredSkills.filter((skill) =>
    resumeSkills.includes(skill)
  );

  const missingSkills = requiredSkills.filter(
    (skill) => !resumeSkills.includes(skill)
  );

  const resumeTextSignals = [
    ...(analysisResult.strengths || []),
    ...(analysisResult.detectedSkills || []),
  ]
    .join(" ")
    .toLowerCase();

  const matchedRequirements = requiredRequirements.filter((item) =>
    resumeTextSignals.includes(item)
  );

  const missingRequirements = requiredRequirements.filter(
    (item) => !resumeTextSignals.includes(item)
  );

  const totalRequirements =
    requiredSkills.length + requiredRequirements.length;

  const totalMatched =
    matchedSkills.length + matchedRequirements.length;

  const matchPercentage =
    totalRequirements > 0
      ? Math.round(
          (totalMatched / totalRequirements) * 100
        )
      : 0;

  setJobMatch({
    matchPercentage,
    matchedSkills,
    missingSkills,
    matchedRequirements,
    missingRequirements,
    totalRequirements,
  });
}

function getMatchLabel(score) {
  if (score >= 80) return "Strong Match";
  if (score >= 60) return "Good Match";
  if (score >= 40) return "Moderate Match";
  return "Low Match";
}
function getJobRecommendations() {
  if (!jobMatch || !analysisResult) return [];

  const recommendations = [];

  if (jobMatch.missingSkills?.length > 0) {
    jobMatch.missingSkills.slice(0, 4).forEach((skill) => {
      recommendations.push({
        title: `Missing: ${skill}`,
        text: `This role mentions ${skill}, but it wasn't detected in your resume. Add it only if you genuinely have experience with it.`,
      });
    });
  }

  if (jobMatch.missingRequirements?.includes("testing")) {
    recommendations.push({
      title: "Show testing experience",
      text: "If applicable, mention how you tested your applications, fixed bugs, or improved reliability.",
    });
  }

  if (jobMatch.missingRequirements?.includes("collaboration")) {
    recommendations.push({
      title: "Highlight collaboration",
      text: "If applicable, show where you worked with teammates, designers, developers, or other stakeholders.",
    });
  }

  if (jobMatch.missingRequirements?.includes("problem solving")) {
    recommendations.push({
      title: "Show problem-solving",
      text: "Describe a real technical problem you solved and what improved because of your solution.",
    });
  }

  if (
    analysisResult.issues?.some((issue) =>
      issue.toLowerCase().includes("measurable")
    )
  ) {
    recommendations.push({
      title: "Add measurable impact",
      text: "Where possible, support achievements with real numbers such as performance improvements, users served, time saved, or defects reduced.",
    });
  }

  return recommendations.slice(0, 6);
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
    <div className="resume-shell">
      <aside className="resume-sidebar">
        <div className="resume-brand">
          <div className="resume-brand__logo">CF</div>

          <div>
            <h2>CareerFlow</h2>
            <p>Your career, our AI</p>
          </div>
        </div>

        <nav className="resume-nav">
          <Link to="/dashboard">
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </Link>

          <Link to="/applications">
            <BriefcaseBusiness size={19} />
            <span>Applications</span>
          </Link>

          <Link
            to="/resume-analyzer"
            className="resume-nav__active"
          >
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

          <div className="resume-nav__divider" />

          <Link to="/analytics">
            <PieChart size={19} />
            <span>Analytics</span>
          </Link>

          <Link to="/settings">
            <Settings size={19} />
            <span>Settings</span>
          </Link>
        </nav>

        <div className="resume-sidebar__bottom">
          <Link
          to="/settings"
          className="resume-profile">
            <div className="resume-profile__avatar">
              {user.name.charAt(0).toUpperCase()}
            </div>

            <div className="resume-profile__text">
              <strong>{user.name}</strong>
              <span>{user.role}</span>
            </div>

            <ChevronDown size={18} />
          </Link>
        </div>
      </aside>
     
      <main className="resume-main">
        <section className="resume-topbar">
          <div>
            <h1>Resume Analyzer</h1>
            <p>Get clear feedback before sending your resume.</p>
          </div>

        <div className="resume-topbar__actions">

  {/* SEARCH */}

  <form
    className="resume-search"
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


  {/* NOTIFICATION */}

  <div className="resume-notification-wrap">

    <button
      type="button"
      className="resume-round-button"
      onClick={() =>
        setShowNotifications(
          (current) => !current
        )
      }
      aria-label="Notifications"
    >
      <Bell size={19} />
    </button>

    {showNotifications && (
      <div className="resume-notification-menu">

        <strong>
          Notifications
        </strong>

        <p>
          No new notifications yet.
        </p>

      </div>
    )}

  </div>


  {/* AI COACH */}

  <button
    type="button"
    className="resume-round-button resume-round-button--ai"
    onClick={() =>
      navigate("/ai-coach")
    }
    aria-label="AI Coach"
  >
    <Sparkles size={19} />
  </button>


  {/* USER */}

  <div
    className="resume-user-dot"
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

        <section className="resume-top-grid">
          <article className="resume-card resume-upload-card">
            <div className="resume-card__title">
              <div className="resume-title-icon resume-title-icon--blue">
                <FileText size={20} />
              </div>

              <h2>Upload Resume</h2>
            </div>

            <label
  className={`resume-dropzone ${
    selectedFile ? "resume-dropzone--selected" : ""
  }`}
>
  <input
    type="file"
    accept=".pdf,.docx"
    onChange={handleFileChange}
  />

  {selectedFile ? (
    <div className="resume-selected-file">
      <div className="resume-selected-file__icon">
        <FileText size={28} />
      </div>

      <div className="resume-selected-file__info">
        <strong>{fileName}</strong>

        <span>
          {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
        </span>

        <small>Ready to analyze</small>
      </div>

      <button
        type="button"
        className="resume-selected-file__remove"
        onClick={handleRemoveFile}
        aria-label="Remove resume"
      >
        <X size={18} />
      </button>
    </div>
  ) : (
    <>
      <div className="resume-dropzone__icon">
        <Upload size={36} />
      </div>

      <strong>Drag & drop your resume here</strong>

      <span>PDF or DOCX (Max 10MB)</span>

      <small>or click to browse</small>
    </>
  )}
</label>
            {fileError && (
                <div className="resume-file-error">
                    {fileError}
                </div>
            )}

           <button
  type="button"
  className="resume-analyze-button"
  disabled={!fileName || isAnalyzing}
  onClick={handleAnalyze}
>
  <Sparkles size={17} />

  {isAnalyzing ? "Analyzing..." : "Analyze Resume"}
</button>

{analysisError && (
  <div className="resume-file-error">
    {analysisError}
  </div>
)}
            <div className="resume-security">
              <Lock size={14} />
              <span>
                Your file is secure and private. It will not be shared.
              </span>
            </div>
          </article>

          <article className="resume-card resume-score-card">
            <div className="resume-card__title">
              <div className="resume-title-icon resume-title-icon--orange">
                <FileText size={20} />
              </div>

              <h2>Resume Score</h2>
            </div>

           <div className="resume-score-empty">
  <div
    className="resume-score-ring"
    style={{
      background: analysisResult
        ? `
          radial-gradient(circle, white 67%, transparent 69%),
          conic-gradient(
            #f4b64d 0 ${analysisResult.overallScore}%,
            #f4ead8 ${analysisResult.overallScore}% 100%
          )
        `
        : `
          radial-gradient(circle, white 67%, transparent 69%),
          conic-gradient(#f4ead8 0 100%)
        `,
    }}
  >
    <span>
      {analysisResult ? `${analysisResult.overallScore}%` : "—"}
    </span>
  </div>

  <h3>
    {analysisResult
      ? "Resume analyzed"
      : "Not analyzed yet"}
  </h3>

  <p>
    {analysisResult
      ? `${analysisResult.wordCount} words detected in your resume.`
      : "Upload and analyze your resume to see your overall score."}
  </p>
</div>
{analysisResult && (
  <div className="resume-score-breakdown">
    <h3>Score Breakdown</h3>

    <div className="resume-score-breakdown__item">
      <div>
        <span>ATS Structure</span>
        <strong>
          {analysisResult.breakdown.atsStructure}/25
        </strong>
      </div>

      <div className="resume-breakdown-bar">
        <span
          style={{
            width: `${
              (analysisResult.breakdown.atsStructure / 25) * 100
            }%`,
          }}
        />
      </div>
    </div>

    <div className="resume-score-breakdown__item">
      <div>
        <span>Content Quality</span>
        <strong>
          {analysisResult.breakdown.contentQuality}/25
        </strong>
      </div>

      <div className="resume-breakdown-bar">
        <span
          style={{
            width: `${
              (analysisResult.breakdown.contentQuality / 25) * 100
            }%`,
          }}
        />
      </div>
    </div>

    <div className="resume-score-breakdown__item">
      <div>
        <span>Skills</span>
        <strong>
          {analysisResult.breakdown.skillsScore}/20
        </strong>
      </div>

      <div className="resume-breakdown-bar">
        <span
          style={{
            width: `${
              (analysisResult.breakdown.skillsScore / 20) * 100
            }%`,
          }}
        />
      </div>
    </div>

    <div className="resume-score-breakdown__item">
      <div>
        <span>Experience & Projects</span>
        <strong>
          {analysisResult.breakdown.experienceScore}/20
        </strong>
      </div>

      <div className="resume-breakdown-bar">
        <span
          style={{
            width: `${
              (analysisResult.breakdown.experienceScore / 20) *
              100
            }%`,
          }}
        />
      </div>
    </div>

    <div className="resume-score-breakdown__item">
      <div>
        <span>Completeness</span>
        <strong>
          {analysisResult.breakdown.completenessScore}/10
        </strong>
      </div>

      <div className="resume-breakdown-bar">
        <span
          style={{
            width: `${
              (analysisResult.breakdown.completenessScore / 10) *
              100
            }%`,
          }}
        />
      </div>
    </div>
  </div>
)}
          </article>
        </section>

        <section className="resume-card resume-insights-card">
          <div className="resume-card__title">
            <div className="resume-title-icon resume-title-icon--purple">
              <PieChart size={20} />
            </div>

            <h2>Resume Insights</h2>
          </div>

          <div className="resume-insights-grid">
            <article className="resume-insight resume-insight--blue">
              <div className="resume-insight__icon">
                <ShieldCheck size={23} />
              </div>

              <h3>ATS Readiness</h3>
             <strong>
  {analysisResult
    ? `${analysisResult.atsReadiness}%`
    : "—"}
</strong>

<span>
  {analysisResult
    ? "ATS structure score"
    : "Not analyzed yet"}
</span>
            </article>

            <article className="resume-insight resume-insight--green">
              <div className="resume-insight__icon">
                <Star size={23} />
              </div>

              <h3>Skills Match</h3>
              <strong>
  {analysisResult
    ? `${analysisResult.skillsScore}%`
    : "—"}
</strong>

<span>
  {analysisResult
    ? "Skills coverage"
    : "Not analyzed yet"}
</span>
            </article>

            <article className="resume-insight resume-insight--purple">
              <div className="resume-insight__icon">
                <Briefcase size={23} />
              </div>

              <h3>Experience</h3>
             <strong>
  {analysisResult
    ? `${analysisResult.experienceScore}%`
    : "—"}
</strong>

<span>
  {analysisResult
    ? "Experience quality"
    : "Not analyzed yet"}
</span>
            </article>

            <article className="resume-insight resume-insight--orange">
              <div className="resume-insight__icon">
                <ListChecks size={23} />
              </div>

              <h3>Formatting</h3>
              <strong>
  {analysisResult
    ? `${analysisResult.formattingScore}%`
    : "—"}
</strong>

<span>
  {analysisResult
    ? "Resume structure"
    : "Not analyzed yet"}
</span>
            </article>
          </div>

         {analysisResult ? (
  <div className="resume-feedback-grid">
    <div className="resume-feedback resume-feedback--good">
      <h3>Strengths</h3>

      {analysisResult.strengths.length > 0 ? (
        analysisResult.strengths.map((item) => (
          <div
            className="resume-feedback__item"
            key={item}
          >
            <CheckCircle2 size={16} />
            <span>{item}</span>
          </div>
        ))
      ) : (
        <p>No strong signals detected yet.</p>
      )}
    </div>

    <div className="resume-feedback resume-feedback--issue">
      <h3>Improve</h3>

      {analysisResult.issues.length > 0 ? (
        analysisResult.issues.map((item) => (
          <div
            className="resume-feedback__item"
            key={item}
          >
            <AlertCircle size={16} />
            <span>{item}</span>
          </div>
        ))
      ) : (
        <p>No major issues detected.</p>
      )}
    </div>
  </div>
) : (
  <div className="resume-insights-empty">
    <Info size={17} />

    <span>
      Upload and analyze your resume to see detailed feedback and
      improvement suggestions.
    </span>
  </div>
)}
        </section>
        <section className="resume-card resume-job-match-card">
  <div className="resume-card__title">
    <div className="resume-title-icon resume-title-icon--blue">
      <BriefcaseBusiness size={20} />
    </div>

    <h2>Job Description Match</h2>
  </div>

  <p className="resume-job-match__intro">
    Paste a job description to see how well your resume matches the role.
  </p>

  <textarea
    value={jobDescription}
    onChange={(event) => {
      setJobDescription(event.target.value);
      setJobMatch(null);
    }}
    placeholder="Paste the job description here..."
  />

  <button
    type="button"
    className="resume-match-button"
    disabled={!analysisResult || !jobDescription.trim()}
    onClick={calculateJobMatch}
  >
    <Sparkles size={17} />
    Check Match
  </button>

  {!analysisResult && (
    <div className="resume-job-match__notice">
      Analyze your resume first before checking job match.
    </div>
  )}

  {jobMatch && (
    <div className="resume-job-match__result">
     <div className="resume-job-match__score">
  <strong>{jobMatch.matchPercentage}%</strong>

  <span>Job Match</span>

  <div
    className={`resume-match-label resume-match-label--${getMatchLabel(
      jobMatch.matchPercentage
    )
      .toLowerCase()
      .replaceAll(" ", "-")}`}
  >
    {getMatchLabel(jobMatch.matchPercentage)}
  </div>
</div>

      <div className="resume-job-match__details">
        <div>
          <h3>Matched Skills</h3>

          {jobMatch.matchedSkills.length > 0 ? (
            <div className="resume-skill-tags">
              {jobMatch.matchedSkills.map((skill) => (
                <span key={skill}>{skill}</span>
              ))}
            </div>
          ) : (
            <p>No matching skills detected.</p>
          )}
        </div>

        <div>
          <h3>Missing Skills</h3>

          {jobMatch.missingSkills.length > 0 ? (
            <div className="resume-skill-tags resume-skill-tags--missing">
              {jobMatch.missingSkills.map((skill) => (
                <span key={skill}>{skill}</span>
              ))}
            </div>
            
          ) : (
            <p>No missing detected skills.</p>
          )}
        </div>
        <div>
  <h3>Matched Requirements</h3>

  {jobMatch.matchedRequirements.length > 0 ? (
    <div className="resume-skill-tags">
      {jobMatch.matchedRequirements.map((item) => (
        <span key={item}>{item}</span>
      ))}
    </div>
  ) : (
    <p>No additional requirements matched.</p>
  )}
</div>

<div>
  <h3>Missing Requirements</h3>

  {jobMatch.missingRequirements.length > 0 ? (
    <div className="resume-skill-tags resume-skill-tags--missing">
      {jobMatch.missingRequirements.map((item) => (
        <span key={item}>{item}</span>
      ))}
    </div>
  ) : (
    <p>No missing requirements detected.</p>
  )}
</div>
<div className="resume-match-recommendations">
  <div className="resume-match-recommendations__header">
    <Sparkles size={17} />

    <div>
      <h3>How to Improve Your Match</h3>
      <p>
        Suggestions based on your resume and this job description.
      </p>
    </div>
  </div>

  <div className="resume-match-recommendations__list">
    {getJobRecommendations().length > 0 ? (
      getJobRecommendations().map((item, index) => (
        <div
          className="resume-match-recommendation"
          key={`${item.title}-${index}`}
        >
          <span className="resume-match-recommendation__number">
            {String(index + 1).padStart(2, "0")}
          </span>

          <div>
            <h4>{item.title}</h4>
            <p>{item.text}</p>
          </div>
        </div>
      ))
    ) : (
      <p className="resume-match-recommendations__empty">
        Your resume covers the main requirements we detected.
      </p>
    )}
  </div>
</div>
      </div>
    </div>
    
  )}
</section>
      </main>
    </div>
  );
}
export default ResumeAnalyzer;