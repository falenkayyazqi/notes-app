import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  Pressable,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { MaterialIcons } from "@expo/vector-icons";
import { API_BASE_URL } from "../config";

export default function NotesScreen({ navigation }) {
  const [notes, setNotes] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  // FIX: sebelumnya menyimpan INDEX dari filteredNotes, lalu dipakai untuk
  // menghapus dari array `notes` yang tidak difilter -> salah item terhapus
  // saat search aktif. Sekarang menyimpan `id` note langsung.
  const [selectedNoteIds, setSelectedNoteIds] = useState([]);

  useEffect(() => {
    const fetchNotes = async () => {
      try {
        const savedNotes = await AsyncStorage.getItem("notes");
        const parsedNotes = savedNotes ? JSON.parse(savedNotes) : [];
        setNotes(Array.isArray(parsedNotes) ? parsedNotes : []);
      } catch (error) {
        console.error("Failed to load notes", error);
        setNotes([]);
      }
    };

    fetchNotes();
    const unsubscribe = navigation.addListener("focus", fetchNotes);
    return unsubscribe;
  }, [navigation]);

  const handleDeleteNotes = async () => {
    try {
      const remainingNotes = notes.filter(
        (note) => !selectedNoteIds.includes(note.id)
      );
      await AsyncStorage.setItem("notes", JSON.stringify(remainingNotes));
      setNotes(remainingNotes);
      setSelectedNoteIds([]);

      // Sync delete ke server lokal — best effort per item, satu gagal
      // tidak menggagalkan yang lain ataupun penghapusan lokal di atas.
      if (API_BASE_URL) {
        selectedNoteIds.forEach((noteId) => {
          fetch(`${API_BASE_URL}/notes/${noteId}`, { method: "DELETE" }).catch(
            (error) =>
              console.warn(
                `Gagal sync hapus note ${noteId} ke server (offline?):`,
                error.message
              )
          );
        });
      }
    } catch (error) {
      console.error("Failed to delete notes", error);
    }
  };

  const toggleSelectNote = (noteId) => {
    setSelectedNoteIds((prev) =>
      prev.includes(noteId)
        ? prev.filter((id) => id !== noteId)
        : [...prev, noteId]
    );
  };

  const filteredNotes = notes.filter(
    (note) =>
      note.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.content?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <MaterialIcons name="search" size={24} color="gray" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search notes"
          placeholderTextColor="gray"
          value={searchQuery}
          onChangeText={(text) => setSearchQuery(text)}
        />
      </View>
      <FlatList
        data={filteredNotes}
        keyExtractor={(item, index) => item.id ?? index.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            onLongPress={() => toggleSelectNote(item.id)}
            onPress={() =>
              selectedNoteIds.length > 0
                ? toggleSelectNote(item.id)
                : navigation.navigate("EditNote", { noteId: item.id })
            }
            style={[
              styles.noteItem,
              selectedNoteIds.includes(item.id) && styles.selectedNoteItem,
            ]}
          >
            <Text style={styles.noteTitle}>{item.title}</Text>
            <Text style={styles.noteTimestamp}>
              {new Date(item.timestamp).toLocaleString()}
            </Text>
          </TouchableOpacity>
        )}
      />
      {selectedNoteIds.length > 0 && (
        <Pressable style={styles.trashButton} onPress={handleDeleteNotes}>
          {({ pressed }) => (
            <MaterialIcons
              name="delete"
              size={24}
              color={pressed ? "orange" : "white"}
            />
          )}
        </Pressable>
      )}
      <Pressable
        style={styles.fab}
        onPress={() => navigation.navigate("TambahNote")}
      >
        {({ pressed }) => (
          <MaterialIcons
            name="add"
            size={24}
            color={pressed ? "orange" : "white"}
          />
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#333",
    borderRadius: 10,
    padding: 10,
    margin: 16,
  },
  searchInput: {
    flex: 1,
    color: "white",
    marginLeft: 10,
  },
  noteItem: {
    backgroundColor: "#333",
    padding: 10,
    marginVertical: 5,
    marginHorizontal: 16,
    borderRadius: 10,
  },
  selectedNoteItem: {
    backgroundColor: "#555",
  },
  noteTitle: {
    color: "white",
    fontSize: 18,
  },
  noteTimestamp: {
    color: "gray",
    fontSize: 12,
  },
  fab: {
    backgroundColor: "#ff5722",
    width: 56,
    height: 56,
    borderRadius: 28,
    position: "absolute",
    right: 16,
    bottom: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  trashButton: {
    position: "absolute",
    right: 16,
    bottom: 80,
    backgroundColor: "#ff5722",
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
  },
});
