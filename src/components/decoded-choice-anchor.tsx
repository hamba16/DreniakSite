"use client";

import { useEffect } from "react";

const choiceIds = new Set(["if-you-chose-a", "if-you-chose-b", "if-you-chose-c"]);

export function DecodedChoiceAnchor() {
  useEffect(() => {
    function openChoiceFromHash() {
      const id = window.location.hash.slice(1);
      if (!choiceIds.has(id)) return;

      const choice = document.getElementById(id);
      if (!(choice instanceof HTMLDetailsElement)) return;

      choice.open = true;
      window.requestAnimationFrame(() =>
        choice.scrollIntoView({ block: "start" }),
      );
    }

    openChoiceFromHash();
    window.addEventListener("hashchange", openChoiceFromHash);
    return () => window.removeEventListener("hashchange", openChoiceFromHash);
  }, []);

  return null;
}
