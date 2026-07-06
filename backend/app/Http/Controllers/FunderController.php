<?php

namespace App\Http\Controllers;

use App\Models\Funder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class FunderController extends Controller
{
    /**
     * 1. FUNDER LOGIN: Login kwa kutumia EMAIL na PASSWORD (PIN) kutoka React
     */
    public function login(Request $request)
    {
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string|min:4',
        ]);

        $funder = Funder::where('contact_email', $request->email)->first();

        if (!$funder) {
            return response()->json([
                'success' => false,
                'message' => 'Email au PIN uliyoweka si sahihi. Tafadhali jaribu tena.'
            ], 401);
        }

        $funder->makeVisible(['access_pin']);

        if ($funder->access_pin !== $request->password) {
            return response()->json([
                'success' => false,
                'message' => 'Email au PIN uliyoweka si sahihi. Tafadhali jaribu tena.'
            ], 401);
        }

        $token = bin2hex(random_bytes(32));

        return response()->json([
            'success' => true,
            'message' => 'Login successful! Karibu kwenye mfumo.',
            'funder'  => $funder->makeHidden(['access_pin']),
            'token'   => $token
        ], 200);
    }

    /**
     * 2. GET FUNDER PROJECTS: Inapakia miradi yote inayofadhiliwa na huyu Funder
     * FIXED: Tumeongeza 'budget' kwenye mnyororo wa with() ili kuvuta allocated_amount na spent_amount
     */
    public function getProjects($funderId)
    {
        $funder = Funder::findOrFail($funderId);

        // Leta miradi ikiwa na taarifa za zahanati(facility), maendeleo(updates), na BAJETI(budget)
        $projects = $funder->projects()
            ->with(['facility', 'updates', 'budget']) // <--- FIXED: Tumeongeza 'budget' hapa
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'projects' => $projects
        ], 200);
    }

    /**
     * 3. PUBLIC ENDPOINT: Inaleta majina ya wafadhili TU
     */
    public function publicIndex()
    {
        $funders = Funder::select('id', 'name')->orderBy('name', 'asc')->get();

        return response()->json([
            'success' => true,
            'funders' => $funders
        ], 200);
    }

    /**
     * 4. PIN VERIFICATION: Huhakiki PIN na kurudisha miradi ya mfadhili husika
     * FIXED: Tumeongeza 'projects.budget' ili dropdown ikitumika data isisome zero
     */
    public function verifyPin(Request $request)
    {
        $request->validate([
            'funder_id'  => 'required|exists:funders,id',
            'access_pin' => 'required|string',
        ]);

        $funder = Funder::findOrFail($request->funder_id)->makeVisible(['access_pin']);

        if ($funder->access_pin !== $request->access_pin) {
            return response()->json([
                'success' => false,
                'message' => 'PIN uliyoweka si sahihi. Tafadhali jaribu tena au wasiliana na Admin.'
            ], 401);
        }

        // Pakia miradi ikiwa na facility pamoja na budget zake
        $funderWithProjects = Funder::with(['projects.facility', 'projects.budget'])->findOrFail($request->funder_id);

        return response()->json([
            'success' => true,
            'message' => 'PIN imethibitishwa kikamilifu!',
            'funder'  => $funderWithProjects->makeHidden(['access_pin'])
        ], 200);
    }

    /**
     * 5. ADMIN: Leta wafadhili wote wakiwa na taarifa zote
     */
    public function index()
    {
        $funders = Funder::orderBy('created_at', 'desc')->get()->makeVisible(['access_pin']);

        return response()->json([
            'success' => true,
            'funders' => $funders
        ], 200);
    }

    /**
     * 6. ADMIN: Kuongeza Funder Mpya kwenye mfumo
     */
    public function store(Request $request)
    {
        $request->validate([
            'name'          => 'required|string|unique:funders,name|max:255',
            'access_pin'    => 'required|string|min:4|max:10',
            'contact_email' => 'required|email|unique:funders,contact_email',
            'contact_phone' => 'nullable|string',
        ]);

        $funder = Funder::create($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Mfadhili mpya ameongezwa kwa mafanikio!',
            'funder'  => $funder
        ], 201);
    }

    /**
     * 7. ADMIN: Kuhariri (Update) taarifa za Funder
     */
    public function update(Request $request, $id)
    {
        $funder = Funder::findOrFail($id);

        $request->validate([
            'name'          => 'required|string|max:255|unique:funders,name.' . $id,
            'access_pin'    => 'required|string|min:4|max:10',
            'contact_email' => 'required|email|unique:funders,contact_email.' . $id,
            'contact_phone' => 'nullable|string',
        ]);

        $funder->update($request->all());

        return response()->json([
            'success' => true,
            'message' => 'Taarifa za mfadhili zimebadilishwa kwa mafanikio!',
            'funder'  => $funder
        ], 200);
    }

    /**
     * 8. ADMIN: Kufuta Funder kwenye mfumo
     */
    public function destroy($id)
    {
        $funder = Funder::findOrFail($id);
        $funder->delete();

        return response()->json([
            'success' => true,
            'message' => 'Mfadhili amefutwa kwenye mfumo.'
        ], 200);
    }
}
