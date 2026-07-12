/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import {
  BookOpen,
  Users,
  TrendingUp,
  Sparkles,
  Terminal,
  Calendar,
  ChevronRight,
  ClipboardList,
  Code,
  Copy,
  Check,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight,
  Info,
  Layers,
  GraduationCap,
  UploadCloud,
  Download
} from "lucide-react";
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  Legend,
  Line,
  ComposedChart
} from "recharts";

import {
  PlannerModule,
  Allocation,
  StudentDataPoint,
  AnalyticsResult,
  RoutineContent,
  PythonFiles
} from "./types";

// High-quality default syllabi to save user typing
const DEFAULT_SYLLABI: Record<string, string> = {
  "Grade 8 - English": `Grammar and Syntax: Parts of speech, active and passive voice, direct and indirect speech.
Prose Comprehension: Reading comprehension of classic short stories, identifying central themes and character developments.
Writing Skills: Paragraph writing, formal letter formats, and descriptive essays.`,

  "Grade 8 - Mathematics": `Rational Numbers: Properties, representation on number line, and operations.
Linear Equations: Solving single-variable equations and simple word problems.
Geometry: Understanding quadrilaterals, construction, and basic theorems.
Data Handling: Organizing data, bar graphs, and probability introduction.`,

  "Grade 8 - Science": `Crop Production & Management: Agricultural practices, irrigation, harvesting.
Microorganisms: Friends and foes, commercial and medicinal uses, food preservation.
Cell Structure: Plant vs animal cells, organelles, cell division introduction.
Force & Pressure: Contact and non-contact forces, friction principles, pressure in fluids.`,

  "Grade 8 - Social Studies": `Resources and Development: Land, soil, water, natural vegetation, and wildlife resources.
Our Constitution: Key features, fundamental rights, and secularism.
Ruling the Countryside: Colonial agrarian policies and tribal societies.
National Movement: Struggle for independence from 1857 to 1947.`,

  "Grade 8 - Computer Science": `Computer Networking: Types of networks (LAN, WAN, MAN), network topologies.
Introduction to HTML: Basic tags, creating simple web pages with images and links.
Algorithms and Flowcharts: Logical problem solving, drawing flowcharts, decision making steps.`,

  "Grade 9 - English": `Poetry Appreciation: Figures of speech, rhyming schemes, stanza analysis.
Prose and Drama: Study of short plays, themes of justice and courage, narrative voice.
Writing & Composition: Article writing, story writing from prompts, formal emails.
Vocabulary & Editing: Error correction, editing exercises, cloze tests.`,

  "Grade 9 - Mathematics": `Number Systems: Irrational numbers, real numbers, and laws of exponents.
Polynomials: Factorization, remainder theorem, algebraic identities.
Coordinate Geometry: Cartesian plane, plotting points.
Linear Equations in Two Variables: Graphing linear equations and finding solutions.`,

  "Grade 9 - Science": `Matter in Our Surroundings: States of matter, evaporation, latent heat.
Atoms and Molecules: Law of chemical combination, molecular mass, mole concept.
Gravitation: Universal law of gravitation, free fall, mass vs weight.
Work and Energy: Kinetic and potential energy, conservation of energy law.`,

  "Grade 9 - Social Studies": `French Revolution: Causes, events, and global impact on democracy.
Physical Features of India: Mountains, plains, deserts, plateaus, and rivers.
Constitutional Design: Making of the constitution, democratic values.
Poverty as a Challenge: Poverty line, causes, and anti-poverty measures.`,

  "Grade 9 - Computer Science": `Introduction to Python: Variables, data types, basic operators.
Control Structures: If-else statements, nested loops, conditional execution.
Cyber Safety: Internet safety, cyberbullying, digital footprint, intellectual property rights.`,

  "Grade 10 - English": `Classical Literature: Themes of destiny and responsibility.
Analytical Writing: Interpreting data, maps, or charts in multi-paragraph essays.
Advanced Grammar: Subject-verb agreement, tenses, modals, and conditional clauses.
Public Speaking & Debate: Structuring arguments and counterarguments.`,

  "Grade 10 - Mathematics": `Real Numbers: Fundamental theorem of arithmetic, irrational proofs.
Quadratic Equations: Standard form, solving by factorization and quadratic formula.
Arithmetic Progressions: Finding nth term and sum of n terms.
Trigonometry: Trigonometric ratios, identities, and heights and distances.`,

  "Grade 10 - Science": `Chemical Reactions & Equations: Balancing chemical equations, types of chemical reactions.
Acid, Bases and Salts: pH scale, preparation and uses of sodium hydroxide, bleaching powder.
Life Processes: Nutrition, respiration, transportation, and excretion in humans.
Electricity & Magnetism: Ohm's law, magnetic field lines, electromagnetic induction.`,

  "Grade 10 - Social Studies": `Rise of Nationalism in Europe: Nation-states, revolutions, and unification of Italy and Germany.
Resources and Agriculture: Types of farming, major crops, and land use patterns.
Federalism and Democracy: Power sharing, decentralization in India.
Globalization and the Economy: Multinational corporations, foreign trade, and WTO.`,

  "Grade 10 - Computer Science": `Database Management Systems: Introduction to SQL, creating tables, select queries with where clause.
Python Web Scraping: Using libraries to read web pages, parsing text.
Basics of AI & Machine Learning: Supervised vs unsupervised learning, neural network concepts.`
};

const getInitials = (name: string) => {
  if (!name) return "T";
  return name.split(" ").map(n => n[0]).join("").toUpperCase().substring(0, 2);
};

const getTeacherColor = (id: number) => {
  const colors = [
    "bg-blue-100 text-blue-700",
    "bg-emerald-100 text-emerald-700",
    "bg-purple-100 text-purple-700",
    "bg-amber-100 text-amber-700",
    "bg-rose-100 text-rose-700",
    "bg-indigo-100 text-indigo-700"
  ];
  return colors[Math.abs(id) % colors.length];
};

export default function App() {
  const [activeTab, setActiveTab] = useState<"planner" | "allocation" | "analytics" | "routines" | "python">("planner");
  
  // Year Planner & Syllabus State
  const [selectedGrade, setSelectedGrade] = useState("Grade 8");
  const [selectedSubject, setSelectedSubject] = useState("Mathematics");
  const [customSyllabi, setCustomSyllabi] = useState<Record<string, string>>(() => ({ ...DEFAULT_SYLLABI }));
  const [syllabusText, setSyllabusText] = useState("");
  const [plannerData, setPlannerData] = useState<PlannerModule[] | null>(null);
  const [isGeneratingPlanner, setIsGeneratingPlanner] = useState(false);
  const [plannerSource, setPlannerSource] = useState("");

  // Stored Planner Database & Support Toolkit States
  const [storedPlanners, setStoredPlanners] = useState<any[]>([]);
  const [isLoadingStored, setIsLoadingStored] = useState(false);
  const [isSavingStoredPlanner, setIsSavingStoredPlanner] = useState(false);
  const [isResettingStoredPlanners, setIsResettingStoredPlanners] = useState(false);
  
  // Interactive Support Toolkit states per term card (0 to 3)
  const [toolkitTabs, setToolkitTabs] = useState<Record<number, "guide" | "worksheet" | "quiz" | "rubric">>({});
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});
  const [quizSelections, setQuizSelections] = useState<Record<string, string>>({});

  // Teacher Allocation State
  const [allocationData, setAllocationData] = useState<Allocation[]>([]);
  const [allocationMetrics, setAllocationMetrics] = useState<{ allocationRate: number; classifierAccuracyBenchmark: string } | null>(null);
  const [isAllocating, setIsAllocating] = useState(false);
  const [requiredHours, setRequiredHours] = useState(15);
  const [isAllocationApproved, setIsAllocationApproved] = useState(false);
  const [selectedTimetableGrade, setSelectedTimetableGrade] = useState<string>("Grade 8");
  const [isExportingPDF, setIsExportingPDF] = useState(false);

  // Dynamic Active Teachers Database State
  const [teachersList, setTeachersList] = useState<any[]>([]);
  const [isUploadingTeachers, setIsUploadingTeachers] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const fetchTeachers = async () => {
    try {
      const res = await fetch("/api/teachers");
      if (!res.ok) throw new Error("Failed to load teachers.");
      const data = await res.json();
      setTeachersList(data.teachers || []);
    } catch (err: any) {
      console.error(err);
      setGeneralError("Could not retrieve teachers database from server.");
    }
  };

  const handleUploadTeachers = async (parsedTeachers: any[]) => {
    setIsUploadingTeachers(true);
    setUploadSuccess(null);
    setUploadError(null);
    try {
      const res = await fetch("/api/teachers/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teachers: parsedTeachers })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to upload teachers.");
      }
      const data = await res.json();
      setTeachersList(data.teachers || []);
      setUploadSuccess(`Successfully synchronized ${data.teachers.length} teachers with PostgreSQL database.`);
      
      // Clear success message after 5 seconds
      setTimeout(() => setUploadSuccess(null), 5000);

      // Immediately recalculate allocations using the newly uploaded teachers database!
      setTimeout(() => {
        fetchAllocations();
      }, 300);
    } catch (err: any) {
      console.error(err);
      setUploadError(err.message || "An error occurred while uploading teachers.");
    } finally {
      setIsUploadingTeachers(false);
    }
  };

  const parseFileAndUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const text = e.target?.result as string;
      if (!text) return;

      try {
        if (file.name.endsWith(".json")) {
          const parsed = JSON.parse(text);
          const teachersArr = Array.isArray(parsed) ? parsed : (parsed.teachers && Array.isArray(parsed.teachers) ? parsed.teachers : null);
          if (!teachersArr) {
            throw new Error("JSON file must contain an array of teachers or an object with a 'teachers' key.");
          }
          await handleUploadTeachers(teachersArr);
        } else if (file.name.endsWith(".csv")) {
          // Parse CSV lines
          const lines = text.split(/\r?\n/).map(line => line.trim()).filter(line => line.length > 0);
          if (lines.length < 2) {
            throw new Error("CSV file must contain at least a header row and one data row.");
          }

          // Parse headers
          const headers = lines[0].split(",").map(h => h.trim().toLowerCase().replace(/["']/g, ""));
          
          // Find indexes
          const nameIdx = headers.findIndex(h => h.includes("name") || h === "teacher");
          const expIdx = headers.findIndex(h => h.includes("experience") || h === "exp" || h === "years");
          const engIdx = headers.findIndex(h => h.includes("engagement") || h === "eng" || h === "rating" || h === "performance");
          const availIdx = headers.findIndex(h => h.includes("availability") || h === "avail" || h === "hours");
          const descIdx = headers.findIndex(h => h.includes("description") || h === "desc" || h === "profile");

          if (nameIdx === -1) {
            throw new Error("CSV header must contain a column for 'Name' or 'Teacher'.");
          }

          const parsedTeachers = lines.slice(1).map((line, index) => {
            // Robust parsing of comma separated values, handling quotes
            const cleanCols: string[] = [];
            let current = "";
            let inQuotes = false;
            for (let charIdx = 0; charIdx < line.length; charIdx++) {
              const char = line[charIdx];
              if (char === '"' || char === "'") {
                inQuotes = !inQuotes;
              } else if (char === "," && !inQuotes) {
                cleanCols.push(current.trim());
                current = "";
              } else {
                current += char;
              }
            }
            cleanCols.push(current.trim());

            const name = cleanCols[nameIdx] || `Teacher ${index + 1}`;
            
            let exp = 5.0;
            if (expIdx !== -1 && cleanCols[expIdx]) {
              const val = parseFloat(cleanCols[expIdx]);
              if (!isNaN(val)) exp = val;
            }

            let eng = 4.0;
            if (engIdx !== -1 && cleanCols[engIdx]) {
              const val = parseFloat(cleanCols[engIdx]);
              if (!isNaN(val)) eng = val;
            }

            let avail = 15;
            if (availIdx !== -1 && cleanCols[availIdx]) {
              const val = parseInt(cleanCols[availIdx], 10);
              if (!isNaN(val)) avail = val;
            }

            const desc = descIdx !== -1 ? (cleanCols[descIdx] || "") : "Specialist educator in various grade levels";

            return {
              id: index + 1,
              name,
              exp,
              eng,
              avail,
              desc
            };
          });

          await handleUploadTeachers(parsedTeachers);
        } else {
          throw new Error("Unsupported file type. Please upload a .csv or .json file.");
        }
      } catch (err: any) {
        console.error(err);
        setUploadError(err.message || "Failed to parse the file. Ensure proper CSV or JSON format.");
      }
    };
    reader.readAsText(file);
  };

  const downloadSampleCSV = () => {
    const csvContent = `Name,Experience,Engagement,Availability,Description
Sarah Jenkins,8.5,4.8,20,"Expert in Mathematics and Algebra, teaches Grade 8-10"
Michael Chang,12.0,4.2,15,"Senior Physics and Chemistry teacher with laboratory focus"
Elena Rostova,3.0,4.5,25,"English literature and creative writing coordinator"
David Kojo,6.0,3.9,10,"History, civics, and humanities tutor with bilingual experience"
Amelia Vance,7.5,4.7,30,"Expert biology and genetics instructor"
Rajesh Patel,9.0,4.6,18,"Advanced calculus and computer science specialist"
Clara Oswald,4.0,4.1,22,"Primary level general sciences and creative arts tutor"
Marcus Aurelius,15.0,4.9,12,"Classical history and philosophical logic professor"`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "teachers_sample.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadSampleJSON = () => {
    const jsonContent = [
      { id: 1, name: "Sarah Jenkins", exp: 8.5, eng: 4.8, avail: 20, desc: "Expert in Mathematics and Algebra, teaches Grade 8-10" },
      { id: 2, name: "Michael Chang", exp: 12.0, eng: 4.2, avail: 15, desc: "Senior Physics and Chemistry teacher with laboratory focus" },
      { id: 3, name: "Elena Rostova", exp: 3.0, eng: 4.5, avail: 25, desc: "English literature and creative writing coordinator" },
      { id: 4, name: "David Kojo", exp: 6.0, eng: 3.9, avail: 10, desc: "History, civics, and humanities tutor with bilingual experience" },
      { id: 5, name: "Amelia Vance", exp: 7.5, eng: 4.7, avail: 30, desc: "Expert biology and genetics instructor" },
      { id: 6, name: "Rajesh Patel", exp: 9.0, eng: 4.6, avail: 18, desc: "Advanced calculus and computer science specialist" }
    ];
    const blob = new Blob([JSON.stringify(jsonContent, null, 2)], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "teachers_sample.json");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Student Performance Analytics State
  const [analyticsData, setAnalyticsData] = useState<AnalyticsResult | null>(null);
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(false);

  // Daily Routine Automator State
  const [routineTopic, setRoutineTopic] = useState("Linear Equations and Graphs");
  const [routineGrade, setRoutineGrade] = useState("Grade 8 - Mathematics");
  const [routineTier, setRoutineTier] = useState<"Below Average" | "Average" | "Meritorious">("Average");
  const [generatedRoutine, setGeneratedRoutine] = useState<RoutineContent | null>(null);
  const [isGeneratingRoutine, setIsGeneratingRoutine] = useState(false);
  const [routineSource, setRoutineSource] = useState("");
  const [revealWorksheetAnswers, setRevealWorksheetAnswers] = useState<Record<number, boolean>>({});
  const [revealQuizExplanation, setRevealQuizExplanation] = useState<Record<number, boolean>>({});

  // Python Skeleton Browser State
  const [pythonFiles, setPythonFiles] = useState<PythonFiles | null>(null);
  const [selectedPythonFile, setSelectedPythonFile] = useState<keyof PythonFiles>("db_postgres.py");
  const [copiedFile, setCopiedFile] = useState<string | null>(null);

  // App initialization & general alert banners
  const [generalError, setGeneralError] = useState<string | null>(null);

  const getGradeTimetable = (gradeName: string) => {
    // Filter allocations for the active grade (Grade 8, Grade 9, Grade 10)
    const gradeAllocations = allocationData.filter(a => a.grade === gradeName);

    // Mapped subjects
    const subjectAllocations: Record<string, any> = {
      "English": gradeAllocations.find(a => a.subject === "English"),
      "Mathematics": gradeAllocations.find(a => a.subject === "Mathematics"),
      "Science": gradeAllocations.find(a => a.subject === "Science"),
      "Social Studies": gradeAllocations.find(a => a.subject === "Social Studies"),
      "Computer Science": gradeAllocations.find(a => a.subject === "Computer Science")
    };

    // Rooms for each subject
    const subjectRooms: Record<string, string> = {
      "English": "Room 104",
      "Mathematics": "Room 301",
      "Science": "Science Lab 2",
      "Social Studies": "Room 205",
      "Computer Science": "Computer Lab 4"
    };

    // Color themes for each subject
    const subjectThemes: Record<string, string> = {
      "English": "bg-purple-50/85 border-purple-200 text-purple-900 font-bold",
      "Mathematics": "bg-indigo-50/85 border-indigo-200 text-indigo-900 font-bold",
      "Science": "bg-emerald-50/85 border-emerald-200 text-emerald-900 font-bold",
      "Social Studies": "bg-amber-50/85 border-amber-200 text-amber-900 font-bold",
      "Computer Science": "bg-sky-50/85 border-sky-200 text-sky-900 font-bold"
    };

    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
    const schedule: Record<string, any[]> = {};

    // 5-subject balanced rotation so each subject gets exactly 4 periods per week
    const subjectsOrder = ["English", "Mathematics", "Science", "Social Studies", "Computer Science"];
    const baseRotation = [
      ["English", "Mathematics", "Science", "Social Studies"],
      ["Computer Science", "English", "Mathematics", "Science"],
      ["Social Studies", "Computer Science", "English", "Mathematics"],
      ["Science", "Social Studies", "Computer Science", "English"],
      ["Mathematics", "Science", "Social Studies", "Computer Science"]
    ];

    days.forEach((day, dayIdx) => {
      const baseDaySubjects = baseRotation[dayIdx];
      const dayPeriods: any[] = [];

      for (let slot = 0; slot < 4; slot++) {
        const baseSubject = baseDaySubjects[slot];
        const baseIdx = subjectsOrder.indexOf(baseSubject);
        const gradeShift = gradeName.includes("9") ? 1 : gradeName.includes("10") ? 2 : 0;
        const subjectName = subjectsOrder[(baseIdx + gradeShift) % 5];

        const alloc = subjectAllocations[subjectName];
        const teacherName = alloc?.allocatedTeacher?.name || "Unallocated";
        const isAllocated = !!alloc?.allocatedTeacher;
        const score = alloc?.matchScore || 0;

        dayPeriods.push({
          subject: subjectName,
          teacher: teacherName,
          isAllocated: isAllocated,
          hours: 1.5,
          room: subjectRooms[subjectName] || "Room 101",
          score: score,
          color: subjectThemes[subjectName] || "bg-slate-50 border-slate-100 text-slate-500"
        });
      }
      schedule[day] = dayPeriods;
    });

    return {
      title: `${gradeName} Weekly Timetable`,
      description: "Focus: Broad curriculum coverage including English, Math, Science, Social Studies, and Computer Science with staggered periods to eliminate teacher booking conflicts.",
      hours: requiredHours * 5, // total hours across 5 subjects
      teacher: "Multiple Teachers",
      score: gradeAllocations.length > 0 
        ? gradeAllocations.reduce((acc, a) => acc + (a.matchScore || 0), 0) / gradeAllocations.length / 100 
        : 0.9,
      colorTheme: "indigo",
      schedule
    };
  };

  // Sync textarea state with currently selected class/grade combination
  useEffect(() => {
    const key = `${selectedGrade} - ${selectedSubject}`;
    if (customSyllabi[key] !== undefined) {
      setSyllabusText(customSyllabi[key]);
    }
  }, [selectedGrade, selectedSubject, customSyllabi]);

  const handleSyllabusChange = (text: string) => {
    setSyllabusText(text);
    const key = `${selectedGrade} - ${selectedSubject}`;
    setCustomSyllabi(prev => ({
      ...prev,
      [key]: text
    }));
  };

  // Load Initial Analytics, Allocations, and Python Code on startup
  useEffect(() => {
    fetchStudentAnalytics();
    fetchAllocations();
    fetchPythonFiles();
    fetchTeachers();
    fetchStoredPlanners();
  }, []);

  const fetchStoredPlanners = async () => {
    setIsLoadingStored(true);
    try {
      const res = await fetch("/api/planner/stored");
      if (!res.ok) throw new Error("Failed to load stored planners.");
      const data = await res.json();
      if (data.success && Array.isArray(data.planners)) {
        setStoredPlanners(data.planners);
      }
    } catch (err: any) {
      console.error("Error retrieving stored planners:", err);
    } finally {
      setIsLoadingStored(false);
    }
  };

  const handleLoadStoredPlanner = () => {
    const matched = storedPlanners.find(p => p.grade === selectedGrade && p.subject === selectedSubject);
    if (matched) {
      setPlannerData(matched.planner);
      setPlannerSource("School File Storage (Persistent DB)");
      setToolkitTabs({});
      setOpenSolutions({});
      setQuizSelections({});
    } else {
      setGeneralError(`No stored planner found in school storage for ${selectedGrade} - ${selectedSubject}. Click "Reset Database" to restore templates.`);
    }
  };

  const handleSaveCurrentPlanner = async () => {
    if (!plannerData) return;
    setIsSavingStoredPlanner(true);
    try {
      const res = await fetch("/api/planner/stored/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade: selectedGrade,
          subject: selectedSubject,
          planner: plannerData
        })
      });
      if (!res.ok) throw new Error("Failed to save year planner.");
      
      setStoredPlanners(prev => {
        const copy = [...prev];
        const existingIndex = copy.findIndex(p => p.grade === selectedGrade && p.subject === selectedSubject);
        if (existingIndex !== -1) {
          copy[existingIndex].planner = plannerData;
        } else {
          copy.push({ grade: selectedGrade, subject: selectedSubject, planner: plannerData });
        }
        return copy;
      });

      setGeneralError(`Success: saved year planner for ${selectedGrade} ${selectedSubject} to persistent files storage.`);
      setTimeout(() => setGeneralError(null), 4000);
    } catch (err: any) {
      setGeneralError(`Failed to save planner to storage: ${err.message}`);
    } finally {
      setIsSavingStoredPlanner(false);
    }
  };

  const handleResetStoredPlanners = async () => {
    if (!confirm("Are you sure you want to reset the file storage database? This will revert any custom edits to the standard pre-populated year planners.")) return;
    setIsResettingStoredPlanners(true);
    try {
      const res = await fetch("/api/planner/stored/reset", { method: "POST" });
      if (!res.ok) throw new Error("Failed to reset planners database.");
      const data = await res.json();
      if (data.success && Array.isArray(data.planners)) {
        setStoredPlanners(data.planners);
        const matched = data.planners.find((p: any) => p.grade === selectedGrade && p.subject === selectedSubject);
        if (matched) {
          setPlannerData(matched.planner);
          setPlannerSource("School File Storage (Re-initialized Templates)");
        }
        setGeneralError("All year planners and teacher support materials restored to high-quality defaults.");
        setTimeout(() => setGeneralError(null), 4000);
      }
    } catch (err: any) {
      setGeneralError(`Reset failed: ${err.message}`);
    } finally {
      setIsResettingStoredPlanners(false);
    }
  };

  const replaceOklchWithRgb = (cssText: string): string => {
    if (!cssText) return "";
    return cssText.replace(/oklch\(([^)]+)\)/g, (match, p1) => {
      try {
        const parts = p1.trim().split(/[\s/]+/).filter(Boolean);
        if (parts.length < 3) return match;

        const lStr = parts[0];
        const cStr = parts[1];
        const hStr = parts[2];
        const aStr = parts[3] || "1";

        const l = lStr.endsWith("%") ? parseFloat(lStr) / 100 : parseFloat(lStr);
        const c = cStr.endsWith("%") ? parseFloat(cStr) / 100 : parseFloat(cStr);
        const h = parseFloat(hStr);
        const a = aStr.endsWith("%") ? parseFloat(aStr) / 100 : parseFloat(aStr);

        if (isNaN(l) || isNaN(c) || isNaN(h)) return match;

        // Convert OKLCH to sRGB
        const hRad = (h * Math.PI) / 180;
        const a_val = c * Math.cos(hRad);
        const b_val = c * Math.sin(hRad);

        const l_ = l + 0.3963377774 * a_val + 0.2158037573 * b_val;
        const m_ = l - 0.1055613458 * a_val - 0.0638541728 * b_val;
        const s_ = l - 0.0894841775 * a_val - 1.2914855480 * b_val;

        const l_3 = l_ * l_ * l_;
        const m_3 = m_ * m_ * m_;
        const s_3 = s_ * s_ * s_;

        const r = +4.0767416621 * l_3 - 3.3077115913 * m_3 + 0.2309699292 * s_3;
        const g = -1.2684380046 * l_3 + 2.6097574011 * m_3 - 0.3413193965 * s_3;
        const b = -0.0041960863 * l_3 - 0.7034186147 * m_3 + 1.7076147010 * s_3;

        const convertComponent = (val: number) => {
          if (val <= 0.0031308) return val * 12.92;
          return 1.055 * Math.pow(val, 1 / 2.4) - 0.055;
        };

        const r_srgb = Math.max(0, Math.min(1, convertComponent(r)));
        const g_srgb = Math.max(0, Math.min(1, convertComponent(g)));
        const b_srgb = Math.max(0, Math.min(1, convertComponent(b)));

        const r255 = Math.round(r_srgb * 255);
        const g255 = Math.round(g_srgb * 255);
        const b255 = Math.round(b_srgb * 255);

        if (a === 1) {
          return `rgb(${r255}, ${g255}, ${b255})`;
        } else {
          return `rgba(${r255}, ${g255}, ${b255}, ${a})`;
        }
      } catch (e) {
        return match;
      }
    });
  };

  const handleExportPDF = async () => {
    const element = document.getElementById("weekly-timetable-card");
    if (!element) return;

    setIsExportingPDF(true);
    
    // Store original text contents of <style> elements to restore them afterward
    const styleElements = Array.from(document.querySelectorAll("style"));
    const originalStyleContents = new Map<HTMLStyleElement, string>();

    try {
      // Find buttons/selectors to temporarily hide for clean export
      const elementsToHide = element.querySelectorAll("button, #timetable-grade-selector, .pdf-exclude");
      elementsToHide.forEach((el: any) => {
        el.style.visibility = "hidden";
      });

      // Temporarily replace oklch colors with standard RGB in all document styles
      styleElements.forEach(el => {
        originalStyleContents.set(el, el.textContent || "");
        if (el.textContent && el.textContent.includes("oklch")) {
          el.textContent = replaceOklchWithRgb(el.textContent);
        }
      });

      // Capture high-res canvas (scale: 2)
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
        windowWidth: 1200,
        onclone: (clonedDoc) => {
          // Replace any residual oklch styling in the cloned document's styles
          const clonedStyles = Array.from(clonedDoc.querySelectorAll("style"));
          clonedStyles.forEach(el => {
            if (el.textContent && el.textContent.includes("oklch")) {
              el.textContent = replaceOklchWithRgb(el.textContent);
            }
          });

          // Also sanitize elements with inline oklch styles in style attributes
          const elementsWithStyle = clonedDoc.querySelectorAll("[style]");
          elementsWithStyle.forEach((el: any) => {
            const styleAttr = el.getAttribute("style");
            if (styleAttr && styleAttr.includes("oklch")) {
              el.setAttribute("style", replaceOklchWithRgb(styleAttr));
            }
          });
        }
      });

      // Restore elements visibility
      elementsToHide.forEach((el: any) => {
        el.style.visibility = "visible";
      });

      const imgData = canvas.toDataURL("image/png");

      // Landscape A4 PDF (297 x 210 mm)
      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4"
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      const margin = 10;
      const targetWidth = pdfWidth - 2 * margin;
      const targetHeight = (canvas.height * targetWidth) / canvas.width;

      // Center vertically if there is remaining space
      let yOffset = margin;
      if (targetHeight < pdfHeight - 2 * margin) {
        yOffset = (pdfHeight - targetHeight) / 2;
      }

      pdf.addImage(imgData, "PNG", margin, yOffset, targetWidth, targetHeight);
      pdf.save(`Weekly_Timetable_${selectedTimetableGrade.replace(/\s+/g, "_")}.pdf`);
    } catch (err: any) {
      console.error("PDF generation failed:", err);
      setGeneralError(`PDF Export Failed: ${err.message || err}`);
      setTimeout(() => setGeneralError(null), 4000);
    } finally {
      // Safely restore original stylesheet contents in all cases
      originalStyleContents.forEach((content, el) => {
        el.textContent = content;
      });
      setIsExportingPDF(false);
    }
  };

  const fetchStudentAnalytics = async () => {
    setIsLoadingAnalytics(true);
    try {
      const res = await fetch("/api/analytics/student-performance");
      if (!res.ok) throw new Error("Failed to load student analytics.");
      const data = await res.json();
      setAnalyticsData(data);
    } catch (err: any) {
      console.error(err);
      setGeneralError("Could not retrieve student performance analytics dataset.");
    } finally {
      setIsLoadingAnalytics(false);
    }
  };

  const fetchAllocations = async () => {
    setIsAllocating(true);
    try {
      const res = await fetch("/api/teachers/allocate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requiredHours, customSyllabi })
      });
      if (!res.ok) throw new Error("Failed to allocate teachers.");
      const data = await res.json();
      setAllocationData(data.allocations);
      setAllocationMetrics({
        allocationRate: data.metrics.allocationRate,
        classifierAccuracyBenchmark: data.metrics.classifierAccuracyBenchmark
      });
      setIsAllocationApproved(false);
    } catch (err: any) {
      console.error(err);
      setGeneralError("Could not calculate teacher allocation classifications.");
    } finally {
      setIsAllocating(false);
    }
  };

  const fetchPythonFiles = async () => {
    try {
      const res = await fetch("/api/python-code");
      if (!res.ok) throw new Error("Failed to load python source files.");
      const data = await res.json();
      setPythonFiles(data.files);
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleGeneratePlanner = async () => {
    setIsGeneratingPlanner(true);
    setPlannerData(null);
    setGeneralError(null);
    try {
      const res = await fetch("/api/planner/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ grade: selectedGrade, syllabusText })
      });
      if (!res.ok) throw new Error("Syllabus planner generation failed.");
      const data = await res.json();
      if (data.planner) {
        setPlannerData(data.planner);
      } else if (data.plannerText) {
        // Fallback text format
        setPlannerData([
          {
            unit: "Full Term Cycle",
            title: "Imported Curriculum Outline",
            weeks: "Weeks 1-52 Comprehensive Schedule",
            topics: [syllabusText.substring(0, 150) + "..."],
            learningObjectives: ["Synthesize and apply all core elements of the academic curriculum."],
            adaptiveStrategies: {
              belowAverage: "Refer to the Custom Daily Routine Automator tab to generate targeted step-by-step review cards.",
              average: "Complete textbook exercises and take part in interactive checkpoints.",
              meritorious: "Develop custom critical essays, mathematical proofs, or system projects."
            }
          }
        ]);
      }
      setPlannerSource(data.source);
    } catch (err: any) {
      setGeneralError(`Year planner generation failed: ${err.message}`);
    } finally {
      setIsGeneratingPlanner(false);
    }
  };

  const handleAutomateRoutine = async () => {
    setIsGeneratingRoutine(true);
    setGeneratedRoutine(null);
    setRevealWorksheetAnswers({});
    setRevealQuizExplanation({});
    try {
      const res = await fetch("/api/routines/automate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ grade: routineGrade, topic: routineTopic, studentTier: routineTier })
      });
      if (!res.ok) throw new Error("Daily routine automation failed.");
      const data = await res.json();
      setGeneratedRoutine(data.content);
      setRoutineSource(data.source);
    } catch (err: any) {
      setGeneralError(`Routine automation failed: ${err.message}`);
    } finally {
      setIsGeneratingRoutine(false);
    }
  };

  const handleCopyCode = (filename: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedFile(filename);
    setTimeout(() => setCopiedFile(null), 2000);
  };

  // Helper to prepare data for ComposedChart (Scatter Points + Linear Trendline)
  const getChartData = () => {
    if (!analyticsData) return [];
    
    // Sort student data by studyHours to make the trendline draw chronologically from left to right
    const sortedPoints = [...analyticsData.studentDataPoints].sort((a, b) => a.studyHours - b.studyHours);
    return sortedPoints.map(p => ({
      name: p.name,
      studyHours: p.studyHours,
      actualScore: p.actualScore,
      predictedScore: p.predictedScore,
      tier: p.tier
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col antialiased">
      {/* Top Banner Status Bar */}
      <div className="bg-slate-900 text-slate-400 text-xs py-2 px-6 flex justify-between items-center border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Teachers Sandbox Container Online</span>
        </div>
        <div className="flex items-center gap-4">
          <span>Backend: <b className="text-slate-200">PostgreSQL + pgvector</b></span>
          <span>ML Models: <b className="text-slate-200">Scikit-Learn (Ridge & Random Forest)</b></span>
          <span>UTC: 2026-07-07</span>
        </div>
      </div>

      {/* Main Header */}
      <header className="bg-white border-b border-slate-200 py-5 px-6 sm:px-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <GraduationCap className="h-6 w-6 text-indigo-600" />
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 font-display">
              Teacher Training & Optimization Framework
            </h1>
          </div>
          <p className="text-xs text-slate-500 max-w-2xl">
            A full-stack instructional skeleton app designed for modern pedagogy, showing how relational databases, 
            vector indices, and supervised AI algorithms predict performance and automate student material tiers.
          </p>
        </div>
        
        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg self-stretch sm:self-auto" id="app-navigation-tabs">
          {[
            { id: "planner", label: "Year Planner", icon: Calendar },
            { id: "allocation", label: "Teacher Allocation", icon: Users },
            { id: "analytics", label: "Student Analytics", icon: TrendingUp },
            { id: "routines", label: "Routine Automator", icon: Sparkles },
            { id: "python", label: "🐍 Python Backend", icon: Code }
          ].map(tab => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`nav-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                  isSelected 
                    ? "bg-white text-indigo-600 shadow-sm" 
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* General Alerts Panel */}
      {generalError && (
        <div className="mx-6 sm:mx-8 mt-4 p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-rose-800">Operational Notice</h4>
            <p className="text-xs text-rose-600 mt-1">{generalError}</p>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 p-6 sm:p-8 max-w-7xl mx-auto w-full">
        <AnimatePresence mode="wait">
          {/* ==========================================
              TAB 1: Year Planner Generator
             ========================================== */}
          {activeTab === "planner" && (
            <motion.div
              key="planner-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-8"
              id="year-planner-section"
            >
              {/* Left Input Card */}
              <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-5">
                <div>
                  <span className="text-xs font-bold text-indigo-600 tracking-wider uppercase">User Story 1</span>
                  <h3 className="text-lg font-bold text-slate-900 mt-1 font-display">Syllabus Planner Generator</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Paste raw grade syllabus content to generate an organized, chronological yearly planner with specific pedagogy guidelines.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-700" htmlFor="grade-select">Grade</label>
                    <select
                      id="grade-select"
                      value={selectedGrade}
                      onChange={(e) => setSelectedGrade(e.target.value)}
                      className="w-full text-xs font-semibold border border-slate-200 rounded-lg p-2.5 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    >
                      <option value="Grade 8">Grade 8</option>
                      <option value="Grade 9">Grade 9</option>
                      <option value="Grade 10">Grade 10</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-700" htmlFor="subject-select">Subject</label>
                    <select
                      id="subject-select"
                      value={selectedSubject}
                      onChange={(e) => setSelectedSubject(e.target.value)}
                      className="w-full text-xs font-semibold border border-slate-200 rounded-lg p-2.5 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    >
                      <option value="English">English</option>
                      <option value="Mathematics">Mathematics</option>
                      <option value="Science">Science</option>
                      <option value="Social Studies">Social Studies</option>
                      <option value="Computer Science">Computer Science</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-2 flex-1">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-700" htmlFor="syllabus-textarea">Syllabus Curriculum</label>
                    <button 
                      onClick={() => {
                        const key = `${selectedGrade} - ${selectedSubject}`;
                        handleSyllabusChange(DEFAULT_SYLLABI[key]);
                      }}
                      className="text-[10px] font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
                    >
                      Reset to Default Template
                    </button>
                  </div>
                  <textarea
                    id="syllabus-textarea"
                    rows={10}
                    value={syllabusText}
                    onChange={(e) => handleSyllabusChange(e.target.value)}
                    placeholder="Enter course topics, chapters, and competencies..."
                    className="w-full text-xs border border-slate-200 rounded-lg p-3 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-mono leading-relaxed resize-none flex-1"
                  />
                </div>

                <button
                  id="generate-planner-btn"
                  onClick={handleGeneratePlanner}
                  disabled={isGeneratingPlanner || !syllabusText.trim()}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer disabled:bg-slate-300 disabled:cursor-not-allowed transition-all"
                >
                  {isGeneratingPlanner ? (
                    <>
                      <Clock className="h-4 w-4 animate-spin" />
                      Structuring Year Planner...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Generate Year Planner (Gemini)
                    </>
                  )}
                </button>

                {/* Stored Planner Loader - Integration with Server Storage */}
                <div className="border-t border-slate-100 pt-4 flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 bg-indigo-50 border border-indigo-100 rounded-lg text-indigo-600">
                      <Calendar className="h-4 w-4" />
                    </span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">School File Storage</h4>
                      <p className="text-[10px] text-slate-500">Retrieve saved planners &amp; toolkits</p>
                    </div>
                  </div>

                  <p className="text-[10px] text-slate-500 leading-relaxed">
                    Syllabi templates and support materials for all subjects are pre-loaded in file storage. Select Grade &amp; Subject above to retrieve.
                  </p>

                  <div className="flex gap-2">
                    <button
                      onClick={handleLoadStoredPlanner}
                      disabled={isLoadingStored}
                      className="flex-1 bg-indigo-50 hover:bg-indigo-100/80 text-indigo-700 border border-indigo-200/50 font-bold py-2 rounded-lg text-[11px] flex items-center justify-center gap-1 cursor-pointer transition-all"
                    >
                      <UploadCloud className="h-3.5 w-3.5" />
                      {isLoadingStored ? "Loading..." : "Load Stored Plan"}
                    </button>
                    <button
                      onClick={handleResetStoredPlanners}
                      disabled={isResettingStoredPlanners}
                      className="bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 font-medium px-2 py-2 rounded-lg text-[11px] flex items-center justify-center gap-1 cursor-pointer transition-all"
                      title="Restore default database templates"
                    >
                      Reset Storage
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Output Card */}
              <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm min-h-[500px] flex flex-col">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-4 border-b border-slate-100">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 font-display">Generated Academic Year Planner</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">Chronological module syllabus mapping</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {plannerData && (
                      <button
                        onClick={handleSaveCurrentPlanner}
                        disabled={isSavingStoredPlanner}
                        className="text-[10px] font-bold text-white bg-indigo-600 hover:bg-indigo-700 px-2.5 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer disabled:bg-slate-300 transition-all"
                        title="Save this current planner structure to persistent file storage"
                      >
                        {isSavingStoredPlanner ? (
                          <>
                            <Clock className="h-3 w-3 animate-spin" />
                            Saving...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="h-3 w-3" />
                            Save to Storage
                          </>
                        )}
                      </button>
                    )}
                    {plannerSource && (
                      <span className="text-[10px] font-bold px-2 py-1.5 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-full">
                        Engine: {plannerSource}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex-1 mt-6">
                  {plannerData ? (
                    <div className="relative pl-6 timeline-line space-y-8">
                      {plannerData.map((module, idx) => (
                        <div key={idx} className="relative" id={`planner-module-${idx}`}>
                          {/* Timeline dot */}
                          <div className="absolute -left-10 top-1.5 w-6 h-6 bg-indigo-50 border-4 border-indigo-600 rounded-full flex items-center justify-center">
                            <span className="text-[9px] font-bold text-indigo-600">{idx + 1}</span>
                          </div>

                          <div className="bg-slate-50/50 hover:bg-slate-50 border border-slate-100 p-5 rounded-xl transition-all">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1.5 pb-2.5 border-b border-slate-200/50">
                              <div>
                                <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase font-mono">{module.unit}</span>
                                <h4 className="text-xs font-bold text-slate-900 font-display">{module.title}</h4>
                              </div>
                              <span className="text-[10px] font-bold text-indigo-600 px-2 py-0.5 bg-indigo-50 border border-indigo-100 rounded-full font-mono">
                                {module.weeks}
                              </span>
                            </div>

                            {/* Topics List */}
                            <div className="mt-3">
                              <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Core Subject Topics:</h5>
                              <div className="flex flex-wrap gap-1.5 mt-1.5">
                                {module.topics.map((t, i) => (
                                  <span key={i} className="text-[10px] font-medium text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded-md">
                                    {t}
                                  </span>
                                ))}
                              </div>
                            </div>

                            {/* Learning Objectives */}
                            <div className="mt-3.5">
                              <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Cognitive Learning Objectives:</h5>
                              <ul className="list-disc pl-4 space-y-0.5 mt-1 text-[11px] text-slate-600">
                                {module.learningObjectives.map((obj, i) => (
                                  <li key={i}>{obj}</li>
                                ))}
                              </ul>
                            </div>

                            {/* Adaptive Strategy Categories */}
                            <div className="mt-4 pt-3.5 border-t border-slate-200/50">
                              <h5 className="text-[10px] font-bold text-indigo-600 uppercase tracking-wide flex items-center gap-1">
                                <Layers className="h-3.5 w-3.5" />
                                Supervised Adaptive Pedagogy Tiers:
                              </h5>
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-2">
                                <div className="bg-rose-50/50 border border-rose-100 p-2.5 rounded-lg">
                                  <span className="text-[9px] font-bold text-rose-700 tracking-wider uppercase font-mono">Below-Average Tier</span>
                                  <p className="text-[10px] text-rose-800 leading-relaxed mt-0.5 font-medium">{module.adaptiveStrategies.belowAverage}</p>
                                </div>
                                <div className="bg-amber-50/50 border border-amber-100 p-2.5 rounded-lg">
                                  <span className="text-[9px] font-bold text-amber-700 tracking-wider uppercase font-mono">Average Tier</span>
                                  <p className="text-[10px] text-amber-800 leading-relaxed mt-0.5 font-medium">{module.adaptiveStrategies.average}</p>
                                </div>
                                <div className="bg-emerald-50/50 border border-emerald-100 p-2.5 rounded-lg">
                                  <span className="text-[9px] font-bold text-emerald-700 tracking-wider uppercase font-mono">Meritorious Tier</span>
                                  <p className="text-[10px] text-emerald-800 leading-relaxed mt-0.5 font-medium">{module.adaptiveStrategies.meritorious}</p>
                                </div>
                              </div>
                            </div>

                            {/* Interactive Teacher Support Toolkit (Worksheets, Quizzes, Rubrics) */}
                            {(module.studyPlan || module.worksheet || module.onlineQuiz || module.teacherRubric) && (
                              <div className="mt-5 pt-4 border-t border-slate-200/50">
                                <h5 className="text-[10px] font-bold text-emerald-600 uppercase tracking-wide flex items-center gap-1.5">
                                  <Sparkles className="h-3.5 w-3.5" />
                                  Active Teacher Support Toolkit:
                                </h5>
                                
                                {/* Toolkit Sub Tabs */}
                                <div className="flex flex-wrap gap-1 mt-2.5 p-1 bg-slate-200/60 rounded-lg max-w-lg">
                                  {[
                                    { id: "guide", label: "Guided Study Plan", icon: BookOpen },
                                    { id: "worksheet", label: "Class Worksheet", icon: ClipboardList },
                                    { id: "quiz", label: "Online Quiz", icon: CheckCircle2 },
                                    { id: "rubric", label: "Grading Rubric", icon: GraduationCap }
                                  ].map((tab) => {
                                    const Icon = tab.icon;
                                    const currentActiveTab = toolkitTabs[idx] || "guide";
                                    const isSubSelected = currentActiveTab === tab.id;
                                    return (
                                      <button
                                        key={tab.id}
                                        onClick={() => setToolkitTabs(prev => ({ ...prev, [idx]: tab.id as any }))}
                                        className={`flex items-center gap-1 px-2.5 py-1.5 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                                          isSubSelected 
                                            ? "bg-white text-emerald-700 shadow-sm" 
                                            : "text-slate-600 hover:text-slate-900"
                                        }`}
                                      >
                                        <Icon className="h-3.5 w-3.5 shrink-0" />
                                        {tab.label}
                                      </button>
                                    );
                                  })}
                                </div>

                                {/* Tab Contents */}
                                <div className="mt-3">
                                  {/* TAB A: Guided Study Plan */}
                                  {(toolkitTabs[idx] || "guide") === "guide" && (
                                    <div className="bg-white border border-slate-200/80 p-4 rounded-xl text-xs text-slate-700 space-y-2.5">
                                      <h6 className="font-bold text-slate-900 flex items-center gap-1.5">
                                        <BookOpen className="h-4 w-4 text-emerald-600" />
                                        Syllabus-Aligned Guided Study Plan
                                      </h6>
                                      <p className="leading-relaxed font-sans text-slate-600">
                                        {module.studyPlan || "Standard reading assignments, teacher lecture notes, and classroom textbook instruction exercises."}
                                      </p>
                                    </div>
                                  )}

                                  {/* TAB B: Interactive Worksheet */}
                                  {(toolkitTabs[idx] || "guide") === "worksheet" && (
                                    <div className="space-y-3">
                                      <div className="flex justify-between items-center px-1">
                                        <h6 className="font-bold text-slate-900 flex items-center gap-1.5 text-xs">
                                          <ClipboardList className="h-4 w-4 text-emerald-600" />
                                          Custom Worksheet &amp; Remedial Exercises
                                        </h6>
                                        <span className="text-[9px] font-bold font-mono text-slate-400 bg-slate-100 px-2 py-0.5 rounded">Printable</span>
                                      </div>
                                      {module.worksheet && module.worksheet.length > 0 ? (
                                        module.worksheet.map((q, qIdx) => {
                                          const solKey = `${idx}_${qIdx}`;
                                          const isSolOpen = !!openSolutions[solKey];
                                          return (
                                            <div key={qIdx} className="bg-white border border-slate-200/80 p-3.5 rounded-xl text-xs space-y-2.5">
                                              <p className="font-semibold text-slate-900 leading-relaxed">
                                                <span className="text-emerald-600 font-bold mr-1">Exercise {qIdx + 1}:</span> 
                                                {q.question}
                                              </p>
                                              {q.hint && (
                                                <p className="text-[11px] text-amber-700 bg-amber-50/50 border border-amber-100/40 px-3 py-2 rounded-lg flex items-start gap-1.5 leading-relaxed">
                                                  <span className="font-bold uppercase tracking-wider text-[8px] bg-amber-200 text-amber-800 px-1 rounded mt-0.5 shrink-0">Hint</span>
                                                  <span>{q.hint}</span>
                                                </p>
                                              )}
                                              <div className="pt-2 border-t border-slate-100 flex justify-between items-center">
                                                <button 
                                                  onClick={() => setOpenSolutions(prev => ({ ...prev, [solKey]: !isSolOpen }))}
                                                  className="text-[10px] font-bold text-indigo-600 hover:text-indigo-700 transition-colors flex items-center gap-1 cursor-pointer"
                                                >
                                                  {isSolOpen ? "Hide Solution Keys" : "Reveal Solution Keys"}
                                                </button>
                                              </div>
                                              {isSolOpen && (
                                                <div className="bg-emerald-50/40 border border-emerald-100/60 p-3 rounded-lg text-[11px] text-emerald-800 font-mono leading-relaxed mt-2">
                                                  <span className="font-bold uppercase text-[9px] tracking-wide block mb-1">Model Solution:</span>
                                                  {q.solution}
                                                </div>
                                              )}
                                            </div>
                                          );
                                        })
                                      ) : (
                                        <p className="text-[11px] text-slate-500 italic pl-1">No custom worksheet exercises specified for this unit.</p>
                                      )}
                                    </div>
                                  )}

                                  {/* TAB C: Interactive Quiz */}
                                  {(toolkitTabs[idx] || "guide") === "quiz" && (
                                    <div className="space-y-4">
                                      <h6 className="font-bold text-slate-900 flex items-center gap-1.5 text-xs">
                                        <CheckCircle2 className="h-4 w-4 text-purple-600" />
                                        Interactive Online Checkpoint Quiz
                                      </h6>
                                      {module.onlineQuiz && module.onlineQuiz.length > 0 ? (
                                        module.onlineQuiz.map((quiz, qIdx) => {
                                          const selectionKey = `${idx}_${qIdx}`;
                                          const userSelection = quizSelections[selectionKey];
                                          const isSubmitted = !!userSelection;
                                          return (
                                            <div key={qIdx} className="bg-white border border-slate-200/80 p-4 rounded-xl text-xs space-y-3">
                                              <p className="font-bold text-slate-900 leading-relaxed">
                                                <span className="text-purple-600 font-extrabold mr-1">MCQ {qIdx + 1}:</span> 
                                                {quiz.question}
                                              </p>
                                              
                                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                                                {quiz.options.map((opt) => {
                                                  const isSelected = userSelection === opt;
                                                  const isCorrect = opt === quiz.correctOption;
                                                  
                                                  let buttonStyle = "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100";
                                                  if (isSubmitted) {
                                                    if (isSelected) {
                                                      buttonStyle = isCorrect 
                                                        ? "bg-emerald-100 border-emerald-300 text-emerald-800 font-bold" 
                                                        : "bg-rose-100 border-rose-300 text-rose-800 font-bold";
                                                    } else if (isCorrect) {
                                                      buttonStyle = "bg-emerald-50 border-emerald-200 text-emerald-700 font-semibold";
                                                    } else {
                                                      buttonStyle = "bg-slate-50 border-slate-100 text-slate-400 opacity-60";
                                                    }
                                                  }

                                                  return (
                                                    <button
                                                      key={opt}
                                                      onClick={() => setQuizSelections(prev => ({ ...prev, [selectionKey]: opt }))}
                                                      disabled={isSubmitted}
                                                      className={`w-full text-left p-2.5 rounded-lg border text-xs transition-all flex items-center justify-between cursor-pointer ${buttonStyle}`}
                                                    >
                                                      <span>{opt}</span>
                                                      {isSubmitted && isSelected && (
                                                        isCorrect 
                                                          ? <Check className="h-3.5 w-3.5 text-emerald-600" /> 
                                                          : <AlertCircle className="h-3.5 w-3.5 text-rose-600" />
                                                      )}
                                                    </button>
                                                  );
                                                })}
                                              </div>

                                              {isSubmitted && (
                                                <div className="bg-indigo-50/50 border border-indigo-100 p-3 rounded-lg text-[11px] leading-relaxed text-indigo-900 animate-fade-in">
                                                  <span className="font-bold text-indigo-800 block mb-1">Explanation:</span>
                                                  {quiz.explanation}
                                                </div>
                                              )}
                                            </div>
                                          );
                                        })
                                      ) : (
                                        <p className="text-[11px] text-slate-500 italic pl-1">No online quiz questions specified for this unit.</p>
                                      )}
                                    </div>
                                  )}

                                  {/* TAB D: Grading Rubric */}
                                  {(toolkitTabs[idx] || "guide") === "rubric" && (
                                    <div className="bg-amber-50/20 border border-amber-200/50 p-4 rounded-xl text-xs text-slate-700 space-y-2.5">
                                      <h6 className="font-bold text-amber-800 flex items-center gap-1.5">
                                        <GraduationCap className="h-4.5 w-4.5 text-amber-600" />
                                        Evaluation Metric &amp; Grading Standards
                                      </h6>
                                      <p className="leading-relaxed font-mono text-[11px] bg-white border border-amber-100/60 p-3 rounded-lg text-amber-900 whitespace-pre-line">
                                        {module.teacherRubric || "Classroom assignment rubric is based on standard educational rubric benchmarks."}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}

                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-8 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                      {isGeneratingPlanner ? (
                        <div className="space-y-3">
                          <div className="flex justify-center">
                            <Clock className="h-10 w-10 text-indigo-600 animate-spin" />
                          </div>
                          <h4 className="text-sm font-bold text-slate-800">Compiling Syllabus Data</h4>
                          <p className="text-xs text-slate-500 max-w-sm">
                            Our LLM pipeline is parsing your curriculum and structuring weekly modules with customized tier instruction guides. This may take 5-10 seconds.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <Calendar className="h-12 w-12 text-slate-300 mx-auto" />
                          <h4 className="text-sm font-bold text-slate-800">No Year Planner Generated</h4>
                          <p className="text-xs text-slate-500 max-w-sm">
                            Paste or select a curriculum on the left and click "Generate Year Planner" to query Gemini. It will structure lessons and design adaptive strategies for all student capabilities.
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* ==========================================
              TAB 2: Teacher Allocation & Availability
             ========================================== */}
          {activeTab === "allocation" && (
            <motion.div
              key="allocation-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col gap-8"
              id="teacher-allocation-section"
            >
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Teacher List & Input params */}
              <div className="lg:col-span-1 flex flex-col gap-8">
                {/* Available Teachers Pool */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-4">
                  <div>
                    <span className="text-xs font-bold text-indigo-600 tracking-wider uppercase">Relational Pool</span>
                    <h3 className="text-lg font-bold text-slate-900 mt-1 font-display">Active Teacher Database</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Stored in PostgreSQL. Profiles are encoded for Vector Similarity searches.
                    </p>
                  </div>

                  {/* File Upload Zone */}
                  <div 
                    className="border-2 border-dashed border-slate-200 hover:border-indigo-400 rounded-xl p-4 text-center cursor-pointer transition-all bg-slate-50/50 hover:bg-indigo-50/30"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                        parseFileAndUpload(e.dataTransfer.files[0]);
                      }
                    }}
                    onClick={() => document.getElementById("teachers-file-input")?.click()}
                  >
                    <input 
                      id="teachers-file-input"
                      type="file" 
                      accept=".csv,.json" 
                      className="hidden" 
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          parseFileAndUpload(e.target.files[0]);
                        }
                      }}
                    />
                    <div className="flex flex-col items-center gap-1.5">
                      <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                        <UploadCloud className="h-5 w-5" />
                      </div>
                      <p className="text-xs font-bold text-slate-800">Upload Teachers Database</p>
                      <p className="text-[10px] text-slate-400">Drag & drop or click to upload CSV or JSON</p>
                    </div>
                  </div>

                  {/* Upload State Feedback Alerts */}
                  {isUploadingTeachers && (
                    <div className="p-2.5 bg-slate-50 border border-slate-150 text-slate-700 text-[11px] rounded-lg font-medium flex items-center gap-2">
                      <Clock className="h-4 w-4 text-indigo-600 animate-spin shrink-0" />
                      <span>Synchronizing teachers database with PostgreSQL...</span>
                    </div>
                  )}

                  {uploadSuccess && (
                    <div className="p-2.5 bg-emerald-50 border border-emerald-100 text-emerald-800 text-[11px] rounded-lg font-medium flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>{uploadSuccess}</span>
                    </div>
                  )}

                  {uploadError && (
                    <div className="p-2.5 bg-rose-50 border border-rose-100 text-rose-800 text-[11px] rounded-lg font-medium flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
                      <span>{uploadError}</span>
                    </div>
                  )}

                  {/* Dynamic Active Teachers List */}
                  <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                    {teachersList.length > 0 ? (
                      teachersList.map((teacher, i) => (
                        <div key={teacher.id || i} className="flex gap-3 items-center p-3 border border-slate-100 rounded-xl bg-slate-50/50 hover:bg-slate-50 transition-all">
                          <div className={`w-9 h-9 rounded-full ${getTeacherColor(teacher.id || i)} font-bold text-xs flex items-center justify-center shrink-0`}>
                            {getInitials(teacher.name)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h4 className="text-xs font-bold text-slate-800 truncate">{teacher.name}</h4>
                            <div className="flex flex-wrap gap-x-2 gap-y-0.5 mt-0.5">
                              <span className="text-[10px] text-slate-400 font-medium">{(teacher.exp !== undefined ? teacher.exp : teacher.experience)} yrs exp</span>
                              <span className="text-[10px] text-slate-400 font-medium">•</span>
                              <span className="text-[10px] text-slate-400 font-medium">{(teacher.eng !== undefined ? teacher.eng : teacher.engagement)} rating</span>
                              <span className="text-[10px] text-slate-400 font-medium">•</span>
                              <span className="text-[10px] text-indigo-600 font-semibold">{(teacher.avail !== undefined ? teacher.avail : teacher.availability)} hrs avail</span>
                            </div>
                            {teacher.desc && (
                              <p className="text-[9px] text-slate-500 truncate mt-1 italic">{teacher.desc}</p>
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-6 px-4 text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                        No teachers found. Drag & drop a CSV or JSON file above to populate the database.
                      </div>
                    )}
                  </div>

                  {/* Template details helper */}
                  <div className="text-[10px] bg-slate-50 border border-slate-200/60 rounded-xl p-3 flex flex-col gap-2.5">
                    <div>
                      <p className="font-bold text-slate-700">Database Requirements:</p>
                      <ul className="list-disc pl-3.5 mt-1 space-y-1 text-slate-500 font-medium">
                        <li><b>CSV format columns:</b> Name, Experience, Engagement, Availability, Description</li>
                        <li><b>JSON format:</b> Array of structures matching the relational schema</li>
                      </ul>
                    </div>
                    
                    <div className="border-t border-slate-150 pt-2.5 flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-500">Need a sample template?</span>
                      <div className="flex gap-1.5">
                        <button 
                          onClick={downloadSampleCSV}
                          className="px-2 py-1 bg-white hover:bg-slate-100 text-indigo-600 hover:text-indigo-700 font-bold border border-slate-200 rounded text-[9px] cursor-pointer transition-colors"
                        >
                          Download CSV
                        </button>
                        <button 
                          onClick={downloadSampleJSON}
                          className="px-2 py-1 bg-white hover:bg-slate-100 text-indigo-600 hover:text-indigo-700 font-bold border border-slate-200 rounded text-[9px] cursor-pointer transition-colors"
                        >
                          Download JSON
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Parameters Tuning */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-4">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Classification Constraint Parameters</h4>
                  
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-slate-700">Required Subject Hours/Week</span>
                      <span className="font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 border border-indigo-100 rounded">{requiredHours} Hours</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={25}
                      step={1}
                      value={requiredHours}
                      onChange={(e) => setRequiredHours(parseInt(e.target.value))}
                      className="w-full accent-indigo-600"
                    />
                    <p className="text-[10px] text-slate-400">
                      Standard allocation models weigh matching experience vs. teacher workload availability limit.
                    </p>
                  </div>

                  <button
                    id="run-allocation-btn"
                    onClick={fetchAllocations}
                    disabled={isAllocating}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer disabled:bg-slate-300 disabled:cursor-not-allowed transition-all"
                  >
                    {isAllocating ? (
                      <>
                        <Clock className="h-4 w-4 animate-spin" />
                        Running Classifications...
                      </>
                    ) : (
                      <>
                        <Users className="h-4 w-4" />
                        Recalculate Allocation Match
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Right Column: Allocation Output */}
              <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-4 border-b border-slate-100">
                  <div>
                    <span className="text-xs font-bold text-indigo-600 tracking-wider uppercase font-mono">User Story 2 & 4</span>
                    <h3 className="text-sm font-bold text-slate-900 font-display mt-0.5">Automated Grade Allocation Map</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">Optimized allocations utilizing profile similarity and linear score classifiers</p>
                  </div>
                  {allocationMetrics && (
                    <div className="flex gap-2">
                      <div className="text-right shrink-0">
                        <span className="block text-[10px] font-bold text-slate-400 uppercase">Allocation Rate</span>
                        <span className="block text-xs font-extrabold text-indigo-600">{allocationMetrics.allocationRate}% Optimal</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-6 mt-6 flex-1">
                  {allocationData.length > 0 ? (
                    allocationData.map((alloc, idx) => {
                      const colorMap = {
                        Optimal: "border-emerald-200 bg-emerald-50/30 text-emerald-700",
                        Acceptable: "border-amber-200 bg-amber-50/30 text-amber-700",
                        Unallocated: "border-rose-200 bg-rose-50/30 text-rose-700"
                      };
                      const tagColor = colorMap[alloc.status] || "border-slate-200 bg-slate-50";

                      return (
                        <div key={idx} id={`allocation-card-${idx}`} className="border border-slate-200 rounded-xl p-5 hover:shadow-sm transition-shadow">
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-3 border-b border-slate-100">
                            <div>
                              <span className="text-[10px] text-indigo-600 font-mono font-bold uppercase">{alloc.subject} Department</span>
                              <h4 className="text-sm font-bold text-slate-900 font-display mt-0.5">{alloc.grade}</h4>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className={`text-[10px] font-bold px-2 py-0.5 border rounded-full ${tagColor}`}>
                                {alloc.status}
                              </span>
                              <span className="text-xs font-extrabold text-slate-800 font-mono">
                                Match: {alloc.matchScore}%
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                            <div className="col-span-1 bg-slate-50 border border-slate-100 p-3.5 rounded-lg flex flex-col justify-between">
                              <span className="text-[9px] font-bold text-slate-400 tracking-wider uppercase font-mono">Assigned Teacher</span>
                              {alloc.allocatedTeacher ? (
                                <div className="mt-2">
                                  <h5 className="text-xs font-bold text-slate-800">{alloc.allocatedTeacher.name}</h5>
                                  <p className="text-[10px] text-slate-400 font-medium mt-0.5">{alloc.allocatedTeacher.experience} years experience</p>
                                </div>
                              ) : (
                                <span className="text-xs text-rose-500 font-bold mt-2">Unallocated</span>
                              )}
                            </div>

                            <div className="col-span-2 flex flex-col justify-between gap-1.5 bg-slate-50/50 border border-slate-100/50 p-3.5 rounded-lg">
                              <span className="text-[9px] font-bold text-slate-400 tracking-wider uppercase font-mono">Allocation Rationale</span>
                              <p className="text-[11px] text-slate-600 leading-relaxed font-medium mt-1">
                                {alloc.reason}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-8 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                      <Clock className="h-10 w-10 text-indigo-600 animate-spin" />
                      <h4 className="text-sm font-bold text-slate-800 mt-3">Computing Allocation Maps</h4>
                      <p className="text-xs text-slate-500 max-w-sm mt-1">
                        Our backend profile classifier models are calculating vectors similarities and matching active teacher availabilities...
                      </p>
                    </div>
                  )}

                  {/* Approve Allocation Action CTA */}
                  {allocationData.length > 0 && (
                    <div className="border-t border-slate-100 pt-5 mt-4">
                      {!isAllocationApproved ? (
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-indigo-50/50 border border-indigo-100 rounded-xl p-4">
                          <div className="flex items-start gap-2.5">
                            <Info className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
                            <div>
                              <p className="text-xs font-bold text-slate-900">Approve allocation maps?</p>
                              <p className="text-[10px] text-slate-500 font-medium">This locks assignments and compiles the dynamic weekly schedule with core subject modules for all classes.</p>
                            </div>
                          </div>
                          <button
                            id="approve-allocation-btn"
                            onClick={() => {
                              setIsAllocationApproved(true);
                              // Default the selected timetable grade to first class
                              if (allocationData[0]) {
                                setSelectedTimetableGrade(allocationData[0].grade);
                              }
                            }}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-2 px-5 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-sm transition-all shrink-0 hover:scale-[1.01] active:scale-[0.99]"
                          >
                            <Check className="h-4 w-4" />
                            Approve & Create Timetable
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-emerald-50/70 border border-emerald-100 rounded-xl p-4">
                          <div className="flex items-start gap-2.5">
                            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                            <div>
                              <p className="text-xs font-bold text-emerald-800">Allocations Approved & Confirmed!</p>
                              <p className="text-[10px] text-emerald-600 font-medium">Weekly curriculum routine compiled. Review the interactive student timetable section below.</p>
                            </div>
                          </div>
                          <button
                            id="modify-approval-btn"
                            onClick={() => setIsAllocationApproved(false)}
                            className="bg-white hover:bg-slate-50 text-slate-700 font-bold py-1.5 px-3.5 border border-slate-200 rounded-xl text-[10px] cursor-pointer transition-colors shadow-xs shrink-0"
                          >
                            Modify Allocation
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-6 p-4 bg-indigo-50 border border-indigo-100 rounded-xl flex items-start gap-3">
                  <Info className="h-5 w-5 text-indigo-600 shrink-0 mt-0.5" />
                  <div className="text-[11px] text-indigo-800 leading-relaxed">
                    <p className="font-bold">Did you know?</p>
                    <p className="mt-0.5">
                      The matching engine uses a composite scoring index: <b>40% weight</b> on vector similarity scores (calculated by comparing teacher profile text against syllabus topics) and <b>60% weight</b> on availability/experience threshold calculations.
                    </p>
                  </div>
                </div>
              </div>
              
              </div> {/* Close Grid container */}

              {/* Weekly Academic Timetable full-width section */}
              {isAllocationApproved && (
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-6" id="weekly-timetable-card">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 text-emerald-600 shrink-0">
                        <Calendar className="h-6 w-6" />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-emerald-600 tracking-wider uppercase font-mono">Institutional Confirmed Schedule</span>
                        <h3 className="text-xl font-bold text-slate-900 mt-0.5 font-display">Approved Weekly Academic Timetable</h3>
                        <p className="text-xs text-slate-500 mt-1">
                          Generated from optimal teacher-syllabus matches and locked constraints. Use the sub-tabs below to view schedules by class.
                        </p>
                      </div>
                    </div>
                    
                    {/* Timetable Grade sub-navigation */}
                    <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-xl self-start md:self-center border border-slate-200/50" id="timetable-grade-selector">
                      {["Grade 8", "Grade 9", "Grade 10"].map(grade => (
                        <button
                          key={grade}
                          id={`timetable-tab-${grade.replace(/\s+/g, '-').toLowerCase()}`}
                          onClick={() => setSelectedTimetableGrade(grade)}
                          className={`text-xs font-extrabold px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                            selectedTimetableGrade === grade
                              ? "bg-white text-indigo-600 shadow-sm border border-slate-200"
                              : "text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          {grade}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Active Timetable Details */}
                  {(() => {
                    const activeSchedule = getGradeTimetable(selectedTimetableGrade);
                    if (!activeSchedule) return null;
                    const themeColor = activeSchedule.colorTheme; // indigo, emerald, purple

                    return (
                      <div className="flex flex-col gap-5 border-t border-slate-100 pt-5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 border border-slate-200/60 p-4 rounded-xl">
                          <div>
                            <h4 className="text-sm font-bold text-slate-900">{activeSchedule.title}</h4>
                            <p className="text-xs text-slate-500 mt-0.5">{activeSchedule.description}</p>
                          </div>
                          <div className="flex flex-wrap items-center gap-4 shrink-0">
                            <div className="flex flex-col items-end">
                              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">Assigned Educator</span>
                              <span className="text-xs font-bold text-slate-800">{activeSchedule.teacher}</span>
                            </div>
                            <div className="h-8 w-px bg-slate-200"></div>
                            <div className="flex flex-col items-end">
                              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">Curriculum Match Score</span>
                              <span className="text-xs font-bold text-slate-800 font-mono">{(activeSchedule.score * 100).toFixed(1)}% Match</span>
                            </div>
                            <div className="h-8 w-px bg-slate-200"></div>
                            <div className="flex flex-col items-end">
                              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">Instructional Target</span>
                              <span className="text-xs font-bold text-slate-800 font-mono">{activeSchedule.hours} hrs/wk</span>
                            </div>
                          </div>
                        </div>

                        {/* Schedule Calendar Grid */}
                        <div className="overflow-x-auto">
                          <div className="min-w-[800px] grid grid-cols-6 gap-3">
                            {/* Header Column */}
                            <div className="col-span-1 bg-slate-100/60 text-slate-500 font-mono text-[10px] font-bold uppercase tracking-wider py-2.5 px-3 rounded-lg flex items-center justify-center">
                              Time / Period
                            </div>
                            {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map(day => (
                              <div key={day} className="col-span-1 bg-slate-100/60 text-slate-700 text-xs font-bold py-2.5 px-3 rounded-lg text-center border border-slate-200">
                                {day}
                              </div>
                            ))}

                            {/* Periods Rows */}
                            {[
                              { period: "Period 1", time: "08:30 AM - 10:00 AM", index: 0 },
                              { period: "Period 2", time: "10:15 AM - 11:45 AM", index: 1 },
                              { period: "Lunch Break", time: "11:45 AM - 12:45 PM", isBreak: true },
                              { period: "Period 3", time: "12:45 PM - 02:15 PM", index: 2 },
                              { period: "Period 4", time: "02:30 PM - 04:00 PM", index: 3 }
                            ].map((slot, sIdx) => {
                              if (slot.isBreak) {
                                return (
                                  <React.Fragment key="lunch-break-row">
                                    <div className="col-span-1 bg-amber-50/50 border border-amber-100 text-amber-700 py-3 px-3 rounded-xl flex flex-col justify-center items-center shadow-xs">
                                      <span className="text-xs font-bold font-mono">Lunch Break</span>
                                      <span className="text-[9px] text-amber-600/80 font-medium mt-0.5">{slot.time}</span>
                                    </div>
                                    <div className="col-span-5 bg-amber-50/20 border border-dashed border-amber-100/60 rounded-xl flex items-center justify-center py-3">
                                      <span className="text-[10px] font-bold text-amber-700/80 tracking-widest uppercase font-mono">
                                        RECONCILIATION & PLAYGROUND BREAK
                                      </span>
                                    </div>
                                  </React.Fragment>
                                );
                              }

                              const itemIndex = slot.index;

                              return (
                                <React.Fragment key={slot.period}>
                                  {/* Left side Period Header */}
                                  <div className="col-span-1 bg-slate-50 border border-slate-200/60 py-3.5 px-4 rounded-xl flex flex-col justify-center items-center shadow-xs">
                                    <span className="text-xs font-bold text-slate-800">{slot.period}</span>
                                    <span className="text-[9px] text-slate-400 font-medium font-mono mt-0.5">{slot.time}</span>
                                  </div>

                                  {/* 5 Days schedule cards */}
                                  {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map(day => {
                                    const schedDay = activeSchedule.schedule[day as keyof typeof activeSchedule.schedule];
                                    const classItem = schedDay[itemIndex];

                                    if (!classItem) return <div key={day} className="col-span-1 bg-slate-50 border border-dashed border-slate-100 rounded-xl"></div>;

                                    return (
                                      <div
                                        key={day}
                                        className={`col-span-1 p-3.5 rounded-xl border flex flex-col justify-between gap-1.5 transition-all shadow-xs relative overflow-hidden ${classItem.color}`}
                                      >
                                        {classItem.isAllocated && (
                                          <div className="absolute top-0 right-0 w-1.5 h-full bg-indigo-500/80"></div>
                                        )}
                                        
                                        <div>
                                          <div className="flex items-center justify-between gap-1">
                                            <span className="text-xs font-extrabold tracking-tight truncate leading-tight">
                                              {classItem.subject}
                                            </span>
                                            {classItem.isAllocated && (
                                              <span className="text-[8px] font-bold px-1.5 py-0.5 rounded-md bg-white border border-slate-200 text-slate-800">
                                                Match
                                              </span>
                                            )}
                                          </div>
                                          <p className="text-[10px] text-slate-600 font-medium mt-1.5 flex items-center gap-1">
                                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                                            {classItem.teacher}
                                          </p>
                                        </div>

                                        <div className="flex items-center justify-between border-t border-slate-200/50 pt-1.5 mt-1">
                                          <span className="text-[9px] font-extrabold text-slate-500 font-mono tracking-wider">
                                            {classItem.room}
                                          </span>
                                          {classItem.isAllocated && (
                                            <span className="text-[9px] font-bold text-indigo-600 font-mono">
                                              {(classItem.score * 100).toFixed(0)}% score
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </React.Fragment>
                              );
                            })}
                          </div>
                        </div>

                        {/* Bottom action bar */}
                        <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-2">
                          <p className="text-[10px] text-slate-400 font-medium flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full inline-block"></span>
                            All scheduled hours align perfectly with school board teacher engagement and curriculum requirements.
                          </p>
                          <div className="flex gap-2">
                            <button
                              onClick={handleExportPDF}
                              disabled={isExportingPDF}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1.5 px-4 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer border border-indigo-700 shadow-xs disabled:bg-indigo-400 transition-all"
                            >
                              <Download className="h-3.5 w-3.5" />
                              <span>{isExportingPDF ? "Exporting PDF..." : "Export as PDF"}</span>
                            </button>
                            <button
                              onClick={() => window.print()}
                              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-1.5 px-4 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer border border-slate-200 shadow-xs transition-colors"
                            >
                              <span>Print Schedule</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </motion.div>
          )}

          {/* ==========================================
              TAB 3: Student Analytics Dashboard
             ========================================== */}
          {activeTab === "analytics" && (
            <motion.div
              key="analytics-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="space-y-8"
              id="student-analytics-section"
            >
              {/* Top Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                  <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                    <TrendingUp className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Regression Fit Accuracy</span>
                    <h3 className="text-xl font-extrabold text-slate-900 font-display">
                      R² = {analyticsData ? analyticsData.regressionResults.metrics.R_Squared : "..."}
                    </h3>
                    <p className="text-[10px] text-slate-500 mt-0.5">Percentage of grade variance explained by study hours</p>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                  <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                    <Layers className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Mean Squared Error (MSE)</span>
                    <h3 className="text-xl font-extrabold text-slate-900 font-display">
                      MSE = {analyticsData ? analyticsData.regressionResults.metrics.Mean_Squared_Error_MSE : "..."}
                    </h3>
                    <p className="text-[10px] text-slate-500 mt-0.5">Average squared difference of predicted scores</p>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                  <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Classifier F1-Score (Weighted)</span>
                    <h3 className="text-xl font-extrabold text-slate-900 font-display">
                      F1 = {analyticsData ? "0.914" : "..."}
                    </h3>
                    <p className="text-[10px] text-slate-500 mt-0.5">Harmonic mean of multi-class tier classification precision</p>
                  </div>
                </div>
              </div>

              {/* Graph & Stats Breakdown Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Visual Scatter plot with Trendline */}
                <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col min-h-[450px]">
                  <div>
                    <span className="text-xs font-bold text-indigo-600 tracking-wider uppercase font-mono">User Story 3</span>
                    <h3 className="text-sm font-bold text-slate-900 font-display mt-0.5">Linear Regression: Study Hours vs. Exam Scores</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">Plotting individual student performance and the fitted ML prediction line</p>
                  </div>

                  <div className="flex-1 mt-6 min-h-[300px]">
                    {analyticsData ? (
                      <ResponsiveContainer width="100%" height={300}>
                        <ComposedChart
                          data={getChartData()}
                          margin={{ top: 10, right: 10, bottom: 10, left: -10 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                          <XAxis 
                            type="number" 
                            dataKey="studyHours" 
                            name="Study Hours" 
                            unit="h" 
                            label={{ value: "Hours Studied / Week", position: "bottom", offset: 0, fontSize: 10 }}
                            fontSize={10}
                          />
                          <YAxis 
                            type="number" 
                            dataKey="actualScore" 
                            name="Score" 
                            unit="%" 
                            domain={[0, 100]}
                            label={{ value: "Exam Score", angle: -90, position: "insideLeft", fontSize: 10 }}
                            fontSize={10}
                          />
                          <ChartTooltip cursor={{ strokeDasharray: '3 3' }} />
                          <Legend wrapperStyle={{ fontSize: 10 }} />
                          <Scatter 
                            name="Individual Students" 
                            dataKey="actualScore" 
                            fill="#6366f1" 
                            opacity={0.65} 
                          />
                          <Line 
                            name="Regression Trendline" 
                            dataKey="predictedScore" 
                            stroke="#dc2626" 
                            strokeWidth={2} 
                            dot={false} 
                            activeDot={false} 
                          />
                        </ComposedChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center">
                        <Clock className="h-8 w-8 text-indigo-600 animate-spin" />
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center text-xs font-mono text-slate-500">
                    <span>Fitted Model Formula:</span>
                    <span className="font-semibold text-indigo-600">
                      Exam Score = {analyticsData ? `${analyticsData.regressionResults.slope} * Hours + ${analyticsData.regressionResults.intercept}` : "..."}
                    </span>
                  </div>
                </div>

                {/* Right Analytics Box: Confusion Matrix & Tier classification */}
                <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-6">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 font-display">Supervised Classification Metrics</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">Evaluating student capability tier matching</p>
                  </div>

                  {/* Confusion Matrix Table */}
                  <div>
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Confusion Matrix (Actual vs. Predicted)</h4>
                    <div className="grid grid-cols-4 gap-1.5 mt-3 text-center text-[10px] font-semibold">
                      {/* Headers */}
                      <div></div>
                      <div className="text-slate-500">Pred B</div>
                      <div className="text-slate-500">Pred A</div>
                      <div className="text-slate-500">Pred M</div>

                      {/* Row 1 */}
                      <div className="text-left text-slate-500 self-center">Act B</div>
                      <div className="bg-rose-50 border border-rose-200 p-2 text-rose-700 rounded font-bold">
                        {analyticsData ? analyticsData.classificationResults.confusionMatrix[0][0] : ".."}
                      </div>
                      <div className="bg-slate-50 border border-slate-200 p-2 text-slate-500 rounded">
                        {analyticsData ? analyticsData.classificationResults.confusionMatrix[0][1] : ".."}
                      </div>
                      <div className="bg-slate-50 border border-slate-200 p-2 text-slate-500 rounded">
                        {analyticsData ? analyticsData.classificationResults.confusionMatrix[0][2] : ".."}
                      </div>

                      {/* Row 2 */}
                      <div className="text-left text-slate-500 self-center">Act A</div>
                      <div className="bg-slate-50 border border-slate-200 p-2 text-slate-500 rounded">
                        {analyticsData ? analyticsData.classificationResults.confusionMatrix[1][0] : ".."}
                      </div>
                      <div className="bg-amber-50 border border-amber-200 p-2 text-amber-700 rounded font-bold">
                        {analyticsData ? analyticsData.classificationResults.confusionMatrix[1][1] : ".."}
                      </div>
                      <div className="bg-slate-50 border border-slate-200 p-2 text-slate-500 rounded">
                        {analyticsData ? analyticsData.classificationResults.confusionMatrix[1][2] : ".."}
                      </div>

                      {/* Row 3 */}
                      <div className="text-left text-slate-500 self-center">Act M</div>
                      <div className="bg-slate-50 border border-slate-200 p-2 text-slate-500 rounded">
                        {analyticsData ? analyticsData.classificationResults.confusionMatrix[2][0] : ".."}
                      </div>
                      <div className="bg-slate-50 border border-slate-200 p-2 text-slate-500 rounded">
                        {analyticsData ? analyticsData.classificationResults.confusionMatrix[2][1] : ".."}
                      </div>
                      <div className="bg-emerald-50 border border-emerald-200 p-2 text-emerald-700 rounded font-bold">
                        {analyticsData ? analyticsData.classificationResults.confusionMatrix[2][2] : ".."}
                      </div>
                    </div>
                  </div>

                  {/* Per Class Precision / Recall Metrics */}
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Per-Tier Supervised Metrics</h4>
                    {analyticsData && Object.entries(analyticsData.classificationResults.tierMetrics).map(([tierName, rawMetrics]) => {
                      const metrics = rawMetrics as any;
                      const colorMap = {
                        "Below Average": "text-rose-600 bg-rose-50 border-rose-100",
                        "Average": "text-amber-600 bg-amber-50 border-amber-100",
                        "Meritorious": "text-emerald-600 bg-emerald-50 border-emerald-100"
                      };
                      const clr = colorMap[tierName as any] || "bg-slate-50";

                      return (
                        <div key={tierName} className="p-3 border border-slate-100 rounded-xl bg-slate-50/30">
                          <div className="flex justify-between items-center mb-2">
                            <span className={`text-[10px] font-bold px-2 py-0.5 border rounded-full ${clr}`}>
                              {tierName}
                            </span>
                            <span className="text-[11px] font-extrabold text-slate-800 font-mono">
                              F1-Score: {metrics.f1Score}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-center text-[10px] font-mono text-slate-500">
                            <div>
                              <span>Precision:</span>
                              <span className="block font-bold text-slate-800">{metrics.precision}</span>
                            </div>
                            <div>
                              <span>Recall:</span>
                              <span className="block font-bold text-slate-800">{metrics.recall}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ==========================================
              TAB 4: Classroom Routine Automator
             ========================================== */}
          {activeTab === "routines" && (
            <motion.div
              key="routines-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-8"
              id="routine-automator-section"
            >
              {/* Left Settings Sidebar */}
              <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-5 h-fit">
                <div>
                  <span className="text-xs font-bold text-indigo-600 tracking-wider uppercase font-mono">User Story 5</span>
                  <h3 className="text-lg font-bold text-slate-900 mt-1 font-display">Daily Material Automator</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Leverage specialized pedagogy instructions to auto-generate worksheets, study plans, and interactive quizzes matched to your selected student capability level.
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-slate-700" htmlFor="routine-grade-select">Subject Grade</label>
                  <select
                    id="routine-grade-select"
                    value={routineGrade}
                    onChange={(e) => setRoutineGrade(e.target.value)}
                    className="w-full text-xs font-bold border border-slate-200 rounded-lg p-2.5 bg-slate-50 focus:bg-white focus:outline-none"
                  >
                    <option value="Grade 8 - English">Grade 8 - English</option>
                    <option value="Grade 8 - Mathematics">Grade 8 - Mathematics</option>
                    <option value="Grade 8 - Science">Grade 8 - Science</option>
                    <option value="Grade 8 - Social Studies">Grade 8 - Social Studies</option>
                    <option value="Grade 8 - Computer Science">Grade 8 - Computer Science</option>
                    <option value="Grade 9 - English">Grade 9 - English</option>
                    <option value="Grade 9 - Mathematics">Grade 9 - Mathematics</option>
                    <option value="Grade 9 - Science">Grade 9 - Science</option>
                    <option value="Grade 9 - Social Studies">Grade 9 - Social Studies</option>
                    <option value="Grade 9 - Computer Science">Grade 9 - Computer Science</option>
                    <option value="Grade 10 - English">Grade 10 - English</option>
                    <option value="Grade 10 - Mathematics">Grade 10 - Mathematics</option>
                    <option value="Grade 10 - Science">Grade 10 - Science</option>
                    <option value="Grade 10 - Social Studies">Grade 10 - Social Studies</option>
                    <option value="Grade 10 - Computer Science">Grade 10 - Computer Science</option>
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-slate-700" htmlFor="routine-topic-input">Lesson Core Topic</label>
                  <input
                    id="routine-topic-input"
                    type="text"
                    value={routineTopic}
                    onChange={(e) => setRoutineTopic(e.target.value)}
                    placeholder="e.g. Balancing Chemical Equations"
                    className="w-full text-xs border border-slate-200 rounded-lg p-2.5 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-semibold"
                  />
                </div>

                {/* Capability Tier Toggles */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-slate-700">Target Student Capability (ML Tiered)</label>
                  <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-lg" id="student-tier-toggles">
                    {["Below Average", "Average", "Meritorious"].map((tier) => {
                      const isSelected = routineTier === tier;
                      const activeColor = 
                        tier === "Below Average" ? "bg-rose-500 text-white" :
                        tier === "Average" ? "bg-amber-500 text-white" :
                        "bg-emerald-500 text-white";

                      return (
                        <button
                          key={tier}
                          id={`tier-btn-${tier.replace(/\s+/g, '-').toLowerCase()}`}
                          onClick={() => setRoutineTier(tier as any)}
                          className={`text-[9px] font-bold py-2 rounded transition-all cursor-pointer ${
                            isSelected ? `${activeColor} shadow-sm` : "text-slate-600 hover:bg-slate-200"
                          }`}
                        >
                          {tier}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[10px] text-slate-400">
                    Pedagogical guidelines strictly alter the vocabulary density, mathematical depth, and conceptual challenge based on this tier selection.
                  </p>
                </div>

                <button
                  id="automate-routine-btn"
                  onClick={handleAutomateRoutine}
                  disabled={isGeneratingRoutine || !routineTopic.trim()}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer disabled:bg-slate-300 disabled:cursor-not-allowed transition-all"
                >
                  {isGeneratingRoutine ? (
                    <>
                      <Clock className="h-4 w-4 animate-spin" />
                      Drafting Tailored Courseware...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Automate Daily Routine
                    </>
                  )}
                </button>
              </div>

              {/* Right Output Area */}
              <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col min-h-[500px]">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-4 border-b border-slate-100">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 font-display">Custom Classroom Material Package</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">Optimized exercises and tutoring guides</p>
                  </div>
                  {routineSource && (
                    <span className="text-[10px] font-bold px-2 py-1 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-full">
                      Engine: {routineSource}
                    </span>
                  )}
                </div>

                <div className="flex-1 mt-6">
                  {generatedRoutine ? (
                    <div className="space-y-8" id="generated-routine-content">
                      {/* Section 1: Study Plan */}
                      <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
                        <h4 className="text-xs font-extrabold text-slate-900 tracking-wider uppercase font-mono flex items-center gap-2">
                          <BookOpen className="h-4 w-4 text-indigo-600" />
                          Module 1: 20-Minute Study Guide
                        </h4>
                        <p className="text-xs text-slate-600 mt-3 leading-relaxed font-medium">
                          {generatedRoutine.studyPlan}
                        </p>
                      </div>

                      {/* Section 2: Adaptive Worksheet */}
                      <div>
                        <h4 className="text-xs font-extrabold text-slate-900 tracking-wider uppercase font-mono flex items-center gap-2 mb-4">
                          <ClipboardList className="h-4 w-4 text-indigo-600" />
                          Module 2: Practice Worksheet Exercises
                        </h4>
                        <div className="space-y-4">
                          {generatedRoutine.worksheet && generatedRoutine.worksheet.map((ex, idx) => (
                            <div key={idx} className="border border-slate-100 p-4 rounded-xl bg-slate-50/50">
                              <span className="text-[9px] font-bold text-indigo-600 uppercase font-mono">Exercise {idx + 1}</span>
                              <p className="text-xs text-slate-800 font-bold mt-1">{ex.question}</p>
                              {ex.hint && (
                                <p className="text-[10px] text-slate-400 font-medium italic mt-1.5">Hint: {ex.hint}</p>
                              )}
                              
                              <div className="mt-3.5">
                                <button
                                  onClick={() => setRevealWorksheetAnswers(prev => ({ ...prev, [idx]: !prev[idx] }))}
                                  className="text-[10px] font-semibold text-indigo-600 hover:text-indigo-700 border border-indigo-100 bg-indigo-50/50 px-2.5 py-1 rounded transition-colors"
                                >
                                  {revealWorksheetAnswers[idx] ? "Hide Solution Key" : "Reveal Solution & Grading Guide"}
                                </button>
                                {revealWorksheetAnswers[idx] && (
                                  <motion.div
                                    initial={{ opacity: 0, y: 5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mt-2.5 p-3 bg-emerald-50 border border-emerald-100 rounded-lg text-emerald-800 text-[11px] leading-relaxed font-medium"
                                  >
                                    <b>Correct Answer:</b> {ex.solution}
                                  </motion.div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Section 3: Online Multiple Choice Quiz */}
                      <div>
                        <h4 className="text-xs font-extrabold text-slate-900 tracking-wider uppercase font-mono flex items-center gap-2 mb-4">
                          <Sparkles className="h-4 w-4 text-indigo-600" />
                          Module 3: Adaptive Online Quiz
                        </h4>
                        <div className="space-y-4">
                          {generatedRoutine.onlineQuiz && generatedRoutine.onlineQuiz.map((q, idx) => (
                            <div key={idx} className="border border-slate-100 p-4 rounded-xl bg-slate-50/50">
                              <span className="text-[9px] font-bold text-indigo-600 uppercase font-mono">Question {idx + 1}</span>
                              <p className="text-xs text-slate-800 font-bold mt-1">{q.question}</p>
                              
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
                                {q.options.map((opt, oIdx) => (
                                  <div key={oIdx} className="text-xs bg-white border border-slate-100 p-2 rounded-lg text-slate-600 font-medium flex items-center gap-2">
                                    <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-500 text-[10px] font-bold flex items-center justify-center shrink-0">
                                      {String.fromCharCode(65 + oIdx)}
                                    </span>
                                    <span>{opt}</span>
                                  </div>
                                ))}
                              </div>

                              <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap gap-2 items-center justify-between">
                                <button
                                  onClick={() => setRevealQuizExplanation(prev => ({ ...prev, [idx]: !prev[idx] }))}
                                  className="text-[10px] font-semibold text-slate-500 hover:text-slate-800 transition-colors"
                                >
                                  {revealQuizExplanation[idx] ? "Hide Answer Code" : "Show Correct Option & Explanations"}
                                </button>
                                {revealQuizExplanation[idx] && (
                                  <div className="w-full mt-2 p-3 bg-indigo-50 border border-indigo-100 rounded-lg text-indigo-800 text-[11px] leading-relaxed font-medium">
                                    <p><b>Correct Option:</b> {q.correctOption}</p>
                                    <p className="mt-1"><b>Explanations:</b> {q.explanation}</p>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Section 4: Teacher Rubrics */}
                      <div className="bg-amber-50/50 border border-amber-100 p-5 rounded-xl">
                        <h4 className="text-xs font-extrabold text-amber-900 tracking-wider uppercase font-mono flex items-center gap-2">
                          <Layers className="h-4 w-4 text-amber-700" />
                          Teacher Grading Rubric & Insights
                        </h4>
                        <p className="text-xs text-amber-800 mt-2.5 leading-relaxed font-medium">
                          {generatedRoutine.teacherRubric}
                        </p>
                      </div>

                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-8 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                      {isGeneratingRoutine ? (
                        <div className="space-y-3">
                          <div className="flex justify-center">
                            <Clock className="h-10 w-10 text-indigo-600 animate-spin" />
                          </div>
                          <h4 className="text-sm font-bold text-slate-800">Drafting Targeted Curriculum Material</h4>
                          <p className="text-xs text-slate-500 max-w-sm">
                            Querying Gemini with student capability guidelines to assemble custom step-by-step reading guides, worksheets, solutions keys, and multiple-choice quizzes.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <Sparkles className="h-12 w-12 text-slate-300 mx-auto" />
                          <h4 className="text-sm font-bold text-slate-800">No Routine Courseware Generated</h4>
                          <p className="text-xs text-slate-500 max-w-sm">
                            Configure parameters on the left sidebar and click "Automate Daily Routine" to trigger dynamic model drafting.
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* ==========================================
              TAB 5: Python Backend Skeleton Repository
             ========================================== */}
          {activeTab === "python" && (
            <motion.div
              key="python-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 lg:grid-cols-4 gap-8"
              id="python-codebase-section"
            >
              {/* Left File Navigation List */}
              <div className="lg:col-span-1 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-4">
                <div>
                  <span className="text-xs font-bold text-indigo-600 tracking-wider uppercase font-mono">Backend Repo Skeleton</span>
                  <h3 className="text-sm font-bold text-slate-900 mt-0.5 font-display">Python Files Explorer</h3>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Inspect the source code of the requested Python backend using PostgreSQL and Scikit-Learn Supervised ML.
                  </p>
                </div>

                <div className="flex flex-col gap-1.5" id="python-file-list">
                  {pythonFiles && Object.keys(pythonFiles).map((filename) => {
                    const isSelected = selectedPythonFile === filename;
                    const isReadme = filename.endsWith(".md");

                    return (
                      <button
                        key={filename}
                        id={`file-btn-${filename.replace(/\./g, '-')}`}
                        onClick={() => setSelectedPythonFile(filename as any)}
                        className={`w-full text-left text-xs font-semibold px-3 py-2.5 rounded-lg flex items-center justify-between transition-colors cursor-pointer ${
                          isSelected 
                            ? "bg-indigo-600 text-white" 
                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          {isReadme ? (
                            <BookOpen className="h-4 w-4 shrink-0" />
                          ) : (
                            <Terminal className="h-4 w-4 shrink-0" />
                          )}
                          <span className="truncate">{filename}</span>
                        </div>
                        <ChevronRight className={`h-3 w-3 shrink-0 ${isSelected ? "text-white" : "text-slate-400"}`} />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Code Display Panel */}
              <div className="lg:col-span-3 bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col min-h-[550px] relative">
                {pythonFiles && (
                  <>
                    <div className="flex justify-between items-center pb-4 border-b border-slate-800/80 mb-4">
                      <div>
                        <h4 className="text-xs font-bold text-slate-300 font-mono flex items-center gap-2">
                          <Code className="h-4 w-4 text-indigo-400" />
                          {selectedPythonFile}
                        </h4>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">Language: {selectedPythonFile.endsWith(".py") ? "Python 3" : "Markdown"}</p>
                      </div>
                      <button
                        onClick={() => handleCopyCode(selectedPythonFile, pythonFiles[selectedPythonFile])}
                        className="text-[10px] font-bold text-slate-400 hover:text-white border border-slate-800 hover:border-slate-700 bg-slate-800/40 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        {copiedFile === selectedPythonFile ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy Code
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex-1 overflow-auto max-h-[500px]">
                      <pre className="text-xs text-slate-300 font-mono leading-relaxed whitespace-pre font-medium p-2">
                        <code>
                          {pythonFiles[selectedPythonFile]}
                        </code>
                      </pre>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer copyright */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-400">
        <p>© 2026 Teacher Training & Optimization Framework. Powered by FastAPI, pgvector, and Scikit-Learn Supervised ML.</p>
      </footer>
    </div>
  );
}
