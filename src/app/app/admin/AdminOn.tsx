"use client";

import { useEffect } from "react";
import { setAdmin } from "@/components/AdminToggle";

/** Opening the admin page directly turns admin mode on, so the header toggle agrees. */
export default function AdminOn() {
  useEffect(() => setAdmin(true), []);
  return null;
}
