import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Keyboard,
  Pressable,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { MaterialIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { API_BASE_URL } from "../config";
import useNoteHistory from "../hooks/useNoteHistory";

export default function EditNoteScreen({ route, navigation }) {
  // FIX (bug 1.1): sebelumnya menerima `noteIndex` yang bisa merujuk ke item
  // yang salah kalau dibuka dari daftar hasil search. Sekarang menerima
  // `noteId` yang stabil, tidak bergantung pada urutan/filter apapun.
  const { noteId } = route.params;
  const insets = useSafeAreaInsets();
  const {
    title,
    content,
    handleInputChange,
    handleUndo,
    handleRedo,
    resetHistory,
  } = useNoteHistory("", "");
  const [isHovered, setIsHovered] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const loadNote = async () => {
      try {
        const savedNotes = await AsyncStorage.getItem("notes");
        const notes = savedNotes ? JSON.parse(savedNotes) : [];
        const found = Array.isArray(notes)
          ? notes.find((n) => n.id === noteId)
          : null;
        if (found) {
          resetHistory(found.title, found.content);
        } else {
          console.error("Note tidak ditemukan untuk id:", noteId);
        }
      } catch (error) {
        console.error("Failed to load note", error);
      } finally {
        setLoaded(true);
      }
    };
    loadNote();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [noteId]);

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      "keyboardDidShow",
      () => {}
    );
    const keyboardDidHideListener = Keyboard.addListener(
      "keyboardDidHide",
      () => {}
    );
    return () => {
      keyboardDidHideListener.remove();
      keyboardDidShowListener.remove();
    };
  }, []);

  const handleSave = async () => {
    // FIX (bug 1.2, sama seperti TambahNoteScreen): local-first. Simpan ke
    // AsyncStorage dulu, baru sync ke server best-effort — kegagalan sync
    // tidak lagi membuat perubahan lokal batal tersimpan.
    try {
      const savedNotes = await AsyncStorage.getItem("notes");
      const parsedNotes = savedNotes ? JSON.parse(savedNotes) : [];
      if (!Array.isArray(parsedNotes)) {
        console.error("Notes data is corrupted");
        return;
      }

      const idx = parsedNotes.findIndex((n) => n.id === noteId);
      if (idx === -1) {
        console.error("Note tidak ditemukan untuk id:", noteId);
        return;
      }

      const updatedNote = {
        ...parsedNotes[idx],
        title,
        content,
        timestamp: new Date().toISOString(),
      };
      parsedNotes[idx] = updatedNote;
      await AsyncStorage.setItem("notes", JSON.stringify(parsedNotes));

      if (API_BASE_URL) {
        fetch(`${API_BASE_URL}/notes/${noteId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updatedNote),
        }).catch((error) =>
          console.warn(
            "Gagal sync perubahan ke server (offline?):",
            error.message
          )
        );
      }

      navigation.goBack();
    } catch (error) {
      console.error("Failed to save note", error);
    }
  };

  if (!loaded) {
    return <View style={[styles.container, { paddingTop: insets.top + 8 }]} />;
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          {({ pressed }) => (
            <MaterialIcons
              name="arrow-back"
              size={30}
              color={pressed ? "orange" : "white"}
            />
          )}
        </Pressable>
        <Pressable onPress={handleUndo} style={styles.iconButton}>
          {({ pressed }) => (
            <MaterialIcons
              name="undo"
              size={26}
              color={pressed ? "orange" : "white"}
            />
          )}
        </Pressable>
        <Pressable onPress={handleRedo} style={styles.iconButton}>
          {({ pressed }) => (
            <MaterialIcons
              name="redo"
              size={26}
              color={pressed ? "orange" : "white"}
            />
          )}
        </Pressable>
      </View>
      <TextInput
        style={styles.titleInput}
        placeholder="Title"
        placeholderTextColor="gray"
        value={title}
        onChangeText={(text) => handleInputChange("title", text)}
      />
      <TextInput
        style={styles.contentInput}
        placeholder="Write something..."
        placeholderTextColor="gray"
        multiline
        value={content}
        onChangeText={(text) => handleInputChange("content", text)}
      />
      <TouchableOpacity
        style={[styles.saveButton, isHovered && styles.saveButtonHovered]}
        onPress={handleSave}
        onPressIn={() => setIsHovered(true)}
        onPressOut={() => setIsHovered(false)}
      >
        <Text style={styles.saveButtonText}>Save</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    padding: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  backButton: {
    marginRight: 16,
  },
  iconButton: {
    marginRight: 16,
  },
  titleInput: {
    backgroundColor: "#333",
    color: "white",
    fontSize: 18,
    padding: 8,
    borderRadius: 5,
    marginBottom: 16,
  },
  contentInput: {
    backgroundColor: "#333",
    color: "white",
    fontSize: 16,
    padding: 8,
    borderRadius: 5,
    flex: 1,
    textAlignVertical: "top",
  },
  saveButton: {
    backgroundColor: "#ff5722",
    padding: 15,
    borderRadius: 5,
    alignItems: "center",
    marginVertical: 20,
  },
  saveButtonHovered: {
    backgroundColor: "#ff7f50",
  },
  saveButtonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
});
