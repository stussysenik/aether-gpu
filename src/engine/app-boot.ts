export type BootMode = "live" | "fallback";

export type FallbackReason =
  | "forced-fallback"
  | "webgpu-unavailable"
  | "world-init-failed";

export type BootDirective = {
  forceFallback: boolean;
};

export type AvailabilityCopy = {
  title: string;
  description: string;
  hint: string;
};

const truthyQueryValues = new Set(["1", "true", "yes", "on"]);

export function resolveBootDirective(search: string): BootDirective {
  const query = new URLSearchParams(search);
  const forceFallbackValue = query.get("forceFallback");

  return {
    forceFallback:
      forceFallbackValue !== null &&
      truthyQueryValues.has(forceFallbackValue.toLowerCase()),
  };
}

export function inferFallbackReason({
  forcedFallback,
  hasNavigatorGpu,
}: {
  forcedFallback: boolean;
  hasNavigatorGpu: boolean;
}): FallbackReason {
  if (forcedFallback) {
    return "forced-fallback";
  }

  if (!hasNavigatorGpu) {
    return "webgpu-unavailable";
  }

  return "world-init-failed";
}

export function getAvailabilityCopy(
  reason: FallbackReason,
  detail?: string,
): AvailabilityCopy {
  switch (reason) {
    case "forced-fallback":
      return {
        title: "Fallback Mode",
        description:
          "The shell is intentionally bypassing world boot so the unsupported-state experience can be reviewed and tested.",
        hint: "Remove ?forceFallback=1 from the URL to attempt normal WebGPU startup.",
      };
    case "webgpu-unavailable":
      return {
        title: "WebGPU Unavailable",
        description:
          detail ??
          "This browser session does not expose navigator.gpu, so Aether cannot start the live compute world.",
        hint: "Use a recent WebGPU-enabled browser in a secure context to run the live simulation.",
      };
    case "world-init-failed":
    default:
      return {
        title: "World Boot Failed",
        description:
          detail ??
          "Aether reached the WebGPU boot boundary but could not create the simulation world.",
        hint: "Check adapter support and browser flags, then try booting the live shell again.",
      };
  }
}
