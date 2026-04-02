import { describe, expect, it, vi } from "vitest";
import { createResizeCoalescer } from "./resize-coalescer";

describe("createResizeCoalescer", () => {
  it("coalesces repeated requests into a single scheduled flush", () => {
    const flush = vi.fn();
    const scheduledCallbacks: Array<() => void> = [];
    const schedule = vi.fn((callback: () => void) => {
      scheduledCallbacks.push(callback);
      return scheduledCallbacks.length;
    });
    const cancel = vi.fn();
    const coalescer = createResizeCoalescer(flush, schedule, cancel);

    coalescer.request();
    coalescer.request();
    coalescer.request();

    expect(schedule).toHaveBeenCalledTimes(1);
    expect(flush).not.toHaveBeenCalled();

    scheduledCallbacks[0]();

    expect(flush).toHaveBeenCalledTimes(1);

    coalescer.request();

    expect(schedule).toHaveBeenCalledTimes(2);
  });

  it("cancels pending work when disposed", () => {
    const flush = vi.fn();
    const scheduledCallbacks: Array<() => void> = [];
    const schedule = vi.fn((callback: () => void) => {
      scheduledCallbacks.push(callback);
      return scheduledCallbacks.length;
    });
    const cancel = vi.fn();
    const coalescer = createResizeCoalescer(flush, schedule, cancel);

    coalescer.request();
    coalescer.dispose();

    expect(cancel).toHaveBeenCalledTimes(1);

    scheduledCallbacks[0]();

    expect(flush).not.toHaveBeenCalled();

    coalescer.request();
    expect(schedule).toHaveBeenCalledTimes(1);
  });
});
