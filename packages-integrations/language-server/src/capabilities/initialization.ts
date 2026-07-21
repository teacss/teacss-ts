export type WaitUntilInitialized = () => PromiseLike<void>;

export const alreadyInitialized: WaitUntilInitialized = () => Promise.resolve();
