import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Alert,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons"; // Import icon
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "./Config/FireBaseConfig";
import { UserData } from "./types/user.d";

interface LoginProps {
  onLoginSuccess: (role: string, user: UserData) => void;
}

const { width } = Dimensions.get("window");

export default function Login({ onLoginSuccess }: LoginProps) {
  const [loginUser, setLoginUser] = useState<string>("");
  const [loginPass, setLoginPass] = useState<string>("");

  const isFormValid =
    loginUser.trim().length > 0 && loginPass.trim().length > 0;

  const handleLogin = async () => {
    if (!isFormValid) {
      Alert.alert("Lỗi", "Vui lòng nhập đủ thông tin!");
      return;
    }

    try {
      const q = query(
        collection(db, "users"),
        where("username", "==", loginUser),
        where("password", "==", loginPass),
      );
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const userData = querySnapshot.docs[0].data() as UserData;
        Alert.alert("Thành công", `Chào mừng ${userData.role}`);
        onLoginSuccess(userData.role || "user", userData);
      } else {
        if (loginUser === "admin" && loginPass === "admin") {
          Alert.alert("Thành công", "Đăng nhập quyền Admin (Mặc định)");
          onLoginSuccess("admin", {
            id: "admin",
            username: "admin",
            image: null,
          } as UserData);
        } else {
          Alert.alert("Lỗi", "Sai tài khoản hoặc mật khẩu!");
        }
      }
    } catch (error: any) {
      Alert.alert("Lỗi đăng nhập", error.message);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.mainContainer}
    >
      {/* Phần Logo/Ảnh */}
      <View style={styles.logoContainer}>
        <Image
          source={{
            uri: "https://cdn-icons-png.flaticon.com/512/5087/5087579.png", // Bạn có thể thay bằng require('./path-to-your-image.png')
          }}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.appTitle}>My App</Text>
        <Text style={styles.subtitle}>Đăng nhập để tiếp tục</Text>
      </View>

      {/* Phần Form Đăng nhập */}
      <View style={styles.card}>
        <Text style={styles.header}>ĐĂNG NHẬP</Text>

        {/* Input Username */}
        <View style={styles.inputContainer}>
          <Ionicons
            name="person-outline"
            size={20}
            color="#888"
            style={styles.icon}
          />
          <TextInput
            style={styles.input}
            placeholder="Tên đăng nhập"
            placeholderTextColor="#888"
            value={loginUser}
            onChangeText={setLoginUser}
            autoCapitalize="none"
          />
        </View>

        {/* Input Password */}
        <View style={styles.inputContainer}>
          <Ionicons
            name="lock-closed-outline"
            size={20}
            color="#888"
            style={styles.icon}
          />
          <TextInput
            style={styles.input}
            placeholder="Mật khẩu"
            placeholderTextColor="#888"
            secureTextEntry
            value={loginPass}
            onChangeText={setLoginPass}
          />
        </View>

        {/* Nút Đăng nhập */}
        <TouchableOpacity
          style={[styles.button, !isFormValid && styles.buttonDisabled]}
          onPress={handleLogin}
          disabled={!isFormValid}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>Đăng Nhập</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: "#F4F7FC", // Nền xám nhạt/xanh nhạt hiện đại
    justifyContent: "center",
    alignItems: "center",
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 40,
  },
  logo: {
    width: 100,
    height: 100,
    marginBottom: 15,
  },
  appTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#2C3E50",
  },
  subtitle: {
    fontSize: 14,
    color: "#7F8C8D",
    marginTop: 5,
  },
  card: {
    width: width * 0.9, // Rộng 90% màn hình
    backgroundColor: "#FFFFFF",
    padding: 25,
    borderRadius: 20,
    // Đổ bóng cho iOS
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    // Đổ bóng cho Android
    elevation: 8,
  },
  header: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#34495E",
    marginBottom: 25,
    textAlign: "center",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8F9FA",
    borderWidth: 1,
    borderColor: "#E9ECEF",
    borderRadius: 12,
    marginBottom: 15,
    paddingHorizontal: 15,
    height: 55, // Chiều cao cố định cho input đẹp hơn
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#2C3E50",
  },
  button: {
    backgroundColor: "#3498DB", // Màu xanh dương hiện đại
    paddingVertical: 15,
    borderRadius: 12,
    marginTop: 10,
    shadowColor: "#3498DB",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  buttonDisabled: {
    backgroundColor: "#BDC3C7",
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
    textTransform: "uppercase",
  },
});
