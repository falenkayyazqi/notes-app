import "react-native-gesture-handler";
import { StatusBar } from "expo-status-bar";
//pembungkus utama untuk semua navigasi di aplikasi.
import { NavigationContainer } from "@react-navigation/native";
//Komponen dasar dari React Native untuk membuat layout dan gaya aplikasi.
import {
  createStackNavigator,
  TransitionPresets,
} from "@react-navigation/stack";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
//Mengimpor komponen layar dari file terkait
import NotesScreen from "./screens/NotesScreen";
import CalendarScreen from "./screens/CalendarScreen";
import TambahNoteScreen from "./screens/TambahNoteScreen";
import EditNoteScreen from "./screens/EditNoteScreen";
// Mengimpor createBottomTabNavigator untuk membuat tab navigator di bagian bawah aplikasi
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
// Mengimpor ikon MaterialIcons dari Expo
import { MaterialIcons } from "@expo/vector-icons";

const Tab = createBottomTabNavigator();

const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName;
          if (route.name === "Notes") {
            iconName = "edit-note";
          } else if (route.name === "Calendar") {
            iconName = "calendar-month";
          }
          return <MaterialIcons name={iconName} size={40} color={color} />;
        },
        tabBarActiveTintColor: "tomato",
        tabBarInactiveTintColor: "gray",
        tabBarStyle: {
          backgroundColor: "#000",
          borderTopColor: "transparent",
        },
        headerStyle: {
          backgroundColor: "#000",
        },
        headerTintColor: "#fff",
      })}
    >
      <Tab.Screen name="Notes" component={NotesScreen} />
      <Tab.Screen name="Calendar" component={CalendarScreen} />
    </Tab.Navigator>
  );
};

const Stack = createStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <View style={{ flex: 1 }}>
          <Stack.Navigator
            screenOptions={{
              headerShown: false,
              cardStyle: { backgroundColor: "#000" },
              ...TransitionPresets.SlideFromRightIOS,
            }}
          >
            <Stack.Screen name="main" component={TabNavigator} />
            <Stack.Screen name="TambahNote" component={TambahNoteScreen} />
            <Stack.Screen name="EditNote" component={EditNoteScreen} />
          </Stack.Navigator>
        </View>
        <StatusBar style="light" />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
