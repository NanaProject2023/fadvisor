import UploadImage from "./components/UploadImage";
import "./App.css";

export default function App() {
  return (
    <main className="app">
      <section className="container">
        <h1>Food Advisor Analysis</h1>
        <p>Upload your Meal Now !</p>
        <UploadImage />
      </section>
    </main>
  );
}