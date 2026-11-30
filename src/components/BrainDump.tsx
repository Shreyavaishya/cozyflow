import { useShallow } from "zustand/react/shallow";
import { useState } from 'react';
import { NotebookPen, ListPlus, Pencil, Trash2 } from 'lucide-react';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useStore } from '@/store/useStore';

export default function BrainDump() {
  const { notes, addNote, editNote, deleteNote, convertNote } = useStore(useShallow(s => ({ notes: s.notes, addNote: s.addNote, editNote: s.editNote, deleteNote: s.deleteNote, convertNote: s.convertNote })));
  const [draft, setDraft] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  return <Dialog open={open} onOpenChange={value => { setOpen(value); if (!value) { setDraft(''); setEditing(null); } }}>
    <DialogTrigger asChild><button className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted/50"><NotebookPen size={17} /> Brain Dump {notes.length > 0 && <span>({notes.length})</span>}</button></DialogTrigger>
    <DialogContent className="left-auto right-0 top-0 h-[100dvh] max-h-[100dvh] w-full max-w-md translate-x-0 translate-y-0 overflow-y-auto content-start rounded-none bg-background p-6">
      <DialogHeader><DialogTitle>Brain Dump</DialogTitle><DialogDescription>Clear your mind, not your focus. Your timer keeps running.</DialogDescription></DialogHeader>
      <form className="space-y-3" onSubmit={e => { e.preventDefault(); if (!draft.trim()) return; if (editing) editNote(editing, draft); else addNote(draft); setDraft(''); setEditing(null); }}>
        <textarea aria-label="Thought" placeholder="What's on your mind?" value={draft} onChange={e => setDraft(e.target.value)} maxLength={2000} rows={4} className="w-full resize-y rounded-xl border bg-muted/30 p-3 text-sm focus-visible:outline-primary" />
        <button disabled={!draft.trim()} className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50">{editing ? 'Save changes' : 'Capture thought'}</button>
        {editing && <button type="button" className="ml-3 text-sm underline" onClick={() => { setEditing(null); setDraft(''); }}>Cancel edit</button>}
      </form>
      <div className="space-y-3">{notes.length === 0 && <p className="text-sm text-muted-foreground">Nothing captured yet. A little space for your thoughts.</p>}{[...notes].reverse().map(n => <article key={n.id} className="rounded-xl border p-3 space-y-3"><p className="whitespace-pre-wrap break-words text-sm">{n.text}</p><div className="flex flex-wrap items-center gap-3 text-xs"><button className="flex items-center gap-1 text-primary" onClick={() => { convertNote(n.id); if (editing === n.id) { setEditing(null); setDraft(''); } }}><ListPlus size={15}/> Convert to task</button><button aria-label="Edit thought" onClick={() => { setEditing(n.id); setDraft(n.text); }}><Pencil size={15}/></button><button aria-label="Delete thought" onClick={() => { deleteNote(n.id); if (editing === n.id) { setEditing(null); setDraft(''); } }}><Trash2 size={15}/></button></div></article>)}</div>
    </DialogContent>
  </Dialog>;
}
