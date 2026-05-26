import Link from 'next/link'
import { findParticipantByCredentials } from '@/lib/certificates/hacktheai'
import { CertificateVerifyClient } from './certificate-verify-client'
import { dbConnect } from '@/lib/db/mongoose'
import { Certificate } from '@/models/Certificate'

export const dynamic = 'force-dynamic'

interface VerifyPageProps {
  searchParams: Promise<{ team?: string; email?: string }>
}

export default async function CertificateVerifyPage({ searchParams }: VerifyPageProps) {
  const params = await searchParams
  const teamName = params.team
  const email = params.email

  // For authentic verification, both are required
  if (!teamName || !email) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">
            Certificate Not Found
          </h2>
          <p className="text-gray-600 mb-6">
            Missing verification credentials. Both team name and email are required.
          </p>
          <Link
            href="/certificates/hacktheai"
            className="inline-block px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-md transition-colors"
          >
            Go Back to Verification
          </Link>
        </div>
      </div>
    )
  }

  // Server-side lookup - FAST!
  const participant = findParticipantByCredentials(teamName, email)

  if (!participant) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">
            Certificate Not Found
          </h2>
          <p className="text-gray-600 mb-6">
            Participant not found. Please verify your credentials.
          </p>
          <Link
            href="/certificates/hacktheai"
            className="inline-block px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-md transition-colors"
          >
            Go Back to Verification
          </Link>
        </div>
      </div>
    )
  }

  return <CertificateVerifyClient participant={participant} verifiedEmail={email} certificateText={await (async () => {
    try {
      await dbConnect();
      const cfg = await Certificate.findOne({ eventSlug: 'hacktheai' });
      return cfg?.certificateText || undefined;
    } catch {
      return undefined;
    }
  })()} />
}
