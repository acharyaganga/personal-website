import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import '@fontsource/yatra-one/latin-400.css';
import '@fontsource/yatra-one/devanagari-400.css';
import { FaBell, FaCheckSquare, FaFire, FaHome, FaMoon, FaShoppingBasket, FaSun, FaUsers, FaWallet } from 'react-icons/fa';
import './family.css';
import useEntries, { api } from './useEntries';
import { daysUntil, showDate } from './format';
import { DhakaBand, Garland } from './Motifs';
import Home from './Home';
import Budget from './Budget';
import ListView from './ListView';

const TABS = [
  ['home', 'Home', FaHome],
  ['guests', 'Guests', FaUsers],
  ['items', 'Items', FaShoppingBasket],
  ['vendors', 'Vendors', FaBell],
  ['budget', 'Budget', FaWallet],
  ['tasks', 'To do', FaCheckSquare],
  ['ceremony', 'Ceremony', FaFire],
];

function SignIn({ onDone }) {
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      await api('login', 'POST', { password });
      await onDone();
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="fam-banner">
        <Garland />
        <p className="fam-title px-5 pb-8 pt-4 text-center text-4xl" lang="ne">व्रतबन्ध</p>
        <DhakaBand />
      </div>
      <form onSubmit={submit} className="fam-card mx-4 mt-10 max-w-sm space-y-4 p-6 sm:mx-auto sm:p-8">
        <h1 className="text-xl font-semibold">Family only</h1>
        <div>
          <label htmlFor="family-password" className="mb-1 block text-sm font-medium">Family password</label>
          <input
            id="family-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="fam-input"
          />
        </div>
        <button type="submit" disabled={busy} className="fam-btn w-full">{busy ? 'Signing in...' : 'Sign in'}</button>
        <p role="alert" className="fam-warn text-sm">{message}</p>
      </form>
    </>
  );
}

function Countdown({ date }) {
  const days = daysUntil(date);
  if (days === 0) return <p className="fam-title text-3xl">Today!</p>;
  if (days < 0) return null;
  return (
    <p className="flex-shrink-0 text-center">
      <span className="fam-title block text-5xl text-[#ffc34d]">{days}</span>
      <span className="text-sm">{days === 1 ? 'day to go' : 'days to go'}</span>
    </p>
  );
}

function Tabs({ active, onSelect }) {
  const row = useRef(null);
  // On a phone the row scrolls sideways: keep the chosen tab in view.
  useEffect(() => {
    const tab = row.current.querySelector('[aria-current]');
    row.current.scrollTo({ left: tab.offsetLeft - (row.current.clientWidth - tab.offsetWidth) / 2 });
  }, [active]);

  return (
    <nav aria-label="Planner" className="fam-tabs">
      <div ref={row} className="fam-tabs-row relative mx-auto max-w-4xl px-4 sm:px-8">
        {TABS.map(([id, label, Icon]) => (
          <button key={id} type="button" aria-current={active === id ? 'page' : undefined} onClick={() => onSelect(id)} className="fam-tab">
            <Icon className="h-4 w-4" aria-hidden="true" /> {label}
          </button>
        ))}
      </div>
    </nav>
  );
}

export default function FamilyPage({ toggleTheme }) {
  const { status, entries, error, setError, refresh, add, update, remove, signOut } = useEntries();
  const [active, setActive] = useState('home');
  const content = useRef(null);

  useEffect(() => {
    const title = document.title;
    document.title = 'Family planner';
    return () => { document.title = title; };
  }, []);

  // Start a new tab at its top, without jumping back up to the banner.
  useLayoutEffect(() => {
    if (!content.current) return;
    const top = content.current.offsetTop - content.current.previousElementSibling.offsetHeight;
    if (window.scrollY > top) window.scrollTo({ top, behavior: 'instant' });
  }, [active]);

  if (status === 'loading') return <main id="main" className="fam"><p className="pt-24 text-center">Loading...</p></main>;
  if (status === 'signedOut') return <main id="main" className="fam"><SignIn onDone={refresh} /></main>;
  if (status === 'error') {
    return (
      <main id="main" className="fam pt-16">
        <div className="fam-card mx-auto max-w-sm p-6 text-center">
          <p role="alert">{error}</p>
          <button type="button" onClick={refresh} className="fam-btn mt-4">Try again</button>
        </div>
      </main>
    );
  }

  const event = entries.find((e) => e.id === 'event')?.data;
  const common = { onAdd: add, onUpdate: update };
  const listProps = { ...common, eventDate: event?.date, onRemove: remove, onError: setError };
  const where = [
    event?.date && showDate(event.date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }),
    event?.venue,
  ].filter(Boolean).join(', ');

  return (
    <div className="fam">
      <header className="fam-banner">
        <Garland />
        <div className="mx-auto max-w-4xl px-4 pb-6 sm:px-8">
          <div className="-mr-3 flex justify-end">
            <button type="button" onClick={toggleTheme} aria-label="Switch theme" className="fam-btn-plain">
              <FaMoon className="h-4 w-4 dark:hidden" aria-hidden="true" />
              <FaSun className="hidden h-4 w-4 dark:block" aria-hidden="true" />
            </button>
            <button type="button" onClick={signOut} className="fam-btn-plain">Sign out</button>
          </div>
          <div className="flex items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="fam-title text-xl text-[#ffc34d]" lang="ne">व्रतबन्ध</p>
              <h1 className="fam-title break-words text-3xl sm:text-5xl">{event?.name ?? 'Bratabandha'}</h1>
              <p className="mt-2">
                {where || <button type="button" onClick={() => { setActive('home'); setTimeout(() => document.querySelector('.fam input[type=date]')?.focus()); }} className="underline underline-offset-4">Set the date and place</button>}
              </p>
            </div>
            {event?.date && <Countdown date={event.date} />}
          </div>
        </div>
        <DhakaBand />
      </header>

      <Tabs active={active} onSelect={setActive} />

      <main id="main" ref={content} className="mx-auto flow-root min-h-screen max-w-4xl px-4 pb-20 sm:px-8">
        {error && (
          <div role="alert" className="fam-card fam-warn mt-4 flex items-center justify-between gap-3 px-4 py-2">
            <p>{error}</p>
            <button type="button" onClick={() => setError('')} className="py-2 text-sm font-semibold underline">Dismiss</button>
          </div>
        )}
        {active === 'home' && <Home entries={entries} event={event} onOpen={setActive} {...common} />}
        {active === 'budget' && <Budget entries={entries} {...listProps} />}
        {active !== 'home' && active !== 'budget' && (
          <ListView key={active} list={active} entries={entries.filter((e) => e.list === active)} {...listProps} />
        )}
      </main>
    </div>
  );
}
