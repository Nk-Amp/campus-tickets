import Link from 'next/link';
import { User, ShieldCheck, Ticket } from 'lucide-react';

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 font-sans text-slate-100">
      
      {/* Logo Section */}
      <div className="flex items-center gap-3 mb-16 animate-fade-in-down">
        <Ticket className="w-12 h-12 text-blue-500" />
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight">
          Campus<span className="text-blue-500">Tickets</span>
        </h1>
      </div>

      {/* Selection Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
        
        {/* Student / Client Portal */}
        <Link 
          href="/client" 
          className="group bg-slate-800 p-10 rounded-3xl border border-slate-700 hover:border-blue-500 hover:shadow-2xl hover:shadow-blue-900/20 transition-all duration-300 text-center flex flex-col items-center cursor-pointer relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="w-24 h-24 bg-slate-900/50 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-blue-900/30 transition-all duration-300 shadow-inner">
            <User className="w-12 h-12 text-blue-400" />
          </div>
          <h2 className="text-3xl font-bold mb-3 text-white group-hover:text-blue-400 transition-colors">Student & Guest</h2>
          <p className="text-slate-400 text-lg">Discover university events, reserve your seats, and access your digital tickets.</p>
        </Link>

        {/* Admin Portal */}
        <Link 
          href="/admin" 
          className="group bg-slate-800 p-10 rounded-3xl border border-slate-700 hover:border-emerald-500 hover:shadow-2xl hover:shadow-emerald-900/20 transition-all duration-300 text-center flex flex-col items-center cursor-pointer relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="w-24 h-24 bg-slate-900/50 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-emerald-900/30 transition-all duration-300 shadow-inner">
            <ShieldCheck className="w-12 h-12 text-emerald-400" />
          </div>
          <h2 className="text-3xl font-bold mb-3 text-white group-hover:text-emerald-400 transition-colors">Event Organizer</h2>
          <p className="text-slate-400 text-lg">Create new events, manage strict capacity limits, and scan tickets at the door.</p>
        </Link>

      </div>
      
      <p className="mt-16 text-slate-500 text-sm font-medium">
        University Event Ticketing System
      </p>
    </main>
  );
}