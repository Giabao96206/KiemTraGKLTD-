import React, { useState } from "react";
import { StyleSheet, Text, View, Button, Image } from "react-native";

type UserData = {
  username?: string;
  image?: string | null;
};
interface UserProps {
  user: UserData;
  onLogout: () => void;
}

export default function User({ user, onLogout }: UserProps) {
  return (
    <View style={styles.container}>
      {user.image && (
        <Image
          source={{ uri: user.image }}
          style={{ width: 100, height: 100, borderRadius: 50 }}
        />
      )}
      <Text style={styles.header}>Xin chào User: {user.username}</Text>
      <Text style={styles.text}>
        Bạn chỉ có quyền xem, không có quyền quản trị hệ thống.
      </Text>

      <View style={{ marginTop: 30 }}>
        <Button title="Đăng Xuất" color="red" onPress={onLogout} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  header: { fontSize: 24, fontWeight: "bold", marginBottom: 10 },
  text: { fontSize: 16, textAlign: "center", color: "#555" },
});
