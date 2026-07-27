'use client';

import { useEffect, useState, useCallback } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { ScanLine, PlusCircle, LogOut, Users, CheckCircle2, Ticket, AlertTriangle, XCircle } from 'lucide-react';
import { logoutAdmin } from './actions';

export default function ScannerDashboard() {
  const router = useRouter();
  
  // HCI-Optimized Scanner State
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [scanState, setScanState] = useState<'idle' | 'success' | 'warning' | 'error'>('idle');
  const [primaryMessage, setPrimaryMessage] = useState<string>('');
  const [secondaryMessage, setSecondaryMessage] = useState<string>('');

  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [capacity, setCapacity] = useState('');
  const [location, setLocation] = useState('');
  const [formMessage, setFormMessage] = useState('');

  const [dashboardEvents, setDashboardEvents] = useState<any[]>([]);

  // Memoized so we can call it safely in useEffects
  const fetchDashboardData = useCallback(async () => {
    const { data } = await supabase
      .from('events')
      .select('*, tickets(id, student_name, checked_in)')
      .order('date', { ascending: false });

    if (data) setDashboardEvents(data);
  }, []);

  useEffect(() => {
    fetchDashboardData();

    // 1. SUPABASE REALTIME WEBSOCKETS
    // This listens for any changes in the tickets table across the entire network
    const channel = supabase.channel('live-roster')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tickets' }, () => {
        // If Admin B scans a ticket, Admin A's screen silently updates instantly
        fetchDashboardData();
      })
      .subscribe();

    // 2. INITIALIZE SCANNER
    const scanner = new Html5QrcodeScanner("reader", { fps: 10, qrbox: 250 }, false);

    scanner.render(
      async (decodedText) => {
        scanner.clear(); 
        setScanResult(decodedText);
        
        const { data: ticket, error } = await supabase
          .from('tickets')
          .select('*, events(capacity)')
          .eq('id', decodedText)
          .single();

        // HCI: Trigger specific haptic vibrations for different states (if supported by the device)
        const vibrate = (pattern: number | number[]) => {
          if (typeof window !== 'undefined' && navigator.vibrate) {
            navigator.vibrate(pattern);
          }
        };

        if (error || !ticket) {
          setScanState('error');
          setPrimaryMessage('INVALID TICKET');
          setSecondaryMessage('QR Code not found in database.');
          vibrate([300, 100, 300]); // Harsh double buzz for error
          return;
        } 
        
        if (ticket.checked_in) {
          setScanState('warning');
          setPrimaryMessage('FRAUD ALERT');
          setSecondaryMessage(`Ticket already claimed by ${ticket.student_name}.`);
          vibrate([500]); // Long single buzz for warning
          return;
        }

        const { count } = await supabase
          .from('tickets')
          .select('*', { count: 'exact', head: true })
          .eq('event_id', ticket.event_id)
          .eq('checked_in', true);

        const roomCapacity = ticket.events.capacity;
        
        if (count !== null && count >= roomCapacity) {
          setScanState('error');
          setPrimaryMessage('EVENT FULL');
          setSecondaryMessage(`Strict capacity of ${roomCapacity} reached.`);
          vibrate([300, 100, 300]);
        } else {
          await supabase.from('tickets').update({ checked_in: true }).eq('id', ticket.id);
          setScanState('success');
          setPrimaryMessage('ACCESS GRANTED');
          setSecondaryMessage(`Welcome, ${ticket.student_name} (${(count || 0) + 1}/${roomCapacity})`);
          vibrate(200); // Quick, clean buzz for success
        }
      },
      (error) => {} 
    );

    return () => {
      scanner.clear().catch(e => console.error(e));
      supabase.removeChannel(channel); // Clean up the WebSocket when closing
    };
  }, [fetchDashboardData]);

  async function handleCreateEvent(e: React.FormEvent) {
    e.preventDefault();
    setFormMessage('Creating...');

    const { error } = await supabase.from('events').insert([{
      title, date, capacity: parseInt(capacity), location
    }]);

    if (error) {
      setFormMessage('❌ Error creating event.');
    } else {
      setFormMessage('✅ Event successfully created!');
      setTitle(''); setDate(''); setCapacity(''); setLocation('');
      fetchDashboardData(); 
      router.refresh(); 
      setTimeout(() => setFormMessage(''), 3000);
    }
  }

  // HCI: Dynamic rendering for the massive scanner feedback UI
  const getFeedbackUI = () => {
    switch (scanState) {
      case 'success':
        return (
          <div className="bg-emerald-500 text-white p-8 rounded-xl flex flex-col items-center justify-center min-h-[300px] shadow-2xl animate-in fade-in zoom-in duration-300">
            <CheckCircle2 className="w-24 h-24 mb-4 drop-shadow-md" />
            <h3 className="text-4xl md:text-5xl font-black tracking-tighter mb-2 text-center drop-shadow-md">{primaryMessage}</h3>
            <p className="text-xl font-bold opacity-90 text-center">{secondaryMessage}</p>
          </div>
        );
      case 'warning':
        return (
          <div className="bg-amber-500 text-slate-900 p-8 rounded-xl flex flex-col items-center justify-center min-h-[300px] shadow-2xl animate-in fade-in zoom-in duration-300">
            <AlertTriangle className="w-24 h-24 mb-4 drop-shadow-md" />
            <h3 className="text-4xl md:text-5xl font-black tracking-tighter mb-2 text-center drop-shadow-md">{primaryMessage}</h3>
            <p className="text-xl font-bold opacity-90 text-center">{secondaryMessage}</p>
          </div>
        );
      case 'error':
        return (
          <div className="bg-red-600 text-white p-8 rounded-xl flex flex-col items-center justify-center min-h-[300px] shadow-2xl animate-in fade-in zoom-in duration-300">
            <XCircle className="w-24 h-24 mb-4 drop-shadow-md" />
            <h3 className="text-4xl md:text-5xl font-black tracking-tighter mb-2 text-center drop-shadow-md">{primaryMessage}</h3>
            <p className="text-xl font-bold opacity-90 text-center">{secondaryMessage}</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-6xl mx-auto mb-12">
      
      <div className="flex justify-between items-end border-b border-slate-700 pb-6 mb-10">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
            <ScanLine className="text-blue-500 w-8 h-8" />
            Admin Control Center
          </h1>
          {/* Live indicator showing WebSockets are active */}
          <div className="flex items-center gap-2 mt-2 text-sm font-medium text-emerald-400">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
            Live Network Sync Active
          </div>
        </div>
        
        <form action={logoutAdmin}>
          <button type="submit" className="text-sm font-semibold text-slate-400 hover:text-white flex items-center gap-2 transition-colors bg-slate-800 px-4 py-2 rounded-lg border border-slate-700 hover:border-slate-500">
            <LogOut className="w-4 h-4" />
            Lock System
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-10">
        <div className="bg-slate-800 p-8 rounded-xl border border-slate-700 shadow-xl h-fit">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-white">
            <ScanLine className="text-blue-400 w-5 h-5" />
            Door Scanner
          </h2>
          <div className="bg-white p-4 rounded-lg text-black overflow-hidden relative">
            {!scanResult ? (
              <div id="reader" className="w-full"></div>
            ) : (
              <div className="relative">
                {getFeedbackUI()}
                <button 
                  onClick={() => {
                    setScanResult(null);
                    setScanState('idle');
                    window.location.reload();
                  }}
                  className="mt-4 px-6 py-4 bg-slate-900 text-white font-bold rounded-lg hover:bg-black w-full text-lg shadow-lg active:scale-95 transition-transform"
                >
                  Scan Next Ticket
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="bg-slate-800 p-8 rounded-xl border border-slate-700 shadow-xl h-fit">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-white">
            <PlusCircle className="text-green-400 w-5 h-5" />
            Create New Event
          </h2>
          <form onSubmit={handleCreateEvent} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Event Title</label>
              <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Date & Time</label>
                <input type="datetime-local" required value={date} onChange={(e) => setDate(e.target.value)} className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Strict Capacity</label>
                <input type="number" required min="1" value={capacity} onChange={(e) => setCapacity(e.target.value)} className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Location / Room</label>
              <input type="text" required value={location} onChange={(e) => setLocation(e.target.value)} className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg mt-4 shadow-lg active:scale-95 transition-transform">
              Publish Event
            </button>
            {formMessage && <div className="p-3 bg-slate-900 border border-slate-700 rounded-lg text-center font-medium mt-4 text-white">{formMessage}</div>}
          </form>
        </div>
      </div>

      <div className="bg-slate-800 p-8 rounded-xl border border-slate-700 shadow-xl">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-white border-b border-slate-700 pb-4">
          <Users className="text-indigo-400 w-6 h-6" />
          Event Rosters & Live Analytics
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {dashboardEvents.map((event) => {
            const totalTickets = event.tickets?.length || 0;
            const checkedInCount = event.tickets?.filter((t: any) => t.checked_in).length || 0;
            const maxAllowed = Math.floor(event.capacity * 1.2);

            return (
              <div key={event.id} className="bg-slate-900 border border-slate-700 rounded-lg p-5 flex flex-col h-full">
                <div className="mb-4">
                  <h3 className="text-lg font-bold text-white mb-1">{event.title}</h3>
                  <p className="text-sm text-slate-400">{new Date(event.date).toLocaleDateString()} • {event.location || 'TBA'}</p>
                </div>
                
                <div className="flex gap-2 mb-4 text-xs font-semibold">
                  <span className="bg-blue-900/50 text-blue-300 px-3 py-1 rounded-full flex items-center gap-1">
                    <Ticket className="w-3 h-3" />
                    {totalTickets} / {maxAllowed} Booked
                  </span>
                  <span className="bg-emerald-900/50 text-emerald-300 px-3 py-1 rounded-full flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    {checkedInCount} Checked In
                  </span>
                </div>

                <div className="mt-auto bg-slate-800/50 rounded-lg border border-slate-700/50 p-3 overflow-y-auto max-h-40 flex-1">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Registered Guests</h4>
                  {totalTickets === 0 ? (
                    <p className="text-sm text-slate-500 italic">No registrations yet.</p>
                  ) : (
                    <ul className="space-y-2">
                      {event.tickets.map((ticket: any) => (
                        <li key={ticket.id} className="text-sm flex justify-between items-center text-slate-300">
                          <span>{ticket.student_name}</span>
                          {ticket.checked_in && (
                            <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded uppercase font-bold tracking-wider">Present</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}