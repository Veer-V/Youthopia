import * as React from 'react';
import { motion } from 'framer-motion';
import { staggerContainer, itemSpringUp } from '../../utils/animations.ts';
import { FiUser, FiAward, FiBookmark, FiPhone, FiShare2 } from 'react-icons/fi';
import { FaGraduationCap, FaStream } from 'react-icons/fa';
import { achievementsList } from '../../data/achievements.ts';
import { useAuth } from '../../contexts/AuthContext.tsx';
import Modal from '../Modal.tsx';
import ShareableSummary from '../ShareableSummary.tsx';
import SkeletonLoader from '../SkeletonLoader.tsx';

const ProfilePageSkeleton: React.FC = () => (
    <motion.div
        id="tour-step-profile"
        className="w-full h-full bg-transparent p-4 md:p-6 flex flex-col"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
    >
        <div className="flex justify-between items-center mb-4 border-b-2 border-gray-100 pb-2">
            <SkeletonLoader className="h-8 w-1/3 rounded-md" />
            <SkeletonLoader className="h-8 w-20 rounded-full" />
        </div>

        <div className="flex gap-4 items-start mb-4">
            <SkeletonLoader className="w-24 h-32 rounded-sm" />
            <div className="flex-grow space-y-3">
                <SkeletonLoader className="h-10 w-full rounded-md" />
                <SkeletonLoader className="h-10 w-full rounded-md" />
            </div>
        </div>

        <div className="grid grid-cols-2 gap-x-4 mb-4">
            <SkeletonLoader className="h-10 w-full rounded-md" />
            <SkeletonLoader className="h-10 w-full rounded-md" />
        </div>

        <div className="grid grid-cols-2 gap-x-4">
            <SkeletonLoader className="h-10 w-full rounded-md" />
            <SkeletonLoader className="h-10 w-full rounded-md" />
        </div>
    </motion.div>
);

const DataRow: React.FC<{ label: string; value: string; icon: React.ReactNode; action?: React.ReactNode }> = ({ label, value, icon, action }) => (
    <div className="py-2">
        <div className="flex items-center gap-2 text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">
            <span className="text-brand-blue">
                {icon}
            </span>
            <span>{label}</span>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
            <p className="text-base font-medium text-gray-800 break-all">
                {value}
            </p>
            {action && (
                <div className="flex-shrink-0 self-start sm:self-auto">
                    {action}
                </div>
            )}
        </div>
    </div>
);


const ProfilePage: React.FC = () => {
    const { user } = useAuth();
    const [isShareModalOpen, setIsShareModalOpen] = React.useState(false);
    const [isLoading, setIsLoading] = React.useState(true);
    const [copiedField, setCopiedField] = React.useState<string | null>(null);

    const handleCopy = (text: string, field: string) => {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(text).then(() => {
                setCopiedField(field);
                setTimeout(() => setCopiedField(null), 1500);
            }).catch(() => {
                setCopiedField(null);
            });
        }
    };

    React.useEffect(() => {
        setIsLoading(true);
        const timer = setTimeout(() => setIsLoading(false), 500); // Simulate loading
        return () => clearTimeout(timer);
    }, []);

    if (isLoading) {
        return <ProfilePageSkeleton />;
    }

    if (!user) {
        return null;
    }

    const unlockedAchievements = achievementsList.filter(ach => user.achievements.includes(ach.id));
    const passportId = `ID${user.contact}`.padEnd(30, '<');

    return (
        <>
            <motion.div
                id="tour-step-profile"
                className="w-full h-full bg-gray-50/50 p-4 md:p-8 flex flex-col overflow-y-auto custom-scrollbar"
                variants={staggerContainer(0.1, 0.2)}
                initial="hidden"
                animate="visible"
                exit="hidden"
            >
                {/* Header Section */}
                <motion.div
                    variants={itemSpringUp}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8"
                >
                    <div>
                        <h3 className="text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand-dark-blue to-brand-blue">
                            My Profile
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">
                            Manage your personal information and view your progress.
                        </p>
                    </div>
                    <motion.button
                        onClick={() => setIsShareModalOpen(true)}
                        className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-brand-teal to-teal-500 text-white text-sm font-bold py-2.5 px-6 rounded-xl shadow-lg shadow-teal-500/20 hover:shadow-teal-500/30 transition-all"
                        whileHover={{ scale: 1.02, y: -2 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        <FiShare2 />
                        Share Profile
                    </motion.button>
                </motion.div>

                {/* Main Content Grid */}
                <motion.div
                    className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6"
                    variants={staggerContainer(0.1)}
                >
                    {/* Left Column: Photo & Identity */}
                    <motion.div
                        variants={itemSpringUp}
                        className="lg:col-span-1 bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col items-center text-center relative overflow-hidden"
                    >
                        <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-blue-50 to-transparent" />

                        <div className="relative w-32 h-32 mb-4">
                            <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-brand-blue to-brand-teal p-1">
                                <div className="w-full h-full rounded-full border-4 border-white overflow-hidden bg-gray-100">
                                    <img
                                        src={user.photo || `https://i.pravatar.cc/150?u=${user.contact}`}
                                        alt="Student photo"
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            </div>
                        </div>

                        <h2 className="text-xl font-bold text-gray-900 mb-1">{user.fullName}</h2>
                        <p className="text-sm text-gray-500 mb-4">{user.class} • {user.stream}</p>

                        <div className="w-full pt-4 border-t border-gray-100 mt-auto">
                            <p className="text-xs text-gray-400 uppercase tracking-widest font-semibold mb-2">Youthopia ID</p>
                            <p className="font-mono text-lg text-brand-dark-blue bg-gray-50 py-2 px-4 rounded-lg tracking-wider">
                                {passportId.trim().replace(/</g, '')}
                            </p>
                        </div>
                    </motion.div>

                    {/* Right Column: Details & Stats */}
                    <motion.div
                        className="lg:col-span-2 space-y-6"
                        variants={staggerContainer(0.1)}
                    >
                        {/* Personal Details Card */}
                        <motion.div
                            variants={itemSpringUp}
                            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
                        >
                            <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <span className="p-2 rounded-lg bg-blue-50 text-brand-blue"><FiUser /></span>
                                Personal Details
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-8">
                                <DataRow label="Full Name" value={user.fullName} icon={<FiUser />} />
                                <DataRow label="School / College" value={user.schoolName} icon={<FaGraduationCap />} />
                                <DataRow
                                    label="Contact No."
                                    value={user.contact}
                                    icon={<FiPhone />}
                                    action={(
                                        <button
                                            onClick={() => handleCopy(user.contact, 'contact')}
                                            className="text-xs px-3 py-1.5 rounded-lg bg-gray-50 hover:bg-gray-100 text-brand-blue font-medium transition-colors"
                                        >
                                            {copiedField === 'contact' ? 'Copied!' : 'Copy'}
                                        </button>
                                    )}
                                />
                            </div>
                        </motion.div>

                        {/* Stats Row */}
                        <motion.div
                            variants={itemSpringUp}
                            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                        >
                            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-yellow-50 flex items-center justify-center text-yellow-600 text-xl">
                                    <FiAward />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 font-medium">VISA Points</p>
                                    <p className="text-2xl font-bold text-gray-900">{user.visaPoints}</p>
                                </div>
                            </div>
                            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600 text-xl">
                                    <FiBookmark />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 font-medium">Achievements</p>
                                    <p className="text-2xl font-bold text-gray-900">{unlockedAchievements.length} <span className="text-sm text-gray-400 font-normal">/ {achievementsList.length}</span></p>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                </motion.div>

                <div className="flex-grow" />
            </motion.div>
            <Modal isOpen={isShareModalOpen} onClose={() => setIsShareModalOpen(false)}>
                <ShareableSummary user={user} />
                <div className="mt-4 p-2 bg-blue-50 rounded-md text-center">
                    <p className="text-sm text-brand-blue font-semibold">Right-click or long-press the image to save and share your journey!</p>
                </div>
            </Modal>
        </>
    );
};

export default ProfilePage;