import { redirect } from 'next/navigation';
import './globals.css'

export default function Home() {
  redirect('/en/dashboard');
}
