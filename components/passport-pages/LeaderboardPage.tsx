import React, { useMemo } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { FiAward, FiTrendingUp, FiShield, FiStar, FiUser } from 'react-icons/fi';
import { FaCrown } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { staggerContainer, itemSpringUp } from '../../utils/animations';

// --- Tier Logic ---
type Tier = 'Beginner' | 'Intermediate' | 'Pro' | 'Champion';

const getTier = (points: number): { name: Tier; color: string; icon: React.ElementType; bg: string } => {
    if (points >= 701) return { name: 'Champion', color: 'text-purple-600', bg: 'bg-purple-100', icon: FiStar };
    if (points >= 451) return { name: 'Pro', color: 'text-red-600', bg: 'bg-red-100', icon: FiShield };
    if (points >= 301) return { name: 'Intermediate', color: 'text-blue-600', bg: 'bg-blue-100', icon: FiTrendingUp };
    return { name: 'Beginner', color: 'text-green-600', bg: 'bg-green-100', icon: FiAward };
};

const LeaderboardPage: React.FC = () => {
    const { getAllUsers, user } = useAuth();
    const [selectedTier, setSelectedTier] = React.useState<Tier | 'All'>('All');

    const displayData = useMemo(() => {
        const allUsers = getAllUsers();

        // Use only real users
        const unique = Array.from(new Map(allUsers.map(item => [item.contact, item])).values());

        let filtered = unique;
        if (selectedTier !== 'All') {
            filtered = unique.filter(u => getTier(u.visaPoints).name === selectedTier);
        }

        return filtered
            .sort((a, b) => b.visaPoints - a.visaPoints)
            .map((u, index) => ({
                rank: index + 1,
                name: u.fullName,
                points: u.visaPoints,
                tier: getTier(u.visaPoints),
                isCurrentUser: user ? u.contact === user.contact : false,
                team: u.teamName
            }));
    }, [getAllUsers, user, selectedTier]);

    const topThree = displayData.slice(0, 3);
    const restOfList = displayData.slice(3);

    return (
        <motion.div
            className="w-full h-full bg-gray-50/50 p-4 md:p-8 flex flex-col overflow-hidden"
            variants={staggerContainer(0.1, 0.2)}
            initial="hidden"
            animate="visible"
            exit="hidden"
        >
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Leaderboard</h2>
                    <p className="text-sm text-gray-500">Compete for the top spot!</p>
                </div>

                {/* Tier Filter */}
                <div className="flex bg-white p-1 rounded-full shadow-sm border border-gray-100 overflow-x-auto max-w-full no-scrollbar">
                    <button
                        onClick={() => setSelectedTier('All')}
                        className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${selectedTier === 'All'
                            ? 'bg-gray-900 text-white shadow-md'
                            : 'text-gray-500 hover:bg-gray-50'
                            }`}
                    >
                        All
                    </button>
                    {['Beginner', 'Intermediate', 'Pro', 'Champion'].map((tierName) => {
                        const isSelected = selectedTier === tierName;
                        return (
                            <button
                                key={tierName}
                                onClick={() => setSelectedTier(tierName as Tier)}
                                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${isSelected
                                    ? 'bg-brand-blue text-white shadow-md'
                                    : 'text-gray-500 hover:bg-gray-50'
                                    }`}
                            >
                                {tierName}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="flex-grow overflow-y-auto custom-scrollbar pr-2 -mr-2">
                {/* Podium Section (Only show if 'All' is selected or we have top rankers in filter) */}
                {displayData.length >= 3 && (
                    <div className="flex justify-center items-end gap-4 mb-10 mt-4 min-h-[180px]">
                        {/* 2nd Place */}
                        {topThree[1] && (
                            <motion.div variants={itemSpringUp} className="flex flex-col items-center">
                                <div className="w-20 h-20 rounded-full border-4 border-gray-300 overflow-hidden shadow-lg mb-2 relative">
                                    <div className="absolute inset-0 bg-gray-200 flex items-center justify-center text-gray-400">
                                        <FiUser size={32} />
                                    </div>
                                    <div className="absolute bottom-0 w-full bg-gray-400 text-white text-[10px] font-bold text-center py-0.5">2nd</div>
                                </div>
                                <p className="font-bold text-gray-800 text-sm text-center max-w-[100px] truncate">{topThree[1].name}</p>
                                <p className="text-xs text-gray-500 font-mono">{topThree[1].points} pts</p>
                            </motion.div>
                        )}

                        {/* 1st Place */}
                        {topThree[0] && (
                            <motion.div variants={itemSpringUp} className="flex flex-col items-center -mt-8 z-10">
                                <div className="relative">
                                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-yellow-400 text-3xl drop-shadow-sm"><FaCrown /></div>
                                    <div className="w-24 h-24 rounded-full border-4 border-yellow-400 overflow-hidden shadow-xl mb-2 relative bg-white">
                                        <div className="absolute inset-0 bg-yellow-50 flex items-center justify-center text-yellow-600">
                                            <FiUser size={40} />
                                        </div>
                                        <div className="absolute bottom-0 w-full bg-yellow-400 text-white text-xs font-bold text-center py-0.5">1st</div>
                                    </div>
                                </div>
                                <p className="font-bold text-gray-900 text-base text-center max-w-[120px] truncate">{topThree[0].name}</p>
                                <p className="text-sm font-bold text-brand-blue font-mono">{topThree[0].points} pts</p>
                            </motion.div>
                        )}

                        {/* 3rd Place */}
                        {topThree[2] && (
                            <motion.div variants={itemSpringUp} className="flex flex-col items-center">
                                <div className="w-20 h-20 rounded-full border-4 border-orange-300 overflow-hidden shadow-lg mb-2 relative">
                                    <div className="absolute inset-0 bg-orange-50 flex items-center justify-center text-orange-300">
                                        <FiUser size={32} />
                                    </div>
                                    <div className="absolute bottom-0 w-full bg-orange-400 text-white text-[10px] font-bold text-center py-0.5">3rd</div>
                                </div>
                                <p className="font-bold text-gray-800 text-sm text-center max-w-[100px] truncate">{topThree[2].name}</p>
                                <p className="text-xs text-gray-500 font-mono">{topThree[2].points} pts</p>
                            </motion.div>
                        )}
                    </div>
                )}

                {/* List Section */}
                <div className="space-y-3 pb-4">
                    {displayData.length === 0 ? (
                        <div className="text-center py-10 text-gray-400">
                            <p>No participants found in this tier.</p>
                        </div>
                    ) : (
                        (displayData.length < 3 ? displayData : restOfList).map((entry) => (
                            <motion.div
                                key={entry.rank}
                                variants={itemSpringUp}
                                className={`flex items-center p-4 rounded-xl border transition-all ${entry.isCurrentUser
                                    ? 'bg-blue-50/50 border-blue-200 shadow-sm'
                                    : 'bg-white border-gray-100 shadow-sm hover:shadow-md'
                                    }`}
                            >
                                <div className="w-8 font-bold text-gray-400 text-center mr-4 font-mono text-lg">
                                    #{entry.rank}
                                </div>

                                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 mr-4">
                                    <FiUser />
                                </div>

                                <div className="flex-grow min-w-0 mr-4">
                                    <h3 className={`font-bold truncate ${entry.isCurrentUser ? 'text-brand-blue' : 'text-gray-800'}`}>
                                        {entry.name} {entry.isCurrentUser && '(You)'}
                                    </h3>
                                    <p className="text-xs text-gray-500 truncate">{entry.team || 'Participant'}</p>
                                </div>

                                <div className="text-right">
                                    <p className="font-bold text-gray-900 font-mono">{entry.points} pts</p>
                                    <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold mt-1 ${entry.tier.bg} ${entry.tier.color}`}>
                                        <entry.tier.icon size={10} />
                                        {entry.tier.name}
                                    </div>
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default LeaderboardPage;
