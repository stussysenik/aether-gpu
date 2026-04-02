import { getAvailabilityCopy, type BootMode, type FallbackReason } from "./app-boot";

type ActivePresetSummary = {
  id: string;
  name: string;
};

type TelemetrySummary = {
  adapterName: string;
  fps: number;
  paused: boolean;
  status: string;
};

export type RuntimeDiagnosticsSnapshot = {
  activePresetLabel: string;
  adapterLabel: string;
  bootModeLabel: string;
  detailLabel: string;
  performanceLabel: string;
  statusLabel: string;
  supportLabel: string;
};

export function classifyPerformance(fps: number, paused = false): string {
  if (paused) {
    return "Paused";
  }

  if (!Number.isFinite(fps) || fps <= 0) {
    return "Booting";
  }

  if (fps >= 55) {
    return "Near Target";
  }

  if (fps >= 40) {
    return "Stable";
  }

  return "Constrained";
}

export function createRuntimeDiagnostics({
  activePreset,
  bootMode,
  fallbackDetail,
  fallbackReason,
  telemetry,
}: {
  activePreset: ActivePresetSummary;
  bootMode: BootMode;
  fallbackDetail?: string;
  fallbackReason?: FallbackReason;
  telemetry?: TelemetrySummary;
}): RuntimeDiagnosticsSnapshot {
  if (bootMode === "fallback") {
    const availability = getAvailabilityCopy(
      fallbackReason ?? "world-init-failed",
      fallbackDetail,
    );

    return {
      activePresetLabel: activePreset.name,
      adapterLabel: "Unavailable",
      bootModeLabel: "Fallback",
      detailLabel: availability.hint,
      performanceLabel: "Unavailable",
      statusLabel: availability.title,
      supportLabel: availability.title,
    };
  }

  return {
    activePresetLabel: activePreset.name,
    adapterLabel: telemetry?.adapterName ?? "Detecting adapter…",
    bootModeLabel: "Live WebGPU",
    detailLabel: telemetry?.status ?? "Booting world",
    performanceLabel: classifyPerformance(
      telemetry?.fps ?? 0,
      telemetry?.paused ?? false,
    ),
    statusLabel: telemetry?.status ?? "Booting",
    supportLabel: "WebGPU active",
  };
}
