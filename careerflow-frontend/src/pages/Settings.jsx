import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../api";

import {
  LayoutDashboard,
  BriefcaseBusiness,
  FileText,
  Sparkles,
  CalendarDays,
  PieChart,
  Settings as SettingsIcon,
  ChevronDown,
  Bell,
  User,
  Mail,
  Briefcase,
  SlidersHorizontal,
  Globe2,
  Video,
  Palette,
  Sun,
  Moon,
  Monitor,
  Database,
  Trash2,
  RotateCcw,
  LogOut,
} from "lucide-react";

import "./Settings.css";

function Settings() {
    const [showNotifications, setShowNotifications] =
  useState(false);
     const navigate = useNavigate();
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem("careerflow-user");

    if (!saved) {
      return {
        name: "User",
        email: "",
        role: "Job Seeker",
      };
    }

    try {
      const parsed = JSON.parse(saved);

      return {
        name: parsed.name || "User",
        email: parsed.email || "",
        role: parsed.role || "Job Seeker",
      };
    } catch {
      return {
        name: "User",
        email: "",
        role: "Job Seeker",
      };
    }
  });

 useEffect(() => {
  async function loadProfile() {
    const token = localStorage.getItem(
      "careerflow-token"
    );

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
          "Failed to load profile"
        );
      }

      const data = await response.json();

      const loadedProfile = {
        name: data.name || "User",
        email: data.email || "",
        role: data.role || "Job Seeker",
      };

      setProfile(loadedProfile);

      localStorage.setItem(
        "careerflow-user",
        JSON.stringify(loadedProfile)
      );
    } catch (error) {
      console.error(
        "Profile load failed:",
        error
      );
    }
  }

  loadProfile();
}, []);


useEffect(() => {
  async function loadPreferences() {
    const token = localStorage.getItem(
      "careerflow-token"
    );

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/preferences/`,
        {
          headers: {
            Authorization: `Token ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          "Failed to load preferences"
        );
      }

      const data = await response.json();

      setPreferences(data);

      localStorage.setItem(
        "careerflow-preferences",
        JSON.stringify(data)
      );
    } catch (error) {
      console.error(
        "Preference load failed:",
        error
      );
    }
  }

  loadPreferences();
}, []);

  const [preferences, setPreferences] = useState(() => {
    const saved = localStorage.getItem(
      "careerflow-preferences"
    );

    if (!saved) {
      return {
        jobSource: "LinkedIn",
        interviewType: "Technical Interview",
      };
    }

    try {
      const parsed = JSON.parse(saved);

      return {
        jobSource:
          parsed.jobSource || "LinkedIn",

        interviewType:
          parsed.interviewType ||
          "Technical Interview",
      };
    } catch {
      return {
        jobSource: "LinkedIn",
        interviewType: "Technical Interview",
      };
    }
  });
 

  const [message, setMessage] = useState("");

  const initial =
    profile.name?.charAt(0).toUpperCase() || "U";


  function showMessage(text) {
    setMessage(text);

    window.setTimeout(() => {
      setMessage("");
    }, 2500);
  }


  function handleProfileChange(event) {
    const { name, value } = event.target;

    setProfile((current) => ({
      ...current,
      [name]: value,
    }));
  }


  function handlePreferenceChange(event) {
    const { name, value } = event.target;

    setPreferences((current) => ({
      ...current,
      [name]: value,
    }));
  }


 async function saveProfile() {
  const token = localStorage.getItem(
    "careerflow-token"
  );
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/profile/`,
      {
        method: "PUT",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },

        body: JSON.stringify(profile),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      showMessage(
        data.message ||
        "Could not save profile."
      );

      return;
    }

    const updatedProfile = {
      name: data.name || profile.name,
      email: data.email || profile.email,
      role: data.role || profile.role,
    };

    setProfile(updatedProfile);

    localStorage.setItem(
      "careerflow-user",
      JSON.stringify(updatedProfile)
    );

    showMessage(
      "Profile saved successfully."
    );
  } catch (error) {
    console.error(
      "Profile save failed:",
      error
    );

    showMessage(
      "Could not connect to backend."
    );
  }
}

  async function savePreferences() {
    const token = localStorage.getItem(
  "careerflow-token"
);
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/preferences/`,
      {
        method: "PUT",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },

        body: JSON.stringify(preferences),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      showMessage(
        data.message ||
        "Could not save preferences."
      );

      return;
    }

    setPreferences(data);

    localStorage.setItem(
      "careerflow-preferences",
      JSON.stringify(data)
    );

    showMessage(
      "Preferences saved successfully."
    );
  } catch (error) {
    console.error(
      "Preference save failed:",
      error
    );

    showMessage(
      "Could not connect to backend."
    );
  }
}


 async function clearCareerFlowData() {
  const token = localStorage.getItem(
    "careerflow-token"
  );

  const confirmed = window.confirm(
    "Clear CareerFlow activity data? Applications, interviews, resume analysis and AI Coach history will be removed."
  );

  if (!confirmed) return;

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/clear-data/`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Token ${token}`,
        },
      }
    );

    let data = {};

    try {
      data = await response.json();
    } catch {
      data = {};
    }

    if (!response.ok) {
      console.error(
        "Clear data API error:",
        response.status,
        data
      );

      showMessage(
        data.message ||
          `Could not clear CareerFlow data (${response.status}).`
      );

      return;
    }

    const keysToRemove = [
      "careerflow-applications",
      "careerflow-interviews",
      "careerflow-mock-interviews",
      "careerflow-resume-analysis",
      "careerflow-resume-history",
      "careerflow-ai-chat-history",
      "careerflow-ai-messages",
    ];

    keysToRemove.forEach((key) => {
      localStorage.removeItem(key);
    });

    showMessage(
      data.message ||
        "CareerFlow activity data cleared."
    );
  } catch (error) {
    console.error(
      "Clear data request failed:",
      error
    );

    showMessage(
      "Could not connect to backend."
    );
  }
}


  async function resetCareerFlow() {
    const token = localStorage.getItem(
  "careerflow-token"
);
  const confirmed = window.confirm(
    "Reset CareerFlow completely? This removes your profile, preferences, applications, interviews and resume analysis."
  );

  if (!confirmed) return;

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/reset-account/`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Token ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      showMessage(
        data.message ||
        "Could not reset CareerFlow."
      );
      return;
    }

    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith("careerflow-")) {
        localStorage.removeItem(key);
      }
    });

    navigate("/signup", {
      replace: true,
    });
  } catch (error) {
    console.error(
      "Reset failed:",
      error
    );

    showMessage(
      "Could not connect to backend."
    );
  }
}
function handleLogout() {
  localStorage.removeItem(
    "careerflow-token"
  );

  localStorage.removeItem(
    "careerflow-user"
  );

  localStorage.removeItem(
    "careerflow-authenticated"
  );

    localStorage.removeItem(
    "careerflow-resume-analysis"
  );

  localStorage.removeItem(
    "careerflow-resume-history"
  );

  navigate("/login", {
    replace: true,
  });
}
  
  return (
    <div className="settings-page">

      {/* =========================
          SIDEBAR
         ========================= */}

      <aside className="settings-sidebar">

        <div className="settings-brand">

          <div className="settings-brand-logo">
            CF
          </div>

          <div>
            <h2>CareerFlow</h2>

            <p>
              Your career, our AI
            </p>
          </div>

        </div>


        <nav className="settings-nav">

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


          <Link to="/interviews">
            <CalendarDays size={19} />
            <span>Interviews</span>
          </Link>


          <div className="settings-nav-divider" />


          <Link to="/analytics">
            <PieChart size={19} />
            <span>Analytics</span>
          </Link>


          <Link
            to="/settings"
            className="settings-nav-active"
          >
            <SettingsIcon size={19} />
            <span>Settings</span>
          </Link>

        </nav>


        <div className="settings-sidebar-bottom">

          <button
            type="button"
            className="settings-logout"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            Log out
          </button>

<Link
  to="/settings"
  className="settings-sidebar-profile"
>
  <div className="settings-sidebar-avatar">
    {initial}
  </div>

  <div>
    <strong>
      {profile.name || "User"}
    </strong>

    <span>
      {profile.role || "Job Seeker"}
    </span>
  </div>

  <ChevronDown size={17} />
</Link>
        </div>

      </aside>


      {/* =========================
          MAIN
         ========================= */}

      <main className="settings-main">

        {/* TOPBAR */}

        <section className="settings-topbar">

          <div>

            <h1>
              Settings
            </h1>

            <p>
              Manage your profile,
              preferences and application
              data.
            </p>

          </div>


          <div className="settings-user-actions">

           <div className="settings-notification-wrap">

  <button
    type="button"
    className="settings-notification-button"
    aria-label="Notifications"
    onClick={() =>
      setShowNotifications(
        (current) => !current
      )
    }
  >
    <Bell size={20} />
    <span />
  </button>

  {showNotifications && (
    <div className="settings-notification-menu">

      <strong>
        Notifications
      </strong>

      <p>
        No new notifications yet.
      </p>

    </div>
  )}

</div>


            <div className="settings-user-avatar">
              {initial}
            </div>


            <div className="settings-user-info">

              <strong>
                {profile.name || "User"}
              </strong>

              <span>
                {profile.role || "Job Seeker"}
              </span>

            </div>


            <ChevronDown size={18} />

          </div>

        </section>


        {/* MESSAGE */}

        {message && (
          <div className="settings-toast">
            {message}
          </div>
        )}


        {/* =========================
            PROFILE
           ========================= */}

        <section className="settings-card">

          <div className="settings-card-heading">

            <div
              className="
                settings-heading-icon
                settings-heading-profile
              "
            >
              <User size={24} />
            </div>


            <div>

              <h2>
                Profile
              </h2>

              <p>
                Update your personal
                information.
              </p>

            </div>

          </div>


          <div className="settings-profile-grid">

            <label>

              <span>
                Full Name
              </span>


              <div className="settings-input">

                <User size={18} />


                <input
                  type="text"
                  name="name"
                  value={profile.name}
                  onChange={
                    handleProfileChange
                  }
                  placeholder="Your name"
                />

              </div>

            </label>


            <label>

              <span>
                Email
              </span>


              <div className="settings-input">

                <Mail size={18} />


                <input
                  type="email"
                  name="email"
                  value={profile.email}
                  onChange={
                    handleProfileChange
                  }
                  placeholder="you@example.com"
                />

              </div>

            </label>

          </div>


          <label className="settings-full-field">

            <span>
              Role
            </span>


            <div className="settings-input">

              <Briefcase size={18} />


              <select
                name="role"
                value={profile.role}
                onChange={
                  handleProfileChange
                }
              >
                <option>
                  Job Seeker
                </option>

                <option>
                  Student
                </option>

                <option>
                  Software Developer
                </option>

                <option>
                  Full Stack Developer
                </option>

                <option>
                  Frontend Developer
                </option>

                <option>
                  Backend Developer
                </option>
              </select>

            </div>

          </label>


          <div className="settings-save-row">

            <button
              type="button"
              className="settings-save-button"
              onClick={saveProfile}
            >
              Save Changes
            </button>

          </div>

        </section>


        {/* =========================
            PREFERENCES
           ========================= */}

        <section className="settings-card">

          <div className="settings-card-heading">

            <div
              className="
                settings-heading-icon
                settings-heading-preferences
              "
            >
              <SlidersHorizontal size={24} />
            </div>


            <div>

              <h2>
                Preferences
              </h2>

              <p>
                Set your defaults for
                faster workflows.
              </p>

            </div>

          </div>


          <div className="settings-preference-row">

            <label>
              Default Job Source
            </label>


            <div className="settings-select">

              <Globe2 size={18} />


              <select
                name="jobSource"
                value={
                  preferences.jobSource
                }
                onChange={
                  handlePreferenceChange
                }
              >
                <option>
                  LinkedIn
                </option>

                <option>
                  Naukri
                </option>

                <option>
                  Company Careers
                </option>

                <option>
                  Referral
                </option>

                <option>
                  Indeed
                </option>

                <option>
                  Other
                </option>
              </select>

            </div>

          </div>


          <div className="settings-preference-row">

            <label>
              Default Interview Type
            </label>


            <div className="settings-select">

              <Video size={18} />


              <select
                name="interviewType"
                value={
                  preferences.interviewType
                }
                onChange={
                  handlePreferenceChange
                }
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

            </div>

          </div>


          <div className="settings-save-row">

            <button
              type="button"
              className="
                settings-save-button
                settings-save-purple
              "
              onClick={
                savePreferences
              }
            >
              Save Changes
            </button>

          </div>

        </section>


        {/* =========================
            APPEARANCE
           ========================= */}

        <section className="settings-card">

          <div className="settings-card-heading">

            <div
              className="
                settings-heading-icon
                settings-heading-appearance
              "
            >
              <Palette size={24} />
            </div>


            <div>

              <h2>
                Appearance
              </h2>

              <p>
                Choose how CareerFlow
                looks for you.
              </p>

            </div>

          </div>


          <div className="settings-theme-grid">


            {/* LIGHT */}

            <button
              type="button"
              className="
                settings-theme-card
                settings-theme-active
              "
            >

              <span className="settings-radio" />

              <Sun size={36} />

              <strong>
                Light
              </strong>

              <small>
                Clean and bright
                experience
              </small>

            </button>


            {/* DARK */}

            <button
              type="button"
              className="settings-theme-card"
            >

              <span className="settings-radio" />

              <Moon size={36} />

              <strong>
                Dark
              </strong>

              <small>
                Coming soon
              </small>

            </button>


            {/* SYSTEM */}

            <button
              type="button"
              className="settings-theme-card"
            >

              <span className="settings-radio" />

              <Monitor size={36} />

              <strong>
                System
              </strong>

              <small>
                Coming soon
              </small>

            </button>

          </div>

        </section>


        {/* =========================
            MANAGE DATA
           ========================= */}

        <section
          className="
            settings-card
            settings-manage-card
          "
        >

          <div className="settings-card-heading">

            <div
              className="
                settings-heading-icon
                settings-heading-data
              "
            >
              <Database size={24} />
            </div>


            <div>

              <h2>
                Manage Data
              </h2>

              <p>
                Clear or reset data stored
                in this browser.
              </p>

            </div>

          </div>


          {/* CLEAR DATA */}

          <div className="settings-danger-row">

            <div className="settings-danger-icon">
              <Trash2 size={21} />
            </div>


            <div className="settings-danger-copy">

              <strong>
                Clear CareerFlow Data
              </strong>


              <p>
                Remove applications,
                interviews, resume analysis
                and AI conversations.
                Your profile and preferences
                stay saved.
              </p>

            </div>


            <button
              type="button"
              className="settings-danger-button"
              onClick={
                clearCareerFlowData
              }
            >
              Clear Data
            </button>

          </div>


          {/* RESET */}

          <div className="settings-danger-row">

            <div className="settings-danger-icon">
              <RotateCcw size={21} />
            </div>


            <div className="settings-danger-copy">

              <strong>
                Reset CareerFlow
              </strong>


              <p>
                Remove all CareerFlow
                data, profile and
                preferences and restore
                the application to
                defaults.
              </p>

            </div>


            <button
              type="button"
              className="settings-danger-button"
              onClick={
                resetCareerFlow
              }
            >
              Reset All
            </button>

          </div>

        </section>

      </main>

    </div>
  );
}

export default Settings;