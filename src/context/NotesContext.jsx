import React, { createContext, useContext, useEffect, useReducer } from "react";

const StateContext = createContext(null);
const DispatchContext = createContext(null);

const STORAGE_KEY = "pocket_notes_v1";

const defaultState = {
  groups: [],
  notes: {},
  activeGroupId: null,
  isMakingGroup: false,
};

const fixOldData = (saved) => {
  if (!saved) return defaultState;

  if (Array.isArray(saved?.notesList) && (!saved.groups || !saved.notes)) {
    const newId =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `g_${Date.now().toString(36)}`;

    return {
      groups: [{ id: newId, name: "My Notes", color: "#1f6bff" }],
      notes: { [newId]: saved.notesList },
      activeGroupId: null,
      isMakingGroup: false,
    };
  }

  const groups = Array.isArray(saved.groups) ? saved.groups : [];
  const notes =
    saved.notes && typeof saved.notes === "object" ? saved.notes : {};

  return {
    groups,
    notes,
    activeGroupId: groups.some((g) => g.id === saved.activeGroupId)
      ? saved.activeGroupId
      : null,
    isMakingGroup: false,
  };
};

const loadFromStorage = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    return fixOldData(JSON.parse(raw));
  } catch {
    return defaultState;
  }
};

const formatName = (str = "") =>
  String(str).replace(/\s+/g, " ").trim().toLowerCase();

const reducer = (state, action) => {
  switch (action.type) {
    case "OPEN_GROUP_FORM":
      return { ...state, isMakingGroup: true, activeGroupId: null };

    case "CLOSE_GROUP_FORM":
      return { ...state, isMakingGroup: false };

    case "CREATE_GROUP": {
      const rawName = action.payload?.name ?? "";
      const name = rawName.replace(/\s+/g, " ").trim();
      const color = action.payload?.color;
      if (!name || !color) return { ...state, isMakingGroup: true };

      const exists = state.groups.some(
        (g) => formatName(g.name) === formatName(name)
      );
      if (exists) return { ...state, isMakingGroup: true };

      const id =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `g_${Date.now().toString(36)}`;

      const newGroup = { id, name, color };
      return {
        ...state,
        groups: [...state.groups, newGroup],
        notes: { ...state.notes, [id]: [] },
        activeGroupId: null,
        isMakingGroup: false,
      };
    }

    case "SELECT_GROUP": {
      const id = action.payload?.id || null;
      const exists = state.groups.some((g) => g.id === id);
      return { ...state, activeGroupId: exists ? id : null };
    }

    case "ADD_NOTE": {
      const text = action.payload?.text?.trim();
      const gid = state.activeGroupId;
      if (!text || !gid) return state;

      const newNote = {
        id:
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : Date.now().toString(36),
        text,
        createdAt: Date.now(),
      };

      const prev = state.notes[gid] || [];
      return {
        ...state,
        notes: { ...state.notes, [gid]: [...prev, newNote] },
      };
    }

    case "DELETE_NOTE": {
      const gid = state.activeGroupId;
      if (!gid) return state;
      const filtered = (state.notes[gid] || []).filter(
        (n) => n.id !== action.payload?.id
      );
      return {
        ...state,
        notes: { ...state.notes, [gid]: filtered },
      };
    }

    default:
      return state;
  }
};

const NotesProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, defaultState, loadFromStorage);

  useEffect(() => {
    const { groups, notes, activeGroupId } = state;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ groups, notes, activeGroupId })
    );
  }, [state]);

  return (
    <StateContext.Provider value={state}>
      <DispatchContext.Provider value={dispatch}>
        {children}
      </DispatchContext.Provider>
    </StateContext.Provider>
  );
};

const useNotes = () => {
  const ctx = useContext(StateContext);
  if (!ctx) throw new Error("useNotes must be used within NotesProvider");
  return ctx;
};

const useNotesDispatch = () => {
  const ctx = useContext(DispatchContext);
  if (!ctx) throw new Error("useNotesDispatch must be used within NotesProvider");
  return ctx;
};

export {
  NotesProvider,
  useNotes,
  useNotesDispatch,
  reducer,
  formatName,
  loadFromStorage,
  fixOldData,
};
