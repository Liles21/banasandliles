<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Student;
use App\Models\Faculty;
use App\Models\Department;
use App\Models\Course;
use App\Models\Major;
use App\Models\AcademicYear;

class DashboardController extends Controller
{
    public function summary()
    {
        // Counts
        $counts = [
            'students' => Student::count(),
            'faculties' => Faculty::count(),
            'departments' => Department::count(),
            'courses' => Course::count(),
            'majors' => Major::count(),
            'academic_years' => AcademicYear::count(),
        ];

        // Students by major (id, name, count)
        $studentsByMajor = Major::withCount('students')->orderBy('name')->get()->map(function ($m) {
            return ['id' => $m->id, 'name' => $m->name, 'count' => $m->students_count];
        })->values();

        // Faculty by department (id, name, count)
        $facultyByDept = Department::withCount('faculties')->orderBy('name')->get()->map(function ($d) {
            return ['id' => $d->id, 'name' => $d->name, 'count' => $d->faculties_count];
        })->values();

        return response()->json(array_merge($counts, [
            'students_by_major_items' => $studentsByMajor,
            'faculty_by_department_items' => $facultyByDept,
        ]));
    }
}
