import React, { useEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";
import Navbar from "./component/Navbar";
import NeuralCanvas from "./component/NeuralCanvas";
import SceneInput from "./component/SceneInput";
import SceneEncoding from "./component/SceneEncoding";
import SceneHiddenLayers from "./component/SceneHiddenLayers";
import SceneProjects from "./component/SceneProjects";
import Publications from "./component/Publications";
import Experience from "./component/Experience";
import Blog from "./component/Blog";
import Contact from "./component/Contact";
import Footer from "./component/Footer";
import { neuralState, setNeuralStage } from "./neuralState";
import { SmartApplyProvider } from "./hooks/useSmartApplyData";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

gsap.registerPlugin(ScrollTrigger);

function PortfolioPage() {
  const postRef = useRef(null);

  useEffect(() => {
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }

    const triggers = [];
    if (postRef.current) {
      triggers.push(
        ScrollTrigger.create({
          trigger: postRef.current,
          start: "top 20%",
          end: "bottom bottom",
          onEnter: () => setNeuralStage("post"),
          onEnterBack: () => setNeuralStage("post"),
          onLeaveBack: () => setNeuralStage("projects"),
          onUpdate: (self) => {
            neuralState.postProgress = self.progress;
          },
        })
      );
    }

    const contactEl = document.getElementById("contact");
    if (contactEl) {
      triggers.push(
        ScrollTrigger.create({
          trigger: contactEl,
          start: "top 75%",
          onEnter: () => setNeuralStage("contact"),
          onLeaveBack: () => setNeuralStage("post"),
        })
      );
    }

    return () => triggers.forEach((t) => t.kill());
  }, []);

  return (
    <SmartApplyProvider>
      <NeuralCanvas />
      <Navbar />
      <main className="portfolio-main">
        <SceneInput />
        <SceneEncoding />
        <SceneHiddenLayers />
        <SceneProjects />
        <div ref={postRef} className="post-projects">
          <Experience />
          <Publications />
          <Blog />
          <Contact />
        </div>
      </main>
      <Footer />
    </SmartApplyProvider>
  );
}

function App() {
  const router = createBrowserRouter([
    {
      path: "/",
      element: <PortfolioPage />,
    },
  ]);

  return <RouterProvider router={router} />;
}

export default App;
