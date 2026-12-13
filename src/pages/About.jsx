import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Info,
  Check,
  Star,
  ListChecks,
  Target,
  GraduationCap,
  BrainCircuit,
  ClipboardCheck,
  Sparkles,
  Eye,
  Compass,
  Focus,
  Heart,
  ArrowRight,
  Zap,
  Mail,
  Send,
  Layers,
  Rocket,
} from "lucide-react";

import Doodle from "../Components/Doodle.jsx";
import { CONTACT_EMAIL, CONTACT_ENDPOINT } from "../utils/config.js";
import "./About.css";


const EMPTY_CONTACT = { name: "", email: "", subject: "", message: "" };
function ContactForm() {
  const [values, setValues] = useState(EMPTY_CONTACT);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);
  const [failureHref, setFailureHref] = useState("");
  const abortRef = useRef(null);
  useEffect(() => () => abortRef.current?.abort(), []);
  const validate = (v) => {
    const e = {};
    if (!v.name.trim()) e.name = "Please enter your name.";
    if (!v.email.trim()) e.email = "Please enter your email.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = "Enter a valid email address.";
    if (!v.subject.trim()) e.subject = "Please enter a subject.";
    if (!v.message.trim()) e.message = "Please write a message.";
    else if (v.message.trim().length < 10) e.message = "Message should be at least 10 characters.";
    return e;
  };
  const change = (field) => (event) => { const next = { ...values, [field]: event.target.value }; setValues(next); if (touched[field]) setErrors(validate(next)); setStatus(null); };
  const blur = (field) => () => { setTouched((old) => ({ ...old, [field]: true })); setErrors(validate(values)); };
  const field = (name, label, type = "text", placeholder = "") => <div className="contact-field"><label htmlFor={`contact-${name}`}>{label}</label><input id={`contact-${name}`} className={touched[name] && errors[name] ? "is-invalid" : ""} type={type} placeholder={placeholder} value={values[name]} onChange={change(name)} onBlur={blur(name)} aria-invalid={!!(touched[name] && errors[name])} />{touched[name] && errors[name] && <p className="form-error" role="alert">{errors[name]}</p>}</div>;
  const submit = async (event) => {
    event.preventDefault(); const found = validate(values); setErrors(found); setTouched({ name: true, email: true, subject: true, message: true });
    if (Object.keys(found).length) return;
    const payload = { name: values.name.trim(), email: values.email.trim(), subject: values.subject.trim(), message: values.message.trim() };
    const href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(payload.subject)}&body=${encodeURIComponent(`${payload.message}\n\n— ${payload.name} (${payload.email})`)}`;
    setSubmitting(true); setStatus(null); const controller = new AbortController(); abortRef.current = controller;
    const timer = setTimeout(() => controller.abort("timeout"), 15000);
    try {
      const response = await fetch(CONTACT_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ ...payload, _replyto: payload.email, _subject: `[StudySphere] ${payload.subject}` }), signal: controller.signal });
      let data = null; try { data = await response.json(); } catch { /* the reply was not JSON, that is fine */ }
      if (!response.ok || data?.ok === false || data?.error || data?.success === "false") throw new Error(data?.message || "The email service rejected the message.");
      setStatus({ type: "success", message: "Message sent! We'll get back to you soon." }); setValues(EMPTY_CONTACT); setTouched({}); setErrors({});
    } catch {
      if (controller.signal.aborted && controller.signal.reason !== "timeout") return;
      setFailureHref(href); setStatus({ type: "error", message: controller.signal.reason === "timeout" ? "Message not sent: request timed out. Please try again." : "Message not sent. Check your connection or email us directly." });
    } finally { clearTimeout(timer); setSubmitting(false); }
  };
  return <form className="contact-form" onSubmit={submit} noValidate>
    <div className="contact-input-row">{field("name", "Name", "text", "Enter your name")}{field("email", "Email", "email", "Enter your email")}</div>
    {field("subject", "Subject", "text", "What is this about?")}
    <div className="contact-field"><label htmlFor="contact-message">Message</label><textarea id="contact-message" className={touched.message && errors.message ? "is-invalid" : ""} rows={5} placeholder="Write your message..." value={values.message} onChange={change("message")} onBlur={blur("message")} aria-invalid={!!(touched.message && errors.message)} />{touched.message && errors.message && <p className="form-error" role="alert">{errors.message}</p>}</div>
    {status && <div className={`status-banner ${status.type === "error" ? "error" : "success"}`} role={status.type === "error" ? "alert" : "status"}>{status.message}{status.type === "error" && failureHref && <> <a href={failureHref}>Open email draft</a> or email {CONTACT_EMAIL}.</>}</div>}
    <button className="contact-submit" type="submit" disabled={submitting} aria-busy={submitting}>{submitting ? "Sending…" : "Send Message"}{!submitting && <Send size={16} />}</button>
  </form>;
}

/**
 * Small icon + title + description card used to showcase a feature.
 */
function FeatureCard({ icon: Icon, iconColor = "#8b5cf6", title, description, className = "" }) {
  return (
    <div className={`feature-card glass-card ${className}`}>
      {Icon && (
        <div className="feature-card-icon" style={{ color: iconColor, borderColor: `${iconColor}44`, background: `${iconColor}1a` }}>
          <Icon size={20} strokeWidth={2} />
        </div>
      )}
      <h3 className="feature-card-title">{title}</h3>
      {description && <p className="feature-card-desc">{description}</p>}
    </div>
  );
}

const WHY_CARDS = [
  {
    icon: ListChecks,
    color: "#a78bfa",
    title: "Stay Organized",
    description:
      "Plan your tasks, manage your study schedule, and know exactly what comes next.",
  },
  {
    icon: BrainCircuit,
    color: "#60a5fa",
    title: "Practice Smarter",
    description:
      "Turn your learning material into quizzes and practice questions.",
  },
  {
    icon: Target,
    color: "#34d399",
    title: "Track Progress",
    description:
      "Understand your study habits and celebrate consistent progress.",
  },
];

const JOURNEY = [
  {
    year: "2025",
    title: "The Idea",
    text: "We imagined a single place where students organize their learning.",
  },
  {
    year: "2026",
    title: "First Build",
    text: "We started turning the concept into a practical student learning platform.",
  },
  {
    year: "Today",
    title: "StudySphere",
    text: "A growing learning hub bringing study tools together in one experience.",
  },
];

const TEAM = [
  {
    name: "Charvi",
    role: "Team Member",
    bg: "linear-gradient(160deg, #7c3aed, #4c1d95)",
    text: "Turning ideas into impactful features with creativity and dedication.",
  },
  {
    name: "Aayushi",
    role: "Team Member",
    bg: "linear-gradient(160deg, #3b82f6, #1e3a8a)",
    text: "Designing smooth experiences and bringing clarity to every detail.",
  },
  {
    name: "Neelakshi",
    role: "Team Member",
    bg: "linear-gradient(160deg, #10b981, #065f46)",
    text: "Solving problems and building reliable solutions with focus and care.",
  },
];

const OBJECTIVES = [
  "Bring planning, studying, practice and progress tracking into one simple web app.",
  "Help students build a steady study habit with a Pomodoro timer, tasks and notes.",
  "Turn pasted notes into practice quizzes so students can test themselves.",
  "Show real progress using the student's own saved activity.",
];

const FEATURES = [
  { icon: ListChecks, color: "#34d399", title: "Todo List", description: "Add, edit, search, filter and sort your study tasks." },
  { icon: Focus, color: "#a78bfa", title: "Pomodoro Timer", description: "Focus and break timer with sound and notifications." },
  { icon: Sparkles, color: "#60a5fa", title: "Notes", description: "Create, edit, search and favorite your study notes." },
  { icon: BrainCircuit, color: "#f472b6", title: "Quiz Generator", description: "Make quizzes from your notes and see your score." },
  { icon: Compass, color: "#fbbf24", title: "YouTube Manager", description: "Save study videos and track which ones you finished." },
  { icon: Target, color: "#34d399", title: "Performance", description: "Charts built from your real quizzes and focus time." },
];

const BELIEVE = [
  {
    icon: Sparkles,
    color: "#a78bfa",
    title: "Keep It Simple",
    text: "Learning should feel organized, clear, and easy to manage.",
  },
  {
    icon: BrainCircuit,
    color: "#60a5fa",
    title: "Learn Smarter",
    text: "We use technology to make study sessions more meaningful.",
  },
  {
    icon: Focus,
    color: "#34d399",
    title: "Stay Focused",
    text: "Small, consistent progress can create big results.",
  },
  {
    icon: Heart,
    color: "#f472b6",
    title: "Student First",
    text: "Every feature is designed around real student needs.",
  },
];

function About() {
  return (
    <section className="page-content about-page">
      <Doodle
        type="notebook"
        size={54}
        className="blue"
        style={{ top: 4, right: 210 }}
      />

      <Doodle
        type="stars"
        size={40}
        style={{ top: 30, right: 130 }}
      />

      <div className="page-content-inner">

        {/* ================= HERO ================= */}

        <section className="about-hero">
          <div className="about-hero-text">
            <span className="eyebrow">
              <Info size={13} /> About StudySphere
            </span>

            <h1>
              We&apos;re building a
              <br />
              <span className="text-grad">smarter</span> way to learn.
            </h1>

            <p className="about-hero-desc">
              StudySphere is a student-focused learning hub designed to bring
              planning, studying, practice, and progress together in one
              simple space.
            </p>

            <div className="about-hero-badges">
              <span>
                <Check size={14} /> Organized learning
              </span>

              <span>
                <Check size={14} /> Smart study tools
              </span>

              <span>
                <Check size={14} /> Built for students
              </span>
            </div>
          </div>

          <div className="about-hero-art">
            <div className="orbit-ring" />

            <div className="orbit-badge badge-1">
              <ClipboardCheck size={18} />
            </div>

            <div className="orbit-badge badge-2">
              <Target size={18} />
            </div>

            <div className="orbit-badge badge-3">
              <BrainCircuit size={18} />
            </div>

            <div className="orbit-badge badge-4">
              <GraduationCap size={18} />
            </div>

            <div className="student-scene">
              <div className="student-scene-glow" />

              <Doodle
                type="notebook"
                size={30}
                className="scene-doodle scene-notebook"
              />

              <div className="scene-plant">
                <Doodle type="plant" size={46} />
              </div>

              <div className="scene-books">
                <Doodle type="books" size={46} />
              </div>

              <div className="scene-mug">
                <Heart size={14} />
              </div>

              <div className="scene-laptop">
                <GraduationCap size={30} className="scene-cap" />
              </div>
            </div>
          </div>
        </section>

        {/* ================= STORY + WHY ================= */}

        <section className="about-row about-row-2">

          <div className="glass-card story-card">
            <div className="story-illustration">
              <div className="story-illustration-glow" />

              <Doodle
                type="lightbulb"
                size={64}
                className="strong"
                style={{
                  position: "static",
                  opacity: 0.95,
                }}
              />

              <Doodle
                type="openBook"
                size={92}
                className="blue"
                style={{
                  position: "static",
                  opacity: 0.6,
                  marginTop: -6,
                }}
              />
            </div>

            <div className="story-text">
              <span className="eyebrow">
                <Star size={13} /> Our Story
              </span>

              <h2>
                Learning shouldn&apos;t feel overwhelming.
              </h2>

              <p>
                Students often use different tools for notes, tasks, quizzes,
                study sessions, and tracking their progress. StudySphere was
                created with a simple idea: bring these everyday learning
                activities together.
              </p>

              <p>
                Our goal is to create a calm and organized digital space where
                students can understand what they need to do, focus on what
                matters, and see how far they have come.
              </p>
            </div>
          </div>

          <div className="glass-card why-card">
            <span className="eyebrow">
              <Star size={13} /> Why StudySphere?
            </span>

            <div className="why-grid">
              {WHY_CARDS.map((c) => (
                <FeatureCard
                  key={c.title}
                  icon={c.icon}
                  iconColor={c.color}
                  title={c.title}
                  description={c.description}
                />
              ))}
            </div>
          </div>

        </section>

        {/* ================= MISSION / VISION / JOURNEY / TEAM ================= */}

        <section className="about-row about-row-4">

          <div className="glass-card mv-card">
            <span className="eyebrow">
              <Compass size={13} /> Our Mission
            </span>

            <h3>
              Make learning simpler and smarter.
            </h3>

            <p>
              We want to help students spend less time managing their learning
              and more time actually learning.
            </p>

            <Doodle
              type="target"
              size={44}
              style={{
                position: "static",
                opacity: 0.7,
                marginTop: 10,
              }}
            />
          </div>

          <div className="glass-card mv-card">
            <span className="eyebrow">
              <Eye size={13} /> Our Vision
            </span>

            <h3>
              A better learning experience for everyone.
            </h3>

            <p>
              We imagine a future where technology supports students without
              making education feel complicated.
            </p>

            <Doodle
              type="rocket"
              size={44}
              className="blue"
              style={{
                position: "static",
                opacity: 0.7,
                marginTop: 10,
              }}
            />
          </div>

          <div className="glass-card journey-card">
            <span className="eyebrow">
              <Zap size={13} /> Our Journey
            </span>

            <div className="journey-timeline">
              {JOURNEY.map((j, i) => (
                <div className="journey-step" key={j.year}>

                  <div className="journey-dot">
                    {i === JOURNEY.length - 1 ? (
                      <Star size={14} />
                    ) : (
                      <span>{i + 1}</span>
                    )}
                  </div>

                  {i < JOURNEY.length - 1 && (
                    <div className="journey-line" />
                  )}

                  <span className="journey-year">
                    {j.year}
                  </span>

                  <span className="journey-title">
                    {j.title}
                  </span>

                  <p className="journey-text">
                    {j.text}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card team-card">
            <span className="eyebrow">
              <Star size={13} /> Meet the Team
            </span>

            <div className="team-grid">
              {TEAM.map((m) => (
                <div className="team-member" key={m.name}>

                  <div
                    className="team-avatar"
                    style={{ background: m.bg }}
                  >
                    {m.name[0]}
                  </div>

                  <span className="team-name">
                    {m.name}
                  </span>

                  <span className="team-role">
                    {m.role}
                  </span>

                  <p className="team-text">
                    {m.text}
                  </p>

                </div>
              ))}
            </div>
          </div>

        </section>

        {/* ================= OBJECTIVES & FEATURES ================= */}

        <section className="about-row" aria-labelledby="objectives-title">
          <div className="glass-card">
            <span className="eyebrow">
              <Rocket size={13} /> Project Objectives
            </span>
            <h2 id="objectives-title" className="about-section-title">
              What this project aims to do
            </h2>
            <ul className="about-list">
              {OBJECTIVES.map((objective) => (
                <li key={objective}>
                  <Check size={14} aria-hidden="true" /> {objective}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="about-row" aria-labelledby="features-title">
          <div className="glass-card">
            <span className="eyebrow">
              <Layers size={13} /> Key Features
            </span>
            <h2 id="features-title" className="about-section-title">
              Everything you need in one place
            </h2>
            <div className="feature-grid">
              {FEATURES.map((feature) => (
                <FeatureCard
                  key={feature.title}
                  icon={feature.icon}
                  iconColor={feature.color}
                  title={feature.title}
                  description={feature.description}
                />
              ))}
            </div>
          </div>
        </section>



        {/* ================= WHAT WE BELIEVE + CTA ================= */}

        <section className="about-row about-row-believe">

          <div className="glass-card believe-card">
            <span className="eyebrow">
              <Star size={13} /> What We Believe
            </span>

            <div className="believe-grid">
              {BELIEVE.map((b) => {
                const Icon = b.icon;

                return (
                  <div
                    className="believe-item"
                    key={b.title}
                  >
                    <div
                      className="believe-icon"
                      style={{
                        color: b.color,
                        background: `${b.color}1a`,
                        borderColor: `${b.color}44`,
                      }}
                    >
                      <Icon size={18} />
                    </div>

                    <span className="believe-title">
                      {b.title}
                    </span>

                    <p className="believe-text">
                      {b.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="cta-card">
            <Doodle
              type="planet"
              size={40}
              style={{
                top: 16,
                right: 18,
                opacity: 0.35,
              }}
            />

            <h2>
              Your learning journey starts here.
            </h2>

            <p>
              Plan. Learn. Practice. Progress.
            </p>

            <Link to="/" className="cta-btn">
              Explore StudySphere
              <ArrowRight size={16} aria-hidden="true" />
            </Link>

            <div className="cta-avatar">
              <GraduationCap size={22} />
            </div>
          </div>

        </section>

        {/* ================= CONTACT US ================= */}

        <section className="contact-section">

          <div className="contact-card">

            {/* CONTACT INFORMATION */}

            <div className="contact-info">

              <span className="eyebrow">
                <Mail size={13} /> Contact Us
              </span>

              <h2>
                Have a question?
                <br />
                <span className="text-grad">
                  We&apos;d love to hear from you.
                </span>
              </h2>

              <p>
                Whether you have a question, suggestion, or feedback about
                StudySphere, feel free to reach out. We&apos;re always happy
                to hear from students.
              </p>

              <div className="contact-email">

                <div className="contact-icon">
                  <Mail size={18} />
                </div>

                <div>
                  <span>Email us</span>

                  <strong>
                    studysphere.studybuddy@gmail.com
                  </strong>
                </div>

              </div>

            </div>

            {/* CONTACT FORM */}

            <ContactForm />

          </div>

        </section>

      </div>
    </section>
  );
}

export default About;