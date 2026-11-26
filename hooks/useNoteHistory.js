import { useState } from "react";

// Sebelumnya logic undo/redo ini duplikat persis di TambahNoteScreen.js dan
// EditNoteScreen.js. Sekarang jadi satu hook yang dipakai bersama.
export default function useNoteHistory(initialTitle = "", initialContent = "") {
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [history, setHistory] = useState([
    { title: initialTitle, content: initialContent },
  ]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const handleInputChange = (field, value) => {
    const newEntry = { ...history[historyIndex], [field]: value };
    const newHistory = [...history.slice(0, historyIndex + 1), newEntry];
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    if (field === "title") setTitle(value);
    if (field === "content") setContent(value);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      const prev = history[historyIndex - 1];
      setHistoryIndex(historyIndex - 1);
      setTitle(prev.title);
      setContent(prev.content);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const next = history[historyIndex + 1];
      setHistoryIndex(historyIndex + 1);
      setTitle(next.title);
      setContent(next.content);
    }
  };

  // Dipakai EditNoteScreen setelah note asli selesai dimuat dari AsyncStorage,
  // supaya history mulai dari isi note tersebut (bukan dari string kosong).
  const resetHistory = (newTitle, newContent) => {
    setTitle(newTitle);
    setContent(newContent);
    setHistory([{ title: newTitle, content: newContent }]);
    setHistoryIndex(0);
  };

  return {
    title,
    content,
    handleInputChange,
    handleUndo,
    handleRedo,
    resetHistory,
  };
}
