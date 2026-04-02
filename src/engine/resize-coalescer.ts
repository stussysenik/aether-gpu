export type ResizeScheduleHandle = number;

export type ResizeSchedule = (callback: () => void) => ResizeScheduleHandle;

export type ResizeCancel = (handle: ResizeScheduleHandle) => void;

export type ResizeCoalescer = {
  request(): void;
  dispose(): void;
};

const defaultSchedule: ResizeSchedule = (callback) =>
  requestAnimationFrame(() => callback());

const defaultCancel: ResizeCancel = (handle) => {
  cancelAnimationFrame(handle);
};

export function createResizeCoalescer(
  flush: () => void,
  schedule: ResizeSchedule = defaultSchedule,
  cancel: ResizeCancel = defaultCancel,
): ResizeCoalescer {
  let pendingHandle: ResizeScheduleHandle | null = null;
  let disposed = false;

  const run = () => {
    if (disposed) {
      return;
    }

    pendingHandle = null;
    flush();
  };

  return {
    dispose() {
      disposed = true;

      if (pendingHandle !== null) {
        cancel(pendingHandle);
        pendingHandle = null;
      }
    },
    request() {
      if (disposed || pendingHandle !== null) {
        return;
      }

      pendingHandle = schedule(run);
    },
  };
}
