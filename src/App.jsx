
import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  BookOpen,
  Brain,
  BarChart3,
  Settings,
  Bell,
  Search,
  Plus,
  Clock,
  Trash2,
  CheckCircle2,
  Target,
  Flame,
  Sparkles,
  Menu,
  X,
  Pencil
} from "lucide-react";
import { extractPDFText } from "./pdfUtils";

import "./index.css";

// Open PLANOVA PDF Database

const openSyllabusDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("PlanovaDB", 2);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains("syllabus")) {
        db.createObjectStore("syllabus");
      }

      if (!db.objectStoreNames.contains("aiAnalysis")) {
        db.createObjectStore("aiAnalysis");
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};


// Save PDF for a particular subject
const saveSyllabus = async (file, subjectId) => {
  const db = await openSyllabusDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction("syllabus", "readwrite");

    transaction.objectStore("syllabus").put(file, subjectId);

    transaction.oncomplete = () => {
      db.close();
      resolve();
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
};

// Get PDF for a particular subject
const getSavedSyllabus = async (subjectId) => {
  const db = await openSyllabusDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction("syllabus", "readonly");

    const request = transaction
      .objectStore("syllabus")
      .get(subjectId);

    request.onsuccess = () => {
      db.close();
      resolve(request.result || null);
    };

    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
};
// Delete PDF for a particular subject
const deleteSavedSyllabus = async (subjectId) => {
  const db = await openSyllabusDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction("syllabus", "readwrite");

    transaction.objectStore("syllabus").delete(subjectId);

    transaction.oncomplete = () => {
      db.close();
      resolve();
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
};

const saveAIAnalysis = async (analysis, subjectId) => {
  const db = await openSyllabusDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction("aiAnalysis", "readwrite");
    const store = transaction.objectStore("aiAnalysis");

    store.put(analysis, subjectId);

    transaction.oncomplete = () => {
      db.close();
      resolve();
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
};

const getSavedAIAnalysis = async (subjectId) => {
  const db = await openSyllabusDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction("aiAnalysis", "readonly");
    const store = transaction.objectStore("aiAnalysis");
    const request = store.get(subjectId);

    request.onsuccess = () => {
      db.close();
      resolve(request.result || "");
    };

    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
};

function App() {
  const [expandedAnalysis, setExpandedAnalysis] = useState({});
  const [activePage, setActivePage] = useState("Dashboard");
  const [showSemesterForm, setShowSemesterForm] = useState(false);
  const [semesterName, setSemesterName] = useState("");
  const [semester, setSemester] = useState(
  () => localStorage.getItem("planovaSemester") || ""
);
const [syllabusUrl, setSyllabusUrl] = useState("");
const [selectedSubjectId, setSelectedSubjectId] = useState("");
const [subjectSyllabusUrls, setSubjectSyllabusUrls] = useState({});
  const [subjects, setSubjects] = useState(() => {
  const savedSubjects = localStorage.getItem("planovaSubjects");
  return savedSubjects ? JSON.parse(savedSubjects) : [];
});
const [extractedSyllabus, setExtractedSyllabus] = useState({});
const [syllabusAnalysis, setSyllabusAnalysis] = useState({});
const [analyzingSubjectId, setAnalyzingSubjectId] = useState("");
const [skills, setSkills] = useState(() => {
  const savedSkills = localStorage.getItem("planovaSkills");
  return savedSkills ? JSON.parse(savedSkills) : [];
});
const [skillRoadmaps, setSkillRoadmaps] = useState(() => {
  const savedRoadmaps = localStorage.getItem("planovaSkillRoadmaps");
  return savedRoadmaps ? JSON.parse(savedRoadmaps) : {};
});
const [approvedRoadmaps, setApprovedRoadmaps] = useState(() => {
  const saved = localStorage.getItem("planovaApprovedRoadmaps");
  return saved ? JSON.parse(saved) : {};
});
const [skillConceptStatuses, setSkillConceptStatuses] = useState(() => {
  const saved = localStorage.getItem("planovaSkillConceptStatuses");
  return saved ? JSON.parse(saved) : {};
});
const [subjectTopicStatuses, setSubjectTopicStatuses] = useState(() => {
  const saved = localStorage.getItem("planovaSubjectTopicStatuses");
  return saved ? JSON.parse(saved) : {};
});
const [generatingRoadmapId, setGeneratingRoadmapId] = useState(null);
const [showSkillForm, setShowSkillForm] = useState(false);
const [skillName, setSkillName] = useState("");
const [currentLevel, setCurrentLevel] = useState("Beginner");
const [targetLevel, setTargetLevel] = useState("Advanced");


  
const [availability, setAvailability] = useState(() => {
  const saved = localStorage.getItem("planovaAvailability");
  const parsed = saved ? JSON.parse(saved) : {};

  return {
    days: parsed.days || [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday"
    ],

    timeWindows: Array.isArray(parsed.timeWindows)
      ? parsed.timeWindows
      : []
  };
});

const [showAvailabilityForm, setShowAvailabilityForm] = useState(false);
const [studyTimetable, setStudyTimetable] = useState(() => {
  const saved = localStorage.getItem("planovaTimetable");
  return saved ? JSON.parse(saved) : [];
});
const [weekOffset, setWeekOffset] = useState(0);
  const [showSubjectForm, setShowSubjectForm] = useState(false);
  const [subjectName, setSubjectName] = useState("");
  const [subjectCode, setSubjectCode] = useState("");
  const [unitCount, setUnitCount] = useState(5);
const [editingSubjectId, setEditingSubjectId] = useState(null);
useEffect(() => {
  localStorage.setItem("planovaSemester", semester);
}, [semester]);
useEffect(() => {
  localStorage.setItem(
    "planovaSkillConceptStatuses",
    JSON.stringify(skillConceptStatuses)
  );
}, [skillConceptStatuses]);
useEffect(() => {
  localStorage.setItem(
    "planovaSkillRoadmaps",
    JSON.stringify(skillRoadmaps)
  );
}, [skillRoadmaps]);
useEffect(() => {
  const loadAllSyllabuses = async () => {
    try {
      const savedUrls = {};
      const savedAnalysis = {};
      const savedExtracted = {};
      for (const subject of subjects) {
        const savedFile = await getSavedSyllabus(subject.id);

        if (savedFile) {
  savedUrls[subject.id] = URL.createObjectURL(savedFile);

  const extractedText = await extractPDFText(savedFile);

  if (extractedText) {
    savedExtracted[subject.id] = extractedText;
  }
}

        const analysis = await getSavedAIAnalysis(subject.id);

        if (analysis) {
          savedAnalysis[subject.id] = analysis;
        }
      }

      setSubjectSyllabusUrls(savedUrls);
      setExtractedSyllabus(savedExtracted);
      setSyllabusAnalysis(savedAnalysis);

    } catch (error) {
      console.error("Saved syllabus loading failed:", error);
    }
  };

  loadAllSyllabuses();
}, [subjects]);

useEffect(() => {
  localStorage.setItem("planovaSubjects", JSON.stringify(subjects));
}, [subjects]);
useEffect(() => {
  localStorage.setItem("planovaSkills", JSON.stringify(skills));
}, [skills]);
useEffect(() => {
  localStorage.setItem(
    "planovaAvailability",
    JSON.stringify(availability)
  );
}, [availability]);
useEffect(() => {
  localStorage.setItem(
    "planovaTimetable",
    JSON.stringify(studyTimetable)
  );
}, [studyTimetable]);
useEffect(() => {
  localStorage.setItem(
    "planovaSubjectTopicStatuses",
    JSON.stringify(subjectTopicStatuses)
  );
}, [subjectTopicStatuses]);
useEffect(() => {
  localStorage.setItem(
    "planovaSkillConceptStatuses",
    JSON.stringify(skillConceptStatuses)
  );
}, [skillConceptStatuses]);
  const saveSemester = () => {
    if (!semesterName.trim()) {
      alert("Please enter your semester name!");
      return;
    }

    setSemester(semesterName.trim());
    setSemesterName("");
    setShowSemesterForm(false);
  };

const saveSubject = () => {
  if (!subjectName.trim() || !subjectCode.trim()) {
    alert("Please enter subject name and subject code");
    return;
  }

  if (editingSubjectId !== null) {
    // Update existing subject
    setSubjects(subjects.map((subject) =>
      subject.id === editingSubjectId
        ? {
            ...subject,
            name: subjectName.trim(),
            code: subjectCode.trim(),
            units: Number(unitCount)
          }
        : subject
    ));
  } else {
    // Add new subject
    const newSubject = {
      id: Date.now(),
      name: subjectName.trim(),
      code: subjectCode.trim(),
      units: Number(unitCount)
    };

    setSubjects([...subjects, newSubject]);
  }

  setSubjectName("");
  setSubjectCode("");
  setUnitCount(5);
  setEditingSubjectId(null);
  setShowSubjectForm(false);
};

// Edit existing subject
// Handle syllabus PDF upload

// Edit existing subject
const editSubject = (id) => {
  const subjectToEdit = subjects.find(
    (subject) => subject.id === id
  );

  if (!subjectToEdit) return;

  setSubjectName(subjectToEdit.name);
  setSubjectCode(subjectToEdit.code);
  setUnitCount(subjectToEdit.units);
  setEditingSubjectId(id);
  setShowSubjectForm(true);
};

const deleteSubject = async (id) => {
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this subject and its syllabus?"
  );

  if (!confirmDelete) return;

  try {
    await deleteSavedSyllabus(id);

    setSubjects((prev) =>
      prev.filter((subject) => subject.id !== id)
    );

    setSubjectSyllabusUrls((prev) => {
      const updated = { ...prev };
      if (updated[id]) URL.revokeObjectURL(updated[id]);
      delete updated[id];
      return updated;
    });

    setExtractedSyllabus((prev) => {
      const updated = { ...prev };
      delete updated[id];
      return updated;
    });

    setSyllabusAnalysis((prev) => {
      const updated = { ...prev };
      delete updated[id];
      return updated;
    });

    alert("Subject deleted successfully!");
  } catch (error) {
    console.error("Subject deletion failed:", error);
    alert("Unable to delete subject.");
  }
};

// Handle syllabus PDF upload
const handleSyllabusUpload = async (e) => {
  const file = e.target.files[0];

  if (!file) return;

  if (!selectedSubjectId) {
    alert("Please select a subject first.");
    e.target.value = "";
    return;
  }

  if (file.type !== "application/pdf") {
    alert("Please upload a PDF file.");
    e.target.value = "";
    return;
  }

  try {
    const extractedText = await extractPDFText(file);

    await saveSyllabus(file, selectedSubjectId);

    const pdfUrl = URL.createObjectURL(file);

    setSubjectSyllabusUrls((prev) => ({
      ...prev,
      [selectedSubjectId]: pdfUrl
    }));

    setExtractedSyllabus((prev) => ({
      ...prev,
      [selectedSubjectId]: extractedText
    }));

    setSyllabusAnalysis((prev) => ({
      ...prev,
      [selectedSubjectId]: undefined
    }));
alert("Syllabus analyzed successfully!");
    alert("Syllabus PDF uploaded successfully!");
  } catch (error) {
    console.error("PDF upload failed:", error);
    alert("Unable to upload this PDF. Please try again.");
  }

  e.target.value = "";
};


const analyzeSyllabus = async (subjectId) => {
  console.log("Analyze button clicked:", subjectId);
  console.log("Syllabus text:", extractedSyllabus[subjectId]);
  const syllabusText = extractedSyllabus[subjectId];

  if (!syllabusText || !syllabusText.trim()) {
    alert("Please upload a syllabus PDF first!");
    return;
  }

  try {
    setAnalyzingSubjectId(subjectId);

    const response = await fetch(
      "fetch(`${import.meta.env.VITE_API_URL}/api/analyze-syllabus`, {",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ syllabusText }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Syllabus analysis failed.");
    }
console.log("Gemini data received in frontend:", data);
console.log("Starting to save AI analysis...");
    await saveAIAnalysis(data.analysis, subjectId);
console.log("AI analysis saved successfully!");
    setSyllabusAnalysis((prev) => ({
      ...prev,
      [subjectId]: data.analysis,
    }));

  } catch (error) {
    console.error("Syllabus analysis failed:", error);
    alert(error.message || "Unable to analyze syllabus.");
  } finally {
    setAnalyzingSubjectId("");
  }
};



const generateTimetable = () => {
  if (!availability.days?.length) {
    alert("Please select your available study days.");
    return;
  }

  if (!availability.timeWindows?.length) {
    alert("Please add your study time windows.");
    return;
  }

  // COLLECT SUBJECT TOPICS IN SYLLABUS ORDER
  const subjectGroups = [];

  subjects.forEach((subject) => {
    const analysis = syllabusAnalysis[subject.id];
    let topics = [];

    if (analysis?.units?.length) {
      analysis.units.forEach((unit, unitIndex) => {
        (unit.topics || []).forEach((topic, topicIndex) => {
          const id = `${subject.id}-${unitIndex}-${topicIndex}`;

          if (subjectTopicStatuses[id] !== "Completed") {
            topics.push({
              id,
              title: topic.topicName,
              category: subject.name,
              type: "Subject",
              subjectId: subject.id,
              difficulty:
                topic.difficulty ||
                topic.difficultyLevel ||
                topic.level ||
                "Medium"
            });
          }
        });
      });
    } else {
      const id = `${subject.id}-general`;

      if (subjectTopicStatuses[id] !== "Completed") {
        topics.push({
          id,
          title: subject.name,
          category: subject.name,
          type: "Subject",
          subjectId: subject.id,
          difficulty: "Medium"
        });
      }
    }

    if (topics.length > 0) {
      subjectGroups.push({
        id: subject.id,
        topics,
        pointer: 0
      });
    }
  });

  // COLLECT SKILL CONCEPTS IN ROADMAP ORDER
  const skillGroups = [];

  skills.forEach((skill) => {
    const roadmap = skillRoadmaps[skill.id];

    if (!approvedRoadmaps[skill.id] || !roadmap?.modules) {
      return;
    }

    const concepts = [];
    let sequenceIndex = 0;

    roadmap.modules.forEach((module, moduleIndex) => {
      (module.concepts || []).forEach((concept, conceptIndex) => {
        const id = `${skill.id}-${moduleIndex}-${conceptIndex}`;

        if (skillConceptStatuses[id] !== "Completed") {
          concepts.push({
            id,
            title: concept.conceptName,
            category: skill.name,
            type: "Skill",
            skillId: skill.id,
            moduleName: module.moduleName,
            skillSequence: sequenceIndex,
            difficulty:
              concept.difficulty ||
              concept.difficultyLevel ||
              concept.level ||
              "Medium"
          });
        }

        sequenceIndex++;
      });
    });

    if (concepts.length > 0) {
      skillGroups.push({
        id: skill.id,
        concepts,
        pointer: 0
      });
    }
  });

  if (subjectGroups.length === 0 && skillGroups.length === 0) {
    alert("All available topics are completed, or please add subjects and approve skill roadmaps.");
    return;
  }

  // CREATE THE NEXT 7-DAY DATE RANGE
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dateKey = (date) => {
    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0")
    ].join("-");
  };

  const existingDates = new Set(
    studyTimetable
      .filter((task) => task.date)
      .map((task) => task.date)
  );

  const daysToGenerate = [];

  for (let offset = 0; offset < 7; offset++) {
    const date = new Date(today);
    date.setDate(today.getDate() + offset);

    const day = date.toLocaleDateString("en-US", {
      weekday: "long"
    });

    const formattedDate = dateKey(date);

    if (
      availability.days.includes(day) &&
      !existingDates.has(formattedDate)
    ) {
      daysToGenerate.push({
        day,
        date: formattedDate
      });
    }
  }

  if (daysToGenerate.length === 0) {
    alert("All available days in the next 7 days already have a timetable.");
    return;
  }

  // SESSION DURATION BASED ON DIFFICULTY
  const getDuration = (item) => {
    const level = String(item.difficulty).toLowerCase();

    if (item.type === "Subject") {
      if (level.includes("hard") || level.includes("difficult")) return 45;
      if (level.includes("easy") || level.includes("simple")) return 25;
      return 30;
    }

    if (level.includes("hard") || level.includes("difficult")) return 75;
    if (level.includes("easy") || level.includes("simple")) return 45;
    return 60;
  };

  // FORMAT TIME AS AM/PM
  const formatTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const suffix = hours >= 12 ? "PM" : "AM";
    const displayHour = hours % 12 || 12;

    return `${displayHour}:${String(mins).padStart(2, "0")} ${suffix}`;
  };

  const sortedWindows = [...availability.timeWindows]
    .filter((window) => window.start && window.end)
    .sort((a, b) => a.start.localeCompare(b.start));

  // RESTORE ROTATION POSITIONS
  let subjectPointer =
    Number(localStorage.getItem("planovaSubjectRotation")) || 0;

  let skillPointer =
    Number(localStorage.getItem("planovaSkillRotation")) || 0;

  subjectPointer =
    subjectGroups.length > 0
      ? subjectPointer % subjectGroups.length
      : 0;

  skillPointer =
    skillGroups.length > 0
      ? skillPointer % skillGroups.length
      : 0;

  const newTasks = [];

  // GENERATE ONLY MISSING DAYS
  daysToGenerate.forEach(({ day, date }) => {
    const dailyTasks = [];

    const windows = sortedWindows
      .map((window) => {
        const [sh, sm] = window.start.split(":").map(Number);
        const [eh, em] = window.end.split(":").map(Number);

        return {
          current: sh * 60 + sm,
          end: eh * 60 + em
        };
      })
      .filter((window) => window.end > window.current);

    let windowIndex = 0;

    // PLACE A SESSION WITHOUT CROSSING TIME WINDOWS
    const placeSession = (item) => {
      const duration = getDuration(item);

      for (let i = windowIndex; i < windows.length; i++) {
        const window = windows[i];

        if (window.end - window.current >= duration) {
          const start = window.current;
          const end = start + duration;

          const startTime = formatTime(start);
          const endTime = formatTime(end);

          window.current = end;
          windowIndex = i;

          dailyTasks.push({
            id: `${date}-${dailyTasks.length}-${Date.now()}`,
            day,
            date,
            startTime,
            endTime,
            time: `${startTime} - ${endTime}`,
            duration,
            title: item.title,
            category: item.category,
            type: item.type,
            difficulty: item.difficulty,
            status: "Pending",
            conceptId: item.id,
            topicId: item.type === "Subject" ? item.id : null,
            subjectId: item.subjectId || null,
            skillId: item.skillId || null,
            moduleName: item.moduleName || null,
            skillSequence: item.skillSequence ?? null
          });

          return true;
        }
      }

      return false;
    };

    // SCHEDULE TWO ROTATING SUBJECTS
    if (subjectGroups.length > 0) {
      const count = Math.min(2, subjectGroups.length);

      for (let i = 0; i < count; i++) {
        const groupIndex =
          (subjectPointer + i) % subjectGroups.length;

        const group = subjectGroups[groupIndex];
        const item = group.topics[group.pointer];

        if (item && placeSession(item)) {
          group.pointer++;
        }
      }

      subjectPointer =
        (subjectPointer + count) % subjectGroups.length;
    }

    // ROTATE SKILLS WHILE AVAILABLE TIME REMAINS
    let failedSkillAttempts = 0;

    while (
      skillGroups.length > 0 &&
      failedSkillAttempts < skillGroups.length &&
      skillGroups.some(
        (group) => group.pointer < group.concepts.length
      )
    ) {
      const group = skillGroups[skillPointer];

      skillPointer = (skillPointer + 1) % skillGroups.length;

      if (group.pointer >= group.concepts.length) {
        failedSkillAttempts++;
        continue;
      }

      const item = group.concepts[group.pointer];

      if (placeSession(item)) {
        group.pointer++;
        failedSkillAttempts = 0;
      } else {
        failedSkillAttempts++;
      }
    }

    newTasks.push(...dailyTasks);
  });

  if (newTasks.length === 0) {
    alert("Your available time windows are too short for these sessions.");
    return;
  }

  // PRESERVE OLD TASKS AND ADD NEW DAYS
  setStudyTimetable((prev) => [
    ...prev,
    ...newTasks
  ]);

  // SAVE ROTATION POSITIONS
  localStorage.setItem(
    "planovaSubjectRotation",
    String(subjectPointer)
  );

  localStorage.setItem(
    "planovaSkillRotation",
    String(skillPointer)
  );

  alert(
    `${newTasks.length} new study sessions generated. Previously scheduled days were preserved!`
  );
};

const generateSkillRoadmap = async (skill) => {
  try {
    setGeneratingRoadmapId(skill.id);
setApprovedRoadmaps((prev) => {
  const updated = { ...prev };
  delete updated[skill.id];

  localStorage.setItem(
    "planovaApprovedRoadmaps",
    JSON.stringify(updated)
  );

  return updated;
});
    const response = await fetch(
      "`${import.meta.env.VITE_API_URL}/api/generate-skill-roadmap`",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          skillName: skill.name,
          currentLevel: skill.currentLevel,
          targetLevel: skill.targetLevel,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Roadmap generation failed.");
    }

    setSkillRoadmaps((prev) => ({
      ...prev,
      [skill.id]: data.roadmap,
    }));

    alert("Skill roadmap generated successfully!");

  } catch (error) {
    console.error("Skill roadmap error:", error);
    alert(error.message || "Unable to generate roadmap.");
  } finally {
    setGeneratingRoadmapId(null);
  }
};

const saveSkill = () => {
  if (!skillName.trim()) {
    alert("Please enter a skill name!");
    return;
  }

  const newSkill = {
    id: Date.now(),
    name: skillName.trim(),
    currentLevel,
    targetLevel
  };

  setSkills((prev) => [...prev, newSkill]);

  setSkillName("");
  setCurrentLevel("Beginner");
  setTargetLevel("Advanced");
  setShowSkillForm(false);
};

    

  return (
    <div className="app">

      <aside className="sidebar">
        <h2 className="logo">PLANOVA<span>.</span></h2>
        <p className="tagline">Plan smarter. Learn better.</p>

        <p className="menu-label">MENU</p>

        <nav>
  <a
    className={activePage === "Dashboard" ? "active" : ""}
    onClick={() => setActivePage("Dashboard")}
  >
    <LayoutDashboard size={19} /> Dashboard
  </a>

  <a
    className={activePage === "My Schedule" ? "active" : ""}
    onClick={() => setActivePage("My Schedule")}
  >
    <CalendarDays size={19} /> My Schedule
  </a>

  <a
    className={activePage === "My Subjects" ? "active" : ""}
    onClick={() => setActivePage("My Subjects")}
  >
    <BookOpen size={19} /> My Subjects
  </a>

  <a
    className={activePage === "Skills" ? "active" : ""}
    onClick={() => setActivePage("Skills")}
  >
    <Brain size={19} /> Skills
  </a>

  <a
    className={activePage === "Analytics" ? "active" : ""}
    onClick={() => setActivePage("Analytics")}
  >
    <BarChart3 size={19} /> Analytics
  </a>
</nav>

        <div className="sidebar-bottom">
<a
  className={activePage === "Settings" ? "active" : ""}
  onClick={() => setActivePage("Settings")}
>
  <Settings size={19} /> Settings
</a>
          <div className="profile">
            <div className="avatar">S</div>
            <div>
              <strong>Student</strong>
              <small>My workspace</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main">

        <header className="topbar">
  <div className="mobile-menu">
    <Menu size={22} />
  </div>

  <div className="topbar-decoration">
    <span className="decoration-icon"><BookOpen size={17} /></span>
    <span className="decoration-icon"><Sparkles size={17} /></span>
    <span className="decoration-icon"><Pencil size={17} /></span>
    <span className="topbar-message">Your space to learn and grow</span>
  </div>
</header>
{activePage === "Dashboard" && (
  <>
        <section className="welcome welcome-hero">
  <div className="welcome-content">
    <span className="welcome-label">
      <Sparkles size={15} /> YOUR PERSONAL STUDY SPACE
    </span>

    <h1>
      Welcome back, <span>Student!</span>
    </h1>

    <p>
      Every day is a fresh opportunity to learn something amazing.
      Let's make today count!
    </p>

    <div className="welcome-highlights">
      <span><BookOpen size={15} /> Keep learning</span>
      <span><Target size={15} /> Stay focused</span>
    </div>
  </div>

  <div className="welcome-art">
    <div className="art-circle">
      <BookOpen size={54} />
    </div>
    <span className="art-star star-one"><Sparkles size={21} /></span>
    <span className="art-star star-two"><Pencil size={20} /></span>
    <span className="art-star star-three"><Brain size={22} /></span>
  </div>
</section>

        

        {/* DAILY MOTIVATION */}

<section className="motivation-card">
  <div className="motivation-icon">
    <Sparkles size={25} />
  </div>

  <div className="motivation-content">
    <span className="motivation-label">A LITTLE INSPIRATION FOR TODAY</span>

    <h2>Small steps every day lead to big achievements.</h2>

    <p>
      Stay consistent, keep learning and believe in your progress.
      Your future self will thank you!
    </p>
  </div>

  <div className="motivation-decoration">
    <Target size={65} />
  </div>
</section>

{/* TODAY'S TASKS */}

{/* TODAY'S TASKS */}

{(() => {
  const now = new Date();

  const todayDate = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0")
  ].join("-");

  const todayTasks = studyTimetable.filter(
    (task) => task.date === todayDate
  );

  return (
    <section className="panel tasks-panel dashboard-tasks">

      <div className="panel-heading">
        <div>
          <span className="tasks-eyebrow">
            <Sparkles size={13} /> YOUR DAILY PLAN
          </span>

          <h2>Today's Tasks</h2>

          <p>
            Your study plan for{" "}
            {now.toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric"
            })}
          </p>
        </div>

        <div className="task-summary">
          <span className="today-tag">Today</span>

          <div className="task-count">
            <CheckCircle2 size={15} />
            <span>
              {
                todayTasks.filter(
                  (task) => task.status === "Completed"
                ).length
              } completed
            </span>
          </div>
        </div>
      </div>

      {todayTasks.length > 0 ? (
        <div className="today-task-list">

          {todayTasks.map((task) => (
            <div className="today-task-card" key={task.id}>

              <div className="today-task-info">
                <div className="task-title-row">
                  <span className="task-indicator"></span>
                  <h3>{task.title}</h3>
                </div>

                <p>
                  {task.category} · {task.type}
                </p>

                <div className="task-time">
                  <Clock size={14} />
                  <span>{task.time}</span>
                </div>
              </div>

              <div
                className={`task-status status-${task.status
                  .toLowerCase()
                  .replaceAll(" ", "-")}`}
              >

                <select
                  value={task.status}
                  onChange={(e) => {
                    const newStatus = e.target.value;

                    // CHECK SUBJECT TOPIC ORDER
                    if (
                      newStatus === "Completed" &&
                      task.type === "Subject" &&
                      task.topicId
                    ) {
                      const subject = subjects.find(
                        (s) => s.id === task.subjectId
                      );

                      const analysis = subject
                        ? syllabusAnalysis[subject.id]
                        : null;

                      if (analysis?.units) {
                        const orderedTopicIds =
                          analysis.units.flatMap(
                            (unit, unitIndex) =>
                              (unit.topics || []).map(
                                (topic, topicIndex) =>
                                  `${subject.id}-${unitIndex}-${topicIndex}`
                              )
                          );

                        const currentIndex =
                          orderedTopicIds.indexOf(task.topicId);

                        const previousTopicId =
                          currentIndex > 0
                            ? orderedTopicIds[currentIndex - 1]
                            : null;

                        if (
                          previousTopicId &&
                          subjectTopicStatuses[previousTopicId] !== "Completed"
                        ) {
                          alert(
                            "Please complete the previous syllabus topic first!"
                          );
                          return;
                        }
                      }
                    }

                    // CHECK SKILL CONCEPT ORDER
                    if (
                      newStatus === "Completed" &&
                      task.type === "Skill" &&
                      task.conceptId
                    ) {
                      const roadmap =
                        skillRoadmaps[task.skillId];

                      const orderedConceptIds =
                        roadmap?.modules
                          ? roadmap.modules.flatMap(
                              (module, moduleIndex) =>
                                (module.concepts || []).map(
                                  (concept, conceptIndex) =>
                                    `${task.skillId}-${moduleIndex}-${conceptIndex}`
                                )
                            )
                          : [];

                      const currentIndex =
                        orderedConceptIds.indexOf(task.conceptId);

                      const previousConceptId =
                        currentIndex > 0
                          ? orderedConceptIds[currentIndex - 1]
                          : null;

                      if (
                        previousConceptId &&
                        skillConceptStatuses[previousConceptId] !== "Completed"
                      ) {
                        alert(
                          "Please complete the previous roadmap concept first!"
                        );
                        return;
                      }
                    }

                    // UPDATE TASK STATUS
                    setStudyTimetable((prev) =>
                      prev.map((item) =>
                        item.id === task.id
                          ? { ...item, status: newStatus }
                          : item
                      )
                    );

                    // SAVE SKILL PROGRESS
                    if (
                      task.type === "Skill" &&
                      task.conceptId
                    ) {
                      setSkillConceptStatuses((prev) => ({
                        ...prev,
                        [task.conceptId]: newStatus
                      }));
                    }

                    // SAVE SUBJECT PROGRESS
                    if (
                      task.type === "Subject" &&
                      task.topicId
                    ) {
                      setSubjectTopicStatuses((prev) => ({
                        ...prev,
                        [task.topicId]: newStatus
                      }));
                    }
                  }}
                >
                  <option>Pending</option>
                  <option>Completed</option>
                  <option>Partially Completed</option>
                  <option>Needs Revision</option>
                </select>

              </div>
            </div>
          ))}

        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon">
            <CalendarDays size={30} />
          </div>

          <h3>No tasks scheduled for today</h3>

          <p>
            Your daily study tasks will appear here once your timetable is ready.
          </p>
        </div>
      )}

    </section>
  );
})()}

  </>
)}

        {activePage === "My Subjects" && (
  <section className="subjects-page">

    <div className="page-heading">
      <div>
        <span className="motivation-label">YOUR ACADEMIC WORKSPACE</span>
        <h1>My Subjects</h1>
        <p>Manage your semester subjects and syllabus.</p>
      </div>

      <button
        className="primary-btn"
        onClick={() => {
          setEditingSubjectId(null);
          setSubjectName("");
          setSubjectCode("");
          setUnitCount(5);
          setShowSubjectForm(true);
        }}
      >
        <Plus size={17} /> Add Subject
      </button>
    </div>

    <div className="subjects-grid">
      {subjects.length === 0 ? (
        <div className="empty-state">
          <BookOpen size={32} />
          <h3>No subjects added yet</h3>
          <p>Add your first subject to get started.</p>
        </div>
      ) : (
        subjects.map((subject) => (
          <div className="subject-card" key={subject.id}>
            <div className="subject-card-top">
              <div className="modal-icon">
                <BookOpen size={23} />
              </div>

              <span>{subject.code}</span>
            </div>

            <h2>{subject.name}</h2>
            <p>{subject.units} Units</p>

            

<div className="subject-card-actions">
  <div className="subject-primary-actions">
    {subjectSyllabusUrls[subject.id] ? (
      <>
        <button
          onClick={() =>
            window.open(subjectSyllabusUrls[subject.id], "_blank")
          }
        >
          <BookOpen size={15} /> View PDF
        </button>

        <button onClick={() => analyzeSyllabus(subject.id)}>
          <Brain size={15} /> Analyze
        </button>
      </>
    ) : (
      <button
        onClick={() => {
          setSelectedSubjectId(subject.id);
          document.getElementById("syllabusFile").click();
        }}
      >
        <Plus size={15} /> Upload PDF
      </button>
    )}
  </div>

  <div className="subject-secondary-actions">
    <button
      onClick={() => {
        setSelectedSubjectId(subject.id);
        document.getElementById("syllabusFile").click();
      }}
    >
      <Pencil size={15} /> Replace PDF
    </button>

    <button onClick={() => editSubject(subject.id)}>
      <Pencil size={15} /> Edit
    </button>

    <button onClick={() => deleteSubject(subject.id)}>
      <Trash2 size={15} /> Delete
    </button>
  </div>
  {syllabusAnalysis[subject.id] && (
  <div className="syllabus-analysis">

    <button
      className="view-analysis-btn"
      onClick={() =>
        setExpandedAnalysis((prev) => ({
          ...prev,
          [subject.id]: !prev[subject.id],
        }))
      }
    >
      <Brain size={16} />
      {expandedAnalysis[subject.id]
        ? "Hide AI Analysis"
        : "View AI Analysis"}
    </button>

    {expandedAnalysis[subject.id] && (
      <>
        {syllabusAnalysis[subject.id].units.map((unit, unitIndex) => (
          <div className="analysis-unit" key={unitIndex}>
            <h4>{unit.unitName}</h4>

            {unit.topics.map((topic, topicIndex) => (
              <div className="analysis-topic" key={topicIndex}>
                <p>{topic.topicName}</p>

                <ul>
                  {topic.subtopics.map((subtopic, subIndex) => (
                    <li key={subIndex}>{subtopic}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ))}
      </>
    )}

  </div>
)}
</div>


          </div>
        ))
      )}
    </div>

  
</section>
)}

{/* SKILLS PAGE */}

{activePage === "Skills" && (
  <section className="subjects-page skills-page">

    <div className="page-heading">
      <div>
        <span className="motivation-label">YOUR PERSONAL GROWTH SPACE</span>
        <h1>My Skills</h1>
        <p>Build your technical skills alongside your academics.</p>
      </div>

      <button
        className="primary-btn"
        onClick={() => setShowSkillForm(true)}
      >
        <Plus size={17} /> Add Skill
      </button>
    </div>

    <div className="subjects-grid skills-grid">

      {skills.length === 0 ? (
        <div className="empty-state">
          <Brain size={32} />
          <h3>No skills added yet</h3>
          <p>Add your first skill to start tracking your learning journey.</p>
        </div>
      ) : (
        skills.map((skill) => (
          <div className="subject-card skill-card" key={skill.id}>

            <div className="subject-card-top">
              <div className="modal-icon">
                <Brain size={23} />
              </div>

              <button
  className="delete-skill-btn"
  onClick={() => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${skill.name} and its roadmap?`
    );

    if (!confirmDelete) return;

    setSkills((prev) =>
      prev.filter((item) => item.id !== skill.id)
    );

    setSkillRoadmaps((prev) => {
      const updated = { ...prev };
      delete updated[skill.id];
      return updated;
    });

    setApprovedRoadmaps((prev) => {
      const updated = { ...prev };
      delete updated[skill.id];

      localStorage.setItem(
        "planovaApprovedRoadmaps",
        JSON.stringify(updated)
      );

      return updated;
    });

    setSkillConceptStatuses((prev) => {
      const updated = { ...prev };

      Object.keys(updated).forEach((conceptId) => {
        if (conceptId.startsWith(`${skill.id}-`)) {
          delete updated[conceptId];
        }
      });

      return updated;
    });

    setStudyTimetable((prev) =>
      prev.filter((task) => task.skillId !== skill.id)
    );
  }}
>
  <Trash2 size={17} />
</button>
            </div>

            <h2>{skill.name}</h2>

            <div className="skill-level-info">
              <div>
                <span>Current Level</span>
                <strong>{skill.currentLevel}</strong>
              </div>

              <div>
                <span>Target Level</span>
                <strong>{skill.targetLevel}</strong>
              </div>
            </div>

{!skillRoadmaps[skill.id] && (
  <button
    className="generate-roadmap-btn"
    onClick={() => generateSkillRoadmap(skill)}
    disabled={generatingRoadmapId === skill.id}
  >
    <Brain size={16} />
    {generatingRoadmapId === skill.id
      ? "Generating Roadmap..."
      : "Generate AI Roadmap"}
  </button>
)}


{skillRoadmaps[skill.id] && (
  <div className="skill-roadmap-preview">

    {/* ROADMAP HEADER */}
    <div className="roadmap-header">
      <div className="roadmap-header-icon">
        <Brain size={22} />
      </div>
      <div>
        <span className="roadmap-eyebrow">YOUR LEARNING PATH</span>
        <h3>{skillRoadmaps[skill.id].skillName} Roadmap</h3>
        <p>Follow each concept in the recommended learning order.</p>
      </div>
    </div>

    {/* PROGRESS */}
    <div className="skill-roadmap-progress">
      {(() => {
        const concepts = skillRoadmaps[skill.id].modules.flatMap(
          (module, moduleIndex) =>
            module.concepts.map((concept, conceptIndex) => ({
              id: `${skill.id}-${moduleIndex}-${conceptIndex}`,
            }))
        );

        const completed = concepts.filter(
          (concept) =>
            skillConceptStatuses[concept.id] === "Completed"
        ).length;

        const percentage = concepts.length
          ? Math.round((completed / concepts.length) * 100)
          : 0;

        return (
          <>
            <div className="progress-info">
              <div>
                <span>Learning progress</span>
                <strong>{completed} of {concepts.length} concepts completed</strong>
              </div>
              <strong className="progress-percentage">
                {percentage}%
              </strong>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </>
        );
      })()}
    </div>

    {/* MODULES */}
    <div className="roadmap-modules">
      {skillRoadmaps[skill.id].modules.map((module, moduleIndex) => (
        <div className="roadmap-module" key={moduleIndex}>

          <div className="roadmap-module-header">
            <div className="module-number">
              {String(moduleIndex + 1).padStart(2, "0")}
            </div>

            <div className="module-title">
              <span>MODULE {moduleIndex + 1}</span>
              <h4>{module.moduleName}</h4>
              <p>{module.concepts.length} learning concepts</p>
            </div>
          </div>

          <div className="roadmap-module-concepts">
            {module.concepts.map((concept, conceptIndex) => {
              const conceptId =
                `${skill.id}-${moduleIndex}-${conceptIndex}`;

              const isCompleted =
                skillConceptStatuses[conceptId] === "Completed";

              return (
                <div
                  className={`roadmap-concept ${
                    isCompleted ? "roadmap-concept-done" : ""
                  }`}
                  key={conceptIndex}
                >
                  <div className="concept-number">
                    {isCompleted ? (
                      <CheckCircle2 size={18} />
                    ) : (
                      `${conceptIndex + 1}`
                    )}
                  </div>

                  <div className="concept-content">
                    <div className="roadmap-concept-heading">
                      <strong>{concept.conceptName}</strong>

                      <span
                        className={
                          isCompleted
                            ? "concept-completed"
                            : "concept-pending"
                        }
                      >
                        {isCompleted ? "Completed" : "Pending"}
                      </span>
                    </div>

                    <div className="concept-subtopics">
                      {concept.subtopics.map((subtopic, subIndex) => (
                        <div className="subtopic-item" key={subIndex}>
                          <span className="subtopic-dot" />
                          {subtopic}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      ))}
    </div>

    {/* APPROVAL ACTIONS */}
    <div className="roadmap-approval-actions">
      <button
        className="approve-roadmap-btn"
        onClick={() => {
          setApprovedRoadmaps((prev) => {
            const updated = {
              ...prev,
              [skill.id]: true,
            };

            localStorage.setItem(
              "planovaApprovedRoadmaps",
              JSON.stringify(updated)
            );

            return updated;
          });

          alert("Roadmap approved successfully!");
        }}
        disabled={approvedRoadmaps[skill.id]}
      >
        <CheckCircle2 size={16} />
        {approvedRoadmaps[skill.id]
          ? "Approved"
          : "Approve Roadmap"}
      </button>

      {!approvedRoadmaps[skill.id] && (
        <button
          className="regenerate-roadmap-btn"
          onClick={() => generateSkillRoadmap(skill)}
          disabled={generatingRoadmapId === skill.id}
        >
          <Brain size={16} />
          {generatingRoadmapId === skill.id
            ? "Regenerating..."
            : "Regenerate Roadmap"}
        </button>
      )}
    </div>

  </div>
)}


          </div>
        ))
      )}

    </div>
  </section>
)}

{activePage === "My Schedule" && (
  <section className="subjects-page schedule-page">

    <div className="page-heading">
      <div>
        <span className="motivation-label">YOUR WEEKLY LEARNING PLAN</span>
        <h1>My Schedule</h1>
        <p>Organize your subjects and skills throughout the week.</p>
      </div>

      <button
        className="primary-btn"
        onClick={generateTimetable}
      >
        <Sparkles size={17} />
        Generate Timetable
      </button>
    </div>

    <div className="schedule-overview">
      <div>
        <CalendarDays size={21} />
        <span>Weekly Study Schedule</span>
      </div>
      <span>{studyTimetable.length} Study Sessions</span>
    </div>
<div className="week-navigation">
  <button
    onClick={() => setWeekOffset((prev) => prev - 1)}
  >
    Previous Week
  </button>

  <span>
    {weekOffset === 0
      ? "Current Week"
      : weekOffset < 0
      ? `${Math.abs(weekOffset)} Week(s) Ago`
      : `${weekOffset} Week(s) Ahead`}
  </span>

  <button
    onClick={() => setWeekOffset((prev) => prev + 1)}
  >
    Next Week
  </button>
</div>
    <div className="weekly-schedule-grid">
{["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
  .filter((day) => {
  const today = new Date();

  const weekStart = new Date(today);
  weekStart.setDate(
    today.getDate() - ((today.getDay() + 6) % 7) + weekOffset * 7
  );
  weekStart.setHours(0, 0, 0, 0);

  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  weekEnd.setHours(23, 59, 59, 999);

  return studyTimetable.some((task) => {
    if (task.day !== day || !task.date) return false;

    const taskDate = new Date(task.date + "T00:00:00");
    return taskDate >= weekStart && taskDate <= weekEnd;
  });
})
  .map((day) => {        const today = new Date();

const currentWeekStart = new Date(today);
currentWeekStart.setDate(
  today.getDate() - ((today.getDay() + 6) % 7) + weekOffset * 7
);
currentWeekStart.setHours(0, 0, 0, 0);

const currentWeekEnd = new Date(currentWeekStart);
currentWeekEnd.setDate(currentWeekStart.getDate() + 6);
currentWeekEnd.setHours(23, 59, 59, 999);

const dayTasks = studyTimetable.filter((task) => {
  if (task.day !== day || !task.date) return false;

  const taskDate = new Date(task.date + "T00:00:00");

  return taskDate >= currentWeekStart &&
         taskDate <= currentWeekEnd;
});

        return (
          <div className="schedule-day-column" key={day}>
            <div className="schedule-day-heading">
              <h3>
  {day}
</h3>

<span className="schedule-date">
  {(() => {
    const task = dayTasks[0];

    if (!task?.date) return "Generate timetable";

    return new Date(task.date + "T00:00:00").toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "short",
        year: "numeric"
      }
    );
  })()}
</span>

              <span>{dayTasks.length} sessions</span>
            </div>

            {dayTasks.length > 0 ? (
              <div className="schedule-day-tasks">
                {dayTasks.map((task) => (
                  <div className="schedule-task-card" key={task.id}>
                    <span className="schedule-task-type">
                      {task.type}
                    </span>

                    <h4>{task.title}</h4>
                    <p>{task.category}</p>

                    <div className="schedule-task-time">
                      <Clock size={14} />
                      {task.time}
                    </div>

                    <span className="schedule-task-status">
                      {task.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="schedule-empty-day">
                No sessions
              </div>
            )}
          </div>
        );
      })}
    </div>

    {studyTimetable.length === 0 && (
      <div className="empty-state">
        <CalendarDays size={32} />
        <h3>Your weekly schedule is waiting</h3>
        <p>Generate your timetable to see your study sessions here.</p>
      </div>
    )}

  </section>
)}
{/* ANALYTICS PAGE */}

{activePage === "Analytics" && (() => {

  const getStatus = (value) =>
    typeof value === "string"
      ? value
      : value?.status || "Pending";

  const subjectStats = subjects.map((subject) => {
    const units = syllabusAnalysis[subject.id]?.units || [];

    const topics = units.flatMap((unit, unitIndex) =>
      (unit.topics || []).map((topic, topicIndex) => {
        const topicId = `${subject.id}-${unitIndex}-${topicIndex}`;

        const scheduledTask = studyTimetable.find(
          (task) => task.topicId === topicId
        );

        return getStatus(
          subjectTopicStatuses[topicId] ??
          scheduledTask?.status
        );
      })
    );

    const completed = topics.filter(
      (status) => status === "Completed"
    ).length;

    return {
      name: subject.name,
      total: topics.length,
      completed,
      progress: topics.length
        ? Math.round((completed / topics.length) * 100)
        : 0
    };
  });

  const skillStats = skills.map((skill) => {
    const roadmap = skillRoadmaps[skill.id];
    const modules = roadmap?.modules || [];

    const concepts = modules.flatMap(
      (module, moduleIndex) =>
        (module.concepts || []).map((concept, conceptIndex) => {
          const conceptId =
            `${skill.id}-${moduleIndex}-${conceptIndex}`;

          const scheduledTask = studyTimetable.find(
            (task) => task.conceptId === conceptId
          );

          return getStatus(
            skillConceptStatuses[conceptId] ??
            scheduledTask?.status
          );
        })
    );

    const completed = concepts.filter(
      (status) => status === "Completed"
    ).length;

    return {
      name: skill.name,
      total: concepts.length,
      completed,
      progress: concepts.length
        ? Math.round((completed / concepts.length) * 100)
        : 0
    };
  });

  const completedTasks = studyTimetable.filter(
    (task) => task.status === "Completed"
  ).length;

  const pendingTasks = studyTimetable.filter(
    (task) => task.status === "Pending"
  ).length;

  const revisionTasks = studyTimetable.filter(
    (task) => task.status === "Needs Revision"
  ).length;

  const totalMinutes = studyTimetable.reduce(
    (total, task) => total + Number(task.duration || 0),
    0
  );

  const completedMinutes = studyTimetable
    .filter((task) => task.status === "Completed")
    .reduce(
      (total, task) => total + Number(task.duration || 0),
      0
    );

  const totalTopics = subjectStats.reduce(
    (total, item) => total + item.total, 0
  );

  const completedTopics = subjectStats.reduce(
    (total, item) => total + item.completed, 0
  );

  const totalConcepts = skillStats.reduce(
    (total, item) => total + item.total, 0
  );

  const completedConcepts = skillStats.reduce(
    (total, item) => total + item.completed, 0
  );

  const overallTotal = totalTopics + totalConcepts;
  const overallCompleted = completedTopics + completedConcepts;

  const overallProgress = overallTotal
    ? Math.round((overallCompleted / overallTotal) * 100)
    : 0;

  return (
    <section className="subjects-page analytics-page">

      <div className="page-heading">
        <div>
          <span className="motivation-label">
            YOUR LEARNING PERFORMANCE
          </span>
          <h1>Analytics</h1>
          <p>Track your study progress and learning achievements.</p>
        </div>
      </div>

      {/* OVERALL PROGRESS */}

      <div className="panel analytics-overview">
        <div>
          <span className="analytics-label">OVERALL LEARNING PROGRESS</span>
          <h2>{overallProgress}%</h2>
          <p>
            {overallCompleted} of {overallTotal} topics and concepts completed
          </p>
        </div>

        <div className="analytics-main-progress">
          <div style={{ width: `${overallProgress}%` }} />
        </div>
      </div>

      {/* STATISTICS */}

      <div className="analytics-stat-grid">

        <div className="panel analytics-stat">
          <span>Completed Tasks</span>
          <h2>{completedTasks}</h2>
        </div>

        <div className="panel analytics-stat">
          <span>Pending Tasks</span>
          <h2>{pendingTasks}</h2>
        </div>

        <div className="panel analytics-stat">
          <span>Needs Revision</span>
          <h2>{revisionTasks}</h2>
        </div>

        <div className="panel analytics-stat">
          <span>Planned Study Hours</span>
          <h2>{(totalMinutes / 60).toFixed(1)} hrs</h2>
        </div>

        <div className="panel analytics-stat">
          <span>Completed Study Hours</span>
          <h2>{(completedMinutes / 60).toFixed(1)} hrs</h2>
        </div>

      </div>

      {/* SUBJECT PROGRESS */}

      <div className="panel analytics-section">
        <h2>Subject-wise Progress</h2>

        {subjectStats.length === 0 ? (
          <p>No subjects added yet.</p>
        ) : (
          subjectStats.map((subject, index) => (
            <div className="analytics-progress-item" key={index}>
              <div className="analytics-progress-heading">
                <strong>{subject.name}</strong>
                <span>
                  {subject.completed}/{subject.total} completed · {subject.progress}%
                </span>
              </div>

              <div className="analytics-progress-track">
                <div style={{ width: `${subject.progress}%` }} />
              </div>
            </div>
          ))
        )}
      </div>

      {/* SKILL PROGRESS */}

      <div className="panel analytics-section">
        <h2>Skill-wise Progress</h2>

        {skillStats.length === 0 ? (
          <p>No skills added yet.</p>
        ) : (
          skillStats.map((skill, index) => (
            <div className="analytics-progress-item" key={index}>
              <div className="analytics-progress-heading">
                <strong>{skill.name}</strong>
                <span>
                  {skill.completed}/{skill.total} completed · {skill.progress}%
                </span>
              </div>

              <div className="analytics-progress-track">
                <div style={{ width: `${skill.progress}%` }} />
              </div>
            </div>
          ))
        )}
      </div>

    </section>
  );

})()}
{activePage === "Settings" && (
  <section className="subjects-page">
    <div className="page-heading">
      <div>
        <span className="motivation-label">PERSONALIZE YOUR WORKSPACE</span>
        <h1>Settings</h1>
        <p>Manage your study preferences and availability.</p>
      </div>
    </div>

    <div className="panel">
      <div className="panel-heading">
        <div>
          <div className="modal-icon">
            <Clock size={23} />
          </div>
          <h2>Study Availability</h2>
          <p>Choose when you are available to study.</p>
        </div>

        <button
          className="primary-btn"
          onClick={() => setShowAvailabilityForm(true)}
        >
          <Pencil size={16} />
          Edit Availability
        </button>
      </div>

    <div className="settings-availability-details">

  <div className="availability-info-card">
    <strong>Available Days</strong>
    <p>
      {availability.days.join(", ") || "Not selected"}
    </p>
  </div>

  <div className="availability-info-card">
    <strong>Study Timings</strong>

    <div className="availability-time-list">
      {availability.timeWindows.length > 0 ? (
        availability.timeWindows.map((window, index) => (
          <span key={index} className="availability-time-pill">
            <Clock size={14} />
            {window.start} – {window.end}
          </span>
        ))
      ) : (
        <p>No study timings added yet.</p>
      )}
    </div>
  </div>

</div>
    </div>
  </section>
)}

<footer>

          Made for your learning journey · PLANOVA © 2026
        </footer>
        

      </main>

      {/* CREATE SEMESTER POPUP */}
      {/* ADD SKILL POPUP */}

{showSkillForm && (
  <div
    className="modal-overlay"
    onClick={() => setShowSkillForm(false)}
  >
    <div
      className="semester-modal"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="modal-top">
        <div className="modal-icon">
          <Brain size={24} />
        </div>

        <button
          className="close-modal"
          onClick={() => setShowSkillForm(false)}
        >
          <X size={20} />
        </button>
      </div>

      <h2>Add a Skill</h2>
      <p>Build your technical skills alongside your academics.</p>

      <label>Skill Name</label>
      <input
        type="text"
        placeholder="Example: Python, SQL, React"
        value={skillName}
        onChange={(e) => setSkillName(e.target.value)}
      />

      <label style={{ marginTop: "16px" }}>Current Level</label>
      <select
        value={currentLevel}
        onChange={(e) => setCurrentLevel(e.target.value)}
      >
        <option>Beginner</option>
        <option>Intermediate</option>
        <option>Advanced</option>
      </select>

      <label style={{ marginTop: "16px" }}>Target Level</label>
      <select
        value={targetLevel}
        onChange={(e) => setTargetLevel(e.target.value)}
      >
        <option>Beginner</option>
        <option>Intermediate</option>
        <option>Advanced</option>
      </select>

      <div className="modal-actions">
        <button
          className="cancel-btn"
          onClick={() => setShowSkillForm(false)}
        >
          Cancel
        </button>

        <button className="primary-btn" onClick={saveSkill}>
          Save Skill
        </button>
      </div>
    </div>
  </div>
)}

{/* SET AVAILABILITY POPUP */}

{showAvailabilityForm && (
  <div
    className="modal-overlay"
    onClick={() => setShowAvailabilityForm(false)}
  >
    <div
      className="semester-modal availability-modal"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="modal-top">
        <div className="modal-icon">
          <Clock size={24} />
        </div>

        <button
          className="close-modal"
          onClick={() => setShowAvailabilityForm(false)}
        >
          <X size={20} />
        </button>
      </div>

      <h2>Study Availability</h2>
      <p>Choose your preferred study schedule.</p>

      <label>Available Days</label>

      <div className="availability-days">
        {[
          "Monday", "Tuesday", "Wednesday",
          "Thursday", "Friday", "Saturday", "Sunday"
        ].map((day) => (
          <label className="availability-day" key={day}>
            <input
              type="checkbox"
              checked={availability.days.includes(day)}
              onChange={(e) => {
                setAvailability((prev) => ({
                  ...prev,
                  days: e.target.checked
                    ? [...prev.days, day]
                    : prev.days.filter((item) => item !== day)
                }));
              }}
            />
            <span>{day}</span>
          </label>
        ))}
      </div>

    

     
<label className="availability-field-label">
  Daily Study Time Windows
</label>

<div className="availability-windows">
  {availability.timeWindows.map((window, index) => (
    <div className="availability-window-row" key={window.id}>
      <span>Session {index + 1}</span>

      <input
        type="time"
        value={window.start}
        onChange={(e) => {
          setAvailability((prev) => ({
            ...prev,
            timeWindows: prev.timeWindows.map((item) =>
              item.id === window.id
                ? { ...item, start: e.target.value }
                : item
            )
          }));
        }}
      />

      <span>to</span>

      <input
        type="time"
        value={window.end}
        onChange={(e) => {
          setAvailability((prev) => ({
            ...prev,
            timeWindows: prev.timeWindows.map((item) =>
              item.id === window.id
                ? { ...item, end: e.target.value }
                : item
            )
          }));
        }}
      />

      <button
        type="button"
        className="cancel-btn"
        onClick={() => {
          setAvailability((prev) => ({
            ...prev,
            timeWindows: prev.timeWindows.filter(
              (item) => item.id !== window.id
            )
          }));
        }}
      >
        Remove
      </button>
    </div>
  ))}

  <button
    type="button"
    className="primary-btn"
    onClick={() => {
      setAvailability((prev) => ({
        ...prev,
        timeWindows: [
          ...prev.timeWindows,
          {
            id: Date.now(),
            start: "06:00",
            end: "08:00"
          }
        ]
      }));
    }}
  >
    + Add Time Window
  </button>
</div>

      <div className="modal-actions availability-actions">
        <button
          className="cancel-btn"
          onClick={() => setShowAvailabilityForm(false)}
        >
          Cancel
        </button>

        <button
          className="primary-btn"
          onClick={() => {
            if (availability.days.length === 0) {
              alert("Please select at least one day.");
              return;
            }
            setShowAvailabilityForm(false);
            alert("Study availability saved!");
          }}
        >
          Save Availability
        </button>
      </div>
    </div>
  </div>
)}

      {showSemesterForm && (
        <div
          className="modal-overlay"
          onClick={() => setShowSemesterForm(false)}
        >
          <div
            className="semester-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-top">
              <div className="modal-icon">
                <CalendarDays size={24} />
              </div>

              <button
                className="close-modal"
                onClick={() => setShowSemesterForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <h2>Create Your Semester</h2>
            <p>Let's organize your academic journey.</p>

            <label>Semester Name</label>

            <input
              type="text"
              placeholder="Example: Semester 3"
              value={semesterName}
              onChange={(e) => setSemesterName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") saveSemester();
              }}
              autoFocus
            />

            <div className="modal-actions">
              <button
                className="cancel-btn"
                onClick={() => setShowSemesterForm(false)}
              >
                Cancel
              </button>

              <button className="primary-btn" onClick={saveSemester}>
                Save Semester
              </button>
            </div>
          </div>
        </div>
      )}
      <input
  type="file"
  id="syllabusFile"
  accept="application/pdf"
  style={{ display: "none" }}
  onChange={handleSyllabusUpload}
/>
      {/* ADD SUBJECT POPUP */}

      {showSubjectForm && (
        <div
          className="modal-overlay"
          onClick={() => setShowSubjectForm(false)}
        >
          <div
            className="semester-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-top">
              <div className="modal-icon">
                <BookOpen size={24} />
              </div>

              <button
                className="close-modal"
                onClick={() => setShowSubjectForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <h2>{editingSubjectId !== null ? "Edit Subject" : "Add a Subject"}</h2>
            <p>Add a subject to your current semester.</p>

            <label>Subject Name</label>
            <input
              type="text"
              placeholder="Example: Data Structures"
              value={subjectName}
              onChange={(e) => setSubjectName(e.target.value)}
            />

            <label style={{ marginTop: "16px" }}>Subject Code</label>
            <input
              type="text"
              placeholder="Example: 22CS301"
              value={subjectCode}
              onChange={(e) => setSubjectCode(e.target.value)}
            />

            <label style={{ marginTop: "16px" }}>Number of Units</label>
            <input
              type="number"
              min="1"
              max="20"
              value={unitCount}
              onChange={(e) => setUnitCount(e.target.value)}
            />

            <div className="modal-actions">
              <button
                className="cancel-btn"
                onClick={() => setShowSubjectForm(false)}
              >
                Cancel
              </button>

              <button className="primary-btn" onClick={saveSubject}>
  {editingSubjectId !== null ? "Update Subject" : "Save Subject"}
</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
export default App;
