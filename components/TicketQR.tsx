'use client'; // This magic keyword tells Next.js to run this in the browser!

import { QRCodeSVG } from 'qrcode.react';

export default function TicketQR({ ticketId }: { ticketId: string }) {
  return (
    <div className="flex justify-center p-4 bg-white border border-gray-100 rounded-lg shadow-sm">
      <QRCodeSVG value={ticketId} size={150} />
    </div>
  );
}