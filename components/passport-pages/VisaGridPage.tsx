import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../contexts/AuthContext";
import { staggerContainer, itemSpringUp } from "../../utils/animations";
import {
  FiCheck,
  FiEdit,
  FiFilter,
  FiCalendar,
  FiMapPin,
  FiClock,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { Event } from "../../data/events";
import { useTilt } from "../../hooks/useTilt";
import SkeletonLoader from "../SkeletonLoader";
import Pagination from "../Pagination";

const Stamp: React.FC<{ text: string; color: string; rotation: number }> = ({
  text,
  color,
  rotation,
}) => (
  <motion.div
    className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 md:w-32 md:h-32 flex items-center justify-center pointer-events-none z-10`}
    initial={{ scale: 2, opacity: 0, rotate: rotation + 20 }}
    animate={{ scale: 1, opacity: 1, rotate: rotation }}
    transition={{ type: "spring", stiffness: 200, damping: 10, delay: 0.2 }}
  >
    <div
      className={`w-full h-full border-4 ${color} rounded-full flex items-center justify-center opacity-80 mix-blend-multiply`}
    >
      <span
        className={`text-lg md:text-xl font-black uppercase ${color} tracking-wider text-center leading-none`}
      >
        {text}
      </span>
    </div>
  </motion.div>
);

const SkeletonEventCard: React.FC = () => (
  <div className="p-4 rounded-2xl bg-white shadow-sm border border-gray-100 flex flex-col h-full">
    <SkeletonLoader className="h-5 w-3/4 rounded-md mb-3" />
    <div className="space-y-2 mt-1">
      <SkeletonLoader className="h-4 w-5/6 rounded-md" />
      <SkeletonLoader className="h-4 w-1/2 rounded-md" />
    </div>
    <div className="flex-grow" />
    <div className="mt-4 pt-3 border-t border-gray-50">
      <SkeletonLoader className="h-9 w-full rounded-xl" />
    </div>
  </div>
);

const EventCard: React.FC<{ event: Event; isHighlighted: boolean }> = ({
  event,
  isHighlighted,
}) => {
  const navigate = useNavigate();
  const { registerForEvent } = useAuth();
  const isCompleted = event.completed;
  const isRegistered = event.registered && !isCompleted;
  const isLocked = !isCompleted && !isRegistered;

  const cardRef = React.useRef<HTMLDivElement>(null);
  const { rotateX, rotateY } = useTilt(cardRef);

  React.useEffect(() => {
    if (isHighlighted && cardRef.current) {
      cardRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [isHighlighted]);

  const handleRegister = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/activity/${event.id}`);
  };

  const handleFeedback = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/feedback/${event.id}`);
  };

  // Determine border color based on status
  const borderColor = isCompleted
    ? "border-green-500"
    : isRegistered
      ? "border-blue-500"
      : "border-gray-200";

  return (
    <motion.div
      id={`event-card-${event.id}`}
      ref={cardRef}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      whileTap={{ scale: 0.98 }}
      variants={itemSpringUp}
      className={`relative p-4 rounded-2xl bg-white flex flex-col h-full transition-all duration-300 overflow-hidden cursor-pointer group
                shadow-sm hover:shadow-md border border-gray-100
            `}
      onClick={() => navigate(`/activity/${event.id}`)}
      whileHover={{
        y: -5,
        transition: { duration: 0.2 },
      }}
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{
        opacity: 1,
        scale: 1,
        boxShadow: isHighlighted
          ? "0 0 0 2px #3b82f6, 0 10px 15px -3px rgba(59, 130, 246, 0.2)"
          : "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
      }}
    >
      {/* Status Indicator Bar */}
      <div className={`absolute top-0 left-0 w-full h-1.5 ${isCompleted ? 'bg-green-500' : isRegistered ? 'bg-blue-500' : 'bg-gray-200 group-hover:bg-brand-yellow transition-colors'}`} />

      <AnimatePresence>
        {isRegistered && (
          <Stamp
            text="Registered"
            color="text-blue-500 border-blue-500"
            rotation={-15}
          />
        )}
        {isCompleted && (
          <Stamp
            text="Completed"
            color="text-green-500 border-green-500"
            rotation={-15}
          />
        )}
      </AnimatePresence>

      <div
        className="relative z-20 flex flex-col h-full pt-2"
        style={{ transform: "translateZ(20px)" }}
      >
        <h4 className="font-bold text-base text-gray-900 leading-tight mb-2 group-hover:text-brand-dark-blue transition-colors">
          {event.name}
        </h4>

        <div className="space-y-2 text-xs text-gray-500 mt-1">
          <div className="flex items-center gap-2">
            <div className="text-brand-blue"><FiCalendar /></div>
            <span>
              {event.date}, {event.time}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-brand-teal"><FiMapPin /></div>
            <span>{event.location}</span>
          </div>
        </div>

        <div className="flex-grow" />

        <div className="mt-4 pt-3 border-t border-gray-50">
          {isLocked && (
            <button
              onClick={handleRegister}
              className="w-full bg-gradient-to-r from-brand-yellow to-yellow-400 text-brand-dark-blue text-xs font-bold py-2.5 px-3 rounded-xl hover:shadow-md hover:from-yellow-300 hover:to-yellow-400 transition-all transform active:scale-95"
            >
              Register Now
            </button>
          )}
          {(isRegistered || isCompleted) && (
            <button
              onClick={
                event.feedback
                  ? (e) => {
                    e.stopPropagation();
                  }
                  : handleFeedback
              }
              disabled={!!event.feedback}
              className={`w-full text-xs font-bold py-2.5 px-3 rounded-xl transition-all flex items-center justify-center gap-2
                ${event.feedback
                  ? 'bg-gray-100 text-gray-500 cursor-default'
                  : 'bg-white border border-gray-200 text-brand-dark-blue hover:bg-gray-50 hover:border-gray-300 shadow-sm'
                }`}
            >
              {event.feedback ? (
                <>
                  <FiCheck size={14} /> Feedback Given
                </>
              ) : (
                <>
                  <FiEdit size={14} />
                  Give Feedback
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

const FilterButton: React.FC<{
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`relative py-2 px-5 rounded-full text-xs font-bold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue whitespace-nowrap
        ${isActive ? 'text-white shadow-md' : 'text-gray-500 hover:text-gray-900 hover:bg-white'}
    `}
  >
    <span className="relative z-10">{label}</span>
    {isActive && (
      <motion.div
        layoutId="visa-filter-highlight"
        className="absolute inset-0 bg-brand-dark-blue rounded-full"
        transition={{ type: "spring", stiffness: 350, damping: 30 }}
      />
    )}
  </button>
);

const VisaGridPage: React.FC<{ highlightEventId?: string }> = ({
  highlightEventId,
}) => {
  const { events } = useAuth();
  const [isLoading, setIsLoading] = React.useState(false);
  const [filter, setFilter] = React.useState<
    "all" | "registered" | "completed" | "Engagement" | "Intercollegiate"
  >("all");
  const [highlightedId, setHighlightedId] = React.useState<string | undefined>(
    highlightEventId
  );
  const [currentPage, setCurrentPage] = React.useState(1);
  const pageSize = 10;

  React.useEffect(() => {
    if (highlightedId) {
      const timer = setTimeout(() => setHighlightedId(undefined), 2500);
      return () => clearTimeout(timer);
    }
  }, [highlightedId]);

  React.useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 300);
    return () => clearTimeout(timer);
  }, [filter]);

  const filteredEvents = React.useMemo(() => {
    if (filter === "registered") {
      return events.filter((e) => e.registered && !e.completed);
    }
    if (filter === "completed") {
      return events.filter((e) => e.completed);
    }
    if (filter === "Engagement") {
      return events.filter((e) => e.category === "Engagement");
    }
    if (filter === "Intercollegiate") {
      return events.filter((e) => e.category === "Intercollegiate");
    }
    return events;
  }, [events, filter]);

  const totalPages = filteredEvents.length > 0 ? Math.ceil(filteredEvents.length / pageSize) : 1;
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const paginatedEvents = filteredEvents.slice(startIndex, startIndex + pageSize);

  return (
    <motion.div
      className="w-full h-full bg-gray-50/50 p-4 md:p-8 flex flex-col"
      variants={staggerContainer(0.1, 0.2)}
      initial="hidden"
      animate="visible"
      exit="hidden"
      key={`${filter}-${filteredEvents.length}`}
    >
      <motion.div
        variants={itemSpringUp}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8"
      >
        <div>
          <h3 className="text-2xl md:text-3xl font-bold text-gray-900">
            Activity Passport
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            Explore events, register, and track your stamps.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <div className="flex items-center bg-gray-200/50 p-1 rounded-full overflow-x-auto max-w-full no-scrollbar">
            <FilterButton
              label="All"
              isActive={filter === "all"}
              onClick={() => { setFilter("all"); setCurrentPage(1); }}
            />
            <FilterButton
              label="Registered"
              isActive={filter === "registered"}
              onClick={() => { setFilter("registered"); setCurrentPage(1); }}
            />
            <FilterButton
              label="Completed"
              isActive={filter === "completed"}
              onClick={() => { setFilter("completed"); setCurrentPage(1); }}
            />
            <FilterButton
              label="Engagement"
              isActive={filter === "Engagement"}
              onClick={() => { setFilter("Engagement"); setCurrentPage(1); }}
            />
            <FilterButton
              label="Intercollegiate"
              isActive={filter === "Intercollegiate"}
              onClick={() => { setFilter("Intercollegiate"); setCurrentPage(1); }}
            />
          </div>

          {!isLoading && totalPages > 1 && (
            <Pagination currentPage={safeCurrentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
          )}
        </div>
      </motion.div>

      <div
        className="overflow-y-auto flex-grow pr-2 -mr-2 custom-scrollbar"
        style={{ perspective: "1000px", minHeight: "400px" }}
      >
        <AnimatePresence mode="wait">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {Array.from({ length: 10 }).map((_, i) => (
                <SkeletonEventCard key={i} />
              ))}
            </div>
          ) : filteredEvents.length > 0 ? (
            <motion.div
              key={filter}
              variants={staggerContainer(0.05)}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6"
            >
              {paginatedEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  isHighlighted={event.id === highlightedId}
                />
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="no-events"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center justify-center h-64 text-center text-gray-400"
            >
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <div className="text-gray-400"><FiFilter size={24} /></div>
              </div>
              <p className="font-semibold text-gray-600">No events found</p>
              <p className="text-sm">Try adjusting your filters</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div >
  );
};

export default VisaGridPage;
