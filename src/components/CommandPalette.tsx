import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandItemIcon,
  CommandItemText,
  CommandList,
} from '@ui-sdk/react/command';
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogTitle,
} from '@ui-sdk/react/dialog';
import {
  Briefcase,
  Code2,
  Copy,
  CornerDownLeft,
  Download,
  FolderOpen,
  Hash,
  Mail,
  Search,
  SquareTerminal,
  type LucideIcon,
} from 'lucide-react';
import { useRef } from 'react';
import { navItems, profile, projects, socialLinks } from '../data/portfolio';
import { copyEmail } from '../lib/actions';
import { goTo, runInTerminal } from '../lib/motion';
import { paletteDialog, projectDialog } from '../lib/overlays';

type PaletteCommand = {
  value: string;
  label: string;
  hint?: string;
  keywords?: string[];
  icon: LucideIcon;
  run: () => void;
};

const githubHref =
  socialLinks.find((link) => link.label === 'GitHub')?.href ?? '';

const groups: { label: string; commands: PaletteCommand[] }[] = [
  {
    label: 'Navigate',
    commands: navItems.map((item) => ({
      value: `go:${item.href}`,
      label: item.label,
      hint: item.href,
      icon: Hash,
      run: () => goTo(item.href),
    })),
  },
  {
    label: 'Projects',
    commands: projects.map((project) => ({
      value: `project:${project.id}`,
      label: project.title,
      hint: project.labType,
      keywords: project.stack,
      icon: FolderOpen,
      run: () => {
        void projectDialog.open({ payload: project });
      },
    })),
  },
  {
    label: 'Actions',
    commands: [
      {
        value: 'copy-email',
        label: 'Copy email address',
        hint: profile.email,
        keywords: ['contact', 'mail'],
        icon: Copy,
        run: () => {
          void copyEmail();
        },
      },
      {
        value: 'email',
        label: 'Email Me!',
        keywords: ['contact', 'mail', 'message'],
        icon: Mail,
        run: () => {
          window.location.href = `mailto:${profile.email}`;
        },
      },
      {
        value: 'resume',
        label: 'Download Resume',
        hint: 'PDF',
        keywords: ['cv'],
        icon: Download,
        run: () => {
          const link = document.createElement('a');
          link.href = profile.resumeHref;
          link.download = 'DYLAN_BOYZA_RESUME.pdf';
          link.click();
        },
      },
      {
        value: 'linkedin',
        label: 'Connect with Me!',
        hint: 'LinkedIn',
        icon: Briefcase,
        run: () => {
          window.open(profile.linkedinHref, '_blank', 'noopener');
        },
      },
      {
        value: 'github',
        label: 'GitHub',
        hint: 'dboyza',
        keywords: ['code', 'source', 'repos'],
        icon: Code2,
        run: () => {
          window.open(githubHref, '_blank', 'noopener');
        },
      },
    ],
  },
  {
    label: 'Terminal',
    commands: ['help', 'career', 'current', 'skills', 'contact'].map(
      (command) => ({
        value: `terminal:${command}`,
        label: `Run ${command}`,
        hint: 'BoyzaOS',
        keywords: ['terminal', 'shell', command],
        icon: SquareTerminal,
        run: () => runInTerminal(command),
      }),
    ),
  },
];

const commandsByValue = new Map(
  groups.flatMap((group) =>
    group.commands.map((command) => [command.value, command] as const),
  ),
);

const CommandPalette = () => {
  // The chosen command runs after the dialog closes and unlocks scrolling.
  const pending = useRef<(() => void) | null>(null);

  return (
    <Dialog
      controller={paletteDialog}
      onOpenChangeComplete={(open) => {
        if (open) return;
        pending.current?.();
        pending.current = null;
      }}
    >
      <DialogBackdrop className="overlay-backdrop" />
      <DialogContent className="palette">
        <DialogTitle className="sr-only">Command palette</DialogTitle>
        <Command
          loop
          onAction={(value) => {
            pending.current = commandsByValue.get(value)?.run ?? null;
            paletteDialog.close();
          }}
        >
          <div className="palette-search">
            <Search size={17} aria-hidden="true" />
            <CommandInput
              aria-label="Search commands"
              placeholder="Type a command or search…"
            />
            <kbd>esc</kbd>
          </div>
          <CommandEmpty className="palette-empty">
            No results found.
          </CommandEmpty>
          <CommandList className="palette-list">
            {groups.map((group) => (
              <CommandGroup key={group.label} className="palette-group">
                <CommandGroupLabel className="hud-label palette-group-label">
                  {group.label}
                </CommandGroupLabel>
                {group.commands.map((command) => (
                  <CommandItem
                    key={command.value}
                    value={command.value}
                    label={command.label}
                    keywords={command.keywords}
                    className="palette-item"
                  >
                    <CommandItemIcon>
                      <command.icon size={15} strokeWidth={1.6} />
                    </CommandItemIcon>
                    <CommandItemText>{command.label}</CommandItemText>
                    {command.hint && (
                      <span className="palette-hint">{command.hint}</span>
                    )}
                    <CornerDownLeft
                      size={13}
                      className="palette-enter"
                      aria-hidden="true"
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
          <p className="palette-foot" aria-hidden="true">
            <span>
              <kbd>↑</kbd>
              <kbd>↓</kbd> navigate
            </span>
            <span>
              <kbd>↵</kbd> run
            </span>
          </p>
        </Command>
      </DialogContent>
    </Dialog>
  );
};

export default CommandPalette;
