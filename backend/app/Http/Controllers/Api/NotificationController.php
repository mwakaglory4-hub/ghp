<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    // ── GET ALL NOTIFICATIONS FOR CURRENT USER ──
    public function index(Request $request)
    {
        $query = Notification::where('user_id', $request->user()->id);

        if ($request->has('type') && $request->type !== '') {
            $query->where('type', $request->type);
        }

        if ($request->has('is_read') && $request->is_read !== '') {
            $query->where('is_read', $request->is_read);
        }

        $notifications = $query->orderBy('created_at', 'desc')->get();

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
        $notification = Notification::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        $notification->update(['is_read' => true]);

        return response()->json([
            'success' => true,
            'message' => 'Notification marked as read.',
        ], 200);
    }

    // ── MARK ALL NOTIFICATIONS AS READ ──
    public function markAllRead(Request $request)
    {
        Notification::where('user_id', $request->user()->id)
            ->where('is_read', false)
            ->update(['is_read' => true]);

        return response()->json([
            'success' => true,
            'message' => 'All notifications marked as read.',
        ], 200);
    }

    // ── DELETE SINGLE NOTIFICATION ──
    public function destroy(Request $request, $id)
    {
        $notification = Notification::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        $notification->delete();

        return response()->json([
            'success' => true,
            'message' => 'Notification deleted successfully.',
        ], 200);
    }

    // ── CLEAR ALL NOTIFICATIONS ──
    public function clearAll(Request $request)
    {
        Notification::where('user_id', $request->user()->id)->delete();

        return response()->json([
            'success' => true,
            'message' => 'All notifications cleared.',
        ], 200);
    }
}
