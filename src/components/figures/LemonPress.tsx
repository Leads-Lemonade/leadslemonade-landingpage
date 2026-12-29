"use client";

import { useEffect, useRef } from "react";
import { LEMON_PRESS_SVG } from "./lemon-press.svg";
import { mount } from "./lemon-press.runtime";

// One object for every render: a new one would make React set innerHTML again, under the running animation.
const ART = { __html: LEMON_PRESS_SVG };

export default function LemonPress() {
  const stage = useRef<HTMLButtonElement>(null);
  // mount() looks for [data-readout] and [data-live] in the button's parent, so the three stay siblings.
  useEffect(() => mount(stage.current!), []);
  // The art is nearly square: the width caps keep it from pushing the demo panel below it off the first screen.
  return (
    <div>
      <button
        ref={stage}
        type="button"
        aria-label="Play or pause the lemon press"
        aria-describedby="lp-art"
        className="mx-auto block w-full max-w-[max(20vh,9rem)] cursor-pointer lg:max-w-[44vh]"
        dangerouslySetInnerHTML={ART}
      />
      <p data-readout className="mono mt-3 min-h-8 text-center sm:min-h-0">
        lemon 1 · ready · 10 credits left · tap to play
      </p>
      <p data-live role="status" aria-live="polite" className="sr-only" />
    </div>
  );
}
