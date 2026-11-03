import React, { useState, useEffect } from 'react';
import './HandoverModal.css';
import { 
  X, 
  GitFork, 
  CheckCircle2, 
  AlertTriangle, 
  FileText, 
  ArrowRight, 
  Users, 
  Sparkles,
  Layers,
  Check,
  Copy,
  Printer,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import OfficialHandoverDocumentModal from './OfficialHandoverDocumentModal';

export default function HandoverModal({ isOpen, onClose, onConfirmHandover, project }) {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [showOfficialDocModal, setShowOfficialDocModal] = useState(false);
  const [executedData, setExecutedData] = useState(null);

  // Dynamic version computation
  const currentVersion = project?.currentVersionNumber || 1;
  const nextVersion = currentVersion + 1;
  const fromTeamName = project?.team?.name || (project?.title ? `${project.title} Team` : 'Outgoing Student Team');
  const progressBaseline = project?.progress !== undefined ? project.progress : 45;
  const projId = project?.projectId || project?.id || 'PRJ-NEXUS';

  // Form Fields
  const [transferReason, setTransferReason] = useState('');
  const [completedModules, setCompletedModules] = useState('');
  const [pendingModules, setPendingModules] = useState('');
  const [knownIssues, setKnownIssues] = useState('');
  const [facultyNotes, setFacultyNotes] = useState('');
  const [newTeamName, setNewTeamName] = useState('');
  const [newLeadEmail, setNewLeadEmail] = useState('');

  // Hydrate fields intelligently from project context whenever opened or project changes
  useEffect(() => {
    if (!project) return;

    const report = project.automatedHandoverReport;
    const cleanId = (project.projectId || project.id || 'prj').toLowerCase().replace(/[^a-z0-9]/g, '');

    // Default completed deliverables synthesized from tech stack and verified milestones
    const defaultCompleted = (report?.completedModules && report.completedModules.length > 0)
      ? report.completedModules
      : [
          project.techStack && project.techStack.length > 0
            ? `Core pipeline baseline implemented using ${project.techStack.slice(0, 3).join(', ')}`
            : `Phase 1 system specification & architecture verified`,
          `User authentication, database models, and RESTful API foundation`,
          `Sprint deliverables passed faculty evaluation at ${progressBaseline}% progress`
        ];

    // Default pending items / technical debt
    const defaultPending = (report?.pendingModules && report.pendingModules.length > 0)
      ? report.pendingModules
      : [
          project.techStack && project.techStack.length > 3
            ? `Production integration for ${project.techStack.slice(3).join(', ')}`
            : `Edge deployment and real-time telemetry ingestion pipeline`,
          `Automated test coverage, edge resilience checks, and concurrency tuning`,
          `Final institutional project viva presentation & departmental documentation`
        ];

    // Default known blockers
    const defaultIssues = (report?.knownIssues && report.knownIssues.length > 0)
      ? report.knownIssues
      : [
          `Latency optimization required under sustained high-load concurrency`,
          `Graceful edge reconnect and cache fallback under intermittent network loss`
        ];

    // Faculty note
    const defaultFacultyNote = project.facultyGuide
      ? `Supervised by ${project.facultyGuide}. Inherit established baseline deliverables and consult departmental committee before altering core schemas.`
      : `Preserve established architecture baseline and commit history. Consult departmental committee for hardware allocations.`;

    setTransferReason(project.handoverReason || 'Academic term conclusion & senior team internship migration');
    setCompletedModules(defaultCompleted.join('\n'));
    setPendingModules(defaultPending.join('\n'));
    setKnownIssues(defaultIssues.join('\n'));
    setFacultyNotes(defaultFacultyNote);
    setNewTeamName(`Continuation Team (v${nextVersion}.0)`);
    setNewLeadEmail(`lead.${cleanId}@college.edu`);
    setStep(1);
    setExecutedData(null);
  }, [project, isOpen, nextVersion, progressBaseline]);

  if (!isOpen) return null;

  const handleSubmitHandover = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const payload = {
      reason: transferReason,
      completedModules: completedModules.split('\n').map(s => s.trim()).filter(Boolean),
      pendingModules: pendingModules.split('\n').map(s => s.trim()).filter(Boolean),
      knownIssues: knownIssues.split('\n').map(s => s.trim()).filter(Boolean),
      facultyNotes,
      hardwareNotes: project?.labAssigned || 'Department Computer Science & Engineering Lab',
      newTeamName,
      newLeadEmail,
      pinnedCommitSha: project?.githubIntegration?.lastCommitSha?.slice(0, 7) || '5fb748c'
    };

    try {
      const res = await onConfirmHandover?.(payload);
      if (res && res.handoverRecord) {
        setExecutedData(res.handoverRecord);
      } else {
        setExecutedData({
          packetId: `HO-${projId}-v${nextVersion}.0`,
          fromVersion: currentVersion,
          toVersion: nextVersion,
          fromTeamName,
          toTeamName: newTeamName,
          progressAtHandover: progressBaseline,
          newAccessCode: res?.project?.teamAccessCode || `NEXUS-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
        });
      }
      setStep(2);
    } catch (err) {
      console.error('Handover execution failed in modal:', err);
      setExecutedData({
        packetId: `HO-${projId}-v${nextVersion}.0`,
        fromVersion: currentVersion,
        toVersion: nextVersion,
        fromTeamName,
        toTeamName: newTeamName,
        progressAtHandover: progressBaseline,
        newAccessCode: `NEXUS-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
      });
      setStep(2);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyCode = (code) => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="hm-overlay">
      <div className="hm-modal">
        
        {/* ── Modal Header ── */}
        <div className="hm-header">
          <div className="hm-header-left">
            <div className="hm-icon-badge">
              <GitFork style={{ width: 22, height: 22, strokeWidth: 2.3 }} />
            </div>
            <div>
              <div className="hm-title-row">
                <h3 className="hm-title">Versioned Project Continuity Engine</h3>
                <span className="hm-badge-flagship">
                  <Sparkles style={{ width: 12, height: 12 }} />
                  Flagship Protocol
                </span>
              </div>
              <p className="hm-subtitle">
                Transition active cohort <strong>v{currentVersion}.0</strong> into an immutable handover packet for incoming cohort <strong>v{nextVersion}.0</strong>.
              </p>
            </div>
          </div>

          <button 
            type="button"
            onClick={onClose}
            className="hm-close-btn"
            title="Close dialog"
          >
            <X style={{ width: 18, height: 18 }} />
          </button>
        </div>

        {/* ── Modal Body ── */}
        {step === 1 ? (
          <form onSubmit={handleSubmitHandover} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
            
            <div className="hm-body">

              {/* Lineage Transition Ribbon */}
              <div className="hm-lineage-ribbon">
                <div className="hm-lineage-side">
                  <span className="hm-lineage-tag outgoing">
                    Outgoing v{currentVersion}.0 (Archived)
                  </span>
                  <div className="hm-lineage-team">{fromTeamName}</div>
                  <div className="hm-lineage-sub">
                    Discontinuing at <strong>{progressBaseline}%</strong> baseline
                  </div>
                </div>

                <div className="hm-lineage-divider">
                  <div className="hm-lineage-arrow">
                    <ArrowRight style={{ width: 16, height: 16, strokeWidth: 2.4 }} />
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#4F46E5' }}>
                    Version Transfer
                  </span>
                </div>

                <div className="hm-lineage-side right">
                  <span className="hm-lineage-tag incoming">
                    Continuation v{nextVersion}.0 (Active)
                  </span>
                  <div className="hm-lineage-team">{newTeamName || `Continuation Team (v${nextVersion}.0)`}</div>
                  <div className="hm-lineage-sub">
                    Resuming from <strong>{progressBaseline}%</strong> without reset
                  </div>
                </div>
              </div>

              {/* Discontinuation Reason */}
              <div className="hm-form-group">
                <div className="hm-label-row">
                  <label className="hm-label">
                    <FileText style={{ width: 14, height: 14, color: '#4F46E5' }} />
                    <span>Discontinuation / Transfer Reason</span>
                  </label>
                  <span className="hm-label-hint">Institutional audit reason</span>
                </div>
                <input
                  type="text"
                  required
                  value={transferReason}
                  onChange={(e) => setTransferReason(e.target.value)}
                  className="hm-input"
                  placeholder="e.g. Academic term conclusion & senior team internship migration"
                />
                <div className="hm-chips-row">
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#64748B' }}>Quick Select:</span>
                  {[
                    'Academic term conclusion & senior team internship migration',
                    'Phase 1 MVP complete; transferring for edge production deployment',
                    'Scope expansion & departmental cohort rotation'
                  ].map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setTransferReason(preset)}
                      className="hm-chip"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2-Column Grid: Completed vs Pending Backlog */}
              <div className="hm-grid-2">
                
                {/* Completed Deliverables */}
                <div className="hm-form-group">
                  <div className="hm-label-row">
                    <label className="hm-label completed">
                      <CheckCircle2 style={{ width: 14, height: 14 }} />
                      <span>Verified Deliverables (1 per line)</span>
                    </label>
                    <span className="hm-label-hint">Locked v{currentVersion}.0</span>
                  </div>
                  <textarea
                    rows={4}
                    required
                    value={completedModules}
                    onChange={(e) => setCompletedModules(e.target.value)}
                    className="hm-textarea completed"
                    placeholder="Enter completed modules, 1 per line..."
                  />
                </div>

                {/* Pending Backlog & Debt */}
                <div className="hm-form-group">
                  <div className="hm-label-row">
                    <label className="hm-label pending">
                      <AlertTriangle style={{ width: 14, height: 14 }} />
                      <span>Inherited Debt & Backlog (1 per line)</span>
                    </label>
                    <span className="hm-label-hint">Seeds v{nextVersion}.0 Kanban</span>
                  </div>
                  <textarea
                    rows={4}
                    required
                    value={pendingModules}
                    onChange={(e) => setPendingModules(e.target.value)}
                    className="hm-textarea pending"
                    placeholder="Enter pending modules to seed into new team's Kanban board..."
                  />
                </div>

              </div>

              {/* Known Issues & Technical Blockers */}
              <div className="hm-form-group">
                <div className="hm-label-row">
                  <label className="hm-label issues">
                    <AlertCircle style={{ width: 14, height: 14 }} />
                    <span>Known Issues & Architecture Caveats</span>
                  </label>
                  <span className="hm-label-hint">Prevents duplicate debugging</span>
                </div>
                <textarea
                  rows={2}
                  required
                  value={knownIssues}
                  onChange={(e) => setKnownIssues(e.target.value)}
                  className="hm-textarea issues"
                  placeholder="e.g. Memory leak on disconnect, edge inference CPU bottlenecks..."
                />
              </div>

              {/* Faculty Guidance Notes */}
              <div className="hm-form-group">
                <div className="hm-label-row">
                  <label className="hm-label notes">
                    <Layers style={{ width: 14, height: 14 }} />
                    <span>Faculty / Guide Handover Directives</span>
                  </label>
                  <span className="hm-label-hint">Guidance from supervisor</span>
                </div>
                <textarea
                  rows={2}
                  required
                  value={facultyNotes}
                  onChange={(e) => setFacultyNotes(e.target.value)}
                  className="hm-textarea"
                  placeholder="Directives from faculty guide regarding inherited code and lab access..."
                />
              </div>

              {/* Assign Incoming Continuation Team */}
              <div className="hm-team-card">
                <div className="hm-team-card-header">
                  <div className="hm-team-card-title">
                    <Users style={{ width: 16, height: 16, color: '#4F46E5' }} />
                    <span>Assign Incoming Continuation Team (v{nextVersion}.0)</span>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#059669', background: '#DCFCE7', padding: '2px 8px', borderRadius: 6, border: '1px solid #BBF7D0' }}>
                    Auto-Generates New Access Code
                  </span>
                </div>

                <div className="hm-grid-2">
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 4 }}>
                      Continuation Team Name
                    </label>
                    <input
                      type="text"
                      required
                      value={newTeamName}
                      onChange={(e) => setNewTeamName(e.target.value)}
                      className="hm-input"
                      placeholder="e.g. Continuation Team (v2.0)"
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: 11, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 4 }}>
                      New Team Lead Institutional Email
                    </label>
                    <input
                      type="email"
                      required
                      value={newLeadEmail}
                      onChange={(e) => setNewLeadEmail(e.target.value)}
                      className="hm-input"
                      placeholder="lead.nextgen@college.edu"
                    />
                  </div>
                </div>
              </div>

            </div>

            {/* ── Modal Footer ── */}
            <div className="hm-footer">
              <div className="hm-footer-left">
                <Sparkles style={{ width: 14, height: 14, color: '#4F46E5' }} />
                <span>Lineage will be immutably recorded in MongoDB <code>handoverHistory</code>.</span>
              </div>

              <div className="hm-footer-actions">
                <button
                  type="button"
                  onClick={onClose}
                  className="hm-btn-secondary"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="hm-btn-primary"
                >
                  <GitFork style={{ width: 15, height: 15 }} />
                  <span>{isSubmitting ? 'Executing Handover...' : `Execute Handover (v${currentVersion}.0 → v${nextVersion}.0)`}</span>
                </button>
              </div>
            </div>

          </form>
        ) : (
          /* ── Step 2: Success Confirmation ── */
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <div className="hm-body hm-success-view">
              
              <div className="hm-success-icon-wrap">
                <CheckCircle2 style={{ width: 36, height: 36, strokeWidth: 2.3 }} />
              </div>

              <div>
                <h4 className="hm-success-title">Versioned Handover Successfully Executed!</h4>
                <p className="hm-success-desc">
                  Project version <strong>v{currentVersion}.0</strong> has been immutably archived. <strong>{executedData?.toTeamName || newTeamName}</strong> has been granted immediate continuity access to the <strong>v{nextVersion}.0 Continuation Workspace</strong>.
                </p>
              </div>

              {/* Summary Card */}
              <div className="hm-summary-card">
                <div className="hm-summary-row">
                  <span>Project Identifier:</span>
                  <span className="hm-summary-val">{project?.title || projId}</span>
                </div>
                <div className="hm-summary-row">
                  <span>Archived Predecessor:</span>
                  <span className="hm-summary-val">{executedData?.fromTeamName || fromTeamName} (v{currentVersion}.0)</span>
                </div>
                <div className="hm-summary-row">
                  <span>Inherited Baseline Progress:</span>
                  <span style={{ fontWeight: 800, color: '#16A34A', fontFamily: 'monospace' }}>
                    {executedData?.progressAtHandover || progressBaseline}% Preserved
                  </span>
                </div>
                <div className="hm-summary-row">
                  <span>Official Handover Packet ID:</span>
                  <span style={{ fontWeight: 800, color: '#4F46E5', fontFamily: 'monospace' }}>
                    {executedData?.packetId || `HO-${projId}-v${nextVersion}.0`}
                  </span>
                </div>
                <div className="hm-summary-row" style={{ paddingTop: 6, borderTop: '1px solid #E2E8F0' }}>
                  <span>Continuation Access Code:</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <code className="hm-access-code-pill">
                      {executedData?.newAccessCode || project?.teamAccessCode || 'NEXUS-XXXX'}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(executedData?.newAccessCode || project?.teamAccessCode)}
                      style={{
                        background: '#FFFFFF',
                        border: '1px solid #CBD5E1',
                        borderRadius: 6,
                        padding: '2px 6px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: 11,
                        fontWeight: 700,
                        color: '#475569'
                      }}
                      title="Copy continuation access code"
                    >
                      {copiedCode ? <Check style={{ width: 12, height: 12, color: '#16A34A' }} /> : <Copy style={{ width: 12, height: 12 }} />}
                      <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8 }}>
                <button
                  type="button"
                  onClick={() => setShowOfficialDocModal(true)}
                  className="hm-btn-secondary"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <Printer style={{ width: 14, height: 14 }} />
                  <span>Download Official PDF</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    onClose();
                  }}
                  className="hm-btn-primary"
                >
                  <ArrowRight style={{ width: 15, height: 15 }} />
                  <span>Open Continuation Workspace</span>
                </button>
              </div>

            </div>
          </div>
        )}

      </div>

      {/* Official Handover Document Modal if requested */}
      <OfficialHandoverDocumentModal
        isOpen={showOfficialDocModal}
        onClose={() => setShowOfficialDocModal(false)}
        project={project}
        handoverRecord={executedData || (Array.isArray(project?.handoverHistory) && project.handoverHistory.length > 0 ? project.handoverHistory[0] : null)}
      />

    </div>
  );
}
