import * as React from "react";
import {
  motion,
  animate,
  useMotionValue,
  Variants,
  AnimatePresence
} from "framer-motion";
import { useNavigate } from 'react-router-dom';
import { FiCheck, FiChevronRight, FiChevronLeft, FiGift, FiAward, FiX } from 'react-icons/fi';
import { useAuth } from '../../contexts/AuthContext';
import { SURVEY_QUESTIONS, SurveyQuestion } from '../../data/surveyQuestions';

// --- Types ---
interface PointTransaction {
  timestamp: number;
  reason: string;
  points: number;
}

interface User {
  visaPoints: number;
  spinsAvailable: number;
  pointsHistory: PointTransaction[];
}

interface PrizeSegment {
  points: number;
  color: string;
}

// --- Constants ---
const PRIZE_SEGMENTS: PrizeSegment[] = [
  { points: 10, color: "#6366f1" },  // Indigo
  { points: 20, color: "#8b5cf6" }, // Violet
  { points: 30, color: "#ec4899" },  // Pink
  { points: 40, color: "#f59e0b" }, // Amber
  { points: 10, color: "#6366f1" },  // Indigo
  { points: 20, color: "#10b981" }, // Emerald
  { points: 30, color: "#ec4899" },  // Pink
  { points: 40, color: "#ef4444" }, // Red
];
const SEGMENT_COUNT = PRIZE_SEGMENTS.length;
const SEGMENT_ANGLE_DEG = 360 / SEGMENT_COUNT;
const WHEEL_RADIUS = 90;

const AnimatedCounter: React.FC<{ to: number; className?: string }> = ({ to, className }) => {
  const count = useMotionValue(0);
  const rounded = useMotionValue(0);

  React.useEffect(() => {
    const animation = animate(count, to, { duration: 1 });
    const unsubscribe = count.on("change", (latest) => {
      rounded.set(Math.round(latest));
    });
    return () => {
      unsubscribe();
      animation.stop();
    };
  }, [to, count, rounded]);

  return <motion.span className={className}>{rounded}</motion.span>;
};

const SkeletonLoader: React.FC<{ className?: string }> = ({ className }) => (
  <div className={`bg-gray-200 rounded-md ${className}`}></div>
);

// --- Animation Variants ---
const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.2 },
  },
};

const itemSpringUp: Variants = {
  hidden: { y: 30, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { type: "spring", stiffness: 100, damping: 15 },
  },
};

// --- Web Audio API Sound Helpers ---
let audioContext: AudioContext | null = null;
const getAudioContext = () => {
  if (typeof window !== 'undefined' && !audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioContext;
};

const playTickSound = () => {
  const context = getAudioContext();
  if (!context) return;
  try {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'square';
    oscillator.frequency.setValueAtTime(800, context.currentTime);
    gain.gain.setValueAtTime(0.05, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.05);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(context.currentTime);
    oscillator.stop(context.currentTime + 0.05);
  } catch (e) {
    console.error("Could not play sound:", e);
  }
};

// --- Helper Function for SVG Arc Path ---
const getSegmentPath = (index: number): string => {
  const startAngle = (SEGMENT_ANGLE_DEG * index - 90) * (Math.PI / 180);
  const endAngle = (SEGMENT_ANGLE_DEG * (index + 1) - 90) * (Math.PI / 180);
  const startX = 100 + WHEEL_RADIUS * Math.cos(startAngle);
  const startY = 100 + WHEEL_RADIUS * Math.sin(startAngle);
  const endX = 100 + WHEEL_RADIUS * Math.cos(endAngle);
  const endY = 100 + WHEEL_RADIUS * Math.sin(endAngle);
  return `M 100 100 L ${startX} ${startY} A ${WHEEL_RADIUS} ${WHEEL_RADIUS} 0 0 1 ${endX} ${endY} Z`;
};


// --- Child Components ---

interface PrizeWheelProps {
  onSpinComplete: (prize: PrizeSegment) => void;
  user: User | null;
  useSpin: () => void;
  isSpinning: boolean;
  setIsSpinning: (isSpinning: boolean) => void;
}

const PrizeWheel: React.FC<PrizeWheelProps> = ({ onSpinComplete, user, useSpin, isSpinning, setIsSpinning }) => {
  const rotation = useMotionValue(0);
  const lastTickAngle = React.useRef(0);
  const wheelRef = React.useRef<HTMLDivElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleSpin();
    }
  };

  const handleSpin = () => {
    if (!user || user.spinsAvailable <= 0 || isSpinning) return;
    setIsSpinning(true);
    useSpin();

    const PREDETERMINED_POINTS = 10;
    const predeterminedIndex = PRIZE_SEGMENTS.findIndex(s => s.points === PREDETERMINED_POINTS);
    const usePredetermined = true;

    const randomSpins = 5 + Math.random() * 5;
    const prizeIndex = usePredetermined && predeterminedIndex >= 0
      ? predeterminedIndex
      : Math.floor(Math.random() * SEGMENT_COUNT);
    const prize = PRIZE_SEGMENTS[prizeIndex];

    const currentRotation = rotation.get();
    const targetRotation = (randomSpins * 360) + (currentRotation - (currentRotation % 360)) - (prizeIndex * SEGMENT_ANGLE_DEG) - (SEGMENT_ANGLE_DEG / 2);

    animate(rotation, targetRotation, {
      type: "spring", stiffness: 25, damping: 20, mass: 1.5,
      onUpdate: (latest) => {
        const anglePerTick = SEGMENT_ANGLE_DEG / 2;
        if (Math.abs(latest - lastTickAngle.current) > anglePerTick) {
          playTickSound();
          lastTickAngle.current = latest;
        }
      },
      onComplete: () => {
        const finalAngle = ((rotation.get() % 360) + 360) % 360;
        const adjusted = (360 - finalAngle) % 360;
        const finalIndex = Math.floor(adjusted / SEGMENT_ANGLE_DEG) % SEGMENT_COUNT;
        const landedPrize = PRIZE_SEGMENTS[finalIndex];
        onSpinComplete(landedPrize);
        setIsSpinning(false);
      },
    });
  };

  if (!user) return null;

  return (
    <motion.div
      ref={wheelRef}
      variants={itemSpringUp}
      className="flex flex-col items-center justify-around bg-white rounded-2xl p-6 shadow-sm border border-gray-100 min-h-[400px] sm:min-h-[480px] w-full max-w-md mx-auto"
      role="region"
      aria-label="Prize wheel"
    >
      <div
        className="relative w-56 h-56 sm:w-60 sm:h-60 md:w-64 md:h-64 touch-none"
        role="img"
        aria-label="Spinning wheel with prize segments"
      >
        <div className="absolute top-[-14px] left-1/2 -translate-x-1/2 z-10" style={{ filter: "drop-shadow(0 4px 3px rgba(0,0,0,0.3))" }}>
          <svg width="30" height="42" viewBox="0 0 20 30"><polygon points="0,0 20,0 10,30" className="fill-brand-yellow" /></svg>
        </div>

        <motion.svg viewBox="0 0 200 200" className="w-full h-full" style={{ rotate: rotation }}>
          <defs><filter id="shadow"><feDropShadow dx="0" dy="0" stdDeviation="2" floodColor="rgba(0,0,0,0.2)" /></filter></defs>
          <g filter="url(#shadow)">
            {PRIZE_SEGMENTS.map((segment, i) => {
              const midAngleDeg = SEGMENT_ANGLE_DEG * i + (SEGMENT_ANGLE_DEG / 2);
              const midAngleRad = (midAngleDeg - 90) * (Math.PI / 180);
              const textRadius = WHEEL_RADIUS * 0.65;
              const textX = 100 + textRadius * Math.cos(midAngleRad);
              const textY = 100 + textRadius * Math.sin(midAngleRad);
              return (
                <g key={i}>
                  <path d={getSegmentPath(i)} fill={segment.color} stroke="#00000020" strokeWidth="0.5" />
                  <text x={textX} y={textY} transform={`rotate(${midAngleDeg}, ${textX}, ${textY})`} fill="white" fontSize="16" fontWeight="bold" textAnchor="middle" dominantBaseline="middle" style={{ textShadow: '0px 1px 2px rgba(0,0,0,0.3)' }}>{segment.points}</text>
                </g>
              );
            })}
          </g>
          <circle cx="100" cy="100" r="12" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2" /><circle cx="100" cy="100" r="6" fill="#6366f1" />
        </motion.svg>
      </div>

      <div className="text-center">
        <motion.button
          onClick={handleSpin}
          onKeyDown={handleKeyDown}
          disabled={user.spinsAvailable <= 0 || isSpinning}
          className="bg-gradient-to-r from-brand-blue to-blue-600 text-white font-bold py-3 px-8 md:px-10 rounded-full text-base md:text-lg flex items-center justify-center shadow-lg shadow-blue-500/20 transition-all duration-300 enabled:hover:shadow-xl enabled:hover:shadow-blue-500/40 disabled:bg-gray-300 disabled:from-gray-300 disabled:to-gray-400 disabled:text-gray-500 disabled:cursor-not-allowed disabled:shadow-none"
          whileHover={user.spinsAvailable > 0 && !isSpinning ? { scale: 1.05, y: -3 } : {}}
          whileTap={user.spinsAvailable > 0 && !isSpinning ? { scale: 0.98 } : {}}
        >
          {isSpinning ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Spinning...
            </>
          ) : (
            <>
              <span className="mr-2 inline-flex"><FiGift /></span>
              Spin the Wheel
            </>
          )}
        </motion.button>
        <p className="mt-3 text-sm font-semibold text-gray-500">
          {user.spinsAvailable} spin{user.spinsAvailable !== 1 ? "s" : ""} available
        </p>
      </div>
    </motion.div>
  );
};

const PointsDisplay: React.FC<{ user: User | null }> = ({ user }) => {
  if (!user) return null;
  return (
    <div className="bg-gradient-to-br from-brand-dark-blue to-slate-800 text-white p-6 rounded-2xl mb-6 flex items-center justify-between shadow-lg shadow-slate-900/10">
      <div>
        <p className="text-xs text-blue-200 uppercase tracking-widest font-semibold mb-1">Current Balance</p>
        <div className="flex items-baseline gap-2">
          <AnimatedCounter to={user.visaPoints} className="text-5xl font-bold tracking-tight" />
          <span className="font-medium text-blue-100 text-lg">Points</span>
        </div>
      </div>
      <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-sm">
        <div className="text-yellow-400"><FiGift size={32} /></div>
      </div>
    </div>
  );
};

const TransactionHistory: React.FC<{ user: User | null }> = ({ user }) => {
  const reversedHistory = React.useMemo(() => user?.pointsHistory ? [...user.pointsHistory].reverse() : [], [user?.pointsHistory]);
  if (!user) return null;
  return (
    <div className="flex flex-col flex-1 min-h-0 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
        <span className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-gray-500"><FiAward /></span>
        Recent Activity
      </h4>
      <div className="overflow-y-auto flex-grow custom-scrollbar -mr-2 pr-2">
        <div className="space-y-3">
          {reversedHistory.length > 0 ? (
            reversedHistory.map((tx, i) => (
              <div key={`${tx.timestamp}-${i}`} className="flex justify-between items-center p-3 rounded-xl bg-gray-50 border border-gray-100">
                <p className="text-sm text-gray-700 font-medium">{tx.reason}</p>
                <p className={`font-bold text-sm ${tx.points > 0 ? "text-green-600" : "text-red-500"}`}>{tx.points > 0 ? "+" : ""}{tx.points}</p>
              </div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center h-40 text-center text-gray-400">
              <p className="text-sm">No transactions yet.</p>
              <p className="text-xs mt-1">Spin the wheel to earn points!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface QuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (answers: Record<string, any>) => void;
}

const QuizModal: React.FC<QuizModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const [selectedQuestions, setSelectedQuestions] = React.useState<SurveyQuestion[]>([]);
  const [currentStep, setCurrentStep] = React.useState(0);
  const [answers, setAnswers] = React.useState<Record<string, any>>({});
  const [direction, setDirection] = React.useState(0);

  React.useEffect(() => {
    if (isOpen) {
      const shuffled = [...SURVEY_QUESTIONS].sort(() => 0.5 - Math.random());
      setSelectedQuestions(shuffled.slice(0, 3));
      setCurrentStep(0);
      setAnswers({});
      setDirection(0);
    }
  }, [isOpen]);

  if (!isOpen || selectedQuestions.length === 0) return null;

  const currentQuestion = selectedQuestions[currentStep];
  const isLastQuestion = currentStep === selectedQuestions.length - 1;

  const handleAnswer = (questionId: string, value: any) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleNext = () => {
    if (currentStep < selectedQuestions.length - 1) {
      setDirection(1);
      setCurrentStep(prev => prev + 1);
    } else {
      onSubmit(answers);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setDirection(-1);
      setCurrentStep(prev => prev - 1);
    }
  };

  const canProceed = () => {
    const answer = answers[currentQuestion.id];
    if (currentQuestion.type === 'multi') {
      return answer && answer.length > 0;
    }
    if (currentQuestion.type === 'grid') {
      return currentQuestion.gridRows?.every(row => answer && answer[row]);
    }
    return !!answer;
  };

  const variants = {
    enter: (direction: number) => ({ x: direction > 0 ? 50 : -50, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (direction: number) => ({ x: direction > 0 ? -50 : 50, opacity: 0 })
  };

  return (
    <AnimatePresence>
      <motion.div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
        <motion.div
          className="bg-white rounded-2xl w-full max-w-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
            <div>
              <h3 className="text-lg font-bold text-gray-800">Survey</h3>
              <p className="text-xs text-gray-500">Question {currentStep + 1} of {selectedQuestions.length}</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
              <span className="w-5 h-5 flex items-center justify-center"><FiX /></span>
            </button>
          </div>

          <div className="h-1 bg-gray-100 w-full">
            <motion.div
              className="h-full bg-brand-blue"
              initial={{ width: 0 }}
              animate={{ width: `${((currentStep + 1) / selectedQuestions.length) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>

          <div className="flex-grow overflow-y-auto p-6">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={currentStep}
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.2 }}
              >
                <span className="inline-block px-3 py-1 rounded-full bg-blue-50 text-brand-blue text-xs font-bold mb-3 uppercase tracking-wide">
                  {currentQuestion.category}
                </span>
                <h3 className="text-xl font-bold text-gray-900 mb-6 leading-snug">
                  {currentQuestion.text}
                </h3>

                <div className="space-y-3">
                  {currentQuestion.type === 'single' && currentQuestion.options?.map((option) => (
                    <button
                      key={option}
                      onClick={() => handleAnswer(currentQuestion.id, option)}
                      className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center justify-between group ${answers[currentQuestion.id] === option
                        ? 'border-brand-blue bg-blue-50 text-brand-blue'
                        : 'border-gray-100 hover:border-blue-200 text-gray-600'
                        }`}
                    >
                      <span className="font-medium">{option}</span>
                      {answers[currentQuestion.id] === option && <span className="w-5 h-5 flex items-center justify-center text-brand-blue"><FiCheck /></span>}
                    </button>
                  ))}

                  {currentQuestion.type === 'multi' && currentQuestion.options?.map((option) => {
                    const isSelected = (answers[currentQuestion.id] || []).includes(option);
                    return (
                      <button
                        key={option}
                        onClick={() => {
                          const current = answers[currentQuestion.id] || [];
                          let next;
                          if (option === 'None' || option === 'None of the above' || option === 'No impact') {
                            next = isSelected ? [] : [option];
                          } else {
                            const withoutNone = current.filter((i: string) => !['None', 'None of the above', 'No impact'].includes(i));
                            next = isSelected ? withoutNone.filter((i: string) => i !== option) : [...withoutNone, option];
                          }
                          handleAnswer(currentQuestion.id, next);
                        }}
                        className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center justify-between ${isSelected
                          ? 'border-brand-blue bg-blue-50 text-brand-blue'
                          : 'border-gray-100 hover:border-blue-200 text-gray-600'
                          }`}
                      >
                        <span className="font-medium">{option}</span>
                        <div className={`w-5 h-5 rounded border flex items-center justify-center ${isSelected ? 'bg-brand-blue border-brand-blue' : 'border-gray-300'}`}>
                          {isSelected && <div className="text-white"><FiCheck /></div>}
                        </div>
                      </button>
                    );
                  })}

                  {currentQuestion.type === 'grid' && (
                    <div className="space-y-6">
                      {currentQuestion.gridRows?.map((row) => (
                        <div key={row} className="bg-gray-50 p-4 rounded-xl">
                          <p className="font-medium text-gray-900 mb-3">{row}</p>
                          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                            {currentQuestion.gridCols?.map((col) => {
                              const isSelected = answers[currentQuestion.id]?.[row] === col;
                              return (
                                <button
                                  key={col}
                                  onClick={() => {
                                    const current = answers[currentQuestion.id] || {};
                                    handleAnswer(currentQuestion.id, { ...current, [row]: col });
                                  }}
                                  className={`p-2 rounded-lg text-xs sm:text-sm border transition-all ${isSelected
                                    ? 'bg-brand-blue text-white border-brand-blue'
                                    : 'bg-white border-gray-200 text-gray-600 hover:border-blue-300'
                                    }`}
                                >
                                  {col}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="p-4 border-t border-gray-100 flex justify-between items-center bg-gray-50">
            <button
              onClick={handlePrev}
              disabled={currentStep === 0}
              className={`flex items-center px-4 py-2 rounded-lg font-medium transition-colors ${currentStep === 0
                ? 'text-gray-300 cursor-not-allowed'
                : 'text-gray-600 hover:bg-gray-200'
                }`}
            >
              <span className="mr-1 flex items-center"><FiChevronLeft /></span> Back
            </button>
            <button
              onClick={handleNext}
              disabled={!canProceed()}
              className={`flex items-center px-6 py-2 rounded-lg font-bold text-white transition-all transform active:scale-95 ${!canProceed()
                ? 'bg-gray-300 cursor-not-allowed'
                : 'bg-brand-blue hover:bg-blue-600 shadow-lg shadow-blue-500/30'
                }`}
            >
              {isLastQuestion ? 'Submit & Claim' : 'Next'}
              {!isLastQuestion && <span className="ml-1 flex items-center"><FiChevronRight /></span>}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

interface PrizeModalProps {
  prize: PrizeSegment | null;
  onClose: () => void;
  onAnswerNow: () => void;
}
const PrizeModal: React.FC<PrizeModalProps> = ({ prize, onClose, onAnswerNow }) => {
  if (!prize) return null;
  return (
    <AnimatePresence>
      <motion.div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
        <motion.div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl text-center" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} onClick={(e) => e.stopPropagation()}>
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <div className="text-yellow-500 text-3xl"><FiAward /></div>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Congratulations!</h3>
          <p className="text-gray-600 mb-6">You landed on <span className="font-bold text-brand-blue">{prize.points} points</span>.</p>
          <p className="text-sm text-gray-500 mb-6">Answer a quick question to redeem your points.</p>
          <div className="flex gap-3 justify-center">
            <button onClick={onClose} className="px-5 py-2.5 rounded-xl bg-gray-100 text-gray-700 font-medium hover:bg-gray-200 transition-colors">Close</button>
            <button onClick={onAnswerNow} className="px-5 py-2.5 rounded-xl bg-brand-blue text-white font-bold hover:bg-blue-600 shadow-lg shadow-blue-500/20 transition-all">Answer now</button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

const VisaPointsPageSkeleton: React.FC = () => (
  <div className="w-full h-full bg-transparent p-4 md:p-6 flex flex-col flex-1">
    <SkeletonLoader className="h-8 w-1/3 rounded-md mb-4 animate-pulse" />
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 flex-1">
      <div className="flex flex-col items-center justify-center bg-white rounded-2xl p-4 border border-gray-100">
        <SkeletonLoader className="w-64 h-64 rounded-full mb-6 animate-pulse" />
        <SkeletonLoader className="h-12 w-48 rounded-full mb-3 animate-pulse" />
        <SkeletonLoader className="h-4 w-24 rounded-md animate-pulse" />
      </div>
      <div className="flex flex-col">
        <SkeletonLoader className="h-[108px] w-full rounded-2xl mb-5 animate-pulse" />
        <SkeletonLoader className="h-6 w-1/4 rounded-md mb-3 animate-pulse" />
        <SkeletonLoader className="w-full rounded-2xl flex-1 animate-pulse" />
      </div>
    </div>
  </div>
);


// --- Main Page Component ---
const VisaPointsPage: React.FC = () => {
  const [user, setUser] = React.useState<User | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [isSpinning, setIsSpinning] = React.useState(false);
  const [wonPrize, setWonPrize] = React.useState<PrizeSegment | null>(null);
  const [pendingPrize, setPendingPrize] = React.useState<PrizeSegment | null>(null);
  const [isQuizOpen, setIsQuizOpen] = React.useState(false);
  const [quizError, setQuizError] = React.useState<string | null>(null);

  const { addPoints, useSpin, submitSurveyResponse } = useAuth();
  const navigate = useNavigate();

  const handleSpinComplete = React.useCallback((prize: PrizeSegment) => {
    try {
      setWonPrize(prize);
    } catch (error) {
      console.error('Error handling spin complete:', error);
    }
  }, []);

  const handleAnswerNow = React.useCallback(() => {
    if (wonPrize) {
      setPendingPrize(wonPrize);
      setWonPrize(null);
      setIsQuizOpen(true);
    }
  }, [wonPrize]);

  const handleQuizSubmit = React.useCallback((answers: Record<string, any>) => {
    if (!pendingPrize) return;
    submitSurveyResponse(answers);
    setQuizError(null);
    setIsQuizOpen(false);
    addPoints(pendingPrize.points, 'Spin Wheel Prize');
    setPendingPrize(null);
    navigate('/dashboard', { state: { targetPage: 'Redeem' } });
  }, [pendingPrize, addPoints, navigate, submitSurveyResponse]);

  React.useEffect(() => {
    const fetchUserData = async () => {
      try {
        await new Promise(resolve => setTimeout(resolve, 750));
        const mockUser: User = {
          visaPoints: 140,
          spinsAvailable: 3,
          pointsHistory: [
            { timestamp: Date.now() - 10000, reason: "Spin Wheel Prize", points: 2 },
            { timestamp: Date.now() - 20000, reason: "Achievement: Points Hoarder", points: 25 },
            { timestamp: Date.now() - 30000, reason: "Spin Wheel Prize", points: 5 },
          ],
        };
        setUser(mockUser);
        setIsLoading(false);
      } catch (err) {
        console.error('Failed to load user data:', err);
        setError('Failed to load points data. Please try again later.');
        setIsLoading(false);
      }
    };
    fetchUserData();
  }, []);

  if (isLoading) {
    return <VisaPointsPageSkeleton />;
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center p-6 max-w-md mx-auto bg-red-50 rounded-lg">
          <p className="text-red-500">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!user) return <div className="p-6 text-center text-gray-600">Could not load user data.</div>;

  return (
    <>
      <motion.div className="w-full bg-gray-50/50 p-4 md:p-8 flex flex-col" variants={staggerContainer} initial="hidden" animate="visible" exit="hidden">
        <motion.h3 variants={itemSpringUp} className="text-2xl md:text-3xl font-bold text-gray-900 mb-6 shrink-0">
          Your VISA Points
        </motion.h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 flex-1">
          <PrizeWheel
            onSpinComplete={handleSpinComplete}
            user={user}
            useSpin={useSpin}
            isSpinning={isSpinning}
            setIsSpinning={setIsSpinning}
          />
          <motion.div variants={itemSpringUp} className="flex flex-col min-h-0">
            <PointsDisplay user={user} />

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/dashboard', { state: { targetPage: 'Redeem' } })}
              className="w-full py-4 mb-6 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-2xl font-bold text-lg shadow-lg shadow-pink-500/30 flex items-center justify-center gap-2 hover:shadow-pink-500/50 transition-all"
            >
              <div className="w-6 h-6 flex items-center justify-center"><FiGift /></div>
              Redeem Points for Rewards
            </motion.button>

            <TransactionHistory user={user} />
          </motion.div>
        </div>
      </motion.div>

      <PrizeModal
        prize={wonPrize}
        onClose={() => setWonPrize(null)}
        onAnswerNow={handleAnswerNow}
      />

      <QuizModal
        isOpen={isQuizOpen}
        onClose={() => setIsQuizOpen(false)}
        onSubmit={handleQuizSubmit}
      />
    </>
  );
};

export default VisaPointsPage;
