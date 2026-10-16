"use client";

import { useEffect, useState } from "react";

/** true بعد أول render على المتصفح — بيمنع hydration mismatch مع الـ store المحفوظ. */
export function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
