
import React, { useState, useEffect } from 'react';
import { UserProfile, HealthAssessment, RiskLevel } from './types';
import { analyzeSymptoms } from './services/geminiService';
import MedicalDisclaimer from './components/MedicalDisclaimer';
import RiskMeter from './components/RiskMeter';
import ConditionChart from './components/ConditionChart';

type Page = 'profile' | 'symptoms' | 'report';

const SYMPTOM_CATEGORIES = [
  {
    name: 'General',
    items: ['Fever', 'Fatigue', 'Chills', 'Weight loss', 'Night sweats', 'Dizziness']
  },
  {
    name: 'Respiratory',
    items: ['Cough', 'Shortness of breath', 'Wheezing', 'Sore throat', 'Runny nose', 'Chest tightness']
  },
  {
    name: 'Digestive',
    items: ['Nausea', 'Vomiting', 'Diarrhea', 'Constipation', 'Abdominal pain', 'Bloating', 'Heartburn']
  },
  {
    name: 'Neurological',
    items: ['Headache', 'Numbness', 'Confusion', 'Vision changes', 'Seizures', 'Memory loss']
  },
  {
    name: 'Musculoskeletal',
    items: ['Muscle ache', 'Joint pain', 'Back pain', 'Stiffness', 'Swelling']
  },
  {
    name: 'Skin & Allergy',
    items: ['Rash', 'Itching', 'Hives', 'Dryness', 'Redness']
  }
];

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('profile');
  const [loading, setLoading] = useState(false);
  const [selectedSymptoms, setSelectedSymptoms] = useState<Set<string>>(new Set());
  const [additionalDetails, setAdditionalDetails] = useState('');
  const [profile, setProfile] = useState<UserProfile>({
    age: 30,
    gender: 'Male',
    medicalHistory: ''
  });
  const [assessment, setAssessment] = useState<HealthAssessment | null>(null);
  const [history, setHistory] = useState<HealthAssessment[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('health_guardian_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  const toggleSymptom = (symptom: string) => {
    const next = new Set(selectedSymptoms);
    if (next.has(symptom)) {
      next.delete(symptom);
    } else {
      next.add(symptom);
    }
    setSelectedSymptoms(next);
  };

  const handleAnalyze = async () => {
    const symptomsString = Array.from(selectedSymptoms).join(', ');
    const combinedSymptoms = `${symptomsString}. ${additionalDetails}`.trim();

    if (!combinedSymptoms || (selectedSymptoms.size === 0 && !additionalDetails.trim())) {
      alert("Please select at least one symptom or provide details.");
      return;
    }

    setLoading(true);
    setCurrentPage('report'); // Navigate early to show loading in report view
    try {
      const result = await analyzeSymptoms(combinedSymptoms, profile);
      setAssessment(result);
      const newHistory = [result, ...history].slice(0, 10);
      setHistory(newHistory);
      localStorage.setItem('health_guardian_history', JSON.stringify(newHistory));
    } catch (err) {
      console.error(err);
      alert("An error occurred during analysis. Returning to symptoms.");
      setCurrentPage('symptoms');
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('health_guardian_history');
  };

  const renderProgress = () => {
    const steps: { id: Page; label: string }[] = [
      { id: 'profile', label: '1. Profile' },
      { id: 'symptoms', label: '2. Check-up' },
      { id: 'report', label: '3. Results' }
    ];
    return (
      <div className="flex items-center justify-center space-x-4 mb-8">
        {steps.map((step, idx) => (
          <React.Fragment key={step.id}>
            <div className={`flex items-center space-x-2 transition-all duration-300 ${currentPage === step.id ? 'opacity-100 scale-105' : 'opacity-40'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${currentPage === step.id ? 'bg-blue-600 text-white shadow-lg' : 'bg-slate-200 text-slate-600'}`}>
                {idx + 1}
              </div>
              <span className={`text-sm font-bold ${currentPage === step.id ? 'text-slate-900' : 'text-slate-500'}`}>{step.label}</span>
            </div>
            {idx < steps.length - 1 && <div className="h-0.5 w-8 bg-slate-200"></div>}
          </React.Fragment>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Health<span className="text-blue-600">Guardian</span></h1>
          </div>
          <div className="text-xs font-bold text-slate-400 uppercase tracking-widest hidden sm:block">AI Medical Predictor</div>
        </div>
      </header>

      <main className="flex-grow max-w-4xl mx-auto w-full px-4 py-8">
        <MedicalDisclaimer />
        
        {renderProgress()}

        <div className="relative min-h-[500px]">
          {/* Page 1: Profile */}
          {currentPage === 'profile' && (
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm animate-in fade-in slide-in-from-right-4 duration-300">
              <h2 className="text-2xl font-black text-slate-900 mb-6">Patient Profile</h2>
              <p className="text-slate-500 mb-8">Tell us a bit about yourself to help the AI provide accurate risk assessments.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2 tracking-widest">Age</label>
                  <input 
                    type="number" 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-lg font-medium focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    value={profile.age}
                    onChange={(e) => setProfile({...profile, age: parseInt(e.target.value) || 0})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2 tracking-widest">Gender</label>
                  <select 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-lg font-medium focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    value={profile.gender}
                    onChange={(e) => setProfile({...profile, gender: e.target.value})}
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>

              <div className="mb-10">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2 tracking-widest">Medical History</label>
                <textarea 
                  className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-base focus:ring-2 focus:ring-blue-500 outline-none h-32 resize-none transition-all"
                  placeholder="Mention chronic conditions (e.g., Diabetes, Hypertension), allergies, or recent surgeries..."
                  value={profile.medicalHistory}
                  onChange={(e) => setProfile({...profile, medicalHistory: e.target.value})}
                ></textarea>
              </div>

              <button 
                onClick={() => setCurrentPage('symptoms')}
                className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold shadow-xl shadow-blue-100 flex items-center justify-center space-x-2 group transition-all"
              >
                <span>Continue to Check-up</span>
                <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
            </div>
          )}

          {/* Page 2: Symptoms */}
          {currentPage === 'symptoms' && (
            <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-black text-slate-900">Symptom Selector</h2>
                  <p className="text-slate-500">Select what you are feeling right now.</p>
                </div>
                <div className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-black uppercase tracking-widest">
                  {selectedSymptoms.size} Selected
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                {SYMPTOM_CATEGORIES.map((cat) => (
                  <div key={cat.name}>
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 border-b border-slate-100 pb-1">{cat.name}</h3>
                    <div className="flex flex-wrap gap-2">
                      {cat.items.map((item) => (
                        <button
                          key={item}
                          onClick={() => toggleSymptom(item)}
                          className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all duration-200
                            ${selectedSymptoms.has(item) 
                              ? 'bg-blue-600 border-blue-600 text-white shadow-md' 
                              : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'}
                          `}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mb-8">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2 tracking-widest">Additional Details</label>
                <textarea 
                  className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-base focus:ring-2 focus:ring-blue-500 outline-none h-24 resize-none transition-all"
                  placeholder="Tell us about the severity, duration, or any other details..."
                  value={additionalDetails}
                  onChange={(e) => setAdditionalDetails(e.target.value)}
                ></textarea>
              </div>

              <div className="flex space-x-4">
                <button 
                  onClick={() => setCurrentPage('profile')}
                  className="flex-1 py-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-2xl font-bold transition-all"
                >
                  Back
                </button>
                <button 
                  onClick={handleAnalyze}
                  className="flex-[2] py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold shadow-xl shadow-blue-100 flex items-center justify-center space-x-2 transition-all"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                  </svg>
                  <span>Generate AI Report</span>
                </button>
              </div>
            </div>
          )}

          {/* Page 3: Report */}
          {currentPage === 'report' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              {loading ? (
                <div className="bg-white rounded-3xl p-16 border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center">
                  <div className="relative w-20 h-20 mb-8">
                    <div className="absolute inset-0 border-4 border-blue-100 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
                  </div>
                  <h2 className="text-2xl font-black text-slate-900 mb-2">Analyzing Health Vectors</h2>
                  <p className="text-slate-400">Our AI is cross-referencing your symptoms with potential conditions...</p>
                </div>
              ) : assessment ? (
                <>
                  <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
                    <div className="p-8 md:p-12 border-b border-slate-100 flex flex-col md:flex-row items-center justify-between gap-8">
                      <div className="flex-1 text-center md:text-left">
                        <span className="inline-block px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-black uppercase tracking-widest mb-4">Final Report</span>
                        <h2 className="text-4xl font-black text-slate-900 mb-4">Your Assessment</h2>
                        <p className="text-slate-600 leading-relaxed text-lg">{assessment.summary}</p>
                      </div>
                      <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100">
                        <RiskMeter level={assessment.riskLevel} score={assessment.urgencyScore} />
                      </div>
                    </div>

                    <div className="p-8 md:p-12 grid grid-cols-1 md:grid-cols-2 gap-12">
                      <div className="space-y-8">
                        <div>
                          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Probable Conditions</h3>
                          <ConditionChart conditions={assessment.conditions} />
                        </div>
                        <div className="space-y-3">
                          {assessment.conditions.map((c, i) => (
                            <div key={i} className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                              <div className="flex justify-between mb-1">
                                <span className="font-bold text-slate-800">{c.name}</span>
                                <span className="text-blue-600 font-bold">{Math.round(c.probability * 100)}%</span>
                              </div>
                              <p className="text-xs text-slate-500 italic">{c.description}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-8">
                        <div>
                          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Next Steps</h3>
                          <div className="space-y-3">
                            {assessment.nextSteps.map((step, i) => (
                              <div key={i} className="flex items-start p-4 bg-emerald-50 text-emerald-800 rounded-2xl border border-emerald-100 text-sm font-medium">
                                <svg className="w-5 h-5 mr-3 text-emerald-500 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                {step}
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Wellness Advice</h3>
                          <div className="grid grid-cols-1 gap-3">
                            {assessment.lifestyleTips.map((tip, i) => (
                              <div key={i} className="p-4 bg-purple-50 text-purple-800 rounded-2xl border border-purple-100 text-sm">
                                {tip}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* History Section on Report Page */}
                  {history.length > 1 && (
                    <div className="bg-slate-200 rounded-3xl p-8">
                      <div className="flex justify-between items-center mb-6">
                        <h3 className="font-black text-slate-800 uppercase text-xs tracking-widest">Recent Report History</h3>
                        <button onClick={clearHistory} className="text-xs font-bold text-slate-500 hover:text-red-500">Clear All</button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {history.slice(1).map((item) => (
                          <div key={item.id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-300/50">
                            <div className="flex justify-between items-start mb-2">
                              <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                                item.riskLevel === RiskLevel.CRITICAL ? 'bg-red-100 text-red-600' : 
                                item.riskLevel === RiskLevel.HIGH ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'
                              }`}>
                                {item.riskLevel}
                              </span>
                              <span className="text-[10px] text-slate-400">{new Date(item.timestamp).toLocaleDateString()}</span>
                            </div>
                            <p className="text-xs font-bold text-slate-800 line-clamp-2">{item.symptoms}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex space-x-4 pt-4">
                    <button 
                      onClick={() => {
                        setAssessment(null);
                        setSelectedSymptoms(new Set());
                        setAdditionalDetails('');
                        setCurrentPage('profile');
                      }}
                      className="flex-1 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold shadow-xl shadow-blue-100 transition-all"
                    >
                      Start New Check-up
                    </button>
                  </div>
                </>
              ) : (
                <div className="bg-white rounded-3xl p-16 border border-slate-200 shadow-sm text-center">
                  <p className="text-slate-400">No report available. Please complete the check-up steps.</p>
                  <button onClick={() => setCurrentPage('profile')} className="mt-4 text-blue-600 font-bold">Return to Profile</button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <footer className="bg-slate-900 text-slate-400 py-16 mt-16">
        <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-12 text-center md:text-left">
          <div>
            <div className="flex items-center justify-center md:justify-start space-x-2 mb-6">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h1 className="text-xl font-bold text-white tracking-tight">Health Guardian</h1>
            </div>
            <p className="text-sm leading-relaxed">Protecting your health with the precision of AI and the care of the Guardian algorithm.</p>
          </div>
          <div className="md:col-span-2">
            <h4 className="text-white font-black text-xs uppercase tracking-widest mb-6 border-b border-slate-800 pb-2">Medical Disclaimer</h4>
            <p className="text-xs leading-relaxed italic opacity-70">
              AI Health Guardian utilizes Google Gemini 3 Pro for symptom analysis. This service is purely educational and does not constitute medical advice or a formal diagnosis. 
              Data is stored locally on your device and is not shared with third parties. In case of emergency, always consult a medical professional or call 911 immediately.
            </p>
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-4 border-t border-slate-800 mt-12 pt-8 text-center text-[10px] uppercase tracking-widest font-black opacity-40">
          &copy; {new Date().getFullYear()} Guardian Intelligence Labs
        </div>
      </footer>
    </div>
  );
};

export default App;
