import { useEffect, useRef, useState } from "react";
import {
  Sparkles,
  FileText,
  Hash,
  BarChart2,
  ListChecks,
  ClipboardEdit,
  RotateCcw,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  MinusCircle,
  Eraser,
  Info,
  Plus,
  Trash2,
} from "lucide-react";
import Doodle from "../Components/Doodle.jsx";
import PageHeader from "../Components/PageHeader.jsx";
import { useStudy } from "../hooks/useStudy.js";
import {
  generateQuizFromText,
  MIN_CHARS,
  MAX_CHARS,
  DIFFICULTIES,
  QUESTION_TYPES,
} from "../utils/quizGenerator.js";
import "./QuizGenerator.css";

// ---------- Custom hooks used only by this page ----------

// Keeps the pasted text and checks if it is long enough
function useStudyMaterial() {
  const [text, setText] = useState("");
  const [showError, setShowError] = useState(false);

  const trimmed = text.trim();
  const stats = { chars: text.length, words: trimmed ? trimmed.split(/\s+/).length : 0 };

  // Validation: work out the error message (empty string = no error)
  let error = "";
  if (trimmed.length === 0) {
    error = "Paste some study material to generate a quiz.";
  } else if (trimmed.length < MIN_CHARS) {
    error = `Add a bit more material — at least ${MIN_CHARS} characters (you have ${trimmed.length}).`;
  } else if (text.length > MAX_CHARS) {
    error = `Please keep your material under ${MAX_CHARS.toLocaleString()} characters.`;
  }

  function clear() {
    setText("");
    setShowError(false);
  }

  return { text, setText, stats, error, showError, setShowError, clear };
}

// Keeps track of the quiz that is being taken: questions, answers and score
function useQuizSession() {
  const [questions, setQuestions] = useState([]);
  const [status, setStatus] = useState("idle"); // "idle" | "running" | "finished"
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]); // chosen option number for each question (null = not answered)

  function begin(list) {
    setQuestions(list);
    setAnswers(list.map(() => null));
    setIndex(0);
    setStatus("running");
  }

  function select(optionIndex) {
    setAnswers((old) => old.map((answer, i) => (i === index ? optionIndex : answer)));
  }

  function goTo(newIndex) {
    setIndex(Math.min(Math.max(newIndex, 0), questions.length - 1));
  }

  function next() {
    goTo(index + 1);
  }

  function prev() {
    goTo(index - 1);
  }

  function finish() {
    setStatus("finished");
  }

  function retake() {
    begin(questions);
  }

  function reset() {
    setQuestions([]);
    setAnswers([]);
    setIndex(0);
    setStatus("idle");
  }

  // Score calculation: count the answers whose chosen option is marked correct
  const unanswered = answers.filter((answer) => answer === null).length;
  const score = answers.reduce((total, answer, i) => {
    const isCorrect = answer !== null && questions[i].options[answer].correct;
    return total + (isCorrect ? 1 : 0);
  }, 0);

  return { questions, status, index, answers, unanswered, score, begin, select, goTo, next, prev, finish, retake, reset };
}

function TextareaField({ label, icon: Icon, error, className = "field", inputClassName = "", ref: inputRef, ...props }) {
  const id = props.id;
  return <div className={className}>
    {label && <label htmlFor={id}>{Icon && <Icon size={14} />} {label}</label>}
    <textarea ref={inputRef} id={id} className={`${inputClassName} ${error ? "is-invalid" : ""}`.trim()} aria-invalid={error ? "true" : "false"} {...props} />
    {error && <p className="form-error" role="alert">{error}</p>}
  </div>;
}
function SelectField({ label, icon: Icon, options, className = "field", ...props }) {
  return <div className={className}><label htmlFor={props.id}>{Icon && <Icon size={14} />} {label}</label>
    <select className="select-input" {...props}>{options.map((o) => { const value = typeof o === "string" ? o : o.value; const text = typeof o === "string" ? o : o.label; return <option key={value} value={value}>{text}</option>; })}</select>
  </div>;
}

const GENERATE_DELAY_MS = 500; // brief pause so the loading state is visible

/** Left card: material, settings and the generate button (all controlled inputs). */
function StudyMaterialForm({ material, settings, onSettings, onGenerate, onClear, generating, textareaRef }) {
  const { text, setText, stats, error, showError } = material;
  const overLimit = text.length > MAX_CHARS;
  return (
    <form className="glass-card config-card st-form" onSubmit={onGenerate} noValidate>
      <TextareaField
        ref={textareaRef}
        id="study-material"
        label="Your Study Material"
        icon={FileText}
        rows={12}
        placeholder="Paste your notes, textbook content, lecture material, or programming concepts here..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        error={showError ? error : undefined}
        maxLength={MAX_CHARS + 1000}
      />

      <div className="st-meta">
        <span className={`char-count ${overLimit ? "over" : ""}`} aria-live="polite">
          {stats.words.toLocaleString()} word{stats.words === 1 ? "" : "s"} · {stats.chars.toLocaleString()} / {MAX_CHARS.toLocaleString()} characters
        </span>
        <button type="button" className="todo-ghost st-clear" onClick={onClear} disabled={text.length === 0 || generating}>
          <Eraser size={14} /> Clear Content
        </button>
      </div>

      <div className="st-selects">
        <label className="field st-question-count" htmlFor="content-question-count">
          <span className="field-label"><Hash size={15} /> Number of Questions</span>
          <input
            id="content-question-count"
            className="input-box"
            type="number"
            min="1"
            max="50"
            step="1"
            value={settings.count}
            onChange={(e) => {
              const raw = e.target.value;
              if (raw === "") { onSettings({ count: "" }); return; }
              const parsed = Number(raw);
              if (Number.isFinite(parsed)) onSettings({ count: Math.max(1, Math.min(50, Math.floor(parsed))) });
            }}
            onBlur={() => onSettings({ count: Math.max(1, Math.min(50, Number(settings.count) || 5)) })}
            required
            aria-describedby="content-question-count-help"
          />
          <small id="content-question-count-help">Enter any number from 1 to 50.</small>
        </label>
        <SelectField icon={BarChart2} label="Difficulty" value={settings.difficulty} onChange={(e) => onSettings({ difficulty: e.target.value })} options={DIFFICULTIES} />
        <SelectField icon={ListChecks} label="Question Type" value={settings.type} onChange={(e) => onSettings({ type: e.target.value })} options={QUESTION_TYPES} />
      </div>

      <p className="quiz-hint st-basic-note">
        <Info size={13} /> This is a basic, rule-based generator — not AI. It reuses sentences from your notes, so quality depends on how clearly they are written.
      </p>

      <button type="submit" className="generate-btn" disabled={generating} aria-busy={generating}>
        <Sparkles size={17} /> {generating ? "Generating…" : "Generate My Quiz"}
      </button>
    </form>
  );
}

function EmptyState({ icon: Icon = ClipboardEdit, title, children }) {
  return (
    <div className="preview-empty">
      <div className="preview-icon"><Icon size={30} /></div>
      <h4>{title}</h4>
      <p>{children}</p>
    </div>
  );
}

function Notes({ notes }) {
  if (!notes?.length) return null;
  return (
    <div className="status-banner info" role="status">
      <div>{notes.map((n) => <p key={n}>{n}</p>)}</div>
    </div>
  );
}

/** Generated questions, shown before the quiz starts (answers stay hidden). */
function QuizPreview({ draft, onStart, onRegenerate }) {
  return (
    <div className="quiz-run">
      <div className="preview-head"><h3>Preview</h3><span>{draft.questions.length} question{draft.questions.length === 1 ? "" : "s"}</span></div>
      <Notes notes={draft.notes} />
      <ol className="st-preview-list">
        {draft.questions.map((q, i) => (
          <li key={i}>
            <div className="st-preview-q">{q.q}</div>
            <ul>{q.options.map((o, j) => <li key={j}>{o.text}</li>)}</ul>
          </li>
        ))}
      </ol>
      <div className="quiz-nav">
        <button type="button" className="todo-ghost" onClick={onRegenerate}><RotateCcw size={15} /> Regenerate</button>
        <button type="button" className="add-task-btn" onClick={onStart}>Start Quiz <ArrowRight size={16} /></button>
      </div>
    </div>
  );
}

/** Taking the quiz: select, move between questions, submit. */
function QuizRunner({ session, title, onSubmit, onQuit }) {
  const { questions, index, answers, select, goTo, next, prev } = session;
  const q = questions[index];
  const total = questions.length;
  const last = index === total - 1;
  return (
    <div className="quiz-run">
      <div className="preview-head"><h3>{title}</h3><span>Question {index + 1} of {total}</span></div>
      <div className="quiz-progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={answers.filter((a) => a !== null).length} aria-label="Questions answered">
        <div style={{ width: `${(answers.filter((a) => a !== null).length / total) * 100}%` }} />
      </div>
      <div className="st-pills" role="group" aria-label="Jump to question">
        {questions.map((_, i) => (
          <button key={i} type="button" className={`st-pill ${i === index ? "current" : ""} ${answers[i] !== null ? "done" : ""}`} aria-current={i === index ? "step" : undefined} aria-label={`Question ${i + 1}${answers[i] !== null ? ", answered" : ""}`} onClick={() => goTo(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      <fieldset className="quiz-question">
        <legend>{q.q}</legend>
        {q.options.map((opt, i) => (
          <label key={`${index}-${i}`} className={`quiz-option ${answers[index] === i ? "selected" : ""}`}>
            <input type="radio" name={`q-${index}`} checked={answers[index] === i} onChange={() => select(i)} />
            <span>{opt.text}</span>
          </label>
        ))}
      </fieldset>
      <div className="quiz-nav">
        <button type="button" className="todo-ghost" onClick={onQuit}>Quit quiz</button>
        <div className="st-nav-buttons">
          <button type="button" className="todo-ghost" onClick={prev} disabled={index === 0}><ArrowLeft size={15} /> Previous</button>
          {last ? (
            <button type="button" className="add-task-btn" onClick={onSubmit}><CheckCircle2 size={16} /> Submit Quiz</button>
          ) : (
            <button type="button" className="add-task-btn" onClick={next}>Next <ArrowRight size={16} /></button>
          )}
        </div>
      </div>
    </div>
  );
}

function QuizResults({ session, title, onRetake, onNew }) {
  const { questions, answers, score } = session;
  const total = questions.length;
  const percent = total ? Math.round((score / total) * 100) : 0;
  return (
    <div className="quiz-run">
      <div className="preview-head"><h3>Results</h3><span>{title}</span></div>
      <div className="quiz-score"><strong>{score} / {total}</strong><span>{percent}%</span></div>
      <ol className="quiz-review st-review">
        {questions.map((q, i) => {
          const chosen = answers[i] === null ? null : q.options[answers[i]];
          const right = q.options.find((o) => o.correct);
          const ok = chosen?.correct;
          const Icon = chosen === null ? MinusCircle : ok ? CheckCircle2 : XCircle;
          return (
            <li key={i} className={chosen === null ? "skip" : ok ? "ok" : "bad"}>
              <div className="quiz-review-q"><Icon size={16} /> {q.q}</div>
              {!ok && <div className="quiz-review-a">Your answer: {chosen ? chosen.text : "Not answered"}</div>}
              <div className="quiz-review-a">Correct answer: {right.text}</div>
              <div className="quiz-review-a st-explain">{q.explanation}</div>
            </li>
          );
        })}
      </ol>
      <div className="quiz-nav">
        <button type="button" className="todo-ghost" onClick={onNew}>Generate New Quiz</button>
        <button type="button" className="add-task-btn" onClick={onRetake}><RotateCcw size={15} /> Retake Quiz</button>
      </div>
    </div>
  );
}

function ManualQuestionForm({ onCreate, showToast }) {
  const blank = () => ({ q: "", options: ["", "", "", ""], correct: 0, explanation: "" });
  const [items, setItems] = useState([blank()]);
  const update = (index, patch) => setItems((old) => old.map((item, i) => i === index ? { ...item, ...patch } : item));
  const updateOption = (index, optionIndex, value) => setItems((old) => old.map((item, i) => i === index ? { ...item, options: item.options.map((o, j) => j === optionIndex ? value : o) } : item));
  const add = () => { if (items.length >= 50) return; setItems((old) => [...old, blank()]); };
  const remove = (index) => setItems((old) => old.length === 1 ? [blank()] : old.filter((_, i) => i !== index));
  const submit = (e) => {
    e.preventDefault();
    const incomplete = items.findIndex((item) => !item.q.trim() || item.options.some((o) => !o.trim()));
    if (incomplete >= 0) { showToast(`Please complete Question ${incomplete + 1} and all four options.`, "error"); return; }
    const questions = items.map((item) => ({ type: "MCQ", q: item.q.trim(), options: item.options.map((text, i) => ({ text: text.trim(), correct: i === Number(item.correct) })), explanation: item.explanation.trim() || "Review the correct option you selected." }));
    onCreate(questions);
  };
  return <form className="glass-card config-card st-form" onSubmit={submit}>
    <div><h3>Create Quiz Manually</h3><p className="quiz-hint">Add your own questions, four options, and choose the correct answer. Up to 50 questions.</p></div>
    {items.map((item, index) => <section key={index} className="manual-question" style={{ border: "1px solid var(--border-subtle)", borderRadius: 14, padding: 16, display: "grid", gap: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><strong>Question {index + 1}</strong><button type="button" className="todo-ghost" onClick={() => remove(index)} aria-label={`Remove question ${index + 1}`}><Trash2 size={15}/> Remove</button></div>
      <label className="field">Question text<textarea className="textarea-box" rows={3} value={item.q} onChange={(e) => update(index, { q: e.target.value })} placeholder="Enter your question…" required /></label>
      {item.options.map((option, optionIndex) => <label className="field" key={optionIndex}>Option {String.fromCharCode(65 + optionIndex)}<input className="input-box" value={option} onChange={(e) => updateOption(index, optionIndex, e.target.value)} placeholder={`Enter option ${String.fromCharCode(65 + optionIndex)}`} required /></label>)}
      <label className="field">Correct answer<select className="input-box" value={item.correct} onChange={(e) => update(index, { correct: Number(e.target.value) })}>{item.options.map((_, i) => <option key={i} value={i}>Option {String.fromCharCode(65 + i)}</option>)}</select></label>
      <label className="field">Explanation (optional)<textarea className="textarea-box" rows={2} value={item.explanation} onChange={(e) => update(index, { explanation: e.target.value })} placeholder="Explain why this answer is correct…" /></label>
    </section>)}
    <button type="button" className="todo-ghost" onClick={add} disabled={items.length >= 50}><Plus size={16}/> Add another question ({items.length}/50)</button>
    <button type="submit" className="generate-btn"><ClipboardEdit size={17}/> Preview My Quiz</button>
  </form>;
}

function SelfTestStudio() {
  const { addQuizAttempt } = useStudy();
  const material = useStudyMaterial();
  const session = useQuizSession();
  const [notice, setNotice] = useState(null);
  const showToast = (message, type = "success") => setNotice({ message, type });

  const [settings, setSettings] = useState({ count: 5, difficulty: "Medium", type: "MCQ" });
  const [createMode, setCreateMode] = useState("content");
  const [generating, setGenerating] = useState(false);
  const [draft, setDraft] = useState(null); // { questions, notes, settings, title }
  const [genError, setGenError] = useState("");
  const [confirm, setConfirm] = useState(null); // { title, body, confirmLabel, onConfirm }
  const textareaRef = useRef(null);
  const timerRef = useRef(null);
  const [quizMeta, setQuizMeta] = useState({ title: "Pasted notes", difficulty: "Medium" });

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const closeConfirm = () => setConfirm(null);

  const updateSettings = (patch) => {
    setSettings((s) => ({ ...s, ...patch }));
    setDraft(null);
  };

  const onText = {
    ...material,
    setText: (value) => {
      material.setText(value);
      setDraft(null);
      setGenError("");
    },
  };

  const runGenerate = () => {
    setGenerating(true);
    setGenError("");
    setDraft(null);
    session.reset();
    timerRef.current = setTimeout(() => {
      try {
        const { questions, notes } = generateQuizFromText(material.text, settings);
        if (questions.length === 0) {
          const msg = "We couldn’t build any questions from this text. Try longer notes written as full sentences (6+ words each).";
          setGenError(msg);
          showToast(msg, "error");
        } else {
          const firstLine = material.text.trim().split(/\n/)[0].trim();
          setDraft({ questions, notes, settings: { ...settings }, title: firstLine.length > 3 ? firstLine.slice(0, 40) : "Pasted notes" });
          showToast(`Generated ${questions.length} question${questions.length === 1 ? "" : "s"}.`, "success");
        }
      } catch {
        const msg = "Something went wrong while generating the quiz. Please try again.";
        setGenError(msg);
        showToast(msg, "error");
      } finally {
        setGenerating(false);
      }
    }, GENERATE_DELAY_MS);
  };

  const onGenerate = (e) => {
    e?.preventDefault();
    if (generating) return;
    material.setShowError(true);
    if (material.error) {
      textareaRef.current?.focus();
      showToast(material.error, "error");
      return;
    }
    if (session.status === "running") {
      setConfirm({
        title: "Replace current quiz?",
        body: "You’re partway through a quiz. Generating a new one will discard your answers.",
        confirmLabel: "Generate new quiz",
        onConfirm: () => { closeConfirm(); runGenerate(); },
      });
      return;
    }
    runGenerate();
  };

  const onClear = () => {
    material.clear();
    setDraft(null);
    setGenError("");
    textareaRef.current?.focus();
    showToast("Content cleared.", "success");
  };

  const createManualDraft = (questions) => {
    session.reset();
    setGenError("");
    setDraft({ questions, notes: [], settings: { count: questions.length, difficulty: "Medium", type: "MCQ" }, title: "My Manual Quiz" });
    showToast(`Added ${questions.length} question${questions.length === 1 ? "" : "s"} to your quiz.`, "success");
  };

  const startDraft = () => {
    setQuizMeta({ title: draft.title, difficulty: draft.settings.difficulty });
    session.begin(draft.questions);
    setDraft(null);
  };

  const submit = () => {
    const finalize = () => {
      closeConfirm();
      addQuizAttempt({
        topic: quizMeta.title,
        difficulty: quizMeta.difficulty,
        total: session.questions.length,
        correct: session.score,
      });
      session.finish();
      showToast("Quiz submitted — see your results.", "success");
    };
    if (session.unanswered > 0) {
      setConfirm({
        title: "Submit with unanswered questions?",
        body: `You have ${session.unanswered} unanswered question${session.unanswered === 1 ? "" : "s"}. They will be marked incorrect.`,
        confirmLabel: "Submit anyway",
        onConfirm: finalize,
      });
    } else {
      finalize();
    }
  };

  const quit = () =>
    setConfirm({
      title: "Quit this quiz?",
      body: "Your answers so far will be discarded. Your pasted material stays put.",
      confirmLabel: "Quit quiz",
      onConfirm: () => { closeConfirm(); session.reset(); },
    });

  const retake = () => {
    session.retake();
    showToast("Quiz restarted.", "success");
  };

  const generateNew = () => {
    session.reset();
    textareaRef.current?.focus();
  };

  return (
    <section className="page-content quiz-page self-test">
      <Doodle type="coffee" size={54} style={{ top: 8, left: 360 }} />
      <Doodle type="laptop" size={64} style={{ top: -6, left: 500 }} />
      <Doodle type="plant" size={52} className="blue" style={{ top: 30, left: 660 }} />
      <Doodle type="books" size={54} style={{ top: 0, right: 90 }} />

      <div className="page-content-inner">
        <PageHeader icon={Sparkles} title="Quiz Generator" subtitle="Turn your notes into a quiz and test what you know." />

        <div className="quiz-layout">
          <div className="quiz-create-column">
            <div className="mode-switch" role="group" aria-label="Quiz creation method" style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
              <button type="button" className={createMode === "content" ? "add-task-btn" : "todo-ghost"} onClick={() => setCreateMode("content")}>From My Content</button>
              <button type="button" className={createMode === "manual" ? "add-task-btn" : "todo-ghost"} onClick={() => setCreateMode("manual")}>Create Quiz Manually</button>
            </div>
            {createMode === "content" ? <StudyMaterialForm material={onText} settings={settings} onSettings={updateSettings} onGenerate={onGenerate} onClear={onClear} generating={generating} textareaRef={textareaRef} /> : <ManualQuestionForm onCreate={createManualDraft} showToast={showToast} />}
          </div>

          <div className="glass-card preview-card" aria-live="polite">
            {generating && (
              <EmptyState icon={Sparkles} title="Building your quiz…">Reading your notes and picking the best sentences.</EmptyState>
            )}

            {!generating && genError && (
              <>
                <div className="status-banner error" role="alert">{genError}</div>
                <EmptyState icon={ClipboardEdit} title="No quiz generated">Add more detail to your notes, then try again.</EmptyState>
              </>
            )}

            {!generating && !genError && session.status === "idle" && !draft && (
              <>
                <div className="preview-head"><h3>Preview</h3><span>0 questions</span></div>
                <EmptyState title="Your quiz will appear here">Paste your study material, choose your settings, and press “Generate My Quiz”.</EmptyState>
              </>
            )}

            {!generating && draft && session.status === "idle" && (
              <QuizPreview draft={draft} onStart={startDraft} onRegenerate={onGenerate} />
            )}

            {session.status === "running" && !generating && (
              <QuizRunner session={session} title={quizMeta.title} onSubmit={submit} onQuit={quit} />
            )}

            {session.status === "finished" && !generating && (
              <QuizResults session={session} title={quizMeta.title} onRetake={retake} onNew={generateNew} />
            )}
          </div>
        </div>
      </div>

      {notice && <div className={`status-banner ${notice.type === "error" ? "error" : "success"}`} role={notice.type === "error" ? "alert" : "status"}>
        <span>{notice.message}</span> <button type="button" className="todo-ghost" onClick={() => setNotice(null)}>Dismiss</button>
      </div>}

      {confirm && <section className="glass-card quiz-confirm-inline" role="alertdialog" aria-label={confirm.title}>
        <h3>{confirm.title}</h3><p>{confirm.body}</p>
        <div className="confirm-actions"><button type="button" className="todo-ghost" onClick={closeConfirm}>Cancel</button>
        <button type="button" className="add-task-btn" onClick={confirm.onConfirm}>{confirm.confirmLabel}</button></div>
      </section>}
    </section>
  );
}

export default SelfTestStudio;
