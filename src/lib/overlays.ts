import { createDialogController } from '@ui-sdk/react/dialog';
import type { Project } from '../data/portfolio';

// Shared so the dock, sections, and command palette drive the same dialogs.
export const paletteDialog = createDialogController();
export const menuDialog = createDialogController();
export const projectDialog = createDialogController<Project>();
