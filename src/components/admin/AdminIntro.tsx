'use client';
import React from 'react';
import { SareeIntro } from '@/components/intro/SareeIntro';

interface AdminIntroProps {
  onComplete: () => void;
}

export const AdminIntro: React.FC<AdminIntroProps> = ({ onComplete }) => {
  return <SareeIntro variant="admin" onComplete={onComplete} />;
};

export default AdminIntro;
