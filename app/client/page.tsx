import { supabase } from '@/lib/supabase';
import { revalidatePath } from 'next/cache';
import TicketQR from '@/components/TicketQR'; 
import { Calendar, Users, Ticket, MapPin, CheckCircle2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default async function Home() {
  // We use Supabase's powerful join feature to pull the event AND a count of how many tickets have been generated for it
  const { data: events } = await supabase.from('events').select('*, tickets(count)');
  const { data: tickets } = await supabase.from('tickets').select('id, student_name, events(title, location)');

  async function bookTicket(formData: FormData) {
    'use server';
    const studentName = formData.get('name');
    const eventId = formData.get('eventId');
    await supabase.from('tickets').insert([{ student_name: studentName, event_id: eventId }]);
    revalidatePath('/client'); 
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <div className="bg-gradient-to-r from-blue-700 to-indigo-800 pb-24 pt-16 px-8 shadow-inner">
        <div className="max-w-6xl mx-auto">
        <Link 
            href="/" 
            className="inline-flex items-center gap-2 text-blue-200 hover:text-white transition-colors font-medium text-sm mb-8 bg-white/10 px-4 py-2 rounded-lg w-fit hover:bg-white/20"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Main Menu
          </Link>
          <div className="flex items-center gap-3 mb-2">
            <Ticket className="w-8 h-8 text-blue-300" />
            <h1 className="text-4xl font-extrabold text-white tracking-tight">
              Campus<span className="text-blue-300">Tickets</span>
            </h1>
          </div>
          <p className="text-blue-100 text-lg max-w-xl mt-4">The official portal for discovering university events and managing your digital access passes.</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-8 -mt-12 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT COLUMN: Events */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-6 h-6 text-indigo-700" />
              <h2 className="text-2xl font-bold text-slate-800">Upcoming Events</h2>
            </div>
            
            <div className="grid gap-6">
              {events?.map((event) => {
                // Determine overbooking logic
                // event.tickets[0].count gets the number of tickets generated so far
                const currentTickets = event.tickets[0].count; 
                const maxAllowed = Math.floor(event.capacity * 1.2); // 20% overbooking buffer
                const isSoldOut = currentTickets >= maxAllowed;

                return (
                  <div key={event.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow duration-200">
                    <h3 className="text-xl font-bold text-slate-900 mb-4">{event.title}</h3>
                    
                    <div className="flex flex-col sm:flex-row gap-4 mb-6 text-sm text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        <span>{new Date(event.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-slate-400" />
                        <span>{event.capacity} strict limit</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-slate-400" />
                        {/* Dynamic location display */}
                        <span>{event.location || 'TBA'}</span>
                      </div>
                    </div>
                    
                    {/* Hide form if the overbooking limit is reached */}
                    {isSoldOut ? (
                      <div className="px-4 py-3 bg-red-50 text-red-700 font-semibold rounded-lg border border-red-100 text-center">
                        All Access Passes Claimed
                      </div>
                    ) : (
                      <form action={bookTicket} className="flex gap-3">
                        <input type="hidden" name="eventId" value={event.id} />
                        <input type="text" name="name" placeholder="Enter your full name" required className="flex-1 border border-slate-300 px-4 py-2.5 rounded-lg focus:ring-2 focus:ring-blue-600 outline-none text-sm" />
                        <button type="submit" className="px-6 py-2.5 bg-blue-700 text-white text-sm font-semibold rounded-lg hover:bg-blue-800 shadow-sm">
                          Reserve Seat
                        </button>
                      </form>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT COLUMN: Tickets */}
          <div className="lg:col-span-5 space-y-6">
            <div className="flex items-center gap-2 mb-2">
              <Ticket className="w-6 h-6 text-indigo-700" />
              <h2 className="text-2xl font-bold text-slate-800">My Digital Wallet</h2>
            </div>
            
            <div className="space-y-4">
              {tickets?.map((ticket: any) => (
                <div key={ticket.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
                  <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                    <div>
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Admit One</span>
                      <h3 className="font-bold text-slate-900 leading-tight">{ticket.events?.title}</h3>
                      {/* Show location on the ticket itself */}
                      <p className="text-xs text-slate-500 mt-1">{ticket.events?.location}</p>
                    </div>
                    <CheckCircle2 className="w-6 h-6 text-green-500" />
                  </div>
                  
                  <div className="p-6 flex flex-col items-center">
                    <p className="text-sm text-slate-500 mb-4">Issued to: <span className="font-semibold text-slate-900">{ticket.student_name}</span></p>
                    <div className="p-3 bg-white border-2 border-slate-100 rounded-xl shadow-sm mb-3">
                      <TicketQR ticketId={ticket.id} />
                    </div>
                    <p className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">{ticket.id.split('-')[0]}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}