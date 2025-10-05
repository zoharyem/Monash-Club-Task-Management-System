# Club Admin Feature

This feature provides club administration functionality including invite code generation and member management.

## Features

### For Club Admins
- **Club Dashboard**: Access to manage clubs where the user is an admin
- **Invite Code Generation**: Create unique invite codes for club membership
- **Member Management**: View and manage club members, approve/reject pending members
- **Navigation Integration**: Club admin section appears in the navigation pane for admin users

### For All Users
- **Join Club**: Enter invite codes to join clubs
- **Invite Code Input**: Modal dialog accessible from the navigation pane

## Components

### Pages
- `ClubAdminPage`: Main page for club administration
- `ClubDashboard`: Individual club management interface

### Components
- `InviteCodeManager`: Generate and manage invite codes
- `ClubMembersManager`: Manage club members and their status
- `InviteCodeInput`: Modal for joining clubs with invite codes

### Hooks
- `useAdminClubs`: Fetch clubs where user is admin
- `useInviteCodes`: Manage invite codes for a specific club
- `useJoinClub`: Join a club using an invite code
- `useClubMembers`: Manage club members

### API
- `clubAdminApi.ts`: API functions for club admin operations

## Backend Integration

### Models
- `InviteCode`: Stores invite codes with expiration and usage tracking
- `Membership`: Updated with status field (active/pending)

### API Endpoints
- `GET /user/admin-clubs/`: Get clubs where user is admin
- `GET/POST /club/{slug}/invite-codes/`: Manage invite codes
- `POST /join-club/`: Join club with invite code
- `GET/PATCH /club/{slug}/members/`: Manage club members

## Usage

1. **As a Club Admin**:
   - Navigate to `/club-admin` or click on a club name in the navigation
   - Generate invite codes in the "Invite Codes" tab
   - Manage members in the "Members" tab

2. **As a Regular User**:
   - Click "Join Club" in the navigation pane
   - Enter an invite code to join a club
   - Wait for admin approval (if required)

## Security

- Only club admins can generate invite codes and manage members
- Invite codes expire after 7 days
- Each invite code can only be used once
- Proper permission checks on all admin operations
