import React, { useState } from 'react';
import { AdminClub } from '../api/clubAdminApi';
import { InviteCodeManager } from './InviteCodeManager';
import { ClubMembersManager } from './ClubMembersManager';

interface ClubDashboardProps {
    club: AdminClub;
}

export const ClubDashboard: React.FC<ClubDashboardProps> = ({ club }) => {
    const [activeTab, setActiveTab] = useState<'invites' | 'members'>('invites');

    return (
        <div className="p-6 max-w-6xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{club.club_name}</h1>
                <p className="text-gray-600">{club.club_desc}</p>
            </div>

            {/* Tab Navigation */}
            <div className="border-b border-gray-200 mb-6">
                <nav className="-mb-px flex space-x-8">
                    <button
                        onClick={() => setActiveTab('invites')}
                        className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'invites'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        Invite Codes
                    </button>
                    <button
                        onClick={() => setActiveTab('members')}
                        className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'members'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        Members
                    </button>
                </nav>
            </div>

            {/* Tab Content */}
            {activeTab === 'invites' && <InviteCodeManager clubSlug={club.club_slug} />}
            {activeTab === 'members' && <ClubMembersManager clubSlug={club.club_slug} />}
        </div>
    );
};
