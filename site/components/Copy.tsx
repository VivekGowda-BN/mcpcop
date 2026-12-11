"use client";
import { useEffect, useState } from "react";
import { copy, project } from "../lib/content";
export default function Copy({showCommand=false}:{showCommand?:boolean}) {
  const [label, setLabel] = useState(copy.button);
  const [command,setCommand]=useState("");
  useEffect(()=>{
    const address=new URL(project.bundle,window.location.origin);
    if (/^https?:\/\/[a-z0-9.:[\]-]+\/mcpcop-skills\.tgz$/i.test(address.href))
      setCommand(`curl -fLo mcpcop-skills.tgz '${address.href}' && mkdir -p .opencode && tar -xzf mcpcop-skills.tgz -C .opencode`);
  },[]);
  return (
    <>{showCommand&&<pre>{command||project.bundle}</pre>}<button disabled={!command}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(command);
          setLabel(copy.copied);
        } catch {
          setLabel(copy.copyFailed);
          location.href = "/#install";
        }
      }}
      aria-live="polite"
    >
      {label}
    </button></>
  );
}
