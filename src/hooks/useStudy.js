import { useContext } from "react";
import { StudyContext } from "../context/contexts.js";

// Short way to read the shared study data: const { tasks } = useStudy();
export function useStudy() {
  const value = useContext(StudyContext);
  if (!value) {
    throw new Error("useStudy must be used inside <StudyProvider>");
  }
  return value;
}
