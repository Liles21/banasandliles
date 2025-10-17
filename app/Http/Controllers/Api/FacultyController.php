<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Faculty;

class FacultyController extends Controller
{
    public function index()
    {
        // Temporary debug logging: record incoming Authorization header and authenticated user
        try {
            $authHeader = request()->header('Authorization');
            \Log::info('FacultyController@index called', ['auth_header' => $authHeader, 'user_id' => auth()->id()]);
        } catch (\Exception $e) {
            // ignore logging errors
        }

        $q = Faculty::with('department');
        if (request()->filled('department_id')) {
            $q->where('department_id', request()->department_id);
        }

        if (request()->filled('search')) {
            $s = request()->search;
            $q->where(function($w) use ($s){
                $w->where('first_name','like',"%$s%")
                  ->orWhere('last_name','like',"%$s%")
                  ->orWhere('email','like',"%$s%");
            });
        }

        return response()->json($q->paginate(20));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'first_name'=>'required|string',
            'last_name'=>'required|string',
            'email'=>'required|email|unique:faculties,email',
            'phone'=>'nullable|string',
            'department_id'=>'nullable|exists:departments,id'
        ]);

        $faculty = Faculty::create($data);
        return response()->json($faculty,201);
    }

    public function show(Faculty $faculty)
    {
        return response()->json($faculty->load('department'));
    }

    public function update(Request $request, Faculty $faculty)
    {
        $data = $request->validate([
            'first_name'=>'required|string',
            'last_name'=>'required|string',
            'email'=>'required|email|unique:faculties,email,'.$faculty->id,
            'phone'=>'nullable|string',
            'department_id'=>'nullable|exists:departments,id'
        ]);

        $faculty->update($data);
        return response()->json($faculty);
    }

    public function destroy(Faculty $faculty)
    {
        $faculty->delete();
        return response()->json(['message'=>'Deleted']);
    }

    // Return paginated archived (soft-deleted) faculties
    public function archived(Request $request)
    {
        return response()->json(Faculty::onlyTrashed()->with('department')->paginate(20));
    }

    // Soft-delete (archive) a faculty via model binding
    public function archive(Faculty $faculty)
    {
        $faculty->delete();
        return response()->json(['message' => 'Archived']);
    }

    // Restore a soft-deleted faculty by id
    public function restore($id)
    {
        $faculty = Faculty::onlyTrashed()->findOrFail($id);
        $faculty->restore();
        return response()->json(['message' => 'Restored']);
    }

    // Permanently delete a soft-deleted faculty
    public function forceDelete($id)
    {
        $faculty = Faculty::onlyTrashed()->findOrFail($id);
        $faculty->forceDelete();
        return response()->json(['message' => 'Permanently deleted']);
    }
}
