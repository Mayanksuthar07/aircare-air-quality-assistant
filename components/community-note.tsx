"use client";
import { useState } from "react";
import { Copy, Users } from "lucide-react";
import { communityNote } from "../lib/community";
import { COMMUNITIES, type AirData, type Profile } from "../lib/air";

export function CommunityNote({
  air,
  profile,
}: {
  air: AirData;
  profile: Profile;
}) {
  const [feedback, setFeedback] = useState("");
  const note = communityNote(air, profile);
  async function copy() {
    try {
      await navigator.clipboard.writeText(note);
      setFeedback("Draft copied. Review it before sharing with your group.");
    } catch {
      setFeedback("Select and copy the text in the box below.");
    }
  }
  return (
    <section
      className="community-note panel"
      aria-labelledby="community-note-title"
    >
      <div className="section-heading">
        <div>
          <span className="eyebrow">
            <Users size={17} />
            FOR THE AIR WE SHARE
          </span>
          <h2 id="community-note-title">Bring your community into the plan.</h2>
        </div>
        <button className="button subtle" onClick={() => void copy()}>
          <Copy size={17} />
          Copy community draft
        </button>
      </div>
      <p>
        A ready-to-review note for your{" "}
        {COMMUNITIES[profile.community].toLowerCase()}. Copying does not send or
        post anything.
      </p>
      <label className="field-label" htmlFor="community-draft">
        Your community draft
      </label>
      <textarea id="community-draft" readOnly value={note} rows={8} />
      <p className="feedback" role="status">
        {feedback}
      </p>
    </section>
  );
}
