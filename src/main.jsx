import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const sampleBill = {
  type: 'Electricity',
  provider: 'MP Paschim Kshetra Vidyut Vitaran Co.',
  amount: 1840,
  dueDate: '25 December 2026',
  accountEnding: '4821',
  status: 'Pending',
};

const formatMoney = (value) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0,
}).format(value);

function getTomorrowLabel() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
}

function getDateFromPhrase(phrase) {
  const date = new Date();
  const lower = phrase.toLowerCase();
  if (lower.includes('today') || lower.includes('aaj')) return date;
  date.setDate(date.getDate() + 1);
  return date;
}

function formatReminderDate(date) {
  return date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

function App() {
  const [language, setLanguage] = useState('hi-IN');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [heardText, setHeardText] = useState('');
  const [typedText, setTypedText] = useState('');
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Namaste! Main BoloBill hoon. Apne bill ke baare mein poochhiye, ya reminder banaiye.' },
  ]);
  const [reminders, setReminders] = useState([]);
  const [billVisible, setBillVisible] = useState(false);
  const [lastIntent, setLastIntent] = useState('welcome');
  const [notice, setNotice] = useState('');
  const [speechSupported, setSpeechSupported] = useState(true);
  const recognitionRef = useRef(null);
  const transcriptRef = useRef('');

  const localeLabel = useMemo(() => ({
    'hi-IN': 'Hindi / Hinglish',
    'en-IN': 'English (India)',
    'mr-IN': 'Marathi',
  }[language]), [language]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
      return undefined;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = language;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => {
      setIsListening(true);
      setNotice('Listening… Speak naturally.');
      transcriptRef.current = '';
    };
    recognition.onresult = (event) => {
      let finalText = '';
      let interimText = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const phrase = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalText += phrase;
        else interimText += phrase;
      }
      transcriptRef.current = finalText || interimText;
      setHeardText(transcriptRef.current);
    };
    recognition.onerror = (event) => {
      setNotice(event.error === 'no-speech'
        ? 'No speech detected. Please try again.'
        : 'Voice recognition could not hear clearly. Try again or type below.');
      setIsListening(false);
    };
    recognition.onend = () => {
      setIsListening(false);
      const phrase = transcriptRef.current.trim();
      if (phrase) handleUserInput(phrase);
      else if (heardText.trim()) handleUserInput(heardText.trim());
    };
    recognitionRef.current = recognition;
    return () => {
      try { recognition.abort(); } catch (error) { /* Browser may already have stopped. */ }
    };
  }, [language]);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  function speak(text) {
    if (!('speechSynthesis' in window)) {
      setNotice('Speech playback is unavailable in this browser. Read the response on screen.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    utterance.rate = 0.92;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }

  function addAssistantMessage(text, shouldSpeak = true) {
    setMessages((current) => [...current, { role: 'assistant', text }]);
    if (shouldSpeak) speak(text);
  }

  function startListening() {
    setNotice('');
    setHeardText('');
    transcriptRef.current = '';
    if (!speechSupported || !recognitionRef.current) {
      setNotice('Speech recognition is not supported here. Use the text box below.');
      return;
    }
    try {
      recognitionRef.current.start();
    } catch (error) {
      setNotice('Microphone is already active. Please wait or try again.');
    }
  }

  function stopListening() {
    try { recognitionRef.current?.stop(); } catch (error) { /* Ignore stop race. */ }
  }

  function createReminder(phrase) {
    const reminderDate = getDateFromPhrase(phrase);
    const reminder = {
      id: Date.now(),
      date: reminderDate,
      dateLabel: formatReminderDate(reminderDate),
      time: phrase.toLowerCase().includes('evening') || phrase.includes('shaam') ? '6:00 PM' : '10:00 AM',
      bill: sampleBill.type,
      amount: sampleBill.amount,
      createdAt: new Date().toISOString(),
    };
    setReminders((existing) => [reminder, ...existing]);
    setLastIntent('reminder');
    return reminder;
  }

  function handleUserInput(rawText) {
    const text = rawText.trim();
    if (!text) return;
    setMessages((current) => [...current, { role: 'user', text }]);
    setHeardText(text);
    setNotice('');
    const lower = text.toLowerCase();
    const asksBill = /bill|bijli|electric|light|amount|kitna|कितना|बिल|विद्युत|मीटर/.test(lower);
    const asksReminder = /remind|reminder|yaad|याद|kal|tomorrow|aaj|आज|कल/.test(lower);
    const confirms = /haan|han|yes|confirm|theek|ठीक|हाँ|हो|sure/.test(lower);

    if (asksReminder && (lastIntent === 'bill' || asksBill)) {
      const reminder = createReminder(text);
      const reply = language === 'mr-IN'
        ? `ठीक आहे! ${reminder.dateLabel} रोजी ${reminder.time} वाजता बिलाची आठवण करून देईन. हा prototype reminder आहे.`
        : language === 'en-IN'
          ? `Done. I added a reminder for ${reminder.dateLabel} at ${reminder.time} for your electricity bill. This is a prototype reminder.`
          : `Theek hai! ${reminder.dateLabel} ko ${reminder.time} baje aapko electricity bill yaad dila dunga. Ye prototype reminder hai.`;
      addAssistantMessage(reply);
      return;
    }

    if (asksBill) {
      setBillVisible(true);
      setLastIntent('bill');
      const reply = language === 'mr-IN'
        ? `तुमचे वीज बिल ${formatMoney(sampleBill.amount)} आहे. देय तारीख ${sampleBill.dueDate} आहे. उद्या सकाळी आठवण करून देऊ का?`
        : language === 'en-IN'
          ? `Your electricity bill is ${formatMoney(sampleBill.amount)}. It is due on ${sampleBill.dueDate}. Would you like a reminder tomorrow morning?`
          : `Aapka electricity bill ${formatMoney(sampleBill.amount)} hai. Last date ${sampleBill.dueDate} hai. Kya kal subah reminder laga doon?`;
      addAssistantMessage(reply);
      return;
    }

    if (asksReminder || confirms) {
      const reminder = createReminder(text);
      const reply = `Reminder set! ${reminder.dateLabel} ko ${reminder.time} baje electricity bill yaad dilaya jayega. Ye prototype reminder hai.`;
      addAssistantMessage(reply);
      return;
    }

    const fallback = language === 'en-IN'
      ? 'I can check your electricity bill or set a reminder. Try saying: “How much is my electricity bill?”'
      : language === 'mr-IN'
        ? 'मी वीज बिल तपासू शकते किंवा आठवण सेट करू शकते. “माझे वीज बिल किती आहे?” असे बोला.'
        : 'Main electricity bill check kar sakta hoon ya reminder set kar sakta hoon. Boliye: “Mera electricity bill kitna hai?”';
    addAssistantMessage(fallback);
    setLastIntent('welcome');
  }

  function submitTyped(event) {
    event.preventDefault();
    const value = typedText.trim();
    if (!value) return;
    setTypedText('');
    handleUserInput(value);
  }

  function clearConversation() {
    setMessages([{ role: 'assistant', text: 'Namaste! Main BoloBill hoon. Apne bill ke baare mein poochhiye, ya reminder banaiye.' }]);
    setReminders([]);
    setBillVisible(false);
    setLastIntent('welcome');
    setHeardText('');
    setNotice('Conversation reset. Start speaking whenever you are ready.');
  }

  function quickBillCheck() {
    handleUserInput('Mera electricity bill kitna hai?');
  }

  function quickReminder() {
    handleUserInput('Kal subah electricity bill yaad dila dena.');
  }

  const micStatus = isListening ? 'Listening' : isSpeaking ? 'Speaking' : 'Ready';

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="BoloBill home">
          <span className="brand-icon">बी</span>
          <span><strong>BoloBill</strong><small>Bills by voice</small></span>
        </a>
        <label className="language-select">
          <span className="sr-only">Voice language</span>
          <select value={language} onChange={(event) => setLanguage(event.target.value)}>
            <option value="hi-IN">Hindi / Hinglish</option>
            <option value="en-IN">English (India)</option>
            <option value="mr-IN">Marathi</option>
          </select>
        </label>
      </header>

      <main className="main-grid" id="home">
        <section className="hero-panel">
          <div className="eyebrow"><span className="live-dot" /> VOICE ASSISTANT <span className="prototype-tag">DEMO</span></div>
          <h1>Namaste!<br/><span>Bolkar bills</span> manage karein.</h1>
          <p className="hero-copy">Typing ki zaroorat nahi. Apni language mein boliye, main bill aur reminder mein help karunga.</p>
          <div className={`voice-orb ${isListening ? 'listening' : ''} ${isSpeaking ? 'speaking' : ''}`}>
            <div className="orb-ring ring-one"/><div className="orb-ring ring-two"/><div className="orb-ring ring-three"/>
            <button className="mic-button" onClick={isListening ? stopListening : startListening} aria-label={isListening ? 'Stop listening' : 'Start voice conversation'}>
              <span className="mic-icon">{isListening ? '■' : '🎙️'}</span>
              <span className="mic-label">{isListening ? 'Stop' : 'Tap to speak'}</span>
            </button>
          </div>
          <div className={`status-pill status-${micStatus.toLowerCase()}`}><span className="status-indicator"/>{micStatus}</div>
          <p className="language-note">Voice language: <strong>{localeLabel}</strong></p>
          {heardText && <div className="recognized"><span>Heard:</span> “{heardText}”</div>}
          {notice && <div className="notice" role="status">{notice}</div>}
          {!speechSupported && <div className="notice warning">This browser does not support speech recognition. Use the text input below.</div>}
          <div className="quick-actions">
            <button onClick={quickBillCheck}>Check my bill <span>→</span></button>
            <button onClick={quickReminder}>Set tomorrow reminder <span>→</span></button>
          </div>
        </section>

        <section className="workspace">
          <div className="section-heading">
            <div><span className="eyebrow dark">YOUR HOUSEHOLD</span><h2>Bill overview</h2></div>
            <span className="sample-label">Sample data</span>
          </div>
          <div className="bill-card">
            <div className="bill-card-top"><span className="bill-icon">⚡</span><span className="pending-badge">Pending</span></div>
            <p className="bill-provider">{sampleBill.provider}</p>
            <p className="bill-type">Electricity bill</p>
            <h3>{formatMoney(sampleBill.amount)}</h3>
            <div className="bill-meta"><span>Due date</span><strong>{sampleBill.dueDate}</strong></div>
            <div className="bill-meta"><span>Consumer number</span><strong>•••• {sampleBill.accountEnding}</strong></div>
            {billVisible && <div className="bill-revealed">Bill details shown because you asked by voice or selected Check my bill.</div>}
          </div>
          <div className="reminder-section">
            <div className="section-heading compact"><h2>Reminders</h2><span className="count">{reminders.length}</span></div>
            {reminders.length === 0 ? (
              <div className="empty-reminders"><span className="calendar-icon">▦</span><div><strong>No reminders yet</strong><p>Say “Kal subah yaad dila dena” after checking your bill.</p></div></div>
            ) : (
              <div className="reminder-list">
                {reminders.map((reminder) => <div className="reminder-item" key={reminder.id}>
                  <span className="reminder-check">✓</span><div className="reminder-details"><strong>{reminder.bill} bill reminder</strong><small>{reminder.dateLabel} · {reminder.time}</small></div><span className="reminder-amount">{formatMoney(reminder.amount)}</span>
                </div>)}
              </div>
            )}
          </div>
          <div className="conversation-card">
            <div className="section-heading compact"><h2>Conversation</h2><button className="reset-button" onClick={clearConversation}>Reset</button></div>
            <div className="chat-list" aria-live="polite">
              {messages.map((message, index) => <div className={`chat-message ${message.role}`} key={`${index}-${message.text}`}>
                <span className="chat-avatar">{message.role === 'assistant' ? 'बी' : '👤'}</span>
                <div className="chat-bubble"><p>{message.text}</p>{message.role === 'assistant' && <button className="replay-button" onClick={() => speak(message.text)}>▶ Listen again</button>}</div>
              </div>)}
            </div>
            <form className="text-fallback" onSubmit={submitTyped}>
              <input value={typedText} onChange={(event) => setTypedText(event.target.value)} placeholder="Or type a command…" aria-label="Type a command" />
              <button type="submit" disabled={!typedText.trim()}>Send</button>
            </form>
            <p className="fallback-hint">Text is a fallback. Voice is the primary experience.</p>
          </div>
        </section>
      </main>
      <footer className="footer"><span>BoloBill prototype</span><span>Payments are not connected · Reminders are demo-only</span></footer>
    </div>
  );
}


createRoot(document.getElementById('root')).render(<App />);
