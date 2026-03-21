import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { ExecVerificationForm } from './verification-form';

async function getExecutiveYears(): Promise<string[]> {
    try {
        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
        const res = await fetch(`${baseUrl}/api/executives/years`, { cache: 'no-store' });
        const data = await res.json();
        const years: number[] = data.years ?? [];
        return years.sort((a, b) => b - a).map(String);
    } catch {
        return [];
    }
}

export const metadata = {
    title: 'Executive Certificates | GUCC',
    description: 'Verify and download your GUCC executive member certificate',
};

export default async function ExecutiveCertificatesIndexPage() {
    const years = await getExecutiveYears();

    return (
        <div className='min-h-screen bg-gradient-to-b from-purple-50 to-white dark:from-gray-900 dark:to-gray-950 py-8 sm:py-12 px-4'>
            <div className='container mx-auto max-w-2xl'>
                <div className='mb-6'>
                    <Link
                        href='/certificates'
                        className='inline-flex items-center gap-2 text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300 font-medium text-sm sm:text-base transition-colors'
                    >
                        <ArrowLeft className='h-4 w-4' />
                        Back to Certificates
                    </Link>
                </div>

                <ExecVerificationForm years={years} />
            </div>
        </div>
    );
}
