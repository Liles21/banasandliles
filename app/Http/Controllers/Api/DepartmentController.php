<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Department;

class DepartmentController extends Controller
{
    public function index()
    {
        return response()->json(Department::orderBy('name')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate(['name'=>'required|string|unique:departments,name','description'=>'nullable|string']);
        $dept = Department::create($data);
        return response()->json($dept,201);
    }

    public function show(Department $department)
    {
        return response()->json($department);
    }

    public function update(Request $request, Department $department)
    {
        $data = $request->validate(['name'=>'required|string|unique:departments,name,'.$department->id,'description'=>'nullable|string']);
        $department->update($data);
        return response()->json($department);
    }

    public function destroy(Department $department)
    {
        $department->delete();
        return response()->json(['message'=>'Archived']);
    }

    public function archived(Request $request)
    {
        return response()->json(Department::onlyTrashed()->orderBy('name')->get());
    }

    public function restore($id)
    {
        $dept = Department::onlyTrashed()->findOrFail($id);
        $dept->restore();
        return response()->json(['message' => 'Restored']);
    }

    public function forceDelete($id)
    {
        $dept = Department::onlyTrashed()->findOrFail($id);
        $dept->forceDelete();
        return response()->json(['message' => 'Permanently deleted']);
    }

    public function archive(Department $department)
    {
        $department->delete();
        return response()->json(['message' => 'Archived']);
    }
}
