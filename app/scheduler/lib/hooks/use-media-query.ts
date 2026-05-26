"use client"

import { useState, useEffect } from "react"

export function useMediaQuery(query: string): boolean {
  // Start with a client-derived value when available.
  const [matches, setMatches] = useState(() => {
    if (typeof window === "undefined") {
      return false
    }

    return window.matchMedia(query).matches
  })

  useEffect(() => {
    // Check if window is defined (client-side)
    if (typeof window !== "undefined") {
      const media = window.matchMedia(query)

      // Define listener function
      const listener = (event: MediaQueryListEvent) => {
        setMatches(event.matches)
      }

      // Add listener
      media.addEventListener("change", listener)

      // Clean up
      return () => {
        media.removeEventListener("change", listener)
      }
    }

    // Default to false on server-side
    return () => { }
  }, [query])

  return matches
}
