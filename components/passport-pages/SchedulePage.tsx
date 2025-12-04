import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { staggerContainer, itemSpringUp } from '../../utils/animations.ts';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { Event } from '../../data/events.ts';
import { FiClock, FiMapPin, FiCalendar } from 'react-icons/fi';

type Filter = 'all' | 'day1' | 'day2' | 'mine';

const SchedulePage: React.FC = () => {
    const { events: allEvents, user } = useAuth();
    const [filter, setFilter] = useState<Filter>('all');

    const userRegisteredEventIds = useMemo(() => {
        if (!user) return new Set();
        return new Set(user.events.filter(e => e.registered).map(e => e.id));
    }, [user]);

    const filteredEvents = useMemo(() => {
        let sorted = [...allEvents].sort((a, b) => {
            if (a.date < b.date) return -1;
            if (a.date > b.date) return 1;

            const timeA = a.time.toUpperCase();
            const timeB = b.time.toUpperCase();
            if (timeA === "ALL DAY") return -1;
            if (timeB === "ALL DAY") return 1;

            const getMinutes = (time: string) => {
                const parts = time.match(/(\d+):(\d+)\s*(AM|PM)/);
                if (!parts) return 0;
                let hours = parseInt(parts[1], 10);
                const minutes = parseInt(parts[2], 10);
                const period = parts[3];

                if (period === 'PM' && hours !== 12) {
                    hours += 12;
                }
                if (period === 'AM' && hours === 12) {
                    hours = 0;
                }
                return hours * 60 + minutes;
            };

            return getMinutes(timeA) - getMinutes(timeB);
        });

        if (filter === 'day1') {
            return sorted.filter(e => e.date === 'Sat, Nov 23');
        }
        if (filter === 'day2') {
            return sorted.filter(e => e.date === 'Sun, Nov 24');
        }
        if (filter === 'mine') {
            return sorted.filter(e => userRegisteredEventIds.has(e.id));
        }
        return sorted;
    }, [allEvents, filter, userRegisteredEventIds]);

    const FilterButton: React.FC<{ value: Filter; label: string }> = ({ value, label }) => (
        <button
            type="button"
            onClick={() => setFilter(value)}
            className={`relative flex-1 py-2 px-4 rounded-full text-xs font-bold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue
                ${filter === value
                    ? 'bg-brand-dark-blue text-white shadow-md'
                    : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100'
                }`}
        >
            {label}
        </button>
    );

    return (
        <motion.div
            className="w-full h-full bg-gray-50/50 p-4 md:p-8 flex flex-col min-h-[400px]"
            variants={staggerContainer(0.1, 0.2)}
            initial="hidden"
            animate="visible"
            exit="hidden"
        >
            <div className="mb-6">
                <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                    Event Schedule
                </h3>
                <p className="text-sm text-gray-500">
                    Plan your day and don't miss out on any activities.
                </p>
            </div>

            {/* Filter pills */}
            <motion.div
                variants={itemSpringUp}
                className="flex flex-wrap gap-2 mb-6 p-1 bg-gray-100/50 rounded-2xl"
            >
                <FilterButton value="all" label="All Events" />
                <FilterButton value="day1" label="Day 1" />
                <FilterButton value="day2" label="Day 2" />
                <FilterButton value="mine" label="My Schedule" />
            </motion.div>

            {/* Timeline List */}
            <div className="overflow-y-auto flex-grow pr-2 -mr-2 custom-scrollbar relative">
                {/* Vertical Line */}
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200 z-0 hidden sm:block" />

                <motion.div
                    className="space-y-4 relative z-10"
                    variants={staggerContainer(0.05)}
                >
                    {filteredEvents.length === 0 && (
                        <motion.div
                            key="empty"
                            variants={itemSpringUp}
                            className="flex flex-col items-center justify-center text-center py-12 px-4"
                        >
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4 text-gray-400">
                                <FiCalendar size={24} />
                            </div>
                            <p className="text-base font-semibold text-gray-700 mb-1">
                                No events found.
                            </p>
                            <p className="text-sm text-gray-500">
                                Try switching the filter or check back later.
                            </p>
                        </motion.div>
                    )}

                    {filteredEvents.map((event: Event) => {
                        const isRegistered = userRegisteredEventIds.has(event.id);
                        return (
                            <motion.div
                                key={event.id}
                                variants={itemSpringUp}
                                className="flex flex-col sm:flex-row gap-4 group"
                            >
                                {/* Time Column (Desktop) */}
                                <div className="hidden sm:flex flex-col items-end w-24 pt-4 flex-shrink-0">
                                    <span className="font-bold text-gray-900 text-sm">{event.time}</span>
                                    <span className="text-xs text-gray-400">{event.date.split(',')[0]}</span>
                                </div>

                                {/* Timeline Dot (Desktop) */}
                                <div className="hidden sm:flex flex-col items-center pt-5">
                                    <div className={`w-3 h-3 rounded-full border-2 border-white shadow-sm z-10 ${isRegistered ? 'bg-brand-blue' : 'bg-gray-300'}`} />
                                </div>

                                {/* Card */}
                                <div className={`flex-grow bg-white p-4 rounded-2xl border transition-all shadow-sm hover:shadow-md
                                    ${isRegistered ? 'border-l-4 border-l-brand-blue border-y-gray-100 border-r-gray-100' : 'border-gray-100 border-l-4 border-l-gray-300'}
                                `}>
                                    <div className="flex justify-between items-start gap-2">
                                        <div>
                                            <h4 className="font-bold text-gray-900 text-base mb-1 group-hover:text-brand-dark-blue transition-colors">
                                                {event.name}
                                            </h4>

                                            {/* Mobile Time Display */}
                                            <div className="sm:hidden flex items-center gap-2 text-xs text-gray-500 mb-2 font-medium">
                                                <div className="text-brand-blue"><FiClock /></div>
                                                <span>{event.date}, {event.time}</span>
                                            </div>

                                            <div className="flex items-center gap-2 text-xs text-gray-500">
                                                <div className="text-brand-teal"><FiMapPin /></div>
                                                <span>{event.location}</span>
                                            </div>
                                        </div>

                                        {isRegistered && (
                                            <span className="px-2 py-1 bg-blue-50 text-brand-blue text-[10px] font-bold uppercase tracking-wider rounded-md">
                                                Registered
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </motion.div>
            </div>
        </motion.div>
    );
};

export default SchedulePage;