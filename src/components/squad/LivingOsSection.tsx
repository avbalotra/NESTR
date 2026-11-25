import React from 'react';
import { LivingOsWorkspace, type LivingOsWorkspaceProps } from '../LivingOsWorkspace';

export type LivingOsSectionProps = LivingOsWorkspaceProps;

/**
 * LivingOsSection: Re-exports the unified Phase 3 LivingOsWorkspace component
 * (Day-1 Deposit Shield & Monthly Split Ledger) for backwards compatibility.
 */
export const LivingOsSection: React.FC<LivingOsSectionProps> = (props) => {
  return <LivingOsWorkspace {...props} />;
};

export default LivingOsSection;
