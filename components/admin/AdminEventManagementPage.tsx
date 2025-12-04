import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { FiSearch, FiCalendar, FiMapPin, FiAward, FiTag } from 'react-icons/fi';

const AdminEventManagementPage: React.FC = () => {
    const { getMasterEvents } = useAuth();
    const [searchTerm, setSearchTerm] = React.useState('');
    const events = getMasterEvents();

    const filteredEvents = events.filter(event =>
        event.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (event.category || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Event Management</h1>
                    <p className="text-sm text-gray-500 mt-1">View and manage all system events</p>
                </div>
                <div className="relative">
                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search events..."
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
                                <th className="px-6 py-4 font-semibold text-gray-700">Event Name</th>
                                <th className="px-6 py-4 font-semibold text-gray-700">Date & Time</th>
                                <th className="px-6 py-4 font-semibold text-gray-700">Location</th>
                                <th className="px-6 py-4 font-semibold text-gray-700">Category</th>
                                <th className="px-6 py-4 font-semibold text-gray-700">Points</th>
                                <th className="px-6 py-4 font-semibold text-gray-700 text-right">Participants</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filteredEvents.map((event) => (
                                <tr key={event.id} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <p className="font-medium text-gray-900">{event.name}</p>
                                        <p className="text-xs text-gray-500 truncate max-w-xs">{event.description}</p>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col text-xs text-gray-600">
                                            <span className="flex items-center gap-1"><FiCalendar className="text-gray-400" /> {event.date}</span>
                                            <span className="pl-4">{event.time}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="flex items-center gap-1.5 text-gray-600">
                                            <FiMapPin className="text-gray-400" /> {event.location}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium 
                                            ${event.category === 'M-Power' ? 'bg-purple-50 text-purple-700' :
                                                event.category === 'Intercollegiate' ? 'bg-orange-50 text-orange-700' :
                                                    event.category === 'Engagement' ? 'bg-blue-50 text-blue-700' :
                                                        'bg-gray-100 text-gray-700'}`}>
                                            <FiTag size={10} />
                                            {event.category || 'General'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="inline-flex items-center gap-1 font-semibold text-brand-blue">
                                            <FiAward /> {event.points}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right font-mono text-gray-600">
                                        {event.participants}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filteredEvents.length === 0 && (
                    <div className="p-8 text-center text-gray-500">
                        No events found matching your search.
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminEventManagementPage;
