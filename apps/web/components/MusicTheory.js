import React, { useState } from 'react';
import styles from '../styles/MusicTheory.module.css';

const MusicTheory = () => {
  const [activeSection, setActiveSection] = useState('basics');

  const theoryContent = {
    basics: {
      title: "Music Theory Basics",
      content: [
        {
          title: "Note Duration",
          points: [
            "The length of time that a note is played is called its note duration, which is determined by the type of note.",
            "The whole note (𝅝) has the longest note duration in modern music.",
            "The half note (𝅗𝅥) has half the duration of a whole note.",
            "Two half notes occupy the same amount of time as one whole note.",
            "The quarter note (𝅘𝅥) is a fourth (or a quarter) of a whole note.",
            "Four quarter notes occupy the same amount of time as one whole note. Two quarter notes equal the duration of a half note.",
            "Notes smaller in duration than a quarter note have flags. Each flag halves the value of a note."
          ]
        },
        {
          title: "The Staff, Clefs, and Ledger Lines",
          points: [
            "Music is written on a staff consisting of five lines and four spaces.",
            "The treble clef (𝄞) circles around the G line, indicating that line is G above middle C.",
            "The bass clef (𝄢) points at the F line, indicating that line is F below middle C.",
            "Ledger lines extend the staff above and below to accommodate notes beyond the staff range.",
            "Notes are named by their letter (A through G) and modified by accidentals (sharps ♯, flats ♭, naturals ♮)."
          ]
        }
      ]
    },
    rhythm: {
      title: "Rhythm and Meter",
      content: [
        {
          title: "Measures and Time Signature",
          points: [
            "Vertical black bars called bar lines divide the staff into measures.",
            "Time signatures define the amount and type of notes that each measure contains.",
            "The first measure is in 4/4 time, and the second measure is in 3/4 time.",
            "The first measure (4/4) contains four quarter notes.",
            "The second measure (3/4) contains three quarter notes.",
            "Next, we will discuss non-quarter-note time signatures.",
            "6/8 time contains six eighth notes.",
            "3/2 time contains three half notes."
          ]
        },
        {
          title: "Rest Duration",
          points: [
            "Rests indicate periods of silence in music.",
            "Each note value has a corresponding rest with the same duration.",
            "Whole rest: hangs from the staff line",
            "Half rest: sits on the staff line",
            "Quarter rest: looks like a lightning bolt",
            "Eighth rest: has a flag and sits on the staff line",
            "Sixteenth rest: has two flags and sits on the staff line"
          ]
        }
      ]
    },
    scales: {
      title: "Scales and Keys",
      content: [
        {
          title: "Major Scales",
          points: [
            "A scale is a series of notes in ascending or descending order.",
            "Major scales follow the pattern: whole, whole, half, whole, whole, whole, half steps.",
            "The C major scale uses only natural notes: C, D, E, F, G, A, B, C.",
            "Each major scale has a unique pattern of whole and half steps."
          ]
        },
        {
          title: "Key Signatures",
          points: [
            "Key signatures indicate which notes are sharp or flat throughout a piece.",
            "They appear at the beginning of each staff after the clef.",
            "The key of C major has no sharps or flats.",
            "The key of G major has one sharp (F♯).",
            "The key of F major has one flat (B♭)."
          ]
        }
      ]
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Music Theory Learning</h1>
        <p>Master the fundamentals of music theory</p>
      </div>

      <div className={styles.navigation}>
        <button
          className={`${styles.navButton} ${activeSection === 'basics' ? styles.active : ''}`}
          onClick={() => setActiveSection('basics')}
        >
          The Basics
        </button>
        <button
          className={`${styles.navButton} ${activeSection === 'rhythm' ? styles.active : ''}`}
          onClick={() => setActiveSection('rhythm')}
        >
          Rhythm & Meter
        </button>
        <button
          className={`${styles.navButton} ${activeSection === 'scales' ? styles.active : ''}`}
          onClick={() => setActiveSection('scales')}
        >
          Scales & Keys
        </button>
      </div>

      <div className={styles.content}>
        <div className={styles.section}>
          <h2>{theoryContent[activeSection].title}</h2>

          {theoryContent[activeSection].content.map((topic, index) => (
            <div key={index} className={styles.topic}>
              <h3>{topic.title}</h3>
              <ul className={styles.points}>
                {topic.points.map((point, pointIndex) => (
                  <li key={pointIndex}>{point}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.footer}>
        <p>💡 Tip: Understanding these fundamentals will help you read sheet music and understand song structure!</p>
      </div>
    </div>
  );
};

export default MusicTheory;