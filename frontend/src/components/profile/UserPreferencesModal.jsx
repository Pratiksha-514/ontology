import React, { useState, useEffect } from 'react';
import { 
  X, 
  Save, 
  User, 
  MapPin, 
  Utensils, 
  Volume2, 
  DollarSign, 
  Activity, 
  Check,
  GraduationCap,
  Building2,
  Laptop,
  Bike,
  Sparkles,
  BookOpen,
  Clock,
  HeartPulse,
  Home,
  Mail,
  Award,
  Layers
} from 'lucide-react';

export const UserPreferencesModal = ({ isOpen, onClose, userProfile, onSaveProfile }) => {
  const [activeTab, setActiveTab] = useState('context'); // 'context', 'academic', 'personal'
  const [formData, setFormData] = useState({
    // Academic & Identity
    full_name: 'Pratiksha Mule',
    email: 'pratiksha.mule@jspm.edu.in',
    university: 'JSPM University Pune',
    department: 'Computer Science & Engineering',
    specialization: 'AI & Data Engineering',
    project_title: 'Ontology-Based Context Awareness Using Generative AI',
    academic_year: 'Final Year (B.Tech CSE)',
    student_id: 'JSPM-2023-CSE-042',
    cgpa: '8.75 CGPA',

    // Lifestyle & Physical
    residence_status: 'Campus Resident (Hostel Block B)',
    commute_mode: 'Two-Wheeler',
    device_type: 'Laptop (Requires WiFi & Power)',
    study_style: 'Silent Individual Carrel',
    health_notes: 'Ergonomic Lumbar Seating',

    // Dynamic Context Constraints
    time_availability: 'Free 2-Hour Slot Between Classes',
    current_location: 'JSPMCampus',
    dietary_preference: 'PrefVegetarian',
    budget_preference: 'PrefLowBudget',
    ambient_preference: 'PrefQuiet',
    current_activity: 'ActStudy',
  });

  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setFormData({
        full_name: userProfile.full_name || 'Pratiksha Mule',
        email: userProfile.email || 'pratiksha.mule@jspm.edu.in',
        university: userProfile.university || 'JSPM University Pune',
        department: userProfile.department || 'Computer Science & Engineering',
        specialization: userProfile.specialization || 'AI & Data Engineering',
        project_title: userProfile.project_title || 'Ontology-Based Context Awareness Using Generative AI',
        academic_year: userProfile.academic_year || 'Final Year (B.Tech CSE)',
        student_id: userProfile.student_id || 'JSPM-2023-CSE-042',
        cgpa: userProfile.cgpa || '8.75 CGPA',
        residence_status: userProfile.residence_status || 'Campus Resident (Hostel Block B)',
        commute_mode: userProfile.commute_mode || 'Two-Wheeler',
        device_type: userProfile.device_type || 'Laptop (Requires WiFi & Power)',
        study_style: userProfile.study_style || 'Silent Individual Carrel',
        health_notes: userProfile.health_notes || 'Ergonomic Lumbar Seating',
        time_availability: userProfile.time_availability || 'Free 2-Hour Slot Between Classes',
        current_location: userProfile.current_location || 'JSPMCampus',
        dietary_preference: userProfile.dietary_preference || 'PrefVegetarian',
        budget_preference: userProfile.budget_preference || 'PrefLowBudget',
        ambient_preference: userProfile.ambient_preference || 'PrefQuiet',
        current_activity: userProfile.current_activity || 'ActStudy',
      });
    }
  }, [userProfile]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveProfile(formData);
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/90">
          <div className="flex items-center space-x-2.5">
            <div className="h-10 w-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-600/20">
              <User className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-sm font-extrabold text-slate-900">Comprehensive Student Profile</h3>
                <span className="px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold text-[10px]">
                  Context Entity
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">
                Academic attributes, personal constraints & live semantic context
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 3 Tabs Selector */}
        <div className="px-5 pt-2 border-b border-slate-100 flex space-x-3 bg-white">
          <button
            type="button"
            onClick={() => setActiveTab('context')}
            className={`pb-2.5 text-xs font-bold border-b-2 flex items-center space-x-1.5 transition-all ${
              activeTab === 'context'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Active Context</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('academic')}
            className={`pb-2.5 text-xs font-bold border-b-2 flex items-center space-x-1.5 transition-all ${
              activeTab === 'academic'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            <span>Academic & Capstone</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('personal')}
            className={`pb-2.5 text-xs font-bold border-b-2 flex items-center space-x-1.5 transition-all ${
              activeTab === 'personal'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Lifestyle & Health</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 max-h-[70vh] overflow-y-auto space-y-4">
          {/* TAB 1: ACTIVE REAL-TIME CONTEXT */}
          {activeTab === 'context' && (
            <div className="space-y-3.5 animate-in fade-in duration-150">
              <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-100 text-[11px] text-indigo-900 font-medium leading-relaxed">
                ⚡ <strong>Real-Time Dynamic Constraints</strong>: These variables are fed into the OWL-RL reasoner to filter facilities for location proximity, dietary compliance, noise, and intent.
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 flex items-center space-x-1 mb-1">
                    <MapPin className="h-3 w-3 text-blue-600" />
                    <span>Current Location</span>
                  </label>
                  <select
                    value={formData.current_location}
                    onChange={(e) => setFormData({ ...formData, current_location: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 font-medium"
                  >
                    <option value="JSPMCampus">JSPM Campus</option>
                    <option value="Wagholi">Wagholi Area</option>
                    <option value="Kothrud">Kothrud Area</option>
                    <option value="Hinjawadi">Hinjawadi IT Park</option>
                    <option value="Pune">Pune Central</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 flex items-center space-x-1 mb-1">
                    <Utensils className="h-3 w-3 text-emerald-600" />
                    <span>Dietary Preference</span>
                  </label>
                  <select
                    value={formData.dietary_preference}
                    onChange={(e) => setFormData({ ...formData, dietary_preference: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 font-medium"
                  >
                    <option value="PrefVegetarian">Pure Vegetarian</option>
                    <option value="PrefVegan">Vegan (Plant-based)</option>
                    <option value="PrefNonVeg">Non-Vegetarian</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 flex items-center space-x-1 mb-1">
                    <Volume2 className="h-3 w-3 text-purple-600" />
                    <span>Ambient Noise Level</span>
                  </label>
                  <select
                    value={formData.ambient_preference}
                    onChange={(e) => setFormData({ ...formData, ambient_preference: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 font-medium"
                  >
                    <option value="PrefQuiet">Quiet & Silent Zone</option>
                    <option value="PrefLively">Lively & Social</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 flex items-center space-x-1 mb-1">
                    <DollarSign className="h-3 w-3 text-amber-600" />
                    <span>Budget Preference</span>
                  </label>
                  <select
                    value={formData.budget_preference}
                    onChange={(e) => setFormData({ ...formData, budget_preference: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 font-medium"
                  >
                    <option value="PrefLowBudget">Low / Student Friendly</option>
                    <option value="PrefMediumBudget">Moderate Cost</option>
                    <option value="PrefHighBudget">Premium / Fine Dining</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 flex items-center space-x-1 mb-1">
                    <Activity className="h-3 w-3 text-rose-600" />
                    <span>Active Intent / Activity</span>
                  </label>
                  <select
                    value={formData.current_activity}
                    onChange={(e) => setFormData({ ...formData, current_activity: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 font-medium"
                  >
                    <option value="ActStudy">Self Study & Exam Prep</option>
                    <option value="ActCoding">Coding & Project Work</option>
                    <option value="ActFitness">Gym & Fitness Workout</option>
                    <option value="ActHealthcare">Healthcare & Clinic Consultation</option>
                    <option value="ActDining">Food & Dining</option>
                    <option value="ActMeeting">Group Collaboration</option>
                    <option value="ActRelax">Break & Leisure</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 flex items-center space-x-1 mb-1">
                    <Clock className="h-3 w-3 text-indigo-600" />
                    <span>Available Time Slot</span>
                  </label>
                  <select
                    value={formData.time_availability}
                    onChange={(e) => setFormData({ ...formData, time_availability: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 font-medium"
                  >
                    <option value="Quick 30-Min Break">Quick 30-Min Break</option>
                    <option value="Free 2-Hour Slot Between Classes">Free 2-Hour Slot Between Classes</option>
                    <option value="Evening Post-Class">Evening Post-Class</option>
                    <option value="Full Weekend Free">Full Weekend Free</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ACADEMIC & CAPSTONE */}
          {activeTab === 'academic' && (
            <div className="space-y-3.5 animate-in fade-in duration-150">
              <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-100 text-[11px] text-blue-900 font-medium leading-relaxed">
                🎓 <strong>Institutional & Capstone Credentials</strong>: Represents your academic identity as a researcher/student in the JSPM University domain ontology.
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 flex items-center space-x-1 mb-1">
                    <Building2 className="h-3 w-3 text-indigo-600" />
                    <span>University Name</span>
                  </label>
                  <input
                    type="text"
                    value={formData.university}
                    onChange={(e) => setFormData({ ...formData, university: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 font-medium"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 flex items-center space-x-1 mb-1">
                    <GraduationCap className="h-3 w-3 text-indigo-600" />
                    <span>Department / Branch</span>
                  </label>
                  <input
                    type="text"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 flex items-center space-x-1 mb-1">
                    <BookOpen className="h-3 w-3 text-indigo-600" />
                    <span>Academic Year & Semester</span>
                  </label>
                  <input
                    type="text"
                    value={formData.academic_year}
                    onChange={(e) => setFormData({ ...formData, academic_year: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 font-medium"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 flex items-center space-x-1 mb-1">
                    <User className="h-3 w-3 text-indigo-600" />
                    <span>Student PRN / Roll No</span>
                  </label>
                  <input
                    type="text"
                    value={formData.student_id}
                    onChange={(e) => setFormData({ ...formData, student_id: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 flex items-center space-x-1 mb-1">
                    <Award className="h-3 w-3 text-indigo-600" />
                    <span>Specialization Track</span>
                  </label>
                  <select
                    value={formData.specialization}
                    onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 font-medium"
                  >
                    <option value="AI & Data Engineering">AI & Data Engineering</option>
                    <option value="Cloud & Systems">Cloud & Distributed Systems</option>
                    <option value="Cybersecurity">Cybersecurity & Forensics</option>
                    <option value="Full Stack Development">Full Stack Web Engineering</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 flex items-center space-x-1 mb-1">
                    <Award className="h-3 w-3 text-amber-500" />
                    <span>Cumulative CGPA</span>
                  </label>
                  <input
                    type="text"
                    value={formData.cgpa}
                    onChange={(e) => setFormData({ ...formData, cgpa: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Capstone Project Title
                </label>
                <input
                  type="text"
                  value={formData.project_title}
                  onChange={(e) => setFormData({ ...formData, project_title: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 font-medium"
                />
              </div>
            </div>
          )}

          {/* TAB 3: LIFESTYLE, HEALTH & WORK STYLE */}
          {activeTab === 'personal' && (
            <div className="space-y-3.5 animate-in fade-in duration-150">
              <div className="p-3 rounded-xl bg-purple-50/70 border border-purple-100 text-[11px] text-purple-900 font-medium leading-relaxed">
                👤 <strong>Personal & Physical Context</strong>: Captures commuting radius, hardware power requirements, study preferences, and health ergonomics.
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 flex items-center space-x-1 mb-1">
                    <User className="h-3 w-3 text-indigo-600" />
                    <span>Full Name</span>
                  </label>
                  <input
                    type="text"
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 font-medium"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 flex items-center space-x-1 mb-1">
                    <Mail className="h-3 w-3 text-indigo-600" />
                    <span>College Email</span>
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 flex items-center space-x-1 mb-1">
                    <Home className="h-3 w-3 text-indigo-600" />
                    <span>Campus Residence Status</span>
                  </label>
                  <select
                    value={formData.residence_status}
                    onChange={(e) => setFormData({ ...formData, residence_status: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 font-medium"
                  >
                    <option value="Campus Resident (Hostel Block B)">Campus Resident (Hostel Block B)</option>
                    <option value="Day Scholar (Wagholi Area)">Day Scholar (Wagholi Area)</option>
                    <option value="Commuter (Pune City)">Commuter (Pune City)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 flex items-center space-x-1 mb-1">
                    <Bike className="h-3 w-3 text-indigo-600" />
                    <span>Commute Vehicle</span>
                  </label>
                  <select
                    value={formData.commute_mode}
                    onChange={(e) => setFormData({ ...formData, commute_mode: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 font-medium"
                  >
                    <option value="Two-Wheeler">Two-Wheeler / Scooter</option>
                    <option value="Walking">Walking (Campus Resident)</option>
                    <option value="Campus Bus">Campus Shuttle Bus</option>
                    <option value="Public Transit">Public Transit / Auto</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 flex items-center space-x-1 mb-1">
                    <Laptop className="h-3 w-3 text-indigo-600" />
                    <span>Primary Work Device</span>
                  </label>
                  <select
                    value={formData.device_type}
                    onChange={(e) => setFormData({ ...formData, device_type: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 font-medium"
                  >
                    <option value="Laptop (Requires WiFi & Power)">Laptop (Requires WiFi & Power)</option>
                    <option value="Tablet / iPad">Tablet / iPad</option>
                    <option value="Smartphone Only">Smartphone Only</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 flex items-center space-x-1 mb-1">
                    <BookOpen className="h-3 w-3 text-indigo-600" />
                    <span>Study Space Preference</span>
                  </label>
                  <select
                    value={formData.study_style}
                    onChange={(e) => setFormData({ ...formData, study_style: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 font-medium"
                  >
                    <option value="Silent Individual Carrel">Silent Individual Carrel</option>
                    <option value="Collaborative Discussion Pod">Collaborative Discussion Pod</option>
                    <option value="High-Tech Lab Bench">High-Tech Lab Bench</option>
                    <option value="Outdoor Garden Seating">Outdoor Garden Seating</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 flex items-center space-x-1 mb-1">
                  <HeartPulse className="h-3 w-3 text-rose-500" />
                  <span>Ergonomic & Health Needs</span>
                </label>
                <select
                  value={formData.health_notes}
                  onChange={(e) => setFormData({ ...formData, health_notes: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600 font-medium"
                >
                  <option value="Ergonomic Lumbar Seating">Ergonomic Lumbar Seating (Lower Back Support)</option>
                  <option value="Ground Floor / Elevator Accessible">Ground Floor / Elevator Accessible</option>
                  <option value="Standard Ergonomic Desk">Standard Ergonomic Desk</option>
                </select>
              </div>
            </div>
          )}

          {/* Modal Footer */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[10px] text-slate-400 font-medium">
              Persisted across SQLite & Ontology RDF Triples
            </span>
            <div className="flex space-x-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 flex items-center space-x-1.5 shadow-md shadow-indigo-600/20 transition-all"
              >
                {isSaved ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
                <span>{isSaved ? 'Updated!' : 'Save Profile'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
