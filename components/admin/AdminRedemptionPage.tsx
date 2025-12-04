import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { FiGift, FiSearch, FiClock } from 'react-icons/fi';

const AdminRedemptionPage: React.FC = () => {
    const { getAllRedemptions } = useAuth();
    const [searchTerm, setSearchTerm] = React.useState('');
    const redemptions = getAllRedemptions();

    const filteredRedemptions = redemptions.filter(record =>
        record.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.itemName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Redemption Management</h1>
                    <p className="text-sm text-gray-500 mt-1">Track item redemptions and point usage</p>
                </div>
                <div className="relative">
                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search redemptions..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue w-full md:w-64"
                    />
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4 font-semibold text-gray-700">Student</th>
                                <th className="px-6 py-4 font-semibold text-gray-700">Class</th>
                                <th className="px-6 py-4 font-semibold text-gray-700">Item Redeemed</th>
                                <th className="px-6 py-4 font-semibold text-gray-700">Points</th>
                                <th className="px-6 py-4 font-semibold text-gray-700">Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filteredRedemptions.map((record) => (
                                <tr key={record.id} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <p className="font-medium text-gray-900">{record.userName}</p>
                                    </td>
                                    <td className="px-6 py-4 text-gray-600">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                                            {record.userClass}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="flex items-center gap-2 font-medium text-gray-900">
                                            <FiGift className="text-brand-blue" />
                                            {record.itemName}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-medium text-red-600">
                                        -{record.points}
                                    </td>
                                    <td className="px-6 py-4 text-gray-500 text-xs">
                                        <div className="flex items-center gap-1">
                                            <FiClock />
                                            {new Date(record.timestamp).toLocaleDateString()} {new Date(record.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filteredRedemptions.length === 0 && (
                    <div className="p-8 text-center text-gray-500">
                        No redemption records found.
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminRedemptionPage;
