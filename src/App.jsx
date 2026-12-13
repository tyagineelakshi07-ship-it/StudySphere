import { lazy, Suspense } from "react";
import { HashRouter, Routes, Route } from "react-router-dom";
import { Provider } from "react-redux";

import Layout from "./Components/Layout.jsx";
import NotFound from "./Components/NotFound.jsx";
import StudyProvider from "./context/StudyProvider.jsx";
import TimerProvider from "./context/TimerProvider.jsx";
import { store } from "./redux/store.js";

import "./App.css";

// Lazy loading: each page is downloaded only when the user opens it.
// This makes the first load faster (this is called code splitting).
const Home = lazy(() => import("./pages/Home.jsx"));
const Pomodoro = lazy(() => import("./pages/Pomodoro.jsx"));
const Notes = lazy(() => import("./pages/Notes.jsx"));
const Todo = lazy(() => import("./pages/Todo.jsx"));
const QuizGenerator = lazy(() => import("./pages/QuizGenerator.jsx"));
const YouTubeManager = lazy(() => import("./pages/YoutubeManager.jsx"));
const Performance = lazy(() => import("./pages/Performance.jsx"));
const Settings = lazy(() => import("./pages/Settings.jsx"));
const About = lazy(() => import("./pages/About.jsx"));

// Shown while a lazy page is still downloading
function PageLoading() {
  return (
    <div className="page-loading" role="status">
      <div className="spinner" aria-hidden="true" />
      <span className="sr-only">Loading page...</span>
    </div>
  );
}

function App() {
  return (
    // Redux provider -> Study (Context) provider -> Timer provider -> Router
    <Provider store={store}>
      <StudyProvider>
        <TimerProvider>
          <HashRouter>
            <Suspense fallback={<PageLoading />}>
              <Routes>
                {/* Every page is a child of Layout, so the sidebar is always visible */}
                <Route element={<Layout />}>
                  <Route path="/" element={<Home />} />
                  <Route path="/pomodoro" element={<Pomodoro />} />
                  <Route path="/notes" element={<Notes />} />
                  <Route path="/todo" element={<Todo />} />
                  <Route path="/quiz-generator" element={<QuizGenerator />} />
                  <Route path="/youtube" element={<YouTubeManager />} />

                  <Route path="/performance" element={<Performance />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="/about" element={<About />} />
                  <Route path="*" element={<NotFound />} />
                </Route>
              </Routes>
            </Suspense>
          </HashRouter>
        </TimerProvider>
      </StudyProvider>
    </Provider>
  );
}

export default App;
