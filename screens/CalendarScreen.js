import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  FlatList,
} from "react-native";
import { Calendar, LocaleConfig } from "react-native-calendars";
import { MaterialIcons } from "@expo/vector-icons";
import { Snackbar } from "react-native-paper";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL } from "../config";

LocaleConfig.locales["id"] = {
  monthNames: [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ],
  monthNamesShort: [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ],
  dayNames: ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"],
  dayNamesShort: ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"],
  today: "Hari ini",
};
LocaleConfig.defaultLocale = "id";

export default function CalendarScreen() {
  const [selectedDate, setSelectedDate] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [note, setNote] = useState("");
  const [calnotes, setCalnotes] = useState({});
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");

  const loadCalnotes = async () => {
    try {
      const storedCalnotes = await AsyncStorage.getItem("calnotes");
      if (storedCalnotes) {
        setCalnotes(JSON.parse(storedCalnotes));
      }
    } catch (error) {
      console.error("Error loading calnotes from AsyncStorage:", error);
    }
  };

  useEffect(() => {
    loadCalnotes();
  }, []);

  const handleDayPress = (day) => {
    setSelectedDate(day.dateString);
    setModalVisible(true);
  };

  const handleSaveCalnote = async () => {
    if (note.trim() === "") return;

    try {
      const newCalnote = {
        id: Date.now().toString(),
        date: selectedDate,
        note: note,
      };

      const updatedCalnotes = {
        ...calnotes,
        [selectedDate]: [...(calnotes[selectedDate] || []), newCalnote],
      };

      // Local-first: sudah benar di kode aslinya — simpan lokal dulu,
      // baru sync ke server. Di bawah ini hanya dirapikan jadi best-effort
      // (pakai .catch) supaya kegagalan sync tidak tercampur dengan error
      // penyimpanan lokal di pesan log.
      setCalnotes(updatedCalnotes);
      await AsyncStorage.setItem("calnotes", JSON.stringify(updatedCalnotes));

      if (API_BASE_URL) {
        fetch(`${API_BASE_URL}/calnotes`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newCalnote),
        }).catch((error) =>
          console.warn(
            "Gagal sync calnote baru ke server (offline?):",
            error.message
          )
        );
      }

      setNote("");
      setModalVisible(false);
      setSnackbarMessage("Catatan Berhasil Ditambahkan");
      setSnackbarVisible(true);
    } catch (error) {
      console.error("Error saving calnote to AsyncStorage:", error);
    }
  };

  const handleDeleteCalnote = async (date, index) => {
    try {
      if (!calnotes[date] || !calnotes[date][index]) {
        console.error("Catatan tidak ditemukan untuk dihapus.");
        return;
      }

      const noteToDelete = calnotes[date][index];

      const updatedCalnotes = {
        ...calnotes,
        [date]: calnotes[date].filter((_, i) => i !== index),
      };

      if (updatedCalnotes[date].length === 0) {
        delete updatedCalnotes[date];
      }

      setCalnotes(updatedCalnotes);
      await AsyncStorage.setItem("calnotes", JSON.stringify(updatedCalnotes));
      setSnackbarMessage("Catatan Dihapus");
      setSnackbarVisible(true);

      if (API_BASE_URL) {
        fetch(`${API_BASE_URL}/calnotes/${noteToDelete.id}`, {
          method: "DELETE",
        }).catch((error) =>
          console.warn(
            "Gagal sync hapus calnote ke server (offline?):",
            error.message
          )
        );
      }
    } catch (error) {
      console.error("Error deleting calnote from AsyncStorage:", error);
    }
  };

  const renderCalnoteItem = ({ item, index }) => (
    <View style={styles.noteItem} key={item.id}>
      <Text style={styles.noteDate}>{item.date}</Text>
      <Text style={styles.noteText}>{item.note}</Text>
      <TouchableOpacity
        onPress={() => handleDeleteCalnote(item.date, index)}
        style={styles.deleteButton}
      >
        <MaterialIcons name="delete" size={24} color="#fff" />
      </TouchableOpacity>
    </View>
  );

  const allCalnotes = Object.keys(calnotes).flatMap((date) =>
    (Array.isArray(calnotes[date]) ? calnotes[date] : []).map((note) => ({
      id: note.id,
      date,
      note: note.note,
    }))
  );

  return (
    <View style={styles.container}>
      <Calendar
        onDayPress={handleDayPress}
        markingType={"dot"}
        markedDates={{
          ...Object.keys(calnotes).reduce((acc, date) => {
            acc[date] = { marked: true, dotColor: "#ff5722" };
            return acc;
          }, {}),
          [selectedDate]: {
            selected: true,
            marked: calnotes[selectedDate] ? true : false,
            dotColor: "#ff5722",
          },
        }}
        theme={{
          backgroundColor: "#000",
          calendarBackground: "#000",
          textSectionTitleColor: "#ff5722",
          selectedDayBackgroundColor: "#ff5722",
          selectedDayTextColor: "#fff",
          todayTextColor: "#ff5722",
          dayTextColor: "#fff",
          textDisabledColor: "#555",
          dotColor: "#ff5722",
          selectedDotColor: "#fff",
          arrowColor: "#ff5722",
          monthTextColor: "#ff5722",
          indicatorColor: "#ff5722",
          textDayFontFamily: "monospace",
          textMonthFontFamily: "monospace",
          textDayHeaderFontFamily: "monospace",
          textDayFontWeight: "300",
          textMonthFontWeight: "bold",
          textDayHeaderFontWeight: "300",
          textDayFontSize: 16,
          textMonthFontSize: 16,
          textDayHeaderFontSize: 16,
        }}
        style={styles.calendar}
      />
      <View style={styles.notesContainer}>
        {allCalnotes.length === 0 ? (
          <Text style={styles.noNotesText}>Tidak Ada Kegiatan Apapun</Text>
        ) : (
          <FlatList
            data={allCalnotes}
            renderItem={renderCalnoteItem}
            keyExtractor={(item, index) => `${item.date}-${index}`}
          />
        )}
      </View>
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Tambah Catatan</Text>
            <TextInput
              style={styles.input}
              placeholder="Tulis calnote di sini"
              placeholderTextColor="#555"
              value={note}
              onChangeText={setNote}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <MaterialIcons name="close" size={24} color="#FF0000" />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSaveCalnote}>
                <MaterialIcons name="check" size={24} color="#228B22" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={Snackbar.DURATION_SHORT}
      >
        {snackbarMessage}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    padding: 10,
  },
  calendar: {
    borderRadius: 10,
    padding: 10,
  },
  notesContainer: {
    flex: 1,
    marginTop: 20,
    borderColor: "#ff5722",
    borderWidth: 1,
    borderRadius: 5,
    padding: 10,
  },
  notesList: {
    marginTop: 20,
  },
  noteItem: {
    backgroundColor: "#ff5722",
    padding: 10,
    marginVertical: 5,
    borderRadius: 5,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  noteDate: {
    color: "#fff",
    fontWeight: "bold",
  },
  noteText: {
    color: "#fff",
    flex: 1,
    marginLeft: 10,
  },
  noNotesText: {
    color: "#fff",
    textAlign: "center",
    marginTop: 10,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.8)",
  },
  modalContent: {
    width: 300,
    backgroundColor: "#333",
    borderRadius: 10,
    padding: 20,
    alignItems: "center",
  },
  modalTitle: {
    color: "#ff5722",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  input: {
    width: "100%",
    height: 40,
    backgroundColor: "#555",
    color: "#fff",
    paddingHorizontal: 10,
    borderRadius: 5,
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  deleteButton: {
    marginLeft: 10,
  },
});
