// PC-2 builds this (tasks/PC-2.md). Keep the exports as they are: the three numbers are the spec's (I1).

export const OPEN_AFTER = 150;
export const LEAVE_GRACE = 250;
export const WARM_FOR = 300;

/** The state before anything happened (SPEC.md I2). */
export function startIntent() {
  throw new Error('not built yet');
}

/** The next state and what the page must do (SPEC.md I3 to I8): { state, show, open, wake }. */
export function nextIntent(state, event) {
  throw new Error(`not built yet: ${typeof state}, ${typeof event}`);
}
