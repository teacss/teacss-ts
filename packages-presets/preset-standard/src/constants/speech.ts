export const speechBoundaryValues = ["none", "x-weak", "weak", "medium", "strong", "x-strong"] as const;
export const cueValues = ["none"] as const;
export const speakValues = ["auto", "never", "always"] as const;
export const voiceBalanceValues = ["left", "center", "right", "leftwards", "rightwards"] as const;
export const voiceDurationValues = ["auto"] as const;
export const voiceFamilyValues = ["preserve", "male", "female", "neutral"] as const;
export const voicePitchRangeValues = ["x-low", "low", "medium", "high", "x-high"] as const;
export const voiceRateValues = ["normal", "x-slow", "slow", "medium", "fast", "x-fast"] as const;
export const voiceStressValues = ["normal", "strong", "moderate", "none", "reduced"] as const;
export const voiceVolumeValues = ["silent", "x-soft", "soft", "medium", "loud", "x-loud"] as const;

export const forcedColorAdjustValues = ["auto", "none", "preserve-parent-color"] as const;
export const imageRenderingValues = ["auto", "crisp-edges", "pixelated", "smooth", "high-quality"] as const;
export const screenReadersValues = ["only", "visible"] as const;
