import React from 'react'
import { Sidebar, Notes } from './components'
import { NotesProvider, useNotes } from './context/NotesContext'

const AppInner = () => {
  const { activeGroupId } = useNotes();
  const modeClass = activeGroupId ? 'show-notes' : 'show-sidebar';

  return (
    <div className={`mainContainer ${modeClass}`}>
      <Sidebar />
      <Notes />
    </div>
  );
};

const App = () => (
  <NotesProvider>
    <AppInner />
  </NotesProvider>
);

export default App;
