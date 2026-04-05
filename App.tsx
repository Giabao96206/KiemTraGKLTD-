import React, { useState } from "react";
import { StyleSheet, SafeAreaView, Platform, StatusBar } from "react-native";
import Login from "./components/Login";
import Admin from "./components/Admin";
import User from "./components/User"; // Đổi tên User thành component User

type UserData = {
  id?: string;
  username?: string;
  image?: string | null;
};
export default function App() {
  // Trạng thái (State) quản lý phiên đăng nhập
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [userRole, setUserRole] = useState<string>("");
  const [user, setUser] = useState<UserData>({ username: "", image: null });

  // Hàm xử lý khi đăng nhập thành công từ Login.tsx gửi lên
  const handleLoginSuccess = (role: string, users: UserData) => {
    setIsLoggedIn(true);
    setUserRole(role);
    setUser(users);
  };

  // Hàm xử lý đăng xuất
  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserRole("");
    setUser({ username: "", image: null });
  };

  // --- ĐIỀU HƯỚNG HIỂN THỊ (Render) ---
  return (
    <SafeAreaView style={styles.container}>
      {/* 1. Nếu chưa đăng nhập -> Hiện component Login */}
      {!isLoggedIn && <Login onLoginSuccess={handleLoginSuccess} />}

      {/* 2. Nếu đã đăng nhập và là admin -> Hiện component Admin */}
      {isLoggedIn && userRole === "admin" && <Admin onLogout={handleLogout} />}

      {/* 3. Nếu đã đăng nhập nhưng KHÔNG phải admin -> Hiện component User */}
      {isLoggedIn && userRole !== "admin" && (
        <User user={user} onLogout={handleLogout} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    // Tự động căn lề để không bị lẹm vào tai thỏ/thanh trạng thái của điện thoại
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
    paddingHorizontal: 20,
    justifyContent: "center",
  },
});
