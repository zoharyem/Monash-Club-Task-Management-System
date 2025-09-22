import React, { useState } from 'react';
import { useInviteCodes } from '../hooks/useInviteCodes';
import { InviteCode } from '../api/clubAdminApi';

interface InviteCodeManagerProps {
    clubSlug: string;
}

export const InviteCodeManager: React.FC<InviteCodeManagerProps> = ({ clubSlug }) => {
    const { inviteCodes, loading, error, creating, generateInviteCode, refetch } = useInviteCodes(clubSlug);
    const [copiedCode, setCopiedCode] = useState<string | null>(null);

    const handleGenerateCode = async () => {
        try {
            await generateInviteCode();
        } catch (err) {
            // Error is handled by the hook
        }
    };

    const copyToClipboard = async (code: string) => {
        try {
            await navigator.clipboard.writeText(code);
            setCopiedCode(code);
            setTimeout(() => setCopiedCode(null), 2000);
        } catch (err) {
            console.error('Failed to copy to clipboard:', err);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getStatusBadge = (code: InviteCode) => {
        if (code.is_used) {
            return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Used</span>;
        }
        if (code.is_expired) {
            return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">Expired</span>;
        }
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">Active</span>;
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-xl font-semibold text-gray-900">Invite Codes</h2>
                    <p className="text-sm text-gray-600">Generate and manage invite codes for your club</p>
                </div>
                <button
                    onClick={handleGenerateCode}
                    disabled={creating}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {creating ? (
                        <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Generating...
                        </>
                    ) : (
                        'Generate New Code'
                    )}
                </button>
            </div>

            {/* Error Message */}
            {error && (
                <div className="bg-red-50 border border-red-200 rounded-md p-4">
                    <div className="flex">
                        <div className="ml-3">
                            <h3 className="text-sm font-medium text-red-800">Error</h3>
                            <div className="mt-2 text-sm text-red-700">{error}</div>
                        </div>
                    </div>
                </div>
            )}

            {/* Invite Codes List */}
            <div className="bg-white shadow overflow-hidden sm:rounded-md">
                <ul className="divide-y divide-gray-200">
                    {(inviteCodes || []).length === 0 ? (
                        <li className="px-6 py-4 text-center text-gray-500">
                            No invite codes generated yet. Click "Generate New Code" to create one.
                        </li>
                    ) : (
                        (inviteCodes || []).map((code) => (
                            <li key={code.id} className="px-6 py-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center space-x-3">
                                            <code className="text-lg font-mono font-semibold text-gray-900 bg-gray-100 px-3 py-1 rounded">
                                                {code.code}
                                            </code>
                                            {getStatusBadge(code)}
                                        </div>
                                        <div className="mt-2 text-sm text-gray-500">
                                            <p>Created by {code.created_by_username} on {formatDate(code.created_at)}</p>
                                            <p>Expires on {formatDate(code.expires_at)}</p>
                                            {code.is_used && code.used_by_username && (
                                                <p>Used by {code.used_by_username} on {code.used_at && formatDate(code.used_at)}</p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        {!code.is_used && !code.is_expired && (
                                            <button
                                                onClick={() => copyToClipboard(code.code)}
                                                className="inline-flex items-center px-3 py-1 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                            >
                                                {copiedCode === code.code ? 'Copied!' : 'Copy'}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </li>
                        ))
                    )}
                </ul>
            </div>
        </div>
    );
};
