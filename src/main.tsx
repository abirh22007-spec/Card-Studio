import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const rootEl = document.getElementById('root');

if (rootEl) {
  try {
    createRoot(rootEl).render(<App />);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    rootEl.innerHTML = '';
    const box = document.createElement('div');
    box.style.cssText =
      'min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#F7F8F5;font-family:sans-serif;color:#0F172A;text-align:center';
    const card = document.createElement('div');
    card.style.cssText =
      'max-width:440px;width:100%;background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:28px;box-shadow:0 10px 25px rgba(0,0,0,0.06)';
    const title = document.createElement('h1');
    title.style.cssText = 'font-size:20px;font-weight:700;margin:0 0 10px';
    title.textContent = 'অ্যাপটি চালু করতে সমস্যা হয়েছে';
    const detail = document.createElement('p');
    detail.style.cssText = 'font-size:13px;color:#475569;margin:0 0 16px;word-break:break-word';
    detail.textContent = message;
    const btn = document.createElement('button');
    btn.style.cssText =
      'padding:10px 20px;border:none;border-radius:10px;background:#0A3F2B;color:#fff;font-weight:700;cursor:pointer';
    btn.textContent = 'আবার চেষ্টা করুন';
    btn.onclick = () => window.location.reload();
    card.appendChild(title);
    card.appendChild(detail);
    card.appendChild(btn);
    box.appendChild(card);
    rootEl.appendChild(box);
  }
}
