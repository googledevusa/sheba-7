'use client';

import { useState, useEffect } from 'react';
import AdminPanel from '@/components/AdminPanel';
import { useLanguage } from '@/lib/LanguageContext';

export default function AdminPage() {
  const { lang, setLang } = useLanguage();
  const [authorized, setAuthorized] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    let cancelled = false;

    fetch('/backend/admin/auth', { cache: 'no-store' })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || 'Unable to verify admin session.');
        }
        if (!cancelled) setAuthorized(Boolean(result.authorized));
      })
      .catch((error) => {
        console.error('Unable to verify admin session:', error);
        if (!cancelled) {
          setAuthError(
            lang === 'bn'
              ? 'অ্যাডমিন লগইন যাচাই করা যায়নি। সার্ভার কনফিগারেশন পরীক্ষা করুন।'
              : 'Unable to verify admin sign-in. Check the server configuration.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setCheckingAuth(false);
      });

    return () => {
      cancelled = true;
    };
  }, [lang]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');

    try {
      const response = await fetch('/backend/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const result = await response.json();

      if (!response.ok) {
        setAuthError(
          response.status === 401
            ? lang === 'bn'
              ? 'ভুল পাসকোড! অনুগ্রহ করে সঠিক অ্যাডমিন পাসকোড দিন।'
              : 'Incorrect passcode. Please enter the valid admin passcode.'
            : result.error || 'Unable to sign in. Check the server configuration.'
        );
        return;
      }

      setAuthorized(true);
      setPasscodeInput('');
    } catch (error) {
      console.error('Admin sign-in request failed:', error);
      setAuthError(
        lang === 'bn'
          ? 'লগইন অনুরোধ সম্পন্ন হয়নি। আবার চেষ্টা করুন।'
          : 'The sign-in request failed. Please try again.'
      );
    }
  };

  const handleLogout = async () => {
    setAuthorized(false);
    setPasscodeInput('');

    try {
      const response = await fetch('/backend/admin/auth', { method: 'DELETE' });
      if (!response.ok) throw new Error(`Logout failed with status ${response.status}.`);
    } catch (error) {
      console.error('Admin sign-out request failed:', error);
    }
  };

  if (checkingAuth) {
    return null;
  }

  return (
    <main className="admin-page-wrap">
      {/* Top Admin Header Bar */}
      <header className="admin-topbar-header">
        <div className="container admin-topbar-inner">
          <div className="admin-topbar-left">
            <a href="/" className="admin-back-link">
              {lang === 'bn' ? '← মূল ওয়েবসাইটে ফিরে যান' : '← Back to Website'}
            </a>
            <span className="admin-topbar-divider">|</span>
            <strong className="admin-topbar-title">
              {lang === 'bn'
                ? 'সেবা ট্রাভেলস অ্যাডমিন প্যানেল'
                : 'Sheba Travels Admin Panel'}
            </strong>
          </div>

          <div className="admin-topbar-actions">
            <button
              type="button"
              className="admin-lang-btn"
              onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
            >
              {lang === 'bn' ? 'English' : 'বাংলা'}
            </button>

            {authorized && (
              <button
                type="button"
                className="admin-logout-btn"
                onClick={handleLogout}
              >
                {lang === 'bn' ? 'লগআউট' : 'Logout'}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Passcode Gate or Full Admin Dashboard */}
      {!authorized ? (
        <section className="admin-login-section">
          <div className="admin-login-card">
            <span className="planner-pill">ADMIN ACCESS</span>
            <h2>{lang === 'bn' ? 'অ্যাডমিন লগইন' : 'Admin Sign In'}</h2>
            <p>
              {lang === 'bn'
                ? 'ওমরাহ প্যাকেজ, বিল্ডার ধাপ, হেডার এবং ফুটার পরিচালনা করতে অ্যাডমিন পাসকোড দিন।'
                : 'Enter your admin passcode to manage Umrah packages, builder steps, header, and footer.'}
            </p>

            <form onSubmit={handleLogin} className="admin-login-form">
              <label htmlFor="adminPasscode">
                {lang === 'bn' ? 'অ্যাডমিন পাসকোড' : 'Admin Passcode'}
              </label>
              <input
                id="adminPasscode"
                type="password"
                required
                value={passcodeInput}
                onChange={(e) => {
                  setPasscodeInput(e.target.value);
                  setAuthError('');
                }}
                placeholder={lang === 'bn' ? 'পাসকোড লিখুন...' : 'Enter passcode...'}
              />

              {authError && <div className="portal-error-box">{authError}</div>}

              <button type="submit" className="summary-finish-btn">
                {lang === 'bn' ? 'অ্যাডমিন প্যানেলে প্রবেশ করুন →' : 'Enter Admin Panel →'}
              </button>
            </form>
          </div>
        </section>
      ) : (
        <AdminPanel />
      )}
    </main>
  );
}
