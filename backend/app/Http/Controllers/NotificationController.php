<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use App\Models\User;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    // ── GET ALL NOTIFICATIONS FOR CURRENT USER ──
    public function index(Request $request)
    {
        $authUser = $request->user();
        $query    = Notification::query();

        // Admin sees ALL notifications from everyone
        if ($authUser->is_admin) {
            $query = Notification::with('user')
                ->orderBy('created_at', 'desc');
        } else {
            // Coordinator & Medical Officer see only their own
            $query = Notification::with('user')
                ->where('user_id', $authUser->id)
                ->orderBy('created_at', 'desc');
        }

        // Filter by type
        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }

        // Filter by read status
        if ($request->filled('is_read')) {
            $query->where('is_read', $request->is_read);
        }

        // Filter by source (admin only)
        if ($request->filled('source') && $authUser->is_admin) {
            if ($request->source === 'citizen') {
                $query->where('type', 'feedback');
            } elseif ($request->source === 'medical') {
                $query->where('type', 'facility_need');
            } elseif ($request->source === 'coordinator') {
                $query->where('type', 'project');
            }
        }

        $notifications = $query->get();

        return response()->json([
            'success'       => true,
            'notifications' => $notifications,
            'total'         => $notifications->count(),
            'unread_count'  => $notifications->where('is_read', false)->count(),
        ], 200);
    }

    // ── MARK SINGLE NOTIFICATION AS READ ──
    public function markRead(Request $request, $id)
    {
        $authUser     = $request->user();
        $notification = Notification::findOrFail($id);

        // Admin can mark any notification as read
        if (!$authUser->is_admin && $notification->user_id !== $authUser->id) {
            return response()->json(['success' => false, 'message' => 'Unauthorized.'], 403);
        }

        $notification->update(['is_read' => true]);

        return response()->json([
            'success' => true,
            'message' => 'Notification marked as read.',
        ], 200);
    }

    // ── MARK ALL NOTIFICATIONS AS READ ──
    public function markAllRead(Request $request)
    {
        $authUser = $request->user();

        if ($authUser->is_admin) {
            // Admin marks ALL notifications as read
            Notification::where('is_read', false)->update(['is_read' => true]);
        } else {
            // Others mark only their own
            Notification::where('user_id', $authUser->id)
                ->where('is_read', false)
                ->update(['is_read' => true]);
        }

        return response()->json([
            'success' => true,
            'message' => 'All notifications marked as read.',
        ], 200);
    }

    // ── DELETE SINGLE NOTIFICATION ──
    public function destroy(Request $request, $id)
    {
        $authUser     = $request->user();
        $notification = Notification::findOrFail($id);

        if (!$authUser->is_admin && $notification->user_id !== $authUser->id) {
            return response()->json(['success' => false, 'message' => 'Unauthorized.'], 403);
        }

        $notification->delete();

        return response()->json([
            'success' => true,
            'message' => 'Notification deleted.',
        ], 200);
    }

    // ── CLEAR ALL NOTIFICATIONS ──
    public function clearAll(Request $request)
    {
        $authUser = $request->user();

        if ($authUser->is_admin) {
            Notification::truncate(); // Admin clears ALL
        } else {
            Notification::where('user_id', $authUser->id)->delete();
        }

        return response()->json([
            'success' => true,
            'message' => 'All notifications cleared.',
        ], 200);
    }

    // ── GET UNREAD COUNT (for navbar badge) ──
    public function unreadCount(Request $request)
    {
        $authUser = $request->user();

        if ($authUser->is_admin) {
            $count = Notification::where('is_read', false)->count();
        } else {
            $count = Notification::where('user_id', $authUser->id)
                ->where('is_read', false)
                ->count();
        }

        return response()->json([
            'success'       => true,
            'unread_count'  => $count,
        ], 200);
    }
}
