"use client";

import { useEffect } from "react";

export default function HeroIntro({
  onDone,
}: {
  name: string;
  onDone: () => void;
}) {
  useEffect(() => {
    onDone();
  }, [onDone]);

  return null;
}
