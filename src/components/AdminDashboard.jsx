import React, { useState } from 'react';
import { 
  User, LogOut, Database, AlertTriangle, ShieldAlert, 
  Trash2, Bell, CheckSquare, BarChart2, Flame, RefreshCw 
} from 'lucide-react';
import { calculateHoardingScore, getRiskLevel } from '../dbState';

export default function AdminDashboard({
  user,
  desks,
  users,
  violations,
  notifications,
  onResetDesk,
  onSendWarning,
  onTriggerPresenceCheck,
  onClearViolation,
  onLogout
}) {
  const [adminTab, setAdminTab] = useState('registry'); // registry, violations, reports
  const [warningText, setWarningText] = useState('');
  const [selectedStudentForWarning, setSelectedStudentForWarning] = useState('student_1');

  // Stats computation
  const totalDesks = desks.length;
  const occupiedCount = desks.filter(d => d.status === 'occupied').length;
  const awayCount = desks.filter(d => d.status === 'away').length;
  const availableCount = totalDesks - occupiedCount - awayCount;

  // Compile student risk details
  const studentRows = Object.values(users)
    .filter(u => u.role === 'student')
    .map(student => {
      const score = calculateHoardingScore(student.user_id, violations);
      const risk = getRiskLevel(score);
      
      // Check if student has active session
      const activeDesk = desks.find(d => d.currentUserId === student.user_id);
      
      return {
        ...student,
        score,
        risk,
        activeDeskId: activeDesk ? activeDesk.id : 'None',
        activeDeskStatus: activeDesk ? activeDesk.status : 'None'
      };
    });

  const handleSendCustomWarning = (e) => {
    e.preventDefault();
    if (!warningText.trim()) return;
    onSendWarning(selectedStudentForWarning, warningText);
    setWarningText('');
    alert(`Custom pinned note dispatched to ${users[selectedStudentForWarning]?.name}`);
  };

  return (
    <div className="open-book-shell">
      <div className="open-book-pages">
        {/* Spine divider */}
        <div className="open-book-spine" />

        {/* LEFT PAGE: Metrics, Charts, Violations List */}
        <div className="book-page book-page-left scrollbar-custom">
        <div className="paper-texture" />

        {/* Header */}
        <div className="flex justify-between items-start border-b-2 border-amber-900/10 pb-4 mb-5">
          <div>
            <h2 className="text-xl font-bold font-serif text-amber-900 flex items-center gap-2">
              <User className="text-[#4E342E]" size={20} />
              Librarian: {user.name}
            </h2>
            <p className="text-[10px] uppercase tracking-wider text-amber-900/60 font-semibold mt-0.5">
              🛡️ Library Desk Enforcement Console
            </p>
          </div>
          
          <button 
            className="btn-logout"
            onClick={onLogout}
          >
            <LogOut size={12} /> Exit Panel
          </button>
        </div>

        {/* Master stats row */}
        <div className="grid grid-cols-4 gap-2 mb-6">
          <div className="admin-stat-card card-free p-2.5 rounded-lg text-center">
            <span className="stat-number font-serif font-bold text-base block">{availableCount}</span>
            <span className="stat-label text-[8px] font-bold uppercase">Free</span>
          </div>
          <div className="admin-stat-card card-occupied p-2.5 rounded-lg text-center">
            <span className="stat-number font-serif font-bold text-base block">{occupiedCount}</span>
            <span className="stat-label text-[8px] font-bold uppercase">Occupied</span>
          </div>
          <div className="admin-stat-card card-away p-2.5 rounded-lg text-center">
            <span className="stat-number font-serif font-bold text-base block">{awayCount}</span>
            <span className="stat-label text-[8px] font-bold uppercase">Away</span>
          </div>
          <div className="admin-stat-card card-violations p-2.5 rounded-lg text-center">
            <span className="stat-number font-serif font-bold text-base block">{violations.length}</span>
            <span className="stat-label text-[8px] font-bold uppercase">Violations</span>
          </div>
        </div>

        {/* Tab Selection for left page bottom or right page */}
        <div className="mb-4 bg-amber-100/50 p-1.5 rounded flex gap-2">
          <button 
            className={`flex-1 py-1.5 rounded text-center text-[10px] uppercase font-bold transition-all btn-tab-registry ${adminTab === 'registry' ? 'active' : ''}`}
            onClick={() => setAdminTab('registry')}
          >
            Occupancy Registry
          </button>
          <button 
            className={`flex-1 py-1.5 rounded text-center text-[10px] uppercase font-bold transition-all btn-tab-violations ${adminTab === 'violations' ? 'active' : ''}`}
            onClick={() => setAdminTab('violations')}
          >
            Violations Feed
          </button>
          <button 
            className={`flex-1 py-1.5 rounded text-center text-[10px] uppercase font-bold transition-all btn-tab-reports ${adminTab === 'reports' ? 'active' : ''}`}
            onClick={() => setAdminTab('reports')}
          >
            Usage Analytics
          </button>
        </div>

        {/* Tab 1: Live Occupancy List */}
        {adminTab === 'registry' && (
          <div className="space-y-3">
            <h3 className="font-serif font-bold text-xs text-amber-900 uppercase tracking-wider border-b border-amber-900/10 pb-1 mb-2">
              📝 Active Seat Status List
            </h3>

            <div className="max-h-[280px] overflow-y-auto space-y-2 pr-1 text-[11px]">
              {desks.filter(d => d.status !== 'available').map(desk => {
                const student = studentRows.find(s => s.user_id === desk.currentUserId);
                
                return (
                  <div key={desk.id} className={`admin-registry-item ${desk.status === 'occupied' ? 'occupied-item' : 'away-item'} bg-white/60 p-2.5 rounded border border-amber-900/10 flex justify-between items-center shadow-sm`}>
                    <div>
                      <div className="font-bold font-serif text-amber-950">
                        🛋️ Desk {desk.id} — {desk.zone} (Floor {desk.floor})
                      </div>
                      <div className="text-[10px] text-amber-900/60 mt-0.5">
                        Occupant: <strong>{student?.name || 'Unknown'}</strong> ({student?.department})
                      </div>
                      <div className="text-[10px] mt-1 flex gap-2">
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold text-white uppercase ${desk.status === 'occupied' ? 'bg-rose-700' : 'bg-orange-600'}`}>
                          {desk.status}
                        </span>
                        {desk.status === 'away' && (
                          <span className="text-orange-800 font-bold font-mono">Away timer active</span>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-1">
                      <button 
                        className="btn-admin-verify"
                        onClick={() => {
                          onTriggerPresenceCheck(desk.id);
                          alert(`Presence audit prompt successfully sent to Student at Desk ${desk.id}.`);
                        }}
                        title="Force verification prompt to student"
                      >
                        ⚡ Verify
                      </button>
                      <button 
                        className="btn-admin-reset"
                        onClick={() => {
                          if (confirm(`Are you sure you want to forcibly release Desk ${desk.id}? This will end their session and apply a hoarding violation penalty.`)) {
                            onResetDesk(desk.id);
                            alert(`Desk ${desk.id} has been forcibly reset to Available.`);
                          }
                        }}
                        title="Force release desk booking"
                      >
                        Reset
                      </button>
                    </div>
                  </div>
                );
              })}
              {desks.filter(d => d.status !== 'available').length === 0 && (
                <div className="text-center font-serif italic text-amber-900/40 p-6 bg-amber-50/20 border border-dashed border-amber-900/10 rounded">
                  No active bookings in the library halls. All desks are currently vacant.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Violations Log */}
        {adminTab === 'violations' && (
          <div className="space-y-3">
            <h3 className="font-serif font-bold text-xs text-amber-900 uppercase tracking-wider border-b border-amber-900/10 pb-1 mb-2 flex justify-between items-center">
              <span>⚠️ Hoarding Violations Log</span>
              <span className="text-[9px] bg-rose-100 text-rose-800 px-2 py-0.5 rounded font-bold border border-rose-300">
                Action Required
              </span>
            </h3>

            <div className="max-h-[280px] overflow-y-auto space-y-2 pr-1 text-[10px]">
              {violations.map((v) => {
                const student = users[v.user_id];
                return (
                  <div key={v.violation_id} className="bg-rose-50/70 p-2.5 rounded border border-rose-900/10 flex justify-between items-start">
                    <div className="space-y-0.5">
                      <div className="font-serif font-bold text-rose-950">
                        🚨 {student?.name || 'Unknown User'}
                      </div>
                      <p className="text-amber-950"><strong>Reason:</strong> {v.reason}</p>
                      <div className="text-[9px] text-amber-900/60 mt-1">
                        Applied: {new Date(v.timestamp).toLocaleTimeString()} (+{v.score} pts)
                      </div>
                    </div>
                    
                    <button 
                      className="text-amber-900/60 hover:text-rose-700 p-1 hover:bg-rose-100 rounded"
                      onClick={() => onClearViolation(v.violation_id)}
                      title="Forgive violation / Remove"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                );
              })}
              {violations.length === 0 && (
                <div className="text-center font-serif text-amber-900/40 italic p-6">No violations recorded. Excellent fair seat usage streak.</div>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Analytics Reports */}
        {adminTab === 'reports' && (
          <div className="space-y-4">
            <h3 className="font-serif font-bold text-xs text-amber-900 uppercase tracking-wider border-b border-amber-900/10 pb-1 mb-2">
              📊 Library Capacity & Hourly Load
            </h3>

            {/* Custom SVG Line Chart illustrating occupancy rates */}
            <div className="bg-white/60 p-3 rounded border border-amber-900/10 shadow-sm tab-fade-in">
              <span className="font-bold text-[9px] text-amber-955 uppercase tracking-wider block mb-2 text-center">Average Seat Load by Time of Day</span>
              <svg viewBox="0 0 300 120" className="w-full h-auto">
                {/* Gridlines */}
                <line x1="20" y1="10" x2="290" y2="10" stroke="#eee" strokeWidth="1" />
                <line x1="20" y1="50" x2="290" y2="50" stroke="#eee" strokeWidth="1" />
                <line x1="20" y1="90" x2="290" y2="90" stroke="#eee" strokeWidth="1" />
                
                {/* Baseline */}
                <line x1="20" y1="100" x2="290" y2="100" stroke="#9e7e73" strokeWidth="1.5" />
                <line x1="20" y1="10" x2="20" y2="100" stroke="#9e7e73" strokeWidth="1.5" />

                {/* Occupancy Line Plot */}
                <path 
                  className="animated-path"
                  d="M20 95 Q 60 70, 100 40 T 180 20 T 240 50 T 290 85" 
                  fill="none" 
                  stroke="#4338ca" 
                  strokeWidth="2.5" 
                />
                
                {/* Area under curve */}
                <path 
                  className="animated-area"
                  d="M20 95 Q 60 70, 100 40 T 180 20 T 240 50 T 290 85 L 290 100 L 20 100 Z" 
                  fill="rgba(67, 56, 202, 0.08)" 
                />
                
                {/* Labels */}
                <text x="18" y="102" fontSize="6" fill="#5d4037" textAnchor="end">0%</text>
                <text x="18" y="52" fontSize="6" fill="#5d4037" textAnchor="end">50%</text>
                <text x="18" y="12" fontSize="6" fill="#5d4037" textAnchor="end">100%</text>

                <text x="20" y="112" fontSize="6" fill="#5d4037" textAnchor="middle">8am</text>
                <text x="100" y="112" fontSize="6" fill="#5d4037" textAnchor="middle">12pm</text>
                <text x="180" y="112" fontSize="6" fill="#5d4037" textAnchor="middle">4pm</text>
                <text x="290" y="112" fontSize="6" fill="#5d4037" textAnchor="middle">10pm</text>

                {/* peak hour note */}
                <circle cx="180" cy="20" r="3" fill="#D4AF37" className="pulse-dot" />
                <text x="180" y="12" fontSize="6" fontWeight="bold" fill="#4338ca" textAnchor="middle">Peak load: 88%</text>
              </svg>
            </div>

            {/* Density heatmap of zones */}
            <div className="bg-white/60 p-3 rounded border border-amber-900/10 shadow-sm text-[10px]">
              <span className="font-bold text-[9px] text-amber-950 uppercase tracking-wider block mb-2">Zone Inactivity & Abuse Rates</span>
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span>🔇 Silent Zone (Zone A / Floor 1):</span>
                  <span className="text-emerald-800 font-bold">Low abuse rate (3%)</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>🪟 Window Zone (Zone B / Floor 1):</span>
                  <span className="text-orange-700 font-bold">Medium abuse rate (18%)</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>👥 Group Study (Zone A & B):</span>
                  <span className="text-rose-800 font-bold">High abuse rate (34%)</span>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* RIGHT PAGE: Surveillance, Suspects registry, Warning dispatch */}
      <div className="book-page book-page-right scrollbar-custom">
        <div className="paper-texture" />

        <div className="book-page-right-content scrollbar-custom mt-2" style={{ top: '24px', bottom: '45px', left: '35px', right: '25px' }}>
          {/* Student Risk Surveillance list */}
          <div className="mb-6 mt-2">
            <h3 className="font-serif font-bold text-xs text-amber-900 border-b border-amber-900/10 pb-1.5 mb-3 uppercase tracking-wider">
              👤 Student Registry & Risk Auditing
            </h3>

            <div className="max-h-[220px] overflow-y-auto pr-1">
              <table className="w-full text-left text-[10px]">
                <thead>
                  <tr className="border-b border-amber-900/20 text-amber-955/60 uppercase font-semibold">
                    <th className="pb-1.5">Student</th>
                    <th className="pb-1.5">Active Desk</th>
                    <th className="pb-1.5 text-center">Hoarding Score</th>
                    <th className="pb-1.5 text-right">Risk Level</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-900/5">
                  {studentRows.map(row => (
                    <tr key={row.user_id} className={`admin-table-row ${row.risk.class === 'risk-high' ? 'risk-high-row font-semibold' : ''}`}>
                      <td className="py-2">
                        <div className="font-bold text-amber-955">{row.name}</div>
                        <div className="text-[8px] text-amber-900/60">{row.department}</div>
                      </td>
                      <td className="py-2">
                        {row.activeDeskId !== 'None' ? (
                          <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold text-white uppercase ${row.activeDeskStatus === 'occupied' ? 'bg-rose-800' : 'bg-orange-600'}`}>
                            Desk {row.activeDeskId}
                          </span>
                        ) : (
                          <span className="text-amber-955/40 font-serif italic">No booking</span>
                        )}
                      </td>
                      <td className="py-2 text-center font-bold font-mono text-amber-955">
                        {row.score}
                      </td>
                      <td className="py-2 text-right">
                        <span className="font-bold text-[8px] px-1.5 py-0.5 rounded border" style={{ color: row.risk.color, borderColor: row.risk.color }}>
                          {row.risk.label}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Warning Note Pinner dispatcher */}
          <div className="admin-warning-card p-4 rounded shadow-sm relative mt-4">
            <div className="absolute top-0 right-0 w-8 h-8 bg-amber-200/40 rounded-bl-full flex items-center justify-center pointer-events-none">
              <span>📌</span>
            </div>

            <h4 className="font-serif font-bold text-xs text-amber-900 uppercase tracking-wider mb-2 flex items-center gap-1">
              <Bell size={12} className="text-orange-700" /> Dispatch Pinned Warning Annotation
            </h4>
            
            <p className="text-[9px] text-amber-900/60 mb-3 leading-relaxed">
              Write a customized sticky-note alert that will pin itself instantly to the top left margin of the student's personal workbook.
            </p>

            <form onSubmit={handleSendCustomWarning} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1 text-[9px] font-semibold text-amber-955 uppercase">
                  <span>Select Target Student:</span>
                  <select 
                    className="bg-white border border-amber-900/20 p-1.5 rounded text-[10px]"
                    value={selectedStudentForWarning}
                    onChange={(e) => setSelectedStudentForWarning(e.target.value)}
                  >
                    {studentRows.map(s => (
                      <option key={s.user_id} value={s.user_id}>{s.name} ({s.activeDeskId !== 'None' ? `Desk ${s.activeDeskId}` : 'No seat'})</option>
                    ))}
                  </select>
                </label>
              </div>

              <textarea
                className="w-full bg-white border border-amber-900/20 p-2 rounded text-[10px] h-16 font-sans resize-none"
                placeholder="e.g. Please return to your desk. Our camera system detected that you left books on Desk A-14 during peak hours."
                value={warningText}
                onChange={(e) => setWarningText(e.target.value)}
              />

              <button 
                type="submit" 
                className="btn-leather bg-amber-955 text-white w-full py-1 text-[10px] uppercase font-bold flex justify-center items-center gap-1.5"
              >
                <span>🔔 Send Pinned Annotation</span>
              </button>
            </form>
          </div>
        </div>

      </div>

      </div>
    </div>
  );
}
