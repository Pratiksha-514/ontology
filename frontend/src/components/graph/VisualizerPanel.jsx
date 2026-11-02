import React, { useState, useEffect } from 'react';
import { 
  Map, 
  Network, 
  MapPin, 
  Navigation, 
  ExternalLink, 
  Star, 
  Clock, 
  Utensils, 
  Volume2, 
  CheckCircle2, 
  Compass, 
  RefreshCw,
  BookOpen,
  Sparkles,
  Brain,
  HelpCircle,
  ArrowRight,
  ShieldCheck,
  Layers,
  Cpu
} from 'lucide-react';
import { KnowledgeGraph } from './KnowledgeGraph';

// Coordinates and details for facilities
const FACILITY_MAP_DATA = {
  GreenLeafCafe: {
    name: "Green Leaf Eco Café",
    category: "Pure Veg Garden Café",
    location: "Wagholi, Pune",
    mapQuery: "Green Leaf Cafe Wagholi Pune",
    rating: 4.6,
    distance: "1.2 km from Campus",
    timing: "08:30 AM - 09:30 PM",
    ambience: "Quiet & Study Friendly",
    diet: "Pure Vegetarian & Vegan",
    desc: "Serene garden dining offering organic vegetarian bowls, sandwiches, and artisanal tea with high-speed WiFi."
  },
  CentralLibrary: {
    name: "Central University Library",
    category: "Academic Study Center",
    location: "JSPM University Campus, Wagholi, Pune",
    mapQuery: "JSPM University Wagholi Pune",
    rating: 4.8,
    distance: "On Campus (Building A)",
    timing: "08:00 AM - 10:00 PM",
    ambience: "Silent Study Zone",
    diet: "Academic Facility",
    desc: "Silent reading halls with academic repositories, individual study pods, digital archives, and fast WiFi."
  },
  InnovationLab: {
    name: "AI & Robotics Innovation Center",
    category: "Project & Tech Hub",
    location: "JSPM University Campus, Wagholi, Pune",
    mapQuery: "JSPM University Wagholi Pune",
    rating: 4.9,
    distance: "On Campus (Tech Block)",
    timing: "24 Hours Open",
    ambience: "Quiet & Project Collaborative",
    diet: "Computing Facility",
    desc: "Advanced computing lab equipped with GPU workstations, development benches, and collaborative breakout zones."
  },
  CampusBistro: {
    name: "Campus Food Plaza & Bistro",
    category: "Student Dining Center",
    location: "JSPM University Campus, Wagholi, Pune",
    mapQuery: "JSPM University Campus Pune",
    rating: 4.2,
    distance: "On Campus (Student Activity Center)",
    timing: "07:30 AM - 10:00 PM",
    ambience: "Lively & Social",
    diet: "Vegetarian & Multi-Cuisine",
    desc: "Energetic campus food court serving quick vegetarian thalis, snacks, breakfast, and refreshments."
  },
  BawarchiSpices: {
    name: "Bawarchi Pure Veg Dining",
    category: "Traditional Veg Restaurant",
    location: "Kothrud, Pune",
    mapQuery: "Bawarchi Pure Veg Kothrud Pune",
    rating: 4.5,
    distance: "Kothrud Area, Pune",
    timing: "11:00 AM - 11:00 PM",
    ambience: "Lively Family Dining",
    diet: "100% Pure Vegetarian",
    desc: "Famous for authentic Maharashtrian and North Indian vegetarian thalis and quick student meals."
  },
  TechHavenCoworking: {
    name: "TechHaven Co-working Hub",
    category: "Professional Workspace",
    location: "Hinjawadi IT Park, Pune",
    mapQuery: "Hinjawadi Phase 1 Pune",
    rating: 4.7,
    distance: "Hinjawadi IT Park",
    timing: "09:00 AM - 09:00 PM",
    ambience: "Quiet & Professional",
    diet: "Workspace Hub",
    desc: "Ergonomic workstations with fiber-optic internet, conference rooms, and silent coding pods."
  },
  CultFitWagholi: {
    name: "Cult.fit Wagholi (Gym & Fitness)",
    category: "Premium Fitness Center & Gym",
    location: "Wagholi, Pune",
    mapQuery: "Cult Fit Wagholi Pune",
    rating: 4.7,
    distance: "1.4 km from Campus",
    timing: "06:00 AM - 10:00 PM",
    ambience: "Energetic & High Intensity",
    diet: "Fitness Center",
    desc: "Premier fitness gym equipped with Olympic weights, crossfit arena, cardio machines, and certified personal trainers."
  },
  JSPMSportsComplex: {
    name: "JSPM Sports Pavilion & Gym",
    category: "On-Campus Gymnasium",
    location: "JSPM University Campus, Wagholi, Pune",
    mapQuery: "JSPM University Wagholi Pune",
    rating: 4.6,
    distance: "On Campus (Sports Complex)",
    timing: "06:00 AM - 09:00 PM",
    ambience: "Active Collegiate Gym",
    diet: "Campus Sports Center",
    desc: "Collegiate gymnasium with comprehensive weight training machines, free weights, cardio treadmills, and indoor courts."
  },
  GoldGymKothrud: {
    name: "Gold's Gym Kothrud",
    category: "Elite Bodybuilding & Fitness",
    location: "Kothrud, Pune",
    mapQuery: "Golds Gym Kothrud Pune",
    rating: 4.8,
    distance: "Kothrud Area, Pune",
    timing: "05:30 AM - 10:30 PM",
    ambience: "High-Energy Bodybuilding Arena",
    diet: "Elite Fitness Center",
    desc: "World-class fitness facility with heavy weightlifting equipment, resistance machines, sauna, and expert bodybuilding coaches."
  },
  JSPMHealthCenter: {
    name: "JSPM Health & Wellness Center",
    category: "Campus Medical & Health Clinic",
    location: "JSPM University Campus, Wagholi, Pune",
    mapQuery: "JSPM University Wagholi Pune",
    rating: 4.8,
    distance: "On Campus (Student Health Block)",
    timing: "08:00 AM - 08:00 PM",
    ambience: "Quiet & Medical Care",
    diet: "Healthcare Center",
    desc: "Collegiate health clinic offering physician consultations, posture/backpain physiotherapy, and first-aid. Free for students."
  },
  LifelineHospitalWagholi: {
    name: "Lifeline Multispeciality Hospital",
    category: "24/7 Hospital & Spine Care",
    location: "Wagholi, Pune",
    mapQuery: "Lifeline Hospital Wagholi Pune",
    rating: 4.7,
    distance: "1.8 km from Campus (Wagholi)",
    timing: "24 Hours Open (Emergency)",
    ambience: "Hospital & Medical Care",
    diet: "Multispeciality Hospital",
    desc: "Comprehensive hospital with 24/7 emergency care, orthopedic consultations, spine specialists, and pharmacy."
  }
};

export const VisualizerPanel = ({ graphData, onRefresh, isLoading }) => {
  const [activeTab, setActiveTab] = useState('map'); // 'map', 'graph', 'guide'

  // Auto-switch to Help/Guide tab if user asks conceptual or understanding questions
  useEffect(() => {
    if (graphData?.stats?.intent === 'concept_explanation') {
      setActiveTab('guide');
    }
  }, [graphData?.stats?.intent]);

  // Detect active recommended facility from graph data (null if non-facility query like recipe/coding)
  const activeFacilityKey = graphData?.stats?.active_facility;
  const facility = activeFacilityKey ? (FACILITY_MAP_DATA[activeFacilityKey] || null) : null;

  // Google Maps embed URL
  const encodedQuery = facility ? encodeURIComponent(facility.mapQuery) : '';
  const mapEmbedUrl = facility ? `https://maps.google.com/maps?q=${encodedQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed` : '';
  const directionsUrl = facility ? `https://www.google.com/maps/dir/?api=1&destination=${encodedQuery}` : '';

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm relative">
      {/* Top Header with Tab Switcher */}
      <div className="p-3 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between shrink-0 z-10">
        <div className="flex items-center space-x-2">
          {/* View Mode Toggle: 3 Modes */}
          <div className="flex items-center bg-white p-1 rounded-xl border border-slate-200 shadow-2xs">
            <button
              onClick={() => setActiveTab('map')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'map'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Map className="h-3.5 w-3.5" />
              <span>Google Map</span>
            </button>

            <button
              onClick={() => setActiveTab('graph')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'graph'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Network className="h-3.5 w-3.5" />
              <span>Reasoning Path</span>
            </button>

            <button
              onClick={() => setActiveTab('guide')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'guide'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Help & Understanding</span>
            </button>
          </div>
        </div>

        {/* Refresh / Reset Button */}
        <button
          onClick={onRefresh}
          disabled={isLoading}
          className="p-1.5 px-2.5 rounded-lg bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200 text-xs font-semibold flex items-center space-x-1 shadow-2xs transition-all"
          title="Reset Visualization"
        >
          <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`} />
          <span className="text-[11px]">Reset</span>
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 w-full h-full relative overflow-hidden">
        {/* OPTION 1: INTERACTIVE GOOGLE MAP VIEW */}
        {activeTab === 'map' && (
          facility ? (
            <div className="w-full h-full relative flex flex-col">
              {/* Embedded Live Google Map */}
              <div className="flex-1 w-full relative">
                <iframe
                  title="Google Map Location"
                  src={mapEmbedUrl}
                  className="w-full h-full border-0"
                  loading="lazy"
                  allowFullScreen
                />

                {/* Floating Top Pill */}
                <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-slate-200/90 shadow-md text-xs font-bold text-slate-800 flex items-center space-x-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>Context Location: {facility.location}</span>
                </div>
              </div>

              {/* Bottom Facility Highlight Card */}
              <div className="p-4 bg-white border-t border-slate-200/90 shadow-lg shrink-0 flex flex-col md:flex-row md:items-center justify-between gap-3 animate-in fade-in slide-in-from-bottom-2">
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-700 text-[10px] font-extrabold uppercase tracking-wider">
                      {facility.category}
                    </span>
                    <div className="flex items-center text-amber-500 font-bold text-xs space-x-1">
                      <Star className="h-3.5 w-3.5 fill-current" />
                      <span>{facility.rating}</span>
                    </div>
                    <span className="text-[11px] text-slate-400">•</span>
                    <span className="text-[11px] text-emerald-600 font-bold">{facility.distance}</span>
                  </div>

                  <h3 className="text-sm font-extrabold text-slate-900 truncate">
                    {facility.name}
                  </h3>

                  <p className="text-[11px] text-slate-500 font-medium line-clamp-1">
                    {facility.desc}
                  </p>

                  {/* Tags */}
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-[10px] font-semibold">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 flex items-center space-x-1">
                      <Clock className="h-3 w-3 text-slate-400" />
                      <span>{facility.timing}</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 flex items-center space-x-1">
                      <Utensils className="h-3 w-3 text-emerald-500" />
                      <span>{facility.diet}</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 flex items-center space-x-1">
                      <Volume2 className="h-3 w-3 text-purple-500" />
                      <span>{facility.ambience}</span>
                    </span>
                  </div>
                </div>

                {/* Action Button: Get Directions */}
                <div className="shrink-0 flex items-center space-x-2">
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/20 flex items-center space-x-1.5 transition-all"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    <span>Open in Google Maps</span>
                    <ExternalLink className="h-3 w-3 opacity-75 ml-0.5" />
                  </a>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-slate-50/50 space-y-4">
              <div className="h-14 w-14 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shadow-xs">
                <Sparkles className="h-7 w-7" />
              </div>
              <div className="space-y-1.5 max-w-md">
                <h3 className="font-extrabold text-slate-900 text-sm">
                  Conversational / Knowledge Inquiry
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed font-medium">
                  This query (recipe, coding help, or general advice) did not require a physical map location. The AI contextualized your answer based on your active student profile.
                </p>
              </div>
              <div className="flex space-x-3 pt-2">
                <button
                  onClick={() => setActiveTab('graph')}
                  className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all flex items-center space-x-1.5"
                >
                  <Network className="h-3.5 w-3.5" />
                  <span>View Reasoning Path</span>
                </button>
                <button
                  onClick={() => setActiveTab('guide')}
                  className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-bold shadow-2xs transition-all flex items-center space-x-1.5"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Open Help Guide</span>
                </button>
              </div>
            </div>
          )
        )}

        {/* OPTION 2: ONTOLOGY REASONING PATHWAY (REACT FLOW) */}
        {activeTab === 'graph' && (
          <div className="w-full h-full relative">
            <KnowledgeGraph
              graphData={graphData}
              onRefresh={onRefresh}
              isLoading={isLoading}
            />
          </div>
        )}

        {/* OPTION 3: CLEAR HELP & UNDERSTANDING EXPLAINER */}
        {activeTab === 'guide' && (
          <div className="w-full h-full overflow-y-auto p-5 bg-slate-50/50 space-y-4">
            {/* Header Banner */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-600 text-white shadow-md">
              <div className="flex items-center space-x-2 text-indigo-200 text-xs font-bold uppercase tracking-wider mb-1">
                <Sparkles className="h-4 w-4 text-amber-300" />
                <span>ContextAI System Guide & Concept Explainer</span>
              </div>
              <h2 className="text-base font-extrabold text-white">
                How Ontology & Context Awareness Work Together
              </h2>
              <p className="text-xs text-indigo-100 mt-1 leading-relaxed">
                Learn the core concepts behind this project, from W3C OWL 2 Knowledge Graphs to deductive semantic reasoning and grounded Generative AI.
              </p>
            </div>

            {/* 4 Essential Concepts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {/* Concept 1 */}
              <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-2">
                <div className="flex items-center space-x-2">
                  <div className="h-7 w-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs">
                    1
                  </div>
                  <h3 className="font-extrabold text-slate-900 text-xs">What is an Ontology?</h3>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
                  An <strong>Ontology</strong> (built in <code>OWL 2</code> & <code>RDF</code>) is a formal, machine-readable knowledge base. Instead of simple text, it defines formal Classes (<code>User</code>, <code>Location</code>, <code>Activity</code>, <code>FacilityEntity</code>) and relationships (<code>locatedIn</code>, <code>suitableFor</code>).
                </p>
                <div className="p-2 rounded-lg bg-blue-50/60 border border-blue-100 text-[10px] text-blue-800 font-mono">
                  Example: :JSPMSportsComplex a :FitnessFacility ; :locatedIn :JSPMCampus .
                </div>
              </div>

              {/* Concept 2 */}
              <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-2">
                <div className="flex items-center space-x-2">
                  <div className="h-7 w-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xs">
                    2
                  </div>
                  <h3 className="font-extrabold text-slate-900 text-xs">What is Context Awareness?</h3>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
                  <strong>Context Awareness</strong> allows the AI to sense and adapt to your current conditions (your identity, location, dietary preferences, and current activity) without you having to retype them in every question.
                </p>
                <div className="p-2 rounded-lg bg-emerald-50/60 border border-emerald-100 text-[10px] text-emerald-800 font-medium">
                  🎯 Result: Asking <em>"Where to eat?"</em> automatically knows you prefer <strong>Vegetarian</strong> near <strong>Campus</strong>!
                </div>
              </div>

              {/* Concept 3 */}
              <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-2">
                <div className="flex items-center space-x-2">
                  <div className="h-7 w-7 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center font-bold text-xs">
                    3
                  </div>
                  <h3 className="font-extrabold text-slate-900 text-xs">Deductive Reasoning (OWL-RL)</h3>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
                  Our system applies logical inference rules:
                  <br />• <strong>Spatial Transitivity</strong>: If <em>JSPM Campus</em> is inside <em>Wagholi</em> and <em>Wagholi</em> is inside <em>Pune</em>, it logically deduces that campus places are inside Pune!
                  <br />• <strong>Rule Constraint Scoring</strong>: Scores match suitability out of 100%.
                </p>
              </div>

              {/* Concept 4 */}
              <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-2">
                <div className="flex items-center space-x-2">
                  <div className="h-7 w-7 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center font-bold text-xs">
                    4
                  </div>
                  <h3 className="font-extrabold text-slate-900 text-xs">Grounded Generative AI</h3>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
                  Standard LLMs often hallucinate false locations. In <strong>ContextAI</strong>, Google Gemini is strictly fed verified facts from our RDF graph. This guarantees 100% truthful, explainable recommendations.
                </p>
              </div>
            </div>

            {/* How to Use Step-by-Step Card */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
              <h3 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider flex items-center space-x-2 text-indigo-600">
                <Compass className="h-4 w-4" />
                <span>How to Use ContextAI Step-by-Step</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-[10px] font-extrabold text-indigo-600 uppercase">Step 1</span>
                  <h4 className="text-xs font-bold text-slate-800">Speak or Type</h4>
                  <p className="text-[11px] text-slate-500 font-medium">
                    Click the Microphone icon or type any question like <em>"Best gym near me"</em> or <em>"Quiet place to study"</em>.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-[10px] font-extrabold text-indigo-600 uppercase">Step 2</span>
                  <h4 className="text-xs font-bold text-slate-800">Change Your Context</h4>
                  <p className="text-[11px] text-slate-500 font-medium">
                    Click <strong>"Change My Context"</strong> in the top header to change location to <em>Kothrud</em> or diet to <em>Vegan</em> and see how the AI adapts.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-[10px] font-extrabold text-indigo-600 uppercase">Step 3</span>
                  <h4 className="text-xs font-bold text-slate-800">Explore Right Panel</h4>
                  <p className="text-[11px] text-slate-500 font-medium">
                    Toggle between <strong>Google Map</strong> (directions), <strong>Reasoning Path</strong> (flowchart), and <strong>Help Guide</strong>!
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

