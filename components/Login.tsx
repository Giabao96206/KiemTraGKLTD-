import React, { useState } from "react";
import { StyleSheet, Text, View, TextInput, Button, Alert } from "react-native";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "./Config/FireBaseConfig"; // Đảm bảo đường dẫn đúng

type UserData = {
  id?: string;
  username?: string;
  image?: string | null;
};

interface LoginProps {
  onLoginSuccess: (role: string, user: UserData) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [loginUser, setLoginUser] = useState<string>("");
  const [loginPass, setLoginPass] = useState<string>("");

  const handleLogin = async () => {
    if (!loginUser || !loginPass) {
      Alert.alert("Lỗi", "Vui lòng nhập đủ thông tin!");
      return;
    }

    try {
      // Truy vấn trực tiếp lên Firestore xem có user nào khớp không
      const q = query(
        collection(db, "users"),
        where("username", "==", loginUser),
        where("password", "==", loginPass),
      );
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        // Tìm thấy user trong database
        const userData = querySnapshot.docs[0].data();
        Alert.alert("Thành công", `Chào mừng ${userData.role}`);
        onLoginSuccess(userData.role || "user", userData);
      } else {
        // Tài khoản admin mặc định khi database chưa có gì
        if (loginUser === "admin" && loginPass === "admin") {
          Alert.alert("Thành công", "Đăng nhập quyền Admin (Mặc định)");
          onLoginSuccess("admin", {
            id: "admin",
            username: "admin",
            image: null,
          });
        } else {
          Alert.alert("Lỗi", "Sai tài khoản hoặc mật khẩu!");
        }
      }
    } catch (error: any) {
      Alert.alert("Lỗi đăng nhập", error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>ĐĂNG NHẬP</Text>
      <TextInput
        style={styles.input}
        placeholder="Username (Thử: admin)"
        value={loginUser}
        onChangeText={setLoginUser}
      />
      <TextInput
        style={styles.input}
        placeholder="Password (Thử: admin)"
        secureTextEntry
        value={loginPass}
        onChangeText={setLoginPass}
      />
      <Button title="Đăng Nhập" onPress={handleLogin} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%" },
  header: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginBottom: 15,
    borderRadius: 5,
  },
});
