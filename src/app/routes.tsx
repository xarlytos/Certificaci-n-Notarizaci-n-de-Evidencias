import { Routes, Route, Navigate } from 'react-router-dom';
import { DashboardPage } from '@/features/evidence/pages/DashboardPage';
import { NewEvidencePage } from '@/features/evidence/pages/NewEvidencePage';
import { EvidenceListPage } from '@/features/evidence/pages/EvidenceListPage';
import { EvidenceDetailPage } from '@/features/evidence/pages/EvidenceDetailPage';
import { VerifyPage } from '@/features/evidence/pages/VerifyPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/evidence/new" element={<NewEvidencePage />} />
      <Route path="/evidence/history" element={<EvidenceListPage />} />
      <Route path="/evidence/:id" element={<EvidenceDetailPage />} />
      <Route path="/verify" element={<VerifyPage />} />
    </Routes>
  );
}