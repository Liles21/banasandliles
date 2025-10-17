<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Major;
use App\Models\Department;

class ReportController extends Controller
{
    public function studentsByMajor()
    {
        $data = Major::withCount('students')->get()->map(function($m){
            return ['major'=>$m->name,'students_count'=>$m->students_count];
        });
        return response()->json($data);
    }

    public function facultyByDepartment()
    {
        $data = Department::withCount('faculties')->get()->map(function($d){
            return ['department'=>$d->name,'faculty_count'=>$d->faculties_count];
        });
        return response()->json($data);
    }
}
