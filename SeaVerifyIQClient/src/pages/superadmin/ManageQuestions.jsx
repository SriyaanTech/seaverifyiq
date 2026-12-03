import React, { useState, useEffect } from 'react';
import { apiUrl } from '../../../URL.js';
import SuperAdminSideBar from '../../components/SuperAdminSideBar';
import SuperAdminTopBar from '../../components/SuperAdminTopBar';

export default function ManageQuestions() {
  const [activeTab, setActiveTab] = useState('questions'); // 'questions' or 'ranks'
  const [rankList, setRankList] = useState([]);
  const [loadingRanks, setLoadingRanks] = useState(true);
  const [publishing, setPublishing] = useState(false);

  // Form States
  const [newRankText, setNewRankText] = useState('');
  const [questionForm, setQuestionForm] = useState({
    rankId: '',
    questionText: '',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    correctOption: 'A'
  });

  const fetchActiveRanks = async () => {
    setLoadingRanks(true);
    try {
      const response = await fetch(`${apiUrl}/superadmin/get-ranks`);
      const data = await response.json();
      if (response.ok && data.success) {
        setRankList(data.ranks);
        if (data.ranks.length > 0) {
          setQuestionForm(prev => ({ ...prev, rankId: data.ranks[0].rank_id }));
        }
      }
    } catch (err) {
      console.error("Error synchronizing active qualification metadata maps:", err);
    } finally {
      setLoadingRanks(false);
    }
  };

  useEffect(() => {
    fetchActiveRanks();
  }, []);

  const handleRankSubmit = async (e) => {
    e.preventDefault();
    if (!newRankText.trim()) return;
    setPublishing(true);

    try {
      const response = await fetch(`${apiUrl}/superadmin/add-rank`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rankText: newRankText })
      });
      const data = await response.json();

      if (response.ok && data.success) {
        alert("New maritime tier endorsement added successfully!");
        setNewRankText('');
        await fetchActiveRanks();
      } else {
        alert(data.error || "Failed inserting custom rank row configuration.");
      }
    } catch (err) {
      console.error(err);
      alert("Network exception uploading parameters.");
    } finally {
      setPublishing(false);
    }
  };

  const handleQuestionSubmit = async (e) => {
    e.preventDefault();
    if (!questionForm.rankId) {
      alert("Please select a target rank capacity configuration index first.");
      return;
    }
    setPublishing(true);

    try {
      const response = await fetch(`${apiUrl}/superadmin/add-question`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rank_id: questionForm.rankId,
          questionText: questionForm.questionText,
          optionA: questionForm.optionA,
          optionB: questionForm.optionB,
          optionC: questionForm.optionC,
          optionD: questionForm.optionD,
          correctOption: questionForm.correctOption
        })
      });
      const data = await response.json();

      if (response.ok && data.success) {
        alert("Mock quiz evaluation field published successfully!");
        setQuestionForm(prev => ({
          ...prev,
          questionText: '',
          optionA: '',
          optionB: '',
          optionC: '',
          optionD: '',
          correctOption: 'A'
        }));
      } else {
        alert(data.error || "Failed registering context items.");
      }
    } catch (err) {
      console.error(err);
      alert("Network transmission timeout adding question logs.");
    } finally {
      setPublishing(false);
    }
  };

  return (
    // <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      {/* <SuperAdminSideBar /> */}

      <SuperAdminTopBar />

      <div className="flex-grow-1 d-flex flex-column" style={{ overflowY: 'auto', height: '100vh' }}>
        <div className="p-4 p-md-5 mx-auto w-100" style={{ maxWidth: '850px' }}>
          
          <div className="mb-4 text-start">
            <h2 className="fw-bold text-dark m-0" style={{ color: '#1e293b', fontSize: '26px' }}>Manage Mock Test Engine</h2>
            <p className="text-muted small m-0 mt-1">Configure systemic validation tiers and drop randomized diagnostic questions directly into candidate pathways.</p>
          </div>

          {/* Toggle Tabs */}
          <div className="d-flex border-bottom border-light mb-4 gap-2">
            <button 
              type="button"
              onClick={() => setActiveTab('questions')} 
              className={`btn btn-sm pb-2.5 px-3 fw-bold rounded-0 shadow-none border-bottom ${activeTab === 'questions' ? 'text-danger border-danger border-2' : 'text-secondary border-transparent'}`}
              style={{ fontSize: '14px', background: 'none' }}
            >
              <i className="bi bi-patch-question-fill me-2"></i> 1. Manage Test Questions
            </button>
            <button 
              type="button"
              onClick={() => setActiveTab('ranks')} 
              className={`btn btn-sm pb-2.5 px-3 fw-bold rounded-0 shadow-none border-bottom ${activeTab === 'ranks' ? 'text-danger border-danger border-2' : 'text-secondary border-transparent'}`}
              style={{ fontSize: '14px', background: 'none' }}
            >
              <i className="bi bi-diagram-3-fill me-2"></i> 2. Manage Endorsement Ranks
            </button>
          </div>

          {/* QUESTIONS RENDERING CONTAINER */}
          {activeTab === 'questions' && (
            <div className="card border-0 shadow-sm p-4 rounded-4 bg-white text-start">
              <h5 className="fw-bold text-dark mb-3" style={{ fontSize: '15px' }}>Publish New MCQ Field</h5>
              
              {loadingRanks ? (
                <div className="text-center py-4 text-muted small">
                  <span className="spinner-border spinner-border-sm me-2 text-danger"></span>Compiling linked dropdown capacity selectors...
                </div>
              ) : rankList.length === 0 ? (
                <div className="alert alert-warning border-0 text-warning bg-warning bg-opacity-10 rounded-3 small p-3">
                  <i className="bi bi-exclamation-triangle-fill me-2"></i> No active maritime ranks indexed. Please switch to the <strong>"Manage Endorsement Ranks"</strong> track to generate indices first!
                </div>
              ) : (
                <form onSubmit={handleQuestionSubmit} className="d-flex flex-column gap-3 small">
                  <div>
                    <label className="fw-bold text-secondary mb-1.5" style={{ fontSize: '13px' }}>Target Endorsement Capacity Rank</label>
                    <select 
                      value={questionForm.rankId} 
                      onChange={e => setQuestionForm({ ...questionForm, rankId: e.target.value })} 
                      className="form-select form-select-sm py-2 rounded-3 shadow-none fw-semibold text-dark"
                      required
                    >
                      {rankList.map(rank => (
                        <option key={rank.rank_id} value={rank.rank_id}>
                          [ID: {rank.rank_id}] — {rank.rank_text}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="fw-bold text-secondary mb-1.5" style={{ fontSize: '13px' }}>Question Text</label>
                    <textarea value={questionForm.questionText} onChange={e => setQuestionForm({...questionForm, questionText: e.target.value})} className="form-control form-control-sm py-2 rounded-3 shadow-none text-dark" rows="3" placeholder="Enter professional vetting question instructions string..." required />
                  </div>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="fw-bold text-secondary mb-1" style={{ fontSize: '12px' }}>Option A</label>
                      <input type="text" value={questionForm.optionA} onChange={e => setQuestionForm({...questionForm, optionA: e.target.value})} className="form-control form-control-sm py-2 rounded-3 shadow-none text-dark" required />
                    </div>
                    <div className="col-md-6">
                      <label className="fw-bold text-secondary mb-1" style={{ fontSize: '12px' }}>Option B</label>
                      <input type="text" value={questionForm.optionB} onChange={e => setQuestionForm({...questionForm, optionB: e.target.value})} className="form-control form-control-sm py-2 rounded-3 shadow-none text-dark" required />
                    </div>
                    <div className="col-md-6">
                      <label className="fw-bold text-secondary mb-1" style={{ fontSize: '12px' }}>Option C</label>
                      <input type="text" value={questionForm.optionC} onChange={e => setQuestionForm({...questionForm, optionC: e.target.value})} className="form-control form-control-sm py-2 rounded-3 shadow-none text-dark" required />
                    </div>
                    <div className="col-md-6">
                      <label className="fw-bold text-secondary mb-1" style={{ fontSize: '12px' }}>Option D</label>
                      <input type="text" value={questionForm.optionD} onChange={e => setQuestionForm({...questionForm, optionD: e.target.value})} className="form-control form-control-sm py-2 rounded-3 shadow-none text-dark" required />
                    </div>
                  </div>

                  <div className="w-50">
                    <label className="fw-bold text-secondary mb-1.5" style={{ fontSize: '13px' }}>Correct Option Answer Key</label>
                    <select value={questionForm.correctOption} onChange={e => setQuestionForm({...questionForm, correctOption: e.target.value})} className="form-select form-select-sm py-2 rounded-3 shadow-none fw-bold text-primary">
                      <option value="A">OPTION A</option>
                      <option value="B">OPTION B</option>
                      <option value="C">OPTION C</option>
                      <option value="D">OPTION D</option>
                    </select>
                  </div>

                  <button type="submit" disabled={publishing} className="btn btn-sm btn-danger py-2 px-4 mt-3 rounded-3 fw-bold align-self-start shadow-sm" style={{ backgroundColor: '#dc2626', border: 'none' }}>
                    {publishing ? <><span className="spinner-border spinner-border-sm me-2"></span>Publishing...</> : 'Save & Publish Question'}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* RANKS RENDERING CONTAINER */}
          {activeTab === 'ranks' && (
            <div className="d-flex flex-column gap-4 text-start">
              <div className="card border-0 shadow-sm p-4 rounded-4 bg-white">
                <h5 className="fw-bold text-dark mb-1" style={{ fontSize: '15px' }}>Register New Endorsement Tier</h5>
                <p className="text-muted small mb-3">Append customized STCW regulations textual metrics keys onto relational rows matrices.</p>
                
                <form onSubmit={handleRankSubmit} className="d-flex gap-2 align-items-end small">
                  <div className="flex-grow-1">
                    <label className="fw-bold text-secondary mb-1.5" style={{ fontSize: '12px' }}>Full Capacity Text Heading String</label>
                    <input type="text" value={newRankText} onChange={e => setNewRankText(e.target.value)} className="form-control form-control-sm py-2 rounded-3 shadow-none text-dark" placeholder="e.g., II/1 OOW, Unlimited Tonnage, Unlimited Area" required />
                  </div>
                  <button type="submit" disabled={publishing} className="btn btn-sm btn-primary py-2 px-4 rounded-3 fw-bold shadow-sm" style={{ backgroundColor: '#2563eb', border: 'none', height: '38px' }}>
                    {publishing ? 'Processing...' : 'Add Rank Index'}
                  </button>
                </form>
              </div>

              <div className="card border-0 shadow-sm p-4 rounded-4 bg-white">
                <h5 className="fw-bold text-dark mb-3" style={{ fontSize: '15px' }}>Active Registered Ranks Matrix ({rankList.length})</h5>
                {loadingRanks ? (
                  <div className="text-center py-2 text-muted small"><span className="spinner-border spinner-border-sm me-2"></span>Compiling list...</div>
                ) : rankList.length === 0 ? (
                  <div className="text-muted small py-2">No custom ranks indexed inside your database layers yet.</div>
                ) : (
                  <div className="table-responsive" style={{ maxHeight: '280px', overflowY: 'auto' }}>
                    <table className="table table-sm align-middle small m-0 text-nowrap">
                      <thead className="table-light text-muted fw-bold" style={{ fontSize: '12px' }}>
                        <tr>
                          <th className="py-2 px-3" style={{ width: '100px' }}>RANK ID</th>
                          <th className="py-2 px-3">CAPACITY ENDORSEMENT TEXT PARAMETER</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rankList.map((rank) => (
                          <tr key={rank.rank_id}>
                            <td className="py-2.5 px-3 font-monospace fw-bold text-primary">#{rank.rank_id}</td>
                            <td className="py-2.5 px-3 text-dark fw-medium">{rank.rank_text}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}