<?php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Major;

class MajorController extends Controller
{
    public function index()
    {
        return response()->json(Major::with('department')->orderBy('name')->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255|unique:majors,name',
            'department_id' => 'nullable|exists:departments,id',
        ]);

        $major = Major::create($data);
        return response()->json($major, 201);
    }

    public function show(Major $major)
    {
        return response()->json($major->load('department'));
    }

    public function update(Request $request, Major $major)
    {
        $data = $request->validate([
            'name' => 'required|string|max:255|unique:majors,name,' . $major->id,
            'department_id' => 'nullable|exists:departments,id',
        ]);

        $major->update($data);
        return response()->json($major);
    }

    public function destroy(Major $major)
    {
        $major->delete();
        return response()->json(['message' => 'Deleted']);
    }
}

