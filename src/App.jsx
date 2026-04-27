import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Languages, Sparkles } from 'lucide-react';

function App() {
  const [chapters, setChapters] = useState([]);
  const [selectedChapter, setSelectedChapter] = useState(1);
  const [selectedVerse, setSelectedVerse] = useState(1);
  const [verseData, setVerseData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChapters();
  }, []);

  useEffect(() => {
    if (chapters.length > 0) {
      fetchVerse(selectedChapter, selectedVerse);
    }
  }, [selectedChapter, selectedVerse, chapters]);

  const fetchChapters = async () => {
    try {
      const response = await fetch('https://vedicscriptures.github.io/chapters/');
      const data = await response.json();
      setChapters(data);
    } catch (error) {
      console.error("Error fetching chapters:", error);
    }
  };

  const fetchVerse = async (chapter, verse) => {
    setLoading(true);
    try {
      const response = await fetch(`https://vedicscriptures.github.io/slok/${chapter}/${verse}/`);
      const data = await response.json();
      setVerseData(data);
    } catch (error) {
      console.error("Error fetching verse:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleChapterChange = (e) => {
    const newChapter = parseInt(e.target.value);
    setSelectedChapter(newChapter);
    setSelectedVerse(1); // Reset verse to 1 when chapter changes
  };

  const currentChapterObj = chapters.find(c => c.chapter_number === selectedChapter);
  const versesCount = currentChapterObj ? currentChapterObj.verses_count : 0;

  return (
    <div className="app-container">
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1>Bhagavad Gita</h1>
        <p className="subtitle">Divine Knowledge for the Modern Soul</p>
      </motion.header>

      <motion.div 
        className="controls-container"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.8 }}
      >
        <div className="control-group">
          <label htmlFor="chapter-select">Chapter</label>
          <select 
            id="chapter-select" 
            value={selectedChapter} 
            onChange={handleChapterChange}
          >
            {chapters.map(chapter => (
              <option key={chapter.chapter_number} value={chapter.chapter_number}>
                Chapter {chapter.chapter_number} - {chapter.translation}
              </option>
            ))}
          </select>
        </div>

        <div className="control-group">
          <label htmlFor="verse-select">Verse</label>
          <select 
            id="verse-select" 
            value={selectedVerse} 
            onChange={(e) => setSelectedVerse(parseInt(e.target.value))}
            disabled={!versesCount}
          >
            {[...Array(versesCount)].map((_, i) => (
              <option key={i + 1} value={i + 1}>
                Verse {i + 1}
              </option>
            ))}
          </select>
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div 
            key="loading"
            className="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="loader"></div>
            <p>Seeking divine wisdom...</p>
          </motion.div>
        ) : verseData ? (
          <motion.div 
            key="content"
            className="verse-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.6 }}
          >
            <div className="sanskrit-text">
              {verseData.slok.split('\n').map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
            
            <div className="ornament">✺</div>

            <div className="transliteration">
              {verseData.transliteration.split('\n').map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>

            <div className="meaning-section">
              <div className="translation-box">
                <h3><Languages size={20} /> English Translation</h3>
                <p>{verseData.siva?.et || verseData.prabhu?.et || verseData.chinmay?.et}</p>
              </div>

              <div className="translation-box">
                <h3><BookOpen size={20} /> Hindi Translation</h3>
                <p>{verseData.tej?.ht || verseData.rams?.ht || verseData.sankar?.ht || "Translation not available."}</p>
              </div>
            </div>

            {verseData.prabhu?.ec && (
              <div className="translation-box" style={{ marginTop: '2rem' }}>
                <h3><Sparkles size={20} /> Commentary (Prabhupada)</h3>
                <p>{verseData.prabhu.ec}</p>
              </div>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>

      <footer className="footer">
        <p>A beautiful exploration of the Bhagavad Gita</p>
      </footer>
    </div>
  );
}

export default App;
