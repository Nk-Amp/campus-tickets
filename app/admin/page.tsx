import { cookies } from 'next/headers';
import ScannerDashboard from './ScannerDashboard';
import { loginAdmin } from './actions';
import { Lock, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default async function AdminPage(props: { searchParams: Promise<{ error?: string }> }) {
  const searchParams = await props.searchParams;
  const cookieStore = await cookies();
  const isAdmin = cookieStore.get('admin_session')?.value === 'true';

  if (isAdmin) {
    return (
      <main className="min-h-screen bg-slate-900 text-slate-100 font-sans p-8 md:p-12">
        <ScannerDashboard />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-900 flex items-center justify-center p-4 font-sans relative">
      
      {/* NEW: Back Button positioned at the top left */}
      <Link 
        href="/" 
        className="absolute top-8 left-8 flex items-center gap-2 text-slate-400 hover:text-white transition-colors font-medium text-sm bg-slate-800/50 px-4 py-2 rounded-lg border border-slate-700/50 hover:border-slate-500"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Main Menu
      </Link>

      <div className="bg-slate-800 p-8 rounded-xl border border-slate-700 shadow-2xl w-full max-w-sm mt-12">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-blue-900/40 rounded-full flex items-center justify-center mb-4 border border-blue-500/30">
            <Lock className="w-8 h-8 text-blue-400" />
          </div>
          <h1 className="text-2xl font-bold text-white">Admin Access</h1>
          <p className="text-slate-400 text-sm mt-1">Enter your credentials to continue</p>
        </div>

        <form action={loginAdmin} className="space-y-4">
          <div>
            <input
              type="password"
              name="password"
              placeholder="Enter Passcode"
              required
              className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none text-center tracking-widest text-lg"
            />
          </div>

          {searchParams.error && (
            <p className="text-red-400 text-sm text-center bg-red-900/20 py-2 rounded border border-red-900/50">
              Incorrect passcode.
            </p>
          )}

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-all shadow-lg"
          >
            Unlock System
          </button>
        </form>
      </div>
    </main>
  );
}