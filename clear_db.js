
import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, deleteDoc, doc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBZlpZsPcOw68viG5Eb_MgpmYwOkmm-Pv8",
  authDomain: "snacko-2c92c.firebaseapp.com",
  projectId: "snacko-2c92c",
  storageBucket: "snacko-2c92c.firebasestorage.app",
  messagingSenderId: "480798491341",
  appId: "1:480798491341:web:ec93e6c0c75cad431d9f84",
  measurementId: "G-NYPM261JHL"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function clearCollection(name) {
  const colRef = collection(db, name);
  const snapshot = await getDocs(colRef);
  for (const item of snapshot.docs) {
    await deleteDoc(doc(db, name, item.id));
  }
  console.log(`Cleared ${name}`);
}

async function main() {
  await clearCollection("orders");
  await clearCollection("billBooks");
  console.log("Database cleared successfully!");
  process.exit(0);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
