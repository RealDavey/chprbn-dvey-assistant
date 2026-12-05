import React, { useEffect, useState } from 'react';
import { Patient, Conversation } from '../types';
import { FileText, Plus, Search, Calendar, User as UserIcon, X, Loader2, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import clsx from 'clsx';

export default function PatientRecords() {
  const [activeTab, setActiveTab] = useState<'patients' | 'conversations'>('patients');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({ name: '', age: '', gender: 'Male', symptoms: '' });

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      fetch('/api/patients').then(res => res.json()),
      fetch('/api/conversations').then(res => res.json())
    ])
    .then(([patientsData, conversationsData]) => {
      setPatients(patientsData);
      setConversations(conversationsData);
      setLoading(false);
    })
    .catch(err => {
      console.error(err);
      setLoading(false);
    });
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    const newPatient = {
      name: formData.name,
      age: parseInt(formData.age),
      gender: formData.gender,
      symptoms: formData.symptoms.split(',').map(s => s.trim()).filter(Boolean),
      notes: ''
    };

    try {
      await fetch('/api/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPatient)
      });
      setShowModal(false);
      setFormData({ name: '', age: '', gender: 'Male', symptoms: '' });
      fetchData();
    } catch (err) {
      console.error(err);
    }
    setSaving(false);
  };

  const filteredPatients = patients.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.symptoms.some(s => s.toLowerCase().includes(search.toLowerCase()))
  );

  const filteredConversations = conversations.filter(c => 
    c.title.toLowerCase().includes(search.toLowerCase()) || 
    c.messages.some(m => m.content.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="h-full flex flex-col relative bg-white/40">
      <div className="p-4 md:px-8 md:pt-8 pb-4 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-primary flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Records
          </h2>
          {activeTab === 'patients' && (
            <button 
              onClick={() => setShowModal(true)}
              className="bg-primary text-white p-2 md:px-4 md:py-2 rounded-xl flex items-center gap-2 hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
            >
              <Plus className="w-5 h-5" />
              <span className="hidden md:inline text-sm font-medium uppercase tracking-wider">New Patient</span>
            </button>
          )}
        </div>
        
        <div className="flex gap-2 p-1 bg-white rounded-xl border border-primary/10 shadow-sm w-fit">
          <button
            onClick={() => setActiveTab('patients')}
            className={clsx(
              "px-4 py-2 rounded-lg text-sm font-medium transition-colors",
              activeTab === 'patients' ? "bg-primary/10 text-primary" : "text-dark/60 hover:text-dark hover:bg-dark/5"
            )}
          >
            Patients
          </button>
          <button
            onClick={() => setActiveTab('conversations')}
            className={clsx(
              "px-4 py-2 rounded-lg text-sm font-medium transition-colors",
              activeTab === 'conversations' ? "bg-primary/10 text-primary" : "text-dark/60 hover:text-dark hover:bg-dark/5"
            )}
          >
            Saved Consultations
          </button>
        </div>
      </div>

      <div className="px-4 md:px-8 pb-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark/40" />
          <input
            type="text"
            placeholder={`Search ${activeTab === 'patients' ? 'patients' : 'conversations'}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white rounded-2xl border border-primary/10 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-sm shadow-sm font-medium"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 md:px-8 pb-8 space-y-4">
        {loading ? (
          <div className="text-center py-10 text-dark/50 flex flex-col items-center justify-center h-40">
            <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
            <p className="text-sm font-medium">Loading records...</p>
          </div>
        ) : activeTab === 'patients' ? (
          filteredPatients.length === 0 ? (
            <div className="text-center py-10 text-dark/50 bg-white rounded-2xl border border-dashed border-primary/20">
              <p className="text-sm font-medium">No patient records found.</p>
            </div>
          ) : (
            filteredPatients.map((patient, i) => (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                key={patient.id}
                className="bg-white p-5 rounded-2xl border border-primary/10 shadow-sm hover:border-primary/30 cursor-pointer transition-colors"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-accent text-dark flex items-center justify-center shrink-0 border border-primary/10">
                      <UserIcon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-dark text-lg">{patient.name}</h3>
                      <div className="text-xs font-semibold text-primary uppercase tracking-wider flex items-center gap-2 mt-1">
                        <span>{patient.age} Y/O</span>
                        <span className="w-1 h-1 rounded-full bg-primary/30"></span>
                        <span>{patient.gender}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-[10px] font-bold text-dark/40 flex items-center gap-1 shrink-0 uppercase tracking-widest bg-gray-50 px-2 py-1 rounded-md border border-gray-100">
                    <Calendar className="w-3.5 h-3.5" />
                    {format(new Date(patient.createdAt), 'MMM d, yyyy')}
                  </div>
                </div>
                
                <div className="mt-2">
                  <div className="flex flex-wrap gap-2">
                    {patient.symptoms.map((symptom, idx) => (
                      <span key={idx} className="px-3 py-1 bg-background text-primary text-[10px] font-bold uppercase tracking-wider rounded-lg border border-accent">
                        {symptom}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))
          )
        ) : (
          filteredConversations.length === 0 ? (
            <div className="text-center py-10 text-dark/50 bg-white rounded-2xl border border-dashed border-primary/20">
              <p className="text-sm font-medium">No saved consultations found.</p>
            </div>
          ) : (
            filteredConversations.map((conv, i) => (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                key={conv.id}
                className="bg-white p-5 rounded-2xl border border-primary/10 shadow-sm hover:border-primary/30 cursor-pointer transition-colors flex flex-col gap-3"
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 border border-primary/20">
                      <MessageSquare className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-dark text-lg">{conv.title}</h3>
                      <div className="text-xs font-medium text-dark/60 mt-1">
                        {conv.messages.length} messages
                      </div>
                    </div>
                  </div>
                  <div className="text-[10px] font-bold text-dark/40 flex items-center gap-1 shrink-0 uppercase tracking-widest bg-gray-50 px-2 py-1 rounded-md border border-gray-100">
                    <Calendar className="w-3.5 h-3.5" />
                    {format(new Date(conv.createdAt), 'MMM d, yyyy h:mm a')}
                  </div>
                </div>
              </motion.div>
            ))
          )
        )}
      </div>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark/20 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col max-h-full"
            >
              <div className="p-4 border-b border-dark/5 flex justify-between items-center bg-gray-50 shrink-0">
                <h3 className="font-bold text-dark">Log Patient Record</h3>
                <button onClick={() => setShowModal(false)} className="p-1 hover:bg-dark/5 rounded-lg text-dark/50">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4 overflow-y-auto">
                <form id="patient-form" onSubmit={handleSave} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-dark/70 mb-1">Patient Name</label>
                    <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} type="text" className="w-full px-3 py-2 rounded-lg border border-dark/10 focus:ring-2 focus:ring-primary outline-none text-sm" placeholder="e.g. John Doe" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-dark/70 mb-1">Age</label>
                      <input required value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})} type="number" min="0" className="w-full px-3 py-2 rounded-lg border border-dark/10 focus:ring-2 focus:ring-primary outline-none text-sm" placeholder="e.g. 45" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-dark/70 mb-1">Gender</label>
                      <select value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value})} className="w-full px-3 py-2 rounded-lg border border-dark/10 focus:ring-2 focus:ring-primary outline-none text-sm bg-white">
                        <option>Male</option>
                        <option>Female</option>
                        <option>Other</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-dark/70 mb-1">Symptoms (comma separated)</label>
                    <textarea required value={formData.symptoms} onChange={e => setFormData({...formData, symptoms: e.target.value})} className="w-full px-3 py-2 rounded-lg border border-dark/10 focus:ring-2 focus:ring-primary outline-none text-sm min-h-[80px]" placeholder="e.g. Headache, Fever, Nausea" />
                  </div>
                </form>
              </div>
              <div className="p-4 border-t border-dark/5 bg-gray-50 flex justify-end gap-2 shrink-0">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-sm font-medium text-dark/70 hover:bg-dark/5 rounded-lg transition-colors">Cancel</button>
                <button type="submit" form="patient-form" disabled={saving} className="px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-primary/90 rounded-lg transition-colors flex items-center gap-2">
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save Record
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
