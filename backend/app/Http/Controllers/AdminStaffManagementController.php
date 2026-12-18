<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\StaffInvitation;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AdminStaffManagementController extends Controller
{
    /**
     * Get staff & administrators directory.
     */
    public function index(): JsonResponse
    {
        $staff = User::whereIn('role', [User::ROLE_ADMIN, User::ROLE_STAFF])
                     ->orderBy('role', 'asc')
                     ->orderBy('name', 'asc')
                     ->get();
        return response()->json($staff);
    }

    /**
     * Update staff role or status.
     */
    public function updateStaff(Request $request, int $id): JsonResponse
    {
        $user = User::whereIn('role', [User::ROLE_ADMIN, User::ROLE_STAFF])->findOrFail($id);

        $validated = $request->validate([
            'role' => ['sometimes', 'required', 'in:admin,staff'],
            'status' => ['sometimes', 'required', 'in:active,suspended'],
            'name' => ['sometimes', 'required', 'string', 'max:255'],
        ]);

        $user->update($validated);

        AuditLog::log(
            'Staff & Security',
            'Staff Member Updated',
            "Updated staff user {$user->email} (Role: {$user->role}, Status: {$user->status})."
        );

        return response()->json([
            'message' => "Staff user '{$user->name}' updated successfully.",
            'user' => $user,
        ]);
    }

    /**
     * Revoke all active bearer sessions for a staff member.
     */
    public function revokeSessions(int $id): JsonResponse
    {
        $user = User::findOrFail($id);
        $user->tokens()->delete();

        AuditLog::log(
            'Staff & Security',
            'Sessions Revoked',
            "Revoked all active API tokens for {$user->email}."
        );

        return response()->json([
            'message' => "All active login sessions for {$user->name} have been revoked.",
        ]);
    }

    /**
     * Reset staff password.
     */
    public function resetPassword(Request $request, int $id): JsonResponse
    {
        $user = User::findOrFail($id);
        $newPassword = $request->input('password') ?: Str::random(12);
        
        $user->password = Hash::make($newPassword);
        $user->save();

        AuditLog::log(
            'Staff & Security',
            'Password Reset',
            "Reset credentials for staff user {$user->email}."
        );

        return response()->json([
            'message' => 'Staff password updated successfully.',
            'temporary_password' => $newPassword,
        ]);
    }

    /**
     * Get pending staff onboarding invitations.
     */
    public function getInvitations(): JsonResponse
    {
        $invitations = StaffInvitation::orderBy('created_at', 'desc')->get();
        return response()->json($invitations);
    }

    /**
     * Create/Send a new staff invitation token.
     */
    public function sendInvitation(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email', 'unique:users,email'],
            'role' => ['required', 'in:admin,staff'],
        ]);

        $token = Str::random(40);
        $invitation = StaffInvitation::updateOrCreate(
            ['email' => $validated['email']],
            [
                'role' => $validated['role'],
                'token' => $token,
                'status' => 'pending',
                'expires_at' => now()->addDays(7),
            ]
        );

        AuditLog::log(
            'Staff & Security',
            'Staff Invited',
            "Generated onboarding invitation for {$invitation->email} with role {$invitation->role}."
        );

        return response()->json([
            'message' => "Invitation generated for {$invitation->email}.",
            'invitation' => $invitation,
            'invite_url' => url("/register?token={$token}&email=" . urlencode($invitation->email)),
        ], 201);
    }

    /**
     * Cancel an invitation.
     */
    public function cancelInvitation(int $id): JsonResponse
    {
        $invitation = StaffInvitation::findOrFail($id);
        $invitation->delete();

        return response()->json([
            'message' => 'Staff invitation cancelled.',
        ]);
    }
}
