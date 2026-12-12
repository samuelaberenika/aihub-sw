"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Check, Save } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { DashboardShell } from "@/components/dashboard-shell";
import { ImageCropper, type CropRect } from "@/components/image-cropper";
import { ListingForm } from "@/components/listing-form";
import {
  DEFAULT_OPS,
  EMPTY_PROFILE,
  cropToDataUrl,
  readAvatar,
  readPictureSource,
  readProfile,
  renderPicture,
  writeAvatar,
  writePictureSource,
  writeProfile,
  type Profile,
} from "@/lib/dashboard-prefs";

/**
 * Everything the account says about itself, in one place.
 *
 * The picture is part of the details rather than a card of its own: a card beside
 * the fields made setting a photograph look like a separate job, and it left a tall
 * empty column underneath once it had been done. It sits at the top of the same
 * card, with the fields below it.
 *
 * The Hub's own questions, the listing form for a provider, the short one for a
 * member of the public, are the same page now too, in the section underneath.
 *
 * Everything here is saved into this browser, because there is no account store
 * behind the platform yet. The picture is downscaled to a 256px square before it is
 * stored: a photograph straight off a phone is several megabytes and the browser's
 * store holds about five, so keeping the original would fail on the second attempt
 * with a quota error nobody could explain.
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

  const choosePicture = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith("image/")) {
      setError("That is not an image. A JPG or PNG will work.");
      return;
    }
    // an object URL, so the cropper can show the file without loading it twice
    const url = URL.createObjectURL(file);
    setPending({ src: url, name: file.name });
    try {
      // and a copy of the whole picture, so Edit later starts from this rather than
      // from the 256px circle the avatar ends up as
      writePictureSource(await renderPicture(url, DEFAULT_OPS, 1024));
    } catch {
      // the picture still works this time; there is just nothing to edit from later
    }
  };

  /*
   * Editing the picture that is already there.
   *
   * It opens on the copy kept when the picture was chosen, so the crop is not applied
   * twice and a filter can be swapped rather than stacked on the one already in it.
   * If there is no copy, a picture set before this existed, the avatar is used, and
   * the cropper says so by being what it is.
   */
  const editPicture = () => {
    const source = readPictureSource() ?? avatar;
    if (!source) return;
    setPending({ src: source, name: "your picture" });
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
    writePictureSource(null);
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

      {/* No heading on this card. The page is already titled Your profile and the
          fields say what they are; a section title over the top of the first card
          only repeated the page. The section keeps a name for screen readers. */}
      <section aria-label="Your details" className="mt-6 rounded-xl border border-plum/20 bg-card p-5">

        {/*
         * The circle is the control. Clicking the picture is the obvious way to
         * change the picture, so the camera badge sits on it and the button that used
         * to be beside it is gone, which is what frees the space for the fields to
         * sit alongside instead of underneath.
         */}
        <div className="flex flex-wrap items-center gap-5 border-b border-plum/10 pb-5">
          <input
            ref={fileInput}
            id="picture"
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => choosePicture(e.target.files?.[0])}
          />
          <div className="flex flex-col items-center gap-2">
            <label
              htmlFor="picture"
              title={avatar ? "Change your picture" : "Choose a picture"}
              className="group relative block cursor-pointer rounded-full focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-plum"
            >
              <Avatar
                src={avatar}
                name={profile.displayName || "Your account"}
                size={88}
                className={
                  avatar
                    ? "h-[88px] w-[88px] rounded-full object-cover outline outline-1 -outline-offset-1 outline-black/10"
                    : "flex h-[88px] w-[88px] items-center justify-center rounded-full bg-action text-2xl font-semibold text-white"
                }
              />
              <span
                aria-hidden="true"
                className="absolute -bottom-0.5 -right-0.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-card bg-action text-white transition-transform group-hover:scale-110 motion-reduce:transition-none"
              >
                <Camera className="h-3.5 w-3.5" />
              </span>
              {/* the circle is the label for the file input, so the name a screen
                  reader announces comes from here */}
              <span className="sr-only">
                {avatar ? "Change your picture" : "Choose a picture"}
              </span>
            </label>
            {avatar ? (
              <span className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={editPicture}
                  className="text-xs font-medium text-plum underline underline-offset-4"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={clearPicture}
                  className="text-xs font-medium text-plum underline underline-offset-4"
                >
                  Remove
                </button>
              </span>
            ) : null}
          </div>

          <div className="grid min-w-[260px] flex-1 gap-4 pb-1 sm:grid-cols-2">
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
        </div>
        {error ? (
          <p role="alert" className="mt-2 text-xs font-medium text-plum">
            {error}
          </p>
        ) : null}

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
          <textarea
            id="reason"
            rows={3}
            value={profile.reason}
            onChange={(e) => set("reason")(e.target.value)}
            placeholder="e.g. I want to find somebody local who has done this before. I would rather talk to a person than work through a directory."
            className={`${field} resize-y`}
          />
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-plum/10 pt-5">
          <button
            type="button"
            onClick={save}
            className={`press relative min-h-10 rounded-lg bg-action px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-action/90 ${saved ? "settle" : ""}`}
          >
            <span className="flex items-center gap-1.5">
              <span className="icon-swap h-4 w-4" aria-hidden="true">
                <Check className="h-4 w-4" data-shown={saved} />
                <Save className="h-4 w-4" data-shown={!saved} />
              </span>
              <span>{saved ? "Saved" : "Save changes"}</span>
            </span>
            {/* the ring leaves the button itself, so the eye never has to go
                looking elsewhere for an answer */}
            {saved ? (
              <span
                aria-hidden="true"
                className="confirm-ring pointer-events-none absolute inset-0 rounded-lg ring-2 ring-teal"
              />
            ) : null}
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

      {/* choosing a picture opens the cropper rather than committing to a guess at
          the middle of the file */}
      {pending ? (
        <ImageCropper
          src={pending.src}
          fileName={pending.name}
          onCancel={cancelCrop}
          onConfirm={useCrop}
        />
      ) : null}

      <div className="mt-6">
        <ListingForm />
      </div>
    </DashboardShell>
  );
}
