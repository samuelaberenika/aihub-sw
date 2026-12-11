"use client";

import { useEffect, useRef, useState } from "react";
import {
  Camera,
  Check,
  Contact,
  ImagePlus,
  Trash2,
} from "lucide-react";
import { Avatar } from "@/components/avatar";
import { DashboardShell } from "@/components/dashboard-shell";
import { ImageCropper, type CropRect } from "@/components/image-cropper";
import {
  EMPTY_PROFILE,
  cropToDataUrl,
  readAvatar,
  readProfile,
  writeAvatar,
  writeProfile,
  type Profile,
} from "@/lib/dashboard-prefs";

/**
 * Customising the profile.
 *
 * Everything here is saved as you go, into this browser, because there is no
 * account store behind the platform yet. The page says so rather than implying the
 * changes are on a server — a prototype that looks like it has saved when it has
 * not is worse than one that admits it.
 *
 * The picture is downscaled to a 256px square before it is stored. A photograph
 * straight off a phone is several megabytes and the browser's store holds about
 * five, so keeping the original would fail on the second attempt with a quota
 * error nobody can explain.
 */
export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile>(EMPTY_PROFILE);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<{ src: string; name: string } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setProfile(readProfile());
    setAvatar(readAvatar());
  }, []);

  const set = (key: keyof Profile) => (value: string) => {
    setProfile((p) => ({ ...p, [key]: value }));
    setSaved(false);
  };

  const save = () => {
    writeProfile(profile);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 3000);
  };

  const choosePicture = (file: File | undefined) => {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith("image/")) {
      setError("That is not an image. A JPG or PNG will work.");
      return;
    }
    // an object URL, so the cropper can show the file without loading it twice
    setPending({ src: URL.createObjectURL(file), name: file.name });
  };

  // the source comes back with the rectangle: if the picture was turned, the crop
  // refers to the turned copy, not to the file as it arrived
  const useCrop = async (rect: CropRect, source: string) => {
    if (!pending) return;
    try {
      const dataUrl = await cropToDataUrl(source, rect);
      writeAvatar(dataUrl);
      setAvatar(dataUrl);
    } catch {
      setError("That file could not be read as an image. A JPG or PNG will work.");
    } finally {
      URL.revokeObjectURL(pending.src);
      setPending(null);
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  const cancelCrop = () => {
    if (pending) URL.revokeObjectURL(pending.src);
    setPending(null);
    if (fileInput.current) fileInput.current.value = "";
  };

  const clearPicture = () => {
    if (pending) URL.revokeObjectURL(pending.src);
    setPending(null);
    writeAvatar(null);
    setAvatar(null);
    if (fileInput.current) fileInput.current.value = "";
  };

  const field =
    "mt-1.5 w-full rounded-lg border border-plum/25 bg-card px-3 py-2 text-sm text-ink placeholder:text-ink/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum";

  return (
    <DashboardShell activeHref="/dashboard/profile">
      <h1 className="font-display text-2xl font-normal tracking-tight text-plum [text-wrap:balance]">
        Your profile
      </h1>
      <p className="mt-1 max-w-2xl text-sm text-ink/70">
        Your picture and your details in one place — what people see when they are matched with you,
        and what the Hub uses to decide what to recommend. Saved in this browser, on this device:
        the account store is not built yet, and this page will say so until it is.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        {/* the picture */}
        <section
          aria-labelledby="picture-heading"
          className="rounded-xl border border-plum/20 bg-card p-5"
        >
          <h2 id="picture-heading" className="text-sm flex items-center gap-2 font-sans font-semibold text-ink">
            <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
Your picture
          </h2>
          <div className="mt-4 flex flex-col items-center gap-4">
            <Avatar
              src={avatar}
              name={profile.displayName || "Your account"}
              size={112}
              className={
                avatar
                  ? "h-28 w-28 rounded-full object-cover outline outline-1 -outline-offset-1 outline-black/10"
                  : "flex h-28 w-28 items-center justify-center rounded-full bg-action text-3xl font-semibold text-white"
              }
            />
            <input
              ref={fileInput}
              id="picture"
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => choosePicture(e.target.files?.[0])}
            />

            {pending ? (
              // choosing a picture opens the cropper rather than committing to a guess
              // at the middle of the file
              <ImageCropper
                src={pending.src}
                fileName={pending.name}
                onCancel={cancelCrop}
                onConfirm={useCrop}
              />
            ) : (
              <>
                <div className="flex w-full flex-col gap-2">
                  <label
                    htmlFor="picture"
                    className="flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-action px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-action/90 active:scale-[0.96] motion-reduce:transition-none"
                  >
                    <ImagePlus className="h-4 w-4" aria-hidden="true" />
                    {avatar ? "Choose a different picture" : "Choose a picture"}
                  </label>
                  {avatar ? (
                    <button
                      type="button"
                      onClick={clearPicture}
                      className="flex min-h-10 items-center justify-center gap-2 rounded-lg border border-plum/30 px-4 py-2 text-sm font-medium text-plum transition-colors hover:bg-plum/10"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      Remove it
                    </button>
                  ) : null}
                </div>
                <p className="text-center text-xs text-ink/60">
                  You choose which part of it becomes the circle. It is shrunk to 256 pixels before
                  it is saved.
                </p>
              </>
            )}
            {error ? (
              <p role="alert" className="text-center text-xs font-medium text-plum">
                {error}
              </p>
            ) : null}
          </div>
        </section>

        {/* the details */}
        <section
          aria-labelledby="details-heading"
          className="rounded-xl border border-plum/20 bg-card p-5"
        >
          <h2 id="details-heading" className="text-sm flex items-center gap-2 font-sans font-semibold text-ink">
            <Contact className="h-4 w-4 shrink-0" aria-hidden="true" />
Your details
          </h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="displayName" className="text-sm font-medium text-ink">
                Display name
              </label>
              <input
                id="displayName"
                value={profile.displayName}
                onChange={(e) => set("displayName")(e.target.value)}
                placeholder="How your name appears"
                className={field}
              />
            </div>
            <div>
              <label htmlFor="organisation" className="text-sm font-medium text-ink">
                Organisation
              </label>
              <input
                id="organisation"
                value={profile.organisation}
                onChange={(e) => set("organisation")(e.target.value)}
                placeholder="Your business, or your own name if you work alone"
                className={field}
              />
            </div>
            <div>
              <label htmlFor="sector" className="text-sm font-medium text-ink">
                Sector
              </label>
              <input
                id="sector"
                value={profile.sector}
                onChange={(e) => set("sector")(e.target.value)}
                placeholder="e.g. manufacturing, retail, education"
                className={field}
              />
            </div>
            <div>
              <label htmlFor="location" className="text-sm font-medium text-ink">
                Location
              </label>
              <input
                id="location"
                value={profile.location}
                onChange={(e) => set("location")(e.target.value)}
                placeholder="Town or city, or “remote”"
                className={field}
              />
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="about" className="text-sm font-medium text-ink">
              About
            </label>
            <textarea
              id="about"
              rows={4}
              value={profile.about}
              onChange={(e) => set("about")(e.target.value)}
              placeholder="A few lines in your own words. What you do, and what you would like to be asked about."
              className={`${field} resize-y`}
            />
          </div>

          {/* the one field that changes what the Hub puts in front of you */}
          <div className="mt-4">
            <label htmlFor="reason" className="text-sm font-medium text-ink">
              Why you are here
            </label>
            <p className="mt-0.5 text-xs text-ink/60">
              This is the one that changes what you are shown. Say what you are hoping the Hub will
              help with, in your own words — the events, guides and people you are recommended come
              from it.
            </p>
            <textarea
              id="reason"
              rows={3}
              value={profile.reason}
              onChange={(e) => set("reason")(e.target.value)}
              placeholder="e.g. I want to find somebody local who has done this before. I would rather talk to a person than work through a directory."
              className={`${field} resize-y`}
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={save}
              className="min-h-10 rounded-lg bg-action px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-action/90 active:scale-[0.96] motion-reduce:transition-none"
            >
              Save changes
            </button>
            <button
              type="button"
              onClick={() => {
                setProfile(EMPTY_PROFILE);
                setSaved(false);
              }}
              className="min-h-10 rounded-lg border border-plum/30 px-4 py-2 text-sm font-medium text-plum transition-colors hover:bg-plum/10"
            >
              Clear the form
            </button>
            {/* announced rather than only shown, so it is not missed */}
            <span
              role="status"
              aria-live="polite"
              className="flex items-center gap-1.5 text-sm font-medium text-teal"
            >
              {saved ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Saved in this browser
                </>
              ) : null}
            </span>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
