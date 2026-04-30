/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronRight, 
  Clock, 
  Sparkles, 
  RefreshCcw, 
  AlertCircle,
  Menu,
  CheckCircle2
} from 'lucide-react';
import { Analytics } from '@vercel/analytics/react';
import { ALL_QUESTIONS, QUESTION_SETS, RESULTS_DATA, Question } from './constants';

type Screen = 'home' | 'quiz' | 'result';
type QuestionCount = 4 | 12 | 20;

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [questionCount, setQuestionCount] = useState<QuestionCount>(20);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);

  const activeQuestionSetIndices = useMemo(() => {
    return QUESTION_SETS[questionCount];
  }, [questionCount]);

  const activeQuestions = useMemo(() => {
    return activeQuestionSetIndices.map(idx => ALL_QUESTIONS[idx]);
  }, [activeQuestionSetIndices]);

  const startTest = (count: QuestionCount) => {
    setQuestionCount(count);
    setCurrentIndex(0);
    setAnswers([]);
    setScreen('quiz');
  };

  const handleAnswer = (value: string) => {
    const newAnswers = [...answers, value];
    setAnswers(newAnswers);
    
    if (currentIndex < activeQuestions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setScreen('result');
    }
  };

  const calculateResult = () => {
    const counts: Record<string, number> = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
    answers.forEach(ans => { counts[ans]++; });

    const mbti = 
      (counts.E >= counts.I ? 'E' : 'I') +
      (counts.S >= counts.N ? 'S' : 'N') +
      (counts.T >= counts.F ? 'T' : 'F') +
      (counts.J >= counts.P ? 'J' : 'P');
    
    return mbti;
  };

  const resultMbti = calculateResult();
  const resultDetail = RESULTS_DATA[resultMbti] || RESULTS_DATA['INTJ'];

  return (
    <div className="min-h-screen bg-[#050505] text-[#f0f0f0] flex flex-col font-sans selection:bg-gold/30">
      {/* Header */}
      <header className="px-6 py-4 flex justify-between items-center border-b border-white/5 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <span className="serif text-xl font-bold tracking-widest text-gold">PRESTIGE</span>
        </div>
        <button className="p-2 hover:bg-white/5 rounded-full transition-colors">
          <Menu className="w-6 h-6 text-gold/80" />
        </button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6 max-w-2xl mx-auto w-full">
        <AnimatePresence mode="wait">
          {screen === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full space-y-12 text-center"
            >
              <div className="space-y-4">
                <motion.div 
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="inline-block p-3 rounded-2xl bg-gradient-to-br from-gold/20 to-transparent border border-gold/30 mb-2"
                >
                  <Sparkles className="w-8 h-8 text-gold" />
                </motion.div>
                <h1 className="serif text-5xl md:text-6xl font-bold tracking-tight">
                  PRESTIGE <span className="text-gold">MBTI</span>
                </h1>
                <p className="text-white/60 text-lg font-light leading-relaxed max-w-md mx-auto">
                  당신의 내면을 비추는 거울. 품격 있는 당신을 위한 성향 탐색 도구입니다.
                </p>
              </div>

              <div className="grid gap-4 w-full">
                <OptionButton 
                  title="초스피드 압축 검사" 
                  subtitle="가장 핵심적인 4문항으로 빠르게 성향을 파악합니다."
                  count="4문항"
                  time="1분"
                  onClick={() => startTest(4)}
                />
                <OptionButton 
                  title="스탠다드 요약 검사" 
                  subtitle="균형 잡힌 12문항으로 정확도를 높인 표준형 검사입니다."
                  count="12문항"
                  time="5분"
                  onClick={() => startTest(12)}
                />
                <OptionButton 
                  title="프리미엄 정밀 검사" 
                  subtitle="20문항 전체를 통해 당신의 성향을 깊이 있게 분석합니다."
                  count="20문항"
                  time="8분"
                  onClick={() => startTest(20)}
                />
              </div>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="p-4 bg-gold/5 border border-gold/10 rounded-xl flex gap-3 text-left items-start"
              >
                <AlertCircle className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                <p className="text-xs text-gold/80 leading-relaxed">
                  <span className="font-bold">주의:</span> 본 문항은 정식 심리 검사가 아닌, 당신의 '선호 경향'을 빠르게 탐색하기 위해 디자인된 약식 도구입니다. 편안한 마음으로 직관적으로 끌리는 답변을 선택해 주십시오.
                </p>
              </motion.div>
            </motion.div>
          )}

          {screen === 'quiz' && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full space-y-8"
            >
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <span className="text-[10px] tracking-widest text-gold uppercase font-bold opacity-70 serif">Question</span>
                  <span className="text-sm font-mono text-white/40">
                    <span className="text-gold">{String(currentIndex + 1).padStart(2, '0')}</span> / {String(activeQuestions.length).padStart(2, '0')}
                  </span>
                </div>
                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-gold"
                    initial={{ width: 0 }}
                    animate={{ width: `${((currentIndex + 1) / activeQuestions.length) * 100}%` }}
                  />
                </div>
              </div>

              <div className="min-h-[140px] flex items-center justify-center py-8">
                <h2 className="text-2xl md:text-3xl font-medium text-center leading-snug break-keep">
                  {activeQuestions[currentIndex].q}
                </h2>
              </div>

              <div className="grid gap-4">
                <AnswerButton 
                  text={activeQuestions[currentIndex].a.text} 
                  onClick={() => handleAnswer(activeQuestions[currentIndex].a.value)}
                />
                <AnswerButton 
                  text={activeQuestions[currentIndex].b.text} 
                  onClick={() => handleAnswer(activeQuestions[currentIndex].b.value)}
                />
              </div>
            </motion.div>
          )}

          {screen === 'result' && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full text-center space-y-12 py-8"
            >
              <div className="space-y-4">
                <span className="text-xs tracking-[0.3em] text-gold/60 serif uppercase">당신의 고유한 시그니처</span>
                <motion.h2 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="serif text-8xl md:text-9xl font-bold tracking-tighter text-white"
                >
                  {resultMbti}
                </motion.h2>
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="text-2xl md:text-3xl font-bold text-gold serif italic"
                >
                  "{resultDetail.title}"
                </motion.p>
              </div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
                className="bg-gradient-to-br from-white/5 to-white/[0.02] border-l-2 border-gold p-8 rounded-r-2xl text-left shadow-2xl relative overflow-hidden group"
              >
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <CheckCircle2 className="w-24 h-24 text-gold" />
                </div>
                <p className="text-lg text-white/80 leading-loose break-keep relative z-10 font-light">
                  {resultDetail.desc}
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2 }}
                className="flex flex-col items-center gap-6"
              >
                <button 
                  onClick={() => setScreen('home')}
                  className="flex items-center gap-3 px-10 py-5 bg-white text-black rounded-full font-bold hover:bg-gold hover:text-white transition-all duration-500 shadow-xl"
                >
                  <RefreshCcw className="w-5 h-5" />
                  다시 검사하기
                </button>
                <p className="text-xs text-white/30 uppercase tracking-[0.2em] font-light italic">
                  Inspired by Prestige Excellence
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="p-8 text-center text-[10px] tracking-widest text-white/20 uppercase serif">
        &copy; 2024 Prestige MBTI Analysis Tool
      </footer>
      <Analytics />
    </div>
  );
}

function OptionButton({ title, subtitle, count, time, onClick }: { title: string, subtitle: string, count: string, time: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="group relative w-full p-6 text-left bg-gradient-to-r from-white/[0.03] to-transparent border border-white/10 rounded-2xl hover:border-gold/50 hover:bg-white/[0.05] transition-all duration-500 overflow-hidden"
    >
      <div className="flex justify-between items-center relative z-10">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h3 className="text-xl font-bold group-hover:text-gold transition-colors">{title}</h3>
            <span className="text-[10px] text-gold/60 border border-gold/30 px-1.5 py-0.5 rounded uppercase font-bold">{count}</span>
          </div>
          <p className="text-sm text-white/40 group-hover:text-white/60 transition-colors font-light italic">{subtitle}</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-2 text-white/30 group-hover:text-gold/80 transition-colors">
            <Clock className="w-4 h-4" />
            <span className="text-sm font-mono">{time}</span>
          </div>
          <ChevronRight className="w-5 h-5 text-white/10 group-hover:text-gold group-hover:translate-x-1 transition-all" />
        </div>
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-gold/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
    </button>
  );
}

function AnswerButton({ text, onClick }: { text: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="w-full p-6 text-left bg-white/5 border border-white/10 rounded-2xl hover:border-gold/60 hover:bg-white/[0.08] transition-all duration-300 group relative"
    >
      <span className="relative z-10 text-lg text-white/80 group-hover:text-white transition-colors">{text}</span>
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gold scale-y-0 group-hover:scale-y-100 transition-transform origin-top duration-300 rounded-l-2xl" />
    </button>
  );
}
