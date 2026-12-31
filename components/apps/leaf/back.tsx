"use client";

import { useState } from "react";

/** A jump to a note and the way back, in a small page of its own. */
export function Back() {
  const [away, setAway] = useState(false);
  return (
    <div className="jump" data-away={away || undefined}>
      <div>
        <p>
          …and foresters call them Lammas shoots.
          <button type="button" tabIndex={away ? -1 : 0} onClick={() => setAway(true)} aria-label="Go to note 4">
            4
          </button>{" "}
          By June half of its first leaves are lace.
        </p>
        <p>
          <b>4</b> After Lammas, the first of August, when the second leaves are out.
        </p>
      </div>
      <button type="button" className="btn btn-small" disabled={!away} onClick={() => setAway(false)}>
        <kbd>Alt ←</kbd> Back to page 6
      </button>
    </div>
  );
}
