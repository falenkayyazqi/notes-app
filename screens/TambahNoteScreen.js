import React from "react";
import { StyleSheet, View, TextInput, Keyboard, Pressable } from "react-native";
import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { MaterialIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { API_BASE_URL } from "../config";
import { generateId } from "../utils/id";
import useNoteHistory from "../hooks/useNoteHistory";

export default function TambahNoteScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { title, content, handleInputChange, handleUndo, handleRedo } =
    useNoteHistory("", "");
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      "keyboardDidShow",
      () => setIsEditing(true)
    );
    const keyboardDidHideListener = Keyboard.addListener(
      "keyboardDidHide",
      () => setIsEditing(false)
    );

    return () => {
      keyboardDidHideListener.remove();
      keyboardDidShowListener.remove();
    };
  }, []);

  const handleSave = async () => {
    // FIX (bug 1.2): sebelumnya fetch ke server dipanggil DULU, dan kalau
    // gagal (server tidak reachable) note tidak pernah tersimpan sama
    // sekali, bahkan secara lokal. Sekarang local-first: simpan ke
    // AsyncStorage dulu, baru coba sync ke server secara best-effort.
    try {
      if (!title.trim() && !content.trim()) {
        navigation.goBack();
        return;
      }

      const newNote = {
        id: generateId(),
        title,
        content,
        timestamp: new Date().toISOString(),
      };

      const existingNotes = await AsyncStorage.getItem("notes");
      let notes = existingNotes ? JSON.parse(existingNotes) : [];
      if (!Array.isArray(notes)) notes = [];

      notes.push(newNote);
      await AsyncStorage.setItem("notes", JSON.stringify(notes));

      if (API_BASE_URL) {
        fetch(`${API_BASE_URL}/notes`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newNote),
        }).catch((error) =>
          console.warn(
            "Gagal sync note baru ke server (offline?):",
            error.message
          )
        );
      }

      setIsEditing(false);
      navigation.goBack();
    } catch (error) {
      console.error("Failed to save note", error);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      <View style={styles.iconContainer}>
        {isEditing ? (
          <Pressable onPress={handleSave} style={styles.checkButton}>
            {({ pressed }) => (
              <MaterialIcons
                name="check"
                size={30}
                color={pressed ? "orange" : "white"}
              />
            )}
          </Pressable>
        ) : (
          <Pressable
            onPress={() => navigation.goBack()}
            style={styles.backIcon}
          >
            {({ pressed }) => (
              <MaterialIcons
                name="arrow-back"
                size={30}
                color={pressed ? "orange" : "white"}
              />
            )}
          </Pressable>
        )}
        <Pressable onPress={handleUndo} style={styles.iconButton}>
          {({ pressed }) => (
            <MaterialIcons
              name="undo"
              size={30}
              color={pressed ? "orange" : "white"}
            />
          )}
        </Pressable>
        <Pressable onPress={handleRedo} style={styles.iconButton}>
          {({ pressed }) => (
            <MaterialIcons
              name="redo"
              size={30}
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    padding: 16,
  },
  checkButton: {
    marginBottom: 16,
    right: 260,
  },
  backIcon: {
    marginBottom: 16,
    right: 260,
  },
  iconContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: 1,
  },
  iconButton: {
    marginLeft: 16,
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
});
