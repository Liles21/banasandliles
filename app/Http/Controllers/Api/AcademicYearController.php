<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\AcademicYear;

class AcademicYearController extends Controller
{
    public function index()
    {
        return response()->json(AcademicYear::orderByDesc('is_active')->orderBy('name')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|unique:academic_years,name',
            'is_active' => 'boolean'
        ]);

        if ($request->boolean('is_active')) {
            AcademicYear::where('is_active', true)->update(['is_active' => false]);
        }

        $ay = AcademicYear::create($data);
        return response()->json($ay, 201);
    }

    public function show(AcademicYear $academicYear)
    {
        return response()->json($academicYear);
    }

    public function update(Request $request, AcademicYear $academicYear)
    {
        $data = $request->validate([
            'name' => 'required|string|unique:academic_years,name,' . $academicYear->id,
            'is_active' => 'boolean'
        ]);

        if ($request->boolean('is_active')) {
            AcademicYear::where('is_active', true)->update(['is_active' => false]);
        }

        $academicYear->update($data);
        return response()->json($academicYear);
    }

    public function destroy(AcademicYear $academicYear)
    {
        $academicYear->delete();
        return response()->json(['message' => 'Deleted']);
    }

    // archived list
    public function archived()
    {
        return response()->json(AcademicYear::onlyTrashed()->orderByDesc('is_active')->orderBy('name')->get());
    }

    // restore
    public function restore($id)
    {
        $ay = AcademicYear::onlyTrashed()->findOrFail($id);
        $ay->restore();
        return response()->json(['message' => 'Restored']);
    }

    // permanently delete
    public function forceDelete($id)
    {
        $ay = AcademicYear::onlyTrashed()->findOrFail($id);
        $ay->forceDelete();
        return response()->json(['message' => 'Permanently deleted']);
    }
}

