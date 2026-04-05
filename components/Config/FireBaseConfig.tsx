import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCWVh7lzauRfTkWTeLk5pPAUL4uMg-0-5o",
  authDomain: "project3-2c31e.firebaseapp.com",
  projectId: "project3-2c31e",
  // có thể xóa dòng storageBucket cũng được, không sao
  messagingSenderId: "519988872740",
  appId: "1:519988872740:web:b8b4cec2c59acf01e2fab1",
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
// ĐÃ XÓA EXPORT STORAGE
