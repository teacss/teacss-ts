import { createContext, type ReactNode, useContext, useState } from "react";
import { defaultLearningArgs, type LearningArgs, type LearningDefinition, normalizeLearningArgs } from "./model";

export type LearningUpdate = LearningArgs | ((current: LearningArgs) => LearningArgs);
export type LearningSessionValue = { definition: LearningDefinition; args: LearningArgs; update: (args: LearningUpdate) => void; reset: () => void; globals?: Record<string, unknown>; notice?: string; resetRevision?: number };
const LearningContext = createContext<LearningSessionValue | null>(null);
export const LearningProvider = LearningContext.Provider;
export function useLearning() {
  return useContext(LearningContext);
}

/** A real preview supplies the bridge; SSR and direct demo rendering stay pure. */
export function LearningSession({ definition, args = {}, children }: { definition: LearningDefinition; args?: Record<string, unknown>; children: ReactNode }) {
  const inherited = useLearning();
  const [local, setLocal] = useState(() => normalizeLearningArgs(definition, args));
  const [resetRevision, setResetRevision] = useState(0);
  if (inherited?.definition.id === definition.id) return children;
  return (
    <LearningProvider
      value={{
        definition,
        args: local,
        update: (change) =>
          setLocal((current) => {
            const patch = typeof change === "function" ? change(current) : change;
            return normalizeLearningArgs(definition, patch.scene !== undefined && patch.scene !== current.scene ? patch : { ...current, ...patch });
          }),
        reset: () => {
          setLocal(defaultLearningArgs(definition));
          setResetRevision((value) => value + 1);
        },
        resetRevision,
      }}
    >
      {children}
    </LearningProvider>
  );
}
