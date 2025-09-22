import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAdminClubs } from '../hooks/useAdminClubs';
import { ClubDashboard } from '../components/ClubDashboard';

export const ClubAdminPage: React.FC = () => {
    const { clubSlug } = useParams<{ clubSlug?: string }>();
    const navigate = useNavigate();
    const { adminClubs, loading, error } = useAdminClubs();
    const [selectedClub, setSelectedClub] = useState<number | null>(null);

    // If a specific club is requested via URL, find and select it
    useEffect(() => {
        if (clubSlug && adminClubs.length > 0) {
            const club = adminClubs.find(c => c.club_slug === clubSlug);
            if (club) {
                setSelectedClub(club.id);
            } else {
                // Club not found or user is not admin, redirect to general admin page
                navigate('/club-admin');
            }
        }
    }, [clubSlug, adminClubs, navigate]);

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Error</h2>
                    <p className="text-gray-600">{error}</p>
                </div>
            </div>
        );
    }

    if (adminClubs.length === 0) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">No Admin Clubs</h2>
                    <p className="text-gray-600 mb-4">You are not an admin of any clubs.</p>
                    <p className="text-sm text-gray-500">If you believe this is an error, please contact your club administrators.</p>
                </div>
            </div>
        );
    }

    // If only one club, show it directly
    if (adminClubs.length === 1) {
        return <ClubDashboard club={adminClubs[0]} />;
    }

    // If multiple clubs, show selection
    if (selectedClub === null) {
        return (
            <div className="p-6 max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Club Administration</h1>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {adminClubs.map((club) => (
                        <div
                            key={club.id}
                            onClick={() => setSelectedClub(club.id)}
                            className="bg-white rounded-lg shadow-md p-6 cursor-pointer hover:shadow-lg transition-shadow"
                        >
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">{club.club_name}</h3>
                            <p className="text-gray-600 mb-4">{club.club_desc}</p>
                            <button className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors">
                                Manage Club
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    const selectedClubData = adminClubs.find(club => club.id === selectedClub);
    if (!selectedClubData) {
        return <div>Club not found</div>;
    }

    return (
        <div>
            <div className="mb-4">
                <button
                    onClick={() => setSelectedClub(null)}
                    className="text-blue-600 hover:text-blue-800 font-medium"
                >
                    ← Back to Club Selection
                </button>
            </div>
            <ClubDashboard club={selectedClubData} />
        </div>
    );
};
