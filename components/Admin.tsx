import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Button,
  FlatList,
  Image,
  TouchableOpacity,
  Alert,
  Modal,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import {
  collection,
  addDoc,
  onSnapshot,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db } from "./Config/FireBaseConfig";

interface UserData {
  id: string;
  username?: string;
  password?: string;
  role?: string;
  image?: string | null;
}

interface AdminProps {
  onLogout: () => void;
}

export default function Admin({ onLogout }: AdminProps) {
  const [users, setUsers] = useState<UserData[]>([]);
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [role, setRole] = useState<string>("user");
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  // State quản lý việc Ẩn/Hiện Form (Modal)
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);

  // Lấy dữ liệu Realtime
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "users"), (snapshot) => {
      const userList = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<UserData, "id">),
      }));
      setUsers(userList);
    });

    return () => unsubscribe();
  }, []);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.2,
      base64: true,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const base64Data = result.assets[0].base64;
      if (base64Data) {
        setImageUri(`data:image/jpeg;base64,${base64Data}`);
      }
    }
  };

  const handleSave = async () => {
    if (!username || !password || !role) {
      Alert.alert("Lỗi", "Vui lòng nhập đủ thông tin!");
      return;
    }
    try {
      const userData = { username, password, role, image: imageUri };
      if (editingId) {
        await updateDoc(doc(db, "users", editingId), userData);
        Alert.alert("Thành công", "Đã cập nhật!");
      } else {
        await addDoc(collection(db, "users"), userData);
        Alert.alert("Thành công", "Đã thêm!");
      }
      resetForm(); // Đóng modal sau khi lưu thành công
    } catch (error: any) {
      Alert.alert("Lỗi", error.message);
    }
  };

  const handleDelete = async (id: string) => {
    Alert.alert("Xác nhận", "Bạn có chắc chắn muốn xóa người dùng này?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteDoc(doc(db, "users", id));
            Alert.alert("Thành công", "Đã xóa!");
          } catch (error: any) {
            Alert.alert("Lỗi", error.message);
          }
        },
      },
    ]);
  };

  const handleEdit = (user: UserData) => {
    setEditingId(user.id);
    setUsername(user.username || "");
    setPassword(user.password || "");
    setRole(user.role || "user");
    setImageUri(user.image || null);
    setIsModalVisible(true); // Bật modal lên khi bấm sửa
  };

  const resetForm = () => {
    setEditingId(null);
    setUsername("");
    setPassword("");
    setRole("user");
    setImageUri(null);
    setIsModalVisible(false); // Tắt modal
  };

  return (
    <>
      <View style={styles.container}>
        {/* Header và Nút Đăng Xuất */}
        <View style={styles.headerContainer}>
          <Text style={styles.header}>QUẢN LÝ NGƯỜI DÙNG</Text>
          <TouchableOpacity onPress={onLogout}>
            <Text
              style={{
                fontWeight: "bold",
                backgroundColor: "blue",
                paddingHorizontal: 10,
                paddingVertical: 5,
                borderRadius: 5,
                color: "white",
              }}
            >
              Đăng Xuất
            </Text>
          </TouchableOpacity>
        </View>

        {/* Danh sách hiển thị */}
        <View>
          <Text style={{ fontWeight: "bold", fontSize: 16 }}>
            Danh sách người dùng:
          </Text>
          <Text
            style={{ fontWeight: "bold", fontSize: 14, marginVertical: 10 }}
          >
            Tổng số người dùng: {users.length}
          </Text>
        </View>
        <FlatList
          data={users}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 80 }} // Để list không bị che bởi nút bấm
          renderItem={({ item }) => (
            <View style={styles.userCard}>
              {item.image ? (
                <Image source={{ uri: item.image }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarPlaceholder} />
              )}
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={{ fontWeight: "bold", fontSize: 16 }}>
                  {item.username}
                </Text>
                <Text style={{ color: "#666" }}>Pass: {item.password}</Text>
                <Text style={{ color: "#007AFF", fontWeight: "500" }}>
                  Role: {item.role}
                </Text>
              </View>
              <View style={{ flexDirection: "row" }}>
                <TouchableOpacity
                  style={styles.editBtn}
                  onPress={() => handleEdit(item)}
                >
                  <Text style={{ color: "white", fontWeight: "bold" }}>
                    Sửa
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => handleDelete(item.id)}
                >
                  <Text style={{ color: "white", fontWeight: "bold" }}>
                    Xóa
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />

        {/* Nút Thêm Mới Trôi Nổi (FAB) ở góc phải dưới */}
        <TouchableOpacity
          style={styles.fab}
          onPress={() => {
            resetForm(); // Xóa sạch dữ liệu cũ nếu có
            setIsModalVisible(true); // Mở Modal
          }}
        >
          <Text style={styles.fabIcon}>+</Text>
        </TouchableOpacity>

        {/* Modal Form Thêm/Sửa nổi lên giữa màn hình */}
        <Modal
          visible={isModalVisible}
          animationType="slide"
          transparent={true}
          onRequestClose={resetForm}
        >
          <View style={styles.modalBackground}>
            <View style={styles.formContainer}>
              <Text style={styles.modalTitle}>
                {editingId ? "CẬP NHẬT USER" : "THÊM USER MỚI"}
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Username"
                value={username}
                onChangeText={setUsername}
              />
              <TextInput
                style={styles.input}
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
              />
              <TextInput
                style={styles.input}
                placeholder="Role (admin/user)"
                value={role}
                onChangeText={setRole}
              />

              <Button title="Chọn Ảnh" onPress={pickImage} />
              {imageUri && (
                <Image source={{ uri: imageUri }} style={styles.previewImage} />
              )}

              <View style={styles.buttonRow}>
                <View style={{ flex: 1, marginRight: 5 }}>
                  <Button title="Hủy" color="gray" onPress={resetForm} />
                </View>
                <View style={{ flex: 1, marginLeft: 5 }}>
                  <Button
                    title={editingId ? "Lưu" : "Thêm"}
                    color="#007AFF"
                    onPress={handleSave}
                  />
                </View>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, width: "100%" },
  headerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
    paddingBottom: 10,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderColor: "#ccc",
  },
  header: { fontSize: 18, fontWeight: "bold" },

  // Style cho Card Danh Sách
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    backgroundColor: "#f9f9f9",
    marginBottom: 10,
    borderRadius: 10,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  avatar: { width: 50, height: 50, borderRadius: 25 },
  avatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#ddd",
  },
  editBtn: {
    backgroundColor: "#4CAF50",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 5,
    marginRight: 5,
  },
  deleteBtn: {
    backgroundColor: "#F44336",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 5,
  },

  // Style cho nút trôi nổi (FAB)
  fab: {
    position: "absolute",
    bottom: 20,
    right: 10,
    backgroundColor: "#007AFF",
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  fabIcon: { fontSize: 30, color: "white", fontWeight: "bold" },

  // Style cho Modal Form
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  formContainer: {
    width: "85%",
    backgroundColor: "white",
    padding: 20,
    borderRadius: 15,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginBottom: 10,
    borderRadius: 8,
    backgroundColor: "#fff",
  },
  previewImage: {
    width: 100,
    height: 100,
    marginTop: 10,
    alignSelf: "center",
    borderRadius: 10,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 15,
  },
});
