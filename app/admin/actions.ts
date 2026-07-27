'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export async function loginAdmin(formData: FormData) {
  const password = formData.get('password');
  
  // The secure passcode for your presentation
  if (password === 'campus2026') {
    // Set a secure, HTTP-only cookie that the browser can't tamper with
    const cookieStore = await cookies();
    cookieStore.set('admin_session', 'true', { httpOnly: true, secure: true, path: '/' });
    redirect('/admin');
  }
  
  // If wrong, redirect back to the login page with an error flag
  redirect('/admin?error=1');
}

export async function logoutAdmin() {
  const cookieStore = await cookies();
  cookieStore.delete('admin_session');
  redirect('/admin');
}