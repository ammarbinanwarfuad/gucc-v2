'use client'

import { useRef, useState, useEffect, memo } from 'react'
import { CertificateQR } from '@/components/certificate-qr'

interface CertificateProps {
  name: string
  teamName: string
  university: string
  gender: string
  eventName?: string
  eventDate?: string
  organization?: string
  certificateText?: string
  verifyUrl?: string
}

export const CertificateTemplate = memo(function CertificateTemplate(props: CertificateProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const [svgLoaded, setSvgLoaded] = useState(false)

  // Handle cached images that fire onLoad before React attaches the handler
  useEffect(() => {
    if (imgRef.current?.complete) {
      setSvgLoaded(true)
    }
  }, [])

  const genderText =
    props.gender === 'his' ? 'his' : props.gender === 'her' ? 'her' : 'their'

  // Split template on bold placeholders and render values as <strong>
  function renderCertBody(): React.ReactNode {
    if (!props.certificateText) return null
    const vars: Record<string, { value: string; bold: boolean }> = {
      '[NAME]':       { value: props.name, bold: true },
      '[TEAM]':       { value: props.teamName, bold: true },
      '[UNIVERSITY]': { value: props.university, bold: true },
      '[GENDER]':     { value: genderText, bold: true },
      '[EVENT]':      { value: props.eventName ?? 'HackTheAI', bold: false },
      '[DATE]':       { value: props.eventDate ?? '22/23/24 September, 2025', bold: false },
      '[ORG]':        { value: props.organization ?? 'Green University Computer Club (GUCC)', bold: false },
    }
    const pattern = new RegExp(Object.keys(vars).map(k => k.replace(/[[\]]/g, '\\$&')).join('|'), 'gi')
    const parts: React.ReactNode[] = []
    let last = 0
    let match: RegExpExecArray | null
    let i = 0
    while ((match = pattern.exec(props.certificateText)) !== null) {
      if (match.index > last) parts.push(props.certificateText.slice(last, match.index))
      const key = match[0].toUpperCase()
      const v = vars[key]
      parts.push(v?.bold ? <strong key={i++}>{v.value}</strong> : (v?.value ?? match[0]))
      last = match.index + match[0].length
    }
    if (last < props.certificateText.length) parts.push(props.certificateText.slice(last))
    return <>{parts}</>
  }

  const certBodyJsx = renderCertBody()

  return (
    <div
      id="certificate-container"
      ref={containerRef}
      className="relative w-full max-w-5xl mx-auto bg-white"
      style={{ aspectRatio: '1123 / 794', minHeight: '400px' }}
    >
      {/* SVG Background */}
      <img
        ref={imgRef}
        src="/certificates/hacktheai-template.svg"
        alt="Certificate Template"
        className="absolute inset-0 w-full h-full object-contain"
        onLoad={() => setSvgLoaded(true)}
        loading="eager"
        decoding="async"
      />

      {/* Text Overlays — always rendered once SVG is ready */}
      {svgLoaded && (
        <>
          {/* Participant Name */}
          <div
            className="absolute"
            style={{
              left: '50%',
              top: '43%',
              transform: 'translateX(-50%)',
              width: '80%',
              textAlign: 'center',
              pointerEvents: 'none',
            }}
          >
            <span
              className="font-bold text-[#313131] break-words"
              style={{
                fontFamily: 'Georgia, Cambria, "Times New Roman", Times, serif',
                fontStyle: 'italic',
                letterSpacing: '0.05em',
                lineHeight: '1.2',
                fontSize: 'clamp(1.25rem, 4vw, 3rem)',
              }}
            >
              {props.name}
            </span>
          </div>

          {/* Certificate Body */}
          <div
            className="absolute"
            style={{
              left: '50%',
              top: '53%',
              transform: 'translateX(-50%)',
              width: '85%',
              textAlign: 'center',
              pointerEvents: 'none',
              paddingLeft: '2%',
              paddingRight: '2%',
            }}
          >
            <span
              className="text-[#313131] break-words"
              style={{
                fontFamily: 'Georgia, Cambria, "Times New Roman", Times, serif',
                lineHeight: '1.5',
                fontSize: 'clamp(0.75rem, 2vw, 1.125rem)',
              }}
            >
              {certBodyJsx ?? (
                <>
                  In acknowledgement of <span className="font-semibold">{genderText}</span> participation in HackTheAI
                  powered by SmythOS as part of Team{' '}
                  <span className="font-semibold">{props.teamName}</span> from{' '}
                  <span className="font-semibold">{props.university}</span>. The
                  Hackathon was hosted by Green University of Bangladesh. Organized
                  by Dept. of CSE-GUB & Green University Computer Club (GUCC). In
                  association with GUCC Virtual Gaming Society on 22/23/24
                  September, 2025.
                </>
              )}
            </span>
          </div>
        </>
      )}
      {svgLoaded && props.verifyUrl && (
        <div
          className="absolute"
          style={{ bottom: '4%', right: '4%', width: '9%', aspectRatio: '1 / 1' }}
        >
          <CertificateQR url={props.verifyUrl} />
        </div>
      )}
    </div>
  )
})
