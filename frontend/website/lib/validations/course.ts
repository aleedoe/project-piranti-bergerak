export function validateCourseInput(data: {
  code: string;
  name: string;
  credits: number;
  semester: number;
  capacity: number;
}): string | null {
  if (data.code.trim().length < 2) {
    return "Course code must be at least 2 characters.";
  }
  if (data.name.trim().length < 2) {
    return "Course name must be at least 2 characters.";
  }
  if (data.credits < 1 || data.credits > 8) {
    return "Credits (SKS) must be between 1 and 8.";
  }
  if (data.semester < 1 || data.semester > 14) {
    return "Semester must be between 1 and 14.";
  }
  if (data.capacity < 1 || data.capacity > 300) {
    return "Capacity must be between 1 and 300.";
  }
  return null;
}

export function validateMaterialInput(data: {
  title: string;
  week_number: number;
}): string | null {
  if (data.title.trim().length < 2) {
    return "Material title must be at least 2 characters.";
  }
  if (data.week_number < 1 || data.week_number > 20) {
    return "Week number must be between 1 and 20.";
  }
  return null;
}
