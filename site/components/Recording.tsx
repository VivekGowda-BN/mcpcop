"use client";
import { useRef } from "react";
import { copy, project } from "../lib/content";
export function Recording() {
  const video = useRef<HTMLVideoElement>(null);
  const [label, title, missing, caption] = copy.recording;
  if (!project.video) return <section className="recording-note"><small>{label}</small><p>{missing}</p></section>;
  return (
    <section>
      <small>{label}</small>
      <h2>{title}</h2>
      {project.video ? (
        <>
          <video
            controls
            ref={video}
            preload="metadata"
            poster="/poster.jpg"
            src={project.video}
          >
            <track
              default
              kind="captions"
              src="/captions.vtt"
              srcLang="en"
              label="English"
            />
          </video>
          <p>{caption}</p>
          <div className="actions">
            {project.chapters.map((chapter) => (
              <button
                key={chapter}
                onClick={() => {
                  const [m, s] = chapter.split(" ")[0].split(":").map(Number);
                  if (video.current) video.current.currentTime = m * 60 + s;
                }}
              >
                {chapter}
              </button>
            ))}
          </div>
        </>
      ) : (
        <p className="panel">{missing}</p>
      )}
    </section>
  );
}
