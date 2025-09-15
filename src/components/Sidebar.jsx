import React from 'react'
import styles from './styles/sidebar.module.css'
import { addNote } from '../assets'
import { useNotes, useNotesDispatch } from '../context/NotesContext'
import CreateGroupModal from './CreateGroupModal'

const initials = (name = "") => {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map(p => p[0]?.toUpperCase() || "").join("");
};

const Sidebar = () => {
  const { groups, activeGroupId, isMakingGroup } = useNotes();
  const dispatch = useNotesDispatch();

  return (
    <>
      <aside className={`${styles.sidebar} sidebarPane`}>
        <header className={styles.heading}>
          <h1>Pocket Notes</h1>
        </header>

        <section className={styles.groupList}>
          {groups.map(g => (
            <button
              key={g.id}
              className={`${styles.groupItem} ${activeGroupId === g.id ? styles.active : ""}`}
              onClick={() => dispatch({ type: 'SELECT_GROUP', payload: { id: g.id } })}
            >
              <span className={styles.avatar} style={{ background: g.color }}>
                {initials(g.name)}
              </span>
              <span className={styles.label}>{g.name}</span>
            </button>
          ))}
        </section>

        <div
          className={styles.addNoteBtn}
          onClick={() => dispatch({ type: 'OPEN_GROUP_FORM' })}
          role="button"
          aria-label="Create group"
          title="Create group"
        >
          <img src={addNote} alt='add' />
        </div>
      </aside>

      {isMakingGroup && <CreateGroupModal />}
    </>
  )
}

export default Sidebar
