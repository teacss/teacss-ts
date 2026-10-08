import type { Decorator } from "@storybook/react";
import { defaultLearningArgs, type LearningArgs, type LearningDefinition, LearningProvider, type LearningUpdate, normalizeLearningArgs, sameLearningArgs, withLearningResources } from "@teacss/storybooks/learning";
import { RESET_STORY_ARGS } from "storybook/internal/core-events";
import { useArgs, useChannel, useEffect, useRef, useState } from "storybook/preview-api";

export const withLearning: Decorator = (Story, context) => {
  const [raw, updateArgs, resetArgs] = useArgs();
  const [, refresh] = useState(0);
  const [resetRevision, setResetRevision] = useState(0);
  const [notice, setNotice] = useState("");
  const descriptor = context.parameters.learning as LearningDefinition | undefined;
  const definition = descriptor ? withLearningResources(descriptor, context.loaded) : undefined;
  const canonical = definition ? normalizeLearningArgs(definition, raw) : (raw as LearningArgs);
  const snapshot = JSON.stringify(raw);
  const bridge = useRef({ id: context.id, raw: snapshot, args: canonical, pending: undefined as LearningArgs | undefined, revision: 0 });
  const state = bridge.current;
  if (state.id !== context.id) Object.assign(state, { id: context.id, raw: snapshot, args: canonical, pending: undefined, revision: state.revision + 1 });
  if (state.pending && sameLearningArgs(state.pending, canonical)) {
    state.args = canonical;
    state.pending = undefined;
  }
  if (state.raw !== snapshot) {
    state.raw = snapshot;
    if (!state.pending || sameLearningArgs(state.pending, canonical)) {
      state.args = canonical;
      state.pending = undefined;
    }
  }
  const send = (next: LearningArgs) => {
    state.args = next;
    state.pending = next;
    state.revision += 1;
    refresh((value) => value + 1);
    updateArgs(Object.fromEntries([...Object.keys(raw).map((key) => [key, undefined]), ...Object.entries(next)]));
  };
  useChannel({
    [RESET_STORY_ARGS]: (payload: { storyId: string }) => {
      if (payload.storyId !== context.id || !definition) return;
      state.args = defaultLearningArgs(definition);
      state.pending = state.args;
      state.revision += 1;
      setNotice("");
      setResetRevision((value) => value + 1);
    },
  });
  const revision = state.revision;
  const changed = definition && !sameLearningArgs(raw, canonical);
  useEffect(() => {
    if (changed && !state.pending && state.revision === revision && state.raw === snapshot) {
      setNotice("Invalid or inactive options were restored to this scenario’s defaults.");
      send(canonical);
    }
  }, [changed, snapshot, revision]);
  if (!definition) return <Story />;
  const update = (change: LearningUpdate) => {
    const patch = typeof change === "function" ? change(state.args) : change;
    const input = patch.scene !== undefined && patch.scene !== state.args.scene ? patch : { ...state.args, ...patch };
    setNotice("");
    send(normalizeLearningArgs(definition, input));
  };
  return (
    <LearningProvider
      value={{
        definition,
        args: state.args,
        update,
        reset: () => {
          setNotice("");
          send(defaultLearningArgs(definition));
          setResetRevision((value) => value + 1);
          resetArgs();
        },
        globals: context.globals,
        notice,
        resetRevision,
      }}
    >
      <Story args={state.args} />
    </LearningProvider>
  );
};
