import React from 'react';
import { FaEye, FaMicrophoneAlt, FaServer } from 'react-icons/fa';
import Profile from '../images/canva.jpeg';
import Reveal from './Reveal';

const FOCUS = [
  {
    icon: FaEye,
    title: 'Computer Vision',
    body: 'Bridging synthetic-to-real domain gaps with YOLO11, boosting checkout detection mAP50 from 0.063 to 0.940.'
  },
  {
    icon: FaMicrophoneAlt,
    title: 'Voice & LLM Agents',
    body: 'Architecting local streaming pipelines combining Whisper (STT) and non-autoregressive Kokoro (TTS) on CPU.'
  },
  {
    icon: FaServer,
    title: 'Production MLOps',
    body: 'Packaging PyTorch models inside containerized FastAPI microservices on AWS for real-world automated moderation.'
  }
];

function About() {
  return (
    <section id="about" className="section section--alt" aria-labelledby="about-title">
      <Reveal className="container about">
        <div className="about__text">
          <h2 id="about-title" className="about__heading">About Me</h2>
          <p>
            I’m <strong>Ezaan Amin</strong>, a Machine Learning Engineer and published IEEE author based in Pakistan.
            I focus on training, evaluating, and deploying deep learning models across computer vision, speech, and LLM systems.
          </p>
          <p>
            My peer-reviewed <strong>IEEE</strong> research evaluates reasoning versus pattern imitation in Large Language Models on the Abstraction and Reasoning Corpus (ARC-AGI-2).
          </p>
          <p>On the engineering side, I take models from data preparation and training through containerized deployment:</p>

          <div className="about__cards">
            {FOCUS.map(({ icon: Icon, title, body }) => (
              <div key={title} className="about-card">
                <span className="about-card__icon" aria-hidden="true"><Icon /></span>
                <div>
                  <h3 className="about-card__title">{title}</h3>
                  <p className="about-card__body">{body}</p>
                </div>
              </div>
            ))}
          </div>

          <p>
            My priority is measurable generalization—closing synthetic-to-real domain gaps, cutting inference latency on constrained hardware, and shipping reliable ML services.
          </p>
        </div>

        <div className="about__photo">
          <img
            src={Profile}
            alt="Ezaan Amin - Machine Learning Engineer"
            width="800"
            height="800"
            loading="lazy"
            decoding="async"
          />
        </div>
      </Reveal>
    </section>
  );
}

export default About;
