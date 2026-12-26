// demo seed source lists (used by store.tsx to generate the demo school)
const SUBJECTS_6 = ["English", "Hindi", "Mathematics", "Science", "Social Studies", "Computer"];
const SUBJECTS_9 = ["English", "Physics", "Chemistry", "Mathematics", "Biology", "Social Studies"];

export interface ClassSeed { id: string; name: string; section: string; subjects: string[] }

const CLASSES: ClassSeed[] = [
  { id: "c6a", name: "Class 6", section: "A", subjects: SUBJECTS_6 },
  { id: "c6b", name: "Class 6", section: "B", subjects: SUBJECTS_6 },
  { id: "c7a", name: "Class 7", section: "A", subjects: SUBJECTS_6 },
  { id: "c8a", name: "Class 8", section: "A", subjects: SUBJECTS_6 },
  { id: "c9a", name: "Class 9", section: "A", subjects: SUBJECTS_9 },
  { id: "c10a", name: "Class 10", section: "A", subjects: SUBJECTS_9 },
];

const TEACHER_NAMES = [
  ["Anita Sharma", "Mathematics", "Mathematics"],
  ["Rakesh Verma", "Science", "Physics"],
  ["Sunita Rao", "English", "English"],
  ["Vikram Nair", "Social Studies", "History"],
  ["Priya Iyer", "Computer", "Computer Science"],
  ["Deepak Joshi", "Hindi", "Hindi"],
  ["Meena Gupta", "Science", "Biology"],
  ["Arjun Mehta", "Mathematics", "Mathematics"],
  ["Kavita Reddy", "English", "Literature"],
  ["Suresh Pillai", "Physical Education", "Sports"],
];

const FIRST = ["Aarav", "Diya", "Ishaan", "Ananya", "Kabir", "Myra", "Vivaan", "Sara", "Aditya", "Pooja", "Rohan", "Nisha", "Arnav", "Tara", "Dev", "Kiara", "Yash", "Riya", "Karan", "Meera", "Nikhil", "Aisha", "Rahul", "Sneha"];
const LAST = ["Sharma", "Patel", "Reddy", "Khan", "Iyer", "Gupta", "Singh", "Nair", "Joshi", "Das"];

export { CLASSES, TEACHER_NAMES, FIRST, LAST, SUBJECTS_6, SUBJECTS_9 };
export const SUBJECT_LIST = Array.from(new Set([...SUBJECTS_6, ...SUBJECTS_9]));
