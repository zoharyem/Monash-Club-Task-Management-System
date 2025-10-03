import React, { useState } from 'react';
import { useJoinClub } from '../hooks/useJoinClub';

export const InviteCodeInput: React.FC = () => {
    const [inviteCode, setInviteCode] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const { loading, error, joinClubWithCode, clearError } = useJoinClub();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inviteCode.trim()) return;

        try {
            const result = await joinClubWithCode(inviteCode.trim());
            if (result) {
                setInviteCode('');
                setIsOpen(false);
                // You might want to show a success message here
                alert(`Successfully joined ${result.membership.club}!`);
            }
        } catch (err) {
            // Error is handled by the hook
        }
    };

    const handleOpen = () => {
        setIsOpen(true);
        clearError();
    };

    const handleClose = () => {
        setIsOpen(false);
        setInviteCode('');
        clearError();
    };

    if (!isOpen) {
        return (
            <button
                onClick={handleOpen}
                className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
                Join Club
            </button>
        );
    }

    return (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                <div className="mt-3">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-medium text-gray-900">Join a Club</h3>
                        <button
                            onClick={handleClose}
                            className="text-gray-400 hover:text-gray-600"
                        >
                            <span className="sr-only">Close</span>
                            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label htmlFor="invite-code" className="block text-sm font-medium text-gray-700">
                                Invite Code
                            </label>
                            <input
                                type="text"
                                id="invite-code"
                                value={inviteCode}
                                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                                placeholder="Enter invite code"
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                disabled={loading}
                            />
                        </div>

                        {error && (
                            <div className="bg-red-50 border border-red-200 rounded-md p-3">
                                <div className="text-sm text-red-700">{error}</div>
                            </div>
                        )}

                        <div className="flex justify-end space-x-3">
                            <button
                                type="button"
                                onClick={handleClose}
                                className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                disabled={loading}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading || !inviteCode.trim()}
                                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Joining...' : 'Join Club'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};
