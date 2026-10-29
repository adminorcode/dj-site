import { useEffect, useState } from "react";
import StarField from "./components/StarField";
import CustomCursor from "./components/CustomCursor";
import ScrollScorpion from "./components/ScrollScorpion";
import Loader from "./components/Loader";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Events from "./components/Events";
import Mixes from "./components/Mixes";
import Gallery from "./components/Gallery";
import Booking from "./components/Booking";
import Footer from "./components/Footer";
import ScorpiusConstellation from "./components/ScorpiusConstellation";

export default function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1800);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#050a0e] text-star antialiased">
      <Loader done={!loading} />
      <CustomCursor />
      <StarField />
      <ScrollScorpion />
      <Navbar />

      <main>
        <Hero />
        <ScorpiusConstellation />
        <About />
        <ScorpiusConstellation />
        <Events />
        <ScorpiusConstellation />
        <Mixes />
        <ScorpiusConstellation />
        <Gallery />
        <ScorpiusConstellation />
        <Booking />
      </main>

      <Footer />
    </div>
  );
}
