"use client";

import { useRef, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Camera, Check, Loader2, Plus, Trash2, UserRound } from "lucide-react";
import { addTeamMember, deleteTeamMember, moveTeamMember, updateTeamMember } from "@/app/admin/actions";
import type { TeamMember } from "@/lib/team";
import { uploadImage } from "@/lib/upload";
import { EmptyState, Notice, btn, inputClass, labelClass } from "./ui";

export default function TeamManager({ members }: { members: TeamMember[] }) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [photo, setPhoto] = useState<{ url: string; path: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [pending, start] = useTransition();
  const fileInput = useRef<HTMLInputElement>(null);

  async function choosePhoto(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setMessage(null);
    try {
      setPhoto(await uploadImage(file, "team"));
    } catch (e) {
      setMessage({ tone: "error", text: e instanceof Error ? e.message : "Photo upload failed" });
    } finally {
      setUploading(false);
    }
  }

  function add(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      try {
        await addTeamMember({ name, role, photo_url: photo?.url ?? null, photo_path: photo?.path ?? null });
        setMessage({ tone: "success", text: `${name.trim()} added to the team.` });
        setName("");
        setRole("");
        setPhoto(null);
      } catch (err) {
        setMessage({ tone: "error", text: err instanceof Error ? err.message : "Could not add" });
      }
    });
  }

  return (
    <>
      <form onSubmit={add} className="mb-8 rounded-3xl border border-line bg-card p-6">
        <p className="font-display text-lg font-bold">Add a team member</p>
        <div className="mt-5 flex flex-col gap-5 md:flex-row md:items-end">
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={uploading}
            className="relative grid size-24 shrink-0 place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-line text-muted hover:border-brand/40 hover:text-ink"
            aria-label="Choose a photo"
          >
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo.url} alt="" className="absolute inset-0 size-full object-cover object-top" />
            ) : uploading ? (
              <Loader2 className="animate-spin" size={22} />
            ) : (
              <span className="flex flex-col items-center gap-1 text-xs">
                <Camera size={20} /> Photo
              </span>
            )}
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              choosePhoto(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <div className="grid flex-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="t-name" className={labelClass}>Name</label>
              <input id="t-name" value={name} onChange={(e) => setName(e.target.value)} required className={inputClass} />
            </div>
            <div>
              <label htmlFor="t-role" className={labelClass}>Role</label>
              <input
                id="t-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Robotics Team Lead"
                className={inputClass}
              />
            </div>
          </div>
          <button type="submit" disabled={pending || uploading} className={btn.primary}>
            <Plus size={16} /> {pending ? "Adding…" : "Add"}
          </button>
        </div>
      </form>

      {message && <Notice tone={message.tone}>{message.text}</Notice>}

      {members.length === 0 ? (
        <EmptyState title="No team members" body="Add people above. They'll appear on the About page." />
      ) : (
        <ol className="space-y-3">
          {members.map((m, i) => (
            <MemberRow key={m.id} member={m} index={i} total={members.length} />
          ))}
        </ol>
      )}
    </>
  );
}

function MemberRow({ member, index, total }: { member: TeamMember; index: number; total: number }) {
  const [name, setName] = useState(member.name);
  const [role, setRole] = useState(member.role);
  const [uploading, setUploading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const fileInput = useRef<HTMLInputElement>(null);
  const dirty = name !== member.name || role !== member.role;

  const run = (fn: () => Promise<void>, flash = false) =>
    start(async () => {
      setError(null);
      try {
        await fn();
        if (flash) {
          setSaved(true);
          setTimeout(() => setSaved(false), 2000);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong");
      }
    });

  async function replacePhoto(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const { url, path } = await uploadImage(file, "team");
      run(() => updateTeamMember(member.id, { photo_url: url, photo_path: path }), true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Photo upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <li
      className={`flex flex-col gap-4 rounded-3xl border border-line bg-card p-4 sm:flex-row sm:items-center ${
        pending ? "opacity-60" : ""
      } ${member.published ? "" : "border-dashed"}`}
    >
      <div className="flex items-center gap-3">
        <span className="w-6 text-center font-display font-bold text-muted">{index + 1}</span>
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          disabled={uploading || pending}
          className="group relative size-16 shrink-0 overflow-hidden rounded-2xl bg-brand-soft"
          title="Change photo"
          aria-label={`Change photo of ${member.name}`}
        >
          {member.photo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={member.photo_url}
              alt=""
              className={`size-full object-cover object-top ${member.published ? "" : "opacity-40 grayscale"}`}
            />
          ) : (
            <UserRound className="m-auto text-link/50" size={28} />
          )}
          <span className="absolute inset-0 grid place-items-center bg-black/50 text-white opacity-0 transition-opacity group-hover:opacity-100">
            {uploading ? <Loader2 className="animate-spin" size={18} /> : <Camera size={18} />}
          </span>
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            replacePhoto(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>

      <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-2">
        <div>
          <label htmlFor={`tn-${member.id}`} className="sr-only">Name</label>
          <input id={`tn-${member.id}`} value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor={`tr-${member.id}`} className="sr-only">Role</label>
          <input
            id={`tr-${member.id}`}
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Role"
            className={inputClass}
          />
        </div>
        <p className="text-sm text-muted sm:col-span-2">
          {member.published ? "Showing on the About page" : "Hidden from the About page"}
          {error && <span className="ml-2 text-red-600 dark:text-red-400">{error}</span>}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-1 self-end sm:self-auto">
        {dirty && (
          <button type="button" disabled={pending} onClick={() => run(() => updateTeamMember(member.id, { name, role }), true)} className={btn.primary}>
            Save
          </button>
        )}
        {saved && (
          <span className="inline-flex items-center gap-1 px-2 text-sm text-link-strong">
            <Check size={15} /> Saved
          </span>
        )}
        <IconButton label="Move up" disabled={pending || index === 0} onClick={() => run(() => moveTeamMember(member.id, "up"))}>
          <ArrowUp size={17} />
        </IconButton>
        <IconButton
          label="Move down"
          disabled={pending || index === total - 1}
          onClick={() => run(() => moveTeamMember(member.id, "down"))}
        >
          <ArrowDown size={17} />
        </IconButton>
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => updateTeamMember(member.id, { published: !member.published }))}
          className={`${btn.secondary} ml-1`}
        >
          {member.published ? "Hide" : "Show"}
        </button>
        <IconButton
          label="Remove"
          danger
          disabled={pending}
          onClick={() => {
            if (confirm(`Remove ${member.name} from the team?`)) run(() => deleteTeamMember(member.id));
          }}
        >
          <Trash2 size={17} />
        </IconButton>
      </div>
    </li>
  );
}

function IconButton({
  label,
  children,
  danger = false,
  ...props
}: { label: string; danger?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`grid size-10 place-items-center rounded-full transition-colors disabled:opacity-30 ${
        danger
          ? "text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
          : "text-muted hover:bg-brand-soft hover:text-ink"
      }`}
      {...props}
    >
      {children}
    </button>
  );
}
