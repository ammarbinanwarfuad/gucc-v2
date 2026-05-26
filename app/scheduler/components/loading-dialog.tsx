"use client"

import { useEffect, useState, useRef } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

interface LoadingDialogProps {
  open: boolean
  message?: string
}

function LoadingDialogContent({ open, message }: LoadingDialogProps) {
  const [now, setNow] = useState(() => Date.now())
  const [startTime] = useState(() => Date.now())
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }

    if (open) {
      intervalRef.current = setInterval(() => {
        setNow(Date.now())
      }, 1000)
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [open])

  // Format the elapsed time as MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const elapsedTime = open
    ? Math.max(0, Math.floor((now - startTime) / 1000))
    : 0

  return (
    <Dialog open={open} onOpenChange={() => { }}>
      <DialogContent className="sm:max-w-[425px] text-center">
        <DialogHeader>
          <DialogTitle className="sr-only">Generating combinations</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col items-center justify-center gap-6 py-4">
          <div className="relative mt-2">
            <div className="h-12 w-12 rounded-full border-4 border-primary border-t-transparent loading-spinner" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <DialogTitle className="text-lg font-medium">{message}</DialogTitle>
            <p className="text-sm text-muted-foreground">
              This may take a moment depending on the number of courses and sections.
            </p>
            <div className="mt-4 text-sm font-mono">Time elapsed: {formatTime(elapsedTime)}</div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default function LoadingDialog(props: LoadingDialogProps) {
  return <LoadingDialogContent key={props.open ? "open" : "closed"} {...props} />
}
