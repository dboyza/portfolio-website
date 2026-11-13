import { toast } from '@ui-sdk/react/toast';
import { profile } from '../data/portfolio';

export const copyEmail = async () => {
  try {
    await navigator.clipboard.writeText(profile.email);
    toast.success('Email copied', { description: profile.email });
  } catch {
    toast.error('Copy failed', { description: profile.email });
  }
};
