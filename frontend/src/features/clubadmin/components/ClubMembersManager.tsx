import React, { useState } from 'react';
import { useClubMembers } from '../hooks/useClubMembers';
import { ClubMember } from '../api/clubAdminApi';

interface ClubMembersManagerProps {
    clubSlug: string;
}

export const ClubMembersManager: React.FC<ClubMembersManagerProps> = ({ clubSlug }) => {
    const { members, loading, error, updating, approveMember, rejectMember } = useClubMembers(clubSlug);
    const [filter, setFilter] = useState<'all' | 'active' | 'pending'>('all');

    const filteredMembers = (members || []).filter(member => {
        if (filter === 'all') return true;
        return member.status === filter;
    });

    const handleApprove = async (membershipId: number) => {
        try {
            await approveMember(membershipId);
        } catch (err) {
            // Error is handled by the hook
        }
    };

    const handleReject = async (membershipId: number) => {
        try {
            await rejectMember(membershipId);
        } catch (err) {
            // Error is handled by the hook
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const getStatusBadge = (status: string) => {
        if (status === 'active') {
            return (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
                    <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                    Active
                </span>
            );
        }
        return (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
                <div className="w-2 h-2 bg-yellow-400 rounded-full mr-2"></div>
                Pending
            </span>
        );
    };

    const getRoleBadges = (roles: string[]) => {
        const getRoleColor = (role: string) => {
            const roleLower = role.toLowerCase();
            if (roleLower.includes('admin')) {
                return 'bg-red-100 text-red-800 border-red-200';
            } else if (roleLower.includes('moderator')) {
                return 'bg-purple-100 text-purple-800 border-purple-200';
            } else if (roleLower.includes('member')) {
                return 'bg-blue-100 text-blue-800 border-blue-200';
            }
            return 'bg-gray-100 text-gray-800 border-gray-200';
        };

        return roles.map((role, index) => (
            <span
                key={index}
                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getRoleColor(role)}`}
            >
                {role}
            </span>
        ));
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="p-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
                <div className="mb-4 sm:mb-0">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Club Members</h2>
                    <p className="text-gray-600">Manage club members and their roles</p>
                </div>
                <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.707A1 1 0 013 7V4z" />
                        </svg>
                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value as 'all' | 'active' | 'pending')}
                            className="block px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm font-medium"
                        >
                            <option value="all">All Members</option>
                            <option value="active">Active</option>
                            <option value="pending">Pending</option>
                        </select>
                    </div>
                    <div className="text-sm text-gray-500">
                        {filteredMembers.length} {filteredMembers.length === 1 ? 'member' : 'members'}
                    </div>
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex">
                        <div className="flex-shrink-0">
                            <svg className="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <h3 className="text-sm font-medium text-red-800">Error</h3>
                            <div className="mt-2 text-sm text-red-700">{error}</div>
                        </div>
                    </div>
                </div>
            )}

            {/* Members List */}
            <div className="space-y-4">
                {filteredMembers.length === 0 ? (
                    <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                        </svg>
                        <h3 className="mt-2 text-sm font-medium text-gray-900">No members found</h3>
                        <p className="mt-1 text-sm text-gray-500">
                            {filter === 'all' ? 'This club has no members yet.' : `No ${filter} members found.`}
                        </p>
                    </div>
                ) : (
                    filteredMembers.map((member) => (
                        <div key={member.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow duration-200">
                            <div className="flex items-start justify-between">
                                <div className="flex items-start space-x-4 flex-1 min-w-0">
                                    <div className="flex-shrink-0">
                                        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                                            <span className="text-sm font-bold text-white">
                                                {member.first_name.charAt(0)}{member.last_name.charAt(0)}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center space-x-3 mb-2">
                                            <h3 className="text-lg font-semibold text-gray-900 truncate">
                                                {member.first_name} {member.last_name}
                                            </h3>
                                            {getStatusBadge(member.status)}
                                        </div>
                                        <p className="text-sm text-gray-600 truncate">@{member.username}</p>
                                        <p className="text-sm text-gray-500 truncate">{member.email}</p>

                                        <div className="mt-3 flex items-center space-x-4">
                                            <div className="flex flex-wrap gap-2">
                                                {getRoleBadges(member.roles)}
                                            </div>
                                        </div>

                                        <p className="mt-2 text-xs text-gray-500">
                                            Joined on {formatDate(member.joined)}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center space-x-2 ml-4">
                                    {member.status === 'pending' && (
                                        <>
                                            <button
                                                onClick={() => handleApprove(member.id)}
                                                disabled={updating}
                                                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                                            >
                                                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                </svg>
                                                Approve
                                            </button>
                                            <button
                                                onClick={() => handleReject(member.id)}
                                                disabled={updating}
                                                className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                                            >
                                                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                </svg>
                                                Reject
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};
