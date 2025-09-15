import React, { useEffect, useRef, useState, useMemo } from 'react';
import styles from './styles/notes.module.css';
import { useNotes, useNotesDispatch } from '../context/NotesContext';
import NoNote from './NoNote';
import { enter, enterNote, notesBack } from '../assets';

const initials = (name = "") => {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map(p => p[0]?.toUpperCase() || "").join("");
};

const formatNoteTime = (ts) => {
  const d = new Date(ts);
  const day = d.getDate();
  const month = d.toLocaleString('en-GB', { month: 'short' });
  const year = d.getFullYear();
  let hours = d.getHours();
  const minutes = d.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${day} ${month} ${year} • ${hours}:${minutes} ${ampm}`;
};

const Notes = () => {
  const { groups, notes, activeGroupId } = useNotes();
  const dispatch = useNotesDispatch();

  const hasAnyGroup = groups.length > 0;

  const currentGroup = useMemo(
    () => groups.find(g => g.id === activeGroupId) || null,
    [groups, activeGroupId]
  );

  const notesAsc = useMemo(() => {
    if (!currentGroup) return [];
    const list = notes[activeGroupId] || [];
    return [...list].sort((a, b) => a.createdAt - b.createdAt);
  }, [currentGroup, notes, activeGroupId]);

  const hasNoNotes = notesAsc.length === 0;

  const [value, setValue] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (currentGroup && inputRef.current) inputRef.current.focus();
  }, [currentGroup]);

  const submitNote = () => {
    const text = value.trim();
    if (!text) return;
    dispatch({ type: 'ADD_NOTE', payload: { text } });
    setValue('');
    if (inputRef.current) inputRef.current.focus();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitNote();
  };

  return (
    <main className={`${styles.notesContainer} notesPane`}>

      {currentGroup && (
        <div className={styles.groupHeader}>
          <img
            src={notesBack}
            alt='back button'
            className={styles.backBtn}
            onClick={() =>
              dispatch({ type: 'SELECT_GROUP', payload: { id: null } })}
          />

          <span className={styles.headerAvatar} style={{ background: currentGroup.color }}>
            {initials(currentGroup.name)}
          </span>
          <h3 className={styles.headerTitle}>{currentGroup.name}</h3>
        </div>
      )}

      <section
        className={styles.feed}
        style={{
          top: currentGroup ? '72px' : '0',
          bottom: currentGroup ? 'var(--composer-h)' : '0',
        }}
      >
        {!hasAnyGroup || (!currentGroup && hasNoNotes) ? (
          <NoNote />
        ) : (
          <div className={styles.listWrap}>
            <ul className={styles.list}>
              {notesAsc.map(n => (
                <li key={n.id} className={styles.noteItem}>
                  <div className={styles.noteText}>{n.text}</div>
                  <time className={styles.noteTime}>
                    {formatNoteTime(n.createdAt)}
                  </time>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {currentGroup && (
        <form className={styles.noteForm} onSubmit={handleSubmit}>
          <textarea
            ref={inputRef}
            className={styles.noteFormTextarea}
            placeholder="Enter your text here..........."
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          <button
            type="submit"
            className={styles.sendBtn}
            disabled={!value.trim()}
            aria-label={value.trim() ? "Add note" : "Add note (disabled)"}
          >
            <img
              src={value.trim() ? enterNote : enter}
              alt={value.trim() ? "Send note" : "Send note (disabled)"}
              className={styles.sendIcon}
            />
          </button>
        </form>
      )}
    </main>
  );
};

export default Notes;
