<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Student extends Model
{
    use HasFactory, SoftDeletes;
    protected $fillable = [
        'student_number','first_name','last_name','major_id','department_id','academic_year_id','email','birthdate'
    ];

    public function major() { return $this->belongsTo(Major::class); }
    public function department() { return $this->belongsTo(Department::class); }
    public function academicYear() { return $this->belongsTo(AcademicYear::class, 'academic_year_id'); }
}
